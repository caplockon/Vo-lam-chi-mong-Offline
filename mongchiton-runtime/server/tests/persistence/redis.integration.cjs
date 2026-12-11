const { test } = require('node:test');
const assert = require('node:assert/strict');
const { RedisSessions } = require('../../src/persistence/redis-sessions.cjs');
const crypto = require('node:crypto');
test(
  'Redis sessions persist across adapters, expire and reject after disconnect',
  { skip: !process.env.REDIS_TEST_URL },
  async () => {
    const prefix = 'mct:test:' + crypto.randomBytes(8).toString('hex') + ':';
    const first = await RedisSessions.connect(process.env.REDIS_TEST_URL, 150, prefix),
      body = await RedisSessions.connect(process.env.REDIS_TEST_URL, 150, prefix);
    const token = crypto.randomBytes(24).toString('hex');
    try {
      await first.set(token, 'alice');
      assert.equal(await body.get(token), 'alice');
      assert.ok((await body.expiresAt(token)) > Date.now());
      assert.equal(await body.get('bad'), undefined);
      await new Promise((role) => setTimeout(role, 180));
      assert.equal(await first.get(token), undefined);
      await first.close();
      await assert.rejects(first.get(token));
    } finally {
      await first.close();
      await body.close();
    }
  },
);
