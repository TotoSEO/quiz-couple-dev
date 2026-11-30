// Le stockage PostgREST : les adresses, les en-têtes et la lecture des
// réponses, avec un faux fetch qui note chaque appel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerStockageRest } from '../stockage-rest.mjs';

function fauxFetch(reponses) {
  const appels = [];
  const f = async (url, options = {}) => {
    appels.push({ url, ...options });
    const r = reponses.shift() || { corps: [] };
    const statut = r.statut || 200;
    return new Response(statut === 204 ? null : JSON.stringify(r.corps), { status: statut, headers: r.entetes || {} });
  };
  return { f, appels };
}

test('lire, insérer, modifier, supprimer, compter', async () => {
  const id = '11111111-2222-4333-8444-555555555555';
  const { f, appels } = fauxFetch([
    { corps: [{ id, a_prenom: 'A' }] },
    { corps: [{ id }] },
    { corps: [{ id, a_fini: 'x' }] },
    { corps: null, statut: 204 },
    { corps: [], entetes: { 'content-range': '0-0/3' } },
    { corps: [], entetes: { 'content-range': '*/0' } },
  ]);
  const s = creerStockageRest({ url: 'https://x.supabase.co/', cle: 'service', fetch: f });
  assert.equal((await s.inserer({ a_prenom: 'A' })).id, id);
  assert.equal((await s.lire(id)).id, id);
  assert.equal((await s.maj(id, { a_fini: 'x' })).a_fini, 'x');
  await s.supprimer(id);
  assert.equal(await s.compterRecents('h'.repeat(64), '2026-10-18T10:00:00.000Z'), 3);
  assert.equal(await s.compterRecents('h'.repeat(64), '2026-10-18T10:00:00.000Z'), 0);
  assert.equal(appels[0].url, 'https://x.supabase.co/rest/v1/bilans');
  assert.equal(appels[0].method, 'POST');
  assert.equal(appels[0].headers.Prefer, 'return=representation');
  assert.equal(appels[0].headers.apikey, 'service');
  assert.equal(appels[1].url, `https://x.supabase.co/rest/v1/bilans?id=eq.${id}&select=*`);
  assert.equal(appels[2].method, 'PATCH');
  assert.equal(appels[3].method, 'DELETE');
  assert.match(appels[4].url, /ip_hash=eq\.h{64}&cree_le=gte\.2026-10-18T10%3A00%3A00\.000Z&select=id$/);
  assert.equal(appels[4].headers.Prefer, 'count=exact');
});

test('une erreur de la base remonte', async () => {
  const { f } = fauxFetch([{ corps: { message: 'violates check constraint' }, statut: 400 }]);
  const s = creerStockageRest({ url: 'https://x.supabase.co', cle: 'k', fetch: f });
  await assert.rejects(() => s.inserer({}), /base 400/);
});

test('compteurs, paiement retrouvé, fichiers du rapport', async () => {
  const id = '11111111-2222-4333-8444-555555555555';
  const pdf = new Uint8Array([37, 80, 68, 70]);
  const appels = [];
  const reponses = [
    new Response(null, { status: 204 }),
    new Response(JSON.stringify([{ id }]), { status: 200 }),
    new Response(pdf, { status: 200 }),
    new Response(JSON.stringify([]), { status: 200 }),
    new Response(JSON.stringify({ signedURL: '/object/sign/bilan-rapports/' + id + '/r.pdf?token=abc' }), { status: 200 }),
  ];
  const f = async (url, options = {}) => { appels.push({ url, ...options }); return reponses.shift(); };
  const s = creerStockageRest({ url: 'https://x.supabase.co', cle: 'service', fetch: f });
  await s.compter('domaine_entre', 'argent', 0);
  assert.equal((await s.trouverParIntent('pi_123')).id, id);
  assert.deepEqual([...(await s.lireFichier(id + '/r.pdf'))], [...pdf]);
  await s.supprimerFichier(id + '/r.pdf');
  const url = await s.urlSignee(id + '/r.pdf', 600, 'bilan-de-couple-a-et-b.pdf');
  assert.equal(appels[0].url, 'https://x.supabase.co/rest/v1/rpc/bilan_compte_evenement');
  assert.deepEqual(JSON.parse(appels[0].body), { p_evenement: 'domaine_entre', p_cle: 'argent', p_montant: 0 });
  assert.match(appels[1].url, /paiement_intent=eq\.pi_123&select=\*&limit=1$/);
  assert.equal(appels[2].url, `https://x.supabase.co/storage/v1/object/bilan-rapports/${id}/r.pdf`);
  assert.equal(appels[3].method, 'DELETE');
  assert.deepEqual(JSON.parse(appels[3].body), { prefixes: [id + '/r.pdf'] });
  assert.deepEqual(JSON.parse(appels[4].body), { expiresIn: 600 });
  assert.equal(url, `https://x.supabase.co/storage/v1/object/sign/bilan-rapports/${id}/r.pdf?token=abc&download=bilan-de-couple-a-et-b.pdf`);
});

test('les offres dues : la fenêtre bornée dans la base, trois lectures réunies sans doublon, les plus récentes d\'abord', async () => {
  const avant = '2026-11-30T12:00:00.000Z';
  const depuis = '2026-11-27T18:00:00.000Z';
  const solo = { id: 's1', mode: 'solo', a_fini: '2026-11-30T08:00:00.000Z' };
  // A a fini en dernier (B il y a cinq jours) : due, trouvée par la lecture sur a_fini.
  const duoA = { id: 'd1', mode: 'duo', a_fini: '2026-11-30T05:00:00.000Z', b_fini: '2026-11-25T09:00:00.000Z' };
  // B a fini en dernier : trouvée par les deux lectures, gardée une fois.
  const duoB = { id: 'd2', mode: 'duo', a_fini: '2026-11-29T10:00:00.000Z', b_fini: '2026-11-30T02:00:00.000Z' };
  const { f, appels } = fauxFetch([{ corps: [solo] }, { corps: [duoA, duoB] }, { corps: [duoB] }]);
  const s = creerStockageRest({ url: 'https://x.supabase.co', cle: 'k', fetch: f });
  const lignes = await s.aOffrir(avant, depuis, 25);
  assert.deepEqual(lignes.map((l) => l.id), ['s1', 'd1', 'd2']);
  const t = encodeURIComponent(avant), d = encodeURIComponent(depuis);
  assert.equal(appels.length, 3);
  for (const a of appels) assert.match(a.url, /^https:\/\/x\.supabase\.co\/rest\/v1\/bilans\?paye_le=is\.null&offre_le=is\.null&rappels_off=is\.false&/);
  assert.ok(appels[0].url.includes('&mode=eq.solo&a_offres=not.is.null&a_fini=lt.' + t + '&a_fini=gt.' + d + '&order=a_fini.desc&select=*&limit=25'));
  assert.ok(appels[1].url.includes('&mode=eq.duo&or=(a_offres.not.is.null,b_offres.not.is.null)&a_fini=lt.' + t + '&b_fini=lt.' + t + '&a_fini=gt.' + d + '&order=a_fini.desc'));
  assert.ok(appels[2].url.includes('&b_fini=gt.' + d + '&order=b_fini.desc'));
});

test('réserver l\'offre : seulement si aucune n\'est partie', async () => {
  const id = '11111111-2222-4333-8444-555555555555';
  const { f, appels } = fauxFetch([{ corps: [{ id, offre_le: 'x' }] }, { corps: [] }]);
  const s = creerStockageRest({ url: 'https://x.supabase.co', cle: 'k', fetch: f });
  assert.equal((await s.reserverOffre(id, { offre_le: 'x', offre_fin: 'y' })).offre_le, 'x');
  assert.equal(await s.reserverOffre(id, { offre_le: 'x', offre_fin: 'y' }), null);
  assert.equal(appels[0].url, `https://x.supabase.co/rest/v1/bilans?id=eq.${id}&offre_le=is.null`);
  assert.equal(appels[0].method, 'PATCH');
  assert.equal(appels[0].headers.Prefer, 'return=representation');
});
