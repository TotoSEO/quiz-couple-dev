// node --test emails/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TYPES, LANGUES, ANGLES, VERSIONS, MARQUEURS_BREVO, LANGUES_SANS_PRIX, LANGUES_LIVRE, campagne, attributsContact, angleDe, lien, lienLivre, psLivre, verifier, pourContact, typo, prixDu, versionDe,
} from '../contenu.mjs';
import { CAPTURE_PAGES, BILAN_ENTREES, LANGUAGES } from '../../static-site/build/config.js';

const SOIR = new Date('2026-10-24T17:00:00Z');
const NBSP = String.fromCharCode(0xa0);
const lireTextes = (l) => JSON.parse(readFileSync(new URL(`../textes/${l}.json`, import.meta.url), 'utf8'));

function cles(o, prefixe = '') {
  return Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}${Array.isArray(v) ? `[${v.length}]` : ''}`]));
}

// Une réduction d'aperçu : coeur.mjs n'en a plus depuis le 10 novembre 2026
// (PROMO_POURCENT à 0), mais les e-mails doivent toujours savoir l'afficher.
const REDUC = 20;

test('le parcours ne prend que les langues du site qui ont leurs textes, et au moins les cinq premières', () => {
  // Du 30 au 31 octobre 2026, une langue du site sans emails/textes/<langue>.json
  // (le néerlandais) faisait planter le module au chargement.
  for (const l of LANGUES) {
    assert.ok(LANGUAGES.includes(l), l);
    assert.doesNotThrow(() => lireTextes(l), l);
  }
  for (const l of ['fr', 'en', 'es', 'de', 'it']) assert.ok(LANGUES.includes(l), l); // langues: sans-nl, sans-ja (les cinq langues qui ont toujours eu leurs e-mails)
});

test('les cinq langues ont exactement les mêmes textes que le français', () => {
  const ref = cles(lireTextes('fr')).sort();
  for (const l of LANGUES) assert.deepEqual(cles(lireTextes(l)).sort(), ref, l);
});

test('chaque campagne se rend, avec et sans réduction, et ne garde que les marqueurs de Brevo', () => {
  for (const type of TYPES) {
    for (const lang of LANGUES) {
      for (const promo of [true, false]) {
        const c = campagne(type, lang, SOIR, { promo, pourcent: REDUC });
        // Une langue sans prix (l'espagnol) n'a jamais ni ticket ni réduction.
        const avecPrix = !LANGUES_SANS_PRIX.includes(lang);
        assert.equal(c.promo, promo && avecPrix);
        assert.equal(c.sansPrix, !avecPrix);
        assert.equal(c.html.includes('class="prix-big"'), avecPrix, `${type} ${lang} : ticket`);
        assert.ok(verifier(c.html));
        for (const m of MARQUEURS_BREVO) assert.ok(c.html.includes(m), `${type} ${lang} ${m}`);
        assert.ok(!/\[\[|\]\]/.test(c.html + c.sujet + c.apercu), `${type} ${lang} : marqueur oublié`);
        assert.ok(c.sujet.length > 10 && c.sujet.length < 80, `${type} ${lang} : sujet ${c.sujet.length} signes`);
        assert.match(c.html, new RegExp(`<html lang="${lang}"`));
        // Le prix barré du ticket n'apparaît que pendant une réduction.
        assert.equal(c.html.includes('text-decoration:line-through;">'), promo && avecPrix, `${type} ${lang} promo ${promo}`);
        assert.ok(!c.html.includes('<!--prix-->') && !c.html.includes('<!--barre-->'));
        // Les liens : la page de l'évaluation de la langue, la source de l'e-mail, et la façon seul(e).
        assert.ok(c.html.includes(lien(lang, type).replace(/&/g, '&amp;')), `${type} ${lang} lien`);
        assert.ok(c.html.includes(lien(lang, type, { solo: true }).replace(/&/g, '&amp;')), `${type} ${lang} lien seul(e)`);
      }
    }
  }
});

test('les prix viennent de l\'évaluation : 7,90 €, 3,95 € chacun, et le prix barré seulement avec une vraie réduction', () => {
  // Sans réduction depuis le 10 novembre 2026 : le prix tout court.
  const p = prixDu('fr', SOIR);
  assert.equal(p.promo, false);
  assert.equal(p.prix, `7,90${NBSP}€`);
  assert.equal(p.prixChacun, `3,95${NBSP}€`);
  assert.equal(prixDu('en', SOIR, false).prix, '€7.90');
  assert.equal(prixDu('de', SOIR, false).prixChacun, `3,95${NBSP}€`);
  // Une réduction demandée sans pourcentage n'existe pas : pas de prix barré.
  assert.equal(prixDu('fr', SOIR, true).promo, false);
  const sans = campagne('e2', 'fr', SOIR, { promo: true });
  assert.ok(!sans.html.includes('line-through') && sans.html.includes(`>7,90${NBSP}€</div>`));
  assert.ok(sans.html.includes(`Soit 3,95${NBSP}€ chacun`));
  // Avec une réduction (un aperçu à -20 %) : 7,90 € barré, 6,32 €, 3,16 € chacun.
  const r = prixDu('fr', SOIR, true, 20);
  assert.equal(r.prix, `6,32${NBSP}€`);
  assert.equal(r.prixBase, `7,90${NBSP}€`);
  assert.equal(r.prixChacun, `3,16${NBSP}€`);
  const c = campagne('e2', 'fr', SOIR, { promo: true, pourcent: 20 });
  assert.ok(c.html.includes(`line-through;">7,90${NBSP}€</div>`));
  assert.ok(c.html.includes(`>6,32${NBSP}€</div>`));
  assert.ok(c.html.includes(`Soit 3,16${NBSP}€ chacun`));
  const e1 = campagne('e1', 'fr', SOIR, { promo: true, pourcent: 20 });
  assert.ok(e1.html.includes(`−20${NBSP}% en ce moment, déjà appliqué au paiement`));
});

test('l\'espagnol ne dit aucun prix (3 novembre 2026) : ni ticket, ni réduction, ni montant, la note de l\'e1 à la place', () => {
  assert.deepEqual(LANGUES_SANS_PRIX, ['es']);
  const note = lireTextes('es').e1.note;
  for (const type of TYPES) {
    for (const version of VERSIONS) {
      for (const promo of [true, false]) {
        const c = campagne(type, 'es', SOIR, { version, promo, pourcent: REDUC });
        assert.equal(c.promo, false);
        assert.equal(c.sansPrix, true);
        assert.ok(!/€|9,90|7,92|3,96|4,95|class="prix-big"/.test(c.html), `${type} ${version} ${promo}`);
        assert.ok(!/€/.test(c.apercu + c.sujet), `${type} ${version} : aperçu`);
        assert.equal(c.html.split(note).length - 1, 1, `${type} ${version} : note`);
        assert.ok(verifier(c.html));
      }
    }
  }
  // Les autres langues gardent leur ticket et leur réduction.
  assert.ok(campagne('e2', 'fr', SOIR, { promo: true, pourcent: REDUC }).html.includes('class="prix-big"'));
  assert.equal(campagne('e1', 'it', SOIR, { promo: true, pourcent: REDUC }).promo, true);
});

test('le lien de l\'e-mail ne porte que la source et la façon de faire', () => {
  assert.equal(lien('fr', 'e1'), 'https://quiz-couple.com/evaluation-de-couple/?src=email-e1');
  assert.equal(lien('en', 'e2', { solo: true }), 'https://quiz-couple.com/en/relationship-assessment/?src=email-e2&mode=solo#facons');
  for (const lang of LANGUES) assert.match(lien(lang, 'e1'), /^https:\/\/quiz-couple\.com\/(?:[a-z]{2}\/)?[a-z-]+\/\?src=email-e1$/);
});

test('chaque page à porte e-mail a sa famille, un jeu et une source inconnue prennent « general »', () => {
  // Le jeu de soirée (groupe « jeu ») n'est pas un test : « Merci d'avoir
  // fait un test » sonnerait faux, il prend l'intro générale.
  for (const [cle, id] of Object.entries(CAPTURE_PAGES)) {
    if (BILAN_ENTREES[cle].groupe === 'jeu') assert.equal(angleDe(id), 'general', id);
    else assert.notEqual(angleDe(id), 'general', id);
  }
  assert.equal(angleDe('soiree'), 'general');
  assert.equal(angleDe('toxique'), 'doute');
  assert.equal(angleDe('mariage'), 'projet');
  assert.equal(angleDe('tester-couple'), 'score');
  assert.equal(angleDe('ebook'), 'general');
  assert.equal(angleDe(undefined), 'general');
});

test('les champs du contact : salutation avec ou sans prénom, intro de la famille, en texte brut', () => {
  for (const type of TYPES) {
    for (const lang of LANGUES) {
      for (const angle of ANGLES) {
        for (const prenom of ['Zoë-Marie', null]) {
          const a = attributsContact({ type, lang, angle, prenom }, '2026-10-24');
          assert.deepEqual(Object.keys(a).sort(), ['INTRO', 'LANGUE', 'PARCOURS', 'SALUTATION']);
          assert.equal(a.LANGUE, lang);
          assert.equal(a.PARCOURS, '2026-10-24');
          assert.ok(a.INTRO.length <= 250, `${type} ${lang} ${angle} : INTRO de ${a.INTRO.length} signes`);
          assert.equal(a.INTRO, attributsContact({ type, lang, angle, prenom: null }, 'x').INTRO);
          assert.ok(!/[<>&{}]|\[\[/.test(a.SALUTATION + a.INTRO), `${type} ${lang} ${angle}`);
          assert.equal(a.SALUTATION.includes('Zoë-Marie'), !!prenom);
          assert.ok(a.INTRO.length > 40);
          // L'accroche suit le titre : elle commence par une majuscule, en allemand aussi
          // (en japonais, par un caractère japonais ou par « Quiz Couple »).
          assert.match(a.INTRO, /^[A-ZÀ-ÖØ-Þ¡¿\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Han}]/u, `${type} ${lang} ${angle}`);
        }
      }
    }
  }
  assert.equal(attributsContact({ type: 'e1', lang: 'fr', angle: 'doute', prenom: 'Julie' }, 'x').SALUTATION, `Coucou Julie${NBSP}!`);
  assert.equal(attributsContact({ type: 'e1', lang: 'fr', angle: 'doute', prenom: null }, 'x').SALUTATION, `Coucou${NBSP}!`);
  assert.equal(attributsContact({ type: 'e2', lang: 'es', angle: 'score', prenom: 'Lucía' }, 'x').SALUTATION, '¡Hola, Lucía!');
  // Un prénom piégé ne passe ni balise ni marqueur à Brevo.
  const piege = attributsContact({ type: 'e1', lang: 'en', angle: 'score', prenom: '<b>{{ contact.X }}</b>' }, 'x');
  assert.ok(!/[<>{}]/.test(piege.SALUTATION));
});

test('les intros changent avec la famille du test, et « doute » ne suppose pas un bon moment', () => {
  for (const lang of LANGUES) {
    const vues = new Set(['score', 'projet', 'doute'].map((angle) => attributsContact({ type: 'e1', lang, angle }, 'x').INTRO));
    assert.equal(vues.size, 3, lang);
  }
  const doute = attributsContact({ type: 'e1', lang: 'fr', angle: 'doute' }, 'x').INTRO;
  assert.ok(!doute.includes('plu') && !doute.includes('Envie'), 'pas de ton léger après un test de doute');
});

test('typographie : insécables du français, pourcentage des autres langues', () => {
  assert.equal(typo('Prêt ? Oui : -20 %', 'fr'), `Prêt${NBSP}? Oui${NBSP}: -20${NBSP}%`);
  assert.equal(typo('-20 %', 'de'), `-20${NBSP}%`);
  assert.equal(typo('20% off: now', 'en'), '20% off: now');
  assert.equal(typo('entre 50 y 90 €', 'es'), `entre 50 y 90${NBSP}€`);
  assert.equal(typo('entre 60 et 100 €.', 'fr'), `entre 60 et 100${NBSP}€.`);
  const c = campagne('e2', 'fr', SOIR, { promo: true, pourcent: REDUC });
  assert.equal(c.sujet, `Compte commun ou chacun son argent${NBSP}?`);
});

test('verifier refuse un marqueur oublié et une balise de Brevo qu\'on n\'a pas voulue', () => {
  const ok = campagne('e1', 'fr', SOIR).html;
  assert.throws(() => verifier(ok.replace('</body>', '[[oubli]]</body>')), /oubli/);
  assert.throws(() => verifier(ok.replace('</body>', '{% if x %}</body>')), /Brevo/);
  assert.throws(() => verifier(ok.replace('</body>', '{{ contact.EMAIL }}</body>')), /Brevo/);
  assert.throws(() => verifier(ok.replace('{{ unsubscribe }}', '#')), /unsubscribe/);
});

test('la maquette : tout dans la langue, les images du site, les liens des tests', () => {
  for (const lang of LANGUES) {
    const c = campagne('e1', lang, SOIR);
    assert.ok(c.html.includes(`<html lang="${lang}"`) && c.html.includes(`<div lang="${lang}"`));
    for (const n of ['mascottes-coucou.png', 'mascotte-instagram.png', 'voir-langage-amour.png', 'voir-qui-connait.png', `voir-tu-preferes-${lang}.png`]) {
      assert.ok(c.html.includes(`https://quiz-couple.com/email/${n}`), `${lang} ${n}`);
    }
    if (lang !== 'fr') {
      for (const mot of ['Tests · Quiz · Jeux', 'J’y vais', 'J&#39;y vais', 'aussi sur', 'On se retrouve', 'te font coucou']) assert.ok(!c.html.includes(mot), `${lang} : ${mot}`);
    }
  }
  // Le pied : le nom de l'éditeur et un lien vers les mentions légales, jamais l'adresse postale.
  // En japonais, le nom officiel de l'expéditeur (voir le test de la loi japonaise, plus bas).
  for (const lang of LANGUES) {
    const c = campagne('e2', lang, SOIR);
    assert.ok(!/Bruges|67000/.test(c.html), `${lang} : adresse postale dans l'e-mail`);
    assert.ok(c.html.includes(lang === 'ja' ? 'Thomas Owaller' : 'Quiz Couple · Visibilitea'), lang);
    assert.match(c.html, /href="https:\/\/quiz-couple\.com\/(?:[a-z]{2}\/)?(?:mentions-legales|legal-notice|aviso-legal|impressum|note-legali|juridische-informatie|unei-sha-joho)\/"/);
  }
  // Les images existent bien dans le dossier que le site publie.
  for (const l of LANGUES) assert.ok(readFileSync(new URL(`../../public/email/voir-tu-preferes-${l}.png`, import.meta.url)).length > 1000);
});

// La loi japonaise sur les e-mails publicitaires (特定電子メール法, article 4,
// et article 7 de son règlement d'application, relus dans la ligne directrice
// du ministère des Affaires intérieures et de l'Agence de la consommation,
// août 2011, p. 24 à 27) vaut aussi pour un e-mail envoyé de l'étranger qui
// arrive au Japon. Dans l'e-mail même : le nom officiel de l'expéditeur, pas
// seulement une marque, et le lien de désinscription avec, juste à côté, la
// phrase qui dit qu'on peut se désinscrire ; l'adresse et le contact peuvent
// être sur une page liée, à un clic, pourvu qu'on le voie. 14 décembre 2026,
// lot 11 de docs/langues/ja/AVANCEMENT.md.
test('le japonais : le pied que demande la loi japonaise sur les e-mails publicitaires, dans les deux versions', { skip: !LANGUES.includes('ja') }, () => {
  for (const type of TYPES) {
    for (const version of VERSIONS) {
      const c = campagne(type, 'ja', SOIR, { version });
      assert.ok(c.html.includes('送信者：Thomas Owaller（フランスの個人事業。屋号：Visibilitea）'), `${type} ${version} : expéditeur`);
      // La phrase de désinscription est le texte même du lien de désinscription.
      assert.match(c.html, /<a href="\{\{ unsubscribe \}\}"[^>]*>配信停止の手続きはこちら<\/a>/, `${type} ${version} : désinscription`);
      assert.match(c.html, /<a href="https:\/\/quiz-couple\.com\/ja\/unei-sha-joho\/"[^>]*>運営者情報（住所・お問い合わせ先）<\/a>/, `${type} ${version} : adresse et contact à un clic`);
      assert.ok(!/Bruges|67000/.test(c.html), `${type} ${version} : adresse postale`);
      // Pas de guillemets français ni d'espace insécable dans un texte japonais.
      assert.ok(!/[«»“”]|\u00a0/.test(c.sujet + c.apercu), `${type} ${version} : typographie`);
    }
  }
  // Le prix au format japonais, en euros, comme sur la page de vente.
  assert.equal(prixDu('ja', SOIR, false).prix, '€7.90');
  assert.equal(prixDu('ja', SOIR, false).prixChacun, '€3.95');
  const b = campagne('e1', 'ja', SOIR, { version: 'b' });
  // Le nom d'expéditeur reste en lettres latines, comme dans les autres
  // langues : Brevo ne dit nulle part qu'il accepte un nom en japonais, et
  // un refus arrêterait tout le passage du soir.
  assert.equal(b.expediteur, 'Quiz Couple (Thomas)');
  assert.match(b.expediteur, /^[\x20-\x7e]+$/);
  // Deux phrases japonaises se suivent sans espace.
  assert.ok(b.html.includes('レポートはふたりで€7.90です。恋人が乗り気でないときは'), b.html.slice(0, 2000));
  // Pas d'édition japonaise du livre : le PS reste la phrase de la page de vente.
  assert.ok(!LANGUES_LIVRE.includes('ja'));
  assert.ok(b.html.includes('<strong>追伸：</strong>カップルは、'));
});

test('pourContact remplit les champs comme Brevo le ferait', () => {
  const c = campagne('e1', 'it', SOIR);
  const a = attributsContact({ type: 'e1', lang: 'it', angle: 'projet', prenom: 'Giulia' }, 'x');
  const html = pourContact(c.html, a, 'https://exemple.test/desinscription');
  assert.ok(html.includes('Ciao Giulia!'));
  assert.ok(html.includes('https://exemple.test/desinscription'));
  assert.ok(!html.includes('{{'));
});

test('l\'e2 montre une vraie question de l\'évaluation, et l\'e1 signe du PS de la page de vente', () => {
  const lire = (chemin) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  for (const lang of LANGUES) {
    const argent = lire(`../../${lang}/bilan-questions.json`).domaines.argent;
    const q = argent.questions.arg1;
    const e2 = campagne('e2', lang, SOIR, { promo: true, pourcent: REDUC });
    // La carte : le domaine, la question et ses quatre réponses, telles que l'évaluation les pose.
    for (const x of [argent.titre, q.q, ...q.o]) assert.ok(e2.html.includes(esc(x)), `${lang} : ${x}`);
    // L'explication cite la première réponse, et la dernière jusqu'à sa virgule.
    assert.ok(e2.html.includes(esc(typo(q.o[0], lang))), `${lang} : réponse citée`);
    assert.ok(e2.html.includes(esc(typo(q.o[3].split(',')[0], lang))), `${lang} : seconde réponse citée`);
    // Plus de « déjà commencée ? » : l'adresse d'une évaluation ne reçoit pas le parcours.
    assert.equal(e2.html.split(esc(q.q)).length, 2, `${lang} : la question une seule fois`);
    // Le PS de l'e1 est la phrase de Thomas sur la page de vente, dans la langue.
    const accroche = lire(`../../${lang}/bilan.json`).lp.prix.accroche;
    const e1 = campagne('e1', lang, SOIR, { promo: false });
    assert.ok(e1.html.includes(esc(typo(accroche, lang))), `${lang} : PS`);
    assert.ok(!campagne('e2', lang, SOIR).html.includes(esc(typo(accroche, lang))), `${lang} : pas de PS dans l'e2`);
    // Le code n'est plus écrit dans le ticket : il s'applique tout seul.
    assert.ok(!campagne('e1', lang, SOIR, { promo: true, pourcent: REDUC }).html.includes('LOVE20'), `${lang} : code dans l'e1`);
  }
});

test('les textes évitent les formules toutes faites relevées le 24 octobre 2026', () => {
  const interdits = /Envie d'aller plus loin|longueur d'onde|Want to go further|same page|misma onda|Wellenlänge|lunghezza d'onda|ir más allá|weiter zu gehen|andare oltre/i;
  for (const type of TYPES) {
    for (const lang of LANGUES) {
      const c = campagne(type, lang, SOIR);
      c.html += campagne(type, lang, SOIR, { version: 'b' }).html;
      const intros = ANGLES.map((angle) => attributsContact({ type, lang, angle }, 'x').INTRO).join(' ');
      assert.ok(!interdits.test(c.sujet + c.apercu + c.html + intros), `${type} ${lang}`);
    }
  }
});

test('le test A/B : chaque adresse a sa version, la même de l\'e1 à l\'e2, et à peu près une sur deux', () => {
  assert.equal(versionDe('Lea@Exemple.FR '), versionDe('lea@exemple.fr'));
  const n = { a: 0, b: 0 };
  for (let i = 0; i < 4000; i++) n[versionDe(`personne${i}@exemple.fr`)]++;
  assert.ok(n.a > 1800 && n.b > 1800, JSON.stringify(n));
  assert.deepEqual(VERSIONS, ['a', 'b']);
  assert.throws(() => campagne('e1', 'fr', SOIR, { version: 'c' }), /version/);
});

test('la version sobre : sans image ni ticket, un seul lien vers l\'évaluation, signée de Thomas, dans les cinq langues', () => {
  const lireT = (l) => lireTextes(l);
  for (const type of TYPES) {
    for (const lang of LANGUES) {
      for (const promo of [true, false]) {
        const c = campagne(type, lang, SOIR, { version: 'b', promo, pourcent: REDUC });
        const t = lireT(lang);
        assert.equal(c.version, 'b');
        assert.equal(c.expediteur, t.sobre.expediteur, `${type} ${lang}`);
        assert.ok(verifier(c.html));
        for (const m of MARQUEURS_BREVO) assert.ok(c.html.includes(m), `${type} ${lang} ${m}`);
        assert.match(c.html, new RegExp(`<html lang="${lang}"`));
        assert.ok(!/<img|line-through|<!--/.test(c.html), `${type} ${lang} : image, prix barré ou commentaire`);
        // Le même sujet et le même aperçu que la maquette : seul le corps change.
        const a = campagne(type, lang, SOIR, { promo, pourcent: REDUC });
        assert.equal(c.sujet, a.sujet);
        assert.equal(c.apercu, a.apercu);
        assert.equal(a.expediteur, null);
        // Les liens : l'évaluation une fois (avec la source de la version
        // sobre), la désinscription et les mentions légales ; et dans l'e1
        // d'une langue où le livre est en vente, la page du livre (22 novembre 2026).
        const liens = [...c.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        const avecLivre = type === 'e1' && LANGUES_LIVRE.includes(lang);
        assert.equal(liens.length, avecLivre ? 4 : 3, `${type} ${lang} : ${liens.join(' ')}`);
        assert.equal(liens.filter((x) => x.includes(`src=email-${type}-sobre`)).length, 1);
        if (avecLivre) assert.equal(liens.filter((x) => x === lienLivre(lang)).length, 1, `${lang} : lien du livre`);
        assert.ok(liens.includes('{{ unsubscribe }}'));
        // Le prix, dit dans une phrase, et la réduction seulement quand elle vaut.
        const p = prixDu(lang, SOIR, promo, REDUC);
        // Une fois chacun : avec la réduction, « 7,92 € ... au lieu de 9,90 € » ;
        // sans, le prix habituel seul.
        const fois = (x) => c.html.split(x).length - 1;
        if (LANGUES_SANS_PRIX.includes(lang)) {
          // Sans prix : la phrase de la note de l'e1, aucun montant.
          assert.ok(!c.html.includes('€'), `${type} ${lang} : montant`);
          assert.equal(fois(t.e1.note), 1, `${type} ${lang} : note`);
          continue;
        }
        assert.equal(fois(p.prix), 1, `${type} ${lang} : prix`);
        assert.equal(fois(p.prixBase), 1, `${type} ${lang} : prix habituel`);
      }
    }
  }
  // Le PS de Thomas reste dans l'e1 sobre d'une langue sans le livre (en
  // français, le livre l'a remplacé le 22 novembre 2026), la question
  // d'exemple dans l'e2 sobre.
  const e1 = campagne('e1', 'it', SOIR, { version: 'b' });
  assert.ok(e1.html.includes('<strong>P.S.</strong> Le coppie dimenticano troppo spesso'), e1.html.slice(-1200));
  assert.ok(campagne('e1', 'fr', SOIR, { version: 'b' }).html.includes('<strong>PS\u00a0:</strong> j\'ai aussi sorti un livre'));
  const e2 = campagne('e2', 'fr', SOIR, { version: 'b' });
  assert.ok(e2.html.includes('<strong>Votre argent dans le couple, idéalement...</strong><br>– Tout en commun'));
  assert.ok(e2.html.includes('«\u00a0Tout en commun\u00a0» et l\'autre «\u00a0Chacun son argent\u00a0»'));
});

test('le livre en PS de l\'e1 sobre (22 novembre 2026) : en français, en anglais et en espagnol (2 décembre 2026), vers la page du livre, jamais Amazon', () => {
  const lire = (chemin) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
  assert.deepEqual(LANGUES_LIVRE, ['fr', 'en', 'es']);
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const NOV = new Date('2026-11-22T17:55:00Z');
  const VEILLE = new Date('2026-12-23T17:55:00Z');
  const NOEL = new Date('2026-12-24T17:55:00Z');
  const FEV = new Date('2027-02-01T17:55:00Z');
  for (const lang of LANGUES) {
    const t = lireTextes(lang);
    const accroche = lire(`../../${lang}/bilan.json`).lp.prix.accroche;
    const e1 = campagne('e1', lang, NOV, { version: 'b' });
    if (!LANGUES_LIVRE.includes(lang)) {
      // Pas de livre dans la langue : le PS reste la phrase de la page de vente.
      assert.equal(e1.livre, false, lang);
      assert.equal(psLivre(lang, NOV), null, lang);
      assert.ok(e1.html.includes(esc(typo(accroche, lang))), `${lang} : PS de la page de vente`);
      assert.ok(!/livre-quiz-couple|bucket-list-book|libro-para-parejas/.test(e1.html), `${lang} : lien du livre`);
      continue;
    }
    const titre = lire(`../../${lang}/livre.json`).livre.titre;
    assert.equal(e1.livre, true, lang);
    assert.ok(e1.html.includes(esc(typo(titre, lang))), `${lang} : titre de l'édition`);
    assert.ok(!e1.html.includes(esc(typo(accroche, lang))), `${lang} : un seul PS`);
    assert.ok(e1.html.includes(`href="${esc(lienLivre(lang))}"`), `${lang} : lien`);
    assert.match(lienLivre(lang), /^https:\/\/quiz-couple\.com\/([a-z]{2}\/)?[a-z-]+\/\?src=email-e1$/);
    // Jamais un lien vers Amazon ni le nom d'Amazon dans l'e-mail (règlement des Partenaires).
    assert.ok(!/amazon|amzn|link\.amazon/i.test(e1.html), `${lang} : Amazon`);
    // Noël tant que la page du livre en parle le lendemain, un cadeau tout court ensuite.
    const phrase = (instant) => campagne('e1', lang, instant, { version: 'b' }).html;
    // La dernière phrase, jusqu'au lien : « Si tu cherches un cadeau de Noël pour... ».
    const fin = (x) => esc(typo(x.split('. ').pop().split('[')[0], lang));
    const noel = fin(t.sobre.livre.noel);
    const cadeau = fin(t.sobre.livre.cadeau);
    assert.ok(phrase(NOV).includes(noel) && /No[eë]l|Christmas|Navidad/.test(phrase(NOV)), `${lang} : Noël en novembre`);
    assert.ok(/No[eë]l|Christmas|Navidad/.test(phrase(VEILLE)), `${lang} : Noël le 23 au soir`);
    assert.ok(!/No[eë]l|Christmas|Navidad/.test(phrase(NOEL)), `${lang} : plus Noël le 24 au soir`);
    assert.ok(!/No[eë]l|Christmas|Navidad/.test(phrase(FEV)), `${lang} : pas Noël en février`);
    assert.ok(phrase(FEV).includes(cadeau), `${lang} : la phrase du cadeau`);
    assert.ok(verifier(e1.html));
    // Ni dans l'e2, ni dans la maquette.
    assert.ok(!campagne('e2', lang, NOV, { version: 'b' }).html.includes(esc(typo(titre, lang))), `${lang} : e2`);
    assert.ok(!campagne('e1', lang, NOV).html.includes(esc(typo(titre, lang))), `${lang} : maquette`);
  }
});
