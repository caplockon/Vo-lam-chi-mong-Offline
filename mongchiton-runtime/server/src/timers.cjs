// The server's clocks. None of them keeps the process alive on its own.
const { send } = require('./network/send.cjs');

const GAME_TICK_MS = 50;
const SPEECH_TICK_MS = 500;
const TITLE_SYNC_MS = 2000;
const PING_MS = 5000;

function startTimers({ clients, gameplay, titles, monsterSpeech }) {
  const every = (milliseconds, run) => {
    const timer = setInterval(run, milliseconds);
    timer.unref();
    return timer;
  };
  // One player's error must not stop the tick of the others.
  const eachClient = (tick, onError) => () => {
    for (const ws of clients) {
      try {
        tick(ws);
      } catch (error) {
        onError(ws, error);
      }
    }
  };

  every(TITLE_SYNC_MS, () => titles.sync());
  const timers = [
    every(
      GAME_TICK_MS,
      eachClient(
        (ws) => {
          gameplay.tick(ws);
          gameplay.auto.tick(ws);
        },
        (ws, error) => {
          console.error('auto tick', error.message);
          ws.auto = null;
        },
      ),
    ),
    // Monster speech bubbles (S825 MonsterSay) for what each player can see; rate and caps in the module.
    every(
      SPEECH_TICK_MS,
      eachClient(
        (ws) => monsterSpeech.tick(ws),
        (ws, error) => console.error('mob speech', error.message),
      ),
    ),
    every(PING_MS, () => {
      for (const peer of clients)
        if (peer.role) send(peer, 10002, (writer) => writer.f64(Date.now()).u16(0));
    }),
  ];
  return { stop: () => timers.forEach((timer) => clearInterval(timer)) };
}

module.exports = { startTimers };
