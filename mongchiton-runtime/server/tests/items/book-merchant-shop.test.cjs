// Nhiễm Tư Vực (Bí Kíp, NPC 1650) in Tương Dương sells the martial-arts books of the publisher's shop
// list for the scene, at the publisher's prices.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const publisher = require('../../src/catalog/publisher.cjs');
const { shops } = require('../../src/catalog/shops.cjs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');
const scene = require('../../../resolved-data/scene/20002.json');

const SCENE = 20002,
  BOOK_MERCHANT = 1650,
  DRUG_MERCHANT = 1639;
const START_COPPER = 1_000_000;
const BOOKS = [
  [ITEM.BI_KIP_LIEN_CHAU_TIEN, 500000],
  [ITEM.DAN_DIEN_THO_NAP, 30000],
  [ITEM.HUYEN_MON_THO_NAP, 30000],
  [ITEM.KIM_LI_HANH_BA, 30000],
  [ITEM.HUYEN_NGUYEN_CONG, 30000],
  [ITEM.TIEU_VO_TUONG_CONG, 30000],
  [ITEM.DIA_LINH_CHAN_KINH, 30000],
  [ITEM.CHIEN_KHI_TAM_QUYET, 30000],
  [ITEM.CACH_KHONG_DO_KHI, 50000],
  [ITEM.TU_HANG_PHO_DO, 50000],
  [ITEM.CHIEN_Y_KICH_NGANG, 50000],
  [ITEM.VO_THAN_LAM_THE, 50000],
].map(([id, price]) => ({ id, price }));
const options = { skip: !publisher.present };

function setup() {
  const packets = [];
  const noop = () => {};
  const ws = {
    ready: true,
    role: { level: 60, party: 1, scene: SCENE, x: 0, y: 0, copper: START_COPPER },
  };
  const send = (_, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ id, b: writer.bytes() });
  };
  const inventory = createInventory({
    send,
    save: noop,
    self: noop,
    sheet: noop,
    publisherShops: shops,
  });
  inventory.init(ws.role);
  const call = (id, npcId, ...args) => {
    const { x, y } = scene.npcs.find((npc) => npc.id === npcId);
    Object.assign(ws.role, { x, y });
    const writer = new Writer();
    for (const value of [npcId, ...args]) writer.i32(value);
    return inventory.handle(ws, id, writer.bytes());
  };
  const last = (id) => packets.filter((packet) => packet.id === id).at(-1).b;
  const goods = (npcId) => {
    call(266, npcId);
    const body = last(246);
    return Array.from({ length: body.readUInt16BE(5) }, (_, i) => ({
      id: body.readInt32BE(7 + i * 8),
      price: body.readInt32BE(11 + i * 8),
    }));
  };
  return { ws, call, last, goods };
}

test('Nhiễm Tư Vực offers the shop in the NPC menu', options, () => {
  const { call, last } = setup();
  call(300, BOOK_MERCHANT);
  const body = last(320);
  assert.equal(body.readInt32BE(0), BOOK_MERCHANT);
  assert.equal(body[12], 1, 'one function row');
  const nameLength = body.readUInt16BE(17);
  assert.equal(body.toString('utf8', 19, 19 + nameLength), 'Mua bán vật phẩm');
});

test('Nhiễm Tư Vực sells the books, and the drug merchant no longer does', options, () => {
  const { goods } = setup();
  assert.deepEqual(goods(BOOK_MERCHANT), BOOKS);
  const bookIds = new Set(BOOKS.map((book) => book.id));
  assert.ok(!goods(DRUG_MERCHANT).some((row) => bookIds.has(row.id)));
});

test('a book bought from Nhiễm Tư Vực costs its price', options, () => {
  const { ws, call } = setup();
  call(266, BOOK_MERCHANT);
  call(267, BOOK_MERCHANT, ITEM.DAN_DIEN_THO_NAP, 1);
  assert.equal(ws.role.copper, START_COPPER - 30000);
});
