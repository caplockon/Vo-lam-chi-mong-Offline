import "./2-card-panel.js";
import { b as g } from "../wishing-bag.js";
import { alert, ask, chonKieu } from "./1-card-view.js";
import { cardPanel, drawPanel } from "./2-card-panel.js";
function at(a0) {
  a0.addStyle("css/m/tuinhuy.css");
  g.CardPanel = cardPanel;
  g.DrawPanel = drawPanel;
  g.ask = ask;
  g.alert = alert;
  g.chonKieu = chonKieu;
}
export { at };
