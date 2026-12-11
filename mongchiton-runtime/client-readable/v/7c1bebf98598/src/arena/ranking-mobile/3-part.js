import "./2-cua-so-view.js";
import { CuaSoView } from "./2-cua-so-view.js";
function Vt(ctx) {
  let rank = ctx.game && ctx.game.rank;
  if (!rank) {
    return;
  }
  ctx.addStyle("css/m/xep-hang.css");
  let cuaSoView = new CuaSoView(ctx, rank.store, rank.env),
    cuaSoView2 = new CuaSoView(ctx, rank.store, rank.env, { panel: "instance" });
  rank.gan(cuaSoView, cuaSoView2);
}
export { Vt };
