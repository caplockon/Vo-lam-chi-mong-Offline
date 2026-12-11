// Every character of this server, in memory. A role object here is both the saved record and what a
// connected player's `ws.role` points to: change it in place, then call save().
const fs = require('node:fs');
const { Checkpoint } = require('./checkpoint.cjs');
const { sexOfSect, defaultHead, defaultBody, repairedLook } = require('../catalog/gender.cjs');

const FIRST_ID = 100001;
const BIRTHPLACE = { scene: 20001, x: 85, y: 92 };

// With MySQL the JSON file is not read: useMysql() replaces the records and the checkpoint's writer.
function createCharacterStore({ file, usesMysql, saveIntervalMs }) {
  let database =
    !usesMysql && fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file))
      : { roles: [], next: FIRST_ID };
  const checkpoint = new Checkpoint(file, () => database, {
    intervalMs: saveIntervalMs,
    onError: (error) => {
      console.error('checkpoint', error.code || 'failed');
    },
  });

  // The one place a character is born, shared by createPlayer (players) and the solo stand-ins.
  // The client sends no `sex`: the sect decides it. A caller that names one (admin, stand-ins) is obeyed.
  function create({ account, name, party, head, sex = sexOfSect(party || 1) }) {
    const role = {
      id: database.next++,
      name: String(name || 'Thiếu Hiệp').slice(0, 24),
      party: party || 1,
      head: head || defaultHead(sex),
      sex,
      body: defaultBody(sex),
      level: 1,
      ...BIRTHPLACE,
      account: account || 'local',
    };
    database.roles.push(role);
    return role;
  }

  return {
    checkpoint,
    all: () => database.roles,
    nextId: () => database.next,
    database: () => database,
    create,
    remove(role) {
      database.roles = database.roles.filter((other) => other !== role);
    },
    save: () => {
      checkpoint.dirty();
    },
    flush: () => checkpoint.flush(),
    async useMysql(store) {
      database = await store.load();
      checkpoint.write = (snapshot) => store.write(snapshot);
    },
    // Offline characters too: rankings, arena bots and the solo stand-ins draw them.
    repairLooks() {
      for (const role of database.roles) Object.assign(role, repairedLook(role));
    },
  };
}

module.exports = { createCharacterStore };
