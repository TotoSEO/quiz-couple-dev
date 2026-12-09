import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../regles.mjs';

test('une adresse ordinaire passe, normalisée', () => {
  const r = R.controleEmail('  Camille.Dupont+quiz@Gmail.com ');
  assert.equal(r.ok, true);
  assert.equal(r.email, 'camille.dupont+quiz@gmail.com');
  assert.equal(r.domaine, 'gmail.com');
});

test('les formes incomplètes sont refusées', () => {
  for (const mauvais of ['', 'camille', 'camille@', '@gmail.com', 'camille@gmail', 'camille@@gmail.com', 'ca mille@gmail.com', 'camille@gmail..com', '.camille@gmail.com', 'camille@-gmail.com', 'a'.repeat(65) + '@gmail.com', 'camille@gmail.c0m', 'camille@gmail.com.']) {
    assert.equal(R.controleEmail(mauvais).ok, false, mauvais);
    assert.equal(R.controleEmail(mauvais).code, 'format', mauvais);
  }
});

test('les adresses jetables sont refusées, sous-domaines compris', () => {
  for (const jetable of ['x@yopmail.com', 'x@YOPMAIL.fr', 'x@test.mailinator.com', 'x@guerrillamail.de', 'x@temp-mail.org']) {
    assert.equal(R.controleEmail(jetable).code, 'jetable', jetable);
  }
  assert.equal(R.estJetable('gmail.com'), false);
  assert.equal(R.estJetable('notyopmail.com'), false);
});

test('langue, source et page sont bornées', () => {
  assert.equal(R.langueValide('de'), 'de');
  assert.equal(R.langueValide('nl'), 'nl');
  assert.equal(R.langueValide('ja'), 'ja');
  assert.equal(R.langueValide('pt'), null);
  assert.equal(R.sourceValide('tester-couple'), 'tester-couple');
  assert.equal(R.sourceValide('Tester Couple'), null);
  assert.equal(R.sourceValide('a'.repeat(41)), null);
  assert.equal(R.pagePropre('/test-couple-toxique/'), '/test-couple-toxique/');
  assert.equal(R.pagePropre('http://ailleurs'), null);
  assert.equal(R.pagePropre('/' + 'x'.repeat(300)), null);
});

test('l\'empreinte d\'une adresse IP est stable et ne la contient pas', async () => {
  const a = await R.hacheIp('203.0.113.9', 'sel');
  const b = await R.hacheIp('203.0.113.9', 'sel');
  const c = await R.hacheIp('203.0.113.9', 'autre');
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.length, 64);
  assert.ok(!a.includes('203'));
});

test('la désinscription renvoie vers la page du site, langue et résultat dans le fragment', () => {
  assert.equal(R.adresseDesinscription('en', 'ok'), 'https://quiz-couple.com/desinscription/#en-ok');
  assert.equal(R.adresseDesinscription('nl', 'deja'), 'https://quiz-couple.com/desinscription/#nl-deja');
  assert.equal(R.adresseDesinscription('de', 'erreur'), 'https://quiz-couple.com/desinscription/#de-erreur');
  // Une langue inconnue n'est pas écrite : la page prend celle du navigateur.
  assert.equal(R.adresseDesinscription('xx', 'invalide'), 'https://quiz-couple.com/desinscription/#invalide');
  assert.equal(R.adresseDesinscription(null, 'ok'), 'https://quiz-couple.com/desinscription/#ok');
  // Un résultat inconnu ne promet rien.
  assert.equal(R.adresseDesinscription('fr', '<script>'), 'https://quiz-couple.com/desinscription/#fr-invalide');
  for (const l of R.LANGUES) assert.ok(R.adresseDesinscription(l, 'ok').endsWith('#' + l + '-ok'));
});

test('le prénom : des lettres seulement, mis en forme quand il est tout en minuscules ou en capitales', () => {
  assert.equal(R.prenomPropre('  Léa '), 'Léa');
  assert.equal(R.prenomPropre('thomas'), 'Thomas');
  assert.equal(R.prenomPropre('MARIE-ÈVE'), 'Marie-Ève');
  assert.equal(R.prenomPropre("n'golo"), "N'Golo");
  assert.equal(R.prenomPropre('Jean   Pierre'), 'Jean Pierre');
  assert.equal(R.prenomPropre('J.-B.'), 'J.-B.');
  assert.equal(R.prenomPropre('McKenzie'), 'McKenzie', 'une casse mixte reste telle quelle');
  assert.equal(R.prenomPropre('Zoë'), 'Zoë');
  assert.equal(R.prenomPropre('Ελένη'), 'Ελένη');
  assert.equal(R.prenomPropre('さくら'), 'さくら');
  assert.equal(R.prenomPropre('陽翔'), '陽翔');
  assert.equal(R.prenomPropre('マリア・ルイーザ'), 'マリア・ルイーザ');
  for (const faux of ['', ' ', 'Léa2', 'http://x.fr', 'a@b.fr', '<b>', 'Léa!', '-Léa', "Léa--Rose", 'x'.repeat(41), null, undefined, 42]) {
    assert.equal(R.prenomPropre(faux), null, String(faux));
  }
});

test("l'empreinte de la clé du prénom", async () => {
  const h = await R.empreinte('abc');
  assert.equal(h, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});
