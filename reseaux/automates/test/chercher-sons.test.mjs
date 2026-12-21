import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chercher, estLeBon } from '../chercher-sons.mjs';

test('une chanson est la bonne quand le titre et l’artiste couvrent toute la demande', () => {
  assert.ok(estLeBon('je te laisserai des mots patrick watson', { titre: 'Je te laisserai des mots', artiste: 'Patrick Watson' }));
  assert.ok(estLeBon('space song beach house', { titre: 'Space Song', artiste: 'Beach House' }));
  assert.ok(!estLeBon('space song beach house', { titre: 'Space', artiste: 'LAVLO' }));
});

test('la recherche garde l’erreur d’un titre et continue avec les suivants', async () => {
  const ig = { sons: async ({ recherche }) => { if (recherche === 'casse') throw new Error('refus'); return [{ id: '1', titre: 'Wait', artiste: 'M83', dureeMs: 343000 }]; } };
  const r = await chercher(ig, ['casse', 'wait m83', 'holocene bon iver']);
  assert.equal(r[0].erreur, 'refus');
  assert.equal(r[1].bon.id, '1');
  assert.equal(r[2].bon, null);
});
