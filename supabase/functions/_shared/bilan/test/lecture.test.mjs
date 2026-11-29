// La lecture du couple (version 5 du rapport, 29 novembre 2026) : les axes
// des profils, les cercles et les forces repérés en lisant les réponses
// ensemble, le plan de quatre semaines, et leurs textes dans les six langues
// (partie `analyse` de {lang}/bilan-questions.json).
// Lancer : node --test supabase/functions/_shared/bilan/test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from '../coeur.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ici, '../../../../..');
const LANGUES = ['fr', 'en', 'es', 'de', 'it', 'nl'];
const lireQ = (lang) => JSON.parse(fs.readFileSync(path.join(RACINE, lang, 'bilan-questions.json'), 'utf8'));

const SIT = { ensemble: 'oui', engagement: 'rien', enfants: 'non', enfantsAvant: 'non', proprio: 'non', animal: 'non' };

// Une réponse à chaque question posée, choisie par `choix(q, id)`, puis les
// réponses imposées. Trois passes : une réponse peut ouvrir d'autres questions.
function serie(choix, imposees = {}) {
  const rep = { ...imposees };
  for (let passe = 0; passe < 3; passe++) {
    for (const { id, q } of C.questionsPour(SIT, rep)) {
      if (rep[id] === undefined) rep[id] = choix(q, id);
    }
  }
  return rep;
}
// Une série tiède : rien de marqué, rien d'alarmant.
const tiede = (q) => (q.type === 'qui' ? 2 : q.type === 'choix' ? 0 : 1);
const base = (imposees) => serie(tiede, imposees);
const lire = (ra, rb, genres = ['f', 'h']) => C.lireCouple(C.analyser(SIT,
  { prenom: 'Léa', genre: genres[0], reponses: ra }, { prenom: 'Tom', genre: genres[1], reponses: rb }, 'duo'));

// Un tirage reproductible.
function hasard(graine) {
  let s = graine >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const auHasard = (r) => (q) => Math.floor(r() * (q.type === 'qui' ? 5 : (q.n || 4)));

test('deux séries identiques : chaque axe est un accord, aucun cercle né d\'un écart', () => {
  const r = base();
  const L = lire(r, r);
  const montres = L.profils.filter((x) => x.a !== null);
  assert.ok(montres.length >= 8, 'au moins huit axes lus');
  for (const x of montres) {
    assert.equal(x.ecart, 0, x.id);
    assert.ok(x.cas.startsWith('meme'), x.id + ' : ' + x.cas);
  }
  const ids = L.alertes.map((a) => a.id);
  for (const id of ['poursuite', 'espace', 'familles', 'argent', 'rythmes', 'desir', 'charge', 'chacunPlus', 'deuxVitesses']) {
    assert.ok(!ids.includes(id), id);
  }
});

test('l\'un veut en parler tout de suite, l\'autre laisser retomber : le cercle de la poursuite, avec ses rôles', () => {
  const tot = { dis1: 0, dis2: 0, dis3: 0, dis6: 0 };
  const tard = { dis1: 3, dis2: 3, dis3: 3, dis6: 3 };
  const L = lire(base(tot), base(tard));
  const axe = L.profils.find((x) => x.id === 'disputes');
  assert.equal(axe.cas, 'loin');
  assert.equal(axe.droite, 'b');
  const p = L.alertes.find((a) => a.id === 'poursuite');
  assert.ok(p, 'poursuite repérée');
  assert.deepEqual(p.roles, { insiste: 'a', recule: 'b' });
  assert.equal(p.exercice, 'pause');
  assert.ok(p.preuves.includes('dis2') && p.preuves.includes('dis1'));
  assert.ok(L.plan.some((s) => s.exercice === 'pause' && s.raison === 'alerte' && s.id === 'poursuite'));
  // Les rôles suivent les personnes, pas l'ordre des séries.
  const L2 = lire(base(tard), base(tot));
  assert.deepEqual(L2.alertes.find((a) => a.id === 'poursuite').roles, { insiste: 'b', recule: 'a' });
});

test('le quotidien porté par l\'un, d\'après les deux : la charge, au nom de celui qui la porte', () => {
  // « Qui s'en occupe » se répond dans son propre repère : 0 = surtout moi, 4 = surtout l'autre.
  const L = lire(base({ quo1: 0, quo2: 0 }), base({ quo1: 4, quo2: 4 }));
  const c = L.alertes.find((a) => a.id === 'charge');
  assert.ok(c, 'charge repérée');
  assert.deepEqual(c.roles, { porte: 'a', autre: 'b' });
  assert.ok(c.preuves.includes('quo1') && c.preuves.includes('quo2'));
  assert.ok(!L.alertes.some((a) => a.id === 'chacunPlus'));
});

test('chacun pense en faire plus : le cercle « chacun plus », sans porteur', () => {
  const L = lire(base({ quo1: 0, quo2: 0 }), base({ quo1: 0, quo2: 0 }));
  assert.ok(L.alertes.some((a) => a.id === 'chacunPlus'));
  assert.ok(!L.alertes.some((a) => a.id === 'charge'));
});

test('tout partagé à parts égales d\'après les deux : une force, pas un cercle', () => {
  const L = lire(base(), base());
  assert.ok(L.forces.some((f) => f.id === 'partage'));
  assert.ok(!L.alertes.some((a) => a.id === 'charge' || a.id === 'chacunPlus'));
});

test('les deux vont mal : l\'avenir puis la mauvaise passe en tête, et le plan commence par eux', () => {
  const mal = Object.fromEntries(C.DOMAINES.find((d) => d.id === 'meteo').questions.map((q) => [q.id, 3]));
  const L = lire(base(mal), base(mal));
  assert.equal(L.alertes[0].id, 'avenir');
  assert.equal(L.alertes[0].variante, 'deux');
  assert.ok(L.alertes.some((a) => a.id === 'difficile' && a.fort));
  assert.equal(L.plan[0].exercice, 'avenir');
  assert.ok(L.plan.some((s) => s.exercice === 'ecoute'));
});

test('l\'un doute de l\'engagement de l\'autre : l\'avenir nomme celui qui doute', () => {
  const L = lire(base({ met11: 3 }), base({ met11: 0 }));
  const a = L.alertes.find((x) => x.id === 'avenir');
  assert.ok(a);
  assert.equal(a.variante, 'doute');
  assert.deepEqual(a.roles, { doute: 'a', autre: 'b' });
});

test('un écart sur l\'argent : le cercle nomme l\'économe et celui qui profite', () => {
  // arg4 : 0 = mettre de côté ; arg5 : 0 = de côté, 3 = un plaisir pour soi.
  const L = lire(base({ arg4: 3, arg5: 3 }), base({ arg4: 0, arg5: 0 }));
  const x = L.alertes.find((a) => a.id === 'argent');
  assert.ok(x, 'argent repéré');
  assert.deepEqual(x.roles, { econome: 'b', depense: 'a' });
  assert.equal(x.exercice, 'budget');
});

test('les traits de chacun : les axes les plus marqués, quatre au plus, du bon côté', () => {
  const tout = (v) => serie((q) => (q.type === 'qui' ? 2 : q.type === 'choix' ? 0 : v));
  const L = lire(tout(0), tout(3));
  for (const cle of ['a', 'b']) {
    assert.ok(L.traits[cle].length >= 1 && L.traits[cle].length <= 4, cle);
    for (const t of L.traits[cle]) {
      const x = L.profils.find((p) => p.id === t.id);
      assert.equal(t.pole, x[cle] < 0.5 ? 'gauche' : 'droite', t.id);
    }
  }
});

test('le plan : quatre semaines, quatre exercices différents et connus, sur deux cents couples tirés au hasard', () => {
  const r = hasard(20261129);
  for (let k = 0; k < 200; k++) {
    const L = lire(serie(auHasard(r)), serie(auHasard(r)), [r() < 0.5 ? 'f' : 'h', r() < 0.5 ? 'f' : 'h']);
    assert.equal(L.plan.length, 4, 'couple ' + k);
    assert.equal(new Set(L.plan.map((s) => s.exercice)).size, 4, 'couple ' + k);
    for (const s of L.plan) assert.ok(C.EXERCICES.includes(s.exercice), s.exercice);
    for (const a of L.alertes) {
      assert.ok(C.EXERCICES.includes(a.exercice), a.id);
      for (const role of Object.values(a.roles)) assert.ok(role === 'a' || role === 'b', a.id);
    }
    // Chaque cercle et chaque force sont rangés du plus important au moins important.
    for (let i = 1; i < L.alertes.length; i++) assert.ok(L.alertes[i - 1].prio >= L.alertes[i].prio);
  }
});

// Les chaînes d'une partie des textes, par chemin.
function chaines(o, p = '', out = {}) {
  if (Array.isArray(o)) o.forEach((v, i) => chaines(v, p + '[' + i + ']', out));
  else if (o && typeof o === 'object') Object.keys(o).forEach((k) => chaines(o[k], p ? p + '.' + k : k, out));
  else out[p] = o;
  return out;
}
const variables = (s) => [...new Set(String(s).match(/\{\{\w+\}\}/g) || [])].sort();

test('les textes de la lecture ont la même forme et les mêmes variables dans les six langues', () => {
  const ref = chaines(lireQ('fr').analyse);
  for (const lang of LANGUES.slice(1)) {
    const t = chaines(lireQ(lang).analyse);
    assert.deepEqual(Object.keys(t).sort(), Object.keys(ref).sort(), lang + ' : clés');
    for (const [k, v] of Object.entries(ref)) {
      assert.equal(typeof t[k], 'string', `${lang} ${k}`);
      assert.ok(t[k].trim(), `${lang} ${k} : vide`);
      assert.deepEqual(variables(t[k]), variables(v), `${lang} ${k} : variables`);
    }
  }
});

test('chaque axe, cercle, force et exercice qui peut sortir a ses textes, dans les six langues', () => {
  const r = hasard(7);
  const vus = { alertes: new Map(), forces: new Map(), exercices: new Set(C.EXERCICES) };
  const mal = Object.fromEntries(C.DOMAINES.find((d) => d.id === 'meteo').questions.map((q) => [q.id, 3]));
  const couples = [[base(mal), base(mal)], [base({ met11: 3 }), base()], [base({ quo1: 0, quo2: 0 }), base({ quo1: 0, quo2: 0 })]];
  for (let k = 0; k < 300; k++) couples.push([serie(auHasard(r)), serie(auHasard(r))]);
  for (const [ra, rb] of couples) {
    const L = lire(ra, rb);
    for (const a of L.alertes) { if (!vus.alertes.has(a.id)) vus.alertes.set(a.id, new Set()); vus.alertes.get(a.id).add(a.variante); }
    for (const f of L.forces) { if (!vus.forces.has(f.id)) vus.forces.set(f.id, new Set()); vus.forces.get(f.id).add(f.variante); }
  }
  assert.ok(vus.alertes.size >= 12, 'des cercles variés sortent : ' + [...vus.alertes.keys()].join(', '));
  for (const lang of LANGUES) {
    const A = lireQ(lang).analyse;
    for (const p of C.PROFILS) {
      const t = A.profils.axe[p.id];
      for (const c of ['titre', 'gauche', 'droite', 'memeGauche', 'memeMilieu', 'memeDroite', 'nuance', 'loin', 'traitGauche', 'traitDroite']) {
        assert.ok(t && t[c], `${lang} axe ${p.id}.${c}`);
      }
    }
    for (const [id, variantes] of vus.alertes) {
      const t = A.dynamiques.alertes[id];
      assert.ok(t && t.titre && t.souvent && t.question, `${lang} cercle ${id}`);
      assert.equal(t.sortir.length, 3, `${lang} cercle ${id} : trois pistes`);
      for (const v of variantes) {
        if (v === 'premier') assert.ok(t.premier, `${lang} ${id}.premier`);
        else if (v) assert.ok(typeof t.resume === 'object' && t.resume[v], `${lang} ${id}.resume.${v}`);
        else assert.ok(t.resume, `${lang} ${id}.resume`);
      }
    }
    for (const [id, variantes] of vus.forces) {
      const t = A.dynamiques.forces[id];
      assert.ok(t && t.titre && t.phrase, `${lang} force ${id}`);
      if (variantes.has('premier')) assert.ok(t.premier, `${lang} force ${id}.premier`);
    }
    for (const e of vus.exercices) {
      const t = A.exercices[e];
      assert.ok(t && t.titre && t.duree && t.quoi && Array.isArray(t.etapes) && t.etapes.length >= 3, `${lang} exercice ${e}`);
    }
  }
});
