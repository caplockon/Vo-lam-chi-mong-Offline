// Moving a character to another scene: the paid world map (C2040/2041), portals (C10051), and the
// transfers game systems ask for.
const { send } = require('../network/send.cjs');

const LANDING_RADIUS = 30;
// Local world travel costs 1 tpoint. Quote and charge use the same fee.
const TRAVEL_FEE = 1;

// `getGameplay` is called later, because gameplay itself is built with transferScene.
function createTravel({ scenes, collision, world, characters, getGameplay }) {
  // S102: the client loads the map and answers with C2 (network/scene-ready.cjs).
  function enterScene(ws) {
    ws.ready = false;
    const role = ws.role;
    send(ws, 102, (writer) => writer.i32(role.scene).i16(role.x).i16(role.y).u8(0));
  }

  // Walkable tile nearest the scene's first NPC (or its centre): where transfers and town revives land.
  function landingPoint(sceneId) {
    const scene = scenes.get(sceneId),
      map = collision.maps.get(sceneId);
    if (!scene || !map) return null;
    const origin = scene.npcs?.[0] || { x: Math.floor(scene.w / 2), y: Math.floor(scene.h / 2) };
    for (let radius = 0; radius <= LANDING_RADIUS; radius++)
      for (let dx = -radius; dx <= radius; dx++)
        for (let dy = -radius; dy <= radius; dy++) {
          const x = origin.x + dx,
            y = origin.y + dy;
          if (x >= 0 && y >= 0 && x < scene.w && y < scene.h && !map.solid(x, y)) return { x, y };
        }
    return null;
  }

  // Returns false when the character cannot leave now, or the scene has nowhere to land.
  function transferScene(ws, sceneId) {
    const gameplay = getGameplay();
    if (gameplay.effects.blocked(ws.entity) || gameplay.jump.flying(ws)) return false;
    const point = landingPoint(sceneId);
    if (!point) return false;
    gameplay.meditation.stop(ws);
    gameplay.auto.stop(ws);
    gameplay.jump.stop(ws);
    world.remove(ws.entity);
    ws.entity = null;
    ws.itemShop = null;
    Object.assign(ws.role, { scene: sceneId, ...point });
    enterScene(ws);
    return true;
  }

  // C2040: how much the trip costs.
  function quoteTravel(ws, body) {
    if (!ws.ready) return;
    const target = body.readInt32BE(0);
    if (!scenes.has(target)) return;
    send(ws, 2060, (writer) => writer.i32(target).i32(TRAVEL_FEE).u8(0));
  }

  // Why the trip is refused, in the player's words; null when it may go ahead.
  function travelProblem(ws, target) {
    const role = ws.role;
    if (!ws.ready || !ws.entity || target === role.scene || !scenes.has(target))
      return 'Không thể dịch chuyển tới bản đồ này.';
    if ((role.combat?.hp ?? 1) <= 0) return 'Không thể dịch chuyển khi đã tử vong.';
    if (!Number.isFinite(role.wallet?.gold) || role.wallet.gold < TRAVEL_FEE)
      return 'Không đủ tpoint để dịch chuyển (cần 1 tpoint).';
    if (!transferScene(ws, target)) return 'Hiện không thể dịch chuyển tới bản đồ này.';
    return null;
  }

  // C2041: travel and pay.
  function worldTravel(ws, body) {
    const problem = travelProblem(ws, body.readInt32BE(0));
    if (problem) {
      send(ws, 112, (writer) => writer.u8(1).str(problem));
      return;
    }
    const { wallet } = ws.role;
    wallet.gold -= TRAVEL_FEE;
    send(ws, 850, (writer) =>
      writer
        .f64(wallet.gold)
        .f64(wallet.locked || 0)
        .f64(0),
    );
    characters.save();
  }

  // C10051: the player stands on a portal tile.
  function usePortal(ws, body) {
    const role = ws.role;
    const x = body.readInt16BE(0),
      y = body.readInt16BE(2);
    const portal = scenes
      .get(role.scene)
      .trans?.find((tile) => Math.abs(tile.x - x) <= 1 && Math.abs(tile.y - y) <= 1);
    if (!ws.ready || !portal || !scenes.has(portal.target)) return;
    if (Math.max(Math.abs(role.x - portal.x), Math.abs(role.y - portal.y)) > 1) return;
    const destination = scenes.get(portal.target);
    const wayBack = destination.trans?.find((tile) => tile.target === role.scene);
    world.remove(ws.entity);
    ws.entity = null;
    role.scene = portal.target;
    role.x = wayBack?.x || Math.floor(destination.w / 2);
    role.y = wayBack?.y || Math.floor(destination.h / 2);
    enterScene(ws);
    characters.save();
  }

  return { enterScene, landingPoint, transferScene, quoteTravel, worldTravel, usePortal };
}

module.exports = { createTravel };
