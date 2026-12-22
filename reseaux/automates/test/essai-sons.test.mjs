import { test } from 'node:test';
import assert from 'node:assert/strict';
import { essayer } from '../essai-sons.mjs';

const chansons = [
  { cle: 'a', titre: 'A', volume: 24, ids: [['1', 60]] },
  { cle: 'b', titre: 'B', volume: 24, ids: [['2', 60], ['3', 30]] },
  { cle: 'c', titre: 'C', volume: 24, ids: [['4', 60]] },
];

test('une chanson refusée passe à son extrait suivant, et rien ne se publie', async () => {
  const appels = [];
  const ig = {
    conteneurReel: async ({ son }) => {
      appels.push(son.id);
      if (son.id === '2') throw new Error('audio indisponible');
      return { id: `c${son.id}` };
    },
    etat: async (id) => (id === 'c4' ? { code: 'ERROR', detail: 'refus' } : { code: 'FINISHED' }),
    publier: () => assert.fail('aucune publication'),
  };
  const r = await essayer(ig, 'https://exemple/v.mp4', chansons, { attendre: async () => {} });
  assert.deepEqual(appels, ['1', '2', '3', '4']);
  assert.deepEqual(r.map((c) => [c.cle, c.etat, c.retenu?.id ?? null]), [['a', 'FINISHED', '1'], ['b', 'FINISHED', '3'], ['c', 'REFUSÉE', null]]);
  assert.match(r[1].refus[0], /audio indisponible/);
});

test('un soupçon de spam arrête tout', async () => {
  const ig = { conteneurReel: async () => { throw Object.assign(new Error('spam'), { spam: true }); } };
  await assert.rejects(essayer(ig, 'x', chansons, { attendre: async () => {} }), /spam/);
});
