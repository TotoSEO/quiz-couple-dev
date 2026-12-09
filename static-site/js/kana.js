/*
 * Les prénoms japonais en kana, pour les outils qui calculent sur des prénoms :
 * la calculatrice de l'amour et les prénoms et signes, en japonais seulement
 * (leurs gabarits ne chargent ce fichier que pour une langue dont les textes
 * disent `calcul.methode: "kana"`). Rien ne part au serveur.
 *
 * QCKana.lire(texte) rend { kana, texte, base, autre } :
 *   kana  : une entrée par kana, { k: hiragana sans marque, m: 0, 2 (゛) ou 1 (゜) }
 *   texte : le prénom en hiragana, marques comprises (« じゆりえつと »)
 *   base  : le même sans les marques (« しゆりえつと »)
 *   autre : vrai quand il reste un kanji, une lettre latine ou une autre écriture,
 *           qu'on ne sait pas lire : la page demande alors des kana.
 * Les katakana deviennent des hiragana, les petites kana des grandes (ゃ → や,
 * っ → つ), le trait d'allongement ー répète la voyelle de la kana d'avant, et
 * ゝ ゞ répètent la kana d'avant. Espaces, ・ et ponctuation sont ignorés.
 */
(function () {
  'use strict';

  // Les 46 hiragana dans l'ordre du 五十音, et la voyelle de chacun (ん n'en a pas).
  var GOJUON = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
  var VOY = 'aiueoaiueoaiueoaiueoaiueoaiueoaiueoauoaiueoao ';
  var KANA_DE_VOYELLE = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };

  // Les traits (画数) de chaque hiragana, tels qu'on les apprend à l'école
  // (tableau des 46 kana d'eleschool-compass.com : き 4 traits, さ 3 traits).
  // Le ゛ compte 2 traits et le ゜ 1, ajoutés à la kana qui les porte.
  var TRAITS = {
    'あ': 3, 'い': 2, 'う': 2, 'え': 2, 'お': 3, 'か': 3, 'き': 4, 'く': 1, 'け': 3, 'こ': 2,
    'さ': 3, 'し': 1, 'す': 2, 'せ': 3, 'そ': 1, 'た': 4, 'ち': 2, 'つ': 1, 'て': 1, 'と': 2,
    'な': 4, 'に': 3, 'ぬ': 2, 'ね': 2, 'の': 1, 'は': 3, 'ひ': 1, 'ふ': 4, 'へ': 1, 'ほ': 4,
    'ま': 3, 'み': 2, 'む': 3, 'め': 2, 'も': 3, 'や': 3, 'ゆ': 2, 'よ': 2,
    'ら': 2, 'り': 2, 'る': 1, 'れ': 2, 'ろ': 1, 'わ': 2, 'を': 3, 'ん': 1
  };
  var PETITES = {
    'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お', 'っ': 'つ',
    'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ゎ': 'わ', 'ゕ': 'か', 'ゖ': 'け',
    'ゐ': 'い', 'ゑ': 'え'
  };
  var LETTRE = /\p{L}/u;

  function voyelle(k) {
    var i = GOJUON.indexOf(k && k.k !== undefined ? k.k : k);
    return i < 0 ? '' : VOY.charAt(i).trim();
  }
  function traits(k) { return (TRAITS[k.k] || 0) + (k.m || 0); }
  // Le nombre d'une kana : 1 à 9 dans l'ordre du 五十音 (あ 1, い 2... け 9, こ 1...).
  function valeur(k) {
    var i = GOJUON.indexOf(k.k);
    return i < 0 ? 0 : (i % 9) + 1;
  }

  function lire(entree) {
    var t = String(entree == null ? '' : entree).normalize('NFKC').normalize('NFD');
    var kana = [], autre = false, prec = null;
    for (var i = 0; i < t.length; i++) {
      var c = t.charAt(i), code = c.charCodeAt(0);
      if (code === 0x3099 || code === 0x309A) {
        if (prec && !prec.m) prec.m = code === 0x3099 ? 2 : 1;
        continue;
      }
      if (code >= 0x30A1 && code <= 0x30F6) c = String.fromCharCode(code - 0x60);
      if (c === 'ー') {
        var v = prec ? voyelle(prec) : '';
        if (v) { prec = { k: KANA_DE_VOYELLE[v], m: 0 }; kana.push(prec); }
        continue;
      }
      if (c === 'ゝ' || c === 'ヽ') {
        if (prec) { prec = { k: prec.k, m: 0 }; kana.push(prec); }
        continue;
      }
      if (PETITES[c]) c = PETITES[c];
      if (TRAITS[c]) { prec = { k: c, m: 0 }; kana.push(prec); continue; }
      if (LETTRE.test(c)) autre = true;
    }
    var base = '', texte = '';
    for (var j = 0; j < kana.length; j++) {
      base += kana[j].k;
      texte += kana[j].k + (kana[j].m === 2 ? '゙' : kana[j].m === 1 ? '゚' : '');
    }
    return { kana: kana, texte: texte.normalize('NFC'), base: base, autre: autre };
  }

  // La somme des nombres des kana d'un prénom, et le nombre du prénom : cette
  // somme réduite à un chiffre de 1 à 9 (la calculatrice). Le test des prénoms
  // et des signes réduit lui-même la somme, en gardant les nombres maîtres.
  function somme(lu) {
    var t = 0;
    for (var i = 0; i < lu.kana.length; i++) t += valeur(lu.kana[i]);
    return t;
  }
  function nombre(lu) {
    var t = somme(lu);
    while (t > 9) t = String(t).split('').reduce(function (x, y) { return x + Number(y); }, 0);
    return t || 1;
  }

  function borne(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function ordre(a, b) { return a.texte < b.texte ? [a, b] : [b, a]; }

  // ── Les mesures de la calculatrice de l'amour, en kana ────────────────
  // Les mêmes cinq mesures que pour les lettres latines, réglées sur des
  // prénoms japonais (deux à quatre kana le plus souvent) : la répartition des
  // scores ressemble à celle des autres langues. Toutes sont symétriques.

  // Les kana partagées (sans les marques : か et が comptent ensemble).
  function lettres(a, b) {
    var A = {}, B = {}, union = {}, inter = 0, c, i;
    for (i = 0; i < a.base.length; i++) { A[a.base[i]] = 1; union[a.base[i]] = 1; }
    for (i = 0; i < b.base.length; i++) { B[b.base[i]] = 1; union[b.base[i]] = 1; }
    for (c in A) if (B[c]) inter++;
    // Une voyelle commune compte un peu : さくら et はるか ne partagent aucune
    // kana mais finissent sur le même son.
    var va = {}, vb = {}, vi = 0, vu = 0, v;
    for (i = 0; i < a.kana.length; i++) { v = voyelle(a.kana[i]); if (v) va[v] = 1; }
    for (i = 0; i < b.kana.length; i++) { v = voyelle(b.kana[i]); if (v) vb[v] = 1; }
    for (v in va) { vu++; if (vb[v]) vi++; }
    for (v in vb) if (!va[v]) vu++;
    var u = Object.keys(union).length || 1;
    return borne(REGLAGES.lettresBase + inter / u * REGLAGES.lettresKana + (vu ? vi / vu : 0) * REGLAGES.lettresVoyelles);
  }

  // La pyramide des traits : les deux prénoms en hiragana, une kana de l'un puis
  // une de l'autre, le nombre de traits de chacune, puis on additionne les
  // voisins en ne gardant que le chiffre des unités, rangée après rangée,
  // jusqu'à deux chiffres. Le prénom qui vient d'abord dans le 五十音 commence,
  // pour que l'ordre des deux champs ne change rien.
  function pyramide(a, b) {
    var p = ordre(a, b), ligne = [], i;
    var n = Math.max(p[0].kana.length, p[1].kana.length);
    for (i = 0; i < n; i++) {
      if (i < p[0].kana.length) ligne.push(traits(p[0].kana[i]) % 10);
      if (i < p[1].kana.length) ligne.push(traits(p[1].kana[i]) % 10);
    }
    var depart = ligne.slice();
    while (ligne.length > 2) {
      var suite = [];
      for (i = 0; i + 1 < ligne.length; i++) suite.push((ligne[i] + ligne[i + 1]) % 10);
      ligne = suite;
    }
    var valeur2 = ligne.length === 2 ? ligne[0] * 10 + ligne[1] : (ligne[0] || 0);
    return { valeur: valeur2, depart: depart };
  }

  // Le son des voyelles : la part de a, i, u, e, o dans chaque prénom.
  function rythme(a, b) {
    function profil(x) {
      var p = { a: 0, i: 0, u: 0, e: 0, o: 0 }, n = 0, v;
      for (var i = 0; i < x.kana.length; i++) { v = voyelle(x.kana[i]); if (v) { p[v]++; n++; } }
      if (n) for (v in p) p[v] /= n;
      return p;
    }
    var pa = profil(a), pb = profil(b), ecart = 0;
    for (var v in pa) ecart += Math.abs(pa[v] - pb[v]);
    // ecart / 2 va de 0 (les mêmes sons) à 1 (aucune voyelle en commun). La
    // racine adoucit l'écart des prénoms courts, où une kana pèse un tiers.
    return borne(REGLAGES.rythmePlancher + (100 - REGLAGES.rythmePlancher) * Math.sqrt(1 - ecart / 2));
  }

  function longueur(a, b) {
    return borne(100 - Math.abs(a.kana.length - b.kana.length) * REGLAGES.longueur);
  }

  // Réglés le 9 décembre 2026 sur 3 160 paires de 80 prénoms japonais courants :
  // scores de 35 à 96 %, médiane 67, comme les 1 128 paires de prénoms français
  // de la calculatrice (36 à 92 %, médiane 66).
  var REGLAGES = { lettresBase: 35, lettresKana: 120, lettresVoyelles: 45, rythmePlancher: 35, longueur: 16 };

  window.QCKana = {
    lire: lire, somme: somme, nombre: nombre, traits: traits, voyelle: voyelle, valeur: valeur,
    lettres: lettres, pyramide: pyramide, rythme: rythme, longueur: longueur,
    REGLAGES: REGLAGES
  };
})();
