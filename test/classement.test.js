const { test } = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../game');

function lancer(t, mode) {
  const resultats = [];
  const socket = {
    emit(event, data) {
      if (event === 'gameOver') resultats.push(data.roundResult);
    }
  };
  const jeu = new Game({ to: () => socket });
  t.after(() => jeu.reset());
  if (mode === 'solo') jeu.initSolo('a');
  else jeu.initMulti({ a: { id: 'a', name: 'Lina' } }, true);
  return { jeu, resultats };
}

function faireGagner(jeu, id) {
  for (const joueur of Object.values(jeu.players)) joueur.isAlive = joueur.id === id;
  jeu.checkWinCondition();
}

test('deux manches gagnées produisent deux résultats distincts, un par manche', t => {
  const { jeu, resultats } = lancer(t, 'multi');
  faireGagner(jeu, 'a');
  jeu.checkWinCondition();
  jeu.restartMulti();
  faireGagner(jeu, 'a');
  assert.deepEqual(resultats.map(r => r.rankedWinner), ['Lina', 'Lina']);
  assert.notEqual(resultats[0].roundId, resultats[1].roundId);
});

test('une égalité ne crédite personne', t => {
  const { jeu, resultats } = lancer(t, 'multi');
  jeu.triggerGameOver('Temps écoulé ! Égalité');
  assert.equal(resultats[0].winner, null);
  assert.equal(resultats[0].rankedWinner, null);
});

test('une victoire de bot ne crédite personne', t => {
  const { jeu, resultats } = lancer(t, 'multi');
  faireGagner(jeu, 'bot_1');
  assert.equal(resultats[0].winner.isBot, true);
  assert.equal(resultats[0].rankedWinner, null);
});

test('une victoire en solo ne compte pas au classement', t => {
  const { jeu, resultats } = lancer(t, 'solo');
  faireGagner(jeu, 'a');
  assert.equal(resultats[0].rankedWinner, null);
});
