// L'e-mail du rapport : textes complets dans les sept langues, rien du
// contenu du rapport dans le corps, pièce jointe en base64, adresses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messageRapport, messageLien, emailPropre, masquerEmail, nomFichier, creerCourriel, messagePret, messageRelance, messageReprise, minutesRestantes } from '../courriel.mjs';

test('le message dans les sept langues, sans accolade restée', () => {
  for (const lang of ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja']) {
    for (const mode of ['duo', 'solo']) {
      const m = messageRapport({ lang, a: 'Léa', b: 'Thomas', mode, moi: 'Léa', url: 'https://quiz-couple.com/x/#b=1&t=2' });
      for (const champ of [m.sujet, m.html, m.texte]) {
        assert.ok(!/\{[a-z]+\}/i.test(champ), lang + ' : ' + champ.slice(0, 80));
        assert.ok(champ.includes('Léa'), lang);
      }
      // le pied ne porte que le nom de la boîte et le site : l'identité
      // complète du vendeur est sur le PDF et sur les pages légales
      assert.ok(m.html.includes('Visibilitea') && m.html.includes('quiz-couple.com'), lang);
      assert.ok(!m.html.includes('SIRET') && !m.texte.includes('SIRET'), lang);
      assert.ok(!m.html.includes('Strasbourg') && !m.texte.includes('Strasbourg'), lang);
      if (mode === 'solo') assert.ok(!m.sujet.includes('Thomas'), lang + ' : le sujet solo ne nomme que la personne');
      // la carte commune : les personnages, le bouton du PDF, le lien pour lire en ligne
      assert.ok(m.html.includes('https://quiz-couple.com/email/mascottes-coucou.png'), lang);
      assert.ok(m.html.includes('#b=1&amp;t=2&amp;pdf=1') && m.texte.includes('#b=1&t=2&pdf=1'), lang);
      assert.ok(m.html.includes('href="https://quiz-couple.com/x/#b=1&amp;t=2"'), lang + ' : lire en ligne');
      // la confirmation de la renonciation, avec le lien des CGV, toujours là
      const cgv = { fr: '/conditions-generales-de-vente/', en: '/en/terms-of-sale/', es: '/es/condiciones-generales-de-venta/', de: '/de/agb/', it: '/it/condizioni-generali-di-vendita/', nl: '/nl/algemene-voorwaarden/', ja: '/ja/riyo-kiyaku/' }[lang];
      assert.ok(m.html.includes('<a href="https://quiz-couple.com' + cgv + '"'), lang + ' : lien des CGV');
      assert.ok(m.texte.includes('https://quiz-couple.com' + cgv), lang);
      assert.ok(/293(?: |条)B/.test(m.html) && /293(?: |条)B/.test(m.texte), lang);
      // un e-mail qu'on ne peut pas « arrêter » : il n'y en aura pas d'autre
      assert.ok(!m.html.includes('arret=1'), lang);
      // aucun nombre de pages
      assert.ok(!/\d+\s*(pages|páginas|Seiten|pagine)/.test(m.texte), lang);
    }
  }
  // sans prénom de la personne : « Bonjour ! » à deux, son prénom seul(e)
  assert.ok(messageRapport({ lang: 'fr', a: 'Léa', b: 'Tom', mode: 'duo' }).html.includes('Bonjour\u00a0!'));
  assert.ok(messageRapport({ lang: 'fr', a: 'Léa', b: 'Tom', mode: 'solo' }).html.includes('Bonjour Léa\u00a0!'));
});

test('un prénom avec des balises est échappé', () => {
  const m = messageRapport({ lang: 'fr', a: '<b>x</b>', b: 'Y', moi: '<b>x</b>' });
  assert.ok(!m.html.includes('<b>x</b>'));
  assert.ok(m.html.includes('&lt;b&gt;x&lt;/b&gt;'));
});

test('adresses : contrôle, masque, nom de fichier', () => {
  assert.equal(emailPropre(' Lea.Martin@Gmail.COM '), 'lea.martin@gmail.com');
  for (const faux of ['', 'a@b', 'a b@c.fr', 'x@y.c', '<a@b.fr>', 'a@@b.fr', 'a@b..fr', null, 3]) {
    assert.equal(emailPropre(faux), null, String(faux));
  }
  assert.equal(masquerEmail('lea@gmail.com'), 'l•••@gmail.com');
  assert.equal(nomFichier('fr', 'Léa', 'Thomas'), 'evaluation-de-couple-lea-et-thomas.pdf');
  assert.equal(nomFichier('de', 'Jürgen', 'Anna-Maria Strauß'), 'beziehungsanalyse-jurgen-und-anna-maria-strauss.pdf');
  assert.equal(nomFichier('en', '李', '!!'), 'relationship-assessment-x-and-x.pdf');
  assert.equal(nomFichier('it', 'Giulia', 'Marco', 'solo'), 'valutazione-di-coppia-giulia.pdf');
  // En japonais, un prénom en kanji ou en kana ne laisse pas de « x » : le
  // nom du fichier s'en passe ; un prénom en lettres latines, même en pleine
  // chasse, reste ; à deux, les deux prénoms ou aucun.
  assert.equal(nomFichier('ja', 'さくら', 'はると'), 'kankei-shindan.pdf');
  assert.equal(nomFichier('ja', 'Sakura', 'Ｈａｒｕｔｏ'), 'kankei-shindan-sakura-to-haruto.pdf');
  assert.equal(nomFichier('ja', 'Sakura', 'はると'), 'kankei-shindan.pdf');
  assert.equal(nomFichier('ja', 'Sakura', '', 'solo', 'point'), 'hitori-kankei-shindan-sakura.pdf');
  assert.equal(nomFichier('ja', '美咲', '', 'solo', 'point'), 'hitori-kankei-shindan.pdf');
});

// Le japonais (9 décembre 2026) : 「さん」 après chaque prénom, aucun
// caractère qui trahisse une autre langue, la confirmation légale en
// japonais, les deux-points en pleine chasse dans le texte brut.
test('les e-mails japonais : さん, ponctuation japonaise, confirmation légale', () => {
  const m = messageRapport({ lang: 'ja', a: 'さくら', b: 'はると', mode: 'duo', moi: 'さくら', url: 'https://quiz-couple.com/ja/kankei-shindan/#b=1&t=2' });
  assert.ok(m.sujet.includes('さくらさんとはるとさん'), m.sujet);
  assert.ok(m.html.includes('さくらさん、こんにちは！'));
  assert.ok(m.texte.includes('レポートをダウンロード（PDF）：https://quiz-couple.com/ja/kankei-shindan/#b=1&t=2&pdf=1'), m.texte);
  assert.ok(m.texte.includes('14日間の撤回期間') && m.texte.includes('第293条B'));
  assert.ok(m.html.includes('<a href="https://quiz-couple.com/ja/riyo-kiyaku/"'));
  // Le nom officiel de l'expéditeur, en lettres latines, et la page de
  // l'adresse et du contact, à un clic (le 特定電子メール法, 14 décembre 2026).
  assert.ok(m.html.includes('送信者：Thomas Owaller（フランスの個人事業。屋号：Visibilitea）'));
  assert.ok(m.html.includes('<a href="https://quiz-couple.com/ja/unei-sha-joho/"'));
  assert.ok(m.texte.includes('運営者情報（住所・お問い合わせ先）：https://quiz-couple.com/ja/unei-sha-joho/'));
  for (const s of [m.sujet, m.texte]) {
    assert.ok(!/[«»“”]|\s[:;!?]|[a-zà-ÿ]{3,} [a-zà-ÿ]{3,}/i.test(s.replace(/https?:\S+|quiz-couple\.com|Quiz Couple|Thomas Owaller|Visibilitea|PDF/g, '')), s.slice(0, 120));
  }
  // La citation n'est pas en italique.
  const r = messageRelance({ lang: 'ja', mode: 'duo', moi: 'さくら', autre: 'はると', url: 'https://quiz-couple.com/x/', arret: 'https://quiz-couple.com/x/&arret=1', prix: 790, prixBase: 790, promo: null });
  assert.ok(r.html.includes('font-style:normal') && !r.html.includes('font-style:italic'));
  assert.ok(r.html.includes('はるとさん'));
  assert.ok(r.html.includes('€3.95'), 'ひとりあたり€3.95');
  // Le lien perdu d'un point dit son nom.
  const l = messageLien({ lang: 'ja', liens: [{ a: 'さくら', b: '', mode: 'solo', formule: 'point', url: 'https://quiz-couple.com/x/#b=1&t=2' }] });
  assert.ok(l.sujet.includes('ひとりで受ける関係診断') && l.html.includes('さくらさん、こんにちは！'));
});

test('envoi par Resend : en-têtes, pièce jointe, erreur remontée', async () => {
  const appels = [];
  const f = async (url, options) => { appels.push({ url, ...options }); return new Response(JSON.stringify({ id: 'em_1' }), { status: 200 }); };
  const c = creerCourriel({ cle: 're_test', fetch: f });
  const r = await c.envoyer({ a: 'lea@gmail.com', sujet: 's', html: '<p>h</p>', texte: 't', pieces: [{ nom: 'r.pdf', octets: new Uint8Array([37, 80, 68, 70]) }] });
  assert.equal(r.id, 'em_1');
  const corps = JSON.parse(appels[0].body);
  assert.equal(appels[0].url, 'https://api.resend.com/emails');
  assert.equal(appels[0].headers.Authorization, 'Bearer re_test');
  assert.deepEqual(corps.to, ['lea@gmail.com']);
  assert.equal(corps.attachments[0].content, 'JVBERg==');
  assert.equal(corps.reply_to, 'infoquizcouple@gmail.com');
  const mauvais = creerCourriel({ cle: 'k', fetch: async () => new Response('{"message":"nope"}', { status: 422 }) });
  await assert.rejects(() => mauvais.envoyer({ a: 'x@y.fr', sujet: 's', html: 'h', texte: 't' }), /resend 422/);
});

// Les e-mails sur l'évaluation (rapport prêt, rappel, reprise) : la maquette
// des e-mails du parcours, dans les sept langues, sans rien du rapport.
test('rapport prêt, rappel et reprise : sept langues, rien d\'oublié, rien du rapport', () => {
  const base = { url: 'https://quiz-couple.com/x/#b=1&t=2', arret: 'https://quiz-couple.com/x/#b=1&t=2&arret=1', prix: 792, prixBase: 990 };
  for (const lang of ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja']) {
    for (const mode of ['duo', 'solo']) {
      for (const promo of [{ pourcent: 20 }, null]) {
        const o = { ...base, lang, mode, moi: 'Léa', autre: 'Tom', promo, prix: promo ? 792 : 990 };
        const cas = [
          messageRelance(o),
          messageReprise({ ...o, variante: 'moi', progression: { repondu: 64, total: 100 }, autreFini: true }),
          messageReprise({ ...o, variante: 'moi', progression: { repondu: 0, total: 90 } }),
        ];
        if (mode === 'duo') {
          cas.push(messagePret(o));
          cas.push(messageReprise({ ...o, variante: 'autre', progression: { repondu: 37, total: 100 } }));
          cas.push(messageReprise({ ...o, variante: 'autre', invite: true }));
        }
        for (const m of cas) {
          for (const champ of [m.sujet, m.html, m.texte]) {
            assert.ok(!/\{[a-z]+\}|\[\[|undefined|NaN/i.test(champ), lang + ' ' + mode + ' : ' + champ.slice(0, 120));
          }
          assert.ok(m.sujet.length > 10 && m.sujet.length < 80, m.sujet);
          assert.ok(m.html.includes('href="https://quiz-couple.com/x/#b=1&amp;t=2"'), lang);
          assert.ok(m.html.includes('#b=1&amp;t=2&amp;arret=1') && m.texte.includes('&arret=1'), lang);
          assert.ok(m.html.includes('https://quiz-couple.com/email/mascottes-coucou.png'), lang);
          assert.ok(m.html.includes('lang="' + lang + '"'), lang);
          assert.ok(m.html.includes('Visibilitea') && !m.html.includes('Strasbourg'), lang);
          // Ce que contient le rapport en général, jamais ses chiffres.
          assert.ok(!/\d+\s*(accords?|écarts?)/i.test(m.texte), lang);
        }
        // Le ticket du rappel : le prix barré seulement pendant une réduction.
        assert.equal(cas[0].html.includes('line-through'), !!promo, lang + ' ' + mode);
      }
    }
  }
  // Le prix par personne (à deux), la durée restante.
  const r = messageRelance({ ...base, lang: 'fr', mode: 'duo', moi: 'Léa', autre: 'Tom', promo: { pourcent: 20 } });
  assert.ok(r.html.includes('Soit 3,96\u00a0€ chacun\u00a0: moins qu&#39;une place de ciné'), r.html.slice(r.html.indexOf('Soit'), r.html.indexOf('Soit') + 80));
  assert.ok(r.html.includes('9,90\u00a0€') && r.html.includes('7,92\u00a0€'));
  assert.equal(minutesRestantes(36, false), 5);
  assert.equal(minutesRestantes(60, false), 10);
  assert.equal(minutesRestantes(100, false), 20);
  assert.equal(minutesRestantes(2, false), 5);
  assert.equal(minutesRestantes(100, true), 25, 'seul(e) : cent questions et une trentaine de perceptions');
  // Un prénom piégé est échappé partout.
  const p = messageReprise({ ...base, lang: 'fr', mode: 'duo', moi: '<b>x</b>', autre: 'Y', variante: 'moi', progression: { repondu: 10, total: 100 } });
  assert.ok(!p.html.includes('<b>x</b>') && p.html.includes('&lt;b&gt;x&lt;/b&gt;'));
});

// Le lien personnel : un lien, plusieurs (une carte par évaluation), aucun.
test('le lien personnel : un, plusieurs ou aucun, sept langues', () => {
  const un = [{ a: 'Léa', b: 'Tom', mode: 'duo', url: 'https://quiz-couple.com/x/#b=1&t=aaa' }];
  const deux = un.concat([{ a: 'Léa', b: 'Sam', mode: 'solo', url: 'https://quiz-couple.com/x/#b=2&t=bbb' }]);
  for (const lang of ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja']) {
    for (const [liens, rotation] of [[un, false], [un, true], [deux, true], [[], true]]) {
      const m = messageLien({ lang, liens, rotation });
      for (const champ of [m.sujet, m.html, m.texte]) assert.ok(!/\{[a-z]+\}/i.test(champ), lang + ' : ' + champ.slice(0, 80));
      assert.ok(m.html.includes('https://quiz-couple.com/email/mascottes-coucou.png'), lang);
      assert.ok(m.html.includes('Visibilitea') && !m.html.includes('arret=1'), lang);
      for (const x of liens) {
        assert.ok(m.texte.includes(x.url), lang + ' : le lien en clair dans le texte');
        assert.ok(m.html.includes('href="' + x.url.replace(/&/g, '&amp;') + '"'), lang + ' : le bouton');
      }
      if (liens.length) assert.ok(m.html.includes('Léa'), lang + ' : son prénom');
    }
    // plusieurs : une carte par évaluation, nommée
    const p = messageLien({ lang, liens: deux, rotation: true });
    assert.equal((p.html.match(/#b=\d&amp;t=/g) || []).length, 4, lang + ' : bouton et adresse en clair, deux fois');
    // aucun : le bouton mène à la page de l'évaluation
    const a = messageLien({ lang, liens: [], rotation: true });
    assert.ok(/href="https:\/\/quiz-couple\.com\/(?:[a-z]{2}\/)?[a-z-]+\/"/.test(a.html), lang);
    assert.ok(!a.html.includes('#b='), lang);
  }
  assert.ok(messageLien({ lang: 'fr', liens: un, rotation: true }).texte.includes("l'ancien ne fonctionne plus"));
  assert.ok(!messageLien({ lang: 'fr', liens: un, rotation: false }).texte.includes("l'ancien ne fonctionne plus"));
  assert.ok(messageLien({ lang: 'en', liens: [], rotation: true }).texte.includes('No relationship assessment'));
  assert.ok(messageLien({ lang: 'fr', liens: un, rotation: false }).html.includes('Bonjour Léa\u00a0!'));
  assert.ok(messageLien({ lang: 'fr', liens: [], rotation: true }).html.includes('Bonjour\u00a0!'));
});

// Le point sur ma relation (4 novembre 2026) : le lien perdu d'un point dit
// son nom (sujet, bouton, pied), jamais « l'évaluation de couple » ; les
// rappels du point ont leur pied.
test('le lien perdu et les rappels d\'un point disent son nom, dans les sept langues', () => {
  const NOMS = { fr: 'point sur votre relation', en: 'relationship check-up', es: 'Mi relación, en claro', de: 'Wo steht meine Beziehung?', it: 'punto sulla tua relazione', nl: 'Waar staat mijn relatie?', ja: 'ひとりで受ける関係診断' };
  const DUO = { fr: 'évaluation de couple', en: 'relationship assessment', es: 'evaluación de pareja', de: 'Beziehungsanalyse', it: 'valutazione di coppia', nl: 'relatiecheck', ja: 'ふたりの関係診断' };
  for (const lang of Object.keys(NOMS)) {
    const m = messageLien({ lang, liens: [{ a: 'Léa', b: 'Tom', mode: 'solo', formule: 'point', url: 'https://quiz-couple.com/x/#b=1&t=2' }] });
    const brut = (s) => s.replace(/[  ]/g, ' ');
    assert.ok(brut(m.sujet).includes(NOMS[lang]), lang + ' : sujet « ' + m.sujet + ' »');
    assert.ok(!brut(m.sujet).toLowerCase().includes(DUO[lang].toLowerCase()), lang + ' : le sujet ne parle pas de l\'évaluation à deux');
    assert.ok(brut(m.texte).includes(NOMS[lang]), lang + ' : le texte nomme le point');
    assert.ok(!brut(m.texte).toLowerCase().includes(DUO[lang].toLowerCase()), lang + ' : le texte ne parle pas de l\'évaluation à deux');
    const r = messageRelance({ lang, mode: 'solo', formule: 'point', moi: 'Léa', autre: 'Tom', url: 'https://quiz-couple.com/x/', arret: 'https://quiz-couple.com/x/&arret=1', prix: 490, prixBase: 490, promo: null });
    assert.ok(brut(r.texte).includes(NOMS[lang]), lang + ' : le rappel nomme le point');
    assert.ok(!brut(r.texte).toLowerCase().includes(DUO[lang].toLowerCase()), lang + ' : le rappel ne parle pas de l\'évaluation à deux');
  }
});
