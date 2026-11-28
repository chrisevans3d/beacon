const assert = require('node:assert/strict');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { createServer } = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { createTreasureQuestHandler } = require('../treasure-quest.cjs');

async function start(directory) {
  const server = createServer(createTreasureQuestHandler(directory, async req => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    return Buffer.concat(chunks);
  }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/beacon-action/treasure-quest';
  return {
    close: () => new Promise(resolve => server.close(resolve)),
    async request(action) {
      const response = await fetch(url, action && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action),
      });
      return { status: response.status, body: await response.json() };
    },
  };
}

const categories = ['bedtime', 'school', 'room'];
function award(index, earned = true, memberId = 'child-a') {
  return {
    type: 'award', memberId, earned,
    date: '2026-11-' + String(16 + Math.floor(index / 3)).padStart(2, '0'),
    category: categories[index % 3],
  };
}

test('Treasure Quest carries stars across weeks and restarts, validates claims and preserves the ledger', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'beacon-quest-'));
  let server = await start(directory);
  try {
    let data = (await server.request()).body;
    async function apply(action) {
      const response = await server.request({ ...action, revision: data.revision });
      assert.equal(response.status, 200, JSON.stringify(response.body));
      data = response.body;
    }

    for (const memberId of ['child-a', 'child-b']) {
      await apply({ type: 'participation', memberId, enabled: true });
    }
    await apply(award(0, true, 'child-b'));
    await apply(award(0));
    const revision = data.revision;
    await apply(award(0));
    assert.equal(data.revision, revision, 'Duplicate award is a no-op');
    await apply(award(0, false));
    assert.equal(data.balances['child-a'] ?? 0, 0);
    for (let index = 0; index < 15; index++) await apply(award(index));
    assert.equal(data.balances['child-a'], 15);
    assert.equal(data.balances['child-b'], 1);

    const claim = { type: 'claim', memberId: 'child-a' };
    for (let index = 15; index < 32; index++) await apply(award(index));
    assert.equal(data.balances['child-a'], 32);
    assert.ok(data.awards.some(({ date }) => date === '2026-11-23'));
    await server.close();
    server = await start(directory);
    assert.deepEqual((await server.request()).body, data);
    const duplicatedClaim = { ...claim, revision: data.revision };
    const responses = await Promise.all([server.request(duplicatedClaim), server.request(duplicatedClaim)]);
    assert.deepEqual(responses.map(result => result.status).sort(), [200, 409]);
    data = responses.find(result => result.status === 200).body;
    assert.equal(data.balances['child-a'], 17);
    await apply(claim);
    assert.equal(data.balances['child-a'], 2);
    await apply(award(0, false));
    await apply(award(1, false));
    const invalid = await server.request({ ...award(2, false), revision: data.revision });
    assert.equal(invalid.status, 409);
    assert.match(invalid.body.error, /already been spent/);
    assert.deepEqual((await server.request()).body, data);

    await apply({ type: 'participation', memberId: 'child-a', enabled: false });
    await apply({ type: 'participation', memberId: 'child-a', enabled: true });
    assert.equal(data.balances['child-a'], 0);
    const history = JSON.parse(await readFile(path.join(directory, 'treasure-quest-ledger.v1'), 'utf8'));
    assert.equal(history.redemptions.length, 2);
    assert.deepEqual(history.redemptions.map(entry => entry.spent), [15, 15]);
    assert.ok(history.awards.some(entry => !entry.earned && entry.id && entry.timestamp));
    assert.equal(data.redemptions, undefined);
  } finally {
    await server.close();
    await rm(directory, { recursive: true, force: true });
  }
});
