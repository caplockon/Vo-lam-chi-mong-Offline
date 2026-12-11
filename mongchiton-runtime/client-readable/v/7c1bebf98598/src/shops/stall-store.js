import { b as readRecord, c as readRecord2 } from "../items/item-store.js";
var LABELS = Object.freeze({
    随身摊位: "Bán hàng",
    看摊: "Xem hàng",
    摊位列表: "Mua hàng",
    出售中的物品: "Vật phẩm đang bán",
    查看他人摊位: "Xem hàng",
    请输入摊位名字: "Nhập tên gian hàng",
    修改: "Sửa",
    购买: "Mua",
    物品上架: "Bày bán",
    物品购买: "Mua vật phẩm",
    数量: "SL",
    总价: "Tổng giá",
    出售记录: "Nhật ký bán",
    随身摊位列表: "Danh sách cửa hàng",
    按物品名称: "Tên vật phẩm",
    按坐骑名称: "Tên thú cưỡi",
    按出售人名称: "Tên người bán",
    搜索: "Tìm",
    首页: "Đầu",
    尾页: "Cuối",
    刷新: "Mới",
    查看摊位: "Xem hàng",
    查看信息: "Xem tin",
    总数: "Tổng",
    请输入关键字: "Nhập từ khóa",
    "在售物品已经达到上限10件，请先下架部分货物!": "Bày bán đã đạt giới hạn 10 món!",
    无: "(không)",
    "PlayerShopItemCanvas#物品上架": "Bày bán",
    "PlayerShopItemCanvas#物品下架": "Cất hàng",
    "PlayerShopItemBuyPopWindow#物品名称": "Tên vật phẩm",
    "PlayerShopItemShowPopWindow#上架": "Bán",
    "PlayerShopItemShowPopWindow#请输入物品总价": "<font color='$0'>Hãy nhập tổng giá!</font>",
    "PlayerShopItemShowPopWindow#物品总价不能为":
      "<font color='$0'>Tổng giá vật phẩm không được là 0!</font>",
    "PlayerShopListPanel#摊位列表信息":
      "　  STT　       　  　Tên　　　        　Người bán　      　Cấp　　Số hàng         Số thú",
    "PlayerShopListPanel#摊位列表搜索":
      "Tìm nhanh:                                        Từ khóa: ",
    "Item_MsgReceivedProxy#挂售信息": "$0 mua [$1], nhận được $2 đồng và $3 tpoint",
  }),
  PACKET = Object.freeze({
    List: 2120,
    Remove: 2121,
    Name: 2122,
    View: 2123,
    Buy: 2124,
    Market: 2125,
  }),
  PACKET2 = Object.freeze({ Mine: 2140, View: 2141, Market: 2142, Sold: 2143 }),
  open = 10,
  VALUE_20 = 20,
  VALUE_991401 = 991401,
  VALUE_18 = 18,
  VALUE_12 = 12,
  NUMBERS = Object.freeze({ Seller: 0, Item: 1, Soul: 2, None: 10 }),
  VALUE_202 = 20;
function getTextContent(copper) {
  return String(Math.floor(Math.abs(Number(copper) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function I(k, value12) {
  let q = 0,
    text = "";
  for (let x of String(k)) {
    q += x.codePointAt(0) > 255 ? 2 : 1;
    if (q > value12) {
      break;
    }
    text += x;
  }
  return text;
}
function A(name) {
  let m = String(name);
  return m.charAt(0) === "[" && m.indexOf("]") !== -1 ? m.split("]")[1] || "" : m;
}
function getRows(reader) {
  let list = [];
  for (let q = reader.u8(); q > 0 && !reader.bad; q--) {
    let item = readRecord2(reader);
    list.push({ item: item, copper: reader.i32(), gold: reader.i32(), lot: reader.u32() });
  }
  return list;
}
var StallStore = class {
  constructor() {
    this.listeners = [];
    this.reset();
  }
  reset() {
    this.mine = { name: "", rows: [], open: open };
    this.shop = null;
    this.market = { pages: 0, page: 0, rows: [], shown: 0 };
    this.log = [];
  }
  onChange(k) {
    this.listeners.push(k);
  }
  emit(k, m) {
    for (let listener of this.listeners) {
      listener(k, m);
    }
  }
  readMine(reader) {
    let name = reader.str(),
      rows = getRows(reader),
      open2 = reader.left > 0 ? reader.u8() : open;
    readRecord(reader, (v) => (rows.find((row) => row.item.slot === v) || {}).item);
    return reader.bad
      ? false
      : ((this.mine = { name: name, rows: rows, open: open2 }), this.emit("mine"), true);
  }
  readShop(reader) {
    let shop = {
      owner: reader.i32(),
      ownerName: reader.str(),
      level: reader.u16(),
      name: reader.str(),
      rows: [],
    };
    shop.rows = getRows(reader);
    readRecord(reader, (o) => (shop.rows.find((row) => row.item.slot === o) || {}).item);
    return reader.bad ? false : ((this.shop = shop), this.emit("shop"), true);
  }
  readMarket(reader) {
    let market = { pages: reader.i16(), page: reader.i16(), rows: [], shown: 0 };
    for (let o = reader.u8(); o > 0 && !reader.bad; o--) {
      market.rows.push({
        id: reader.i32(),
        seller: reader.str(),
        level: reader.i32(),
        name: reader.str(),
        items: reader.u8(),
        souls: reader.u8(),
      });
    }
    market.shown = reader.i16();
    return reader.bad ? false : ((this.market = market), this.emit("market"), true);
  }
  readSold(reader) {
    let record = {
      h: reader.u8(),
      m: reader.u8(),
      s: reader.u8(),
      buyer: reader.str(),
      item: reader.str(),
      copper: reader.i32(),
      gold: reader.i32(),
    };
    return reader.bad
      ? false
      : (this.log.push(record),
        this.log.length > VALUE_202 && this.log.splice(0, this.log.length - VALUE_202),
        this.emit("log", record),
        true);
  }
  dropShop() {
    this.shop = null;
  }
};
export {
  LABELS as a,
  PACKET as b,
  PACKET2 as c,
  VALUE_20 as d,
  VALUE_991401 as e,
  VALUE_18 as f,
  VALUE_12 as g,
  NUMBERS as h,
  getTextContent as i,
  I as j,
  A as k,
  StallStore as l,
};
