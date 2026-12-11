// Grant the admin "VIP" package to one character: max level, all skills of its sect at max level,
// full meridians, the VIP gear set (server/data/items/vip-gear.json) worn, five top mounts fully grown with
// VIP mount gear, the "Võ Lâm Chí Tôn" title, currency and consumables (server/src/admin/vip.cjs).
// Usage: [MYSQL_URL=...] node server/scripts/accounts/make-vip.cjs <account-or-character-name>
// The live server rewrites every character on each checkpoint, so STOP THE SERVER FIRST:
//   systemctl stop mongchiton && node server/scripts/accounts/make-vip.cjs <account> && systemctl start mongchiton
// With the server running, use the admin panel (/admin/, "Gói VIP") instead.
const fs = require('node:fs');
const path = require('node:path');
const { makeVip } = require('../../src/admin/vip.cjs');

async function main() {
  const who = process.argv[2];
  if (!who) throw Error('usage: make-vip.cjs <account-or-character-name>');
  if (process.env.MYSQL_URL) {
    const mysql = require('mysql2/promise');
    const pool = mysql.createPool({ uri: process.env.MYSQL_URL, connectionLimit: 1 });
    try {
      const [rows] = await pool.execute(
        'SELECT id, state_json FROM characters WHERE account = ? OR name = ?',
        [who, who],
      );
      if (rows.length !== 1)
        throw Error(`expected exactly one character for "${who}", found ${rows.length}`);
      const role =
        typeof rows[0].state_json === 'string'
          ? JSON.parse(rows[0].state_json)
          : rows[0].state_json;
      makeVip(role);
      await pool.execute('UPDATE characters SET state_json = ? WHERE id = ?', [
        JSON.stringify(role),
        rows[0].id,
      ]);
      console.log('VIP granted to', role.id, role.name, `(account ${role.account})`);
    } finally {
      await pool.end();
    }
  } else {
    const file = process.env.STATE_FILE || path.join(__dirname, '../../storage/state.json');
    const db = JSON.parse(fs.readFileSync(file, 'utf8'));
    const matches = db.roles.filter((role) => role.account === who || role.name === who);
    if (matches.length !== 1)
      throw Error(`expected exactly one character for "${who}", found ${matches.length}`);
    makeVip(matches[0]);
    fs.writeFileSync(file + '.tmp', JSON.stringify(db), { mode: 0o600 });
    fs.renameSync(file + '.tmp', file);
    console.log('VIP granted to', matches[0].id, matches[0].name);
  }
}

if (require.main === module)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });

module.exports = { makeVip };
