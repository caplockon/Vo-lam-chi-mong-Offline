// The equipment store's progress bar (S721 Bar: u8 op · i32 ms). The client's forge and synthesis
// tabs show their own "…中" wait bar for that long when the op is theirs, and stay covered until the
// S722 result. The server runs the action only when the bar ends: nothing is decided or spent
// before, so leaving mid-bar costs nothing. Another start while a bar runs is ignored (the client
// blocks it too, until the result or ms + 3 s). Used by equip-upgrade.cjs and fragment-merge.cjs.
const S_BAR = 721;
const SOCKET_OPEN = 1;
const defaultSchedule = (callback, ms) => setTimeout(callback, ms).unref();
// A test socket has no readyState; a real one must still be open when the bar ends.
const connected = (ws) =>
  ws.ready && (ws.readyState === undefined || ws.readyState === SOCKET_OPEN);

function createProgressBar({ send, schedule = defaultSchedule }) {
  const running = new WeakSet(); // sockets whose bar is running

  // Plays the bar for `op`, then calls `action` if the socket is still there. Returns false, doing
  // nothing, when a bar is already running for this socket.
  function play(ws, op, ms, action) {
    if (running.has(ws)) return false;
    running.add(ws);
    send(ws, S_BAR, (writer) => writer.u8(op).i32(ms));
    schedule(() => {
      running.delete(ws);
      if (connected(ws)) action();
    }, ms);
    return true;
  }

  return { play, busy: (ws) => running.has(ws) };
}

module.exports = { createProgressBar, S_BAR };
