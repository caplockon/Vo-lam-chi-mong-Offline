// Puts the server together and starts it: character store, world, game rules, HTTP, the /ws socket and
// the timers. What each part does is in its own module; this file only connects them, then handles
// startup and shutdown.
const http = require('node:http');
const config = require('./config/index.cjs');
const { STATE_FILE } = require('./paths.cjs');
const { health } = require('./monitoring/metrics.cjs');
const { createCharacterStore } = require('./persistence/character-store.cjs');
const { createServices, connectServices, closeServices } = require('./services.cjs');
const { startTimers } = require('./timers.cjs');
const { send } = require('./network/send.cjs');
const { attachSockets } = require('./network/connections.cjs');
const { createLogin } = require('./network/login.cjs');
const { createSceneReady } = require('./network/scene-ready.cjs');
const { createPacketDispatch } = require('./network/packet-dispatch.cjs');
const { World } = require('./world/world.cjs');
const { loadWorldData } = require('./world/load-scenes.cjs');
const { createTravel } = require('./world/travel.cjs');
const { createWalking } = require('./movement/walking.cjs');
const { createRouter } = require('./http/router.cjs');
const { createGameApi } = require('./http/game-api.cjs');
const { createStaticFiles } = require('./http/static-files.cjs');
const { createRefresh } = require('./admin/refresh.cjs');
const { createPatcher } = require('./client-files/client-patches.cjs');
const { createMobtalk } = require('./client-files/monster-talk.cjs');
const { createSceneChat } = require('./gameplay/social/scene-chat.cjs');
const { STARTER_BAG } = require('./gameplay/items/newbie-bags.cjs');

const SHUTDOWN_GRACE_MS = 5000;

// Every MISS and every on-demand CDN fetch is remembered (batched writes, docs/ASSET-AUDIT.md).
const cdnMisses = require('./client-files/cdn-miss-log.cjs').fromEnv();
// Monster speech tables: merged data/mobtalk.json (+ mobs.json without its talks), re-encrypted with
// the client's resenc key (MOBTALK_EXTRA=0 or CLIENT_PATCHES=0 serves the originals). docs/MOBTALK.md.
const mobtalk = createMobtalk();

// --- Characters and login ---
const characters = createCharacterStore({
  file: STATE_FILE,
  usesMysql: Boolean(process.env.MYSQL_URL),
  saveIntervalMs: config.saveIntervalMs,
});
const services = createServices();
const clients = new Set(); // every open game socket
const owners = new Map(); // role id -> the socket playing it

// --- World and game rules ---
const { scenes, collision } = loadWorldData();
const world = new World({
  enter: (peer, entity) => {
    send(peer, 103, (writer) => {
      writer.u16(1);
      entity.write(writer);
    });
    gameplay.effects.snapshot(peer, entity);
    gameplay.jump.snapshot(peer, entity);
  },
  leave: (peer, entity) => send(peer, 104, (writer) => writer.u16(1).u32(entity.id)),
});
const travel = createTravel({
  scenes,
  collision,
  world,
  characters,
  getGameplay: () => gameplay,
});
const gameplay = require('./gameplay/gameplay.cjs')({
  send,
  clients,
  save: characters.save,
  world,
  collision,
  scenes,
  roles: characters.all,
  trainingDummy: process.env.TRAINING_DUMMY === '1',
  transfer: travel.transferScene,
  landing: travel.landingPoint,
  createRole: characters.create,
});
const titles = require('./gameplay/character/titles.cjs')({
  send,
  roles: characters.all,
  clients,
  save: characters.save,
});
const ranking = require('./gameplay/character/ranking.cjs')({
  send,
  roles: characters.all,
  clients,
  writeItem: gameplay.inventory.writeItem,
  power: (role) => gameplay.power(role),
});

// A character a person will play (the game's create screen, the admin panel): born with the starter bag.
// The solo stand-ins go through characters.create and get none.
function createPlayer(fields) {
  const role = characters.create(fields);
  gameplay.inventory.grant(role, STARTER_BAG, 1);
  return role;
}

// --- HTTP ---
const admin = require('./admin/http.cjs')({
  token: config.adminToken,
  allowRemote: config.adminRemote,
  local: config.adminLocal,
  roles: characters.all,
  save: characters.save,
  flush: characters.flush,
  scenes,
  init: (role) => gameplay.init(role),
  grant: (role, id, count) => gameplay.inventory.grant(role, id, count),
  online: (role) => {
    const ws = owners.get(role.id);
    return ws?.readyState === 1 ? ws : null;
  },
  refresh: createRefresh({ gameplay, world }),
  notice: (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text)),
  kick: (ws) => ws.close(4000, 'Admin update'),
  transfer: travel.transferScene,
  landing: travel.landingPoint,
  accounts: () => services.accounts,
  createRole: createPlayer,
  removeRole: characters.remove,
});
if (config.adminToken && !admin.enabled)
  console.warn('ADMIN_TOKEN ngắn hơn 16 ký tự: trang quản trị bị tắt');
if (config.adminLocal && config.adminRemote)
  console.warn('ADMIN_LOCAL=1 bị bỏ qua khi có ADMIN_REMOTE=1: trang quản trị cần ADMIN_TOKEN');

function healthReport() {
  const { checkpoint } = characters;
  return {
    status: services.draining || checkpoint.lastError ? 503 : 200,
    body: {
      ...health(clients.size, services.draining),
      storage: {
        database: services.sqlStore ? 'mysql' : 'json',
        sessions: process.env.REDIS_URL ? 'redis' : 'memory',
      },
      instances: world.instances.size,
      persistence: {
        dirtyRevision: checkpoint.revision,
        savedRevision: checkpoint.saved,
        error: checkpoint.lastError,
      },
    },
  };
}

const server = http.createServer(
  createRouter({
    healthReport,
    isDraining: () => services.draining,
    admin,
    handleApi: createGameApi({
      services,
      characters,
      createPlayer,
      openLogin: config.openLogin,
    }),
    scenes,
    serveStatic: createStaticFiles({
      cdnMisses,
      // Exact-string patches applied to mirrored client files at serve time (CLIENT_PATCHES=0 disables).
      clientPatches: createPatcher(),
      mobtalk,
      offline: process.env.OFFLINE === '1',
      readable: process.env.CLIENT_READABLE !== '0',
    }),
  }),
);

// --- Game socket ---
const { login, detach } = createLogin({
  services,
  characters,
  clients,
  owners,
  world,
  gameplay,
  enterScene: travel.enterScene,
});
const walking = createWalking({
  scenes,
  collision,
  world,
  characters,
  movementSpeed: (ws) => gameplay.movementSpeed(ws),
});
const sockets = attachSockets({
  server,
  clients,
  services,
  login,
  detach,
  dispatch: createPacketDispatch({
    gameplay,
    titles,
    ranking,
    // While a player is dead, gameplay mutations are rejected. docs/PROTOCOL-DEAD-ACTOR.md.
    deadPolicy: require('./combat/dead-policy.cjs')({ send }),
    coreHandlers: {
      2: createSceneReady({ world, gameplay, titles }),
      3: walking.stop,
      4: createSceneChat({ clients }),
      2040: travel.quoteTravel,
      2041: travel.worldTravel,
      10051: travel.usePortal,
      10061: walking.walk,
    },
  }),
});
const timers = startTimers({
  clients,
  gameplay,
  titles,
  monsterSpeech: require('./gameplay/monsters/monster-speech.cjs')({
    send,
    world,
    table: mobtalk.table,
  }),
});

// --- Startup and shutdown ---
async function bootstrap() {
  await connectServices(services, characters);
  const port = process.env.PORT || 3100;
  server.listen(Number(port), '127.0.0.1', () => {
    console.log('Client local: http://localhost:' + port + '/choi/');
    if (admin.enabled)
      console.log(
        'Trang quản trị: http://localhost:' +
          port +
          '/admin/' +
          (admin.open ? ' (không cần mã, chỉ từ máy này)' : ''),
      );
  });
}

bootstrap().catch(async () => {
  console.error('Khởi động thất bại: kiểm tra kết nối lưu trữ và các migration');
  timers.stop();
  clearInterval(characters.checkpoint.timer);
  await closeServices(services);
  process.exitCode = 1;
});

// Stop taking players, let the open sockets close, then write the last state.
function shutdown() {
  if (services.draining) return;
  services.draining = true;
  timers.stop();
  gameplay.effects.close();
  gameplay.jump.close();
  const deadline = setTimeout(() => {
    for (const ws of clients) ws.terminate();
    server.closeAllConnections();
  }, SHUTDOWN_GRACE_MS);
  deadline.unref();
  for (const ws of clients) ws.close(1001, 'Server shutdown');
  server.close(async () => {
    cdnMisses.close();
    try {
      characters.save();
      await characters.checkpoint.close();
    } catch {
      process.exitCode = 1;
      console.error('shutdown save failed');
    } finally {
      await closeServices(services);
      clearTimeout(deadline);
    }
  });
  sockets.close();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
