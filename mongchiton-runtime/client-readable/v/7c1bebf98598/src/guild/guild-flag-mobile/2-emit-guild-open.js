import "./1-build-cb.js";
import { buildCb } from "./1-build-cb.js";
function emitGuildOpen(ag) {
  let partytask = ag.game && ag.game.partytask;
  if (!(!partytask || typeof partytask.thayCo != "function")) {
    ag.addStyle("css/m/bang-hoi.css");
    ag.addStyle("css/m/co-bang.css");
    partytask.mobile = true;
    partytask.thayCo(
      buildCb(partytask.store, {
        ...partytask.flagEnv,
        openGuild: () => ag.bus && ag.bus.emit("guild:open"),
      }),
    );
  }
}
export { emitGuildOpen };
