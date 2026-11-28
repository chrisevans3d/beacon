const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const categories = ['bedtime', 'school', 'room'];
const starsPerTreasure = 15;
const empty = () => ({ revision: 0, participants: [], awards: [], redemptions: [] });
const key = ({ memberId, date, category }) => JSON.stringify([memberId, date, category]);

function ledger(state) {
  const awards = new Map();
  for (const award of state.awards) awards.set(key(award), award);
  const active = [...awards.values()].filter(award => award.earned);
  const balances = new Map();
  for (const { memberId } of active) balances.set(memberId, (balances.get(memberId) ?? 0) + 1);
  for (const { memberId, spent } of state.redemptions) {
    balances.set(memberId, (balances.get(memberId) ?? 0) - spent);
  }
  return { active, balances };
}

function snapshot(state) {
  const { active, balances } = ledger(state);
  return {
    revision: state.revision,
    participants: state.participants,
    starsPerTreasure,
    balances: Object.fromEntries(balances),
    awards: active.map(({ memberId, date, category }) => ({ memberId, date, category })),
  };
}

function reject(status, message) {
  throw Object.assign(new Error(message), { status });
}

function change(state, action) {
  if (!action || typeof action.memberId !== 'string' || !action.memberId.trim() || action.memberId.length > 128) {
    reject(400, 'Choose a family member.');
  }
  const { memberId } = action;
  if (action.revision !== state.revision) reject(409, 'Treasure Quest was updated. Review the latest stars and try again.');
  const participating = state.participants.includes(memberId);
  if (action.type === 'participation' && typeof action.enabled === 'boolean') {
    if (participating === action.enabled) return state;
    state.participants = action.enabled
      ? [...state.participants, memberId]
      : state.participants.filter(id => id !== memberId);
  } else {
    if (!participating) reject(409, 'This child is no longer participating.');
    const { active, balances } = ledger(state);
    const balance = balances.get(memberId) ?? 0;
    const timestamp = new Date().toISOString();
    if (action.type === 'award') {
      const { date, category, earned } = action;
      const parsed = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date) : null;
      if (!parsed || !Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== date ||
          !categories.includes(category) || typeof earned !== 'boolean') {
        reject(400, 'Choose a valid date and reward category.');
      }
      if (active.some(award => key(award) === key(action)) === earned) return state;
      if (!earned && balance < 1) reject(409, 'This star has already been spent. Removing it would invalidate a claimed treasure.');
      state.awards.push({ id: randomUUID(), memberId, date, category, earned, timestamp });
    } else if (action.type === 'claim') {
      if (balance < starsPerTreasure) reject(409, 'There are fewer than 15 available stars.');
      state.redemptions.push({ id: randomUUID(), memberId, timestamp, spent: starsPerTreasure });
    } else {
      reject(400, 'Unknown Treasure Quest action.');
    }
  }
  state.revision += 1;
  return state;
}

function createTreasureQuestHandler(dataDir, collectBody) {
  const file = path.join(dataDir, 'treasure-quest-ledger.v1');
  let pending = Promise.resolve();

  async function read() {
    try {
      return JSON.parse(await fs.readFile(file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return empty();
      throw error;
    }
  }

  return async function handle(req, res) {
    const send = (status, value) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(value));
    };
    try {
      if (req.method === 'GET') return send(200, snapshot(await read()));
      if (req.method !== 'POST') return send(405, { error: 'Method not allowed.' });
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
        return send(415, { error: 'Expected JSON.' });
      }
      let action;
      try {
        action = JSON.parse(await collectBody(req, 4096));
      } catch {
        return send(400, { error: 'Invalid Treasure Quest request.' });
      }
      // Serialize reads and writes for this add-on process, including requests from different devices.
      const transaction = pending.then(async () => {
        const state = await read();
        const previousRevision = state.revision;
        change(state, action);
        if (state.revision !== previousRevision) {
          await fs.writeFile(file + '.tmp', JSON.stringify(state), { mode: 0o600 });
          await fs.rename(file + '.tmp', file);
        }
        return snapshot(state);
      });
      pending = transaction.catch(() => {});
      return send(200, await transaction);
    } catch (error) {
      if (!error.status) console.error('Treasure Quest storage error:', error);
      return send(error.status ?? 500, { error: error.status ? error.message : 'Could not access Treasure Quest data.' });
    }
  };
}

module.exports = { createTreasureQuestHandler };
