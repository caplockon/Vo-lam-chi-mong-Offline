// The per-scene shop lists the merchants sell from: the publisher's shop-items.json (publisher.cjs)
// plus the LOCAL rows of server/data/items/local-shop-items.json, which make the level 80/100/120 base gear
// obtainable (the publisher lists stop at level 60). Local rows are appended after the publisher's own,
// never replace them, and are only used when the publisher layer is present: without it a scene has no
// publisher list and the legacy shop rules apply unchanged.
const publisher = require('./publisher.cjs');
const local = require('../../data/items/local-shop-items.json');

function merge(base, extra) {
  const out = new Map([...base].map(([scene, ids]) => [scene, ids.slice()]));
  for (const [scene, ids] of Object.entries(extra || {})) {
    const key = Number(scene),
      list = out.get(key) || [];
    for (const id of ids) if (Number.isInteger(id) && !list.includes(id)) list.push(id);
    out.set(key, list);
  }
  return out;
}

module.exports = {
  shops: publisher.present ? merge(publisher.shops, local.shops) : publisher.shops,
  localShops: local.shops,
  merge,
};
