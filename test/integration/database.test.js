const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { connectDatabase, saveRound, Round } = require('../../database');
const Game = require('../../game');

async function ouvrirBaseDeTest(t) {
  const dbName = 'bomberman_test_' + randomUUID().replaceAll('-', '');
  await connectDatabase({ dbName });
  t.after(async () => {
    try {
      if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
}

test('une double sauvegarde conserve une seule manche après reconnexion', async t => {
  await ouvrirBaseDeTest(t);
  const dbName = mongoose.connection.name;
  let saved;
  let result;
  const io = { to: () => ({ emit() {} }) };
  const game = new Game(io, round => {
    result = round;
    saved = saveRound(round);
    return saved;
  });
  t.after(() => game.reset());
  game.initMulti({ a: { id: 'a', name: 'Lina' }, b: { id: 'b', name: 'Max' } });
  game.removePlayer('b');
  await saved;
  await saveRound(result);
  await mongoose.disconnect();
  await connectDatabase({ dbName });
  assert.equal(await Round.countDocuments(), 1);
  const round = await Round.findById(result.roundId).lean();
  assert.equal(round.rankedWinner, 'Lina');
  assert.deepEqual(round.participants.map(player => player.pseudo), ['Lina', 'Max']);
  assert.ok(round.endedAt instanceof Date);
});

test('GET /api/scores classe les victoires humaines en multijoueur', async t => {
  await ouvrirBaseDeTest(t);
  const express = require('express');
  const app = express();
  app.use('/api', require('../../scores'));
  const server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/scores`;
  async function lireScores() {
    const response = await fetch(url);
    assert.equal(response.status, 200);
    return response.json();
  }
  assert.deepEqual(await lireScores(), []);
  const manches = [
    ['multi', 'Lina'], ['multi', 'Zoé'], ['multi', 'Lina'], ['multi', 'Ana'],
    ['solo', null], ['multi', null]
  ];
  for (const [mode, rankedWinner] of manches) {
    await saveRound({ roundId: randomUUID(), endedAt: new Date(), mode, rankedWinner });
  }
  assert.deepEqual(await lireScores(), [
    { pseudo: 'Lina', victoires: 2 },
    { pseudo: 'Ana', victoires: 1 },
    { pseudo: 'Zoé', victoires: 1 }
  ]);
});
