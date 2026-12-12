// catalog/item-ids.cjs: one readable constant per publisher item, generated from goods.json.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');
const generator = require('../../scripts/items/generate-item-ids.cjs');

const goods = JSON.parse(fs.readFileSync(generator.GOODS, 'utf8'));

test('the committed item-ids.cjs is what the generator writes (npm run items:ids)', () => {
  assert.equal(fs.readFileSync(generator.OUTPUT, 'utf8'), generator.render(goods));
});

test('every publisher item has exactly one constant', () => {
  const ids = Object.values(ITEM);
  assert.equal(ids.length, goods.length);
  assert.deepEqual(
    [...ids].sort((left, right) => left - right),
    goods.map((item) => item.id).sort((left, right) => left - right),
  );
});

test('names drop diacritics; shared and letterless names carry the id', () => {
  assert.equal(generator.constantName('Thông Vàng-Kinh Nghiệm'), 'THONG_VANG_KINH_NGHIEM');
  assert.equal(generator.constantName('Đá x2 Ngũ Độc Trận'), 'DA_X2_NGU_DOC_TRAN');
  assert.equal(ITEM.THONG_TIM, 3300);
  assert.equal(ITEM.HAC_NOAN_CAP_10, 6806);
  assert.equal(ITEM.TUI_VANG_KHOA_7413, 7413);
  assert.equal(ITEM.TUI_VANG_KHOA_7889, 7889);
  assert.equal(ITEM.TUI_VANG_KHOA, undefined, 'a shared name is never given to one item');
  assert.ok(Object.keys(ITEM).every((key) => /^[A-Z][A-Z0-9_]*$/.test(key)));
});
