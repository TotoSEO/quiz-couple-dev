/* L'évaluation de couple : l'application de la page /evaluation-de-couple/.
   La page est d'abord une présentation ; l'application prend toute la place
   (mode focus, body.bilan-focus) dès qu'on commence ou qu'on arrive par un
   lien. Deux façons de la faire (`mode`) : à deux, chacun répond de son
   côté, sur son téléphone, à une centaine de questions ; seul(e), la
   personne répond pour elle puis dit ce que l'autre répondrait, ou « je ne
   sais pas » (percu, C.INCONNU), sans que l'autre soit prévenu(e). La
   fonction serveur `bilan` garde les réponses. Aucun résultat avant le
   paiement : on paie dès qu'on a fini ses propres réponses, le rapport
   s'ouvre quand tout est répondu (les deux à deux, la personne seule en
   solo) et part en PDF par e-mail. Le calcul est celui du serveur
   (window.QCBilanCoeur, depuis supabase/functions/_shared/bilan/coeur.mjs),
   le rapport le même gabarit que le PDF (window.QCBilanRapport, depuis
   rapport.mjs), les questions arrivent de /js/data/bilan-<lang>.json. En
   solo, les textes de l'interface qui existent sous `solo.<chemin>` dans
   {lang}/bilan.json (app.solo) l'emportent sur `<chemin>`.

   Depuis le 4 novembre 2026, seul(e) veut dire « le point sur ma relation »
   (formule 'point', FORMULE) : une cinquantaine de questions sur ce que la
   personne vit, sans rien prêter à l'autre, un rapport à elle
   (window.QCBilanRapportPoint, depuis rapport-point.mjs, chargé à la
   demande), 4,90 €. Ses questions et les textes de son rapport arrivent de
   /js/data/bilan-point-<lang>.json (QP) ; les textes de l'interface sous
   `point.<chemin>` (app.point) l'emportent sur `solo.<chemin>`. Un seul(e)
   commencé avant (sans formule) se finit comme avant.

   Depuis le 24 décembre 2026, le bilan célibataire (formule 'celib') a sa
   propre page, /bilan-celibataire/, avec cette même application
   (CFG.produit = 'celib', PRODUIT) : quarante questions sur la personne
   seule, personne d'autre à nommer, un rapport à elle
   (window.QCBilanRapportCelib, depuis rapport-celib.mjs), 4,90 €. Les
   questions du point et du bilan célibataire se posent de la même façon :
   leur série est C.SERIES[formule], leurs textes QP. Ses textes de
   l'interface (CFG.celibataire) l'emportent sur `solo.<chemin>`.

   Chacun accède au bilan par son lien personnel (#b=<id>&t=<clé>), que la
   page range aussi dans localStorage (qc-bilans) pour reprendre sans lien sur
   le même appareil. La partie # n'est jamais envoyée à un serveur web ; la
   page la retire de la barre d'adresse dès qu'elle l'a lue.
   Conception : docs/bilan/CONCEPTION.md. */
(function () {
  'use strict';
  var racine = document.getElementById('bilan-app');
  if (!racine) return;

  var CFG = window.BILAN_CONFIG || {};
  var T = CFG.textes || {};
  var LANG = CFG.lang || 'fr';
  var CLE_LOCALE = 'qc-bilans';
  var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var LOCALES = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', it: 'it-IT', nl: 'nl-NL', ja: 'ja-JP' };
  var SECONDES_PAR_QUESTION = 12;
  var C = null;   // le calcul (window.QCBilanCoeur)
  var Q = null;   // les textes des questions
  var minuteur = null;
  var verifAttente = null;  // la vérification de l'écran d'attente, s'il est affiché
  var S = null;   // la session de réponses en cours
  var P = null;   // la paire : un seul téléphone, la même question chacun son tour (ouvrirPaire)
  var MODE = 'duo';  // 'duo' ou 'solo' : la façon de faire l'évaluation affichée
  // Le produit de la page : null pour l'évaluation de couple (et le point sur
  // ma relation, qui y commence), 'celib' pour le bilan célibataire.
  var PRODUIT = CFG.produit === 'celib' ? 'celib' : null;
  var FORMULE = PRODUIT;  // 'point' ou 'celib' (C.SERIES), null pour l'évaluation
  if (PRODUIT) MODE = 'solo';
  var QP = null;  // les questions et les textes du rapport de la série affichée
  var TF = { point: T.point, celib: CFG.celibataire || null };
  function formuleDe(v) { return v === 'point' || v === 'celib' ? v : null; }
  // La série de la formule affichée : ses parties, l'index et l'ordre de ses
  // questions, ce qui est valide et où en est la personne.
  function serie() { return C.SERIES[FORMULE]; }
  var modeDemande = null;  // le mode demandé par le bouton de la page ou le lien suivi (arrivee)
  var pdfDemande = false;  // le lien de l'e-mail du rapport demande le PDF tout de suite

  // ── Textes ──────────────────────────────────────────────────────────────

  function lireTexte(o, chemin) {
    var parts = chemin.split('.');
    for (var i = 0; i < parts.length; i++) {
      if (o == null || typeof o !== 'object' || !(parts[i] in o)) return undefined;
      o = o[parts[i]];
    }
    return o;
  }
  // En solo, un texte écrit sous `solo.<chemin>` l'emporte ; pour le point,
  // un texte écrit sous `point.<chemin>` l'emporte sur les deux.
  function tr(chemin, defaut) {
    var v;
    if (FORMULE) {
      v = lireTexte(TF[FORMULE], chemin);
      if (v != null) return v;
    }
    if (MODE === 'solo') {
      v = lireTexte(T.solo, chemin);
      if (v != null) return v;
    }
    v = lireTexte(T, chemin);
    return v == null ? defaut : v;
  }
  function remplir(texte, vars) {
    return sansSan(String(texte == null ? '' : texte).replace(/\{\{(\w+)\}\}/g, function (m, k) {
      return vars && vars[k] != null ? vars[k] : '';
    }));
  }
  // En japonais, un prénom prend « さん » (les textes écrivent « {{autre}}さん »),
  // jamais le mot qui le remplace tant qu'il n'est pas écrit (creation.autreDefaut,
  // « パートナー ») : « パートナーさん » redevient « パートナー ».
  function sansSan(s) {
    if (LANG !== 'ja') return s;
    var d = tr('creation.autreDefaut', '');
    return d ? String(s).split(d + 'さん').join(d) : s;
  }
  // Le prénom de l'autre dans un span que la saisie met à jour : en japonais,
  // le « さん » qui suit le prénom entre dans le span (data-san), pour
  // disparaître avec lui quand le mot par défaut le remplace.
  function nomAutreSpan(nom, ecrit, debut, suite) {
    var san = LANG === 'ja' && suite.indexOf('さん') === 0;
    if (san) suite = suite.slice(2);
    var t = debut ? majuscule(nom) : nom;
    return '<span class="bilan-nom-autre"' + (debut ? ' data-debut' : '') + (san ? ' data-san' : '') + '>' +
      esc(san && ecrit ? t + 'さん' : t) + '</span>' + suite;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // La ponctuation haute collée à son mot, en français seulement.
  function ins(s) {
    if (LANG !== 'fr') return String(s);
    return String(s).replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ');
  }
  // Un texte de l'interface, rempli, prêt à écrire dans le HTML.
  function x(chemin, vars) { return esc(ins(remplir(tr(chemin, ''), vars))); }
  // La réduction en cours (CFG.promo, écrite par la page à partir de
  // PROMO_* de coeur.mjs) : le prix habituel barré devant le prix réduit,
  // à la place du prix dans un texte déjà échappé. `confirme` vient du
  // serveur (etat.promo) : l'offre ne montre la réduction que si la page de
  // paiement l'appliquera.
  function promoAffichee(confirme) {
    var p = CFG.promo;
    return p && p.html && p.prix && confirme !== false ? p : null;
  }
  function avecPromo(html, confirme) {
    var p = promoAffichee(confirme);
    return p ? String(html).replace(esc(p.prix), p.html) : html;
  }
  // Le prix d'une région (coeur.mjs, PRIX_REGIONS ; 27 octobre 2026), que le
  // serveur confirme (etat.region, etat.prix) d'après la zone du téléphone :
  // sur l'offre seulement (écran « rapport prêt » et attente), à la place du
  // prix et de la réduction, avec le prix affiché ailleurs (CFG.prix) barré
  // devant. `regionOffre` : celui de l'offre affichée, pour le bouton.
  var regionOffre = null;
  // Le prix que la page écrit dans ses textes : celui de l'évaluation, ou
  // celui du point (CFG.prixPoint).
  function prixPage() { return (FORMULE === 'point' ? CFG.prixPoint : FORMULE === 'celib' ? CFG.prixCelib : CFG.prix) || ''; }
  function prixRegion(etat) {
    if (!etat || !etat.region || !(etat.prix > 0) || etat.paye) return null;
    var ecrit = prixEcrit(etat.prix);
    return {
      region: etat.region,
      centimes: etat.prix,
      prix: ecrit,
      badge: remplir(tr('paywall.region.' + etat.region, ''), {}),
      html: '<span class="prix-promo"><span class="prix-promo-avant"><span class="sr-only">' + x('paywall.region.avant') + ' </span><s>' + esc(prixPage()) + '</s></span> ' +
        '<span class="prix-promo-apres"><span class="sr-only">' + x('paywall.region.apres') + ' </span>' + esc(ecrit) + '</span></span>',
    };
  }
  // Un texte de l'offre déjà échappé, écrit avec le prix de la page : le
  // prix de la région à sa place, avec le prix barré devant (`barre`) ou
  // seul (bouton).
  function avecRegion(html, r, barre) {
    if (!r || !prixPage()) return html;
    return String(html).split(esc(prixPage())).join(barre ? r.html : esc(r.prix));
  }
  function texteBoutonPayer() { return avecRegion(x('paywall.bouton'), regionOffre); }
  // L'offre personnelle (30 novembre 2026, serveur.mjs : etat.offre, que le
  // serveur ne donne que pendant ses 48 heures et qui fixe alors etat.prix) :
  // le prix sans elle barré devant le prix de l'offre, à la place du prix de
  // la page, comme le prix d'une région, une pastille « −15 % · encore
  // 41 h 12 min » qui se met à jour, et l'heure de sa fin à l'heure du
  // téléphone. Le temps qui reste vient des secondes que le serveur donne
  // (etat.offre.restant), jamais de l'heure du téléphone.
  var finOffre = 0;  // la fin de l'offre affichée, en millisecondes de Date.now()
  function prixAvecOffre(etat) {
    var o = etat && etat.offre;
    if (!o || etat.paye || !(etat.prix > 0) || !(o.avant > 0) || !(o.restant > 0) || !(o.pourcent > 0)) return null;
    var ecrit = prixEcrit(etat.prix);
    return {
      offre: true,
      centimes: etat.prix,
      prix: ecrit,
      pourcent: o.pourcent,
      restant: o.restant,
      html: '<span class="prix-promo"><span class="prix-promo-avant"><span class="sr-only">' + x('paywall.offre.avant') + ' </span><s>' + esc(prixEcrit(o.avant)) + '</s></span> ' +
        '<span class="prix-promo-apres"><span class="sr-only">' + x('paywall.offre.apres') + ' </span>' + esc(ecrit) + '</span></span>',
    };
  }
  // « 41 h 12 min », « 48 h » à l'heure pile, ou « 12 min » dans la
  // dernière heure ; les minutes entamées ne comptent pas.
  function tempsOffre(ms) {
    var min = Math.max(1, Math.floor(ms / 60000));
    var h = Math.floor(min / 60), m = min % 60;
    var cle = h > 0 ? (m > 0 || !tr('paywall.offre.tempsH', '') ? 'paywall.offre.temps' : 'paywall.offre.tempsH') : 'paywall.offre.tempsMin';
    return remplir(tr(cle, ''), { h: nombre(h), m: nombre(m) });
  }
  // La pastille, le temps qui reste dans un span que la page met à jour
  // (suivreOffre). Le texte est dans un seul span : .promo-pastille est un
  // conteneur flex, qui mangerait l'espace avant le temps (« il reste48 h »).
  function pastilleOffre(r) {
    var MARQUE = '\u0001';
    return '<span class="promo-pastille bilan-offre-pastille"><span>' +
      esc(ins(remplir(tr('paywall.offre.badge', ''), { pourcent: nombre(r.pourcent), temps: MARQUE })))
        .replace(MARQUE, '<span data-offre-reste>' + esc(tempsOffre(finOffre - Date.now())) + '</span>') + '</span></span>';
  }
  // « Votre offre se termine le mardi 2 décembre à 19 h 12. », à l'heure du
  // téléphone ; l'heure s'écrit comme la langue l'écrit (paywall.offre.heure :
  // « 19 h 12 », « 19:12 », « 19.12 »).
  function finOffreTexte() {
    var d = new Date(finOffre);
    var date;
    try {
      date = new Intl.DateTimeFormat(LOCALES[LANG] || 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    } catch (e) { date = d.toLocaleDateString(); }
    var heure = remplir(tr('paywall.offre.heure', '{{h}}:{{mm}}'), { h: String(d.getHours()), mm: ('0' + d.getMinutes()).slice(-2) });
    return x('paywall.offre.fin', { date: date, heure: heure });
  }
  function nombre(n) {
    try { return new Intl.NumberFormat(LOCALES[LANG] || 'fr-FR').format(n); } catch (e) { return String(n); }
  }
  // Un prix en centimes, écrit comme le site l'écrit (formatPrix de generate.js).
  function prixEcrit(centimes) {
    try {
      return new Intl.NumberFormat(LOCALES[LANG] || 'fr-FR', { style: 'currency', currency: 'EUR' }).format(centimes / 100).replace(/[  ]/g, ' ');
    } catch (e) { return (centimes / 100).toFixed(2) + ' €'; }
  }


  // ── Les personnages ─────────────────────────────────────────────────────
  // Même règle que les moteurs : une femme est la rose, un homme le violet,
  // sinon le premier est la rose et le second le violet.

  var BOITES = { rose: [260, 280], violet: [220, 300] };
  function perso(genre, rang) {
    if (genre === 'h') return 'violet';
    if (genre === 'f') return 'rose';
    return rang === 1 ? 'violet' : 'rose';
  }
  function mascotte(nom, pose, hauteur) {
    if (typeof window.mascotte !== 'function' || !window.POSES_MASCOTTES) return '';
    var o = { couleurs: 'hex' }, k;
    var base = window.POSES_MASCOTTES[pose] || window.POSES_MASCOTTES.repos || {};
    for (k in base) o[k] = base[k];
    var saison = document.body.getAttribute('data-saison');
    var deg = saison && window.SAISONS_MASCOTTES && window.SAISONS_MASCOTTES[saison] && window.SAISONS_MASCOTTES[saison][nom];
    if (deg) for (k in deg) o[k] = deg[k];
    var svg;
    try { svg = window.mascotte(nom, o); } catch (e) { return ''; }
    var b = BOITES[nom] || BOITES.rose;
    return svg
      .replace(/^<svg /, '<svg class="qc-masc bilan-masc" aria-hidden="true" focusable="false" ')
      .replace(/ width="\d+" height="\d+"/, ' width="' + Math.round(hauteur * b[0] / b[1]) + '" height="' + hauteur + '"');
  }
  function duo(poseA, poseB, hauteur, genreA, genreB) {
    // Le bilan célibataire : une seule personne, un seul personnage.
    var html = mascotte(perso(genreA, 0), poseA, hauteur) + (FORMULE === 'celib' ? '' : mascotte(perso(genreB, 1), poseB, hauteur));
    return html ? '<div class="bilan-duo" aria-hidden="true">' + html + '</div>' : '';
  }

  // ── La mémoire de l'appareil ────────────────────────────────────────────

  function lireListe() {
    try {
      var l = JSON.parse(localStorage.getItem(CLE_LOCALE) || '[]');
      return Array.isArray(l) ? l.filter(function (e) { return e && e.id && e.jeton && e.role; }) : [];
    } catch (e) { return []; }
  }
  // Celles que cette page montre (reprise, accueil de l'application) : les
  // bilans célibataires sur leur page, les autres sur celle de l'évaluation.
  function lireMiennes() {
    return lireListe().filter(function (e) { return (e.formule === 'celib') === (PRODUIT === 'celib'); });
  }
  function ecrireListe(l) {
    try { localStorage.setItem(CLE_LOCALE, JSON.stringify(l.slice(0, 12))); } catch (e) { /* navigation privée */ }
  }
  function garder(entree) {
    entree.maj = Date.now();
    var l = lireListe().filter(function (e) { return !(e.id === entree.id && e.role === entree.role); });
    l.unshift(entree);
    ecrireListe(l);
  }
  function majEntree(id, role, champs) {
    var l = lireListe();
    l.forEach(function (e) {
      if (e.id === id && e.role === role) { for (var k in champs) e[k] = champs[k]; e.maj = Date.now(); }
    });
    ecrireListe(l);
  }
  function oublier(id, role) {
    ecrireListe(lireListe().filter(function (e) { return !(e.id === id && (!role || e.role === role)); }));
  }
  function entreeRole(id, role) {
    return lireListe().filter(function (e) { return e.id === id && e.role === role; })[0] || null;
  }
  function entreeDe(id) {
    var l = lireListe().filter(function (e) { return e.id === id; });
    return l[0] || null;
  }

  function lienPersonnel(id, jeton) {
    return location.origin + CFG.chemin + '#b=' + id + '&t=' + jeton;
  }

  // ── Le serveur ──────────────────────────────────────────────────────────

  // La zone du téléphone, d'après son fuseau horaire (coeur.mjs,
  // zoneDuFuseau) : envoyée à chaque appel, le serveur s'en sert pour le prix
  // d'une région (PRIX_REGIONS, 27 octobre 2026). Rien tant que le calcul
  // n'est pas chargé.
  function zoneDuTelephone() {
    if (!C || typeof C.zoneDuFuseau !== 'function') return '';
    try { return C.zoneDuFuseau(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return ''; }
  }

  function appel(action, donnees, garderVivant) {
    var corps = { action: action };
    for (var k in (donnees || {})) corps[k] = donnees[k];
    var zone = zoneDuTelephone();
    if (zone && corps.zone === undefined) corps.zone = zone;
    return fetch(CFG.fonction, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CFG.cle || '', Authorization: 'Bearer ' + (CFG.cle || '') },
      body: JSON.stringify(corps),
      keepalive: !!garderVivant,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { statut: r.status, json: j || {} }; });
    });
  }

  // ── L'affichage ─────────────────────────────────────────────────────────

  function arreterMinuteur() {
    if (minuteur) { clearInterval(minuteur); minuteur = null; }
    verifAttente = null;
  }
  function afficher(html, garderPosition) {
    arreterMinuteur();
    if (obsColle) { obsColle.disconnect(); obsColle = null; }
    racine.innerHTML = html;
    if (garderPosition) return;
    var haut = racine.getBoundingClientRect().top;
    if (haut < 0 || haut > window.innerHeight * 0.6) {
      var y = window.pageYOffset + haut - 90;
      try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
    }
  }
  function carte(contenu, classe) {
    return '<div class="bilan-carte' + (classe ? ' ' + classe : '') + '">' + contenu + '</div>';
  }
  function bouton(action, texte, classe, attrs) {
    return '<button type="button" class="btn ' + (classe || 'btn-cta btn-gradient') + '" data-action="' + action + '"' + (attrs || '') + '>' + texte + '</button>';
  }
  function chargement() {
    afficher(carte('<p class="bilan-centre">' + x('chargement') + '</p>', 'bilan-chargement'), true);
  }
  function messageErreur(code, reprise) {
    var cle = { introuvable: 'introuvable', trop: 'trop', reseau: 'reseau' }[code] || 'serveur';
    afficher(carte('<p class="bilan-alerte">' + x('erreurs.' + cle) + '</p>' +
      '<div class="bilan-actions">' + bouton('reessayer', x('erreurs.reessayer')) + bouton('accueil', x('attente.accueil'), 'btn-outline') + '</div>'));
    ACTIONS.reessayer = reprise || function () { location.reload(); };
  }

  // Les actions de l'écran courant, appelées par data-action.
  var ACTIONS = {};
  racine.addEventListener('click', function (e) {
    var cible = e.target.closest('[data-action]');
    if (!cible || !racine.contains(cible)) return;
    var nom = cible.getAttribute('data-action');
    var f = ACTIONS[nom] || ACTIONS_COMMUNES[nom];
    if (!f) return;
    if (cible.tagName === 'A' && cible.getAttribute('href') === '#') e.preventDefault();
    f(cible, e);
  });
  racine.addEventListener('change', function (e) {
    var cible = e.target.closest('[data-change]');
    if (!cible) return;
    var f = ACTIONS[cible.getAttribute('data-change')];
    if (f) f(cible, e);
  });
  var ACTIONS_COMMUNES = {
    accueil: function () { nettoyerUrl(); if (lireMiennes().length) accueil(); else quitterFocus(); },
    // « Retrouver mon évaluation » : l'adresse seule ; le serveur renvoie des
    // liens neufs par e-mail, qu'il y ait une évaluation ou non (l'e-mail le dit).
    retrouver: function (b) {
      var input = document.getElementById('bilan-retrouver-email');
      var etat = document.getElementById('bilan-retrouver-etat');
      var e = (input && input.value || '').trim();
      if (!EMAIL_OK.test(e)) { if (etat) etat.textContent = x('lien.faux'); if (input) input.focus(); return; }
      b.disabled = true;
      appel('retrouver', { email: e, lang: LANG }).then(function (r) {
        b.disabled = false;
        if (etat) etat.textContent = r.statut === 200 ? x('retrouver.envoye', { email: e }) : x(r.json.erreur === 'trop' ? 'retrouver.trop' : 'erreurs.serveur');
      }).catch(function () { b.disabled = false; if (etat) etat.textContent = x('erreurs.reseau'); });
    },
  };

  // Les liens perdus (19 octobre 2026, Thomas : « si quelqu'un ferme l'onglet
  // par erreur et qu'il n'a pas eu le temps de copier son lien, on fait
  // comment ? »). Sur le même appareil, la page retient l'évaluation
  // (qc-bilans) ; ailleurs, il faut le lien : « Recevoir mon lien par e-mail »
  // depuis l'évaluation ouverte, et « Retrouver mon évaluation » par l'adresse.
  function blocLien(email) {
    return '<div class="bilan-lien-mail">' +
      '<label class="bilan-label" for="bilan-lien-email">' + x('lien.titre') + '</label>' +
      '<div class="bilan-lien-ligne"><input id="bilan-lien-email" class="bilan-input" type="email" maxlength="254" autocomplete="email" inputmode="email" spellcheck="false" placeholder="' + x('lien.placeholder') + '" value="' + esc(email || '') + '">' +
      bouton('envoyerLien', x('lien.bouton'), 'btn-outline btn-sm') + '</div>' +
      '<p class="bilan-note" id="bilan-lien-etat" aria-live="polite">' + x('lien.aide') + '</p></div>';
  }
  function envoyerLien(b, id, jeton) {
    var input = document.getElementById('bilan-lien-email');
    var etat = document.getElementById('bilan-lien-etat');
    var e = (input && input.value || '').trim();
    if (!EMAIL_OK.test(e)) { if (etat) etat.textContent = x('lien.faux'); if (input) input.focus(); return; }
    b.disabled = true;
    // `reprise` : la phrase sous le champ (lien.aide) annonce un seul rappel
    // si les réponses ne sont pas finies (24 octobre 2026).
    appel('lien', { id: id, jeton: jeton, email: e, reprise: true }).then(function (r) {
      b.disabled = false;
      if (etat) etat.textContent = r.statut === 200 ? x('lien.envoye', { email: e }) : x(r.json.erreur === 'trop' ? 'lien.trop' : 'erreurs.serveur');
    }).catch(function () { b.disabled = false; if (etat) etat.textContent = x('erreurs.reseau'); });
  }
  // Le champ de son adresse e-mail, à la fin de ses propres questions :
  // obligatoire, c'est là que le lien du PDF part. `aide`, déjà échappée, dit
  // tous les e-mails qui partiront à cette adresse. Il était aussi au départ
  // et sur l'invitation du 25 octobre au 2 novembre 2026 (voir creation).
  function champEmailMoi(valeur, aide) {
    return '<div class="bilan-champ bilan-champ--email"><label for="bilan-email">' + x('creation.email') + '</label>' +
      '<input id="bilan-email" class="bilan-input" type="email" maxlength="254" autocomplete="email" inputmode="email" spellcheck="false" required value="' + esc(valeur || '') + '">' +
      '<p class="bilan-suggestion" id="bilan-email-sugg" hidden><button type="button" class="bilan-suggestion-btn"></button></p>' +
      '<p class="bilan-note">' + aide + '</p></div>';
  }
  function champEmailFin(valeur, autre, aide) {
    return champEmailMoi(valeur, aide || x('creation.emailAide', { autre: autre || tr('creation.autreDefaut', '') }));
  }
  // Un domaine mal tapé (gmial.com) : la page propose le bon, comme la porte
  // des résultats (capture.js). L'adresse sert au lien du rapport et aux
  // e-mails qui suivent : une faute la perdrait.
  var FAUTES_EMAIL = {
    'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.fr': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.comm': 'gmail.com', 'googlemail.fr': 'googlemail.com',
    'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmail.cm': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.fe': 'hotmail.fr', 'hotmil.fr': 'hotmail.fr', 'hotmai.fr': 'hotmail.fr',
    'outlok.com': 'outlook.com', 'outloo.com': 'outlook.com', 'outlook.co': 'outlook.com', 'outlook.cm': 'outlook.com', 'outlook.f': 'outlook.fr', 'outllok.fr': 'outlook.fr',
    'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yaho.fr': 'yahoo.fr', 'yahou.fr': 'yahoo.fr',
    'orang.fr': 'orange.fr', 'oranje.fr': 'orange.fr', 'orange.f': 'orange.fr', 'wanado.fr': 'wanadoo.fr', 'wanadoo.f': 'wanadoo.fr', 'laposte.ne': 'laposte.net', 'laposte.fr': 'laposte.net', 'lapost.net': 'laposte.net', 'free.f': 'free.fr', 'sfr.f': 'sfr.fr', 'icloud.co': 'icloud.com', 'iclou.com': 'icloud.com', 'live.f': 'live.fr', 'live.co': 'live.com',
    'gmx.d': 'gmx.de', 'web.d': 'web.de', 'libero.i': 'libero.it', 'alice.i': 'alice.it', 'virgilio.i': 'virgilio.it'
  };
  function surveillerEmail(idChamp) {
    var champ = document.getElementById(idChamp || 'bilan-email');
    var zone = document.getElementById((idChamp || 'bilan-email') + '-sugg');
    if (!champ || !zone) return;
    var btn = zone.querySelector('button');
    var proposition = null;
    function suggere() {
      var v = (champ.value || '').trim().toLowerCase();
      var at = v.lastIndexOf('@');
      var dom = at > 0 ? v.slice(at + 1) : '';
      proposition = FAUTES_EMAIL[dom] ? v.slice(0, at + 1) + FAUTES_EMAIL[dom] : null;
      if (proposition) btn.textContent = ins(remplir(tr('creation.emailSuggestion', ''), { email: proposition }));
      zone.hidden = !proposition;
    }
    champ.addEventListener('input', suggere);
    champ.addEventListener('blur', suggere);
    btn.addEventListener('click', function () {
      if (!proposition) return;
      champ.value = proposition;
      zone.hidden = true;
      champ.focus();
    });
    suggere();
  }
  function blocRetrouver() {
    return '<details class="bilan-retrouver"><summary>' + x('retrouver.titre') + '</summary>' +
      '<p class="bilan-note">' + x('retrouver.texte') + '</p>' +
      '<div class="bilan-lien-ligne"><input id="bilan-retrouver-email" class="bilan-input" type="email" maxlength="254" autocomplete="email" inputmode="email" spellcheck="false" placeholder="' + x('retrouver.placeholder') + '">' +
      bouton('retrouver', x('retrouver.bouton'), 'btn-outline btn-sm') + '</div>' +
      '<p class="bilan-note" id="bilan-retrouver-etat" aria-live="polite"></p></details>';
  }

  function copier(texte, boutonEl, libelleOk) {
    var fait = function () {
      if (!boutonEl) return;
      var avant = boutonEl.innerHTML;
      boutonEl.innerHTML = libelleOk || x('invitation.copie');
      setTimeout(function () { boutonEl.innerHTML = avant; }, 2200);
    };
    var secours = function () {
      var z = document.createElement('textarea');
      z.value = texte; z.setAttribute('readonly', ''); z.style.position = 'fixed'; z.style.opacity = '0';
      document.body.appendChild(z); z.select();
      try { document.execCommand('copy'); } catch (e) { /* rien */ }
      document.body.removeChild(z);
      fait();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(fait, secours);
    else secours();
  }

  function chargerScript(url, cb) {
    var sc = document.createElement('script');
    sc.src = url + (window.__QCV ? '?v=' + window.__QCV : '');
    sc.async = true;
    sc.onload = function () { cb(null); };
    sc.onerror = function () { cb(new Error('script')); };
    document.head.appendChild(sc);
  }

  // ── Les questions ───────────────────────────────────────────────────────

  function texteQ(id) {
    var r = C.INDEX[id];
    return (Q.domaines[r.d.id] && Q.domaines[r.d.id].questions[id]) || {};
  }
  function titreDomaine(id) { return (Q.domaines[id] && Q.domaines[id].titre) || id; }
  // La question telle que la lit celui qui répond.
  function enonce(id, genre, autre) {
    return C.remplir(C.accorder(texteQ(id).q || '', genre), { autre: autre });
  }
  function libellesOptions(id, genre, autre) {
    var r = C.INDEX[id];
    if (r.q.type === 'qui') return Q.qui.map(function (o) { return C.remplir(o, { autre: autre }); });
    return (texteQ(id).o || []).map(function (o) { return C.remplir(C.accorder(o, genre), { autre: autre }); });
  }
  // En solo, les réponses qu'on prête à l'autre : les options telles que
  // l'autre les lirait (accordées à son genre, « {autre} » étant alors la
  // personne qui répond), et pour « qui fait quoi » des libellés tournés
  // vers soi (« Surtout {autre} » ... « Surtout vous »), rangés dans le
  // repère de l'autre, comme sa vraie réponse le serait.
  function libellesPercu(id) {
    var r = C.INDEX[id];
    if (r.q.type === 'qui') return (Q.quiPercu || Q.qui).map(function (o) { return C.remplir(o, { autre: S.autre.prenom }); });
    return (texteQ(id).o || []).map(function (o) { return C.remplir(C.accorder(o, S.autre.genre), { autre: S.moi.prenom }); });
  }
  // ── Démarrage ───────────────────────────────────────────────────────────

  function charger() {
    C = window.QCBilanCoeur;
    if (!C) return Promise.reject(new Error('coeur'));
    return fetch('/js/data/bilan-' + LANG + '.json' + (window.__QCV ? '?v=' + window.__QCV : ''))
      .then(function (r) { if (!r.ok) throw new Error('questions'); return r.json(); })
      .then(function (j) { Q = j; });
  }

  function nettoyerUrl() {
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* rien */ }
  }

  // Les questions et le calcul ne se chargent qu'une fois, quand
  // l'application s'ouvre.
  var pret = null;
  function preparer() {
    return pret || (pret = charger().catch(function (e) { pret = null; throw e; }));
  }
  // Le point sur ma relation et le bilan célibataire : leurs questions et les
  // textes de leur rapport (près de 50 Ko), chargés seulement quand on en
  // ouvre un, puis le gabarit du rapport, seulement pour l'afficher.
  var pretes = {};
  function preparerSerie() {
    var f = FORMULE;
    if (!pretes[f]) {
      pretes[f] = preparer().then(function () {
        return fetch('/js/data/bilan-' + f + '-' + LANG + '.json' + (window.__QCV ? '?v=' + window.__QCV : ''));
      }).then(function (r) {
        if (!r.ok) throw new Error(f);
        return r.json();
      }).catch(function (e) { pretes[f] = null; throw e; });
    }
    return pretes[f].then(function (j) { QP = j; });
  }
  function gabaritSerie() {
    return FORMULE === 'celib' ? { nom: 'QCBilanRapportCelib', src: '/js/bilan-rapport-celib.js', html: 'rapportCelibHtml' }
      : { nom: 'QCBilanRapportPoint', src: '/js/bilan-rapport-point.js', html: 'rapportPointHtml' };
  }
  function scriptRapportSerie() {
    var g = gabaritSerie();
    if (window[g.nom]) return Promise.resolve();
    return new Promise(function (ok, ko) {
      chargerScript(g.src, function (err) {
        if (err || !window[g.nom]) ko(err || new Error(g.nom)); else ok();
      });
    });
  }

  function demarrer() {
    var hash = new URLSearchParams(location.hash.replace(/^#/, ''));
    var query = new URLSearchParams(location.search);
    var id = hash.get('b'), jeton = hash.get('t');
    var lien = !!(id && jeton);
    // Le QR code de l'invitation ajoute q=1 : l'arrivée par le code est
    // comptée à part (invitation_vue, clé qr).
    var parQr = hash.get('q') === '1';
    // Le lien « ne plus recevoir de message » des e-mails : #b=…&t=…&arret=1.
    var arret = hash.get('arret') === '1';
    // Le bouton de l'e-mail du rapport (22 octobre 2026, plus de pièce
    // jointe) : #b=…&t=…&pdf=1 ouvre le rapport et lance le PDF.
    pdfDemande = hash.get('pdf') === '1';
    var paiement = !!(query.get('paiement') && query.get('b'));
    var annule = !!(query.get('annule') && query.get('b'));
    // Les encarts du point (4 novembre 2026 : tests où l'on doute seul(e),
    // articles) mènent ici avec #point : le départ du point s'ouvre tout de
    // suite, comme après « Faire le point seul(e) » sur la page.
    var versPoint = !lien && !paiement && !annule && location.hash === '#point';
    arrivee(query);
    if (versPoint) {
      nettoyerUrl();
      compterVue('page');
      commencer('solo');
      return;
    }
    if (!lien && !paiement && !annule) {
      // La présentation seule : l'application attend le bouton.
      repriseSurLaPage();
      compterVue('page');
      return;
    }
    focus(true, true);
    chargement();
    preparer().then(function () {
      if (lien) {
        nettoyerUrl();
        return ouvrirLien(id, jeton, arret, parQr);
      }
      if (paiement) return retourPaiement(query.get('b'), query.get('paiement'));
      var e = entreeDe(query.get('b'));
      nettoyerUrl();
      if (e) return ouvrirResultat(e, x('paiement.annule'));
      accueil();
    }).catch(function () { messageErreur('reseau'); });
  }

  // Un lien (personnel ou d'invitation) : on demande au serveur qui on est.
  function ouvrirLien(id, jeton, arret, parQr, unTel) {
    chargement();
    appel('etat', { id: id, jeton: jeton }).then(function (r) {
      if (r.statut === 404) {
        afficher(carte('<p class="bilan-alerte">' + x('rejoindre.lienUtilise') + '</p>' + blocRetrouver() +
          '<div class="bilan-actions">' + bouton('accueil', x('attente.accueil'), 'btn-outline') + '</div>'));
        return;
      }
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { ouvrirLien(id, jeton, arret, parQr, unTel); });
      var e = r.json;
      if (e.invite) return rejoindre(e, jeton, parQr, unTel);
      var entree = { id: id, jeton: jeton, role: e.role, mode: e.mode || 'duo', formule: e.formule || null, moi: e.moi.prenom, autre: e.autre.prenom };
      // Ce que l'appareil savait déjà de cette évaluation : l'invitation, et
      // la façon de se passer le téléphone (un seul téléphone), choisie ou
      // encore à choisir.
      var ancienne = entreeRole(id, e.role);
      if (ancienne) ['invitation', 'invitationVue', 'unTel', 'reglage'].forEach(function (k) { if (ancienne[k] != null) entree[k] = ancienne[k]; });
      garder(entree);
      if (arret) return arreterRappels(entree, e);
      suiteEtat(entree, e);
    }).catch(function () { messageErreur('reseau', function () { ouvrirLien(id, jeton, arret, parQr, unTel); }); });
  }

  // « Ne plus recevoir de message sur cette évaluation » (lien des e-mails
  // « rapport prêt » et du rappel), puis la suite habituelle.
  function arreterRappels(entree, etat) {
    appel('rappels', { id: entree.id, jeton: entree.jeton, off: true }).then(function (r) {
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { arreterRappels(entree, etat); });
      afficher(carte('<p class="bilan-alerte bilan-alerte--ok">' + x('rappels.arret') + '</p>' +
        '<div class="bilan-actions">' + bouton('continuer', x('rappels.continuer')) + '</div>'));
      ACTIONS = { continuer: function () { suiteEtat(entree, r.json.etat || etat); } };
    }).catch(function () { messageErreur('reseau', function () { arreterRappels(entree, etat); }); });
  }

  // Où mener quelqu'un selon l'état du bilan.
  function suiteEtat(entree, etat) {
    // Un bilan célibataire ouvert sur la page de l'évaluation, ou l'inverse
    // (un lien recopié à la main) : chaque produit a sa page.
    var saPage = etat.formule === 'celib' ? (PRODUIT !== 'celib' && CFG.pageCelib ? CFG.pageCelib.url : '')
      : (PRODUIT === 'celib' ? CFG.pageCouple : '');
    if (saPage) {
      window.location.replace(saPage + '#b=' + encodeURIComponent(entree.id) + '&t=' + encodeURIComponent(entree.jeton) + (pdfDemande ? '&pdf=1' : ''));
      return;
    }
    MODE = etat.mode === 'solo' ? 'solo' : 'duo';
    FORMULE = formuleDe(etat.formule);
    entree.mode = MODE;
    entree.formule = FORMULE;
    var prog = FORMULE ? serie().progression(etat.moi.reponses)
      : C.progression(etat.situation, etat.moi.reponses, MODE === 'solo' ? (etat.moi.percu || {}) : undefined);
    majEntree(entree.id, entree.role, {
      mode: MODE, formule: FORMULE, moi: etat.moi.prenom, autre: etat.autre.prenom,
      repondu: prog.repondu,
      total: prog.total,
      statut: etat.verrouille ? (etat.paye ? 'resultat' : 'pret') : etat.moi.fini ? 'fini' : 'encours',
    });
    if (etat.verrouille) return ouvrirResultat(entree);
    // Un seul téléphone, la même question chacun son tour : les deux
    // évaluations avancent ensemble.
    if (MODE === 'duo' && unTelDe(entree) === 'question' && entreeRole(entree.id, roleAutre(entree.role))) return ouvrirPaire(entree.id);
    if (FORMULE) {
      chargement();
      return preparerSerie().then(function () { commencerSerie(entree, etat); })
        .catch(function () { messageErreur('reseau', function () { suiteEtat(entree, etat); }); });
    }
    if (etat.moi.fini) return attente(entree, etat);
    commencerSession(entree, etat);
  }

  function ouvrir(entree) {
    chargement();
    appel('etat', { id: entree.id, jeton: entree.jeton }).then(function (r) {
      if (r.statut === 404) { oublier(entree.id, entree.role); return messageErreur('introuvable', accueil); }
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { ouvrir(entree); });
      suiteEtat(entree, r.json);
    }).catch(function () { messageErreur('reseau', function () { ouvrir(entree); }); });
  }

  // ── Accueil ─────────────────────────────────────────────────────────────

  // Dans le mode focus : les bilans de cet appareil, ou directement la
  // création s'il n'y en a pas.
  function accueil() {
    S = null;
    P = null;
    MODE = PRODUIT ? 'solo' : 'duo';
    FORMULE = PRODUIT;
    if (!C || !Q) {
      chargement();
      return preparer().then(accueil).catch(function () { messageErreur('reseau'); });
    }
    var liste = lireMiennes();
    if (!liste.length) return creation();
    // Les deux évaluations d'un couple qui répond sur ce téléphone : une
    // seule carte, où en est chacun.
    var vues = {};
    var cartes = liste.map(function (e) {
      if (vues[e.id]) return '';
      vues[e.id] = true;
      var o = e.mode === 'solo' ? null : entreeRole(e.id, roleAutre(e.role));
      if (o) return carteDeux(e.role === 'a' ? e : o, e.role === 'a' ? o : e);
      var statut = e.statut === 'resultat' ? x('accueil.resultat')
        : e.statut === 'pret' ? x('accueil.pret')
        : e.statut === 'fini' ? x('accueil.fini')
        : e.total ? x('accueil.progression', { n: nombre(e.repondu || 0), total: nombre(e.total) })
        : '';
      return '<li class="bilan-reprise">' +
        '<div><strong>' + x('accueil.avec', { autre: e.autre || '' }) + '</strong>' +
        (e.mode === 'solo' && !PRODUIT ? ' <span class="bilan-reprise-mode">' + (e.formule === 'point' ? esc(ins(lireTexte(T.point, 'accueil.seul') || '')) : x('accueil.seul')) + '</span>' : '') +
        (statut ? '<span class="bilan-reprise-statut">' + statut + '</span>' : '') + '</div>' +
        '<div class="bilan-reprise-actions">' +
        bouton('reprendre', e.statut === 'resultat' ? x('accueil.voir') : x('accueil.reprendre'), 'btn-cta btn-gradient btn-sm', ' data-id="' + esc(e.id) + '" data-role="' + esc(e.role) + '"') +
        bouton('oublier', x('accueil.oublier'), 'btn-outline btn-sm', ' data-id="' + esc(e.id) + '" data-role="' + esc(e.role) + '"') +
        '</div></li>';
    }).join('');
    afficher(carte('<h2 class="bilan-titre">' + x('accueil.titre') + '</h2><ul class="bilan-reprises">' + cartes + '</ul>' + blocRetrouver() +
      '<p class="bilan-note">' + x('accueil.oublierAide') + '</p>' +
      '<div class="bilan-actions">' + bouton('creer', x('accueil.nouveau'), 'btn-outline') + '</div>', 'bilan-accueil'), true);
    ACTIONS = {
      creer: function () { creation(); },
      reprendre: function (b) { var e = entreeRole(b.getAttribute('data-id'), b.getAttribute('data-role')); if (e) ouvrir(e); },
      oublier: function (b) {
        confirmerDeuxFois(b, x('accueil.oublierConfirmer'), function () {
          oublier(b.getAttribute('data-id'), b.getAttribute('data-role'));
          if (lireMiennes().length) accueil(); else quitterFocus();
        });
      },
    };
  }

  // ── Une évaluation déjà commencée avec les mêmes prénoms ────────────────
  // Le 13 décembre 2026, un couple avait créé cinq évaluations en une heure
  // sur le même téléphone : lui avait répondu dans l'une, elle dans une
  // autre, et le rapport payé attendait des réponses qui étaient ailleurs.
  // Avant de créer une évaluation à deux, la page cherche sur l'appareil une
  // évaluation de moins de trente jours aux mêmes prénoms (dans un sens ou
  // dans l'autre, accents et majuscules ignorés), pas encore débloquée, et
  // propose de la reprendre. « Non, en commencer une nouvelle » crée quand
  // même la nouvelle. Comptés : `doublon` avec la clé `vu`, `reprendre` ou
  // `nouvelle`.
  var DOUBLON_JOURS = 30;
  function clePrenom(p) {
    var s = String(p || '').trim().toLowerCase();
    try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* ancien navigateur */ }
    return s;
  }
  function doublonDe(moi, autre) {
    var a = clePrenom(moi), b = clePrenom(autre);
    if (!a || !b) return null;
    var limite = Date.now() - DOUBLON_JOURS * 864e5;
    var liste = lireListe();
    var debloque = {};
    liste.forEach(function (e) { if (e.statut === 'resultat') debloque[e.id] = true; });
    var trouve = liste.filter(function (e) {
      if (e.mode === 'solo' || debloque[e.id] || !(e.maj > limite)) return false;
      var m = clePrenom(e.moi), o = clePrenom(e.autre);
      return (m === a && o === b) || (m === b && o === a);
    })[0];
    return trouve ? entreeAOuvrir(trouve.id) || trouve : null;
  }
  function proposerReprise(e) {
    var o = entreeRole(e.id, roleAutre(e.role));
    var a = e.role === 'a' || !o ? e : o;
    var ligne = function (en) {
      return en.statut === 'fini' ? x('accueil.ligneFini', { nom: en.moi })
        : en.total ? x('accueil.ligneProgression', { nom: en.moi, n: nombre(en.repondu || 0), total: nombre(en.total) })
        : x('accueil.ligneAttente', { nom: en.moi });
    };
    var pret = e.statut === 'pret' || !!(o && o.statut === 'pret');
    var statut = pret ? x('accueil.pret') : [e, o].filter(Boolean).map(ligne).join('<br>');
    // Le prénom de l'autre tel que l'évaluation existante l'écrit (« julién »
    // tapé ce soir reste « Julien »).
    var cleAutre = clePrenom(brouillon.autre);
    var nomAutre = clePrenom(a.autre) === cleAutre ? a.autre : clePrenom(a.moi) === cleAutre ? a.moi : brouillon.autre;
    afficher(carte(
      '<h2 class="bilan-titre">' + x('creation.doublon.titre', { autre: nomAutre }) + '</h2>' +
      '<p class="bilan-texte">' + x('creation.doublon.texte') + '</p>' +
      '<ul class="bilan-reprises"><li class="bilan-reprise"><div><strong>' + x('accueil.deux', { moi: a.moi || '', autre: a.autre || '' }) + '</strong>' +
      '<span class="bilan-reprise-statut">' + statut + '</span></div></li></ul>' +
      '<div class="bilan-actions">' + bouton('reprendre', x('creation.doublon.reprendre'), 'btn-cta btn-gradient btn-lg') + '</div>' +
      '<div class="bilan-q-bas">' + bouton('nouvelle', x('creation.doublon.nouvelle'), 'btn-link') + '</div>',
      'bilan-doublon'));
    compterVue('doublon', { mode: 'duo', cle: 'vu' });
    ACTIONS = {
      reprendre: function () {
        compterVue('doublon', { mode: 'duo', cle: 'reprendre' });
        reprendreDoublon(e);
      },
      // La nouvelle, quand même : le départ revient tel qu'il était rempli et
      // crée l'évaluation, sans redemander.
      nouvelle: function () {
        compterVue('doublon', { mode: 'duo', cle: 'nouvelle' });
        brouillon.doublonVu = true;
        creation();
        var b = racine.querySelector('[data-action="valider"]');
        if (b && ACTIONS.valider) ACTIONS.valider(b);
      },
    };
  }
  function reprendreDoublon(e) {
    chargement();
    appel('etat', { id: e.id, jeton: e.jeton }).then(function (r) {
      // Effacée depuis (soixante jours sans réponse, ou supprimée) :
      // l'appareil l'oublie, et le départ rempli revient pour créer la
      // nouvelle.
      if (r.statut === 404) { oublier(e.id, e.role); return creation(); }
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { reprendreDoublon(e); });
      var etat = r.json;
      brouillon = null;
      // L'autre n'a pas encore rejoint : l'invitation d'abord (le QR code et
      // le lien de celle-ci), pour qu'il réponde dans la même évaluation.
      var autreAbsent = etat.mode !== 'solo' && etat.role === 'a' && !(etat.autre && etat.autre.rejoint);
      if (autreAbsent && !etat.verrouille && !etat.moi.fini && e.invitation && !unTelDe(e)) return invitation(e, etat);
      suiteEtat(e, etat);
    }).catch(function () { messageErreur('reseau', function () { reprendreDoublon(e); }); });
  }

  function carteDeux(a, b) {
    var fini = function (e) { return e.statut === 'fini' || e.statut === 'pret' || e.statut === 'resultat'; };
    var rapport = a.statut === 'resultat' || b.statut === 'resultat';
    var pret = a.statut === 'pret' || b.statut === 'pret';
    var ligne = function (e) {
      return fini(e) ? x('accueil.ligneFini', { nom: e.moi })
        : e.total ? x('accueil.ligneProgression', { nom: e.moi, n: nombre(e.repondu || 0), total: nombre(e.total) })
        : x('accueil.ligneAttente', { nom: e.moi });
    };
    var cible = entreeAOuvrir(a.id) || a;
    return '<li class="bilan-reprise">' +
      '<div><strong>' + x('accueil.deux', { moi: a.moi || '', autre: a.autre || '' }) + '</strong>' +
      '<span class="bilan-reprise-statut">' + (rapport ? x('accueil.resultat') : pret ? x('accueil.pret') : ligne(a) + '<br>' + ligne(b)) + '</span></div>' +
      '<div class="bilan-reprise-actions">' +
      bouton('reprendre', rapport ? x('accueil.voir') : x('accueil.reprendre'), 'btn-cta btn-gradient btn-sm', ' data-id="' + esc(a.id) + '" data-role="' + esc(cible.role) + '"') +
      bouton('oublier', x('accueil.oublier'), 'btn-outline btn-sm', ' data-id="' + esc(a.id) + '" data-role=""') +
      '</div></li>';
  }

  // Une action irréversible se confirme d'un second clic sur le même bouton
  // (pas de confirm(), que certains navigateurs intégrés n'affichent pas).
  function confirmerDeuxFois(b, libelle, action) {
    var t = Date.now();
    var arme = +b.getAttribute('data-arme') || 0;
    if (arme && t - arme > 400 && t - arme < 5000) { action(); return; }
    if (arme && t - arme <= 400) return;
    var avant = b.innerHTML;
    b.setAttribute('data-arme', String(t));
    b.innerHTML = libelle;
    b.classList.add('bilan-danger');
    setTimeout(function () {
      if (!document.body.contains(b)) return;
      b.removeAttribute('data-arme');
      b.innerHTML = avant;
      b.classList.remove('bilan-danger');
    }, 5000);
  }

  // ── Création ────────────────────────────────────────────────────────────

  var brouillon = null;

  function champGenre(nom, valeur) {
    var choix = [['f', x('creation.femme')], ['h', x('creation.homme')], ['', x('creation.sansGenre')]];
    return '<div class="bilan-genres" role="radiogroup">' + choix.map(function (c) {
      return '<label class="bilan-pastille"><input type="radio" name="' + nom + '" value="' + c[0] + '"' +
        ((valeur || '') === c[0] ? ' checked' : '') + '> <span>' + c[1] + '</span></label>';
    }).join('') + '</div>';
  }

  function lireGenre(nom) {
    var c = racine.querySelector('input[name="' + nom + '"]:checked');
    return c && c.value ? c.value : null;
  }

  // Les deux façons de faire l'évaluation : à deux, chacun sur son
  // téléphone, ou seul(e), en répondant aussi pour l'autre.
  function champMode(valeur) {
    return '<div class="bilan-modes" role="radiogroup" aria-label="' + x('creation.modeTitre') + '">' + ['duo', 'solo'].map(function (m) {
      var persos = m === 'duo' ? duo('salut', 'mignon', 44, 'f', 'h') : (mascotte('rose', 'salut', 44) ? '<div class="bilan-duo" aria-hidden="true">' + mascotte('rose', 'salut', 44) + '</div>' : '');
      return '<label class="bilan-mode' + (valeur === m ? ' choisi' : '') + '"><input type="radio" name="mode" value="' + m + '"' + (valeur === m ? ' checked' : '') + ' data-change="mode">' +
        '<span class="bilan-mode-rond" aria-hidden="true"></span>' +
        '<span class="bilan-mode-texte"><strong>' + x(m === 'duo' ? 'creation.modeDuo' : 'creation.modeSolo') + '</strong>' +
        '<span>' + x(m === 'duo' ? 'creation.modeDuoAide' : 'creation.modeSoloAide') + '</span></span>' +
        (persos ? '<span class="bilan-mode-persos">' + persos + '</span>' : '') + '</label>';
    }).join('') + '</div>';
  }

  // À deux : comment ils vont répondre, chacun sur son téléphone ou ensemble
  // sur celui-ci (19 novembre 2026 ; voir reglerTelephone). Rien n'est choisi
  // d'avance : le choix demandait jusque-là un petit bouton de l'écran
  // d'invitation, que les couples côte à côte ne voyaient pas.
  var ICONES_TEL = {
    deux: '<svg viewBox="0 0 52 34" width="52" height="34" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="15" height="28" rx="3.5"/><path d="M12.5 26.5h4"/><rect x="30" y="3" width="15" height="28" rx="3.5"/><path d="M35.5 26.5h4"/></svg>',
    un: '<svg viewBox="0 0 52 34" width="52" height="34" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="18.5" y="3" width="15" height="28" rx="3.5"/><path d="M24 26.5h4"/><path d="M4 15c1.5-5 5.5-8 10-7.5"/><path d="M11 4.8l3.4 2.8-2.9 3.3"/><path d="M48 19c-1.5 5-5.5 8-10 7.5"/><path d="M41 29.2l-3.4-2.8 2.9-3.3"/></svg>',
  };
  function champTelephone(valeur) {
    return '<div class="bilan-modes bilan-tels" role="radiogroup" aria-label="' + x('creation.telTitre') + '">' + ['deux', 'un'].map(function (t) {
      var oui = valeur === t;
      var cle = t === 'deux' ? 'creation.telDeux' : 'creation.telUn';
      return '<label class="bilan-mode bilan-tel' + (oui ? ' choisi' : '') + '"><input type="radio" name="tel" value="' + t + '"' + (oui ? ' checked' : '') + ' data-change="tel">' +
        '<span class="bilan-mode-rond" aria-hidden="true"></span>' +
        '<span class="bilan-mode-texte"><strong>' + x(cle) + '</strong><span>' + avecNomAutre(cle + 'Aide') + '</span></span>' +
        '<span class="bilan-tel-icone" aria-hidden="true">' + ICONES_TEL[t] + '</span></label>';
    }).join('') + '</div>';
  }

  // L'accord, en court (19 novembre 2026, Thomas : « ya un pavé de texte
  // pareil sur une page transactionnelle + une case 18+ qui peut freiner
  // l'utilisateur ») : la case (18 ans et l'accord, une seule depuis le
  // 25 octobre 2026), une ligne sous elle qui dit qui verra les réponses, et
  // la durée de garde repliée. `aide` est déjà écrite (HTML).
  function blocAccord(id, coche, aide) {
    return '<div class="bilan-accord">' +
      '<label class="bilan-case bilan-case--accord"><input type="checkbox" id="' + id + '"' + (coche ? ' checked' : '') + '> <span>' + x('creation.consentement') + '</span></label>' +
      (aide ? '<p class="bilan-accord-aide">' + aide + '</p>' : '') +
      '<details class="bilan-accord-plus"><summary>' + x('creation.conservationTitre') + '</summary><p>' + x('creation.conservation') + '</p></details>' +
      '</div>';
  }

  // Un texte qui nomme le partenaire, le prénom dans un span que la saisie
  // met à jour (« votre partenaire » tant qu'il n'est pas écrit). Le nom qui
  // ouvre la phrase prend sa majuscule (data-debut) : « Votre partenaire
  // reçoit un lien », pas « votre partenaire reçoit un lien ».
  function avecNomAutre(cle) {
    var nom = brouillon.autre || tr('creation.autreDefaut', '');
    var morceaux = x(cle, { autre: '\u0001' }).split('\u0001');
    return morceaux.map(function (m, i) {
      if (!i) return m;
      return nomAutreSpan(nom, !!brouillon.autre, i === 1 && !morceaux[0], m);
    }).join('');
  }
  function majuscule(t) {
    t = String(t || '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  // Un prénom tapé tout en minuscules prend ses majuscules (« léa » → « Léa »,
  // « jean-marc » → « Jean-Marc ») : il ouvre bien des phrases de l'écran,
  // des e-mails et du rapport (« Léa a fini ses questions »). Un prénom qui a
  // déjà une majuscule reste tel qu'il est écrit.
  function prenomSaisi(v) {
    var s = String(v || '').replace(/\s+/g, ' ').trim();
    if (!s || s !== s.toLowerCase() || s === s.toUpperCase()) return s;
    return s.replace(/(^|[\s-])(\S)/g, function (m, avant, l) { return avant + l.toUpperCase(); });
  }

  // Le départ tient en un écran depuis le 21 octobre 2026 (Thomas devant
  // l'entonnoir : 240 clics sur « Commencer », 85 évaluations créées) : la
  // façon de faire, les prénoms et la case de l'accord (une seule depuis le
  // 25 octobre 2026 : « 18 ans ou plus » et le consentement, fusionnés, après
  // 103 erreurs sur les deux cases en cinq jours). La situation est posée
  // ensuite comme les premières questions (questionSituation).
  // L'adresse e-mail n'y est plus depuis le 2 novembre 2026 : demandée au
  // départ le 25 octobre au soir (obligatoire, puis facultative le 27), elle
  // avait fait tomber de 58 % à 29-37 % la part des écrans de départ qui
  // deviennent une évaluation, facultative comprise, et les 102 e-mails de
  // reprise qu'elle permettait n'avaient ramené personne. Elle se demande à
  // la fin de ses propres questions (ecranEmail), comme du 21 au 25 octobre.
  // Les prénoms du test qu'ils viennent de faire ensemble (10 novembre 2026,
  // la carte sous le score des tests à deux, carteBilanScore de
  // quiz-engine-core.js) : gardés une demi-heure sur l'appareil au clic,
  // repris une seule fois au départ, puis effacés. Celui qui tenait le
  // téléphone (le joueur 1, ou soi à distance) est « vous ».
  // Sans clic sur la carte sous le score, les prenoms gardes d'un test a
  // l'autre (qc-joueurs, prenomsGardes de quiz-engine-core.js, 24 heures) :
  // le couple qui vient de faire un test a deux retrouve ses prenoms au
  // depart, quelle que soit la porte par laquelle il arrive ici.
  function prenomsGardes() {
    try {
      var d = JSON.parse(localStorage.getItem('qc-joueurs') || 'null');
      if (!d || !Array.isArray(d.j) || !(Date.now() - (+d.t || 0) < 864e5)) return null;
      var vers = function (x) {
        x = x || {};
        return { prenom: typeof x.n === 'string' ? x.n : '', genre: x.g === 'femme' ? 'f' : x.g === 'homme' ? 'h' : null };
      };
      return { a: vers(d.j[0]), b: vers(d.j[1]) };
    } catch (e) { return null; }
  }
  function prenomsDuTest(b) {
    var p = null;
    try {
      p = JSON.parse(localStorage.getItem('qc-bilan-prenoms') || 'null');
      localStorage.removeItem('qc-bilan-prenoms');
    } catch (e) { p = null; }
    var age = p && typeof p.t === 'number' ? Date.now() - p.t : -1;
    if (age < 0 || age > 30 * 60 * 1000) p = prenomsGardes();
    if (!p) return;
    var prenom = function (o) { return o && typeof o.prenom === 'string' ? o.prenom.trim().slice(0, 30) : ''; };
    var genre = function (o) { return o && (o.genre === 'f' || o.genre === 'h') ? o.genre : null; };
    b.moi = prenom(p.a);
    b.autre = prenom(p.b);
    b.genreMoi = genre(p.a);
    b.genreAutre = genre(p.b);
  }
  function creation() {
    if (PRODUIT === 'celib') return creationCelib();
    if (!brouillon) {
      brouillon = { mode: modeDemande === 'solo' ? 'solo' : 'duo', statut: null, moi: '', autre: '', genreMoi: null, genreAutre: null, tel: null, consent: false, celib: null };
      prenomsDuTest(brouillon);
    }
    MODE = brouillon.mode;
    var solo = brouillon.mode === 'solo';
    // Seul(e), « Où en êtes-vous ? » d'abord (25 octobre 2026) : le formulaire
    // n'apparaît qu'une fois la réponse donnée, et un célibataire voit à la
    // place ce qu'on lui prépare (panneauCelib).
    var statut = solo ? brouillon.statut : 'couple';
    // Seul(e) et en couple (ou « c'est compliqué ») : le point sur ma relation
    // depuis le 4 novembre 2026, ses textes l'emportent (tr).
    FORMULE = solo && statut && statut !== 'celib' ? 'point' : null;
    var aideAutre = tr('creation.autreAide', '');
    var corps = '<h2 class="bilan-titre">' + x('creation.modeTitre') + '</h2>' + champMode(brouillon.mode) +
      (solo ? '<h3 class="bilan-sous-titre bilan-sous-titre--espace">' + x('creation.statutTitre') + '</h3>' + champStatut(statut) : '');
    if (statut === 'celib') {
      // Le bilan célibataire a sa page depuis le 24 décembre 2026 ; dans une
      // langue où elle n'existe pas encore, le sondage d'avant.
      corps += CFG.pageCelib ? versPageCelib() : panneauCelib();
    } else if (statut) {
      corps += (solo ? apportSolo() : '') +
        '<h3 class="bilan-sous-titre bilan-sous-titre--espace">' + x('creation.prenomsTitre') + '</h3>' +
        '<div class="bilan-champ"><label for="bilan-moi">' + x('creation.moi') + '</label>' +
        '<input id="bilan-moi" class="bilan-input" type="text" maxlength="30" autocomplete="given-name" value="' + esc(brouillon.moi) + '"></div>' +
        '<div class="bilan-champ"><span class="bilan-label">' + x('creation.genre') + '</span>' + champGenre('g-moi', brouillon.genreMoi) + '</div>' +
        '<div class="bilan-champ"><label for="bilan-autre">' + x('creation.autre') + '</label>' +
        '<input id="bilan-autre" class="bilan-input" type="text" maxlength="30" autocomplete="off" value="' + esc(brouillon.autre) + '">' +
        (aideAutre ? '<p class="bilan-note">' + esc(ins(aideAutre)) + '</p>' : '') + '</div>' +
        '<div class="bilan-champ"><span class="bilan-label">' + x('creation.genreAutre') + '</span>' + champGenre('g-autre', brouillon.genreAutre) + '</div>' +
        '<p class="bilan-note">' + x('creation.genreAide') + '</p>' +
        '<hr class="bilan-sep">' +
        (solo ? '' : '<h3 class="bilan-sous-titre">' + x('creation.telTitre') + '</h3>' + champTelephone(brouillon.tel)) +
        blocAccord('bilan-consent', brouillon.consent, avecNomAutre('creation.accordAide')) +
        '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
        '<div class="bilan-actions bilan-actions--depart">' + bouton('valider', x('creation.creer'), 'btn-cta btn-gradient btn-lg') + '</div>' +
        '<p class="bilan-prix-court">' + avecPromo(x('creation.prixRappel')) + '</p>' +
        '<div class="bilan-q-bas">' + bouton('retour', x('creation.retour'), 'btn-link') + '</div>' +
        '<p class="bilan-note bilan-note--violence">' + x('accueil.violence') + '</p>';
    } else {
      corps += '<div class="bilan-actions bilan-actions--ecart">' + bouton('retour', x('creation.retour'), 'btn-outline') + '</div>';
    }
    corps += blocRetrouver();
    afficher(carte(corps, 'bilan-creation' + (solo ? ' bilan-creation--solo' : '')));
    compterVue('depart', { mode: brouillon.mode });
    // Le formulaire du point, compté à part (depart_point) : le départ l'est
    // déjà au premier écran.
    if (FORMULE === 'point') compterVue('depart', { mode: 'solo', formule: 'point' });
    var champ = racine.querySelector('input[type="text"]');
    if (champ && !brouillon.moi && !modeDemande) champ.focus({ preventScroll: true });
    // Les phrases sous les cases nomment le partenaire dès qu'on l'écrit.
    var champAutre = document.getElementById('bilan-autre');
    if (champAutre) champAutre.addEventListener('input', function () {
      var ecrit = this.value.trim();
      var nom = ecrit || tr('creation.autreDefaut', '');
      racine.querySelectorAll('.bilan-nom-autre').forEach(function (n) {
        var t = n.hasAttribute('data-debut') ? majuscule(nom) : nom;
        n.textContent = n.hasAttribute('data-san') && ecrit ? t + 'さん' : t;
      });
    });

    function erreur(cle, cause) {
      var p = document.getElementById('bilan-erreur');
      p.textContent = ins(remplir(tr(cle, ''), {}));
      p.hidden = false;
      if (cause) compterVue('depart_erreur', { mode: brouillon.mode, cle: cause, formule: FORMULE });
      // Ce qui manque est entouré, et amené à l'écran s'il n'y est pas : sur
      // un téléphone, le choix du téléphone est bien au-dessus du bouton.
      if (cause === 'prenoms') {
        var vide = ['bilan-moi', 'bilan-autre'].map(function (id) { return document.getElementById(id); })
          .filter(function (c) { return c && !c.value.trim(); })[0];
        if (vide) vide.focus();
        return;
      }
      var cible = cause === 'tel' ? racine.querySelector('.bilan-tels') : cause === 'accord' ? racine.querySelector('.bilan-accord') : null;
      if (!cible) return;
      cible.classList.add('bilan-manque');
      var r = cible.getBoundingClientRect();
      if (r.top < 72 || r.bottom > window.innerHeight) {
        var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        cible.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' });
      }
    }
    var caseAccord = document.getElementById('bilan-consent');
    if (caseAccord) caseAccord.addEventListener('change', function () {
      var b = racine.querySelector('.bilan-accord');
      if (b) b.classList.remove('bilan-manque');
      if (this.checked) { var p = document.getElementById('bilan-erreur'); if (p) p.hidden = true; }
    });
    // Ce qui est à l'écran passe dans le brouillon : rien n'est perdu quand
    // on change de façon de faire ou de réponse à « Où en êtes-vous ? ».
    function lire() {
      var valeur = function (id) { var e = document.getElementById(id); return e ? (e.value || '').trim() : null; };
      if (document.getElementById('bilan-moi')) {
        brouillon.moi = valeur('bilan-moi');
        brouillon.autre = valeur('bilan-autre');
        brouillon.genreMoi = lireGenre('g-moi');
        brouillon.genreAutre = lireGenre('g-autre');
        brouillon.consent = document.getElementById('bilan-consent').checked;
        var tel = racine.querySelector('input[name="tel"]:checked');
        if (tel) brouillon.tel = tel.value;
      }
      if (document.getElementById('bilan-celib-email')) {
        brouillon.celib = {
          interets: [].map.call(racine.querySelectorAll('input[name="celib-sujet"]:checked'), function (c) { return c.value; }),
          autre: valeur('bilan-celib-autre'),
          email: valeur('bilan-celib-email'),
          consent: document.getElementById('bilan-celib-consent').checked,
        };
      }
    }
    ACTIONS = {
      // Changer de façon de faire redessine l'écran avec ses textes, sans
      // perdre ce qui est déjà écrit.
      mode: function (input) {
        lire();
        brouillon.mode = input.value === 'solo' ? 'solo' : 'duo';
        modeDemande = brouillon.mode;
        creation();
      },
      // Chacun sur son téléphone, ou ensemble sur celui-ci : sans redessiner
      // l'écran, qui remonterait en haut.
      tel: function (input) {
        brouillon.tel = input.value === 'un' ? 'un' : 'deux';
        racine.querySelectorAll('.bilan-tel').forEach(function (l) { l.classList.toggle('choisi', l.contains(input)); });
        var g = racine.querySelector('.bilan-tels');
        if (g) g.classList.remove('bilan-manque');
        var p = document.getElementById('bilan-erreur');
        if (p) p.hidden = true;
      },
      // « Où en êtes-vous ? », comptée une fois par visite et par réponse.
      statut: function (input) {
        lire();
        brouillon.statut = STATUTS_SOLO.indexOf(input.value) >= 0 ? input.value : null;
        if (brouillon.statut) compterVue('statut_solo', { cle: brouillon.statut });
        creation();
      },
      retour: function () {
        lire();
        if (lireMiennes().length) accueil();
        else quitterFocus();
      },
      valider: function (b) {
        lire();
        brouillon.moi = prenomSaisi(brouillon.moi);
        brouillon.autre = prenomSaisi(brouillon.autre);
        if (!brouillon.moi || !brouillon.autre) return erreur('creation.prenomManque', 'prenoms');
        if (!solo && brouillon.tel !== 'deux' && brouillon.tel !== 'un') return erreur('creation.telManque', 'tel');
        // Plus d'adresse au départ depuis le 2 novembre 2026 : la fin de ses
        // propres questions la demande (ecranEmail), comme du 21 au
        // 25 octobre. Voir la note en tête de creation().
        // Une seule case dit l'âge et le consentement : la cause est
        // « accord » (de 21 au 25 octobre 2026, deux cases, « majeur » et
        // « consentement » comptées à part).
        if (!brouillon.consent) return erreur('creation.accordManque', 'accord');
        // À deux, une évaluation déjà commencée sur ce téléphone avec les
        // mêmes prénoms se reprend plutôt qu'on en crée une seconde
        // (doublonDe, 13 décembre 2026).
        if (!solo && !brouillon.doublonVu) {
          var double = doublonDe(brouillon.moi, brouillon.autre);
          if (double) return proposerReprise(double);
        }
        b.disabled = true;
        var formule = FORMULE === 'point' ? 'point' : undefined;
        appel('creer', {
          lang: LANG, mode: brouillon.mode, formule: formule, src: source(),
          moi: { prenom: brouillon.moi, genre: brouillon.genreMoi },
          autre: { prenom: brouillon.autre, genre: brouillon.genreAutre },
          consentement: true, majeur: true,
        }).then(function (r) {
          b.disabled = false;
          if (r.statut !== 200) return erreur(r.json.erreur === 'trop' ? 'erreurs.trop' : 'erreurs.serveur');
          var entree = { id: r.json.id, jeton: r.json.jeton, mode: brouillon.mode, formule: formule || null, invitation: r.json.invitation || null, invitationVue: true, role: 'a', moi: brouillon.moi, autre: brouillon.autre, statut: 'encours' };
          var tel = brouillon.tel;
          // Ensemble sur ce téléphone : noté jusqu'au choix de la façon, pour
          // qu'une page rechargée revienne à ce choix (commencerSession).
          if (entree.mode !== 'solo' && tel === 'un') entree.reglage = true;
          garder(entree);
          brouillon = null;
          // Seul(e) : personne à inviter, la situation puis les questions.
          if (entree.mode === 'solo') return ouvrir(entree);
          // Ensemble sur ce téléphone : comment se le passer.
          if (tel === 'un') return reglerTelephone(entree, r.json.etat);
          invitation(entree, r.json.etat);
        }).catch(function () { b.disabled = false; erreur('erreurs.reseau'); });
      },
      // Un célibataire : au moins un sujet ; l'adresse est facultative, mais
      // si elle est là, la case qui dit à quoi elle sert doit être cochée.
      envoyerCelib: function (b) {
        lire();
        var c = brouillon.celib;
        if (!c.interets.length) return erreur('celib.choixManque');
        if (c.email && !emailValide(c.email)) return erreur('creation.emailFaux');
        if (c.email && !c.consent) return erreur('celib.consentManque');
        b.disabled = true;
        appel('celib', {
          lang: LANG, interets: c.interets, autre: c.autre || undefined,
          email: c.email || undefined, consentement: c.email ? true : undefined,
        }).then(function (r) {
          b.disabled = false;
          if (r.statut !== 200) return erreur(r.json.erreur === 'trop' ? 'erreurs.trop' : r.json.erreur === 'email' ? 'creation.emailFaux' : 'erreurs.serveur');
          merciCelib(c.email);
        }).catch(function () { b.disabled = false; erreur('erreurs.reseau'); });
      },
    };
  }

  // Seul(e), en couple : ce que l'évaluation seul(e) apporte, avant les
  // prénoms (25 octobre 2026). Le prénom de l'autre s'y écrit dès qu'on le
  // tape, comme dans les notes sous la case.
  function apportSolo() {
    var points = tr('creation.apport', []);
    if (!Array.isArray(points) || !points.length) return '';
    var nom = brouillon.autre || tr('creation.autreDefaut', '');
    return '<div class="bilan-apport"><p class="bilan-apport-titre">' + x('creation.apportTitre') + '</p>' +
      '<ul class="bilan-apport-liste">' + points.map(function (p) {
        return '<li>' + esc(ins(remplir(p, { autre: '\u0001' }))).split('\u0001').map(function (m, i) {
          return i ? nomAutreSpan(nom, !!brouillon.autre, false, m) : m;
        }).join('') + '</li>';
      }).join('') + '</ul>' +
      '<p class="bilan-note">' + x('creation.apportNote') + '</p></div>';
  }

  // « Où en êtes-vous ? » au départ seul(e) : en couple, c'est compliqué, ou
  // célibataire (C.STATUTS_SOLO).
  var STATUTS_SOLO = ['couple', 'complique', 'celib'];
  function champStatut(valeur) {
    return '<div class="bilan-genres bilan-statuts" role="radiogroup" aria-label="' + x('creation.statutTitre') + '">' + STATUTS_SOLO.map(function (s) {
      return '<label class="bilan-pastille"><input type="radio" name="statut" value="' + s + '"' + (valeur === s ? ' checked' : '') + ' data-change="statut"> <span>' + x('creation.statuts.' + s) + '</span></label>';
    }).join('') + '</div>';
  }

  // Le célibataire : l'évaluation compare ce que vit un couple. On lui dit
  // qu'une évaluation pour célibataires se prépare, on lui demande ce qui
  // l'intéresserait (C.SUJETS_CELIB), et, s'il le veut, où le prévenir.
  function panneauCelib() {
    var c = brouillon.celib || { interets: [], autre: '', email: '', consent: false };
    var sujets = (C && C.SUJETS_CELIB) || [];
    return '<div class="bilan-celib">' +
      '<h3 class="bilan-sous-titre bilan-sous-titre--espace">' + x('celib.titre') + '</h3>' +
      '<p class="bilan-texte">' + x('celib.texte') + '</p>' +
      '<fieldset class="bilan-celib-sujets"><legend class="bilan-label">' + x('celib.question') + '</legend>' +
      sujets.map(function (s) {
        return '<label class="bilan-case"><input type="checkbox" name="celib-sujet" value="' + s + '"' + (c.interets.indexOf(s) >= 0 ? ' checked' : '') + '> <span>' + x('celib.sujets.' + s) + '</span></label>';
      }).join('') + '</fieldset>' +
      '<div class="bilan-champ"><label for="bilan-celib-autre">' + x('celib.autre') + '</label>' +
      '<input id="bilan-celib-autre" class="bilan-input" type="text" maxlength="300" autocomplete="off" value="' + esc(c.autre || '') + '"></div>' +
      '<hr class="bilan-sep">' +
      '<div class="bilan-champ"><label for="bilan-celib-email">' + x('celib.email') + '</label>' +
      '<input id="bilan-celib-email" class="bilan-input" type="email" maxlength="254" autocomplete="email" inputmode="email" spellcheck="false" value="' + esc(c.email || '') + '"></div>' +
      '<label class="bilan-case"><input type="checkbox" id="bilan-celib-consent"' + (c.consent ? ' checked' : '') + '> <span>' + x('celib.consentement') + '</span></label>' +
      '<p class="bilan-note">' + x('celib.emailAide') + (CFG.confidentialite ? ' <a href="' + esc(CFG.confidentialite) + '">' + x('celib.confidentialite') + '</a>' : '') + '</p>' +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions bilan-actions--ecart">' +
      bouton('retour', x('creation.retour'), 'btn-outline') +
      bouton('envoyerCelib', x('celib.envoyer')) + '</div>' +
      '</div>';
  }

  function versPageCelib() {
    var rose = mascotte('rose', 'salut', 72);
    return '<div class="bilan-celib">' + (rose ? '<div class="bilan-duo" aria-hidden="true">' + rose + '</div>' : '') +
      '<h3 class="bilan-sous-titre bilan-sous-titre--espace">' + esc(ins(CFG.pageCelib.titre)) + '</h3>' +
      '<p class="bilan-texte">' + esc(ins(CFG.pageCelib.texte)) + '</p>' +
      '<div class="bilan-actions"><a class="btn btn-cta btn-gradient btn-lg" href="' + esc(CFG.pageCelib.url) + '" data-bilan-src="evaluation-seul">' + esc(ins(CFG.pageCelib.bouton)) + '</a></div>' +
      '<div class="bilan-q-bas">' + bouton('retour', x('creation.retour'), 'btn-link') + '</div></div>';
  }

  // Le départ du bilan célibataire : un prénom, un genre facultatif, la case
  // de l'accord, et c'est parti. Personne d'autre à nommer.
  function creationCelib() {
    FORMULE = 'celib';
    MODE = 'solo';
    if (!brouillon) {
      var g = prenomsGardes();
      brouillon = { moi: (g && g.a.prenom) || '', genreMoi: (g && g.a.genre) || null, consent: false };
    }
    var points = tr('creation.apport', []);
    afficher(carte(
      '<h2 class="bilan-titre">' + x('creation.titre') + '</h2>' +
      (Array.isArray(points) && points.length ? '<div class="bilan-apport"><ul class="bilan-apport-liste">' + points.map(function (p) {
        return '<li>' + esc(ins(p)) + '</li>';
      }).join('') + '</ul></div>' : '') +
      '<div class="bilan-champ"><label for="bilan-moi">' + x('creation.moi') + '</label>' +
      '<input id="bilan-moi" class="bilan-input" type="text" maxlength="30" autocomplete="given-name" value="' + esc(brouillon.moi) + '"></div>' +
      '<div class="bilan-champ"><span class="bilan-label">' + x('creation.genre') + '</span>' + champGenre('g-moi', brouillon.genreMoi) + '</div>' +
      '<p class="bilan-note">' + x('creation.genreAide') + '</p>' +
      blocAccord('bilan-consent', brouillon.consent, x('creation.accordAide')) +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions bilan-actions--depart">' + bouton('valider', x('creation.creer'), 'btn-cta btn-gradient btn-lg') + '</div>' +
      '<p class="bilan-prix-court">' + x('creation.prixRappel') + '</p>' +
      '<div class="bilan-q-bas">' + bouton('retour', x('creation.retour'), 'btn-link') + '</div>' +
      blocRetrouver(), 'bilan-creation bilan-creation--solo'));
    compterVue('depart', { mode: 'solo' });
    var champ = document.getElementById('bilan-moi');
    function erreur(cle, cause) {
      var p = document.getElementById('bilan-erreur');
      p.textContent = ins(remplir(tr(cle, ''), {}));
      p.hidden = false;
      if (cause) compterVue('depart_erreur', { mode: 'solo', cle: cause });
      if (cause === 'prenoms') champ.focus();
      if (cause === 'accord') racine.querySelector('.bilan-accord').classList.add('bilan-manque');
    }
    document.getElementById('bilan-consent').addEventListener('change', function () {
      racine.querySelector('.bilan-accord').classList.remove('bilan-manque');
      if (this.checked) document.getElementById('bilan-erreur').hidden = true;
    });
    function lire() {
      brouillon.moi = prenomSaisi((champ.value || '').trim());
      brouillon.genreMoi = lireGenre('g-moi');
      brouillon.consent = document.getElementById('bilan-consent').checked;
    }
    ACTIONS = {
      retour: function () {
        lire();
        if (lireMiennes().length) accueil();
        else quitterFocus();
      },
      valider: function (b) {
        lire();
        if (!brouillon.moi) return erreur('creation.prenomManque', 'prenoms');
        if (!brouillon.consent) return erreur('creation.accordManque', 'accord');
        b.disabled = true;
        appel('creer', {
          lang: LANG, mode: 'solo', formule: 'celib', src: source(),
          moi: { prenom: brouillon.moi, genre: brouillon.genreMoi },
          consentement: true, majeur: true,
        }).then(function (r) {
          b.disabled = false;
          if (r.statut !== 200) return erreur(r.json.erreur === 'trop' ? 'erreurs.trop' : 'erreurs.serveur');
          var entree = { id: r.json.id, jeton: r.json.jeton, mode: 'solo', formule: 'celib', role: 'a', moi: brouillon.moi, autre: brouillon.moi, statut: 'encours' };
          garder(entree);
          brouillon = null;
          ouvrir(entree);
        }).catch(function () { b.disabled = false; erreur('erreurs.reseau'); });
      },
    };
  }

  function merciCelib(email) {
    brouillon = null;
    var liens = (CFG.celibTests || []).map(function (t) {
      return '<li><a href="' + esc(t.url) + '">' + esc(ins(t.titre)) + '</a></li>';
    }).join('');
    var rose = mascotte('rose', 'joie', 76);
    afficher(carte(
      (rose ? '<div class="bilan-duo" aria-hidden="true">' + rose + '</div>' : '') +
      '<h2 class="bilan-titre">' + x('celib.merciTitre') + '</h2>' +
      '<p class="bilan-texte">' + (email ? x('celib.merciEmail', { email: email }) : x('celib.merci')) + '</p>' +
      (liens ? '<h3 class="bilan-sous-titre">' + x('celib.testsTitre') + '</h3><ul class="bilan-celib-tests">' + liens + '</ul>' : '') +
      '<div class="bilan-actions">' + bouton('fermer', x('celib.fermer'), 'btn-outline') + '</div>', 'bilan-celib-merci'));
    ACTIONS = { fermer: function () { quitterFocus(); } };
  }

  // ── Invitation ──────────────────────────────────────────────────────────

  // Le QR code d'abord, en grand et dès l'arrivée (27 octobre 2026, Thomas :
  // « ok vas-y » sur la proposition) : sur 204 évaluations à deux, les 62
  // partenaires qui ont rejoint sont tous arrivés dans l'heure, aucun plus
  // tard, et les trois couples qui ont payé ont tout fait d'une traite.
  // L'écran disait jusque-là « Pas besoin d'attendre X : chacun avance de son
  // côté », le QR code caché derrière un petit bouton. Le lien à envoyer
  // passe en second, pour qui n'est pas ensemble. Le code porte q=1
  // (demarrer, invitation_vue clé qr).
  function invitation(entree, etat) {
    var lien = lienPersonnel(entree.id, entree.invitation);
    var autre = entree.autre;
    var html = carte(
      duo('salut', 'surprise', 80, etat && etat.moi.genre, etat && etat.autre.genre) +
      '<h2 class="bilan-titre">' + x('invitation.ensembleTitre', { autre: autre }) + '</h2>' +
      '<p class="bilan-texte">' + x('invitation.ensemble', { autre: autre }) + '</p>' +
      (entree.invitationNeuve ? '<p class="bilan-note">' + x('invitation.nouveauLien', { autre: autre }) + '</p>' : '') +
      '<div class="bilan-qr bilan-qr--grand" id="bilan-qr" role="img" aria-label="' + x('invitation.qrLabel', { autre: autre }) + '"></div>' +
      // « Commencer mes réponses » reste dans le premier écran (22 octobre
      // 2026 : sous le lien personnel, à 992 px du haut, 18 créateurs sur 25
      // n'avaient jamais commencé).
      '<div class="bilan-invite-suite"><p>' + x('invitation.suite', { autre: autre }) + '</p>' +
      bouton('commencer', x('invitation.commencer'), 'btn-cta btn-gradient btn-lg') + '</div>' +
      // Un seul téléphone pour deux : les deux façons de se passer le
      // téléphone (reglerTelephone). Tant que l'autre n'a pas accepté.
      (etat && etat.autre && etat.autre.rejoint ? '' :
        '<div class="bilan-untel"><p class="bilan-untel-titre">' + x('invitation.unTelTitre') + '</p>' +
        '<p class="bilan-note">' + x('invitation.unTelTexte', { autre: autre }) + '</p>' +
        bouton('unTel', x('invitation.unTelBouton'), 'btn-outline') + '</div>') +
      '<hr class="bilan-sep">' +
      '<h3 class="bilan-sous-titre">' + x('invitation.distanceTitre', { autre: autre }) + '</h3>' +
      '<p class="bilan-note">' + x('invitation.texte', { autre: autre }) + '</p>' +
      '<div class="bilan-lien"><input class="bilan-input" type="text" readonly value="' + esc(lien) + '" aria-label="' + x('invitation.copier') + '"></div>' +
      '<div class="bilan-actions">' +
      (navigator.share ? bouton('partager', x('invitation.envoyer'), 'btn-outline') : '') +
      bouton('copier', x('invitation.copier'), 'btn-outline') + '</div>' +
      '<hr class="bilan-sep">' +
      '<h3 class="bilan-sous-titre">' + x('invitation.monLien') + '</h3>' +
      '<p class="bilan-note">' + x('invitation.monLienAide', { autre: autre }) + '</p>' +
      '<div class="bilan-actions">' + bouton('copierMoi', x('invitation.copierMonLien'), 'btn-outline btn-sm') + '</div>' +
      blocLien(etat && etat.moi && etat.moi.email), 'bilan-invitation');
    afficher(html);
    dessinerQr(document.getElementById('bilan-qr'), lien + '&q=1');
    var message = remplir(tr('invitation.message', ''), { lien: lien });
    ACTIONS = {
      partager: function () {
        navigator.share({ title: remplir(tr('invitation.messageTitre', ''), {}), text: message }).catch(function () {});
      },
      copier: function (b) { copier(lien, b); },
      copierMoi: function (b) { copier(lienPersonnel(entree.id, entree.jeton), b); },
      envoyerLien: function (b) { envoyerLien(b, entree.id, entree.jeton); },
      commencer: function () { ouvrir(entree); },
      unTel: function () { reglerTelephone(entree, etat); },
    };
  }

  // Le QR code d'un lien dans sa zone (place réservée par bilanCouple.css) ;
  // sans le script, la zone disparaît et le lien reste en dessous.
  function dessinerQr(zone, texte) {
    if (!zone) return;
    var dessiner = function () {
      try {
        var q = window.qrcode(0, 'M');
        q.addData(texte); q.make();
        zone.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      } catch (e) { zone.remove(); }
    };
    if (typeof window.qrcode === 'function') return dessiner();
    chargerScript('/js/vendor/qrcode.js', function (err) {
      if (!zone.isConnected) return;
      if (err || typeof window.qrcode !== 'function') return zone.remove();
      dessiner();
    });
  }

  // ── Rejoindre (B) ───────────────────────────────────────────────────────

  // L'écran de l'invitation : le prénom, le genre et la case. L'adresse se
  // demande à la fin de ses propres questions, comme pour le créateur
  // (2 novembre 2026, voir creation). La situation se confirme au fil des
  // domaines (questionSituation). `unTel` : l'autre accepte sur le téléphone
  // du créateur, qui a fini ses questions (chacun ses cent questions,
  // passerTelephone ; ou l'écran d'attente).
  function rejoindre(etat, jetonInvitation, parQr, unTel) {
    var autre = etat.autre.prenom;
    var html = carte(
      duo('salut', 'mignon', 86, etat.autre.genre, etat.moi.genre) +
      (unTel
        ? '<h2 class="bilan-titre">' + x('rejoindre.telTitre', { moi: etat.moi.prenom }) + '</h2>' +
          '<p class="bilan-texte">' + x('rejoindre.telTexte', { autre: autre }) + '</p>'
        : '<h2 class="bilan-titre">' + x('rejoindre.titre', { autre: autre }) + '</h2>' +
          '<p class="bilan-texte">' + x('rejoindre.texte', { autre: autre }) + '</p>' +
          '<p class="bilan-texte">' + x('rejoindre.duree') + '</p>') +
      (etat.paye ? '<p class="bilan-alerte bilan-alerte--ok">' + x('rejoindre.paye', { autre: autre }) + '</p>' : '') +
      '<div class="bilan-champ"><label for="bilan-moi">' + x('rejoindre.prenom') + '</label>' +
      '<input id="bilan-moi" class="bilan-input" type="text" maxlength="30" value="' + esc(etat.moi.prenom) + '"></div>' +
      '<div class="bilan-champ"><span class="bilan-label">' + x('rejoindre.genre') + '</span>' + champGenre('g-moi', etat.moi.genre) + '</div>' +
      '<hr class="bilan-sep">' +
      blocAccord('bilan-consent', false, x('creation.accordAide', { autre: autre })) +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions bilan-actions--depart">' + bouton('accepter', x('rejoindre.commencer'), 'btn-cta btn-gradient btn-lg') + '</div>' +
      '<p class="bilan-prix-court">' + avecPromo(x('creation.prixRappel')) + '</p>' +
      '<p class="bilan-note bilan-note--violence">' + x('accueil.violence') + '</p>', 'bilan-rejoindre');
    afficher(html);
    function erreur(cle) {
      var p = document.getElementById('bilan-erreur');
      p.textContent = ins(remplir(tr(cle, ''), {}));
      p.hidden = false;
    }
    compterVue('invitation_vue', { mode: 'duo', id: etat.id, cle: unTel ? 'tel' : parQr ? 'qr' : '' });
    ACTIONS = {
      accepter: function (b) {
        var prenom = prenomSaisi(document.getElementById('bilan-moi').value);
        if (!prenom) return erreur('rejoindre.prenomManque');
        if (!document.getElementById('bilan-consent').checked) return erreur('creation.accordManque');
        b.disabled = true;
        appel('consentir', { id: etat.id, jeton: jetonInvitation, prenom: prenom, genre: lireGenre('g-moi'), consentement: true, majeur: true })
          .then(function (r) {
            if (r.statut !== 200) { b.disabled = false; return erreur(r.statut === 409 ? 'rejoindre.lienUtilise' : 'erreurs.serveur'); }
            var entree = { id: etat.id, jeton: r.json.jeton, role: etat.role, mode: 'duo', moi: prenom, autre: autre, statut: 'encours' };
            if (unTel) {
              // Les deux évaluations sont maintenant sur ce téléphone :
              // chacun ses cent questions.
              entree.unTel = 'suite';
              var o = entreeRole(etat.id, roleAutre(etat.role));
              if (o && !unTelDe(o)) majEntree(o.id, o.role, { unTel: 'suite' });
            }
            garder(entree);
            ouvrir(entree);
          })
          .catch(function () { b.disabled = false; erreur('erreurs.reseau'); });
      },
    };
  }

  // ── Un seul téléphone ───────────────────────────────────────────────────
  // 19 novembre 2026 (Thomas : « le truc à deux sur le même téléphone est
  // complètement pas optimisé et bug, il n'a pas son propre système de
  // fonctionnement », puis « propose leur de choisir le mode de formulaire :
  // La même question chacun son tour, et quand les deux ont répondu ça passe
  // à la suivante, ou y'en a un qui fait les 100 de son côté, et quand c'est
  // fini c'est à l'autre »). Le départ demande comment ils vont répondre
  // (champTelephone) ; ensemble sur ce téléphone, cet écran demande comment
  // se passer le téléphone (entree.unTel) :
  // - 'question' : la même question à l'un puis à l'autre, et les deux
  //   évaluations avancent ensemble (la paire, ouvrirPaire) ; une seule
  //   situation pour deux, les deux adresses à la fin, puis l'écran
  //   « rapport prêt ». L'autre coche sa case ici, avant la première question.
  // - 'suite' : le créateur répond à toutes ses questions, puis l'écran
  //   « À X maintenant ! » (passerTelephone) passe le téléphone, ou envoie à
  //   l'autre le lien qui ouvre sa partie sur son téléphone.
  // Les deux évaluations restent sur l'appareil, une entrée par rôle
  // (qc-bilans). Du 10 au 19 novembre 2026, une seule façon existait (une
  // partie chacun, en alternance, `unTel: true`, caché sous « Commencer mes
  // réponses ») : une entrée de cette époque se poursuit comme 'suite'.
  function unTelDe(e) {
    if (!e || !e.unTel) return null;
    return e.unTel === 'question' ? 'question' : 'suite';
  }
  function roleAutre(role) { return role === 'a' ? 'b' : 'a'; }

  function reglerTelephone(entree, etat, choix) {
    var v = { moi: entree.moi, autre: entree.autre };
    var facon = function (f) {
      var oui = choix === f;
      return '<label class="bilan-mode bilan-facon' + (oui ? ' choisi' : '') + '"><input type="radio" name="facon" value="' + f + '"' + (oui ? ' checked' : '') + ' data-change="facon">' +
        '<span class="bilan-mode-rond" aria-hidden="true"></span>' +
        '<span class="bilan-mode-texte"><strong>' + x('unTel.' + f + 'Titre') + '</strong><span>' + x('unTel.' + f + 'Texte', v) + '</span>' +
        '<span class="bilan-facon-duree">' + x('unTel.' + f + 'Duree') + '</span></span></label>';
    };
    afficher(carte(
      duo('salut', 'mignon', 76, etat && etat.moi.genre, etat && etat.autre.genre) +
      '<h2 class="bilan-titre">' + x('unTel.titre') + '</h2>' +
      '<div class="bilan-modes bilan-facons" role="radiogroup" aria-label="' + x('unTel.titre') + '">' + facon('question') + facon('suite') + '</div>' +
      '<div class="bilan-accord-autre" id="bilan-accord-autre"' + (choix === 'question' ? '' : ' hidden') + '>' +
        '<p class="bilan-accord-autre-titre">' + x('unTel.consentTitre', v) + '</p>' +
        blocAccord('bilan-consent-autre', false, x('unTel.consentNote', v)) +
      '</div>' +
      '<p class="bilan-note bilan-centre">' + x('unTel.prive') + '</p>' +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions bilan-actions--depart">' + bouton('go', x('unTel.commencer'), 'btn-cta btn-gradient btn-lg') + '</div>' +
      '<div class="bilan-q-bas">' + bouton('deuxTel', x('unTel.deuxTel'), 'btn-link') + '</div>', 'bilan-untel-choix'));
    // Ce qui manque (la façon, la case de l'autre) est entouré de rouge,
    // comme au départ.
    function erreur(cle, manque) {
      var p = document.getElementById('bilan-erreur');
      p.textContent = ins(remplir(tr(cle, ''), v));
      p.hidden = false;
      var cible = manque && racine.querySelector(manque);
      if (cible) cible.classList.add('bilan-manque');
    }
    var caseAutre = document.getElementById('bilan-consent-autre');
    if (caseAutre) caseAutre.addEventListener('change', function () {
      var bloc = racine.querySelector('.bilan-accord-autre .bilan-accord');
      if (bloc) bloc.classList.remove('bilan-manque');
      if (this.checked) { var p = document.getElementById('bilan-erreur'); if (p) p.hidden = true; }
    });
    ACTIONS = {
      facon: function (input) {
        choix = input.value === 'question' ? 'question' : 'suite';
        racine.querySelectorAll('.bilan-facon').forEach(function (l) { l.classList.toggle('choisi', l.contains(input)); });
        document.getElementById('bilan-accord-autre').hidden = choix !== 'question';
        var g = racine.querySelector('.bilan-facons');
        if (g) g.classList.remove('bilan-manque');
        var p = document.getElementById('bilan-erreur');
        if (p) p.hidden = true;
      },
      go: function (b) {
        if (choix !== 'question' && choix !== 'suite') return erreur('unTel.choixManque', '.bilan-facons');
        if (choix === 'suite') {
          entree.unTel = 'suite';
          entree.reglage = false;
          majEntree(entree.id, entree.role, { unTel: 'suite', reglage: false });
          compterVue('un_telephone', { mode: 'duo', id: entree.id, cle: 'suite' });
          return ouvrir(entree);
        }
        if (!document.getElementById('bilan-consent-autre').checked) return erreur('unTel.consentManque', '.bilan-accord-autre .bilan-accord');
        // L'autre a déjà accepté sur ce téléphone (un second appui) : rien à
        // redemander.
        var deja = entreeRole(entree.id, roleAutre(entree.role));
        var suite = function () {
          entree.unTel = 'question';
          entree.reglage = false;
          majEntree(entree.id, entree.role, { unTel: 'question', reglage: false });
          compterVue('un_telephone', { mode: 'duo', id: entree.id, cle: 'question' });
          ouvrirPaire(entree.id);
        };
        if (deja) { majEntree(deja.id, deja.role, { unTel: 'question' }); return suite(); }
        b.disabled = true;
        appel('consentir', { id: entree.id, jeton: entree.invitation, consentement: true, majeur: true }).then(function (r) {
          b.disabled = false;
          if (r.statut !== 200) return erreur(r.statut === 409 ? 'rejoindre.lienUtilise' : 'erreurs.serveur');
          garder({ id: entree.id, jeton: r.json.jeton, role: roleAutre(entree.role), mode: 'duo', moi: entree.autre, autre: entree.moi, statut: 'encours', unTel: 'question' });
          compterVue('invitation_vue', { mode: 'duo', id: entree.id, cle: 'tel' });
          suite();
        }).catch(function () { b.disabled = false; erreur('erreurs.reseau'); });
      },
      deuxTel: function () {
        entree.reglage = false;
        majEntree(entree.id, entree.role, { reglage: false });
        invitation(entree, etat);
      },
    };
  }

  // L'autre peut-il répondre sur ce téléphone ? Son évaluation y est
  // (l'entrée), ou il n'a pas encore accepté et l'invitation du créateur est
  // là ('inviter') ; sinon null : il répond ailleurs.
  function autreIci(session, etat) {
    var o = entreeRole(session.id, roleAutre(session.role));
    if (o) return o;
    var a = (etat && etat.autre) || session.autre || {};
    return session.role === 'a' && !a.rejoint && session.entree && session.entree.invitation ? 'inviter' : null;
  }
  // Ouvrir les questions de l'autre sur ce téléphone : son évaluation, ou
  // l'acceptation de l'invitation (rejoindre, `unTel`).
  // Laquelle des deux évaluations d'un couple ouvrir depuis l'accueil ou la
  // reprise : la paire (la même question chacun son tour) part du créateur ;
  // chacun ses cent questions, celui qui n'a pas fini, le créateur d'abord.
  function entreeAOuvrir(id) {
    var a = entreeRole(id, 'a'), b = entreeRole(id, 'b');
    if (!a || !b) return a || b || entreeDe(id);
    if (unTelDe(a) === 'question' || unTelDe(b) === 'question') return a;
    var fini = function (e) { return e.statut === 'fini' || e.statut === 'pret' || e.statut === 'resultat'; };
    if (!fini(a)) return a;
    if (!fini(b)) return b;
    return a;
  }
  function ouvrirAutreIci(entree, etat) {
    var o = autreIci({ id: entree.id, role: etat.role, entree: entree, autre: etat.autre }, etat);
    if (o === 'inviter') return ouvrirLien(entree.id, entree.invitation, false, false, true);
    if (!o) return attente(entree, etat);
    if (!unTelDe(o)) { o.unTel = 'suite'; majEntree(o.id, o.role, { unTel: 'suite' }); }
    ouvrir(o);
  }

  // La fin des questions de l'un, chacun ses cent questions : passer le
  // téléphone à l'autre, ou lui envoyer le lien qui ouvre sa partie sur son
  // téléphone (Thomas : « si jamais ils ont commencé à deux, la personne 1 a
  // fait les 100 questions mais pendant ce temps l'autre s'est barré »). Son
  // lien personnel s'il a déjà accepté sur ce téléphone, sinon l'invitation :
  // il accepte sur le sien, et ses questions suivent.
  function passerTelephone(entree, etat) {
    S = null;
    var v = { moi: etat.moi.prenom, autre: etat.autre.prenom };
    var o = autreIci({ id: entree.id, role: etat.role, entree: entree, autre: etat.autre }, etat);
    var lien = o && o !== 'inviter' ? lienPersonnel(o.id, o.jeton) : entree.invitation ? lienPersonnel(entree.id, entree.invitation) : null;
    afficher(carte(
      duo('joie', 'salut', 80, etat.moi.genre, etat.autre.genre) +
      '<h2 class="bilan-titre">' + x('unTel.passerTitre', v) + '</h2>' +
      '<p class="bilan-texte bilan-centre">' + x('unTel.passerTexte', v) + '</p>' +
      '<div class="bilan-actions">' + bouton('passer', x('unTel.passerBouton', v), 'btn-cta btn-gradient btn-lg') + '</div>' +
      (lien ? '<hr class="bilan-sep">' +
        '<h3 class="bilan-sous-titre bilan-centre">' + x('unTel.lienTitre', v) + '</h3>' +
        '<p class="bilan-note bilan-centre">' + x('unTel.lienTexte', v) + '</p>' +
        '<div class="bilan-qr bilan-qr--grand" id="bilan-qr" role="img" aria-label="' + x('unTel.lienQr', v) + '"></div>' +
        '<div class="bilan-actions">' + (navigator.share ? bouton('partager', x('invitation.envoyer'), 'btn-outline') : '') +
        bouton('copier', x('invitation.copier'), 'btn-outline') + '</div>' : '') +
      '<div class="bilan-q-bas">' + bouton('plusTard', x('unTel.plusTard', v), 'btn-link') + '</div>', 'bilan-passer'));
    // Le QR code d'une invitation porte q=1 (invitation_vue, clé qr).
    if (lien) dessinerQr(document.getElementById('bilan-qr'), lien + (o === 'inviter' ? '&q=1' : ''));
    var message = remplir(tr('unTel.message', ''), { lien: lien });
    ACTIONS = {
      passer: function () { ouvrirAutreIci(entree, etat); },
      partager: function () { navigator.share({ title: remplir(tr('invitation.messageTitre', ''), {}), text: message }).catch(function () {}); },
      copier: function (b) { copier(lien, b); },
      plusTard: function () { attente(entree, etat); },
    };
  }

  // Le bandeau de celui qui répond, sur un seul téléphone : son personnage
  // et son prénom à sa couleur, comme le bandeau du tour des tests à deux
  // (bandeauTour de quiz-engine-core.js, styles .qc-tour de styles.css).
  // `rang` 0 pour le créateur, 1 pour l'autre ; deux personnages pareils,
  // le second prend la teinte foncée. `arrive` : la main vient de changer.
  function bandeau(cle, nom, genre, rang, autreGenre, o) {
    o = o || {};
    var p = perso(genre, rang);
    var fonce = rang === 1 && perso(autreGenre, 0) === p;
    var dessin = mascotte(p, 'salut', o.petit ? 32 : 44);
    var phrase = x(cle, { nom: '\u0001' }).split('\u0001').join('<strong class="qc-tour-nom">' + esc(nom) + '</strong>');
    return '<div class="qc-tour qc-tour--' + p + (fonce ? ' qc-tour--fonce' : '') + (o.arrive ? ' qc-tour--arrive' : '') + (o.petit ? ' bilan-tour--petit' : '') + '" role="status">' +
      (dessin ? '<span class="qc-tour-perso" aria-hidden="true">' + dessin + '</span>'
        : '<span class="qc-tour-pion" aria-hidden="true">' + esc(String(nom || '?').charAt(0).toUpperCase()) + '</span>') +
      '<span class="qc-tour-corps"><span class="qc-tour-phrase">' + phrase + '</span>' +
      (o.note ? '<span class="qc-tour-note">' + o.note + '</span>' : '') + '</span></div>';
  }
  // Chacun ses cent questions : à qui sont les réponses de l'écran.
  function bandeauQui(session) {
    if (!session || session.mode !== 'duo' || !unTelDe(session.entree)) return '';
    return bandeau('unTel.qui', session.moi.prenom, session.moi.genre, session.role === 'a' ? 0 : 1, session.autre.genre, { petit: true });
  }

  // Sur un seul téléphone, « qui fait quoi » se répond avec les deux
  // prénoms, dans le même ordre pour les deux (le créateur d'abord) :
  // « Surtout Léa », « Un peu plus Léa », « Autant l'un que l'autre »,
  // « Un peu plus Tom », « Surtout Tom » (Thomas : « ça propose que l'autre
  // et pas les deux prénoms »). La valeur enregistrée reste dans le repère
  // de celui qui répond (0 = surtout moi, Q.qui), comme à deux téléphones.
  function optionsQuiDeux(role, moi, autre) {
    var N = Q.quiNeutre || [];
    var a = role === 'a' ? moi : autre, b = role === 'a' ? autre : moi;
    return [C.remplir(N[0], { nom: a }), C.remplir(N[1], { nom: a }), N[2], C.remplir(N[1], { nom: b }), C.remplir(N[0], { nom: b })]
      .map(function (t, i) { return { texte: t, v: role === 'a' ? i : 4 - i }; });
  }

  // ── La même question, chacun son tour (la paire) ────────────────────────
  // Les deux évaluations avancent ensemble sur ce téléphone : chaque question
  // est posée à l'un puis à l'autre, et celui qui vient de répondre ouvre la
  // suivante, si bien que le téléphone change de main une fois par réponse
  // (etapesPaire). Le bandeau du tour dit qui répond ; quand la main change,
  // il arrive en sautant et les réponses restent sourdes 450 ms (le doigt de
  // l'un ne répond pas pour l'autre). « Précédente » revient sur la réponse
  // précédente de celui qui répond, jamais sur celle de l'autre. La
  // situation est demandée une fois pour les deux, à l'entrée du domaine qui
  // en a besoin ; les intros des domaines aussi. Chaque évaluation a sa
  // session (S pour celle qui répond), ses envois et ses réponses, comme sur
  // deux téléphones. À la fin, leurs deux adresses, puis « rapport prêt ».
  var GARDE_TOUR = 450;

  function nouvelleSession(entree, etat) {
    return {
      entree: entree,
      id: entree.id, jeton: entree.jeton, role: etat.role,
      mode: 'duo',
      situation: etat.situation,
      moi: etat.moi, autre: etat.autre,
      paye: !!etat.paye,
      reponses: JSON.parse(JSON.stringify(etat.moi.reponses || {})),
      percu: null,
      nn: (etat.moi.nn || []).slice(),
      introsVues: {},
      sitFaites: {},
      revoir: false,
      phase: 'moi',
      envoi: { enCours: false, sale: false, fini: false, attente: [] },
    };
  }

  function ouvrirPaire(id) {
    var ea = entreeRole(id, 'a'), eb = entreeRole(id, 'b');
    if (!ea || !eb) return ouvrir(ea || eb || entreeDe(id));
    S = null;
    chargement();
    Promise.all([appel('etat', { id: id, jeton: ea.jeton }), appel('etat', { id: id, jeton: eb.jeton })]).then(function (rs) {
      var ra = rs[0], rb = rs[1];
      if (ra.statut === 404 || rb.statut === 404) {
        // L'une des deux évaluations n'est plus là (supprimée, lien changé) :
        // on garde celle qui répond encore.
        if (ra.statut === 404) oublier(id, 'a');
        if (rb.statut === 404) oublier(id, 'b');
        var reste = entreeDe(id);
        if (reste) { majEntree(id, reste.role, { unTel: 'suite' }); return ouvrir(entreeRole(id, reste.role)); }
        return messageErreur('introuvable', accueil);
      }
      if (ra.statut !== 200 || rb.statut !== 200) return messageErreur((ra.statut !== 200 ? ra : rb).json.erreur, function () { ouvrirPaire(id); });
      var ka = ra.json, kb = rb.json;
      if (ka.verrouille) return ouvrirResultat(ea);
      // Une entrée dont le jeton n'ouvre plus qu'une invitation : chacun ses
      // cent questions, l'autre acceptera.
      if (kb.invite || ka.invite) { majEntree(id, 'a', { unTel: 'suite' }); return ouvrir(ea); }
      MODE = 'duo';
      FORMULE = null;
      P = {
        id: id,
        a: nouvelleSession(ea, ka),
        b: nouvelleSession(eb, kb),
        situation: ka.situation,
        sit: null,
        sitFaites: {},
        introsVues: {},
        tour: null,
        garde: 0,
      };
      // Le second qui finit ne déclenche pas l'e-mail « rapport prêt » : ils
      // sont devant (serveur, repondre).
      P.a.ensemble = P.b.ensemble = true;
      etapePaire();
    }).catch(function () { messageErreur('reseau', function () { ouvrirPaire(id); }); });
  }

  // Le rang de chaque question dans l'ordre de passage (C.ORDRE, puis
  // l'ordre du questionnaire).
  var RANG_QUESTION = null;
  function rangQuestion(id) {
    if (!RANG_QUESTION) {
      RANG_QUESTION = {};
      var n = 0;
      C.ORDRE.forEach(function (d) {
        var dom = C.DOMAINES.filter(function (x) { return x.id === d; })[0];
        (dom ? dom.questions : []).forEach(function (q) { RANG_QUESTION[q.id] = n++; });
      });
    }
    return RANG_QUESTION[id];
  }
  function listePaire(session) {
    return C.questionsPour(C.avecDefauts(P.situation), session.reponses, C.ORDRE);
  }
  // Les étapes, dans l'ordre : chaque question d'abord pour celui qui tient
  // le téléphone (il vient de répondre), puis pour l'autre. Une question que
  // la situation ou une réponse n'ouvre que pour l'un n'est posée qu'à lui.
  function etapesPaire() {
    var dans = { a: {}, b: {} };
    var ids = [];
    ['a', 'b'].forEach(function (r) {
      listePaire(P[r]).forEach(function (q) {
        dans[r][q.id] = q;
        if (ids.indexOf(q.id) < 0) ids.push(q.id);
      });
    });
    ids.sort(function (u, w) { return rangQuestion(u) - rangQuestion(w); });
    var etapes = [], main = 'a';
    ids.forEach(function (id) {
      (main === 'a' ? ['a', 'b'] : ['b', 'a']).forEach(function (r) {
        if (!dans[r][id]) return;
        etapes.push({ id: id, domaine: dans[r][id].domaine, role: r });
        main = r;
      });
    });
    return etapes;
  }
  function repondue(e) { return Number.isInteger(P[e.role].reponses[e.id]); }

  function etapePaire() {
    if (!P) return;
    // L'étape affichée (questionPaire) : un passage automatique en retard ne
    // part que si elle l'est encore.
    P.affiche = -1;
    var etapes = P.etapes = etapesPaire();
    var i = 0;
    while (i < etapes.length && repondue(etapes[i])) i++;
    if (i >= etapes.length) return finPaire();
    var e = etapes[i];
    var debut = i === 0 || etapes[i - 1].domaine !== e.domaine;
    if (debut && !P.introsVues[e.domaine]) return introPaire(e.domaine);
    var cles = clesPaire(e.domaine);
    if (cles.length) return situationPaire(cles, 0);
    questionPaire(i);
  }

  function connuePaire(cle) {
    return C.SITUATION.some(function (it) { return it.id === cle && it.valeurs.indexOf(P.situation && P.situation[cle]) >= 0; });
  }
  // Les clés à poser en entrant dans un domaine, une fois pour les deux :
  // aucune si l'un des deux y a déjà répondu, ni celles déjà données.
  function clesPaire(dom) {
    var deja = P.etapes.some(function (e) { return e.domaine === dom && repondue(e); });
    if (deja) return [];
    return C.clesAvant(dom, P.situation).filter(function (k) { return !P.sitFaites[k] && !connuePaire(k); });
  }

  function introPaire(dom) {
    var ordre = C.ORDRE;
    var n = ordre.indexOf(dom) + 1;
    var nb = listePaire(P.a).filter(function (q) { return q.domaine === dom; }).length;
    var min = Math.max(1, Math.round(nb * 2 * SECONDES_PAR_QUESTION / 60));
    var D = Q.domaines[dom] || {};
    var points = ordre.map(function (d, k) {
      var cls = k < n - 1 ? ' fait' : k === n - 1 ? ' actuel' : '';
      return '<span class="bilan-point' + cls + '" title="' + esc(titreDomaine(d)) + '"></span>';
    }).join('');
    afficher(carte(
      '<p class="bilan-etape">' + x('domaine.partie', { n: n, total: ordre.length }) + '</p>' +
      '<div class="bilan-points" aria-hidden="true">' + points + '</div>' +
      '<h2 class="bilan-titre">' + esc(ins(D.titre || dom)) + '</h2>' +
      // L'intro s'adresse aux deux : « {autre} » devient « votre partenaire ».
      '<p class="bilan-texte">' + esc(ins(sansSan(C.remplir(D.intro || '', { autre: tr('creation.autreDefaut', '') })))) + '</p>' +
      '<p class="bilan-pastille-info">' + x('domaine.nb', { n: nb, min: min }) + '</p>' +
      '<div class="bilan-actions">' + bouton('go', x('domaine.go')) + bouton('pause', x('domaine.pause'), 'btn-outline') + '</div>',
      'bilan-domaine-intro'));
    ACTIONS = {
      go: function () { P.introsVues[dom] = true; etapePaire(); },
      pause: function () { pausePaire(function () { introPaire(dom); }); },
    };
  }

  function situationPaire(cles, k) {
    var cle = cles[k];
    var dom = C.DOMAINE_DE_CLE[cle] || C.ORDRE[0];
    var item = C.SITUATION.filter(function (it) { return it.id === cle; })[0];
    var t = Q.situation[cle];
    if (!P.sit) P.sit = {};
    var v = P.sit[cle] !== undefined ? P.sit[cle] : (connuePaire(cle) ? P.situation[cle] : undefined);
    var rond = '<span class="bilan-option-rond" aria-hidden="true"></span>';
    var options = item.valeurs.map(function (val, j) {
      var choisie = v === val;
      return '<button type="button" class="bilan-option' + (choisie ? ' choisie' : '') + '" role="radio" aria-checked="' + choisie + '" data-action="choisir" data-v="' + esc(val) + '">' +
        rond + '<span>' + esc(ins(t.o[j])) + '</span></button>';
    }).join('');
    afficher(carte(
      '<div class="bilan-q-tete"><span class="bilan-q-domaine">' + esc(ins(titreDomaine(dom))) + '</span>' +
      '<span>' + x('situation.titre') + '</span></div>' +
      '<h2 class="bilan-q-texte">' + esc(ins(t.q)) + '</h2>' +
      '<p class="bilan-note bilan-q-aide">' + x('situation.aide') + '</p>' +
      '<div class="bilan-options" role="radiogroup" data-cle="' + esc(cle) + '">' + options + '</div>' +
      '<div class="bilan-q-pied">' +
      (k > 0 ? bouton('precedente', '← ' + x('question.precedente'), 'btn-outline btn-sm') : '<span></span>') +
      '<span></span>' +
      (v ? bouton('suivanteQ', x('question.suivante') + ' →', 'btn-cta btn-gradient btn-sm') : '<span></span>') +
      '</div>' +
      '<div class="bilan-q-bas">' + bouton('pause', x('question.pause'), 'btn-link') + '</div>',
      'bilan-question bilan-question--situation'), true);
    garderEnVue();
    if (!C.SITUATION.some(function (it) { return connuePaire(it.id); })) compterVue('situation_vue', { mode: 'duo', id: P.id });
    var paire = P;
    function apres() {
      if (P !== paire) return;
      if (P.sit[cle] === undefined) P.sit[cle] = v;
      if (k + 1 < cles.length) situationPaire(cles, k + 1); else enregistrerSituationPaire(cles);
    }
    ACTIONS = {
      choisir: function (b) {
        P.sit[cle] = b.getAttribute('data-v');
        racine.querySelectorAll('.bilan-option').forEach(function (o) {
          var oui = o === b;
          o.classList.toggle('choisie', oui);
          o.setAttribute('aria-checked', String(oui));
        });
        setTimeout(function () {
          if (P === paire && racine.querySelector('.bilan-question--situation .bilan-options[data-cle="' + cle + '"]') && P.sit[cle] === b.getAttribute('data-v')) apres();
        }, 220);
      },
      suivanteQ: function () { if (P.sit[cle] || v) apres(); },
      precedente: function () { situationPaire(cles, k - 1); },
      pause: function () { pausePaire(function () { situationPaire(cles, k); }); },
    };
  }
  function enregistrerSituationPaire(cles) {
    var paire = P;
    var change = {};
    cles.forEach(function (k) {
      if (paire.sit && paire.sit[k] !== undefined && paire.sit[k] !== (paire.situation || {})[k]) change[k] = paire.sit[k];
    });
    function reprendre() {
      if (P !== paire) return;
      cles.forEach(function (k) { paire.sitFaites[k] = true; });
      paire.sit = null;
      etapePaire();
    }
    if (!Object.keys(change).length) return reprendre();
    chargement();
    appel('situation', { id: paire.id, jeton: paire.a.jeton, situation: change }).then(function (r) {
      // L'un des deux a déjà fini : la situation est figée, on relit tout.
      if (r.statut === 409) return ouvrirPaire(paire.id);
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { enregistrerSituationPaire(cles); });
      paire.situation = paire.a.situation = paire.b.situation = r.json.etat.situation;
      reprendre();
    }).catch(function () { messageErreur('reseau', function () { enregistrerSituationPaire(cles); }); });
  }

  function questionPaire(i) {
    var e = P.etapes[i];
    var s = P[e.role], o = P[roleAutre(e.role)];
    S = s;
    var id = e.id, r = C.INDEX[id];
    var v = s.reponses[id];
    var items = r.q.type === 'qui' ? optionsQuiDeux(e.role, s.moi.prenom, o.moi.prenom)
      : libellesOptions(id, s.moi.genre, o.moi.prenom).map(function (t, k) { return { texte: t, v: k }; });
    var liste = listePaire(s);
    var n = 0;
    while (n < liste.length && liste[n].id !== id) n++;
    var total = liste.length;
    var pct = Math.round(n / total * 100);
    // La main change : le bandeau arrive en sautant, et les réponses restent
    // sourdes un instant.
    var change = P.tour !== e.role;
    P.tour = e.role;
    P.affiche = i;
    if (change) P.garde = Date.now() + GARDE_TOUR;
    var rond = '<span class="bilan-option-rond" aria-hidden="true"></span>';
    var options = items.map(function (it) {
      var choisie = v === it.v;
      return '<button type="button" class="bilan-option' + (choisie ? ' choisie' : '') + '" role="radio" aria-checked="' + choisie + '" data-action="choisir" data-v="' + it.v + '">' +
        rond + '<span>' + esc(ins(it.texte)) + '</span></button>';
    }).join('');
    var nn = '';
    if (r.q.decisif) {
      nn = '<label class="bilan-nn' + (Number.isInteger(v) ? '' : ' inactif') + '"><input type="checkbox" data-change="nn"' +
        (s.nn.indexOf(id) >= 0 ? ' checked' : '') + (Number.isInteger(v) ? '' : ' disabled') + '> <span>' + x('question.nn') + '</span></label>' +
        '<p class="bilan-note">' + x('question.nnAide') + '</p>';
    }
    // La réponse précédente de celui qui répond (jamais celle de l'autre).
    var avant = -1;
    for (var j = i - 1; j >= 0; j--) if (P.etapes[j].role === e.role) { avant = j; break; }
    var avecSuivante = r.q.decisif || Number.isInteger(v);
    afficher(carte(
      bandeau('unTel.tour', s.moi.prenom, s.moi.genre, e.role === 'a' ? 0 : 1, o.moi.genre, { arrive: change, note: i < 2 ? x('unTel.tourNote') : '' }) +
      '<div class="bilan-q-tete"><span class="bilan-q-domaine">' + esc(ins(titreDomaine(e.domaine))) + '</span>' +
      '<span>' + x('question.progression', { n: n + 1, total: total }) + '</span></div>' +
      '<div class="bilan-barre" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      '<h2 class="bilan-q-texte">' + esc(ins(enonce(id, s.moi.genre, o.moi.prenom))) + '</h2>' +
      '<div class="bilan-options" role="radiogroup">' + options + '</div>' + nn +
      '<div class="bilan-q-pied">' +
      (avant >= 0 ? bouton('precedente', '← ' + x('question.precedente'), 'btn-outline btn-sm') : '<span></span>') +
      '<span class="bilan-envoi" id="bilan-envoi" aria-live="polite"></span>' +
      (avecSuivante ? bouton('suivanteQ', x('question.suivante') + ' →', 'btn-cta btn-gradient btn-sm', Number.isInteger(v) ? '' : ' disabled') : '<span></span>') +
      '</div>' +
      '<div class="bilan-q-bas">' + bouton('pause', x('question.pause'), 'btn-link') + '</div>',
      'bilan-question bilan-question--paire'), true);
    garderEnVue();
    etatEnvoi();
    var paire = P;
    ACTIONS = {
      choisir: function (b) {
        if (Date.now() < paire.garde) return;
        var val = +b.getAttribute('data-v');
        s.reponses[id] = val;
        sauverS(s, false);
        if (r.q.decisif) { questionPaire(i); return; }
        racine.querySelectorAll('.bilan-option').forEach(function (btn) {
          var oui = btn === b;
          btn.classList.toggle('choisie', oui);
          btn.setAttribute('aria-checked', String(oui));
        });
        // Le passage à la suite, sauf si l'écran a changé entre-temps
        // (« Précédente », pause) ou si la réponse a changé.
        setTimeout(function () {
          if (P === paire && paire.affiche === i && P.etapes[i] === e && s.reponses[id] === val && racine.querySelector('.bilan-question--paire')) etapePaire();
        }, 220);
      },
      nn: function (c) {
        var k = s.nn.indexOf(id);
        if (c.checked && k < 0) s.nn.push(id);
        if (!c.checked && k >= 0) s.nn.splice(k, 1);
        sauverS(s, false);
      },
      suivanteQ: function () { if (Number.isInteger(s.reponses[id])) etapePaire(); },
      precedente: function () { if (avant >= 0) questionPaire(avant); },
      pause: function () { pausePaire(function () { questionPaire(i); }); },
    };
  }

  function pausePaire(reprise) {
    var paire = P;
    sauverS(paire.a, false);
    sauverS(paire.b, false);
    S = null;
    var ligne = function (s) {
      var p = C.progression(paire.situation, s.reponses);
      return x('unTel.progression', { nom: s.moi.prenom, n: nombre(p.repondu), total: nombre(p.total) });
    };
    afficher(carte(
      duo('dort', 'repos', 76, paire.a.moi.genre, paire.b.moi.genre) +
      '<h2 class="bilan-titre">' + x('pause.titre') + '</h2>' +
      '<p class="bilan-texte bilan-centre">' + ligne(paire.a) + '<br>' + ligne(paire.b) + '</p>' +
      '<p class="bilan-texte">' + x('unTel.pauseTexte') + '</p>' +
      '<div class="bilan-actions">' + bouton('reprendre', x('unTel.reprendre')) + '</div>' +
      '<div class="bilan-q-bas">' + bouton('separer', x('unTel.separer'), 'btn-link') + '</div>', 'bilan-pause'));
    ACTIONS = {
      reprendre: function () { P = paire; if (reprise) reprise(); else etapePaire(); },
      separer: function () { P = paire; separerPaire(); },
    };
  }

  // Continuer chacun sur son téléphone : celui qui garde ce téléphone
  // continue ici, l'autre reprend sur le sien avec son lien personnel (le
  // code à scanner). Les deux évaluations passent à « chacun ses cent
  // questions » ; celle de l'autre reste sur ce téléphone, pour lui passer
  // le téléphone ou lui renvoyer le lien à la fin (passerTelephone).
  function separerPaire(garde) {
    var paire = P;
    if (!garde) {
      afficher(carte(
        duo('salut', 'salut', 76, paire.a.moi.genre, paire.b.moi.genre) +
        '<h2 class="bilan-titre">' + x('unTel.separerTitre') + '</h2>' +
        '<p class="bilan-texte bilan-centre">' + x('unTel.separerTexte') + '</p>' +
        '<div class="bilan-actions">' + bouton('gardeA', x('unTel.garde', { nom: paire.a.moi.prenom }), 'btn-outline') +
        bouton('gardeB', x('unTel.garde', { nom: paire.b.moi.prenom }), 'btn-outline') + '</div>' +
        '<div class="bilan-q-bas">' + bouton('reprendre', x('unTel.reprendre'), 'btn-link') + '</div>', 'bilan-separer'));
      ACTIONS = {
        gardeA: function () { separerPaire('a'); },
        gardeB: function () { separerPaire('b'); },
        reprendre: function () { P = paire; etapePaire(); },
      };
      return;
    }
    var reste = paire[garde], part = paire[roleAutre(garde)];
    var v = { moi: reste.moi.prenom, autre: part.moi.prenom };
    var lien = lienPersonnel(part.id, part.jeton);
    afficher(carte(
      '<h2 class="bilan-titre">' + x('unTel.lienAutreTitre', v) + '</h2>' +
      '<p class="bilan-texte bilan-centre">' + x('unTel.lienAutreTexte', v) + '</p>' +
      '<div class="bilan-qr bilan-qr--grand" id="bilan-qr" role="img" aria-label="' + x('unTel.lienQr', v) + '"></div>' +
      '<div class="bilan-actions">' + (navigator.share ? bouton('partager', x('invitation.envoyer'), 'btn-outline') : '') +
      bouton('copier', x('invitation.copier'), 'btn-outline') + '</div>' +
      '<hr class="bilan-sep">' +
      '<div class="bilan-actions">' + bouton('continuer', x('unTel.continuerIci', v), 'btn-cta btn-gradient btn-lg') + '</div>' +
      '<div class="bilan-q-bas">' + bouton('retour', '← ' + x('creation.retour'), 'btn-link') + '</div>', 'bilan-separer'));
    dessinerQr(document.getElementById('bilan-qr'), lien);
    var message = remplir(tr('unTel.message', ''), { lien: lien });
    ACTIONS = {
      partager: function () { navigator.share({ title: remplir(tr('invitation.messageTitre', ''), {}), text: message }).catch(function () {}); },
      copier: function (b) { copier(lien, b); },
      continuer: function () {
        majEntree(paire.id, 'a', { unTel: 'suite' });
        majEntree(paire.id, 'b', { unTel: 'suite' });
        compterVue('un_telephone', { mode: 'duo', id: paire.id, cle: 'suite' });
        P = null;
        ouvrir(entreeRole(paire.id, garde));
      },
      retour: function () { P = paire; separerPaire(); },
    };
  }

  // Toutes les réponses sont là : leurs adresses (celle de l'autre est
  // facultative, le rapport part alors à une seule), puis « fini » pour les
  // deux, et l'écran « rapport prêt ».
  function finPaire() {
    var paire = P;
    S = null;
    if (!C.situationValide(paire.situation)) {
      var manque = C.SITUATION.map(function (it) { return it.id; }).filter(function (k) { return !connuePaire(k); });
      paire.sitFaites = {};
      return situationPaire(manque, 0);
    }
    if (!paire.a.moi.email || !paire.b.moi.email) return emailPaire();
    paire.essaisFin = (paire.essaisFin || 0) + 1;
    if (paire.essaisFin > 3) return messageErreur('serveur', function () { ouvrirPaire(paire.id); });
    afficher(carte('<p class="bilan-centre">' + x('chargement') + '</p>', 'bilan-chargement'), true);
    var suite = function (s, r, apres) {
      if (r.statut === 409 || (r.json.etat && r.json.etat.verrouille)) { P = null; return ouvrirResultat(paire.a.entree); }
      if (r.json.fini) return apres();
      if (P !== paire) return;
      if (r.json.emailManque) { s.moi.email = null; return emailPaire(); }
      etapePaire();
    };
    sauverS(paire.a, true, function (ra) {
      suite(paire.a, ra, function () {
        sauverS(paire.b, true, function (rb) {
          suite(paire.b, rb, function () { P = null; ouvrirResultat(paire.a.entree); });
        });
      });
    });
  }

  function emailPaire() {
    var paire = P;
    var a = paire.a, b = paire.b;
    var v = { moi: a.moi.prenom, autre: b.moi.prenom };
    var champ = function (id, label, valeur, requis) {
      return '<div class="bilan-champ bilan-champ--email"><label for="' + id + '">' + label + '</label>' +
        '<input id="' + id + '" class="bilan-input" type="email" maxlength="254" autocomplete="' + (requis ? 'email' : 'off') + '" inputmode="email" spellcheck="false"' + (requis ? ' required' : '') + ' value="' + esc(valeur || '') + '">' +
        '<p class="bilan-suggestion" id="' + id + '-sugg" hidden><button type="button" class="bilan-suggestion-btn"></button></p></div>';
    };
    var ea = a.moi.email || '';
    var eb = b.moi.email && (!ea || b.moi.email.toLowerCase() !== ea.toLowerCase()) ? b.moi.email : '';
    afficher(carte(
      duo('joie', 'joie', 76, a.moi.genre, b.moi.genre) +
      '<h2 class="bilan-titre">' + x('fin.paireTitre') + '</h2>' +
      '<p class="bilan-texte bilan-centre">' + x('fin.paireTexte') + '</p>' +
      champ('bilan-email', x('fin.paireEmail', { nom: a.moi.prenom }), ea, true) +
      champ('bilan-email-b', x('fin.paireEmailFacultatif', { nom: b.moi.prenom }), eb, false) +
      '<p class="bilan-note">' + x('fin.paireAide') + ' ' + x('fin.paireAideAutre', v) + '</p>' +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions">' + bouton('valider', x('fin.bouton')) + '</div>' +
      '<div class="bilan-q-bas">' + bouton('precedente', '← ' + x('fin.revenir'), 'btn-link') + '</div>', 'bilan-fin-email'));
    compterVue('email_vue', { mode: 'duo', id: paire.id, cle: 'a' });
    surveillerEmail('bilan-email');
    surveillerEmail('bilan-email-b');
    var champA = document.getElementById('bilan-email'), champB = document.getElementById('bilan-email-b');
    function erreur(cle, c) {
      var p = document.getElementById('bilan-erreur');
      p.textContent = ins(remplir(tr(cle, ''), {}));
      p.hidden = false;
      (c || champA).focus();
    }
    [champA, champB].forEach(function (c) {
      c.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); ACTIONS.valider(racine.querySelector('[data-action="valider"]')); }
      });
    });
    ACTIONS = {
      valider: function (btn) {
        var va = (champA.value || '').trim(), vb = (champB.value || '').trim();
        if (!va) return erreur('creation.emailManque');
        if (!emailValide(va)) return erreur('creation.emailFaux');
        if (vb && !emailValide(vb)) return erreur('creation.emailFaux', champB);
        // Sans adresse pour l'autre, le rapport part à la même : sans le
        // rappel, qui partirait deux fois à la même boîte.
        var meme = !vb || vb.toLowerCase() === va.toLowerCase();
        btn.disabled = true;
        appel('email', { id: paire.id, jeton: a.jeton, email: va, rappel: true, reprise: false }).then(function (r1) {
          if (r1.statut !== 200) { btn.disabled = false; return erreur(r1.json.erreur === 'email' ? 'creation.emailFaux' : 'erreurs.serveur'); }
          a.moi.email = r1.json.email || va;
          a.moi.rappel = true;
          return appel('email', { id: paire.id, jeton: b.jeton, email: meme ? va : vb, rappel: !meme, reprise: false }).then(function (r2) {
            btn.disabled = false;
            if (r2.statut !== 200) return erreur(r2.json.erreur === 'email' ? 'creation.emailFaux' : 'erreurs.serveur', champB);
            b.moi.email = r2.json.email || (meme ? va : vb);
            b.moi.rappel = !meme;
            if (P === paire) finPaire();
          });
        }).catch(function () { btn.disabled = false; erreur('erreurs.reseau'); });
      },
      precedente: function () { P = paire; questionPaire(paire.etapes.length - 1); },
    };
  }

  // ── Les réponses ────────────────────────────────────────────────────────

  function commencerSession(entree, etat, revoir) {
    MODE = etat.mode === 'solo' ? 'solo' : 'duo';
    S = {
      entree: entree,
      id: entree.id, jeton: entree.jeton, role: etat.role,
      mode: MODE,
      situation: etat.situation,
      moi: etat.moi, autre: etat.autre,
      paye: !!etat.paye,
      reponses: JSON.parse(JSON.stringify(etat.moi.reponses || {})),
      // En solo, ce que la personne prête à l'autre, question par question
      // (C.INCONNU pour « je ne sais pas ») ; null à deux.
      percu: MODE === 'solo' ? JSON.parse(JSON.stringify(etat.moi.percu || {})) : null,
      nn: (etat.moi.nn || []).slice(),
      introsVues: {},
      // Les clés de situation déjà posées ou confirmées dans cette visite.
      sitFaites: {},
      revoir: !!revoir,
      // La phase de la question affichée : 'moi' (ma réponse) ou, en solo,
      // 'autre' (ce que l'autre répondrait).
      phase: 'moi',
      envoi: { enCours: false, sale: false, fini: false, attente: [] },
    };
    S.liste = listeQuestions();
    S.index = revoir ? 0 : premierSansReponse();
    if (S.index > 0 && S.index < S.liste.length) S.introsVues[S.liste[S.index].domaine] = !!revoir;
    // Ensemble sur ce téléphone, la façon pas encore choisie (une page
    // rechargée sur reglerTelephone) : on y revient, tant que personne n'a
    // répondu.
    if (!revoir && S.mode === 'duo' && etat.role === 'a' && !etat.autre.rejoint && S.index === 0 && entree.reglage && !unTelDe(entree)) {
      S = null;
      return reglerTelephone(entree, etat);
    }
    // À deux, le créateur qui n'a encore rien répondu et dont l'invitation
    // n'est pas acceptée commence par l'invitation.
    if (!revoir && S.mode === 'duo' && etat.role === 'a' && !etat.autre.rejoint && S.index === 0 && entree.invitation && !entree.invitationVue) {
      majEntree(entree.id, entree.role, { invitationVue: true });
      entree.invitationVue = true;
      return invitation(entree, etat);
    }
    suivante();
  }

  // Les questions de la personne, dans l'ordre de passage (C.ORDRE) ; une clé
  // de situation pas encore donnée compte avec sa valeur par défaut, et le
  // total vaut cent dès le départ.
  function listeQuestions() {
    return C.questionsPour(C.avecDefauts(S.situation), S.reponses, C.ORDRE);
  }

  // ── La situation ────────────────────────────────────────────────────────
  // Depuis le 25 octobre 2026, chaque clé est posée juste avant le premier
  // domaine qui en a besoin (C.clesAvant), et plus en bloc avant les cent
  // questions (78 personnes sur 205 s'arrêtaient dans ces sept écrans).
  // Déjà donnée (par l'autre, ou par soi-même sur un autre appareil), elle
  // s'affiche choisie, à confirmer ou à changer. Elle n'entre pas dans le
  // compte des cent questions.

  function connue(cle) {
    return C.SITUATION.some(function (it) { return it.id === cle && it.valeurs.indexOf(S.situation && S.situation[cle]) >= 0; });
  }

  // Les clés à poser en entrant dans un domaine : aucune en relecture, ni si
  // la personne y a déjà répondu. Une clé déjà donnée ne se montre (choisie,
  // à confirmer) que si l'autre a pu la donner : à deux, tant qu'il n'a pas
  // fini (ensuite la situation ne bouge plus), et pas dans une situation
  // donnée en entier au départ, avant le 25 octobre 2026 (elle porte encore
  // la durée), que l'autre relisait avant ses questions.
  function clesAPoser(dom) {
    if (S.revoir) return [];
    var deja = S.liste.some(function (q) { return q.domaine === dom && Number.isInteger(S.reponses[q.id]); });
    if (deja) return [];
    var cles = C.clesAvant(dom, S.situation).filter(function (k) { return !S.sitFaites[k]; });
    var figee = S.mode === 'solo' || (S.autre && S.autre.fini) || (S.situation && S.situation.duree);
    if (figee) cles = cles.filter(function (k) { return !connue(k); });
    return cles;
  }

  // À deux, ce que l'autre a donné de la situation entre-temps, et s'il a
  // fini : repris de chaque réponse enregistrée (`repondre` rend l'état), et
  // relu à l'intro d'un domaine qui pose une clé (relireSituation), pour
  // montrer choisie une réponse que l'autre vient de donner.
  function majDepuisEtat(session, etat) {
    if (etat.situation) session.situation = etat.situation;
    if (etat.autre) session.autre = etat.autre;
  }
  // Une lecture qui échoue ou tarde (plus de 4 s) ne bloque rien : on garde
  // ce qu'on sait, et le serveur fusionne les clés.
  function relireSituation(session) {
    var lecture = appel('etat', { id: session.id, jeton: session.jeton }).then(function (r) {
      if (r.statut === 200 && r.json && r.json.moi) majDepuisEtat(session, r.json);
    }).catch(function () {});
    var delai = new Promise(function (fin) { setTimeout(fin, 4000); });
    return { quand: Date.now(), promesse: Promise.race([lecture, delai]) };
  }

  function questionSituation(dom, cles, i) {
    var cle = cles[i];
    var item = C.SITUATION.filter(function (it) { return it.id === cle; })[0];
    var t = Q.situation[cle];
    if (!S.sit) S.sit = {};
    var dejaDonnee = connue(cle);
    var v = S.sit[cle] !== undefined ? S.sit[cle] : (dejaDonnee ? S.situation[cle] : undefined);
    var rond = '<span class="bilan-option-rond" aria-hidden="true"></span>';
    var options = item.valeurs.map(function (val, k) {
      var choisie = v === val;
      return '<button type="button" class="bilan-option' + (choisie ? ' choisie' : '') + '" role="radio" aria-checked="' + choisie + '" data-action="choisir" data-v="' + esc(val) + '">' +
        rond + '<span>' + esc(ins(t.o[k])) + '</span></button>';
    }).join('');
    afficher(carte(
      '<div class="bilan-q-tete"><span class="bilan-q-domaine">' + esc(ins(titreDomaine(dom))) + '</span>' +
      '<span>' + x('situation.titre') + '</span></div>' +
      '<h2 class="bilan-q-texte">' + esc(ins(t.q)) + '</h2>' +
      '<p class="bilan-note bilan-q-aide">' + x(dejaDonnee ? 'situation.deja' : 'situation.aide', { autre: S.autre.prenom }) + '</p>' +
      '<div class="bilan-options" role="radiogroup" data-cle="' + esc(cle) + '">' + options + '</div>' +
      '<div class="bilan-q-pied">' +
      (i > 0 ? bouton('precedente', '← ' + x('question.precedente'), 'btn-outline btn-sm') : '<span></span>') +
      '<span></span>' +
      (v ? bouton('suivanteQ', x('question.suivante') + ' →', 'btn-cta btn-gradient btn-sm') : '<span></span>') +
      '</div>' +
      '<div class="bilan-q-bas">' + bouton('pause', x('question.pause'), 'btn-link') + '</div>',
      'bilan-question bilan-question--situation'), true);
    garderEnVue();
    // Comptée au premier écran de situation de l'évaluation, quand aucune clé
    // n'est encore donnée : une fois par évaluation, comme « situation »,
    // que la base compte à la première clé reçue.
    var vierge = !C.SITUATION.some(function (it) { return connue(it.id); });
    if (vierge) compterVue('situation_vue', { mode: S.mode, id: S.id });
    var session = S;
    function apres() {
      if (S !== session) return;
      if (S.sit[cle] === undefined) S.sit[cle] = v;
      if (i + 1 < cles.length) questionSituation(dom, cles, i + 1); else enregistrerSituation(session, cles);
    }
    ACTIONS = {
      choisir: function (b) {
        S.sit[cle] = b.getAttribute('data-v');
        racine.querySelectorAll('.bilan-option').forEach(function (o) {
          var oui = o === b;
          o.classList.toggle('choisie', oui);
          o.setAttribute('aria-checked', String(oui));
        });
        setTimeout(function () {
          if (racine.querySelector('.bilan-question--situation .bilan-options[data-cle="' + cle + '"]') && S === session && S.sit[cle] === b.getAttribute('data-v')) apres();
        }, 220);
      },
      suivanteQ: function () { if (S.sit[cle] || v) apres(); },
      precedente: function () { questionSituation(dom, cles, i - 1); },
      pause: function () { pause(function () { questionSituation(dom, cles, i); }); },
    };
  }

  // N'envoie que les clés données ou changées ici (action `situation`, que
  // le serveur fusionne avec les autres), puis reprend les questions.
  function enregistrerSituation(session, cles) {
    var change = {};
    cles.forEach(function (k) {
      if (session.sit && session.sit[k] !== undefined && session.sit[k] !== (session.situation || {})[k]) change[k] = session.sit[k];
    });
    function reprendre() {
      cles.forEach(function (k) { session.sitFaites[k] = true; });
      session.sit = null;
      S = session;
      S.liste = listeQuestions();
      S.index = premierSansReponse();
      suivante();
    }
    if (!Object.keys(change).length) return reprendre();
    chargement();
    appel('situation', { id: session.id, jeton: session.jeton, situation: change }).then(function (r) {
      // L'un des deux a déjà fini : la situation est figée, l'état dit la suite.
      if (r.statut === 409) return ouvrir(session.entree);
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { enregistrerSituation(session, cles); });
      session.situation = r.json.etat.situation;
      reprendre();
    }).catch(function () { messageErreur('reseau', function () { enregistrerSituation(session, cles); }); });
  }

  // Seul(e), ce que l'autre répondrait n'est demandé que sur une partie des
  // questions (C.percuDemande : les sujets décisifs, et au moins trois
  // questions par domaine ; 25 octobre 2026, deux cents écrans, c'était trop
  // long). Une perception déjà donnée, dans une évaluation commencée avant ce
  // jour, reste à sa place et se modifie comme avant.
  function percuDemandee(id) {
    if (!S.percu) return false;
    return Number.isInteger(S.percu[id]) || C.percuDemande(S.situation, S.reponses).has(id);
  }

  // La première question à laquelle il manque une réponse ; en solo, une
  // question peut en avoir deux (la sienne, puis celle qu'on prête à
  // l'autre), et la phase s'arrête sur celle qui manque.
  function premierSansReponse() {
    for (var i = 0; i < S.liste.length; i++) {
      var id = S.liste[i].id;
      if (!Number.isInteger(S.reponses[id])) { S.phase = 'moi'; return i; }
      if (S.percu && !Number.isInteger(S.percu[id]) && percuDemandee(id)) { S.phase = 'autre'; return i; }
    }
    S.phase = 'moi';
    return S.liste.length;
  }

  // La question suivante, à sa première phase. Hors relecture, ce qui est
  // déjà répondu se saute : après un retour en arrière, ou dans une
  // évaluation commencée avant le nouvel ordre des domaines.
  function avancer() {
    S.index++;
    if (!S.revoir) {
      while (S.index < S.liste.length && Number.isInteger(S.reponses[S.liste[S.index].id]) &&
        (!S.percu || Number.isInteger(S.percu[S.liste[S.index].id]) || !percuDemandee(S.liste[S.index].id))) S.index++;
    }
    S.phase = 'moi';
    suivante();
  }

  function suivante() {
    if (S.index >= S.liste.length) return terminer();
    var item = S.liste[S.index];
    var debutDomaine = S.index === 0 || S.liste[S.index - 1].domaine !== item.domaine;
    if (debutDomaine && !S.introsVues[item.domaine]) return introDomaine(item.domaine);
    var cles = clesAPoser(item.domaine);
    if (cles.length) return questionSituation(item.domaine, cles, 0);
    afficherQuestion();
  }

  // À deux, l'autre en direct au début de chaque partie (10 novembre 2026) :
  // ce que disait la dernière réponse enregistrée (majDepuisEtat), sur son
  // téléphone comme sur le même.
  function ligneAutre() {
    var a = (S && S.autre) || {};
    if (S.mode !== 'duo' || !a.rejoint || !a.prenom) return '';
    return '<p class="bilan-autre-ligne">' + (a.fini ? x('domaine.autreFini', { autre: a.prenom })
      : x('domaine.autreProgression', { autre: a.prenom, n: nombre(a.repondu || 0), total: nombre(a.total || S.liste.length) })) + '</p>';
  }
  function introDomaine(dom) {
    var ordre = C.ORDRE;
    var n = ordre.indexOf(dom) + 1;
    var nb = S.liste.filter(function (q) { return q.domaine === dom; }).length;
    var min = Math.max(1, Math.round(nb * SECONDES_PAR_QUESTION / 60));
    var D = Q.domaines[dom] || {};
    var points = ordre.map(function (d, i) {
      var cls = i < n - 1 ? ' fait' : i === n - 1 ? ' actuel' : '';
      return '<span class="bilan-point' + cls + '" title="' + esc(titreDomaine(d)) + '"></span>';
    }).join('');
    afficher(carte(
      bandeauQui(S) +
      '<p class="bilan-etape">' + x('domaine.partie', { n: n, total: ordre.length }) + '</p>' +
      '<div class="bilan-points" aria-hidden="true">' + points + '</div>' +
      '<h2 class="bilan-titre">' + esc(ins(D.titre || dom)) + '</h2>' +
      '<p class="bilan-texte">' + esc(ins(C.remplir(D.intro || '', { autre: S.autre.prenom }))) + '</p>' +
      '<p class="bilan-pastille-info">' + x('domaine.nb', { n: nb, min: min }) + '</p>' +
      ligneAutre() +
      '<div class="bilan-actions">' + bouton('go', x('domaine.go')) + bouton('pause', x('domaine.pause'), 'btn-outline') + '</div>',
      'bilan-domaine-intro'));
    // À deux, l'état est relu pendant que l'intro est à l'écran quand le
    // domaine pose une clé de situation (quatre lectures au plus par
    // personne), et encore une fois en partant si l'intro est restée plus de
    // 30 secondes à l'écran.
    var session = S;
    var lecture = S.mode === 'duo' && clesAPoser(dom).length ? relireSituation(S) : null;
    ACTIONS = {
      go: function (b) {
        S.introsVues[dom] = true;
        if (!lecture) return suivante();
        if (b) b.disabled = true;
        if (Date.now() - lecture.quand > 30000) lecture = relireSituation(session);
        var attente = setTimeout(chargement, 200);
        lecture.promesse.then(function () {
          clearTimeout(attente);
          if (S === session) suivante();
        });
      },
      pause: function () { pause(); },
    };
  }

  function afficherQuestion() {
    var item = S.liste[S.index];
    var id = item.id;
    var r = C.INDEX[id];
    var solo = S.mode === 'solo';
    var percu = solo && S.phase === 'autre';
    var v = percu ? S.percu[id] : S.reponses[id];
    var parValeur = function (t, i) { return { texte: t, v: i }; };
    var items = percu ? libellesPercu(id).map(parValeur)
      : r.q.type === 'qui' && !solo && unTelDe(S.entree) ? optionsQuiDeux(S.role, S.moi.prenom, S.autre.prenom)
      : libellesOptions(id, S.moi.genre, S.autre.prenom).map(parValeur);
    var total = S.liste.length;
    var pct = Math.round((S.index + (percu ? 0.5 : 0)) / total * 100);
    var rond = '<span class="bilan-option-rond" aria-hidden="true"></span>';
    var options = items.map(function (it) {
      var choisie = v === it.v;
      return '<button type="button" class="bilan-option' + (choisie ? ' choisie' : '') + '" role="radio" aria-checked="' + choisie + '" data-action="choisir" data-v="' + it.v + '">' +
        rond + '<span>' + esc(ins(it.texte)) + '</span></button>';
    }).join('');
    if (percu) {
      // « Je ne sais pas » : une réponse à part entière, comptée dans les
      // zones d'ombre du rapport.
      options += '<button type="button" class="bilan-option bilan-option--inconnu' + (v === C.INCONNU ? ' choisie' : '') + '" role="radio" aria-checked="' + (v === C.INCONNU) + '" data-action="choisir" data-v="' + C.INCONNU + '">' +
        rond + '<span>' + x('question.inconnu') + '<small>' + x('question.inconnuAide') + '</small></span></button>';
    }
    var nn = '';
    if (r.q.decisif && !percu) {
      nn = '<label class="bilan-nn' + (Number.isInteger(v) ? '' : ' inactif') + '"><input type="checkbox" data-change="nn"' +
        (S.nn.indexOf(id) >= 0 ? ' checked' : '') + (Number.isInteger(v) ? '' : ' disabled') + '> <span>' + x('question.nn') + '</span></label>' +
        '<p class="bilan-note">' + x('question.nnAide') + '</p>';
    }
    var avecSuivante = r.q.decisif || S.revoir || Number.isInteger(v);
    // En solo, l'en-tête dit à qui est la réponse : la sienne, ou celle
    // qu'on prête à l'autre (avec un rappel de la sienne).
    var tete = '';
    if (percu) {
      var mienne = libellesOptions(id, S.moi.genre, S.autre.prenom)[S.reponses[id]] || '';
      tete = '<p class="bilan-phase bilan-phase--autre">' + x('question.percuTitre', { autre: S.autre.prenom }) + '</p>' +
        (mienne ? '<p class="bilan-ma-reponse">' + x('question.maReponse') + ' <strong>' + esc(ins(mienne)) + '</strong></p>' : '');
    } else if (solo) {
      tete = '<p class="bilan-phase">' + x('question.vous') + '</p>';
    }
    var texteQuestion = percu ? enonce(id, S.autre.genre, S.moi.prenom) : enonce(id, S.moi.genre, S.autre.prenom);
    afficher(carte(
      bandeauQui(S) +
      '<div class="bilan-q-tete"><span class="bilan-q-domaine">' + esc(ins(titreDomaine(item.domaine))) + '</span>' +
      '<span>' + x('question.progression', { n: S.index + 1, total: total }) + '</span></div>' +
      '<div class="bilan-barre" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      tete +
      '<h2 class="bilan-q-texte">' + esc(ins(texteQuestion)) + '</h2>' +
      (percu ? '<p class="bilan-note bilan-q-aide">' + x('question.percuAide', { autre: S.autre.prenom }) + '</p>' : '') +
      '<div class="bilan-options" role="radiogroup">' + options + '</div>' + nn +
      '<div class="bilan-q-pied">' +
      (S.index > 0 || percu ? bouton('precedente', '← ' + x('question.precedente'), 'btn-outline btn-sm') : '<span></span>') +
      '<span class="bilan-envoi" id="bilan-envoi" aria-live="polite"></span>' +
      (avecSuivante ? bouton('suivanteQ', x('question.suivante') + ' →', 'btn-cta btn-gradient btn-sm', Number.isInteger(v) ? '' : ' disabled') : '<span></span>') +
      '</div>' +
      '<div class="bilan-q-bas">' + bouton('pause', x('question.pause'), 'btn-link') + '</div>',
      'bilan-question' + (percu ? ' bilan-question--percu' : '')), true);
    garderEnVue();
    etatEnvoi();
    // Après ma réponse : la perception de l'autre en solo, quand elle est
    // demandée, sinon la suite.
    function apres() {
      if (solo && !percu && percuDemandee(id)) { S.phase = 'autre'; afficherQuestion(); } else avancer();
    }
    ACTIONS = {
      choisir: function (b) {
        var val = +b.getAttribute('data-v');
        if (percu) {
          S.percu[id] = val;
        } else {
          S.reponses[id] = val;
          // Une réponse peut ouvrir ou fermer des questions plus loin.
          S.liste = listeQuestions();
          S.index = indexDe(id);
        }
        sauver(false);
        if (r.q.decisif || S.revoir) { afficherQuestion(); return; }
        racine.querySelectorAll('.bilan-option').forEach(function (o) {
          var oui = o === b;
          o.classList.toggle('choisie', oui);
          o.setAttribute('aria-checked', String(oui));
        });
        setTimeout(function () {
          if (S && S.liste[S.index] && S.liste[S.index].id === id && S.phase === (percu ? 'autre' : 'moi')) apres();
        }, 220);
      },
      nn: function (c) {
        var i = S.nn.indexOf(id);
        if (c.checked && i < 0) S.nn.push(id);
        if (!c.checked && i >= 0) S.nn.splice(i, 1);
        sauver(false);
      },
      suivanteQ: function () {
        if (Number.isInteger(percu ? S.percu[id] : S.reponses[id])) apres();
      },
      precedente: function () {
        if (percu) { S.phase = 'moi'; afficherQuestion(); return; }
        S.index = Math.max(0, S.index - 1);
        S.phase = solo && percuDemandee(S.liste[S.index].id) ? 'autre' : 'moi';
        S.introsVues[S.liste[S.index].domaine] = true;
        afficherQuestion();
      },
      pause: function () { pause(); },
    };
  }

  function indexDe(id) {
    for (var i = 0; i < S.liste.length; i++) if (S.liste[i].id === id) return i;
    return 0;
  }

  // La question reste à l'écran sans sauter : on ne défile que si la carte
  // sort de la fenêtre.
  function garderEnVue() {
    var c = racine.querySelector('.bilan-question');
    if (!c) return;
    var r = c.getBoundingClientRect();
    if (r.top < 60 || r.top > window.innerHeight * 0.5) {
      var y = window.pageYOffset + r.top - 80;
      try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
    }
  }

  // ── Le point sur ma relation et le bilan célibataire : les questions ────
  // (24 décembre 2026 : la même mécanique, C.SERIES[formule] et QP.)
  // Le point :
  // Neuf parties (C.POINT_PARTIES), une cinquantaine de questions sur ce que
  // la personne vit, sans perception ni situation : une réponse chacune, des
  // cases à cocher pour « ce qui compte le plus » et « ce qui vous retient »
  // (un nombre en bits, `max` au plus), et « Je préfère ne pas répondre »
  // sur les deux questions de violence (`refus`, la valeur n). Les numéros
  // d'aide sont sous chaque question de la partie « sécurité ».

  var SECONDES_POINT = 14;
  function qSerie(id) { return (QP && QP.questions && QP.questions[id]) || {}; }
  function partieSerie(id) { return (QP && QP.parties && QP.parties[id]) || {}; }
  // Un texte tel que le lit la personne : accordé à son genre, le prénom de
  // l'autre à la place de {autre}.
  function lit(texte) { return C.remplir(C.accorder(String(texte || ''), S.moi.genre), { autre: S.autre.prenom }); }

  function commencerSerie(entree, etat, revoir) {
    MODE = 'solo';
    FORMULE = formuleDe(etat.formule);
    S = {
      entree: entree,
      id: entree.id, jeton: entree.jeton, role: etat.role,
      mode: 'solo', formule: FORMULE,
      situation: {},
      moi: etat.moi, autre: etat.autre,
      paye: !!etat.paye,
      reponses: JSON.parse(JSON.stringify(etat.moi.reponses || {})),
      percu: null,
      nn: [],
      introsVues: {},
      revoir: !!revoir,
      phase: 'moi',
      coches: null,
      envoi: { enCours: false, sale: false, fini: false, attente: [] },
    };
    S.liste = serie().ordre.map(function (id) { return { id: id, domaine: serie().index[id].partie }; });
    S.index = revoir ? 0 : premierSansReponseSerie();
    suivanteSerie();
  }

  function premierSansReponseSerie() {
    for (var i = 0; i < S.liste.length; i++) if (!serie().valide(S.liste[i].id, S.reponses[S.liste[i].id])) return i;
    return S.liste.length;
  }

  function suivanteSerie() {
    if (S.index >= S.liste.length) return terminer();
    var item = S.liste[S.index];
    var debut = S.index === 0 || S.liste[S.index - 1].domaine !== item.domaine;
    if (debut && !S.introsVues[item.domaine]) return introPartie(item.domaine);
    questionSerie();
  }

  // Hors relecture, ce qui est déjà répondu se saute (après un retour en
  // arrière).
  function avancerSerie() {
    S.index++;
    if (!S.revoir) {
      while (S.index < S.liste.length && serie().valide(S.liste[S.index].id, S.reponses[S.liste[S.index].id])) S.index++;
    }
    S.coches = null;
    suivanteSerie();
  }

  function introPartie(p) {
    var parties = serie().parties.map(function (x) { return x.id; });
    var n = parties.indexOf(p) + 1;
    var nb = S.liste.filter(function (q) { return q.domaine === p; }).length;
    var min = Math.max(1, Math.round(nb * SECONDES_POINT / 60));
    var P = partieSerie(p);
    var points = parties.map(function (d, i) {
      var cls = i < n - 1 ? ' fait' : i === n - 1 ? ' actuel' : '';
      return '<span class="bilan-point' + cls + '" title="' + esc(partieSerie(d).titre || d) + '"></span>';
    }).join('');
    afficher(carte(
      '<p class="bilan-etape">' + x('domaine.partie', { n: n, total: parties.length }) + '</p>' +
      '<div class="bilan-points" aria-hidden="true">' + points + '</div>' +
      '<h2 class="bilan-titre">' + esc(ins(P.titre || p)) + '</h2>' +
      '<p class="bilan-texte">' + esc(ins(lit(P.intro))) + '</p>' +
      (p === 'securite' ? '<p class="bilan-note bilan-q-secu">' + x('question.securiteAide') + '</p>' : '') +
      '<p class="bilan-pastille-info">' + (nb === 1 ? x('domaine.nbUn') : x('domaine.nb', { n: nb, min: min })) + '</p>' +
      '<div class="bilan-actions">' + bouton('go', x('domaine.go')) + bouton('pause', x('domaine.pause'), 'btn-outline') + '</div>',
      'bilan-domaine-intro'));
    ACTIONS = {
      go: function () { S.introsVues[p] = true; suivanteSerie(); },
      pause: function () { pause(); },
    };
  }

  function questionSerie() {
    var item = S.liste[S.index];
    var id = item.id;
    var q = serie().index[id].q;
    var t = qSerie(id);
    var multi = q.type === 'plusieurs';
    var v = S.reponses[id];
    var libelles = (q.type === 'qui' ? (QP.qui || []) : (t.o || [])).map(lit);
    var total = S.liste.length;
    var pct = Math.round(S.index / total * 100);
    var rond = '<span class="bilan-option-rond" aria-hidden="true"></span>';
    if (multi && S.coches === null) S.coches = Number.isInteger(v) ? v : 0;
    var nbCoches = function () { var n = 0, m = S.coches || 0; while (m) { n += m & 1; m >>>= 1; } return n; };
    var options = libelles.map(function (o, i) {
      if (multi) {
        var coche = !!((S.coches >> i) & 1);
        return '<button type="button" class="bilan-option bilan-option--case' + (coche ? ' choisie' : '') + '" role="checkbox" aria-checked="' + coche + '" data-action="cocher" data-v="' + i + '">' +
          '<span class="bilan-option-case" aria-hidden="true"></span><span>' + esc(ins(o)) + '</span></button>';
      }
      var choisie = v === i;
      return '<button type="button" class="bilan-option' + (choisie ? ' choisie' : '') + '" role="radio" aria-checked="' + choisie + '" data-action="choisir" data-v="' + i + '">' +
        rond + '<span>' + esc(ins(o)) + '</span></button>';
    }).join('');
    if (q.refus) {
      var refus = v === q.n;
      options += '<button type="button" class="bilan-option bilan-option--inconnu' + (refus ? ' choisie' : '') + '" role="radio" aria-checked="' + refus + '" data-action="choisir" data-v="' + q.n + '">' +
        rond + '<span>' + esc(ins(lit(QP.refus))) + '</span></button>';
    }
    var repondu = multi ? nbCoches() > 0 : Number.isInteger(v);
    var avecSuivante = multi || S.revoir || Number.isInteger(v);
    var secu = serie().index[id].partie === 'securite';
    afficher(carte(
      '<div class="bilan-q-tete"><span class="bilan-q-domaine">' + esc(ins(partieSerie(item.domaine).titre || '')) + '</span>' +
      '<span>' + x('question.progression', { n: S.index + 1, total: total }) + '</span></div>' +
      '<div class="bilan-barre" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      '<h2 class="bilan-q-texte">' + esc(ins(lit(t.q))) + '</h2>' +
      (multi ? '<p class="bilan-note bilan-q-aide">' + x('question.plusieurs', { max: q.max }) + '</p>' : '') +
      '<div class="bilan-options" role="' + (multi ? 'group' : 'radiogroup') + '">' + options + '</div>' +
      (multi ? '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' : '') +
      (secu ? '<p class="bilan-note bilan-q-secu">' + x('question.securiteAide') + '</p>' : '') +
      '<div class="bilan-q-pied">' +
      (S.index > 0 ? bouton('precedente', '← ' + x('question.precedente'), 'btn-outline btn-sm') : '<span></span>') +
      '<span class="bilan-envoi" id="bilan-envoi" aria-live="polite"></span>' +
      (avecSuivante ? bouton('suivanteQ', (multi ? x('question.valider') : x('question.suivante')) + ' →', 'btn-cta btn-gradient btn-sm', repondu ? '' : ' disabled') : '<span></span>') +
      '</div>' +
      '<div class="bilan-q-bas">' + bouton('pause', x('question.pause'), 'btn-link') + '</div>',
      'bilan-question bilan-question--point'), true);
    garderEnVue();
    etatEnvoi();
    var erreurMulti = function (cle, vars) {
      var p = document.getElementById('bilan-erreur');
      if (!p) return;
      p.textContent = ins(remplir(tr(cle, ''), vars || {}));
      p.hidden = !cle;
    };
    ACTIONS = {
      choisir: function (b) {
        var val = +b.getAttribute('data-v');
        S.reponses[id] = val;
        sauver(false);
        if (S.revoir) { questionSerie(); return; }
        racine.querySelectorAll('.bilan-option').forEach(function (o) {
          var oui = o === b;
          o.classList.toggle('choisie', oui);
          o.setAttribute('aria-checked', String(oui));
        });
        var session = S;
        setTimeout(function () {
          if (S === session && S.liste[S.index] && S.liste[S.index].id === id && racine.querySelector('.bilan-question--point')) avancerSerie();
        }, 220);
      },
      cocher: function (b) {
        var i = +b.getAttribute('data-v');
        var bit = 1 << i;
        if (!(S.coches & bit) && nbCoches() >= q.max) return erreurMulti('question.tropDeChoix', { max: q.max });
        S.coches ^= bit;
        var oui = !!(S.coches & bit);
        b.classList.toggle('choisie', oui);
        b.setAttribute('aria-checked', String(oui));
        erreurMulti('');
        var suite = racine.querySelector('[data-action="suivanteQ"]');
        if (suite) suite.disabled = nbCoches() === 0;
      },
      suivanteQ: function () {
        if (multi) {
          if (!nbCoches()) return erreurMulti('question.choixManque');
          S.reponses[id] = S.coches;
          sauver(false);
          return avancerSerie();
        }
        if (Number.isInteger(S.reponses[id])) avancerSerie();
      },
      precedente: function () {
        if (multi && nbCoches()) S.reponses[id] = S.coches;
        S.index = Math.max(0, S.index - 1);
        S.coches = null;
        S.introsVues[S.liste[S.index].domaine] = true;
        questionSerie();
      },
      pause: function () {
        if (multi && nbCoches()) { S.reponses[id] = S.coches; S.coches = null; }
        pause(function () { questionSerie(); });
      },
    };
  }

  // ── Enregistrement ──────────────────────────────────────────────────────
  // Chaque réponse part tout de suite ; si un envoi est en cours, la suivante
  // attend et part avec tout ce qui a changé entre-temps (la page envoie
  // toujours la série complète, le serveur la remplace).

  // Chaque session a ses envois : sur un seul téléphone, la même question
  // chacun son tour, les deux évaluations envoient chacune les siennes, et
  // une réponse en retard repart avec la bonne session (19 novembre 2026).
  function sauver(fini, apres) { sauverS(S, fini, apres); }
  function sauverS(session, fini, apres) {
    if (!session) return;
    session.envoi.sale = true;
    if (fini) session.envoi.fini = true;
    if (apres) session.envoi.attente.push(apres);
    pousserS(session);
  }
  function pousserS(session) {
    var e = session && session.envoi;
    if (!e || e.enCours || !e.sale) return;
    e.enCours = true;
    e.sale = false;
    var demandeFin = e.fini;
    var etat = function (quoi) { if (S === session) etatEnvoi(quoi); };
    etat('envoi');
    appel('repondre', { id: session.id, jeton: session.jeton, reponses: session.reponses, nn: session.nn, percu: session.percu || undefined, fini: demandeFin, ensemble: session.ensemble || undefined })
      .then(function (r) {
        e.enCours = false;
        if (r.statut === 200) {
          if (demandeFin && r.json.fini) e.fini = false;
          var p = r.json.progression || {};
          majEntree(session.id, session.role, { repondu: p.repondu, total: p.total, statut: r.json.etat && r.json.etat.verrouille ? 'resultat' : r.json.fini ? 'fini' : 'encours' });
          session.dernierEtat = r.json.etat;
          if (r.json.etat) majDepuisEtat(session, r.json.etat);
          etat(e.sale ? 'envoi' : 'ok');
          if (!e.sale) {
            var a = e.attente; e.attente = [];
            a.forEach(function (f) { try { f(r); } catch (err) { /* rien */ } });
          }
        } else if (r.statut === 409) {
          // L'autre a fini entre-temps : le bilan est figé.
          e.sale = false;
          var b = e.attente; e.attente = [];
          b.forEach(function (f) { try { f(r); } catch (err) { /* rien */ } });
          if (!b.length && S === session) { P = null; ouvrirResultat(session.entree); }
          return;
        } else {
          e.sale = true;
          etat('erreur');
          setTimeout(function () { pousserS(session); }, 4000);
          return;
        }
        pousserS(session);
      })
      .catch(function () {
        e.enCours = false;
        e.sale = true;
        etat('horsLigne');
        setTimeout(function () { pousserS(session); }, 5000);
      });
  }
  function etatEnvoi(quoi) {
    var z = document.getElementById('bilan-envoi');
    if (!z) return;
    var e = S && S.envoi;
    var q = quoi || (e && (e.enCours || e.sale) ? 'envoi' : '');
    z.className = 'bilan-envoi' + (q ? ' bilan-envoi--' + q : '');
    z.textContent = q === 'ok' ? remplir(tr('question.enregistre', ''), {}) + ' ✓'
      : q === 'horsLigne' ? ins(remplir(tr('question.horsLigne', ''), {}))
      : q === 'erreur' ? ins(remplir(tr('question.erreur', ''), {}))
      : '';
  }
  // En quittant la page, ce qui n'est pas parti part quand même (les deux
  // sessions de la paire, sur un seul téléphone).
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden') return;
    var sessions = [S];
    if (P) sessions.push(P.a, P.b);
    sessions.forEach(function (s, k) {
      if (!s || sessions.indexOf(s) !== k || !s.envoi.sale || s.envoi.enCours) return;
      s.envoi.sale = false;
      appel('repondre', { id: s.id, jeton: s.jeton, reponses: s.reponses, nn: s.nn, percu: s.percu || undefined, fini: s.envoi.fini, ensemble: s.ensemble || undefined }, true).catch(function () {});
    });
  });

  function pause(reprise) {
    var session = S;
    sauver(false);
    var p = session.formule ? C.SERIES[session.formule].progression(session.reponses)
      : C.progression(session.situation, session.reponses, session.percu || undefined);
    afficher(carte(
      bandeauQui(session) +
      duo('dort', 'repos', 76, session.moi.genre, session.autre.genre) +
      '<h2 class="bilan-titre">' + x('pause.titre') + '</h2>' +
      '<p class="bilan-texte">' + x('pause.progression', { n: p.repondu, total: p.total }) + '</p>' +
      '<p class="bilan-texte">' + x('pause.texte') + '</p>' +
      '<div class="bilan-actions">' + bouton('reprendre', x('pause.reprendre')) +
      bouton('copierMoi', x('invitation.copierMonLien'), 'btn-outline') + '</div>' +
      blocLien(session.moi && session.moi.email), 'bilan-pause'));
    ACTIONS = {
      reprendre: function () { S = session; if (reprise) reprise(); else if (session.formule) suivanteSerie(); else suivante(); },
      copierMoi: function (b) { copier(lienPersonnel(session.id, session.jeton), b); },
      envoyerLien: function (b) { envoyerLien(b, session.id, session.jeton); },
    };
  }

  function terminer() {
    var session = S;
    if (session.formule) return terminerSerie(session);
    // L'adresse où envoyer le rapport, demandée ici du 21 au 25 octobre
    // 2026, obligatoire au départ du 25 au 27 octobre, facultative au départ
    // depuis : sans elle, le serveur ne marque pas fini, et qui ne l'a pas
    // donnée en partant la donne ici.
    // Une adresse venue de « Recevoir mon lien par e-mail » n'a pas eu, sous
    // son champ, la phrase qui annonce le « prêt » et le rappel (`rappel`
    // faux) : la fin la redemande, préremplie (24 octobre 2026).
    if (!session.moi.email || session.moi.rappel === false) return ecranEmail(session);
    afficher(carte('<p class="bilan-centre">' + x('chargement') + '</p>', 'bilan-chargement'), true);
    sauver(true, function (r) {
      if (r.statut === 409) return ouvrirResultat(session.entree);
      var etat = r.json.etat;
      if (etat && etat.verrouille) return ouvrirResultat(session.entree);
      if (r.json.fini) {
        // Un seul téléphone, chacun ses cent questions : à l'autre, sur ce
        // téléphone ou sur le sien.
        if (unTelDe(session.entree) && session.mode === 'duo' && etat && !etat.autre.fini && autreIci(session, etat)) return passerTelephone(session.entree, etat);
        return attente(session.entree, etat);
      }
      if (r.json.emailManque) { S = session; session.moi.email = null; return ecranEmail(session); }
      // Il manque encore des réponses (une question ouverte par une autre),
      // ou une clé de situation jamais donnée : on la pose.
      S = session;
      S.liste = listeQuestions();
      S.index = premierSansReponse();
      if (S.index >= S.liste.length && !C.situationValide(S.situation)) {
        var manque = C.SITUATION.map(function (it) { return it.id; }).filter(function (k) { return !connue(k); });
        return questionSituation(C.DOMAINE_DE_CLE[manque[0]] || C.ORDRE[0], manque, 0);
      }
      suivante();
    });
  }

  // Le point : l'adresse si elle manque, puis « fini » ; le rapport attend
  // alors son paiement (ouvrirResultat, l'écran « prêt »).
  function terminerSerie(session) {
    // Le bilan célibataire n'envoie que le lien du rapport : rien à annoncer.
    if (!session.moi.email || (session.formule === 'point' && session.moi.rappel === false)) return ecranEmail(session);
    afficher(carte('<p class="bilan-centre">' + x('chargement') + '</p>', 'bilan-chargement'), true);
    sauver(true, function (r) {
      if (r.statut === 409) return ouvrirResultat(session.entree);
      var etat = r.json.etat;
      if ((etat && etat.verrouille) || r.json.fini) return ouvrirResultat(session.entree);
      if (r.json.emailManque) { S = session; session.moi.email = null; return ecranEmail(session); }
      // Il manque une réponse : on la pose.
      S = session;
      S.index = premierSansReponseSerie();
      S.coches = null;
      suivanteSerie();
    });
  }

  // Toutes les réponses sont là : l'adresse où partira le rapport, juste
  // avant l'offre (le départ ne la demande plus depuis le 2 novembre 2026 ;
  // une évaluation créée entre le 25 octobre et ce jour-là peut déjà l'avoir).
  // Obligatoire, et le PDF y part tout seul ; la phrase sous le champ annonce
  // l'e-mail « rapport prêt » et le rappel (`rappel`).
  function ecranEmail(session) {
    S = session;
    // Un seul téléphone (19 novembre 2026, Thomas : l'écran disait « une fois
    // si X tarde à finir » à deux personnes assises côte à côte) : le
    // bandeau dit à qui est l'adresse, la phrase n'annonce que le « prêt »
    // et le rappel, et la reprise ne part pas.
    var unTel = session.mode === 'duo' && !!unTelDe(session.entree);
    afficher(carte(
      bandeauQui(session) +
      duo('joie', 'mignon', 76, session.moi.genre, session.autre.genre) +
      '<h2 class="bilan-titre">' + x('fin.titre') + '</h2>' +
      '<p class="bilan-texte">' + x('fin.texte', { autre: session.autre.prenom }) + '</p>' +
      champEmailFin(session.moi.email || '', session.autre.prenom, unTel ? x('fin.aideTel') : '') +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions">' + bouton('valider', x('fin.bouton')) + '</div>' +
      '<div class="bilan-q-bas">' + bouton('precedente', '← ' + x('fin.revenir'), 'btn-link') + '</div>', 'bilan-fin-email'));
    compterVue('email_vue', { mode: session.mode, id: session.id, cle: session.role, formule: session.formule });
    surveillerEmail();
    var champ = document.getElementById('bilan-email');
    function erreur(cle) {
      var p = document.getElementById('bilan-erreur');
      p.textContent = ins(remplir(tr(cle, ''), {}));
      p.hidden = false;
      champ.focus();
    }
    champ.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); ACTIONS.valider(racine.querySelector('[data-action="valider"]')); }
    });
    ACTIONS = {
      valider: function (b) {
        var email = (champ.value || '').trim();
        if (!email) return erreur('creation.emailManque');
        if (!emailValide(email)) return erreur('creation.emailFaux');
        b.disabled = true;
        // La phrase sous le champ annonce le « prêt », le rappel et, à deux,
        // un mot si l'autre tarde à finir (`reprise`, 24 octobre 2026). La
        // case des offres par e-mail (du 30 novembre au 4 décembre 2026)
        // n'est plus proposée : sans `offres`, le serveur garde un accord
        // déjà donné.
        appel('email', { id: session.id, jeton: session.jeton, email: email, rappel: session.formule === 'celib' ? undefined : true, reprise: session.mode !== 'solo' && !unTel }).then(function (r) {
          b.disabled = false;
          if (r.statut !== 200) return erreur(r.json.erreur === 'email' ? 'creation.emailFaux' : 'erreurs.serveur');
          session.moi.email = r.json.email || email;
          session.moi.rappel = true;
          terminer();
        }).catch(function () { b.disabled = false; erreur('erreurs.reseau'); });
      },
      // Revenir sur la dernière question, pour changer une réponse.
      precedente: function () {
        S = session;
        S.index = Math.max(0, S.liste.length - 1);
        if (S.formule) {
          S.coches = null;
          S.introsVues[S.liste[S.index].domaine] = true;
          return questionSerie();
        }
        S.phase = S.mode === 'solo' && percuDemandee(S.liste[S.index].id) ? 'autre' : 'moi';
        S.introsVues[S.liste[S.index].domaine] = true;
        afficherQuestion();
      },
    };
  }

  // ── Mes réponses sont finies : l'attente, et le rapport à débloquer ─────
  // Aucun résultat avant le paiement (Thomas, 18 octobre 2026). Celui qui a
  // fini ses réponses peut payer tout de suite : le rapport s'ouvrira, et
  // partira par e-mail, dès que l'autre aura fini.

  function paiementOuvert(etat) {
    return !!(etat.paiementOuvert && (CFG.ouvert !== false || etat.paiementTest));
  }

  // `ici` : un seul téléphone, et l'autre peut répondre dessus. Ni « n'a pas
  // encore ouvert l'invitation », ni « Renvoyer l'invitation », ni rappel par
  // e-mail : il est à côté (19 novembre 2026, Thomas avait lu « hbrtgh n'a
  // pas encore ouvert l'invitation » à côté de hbrtgh). Sa progression s'il a
  // commencé, rien sinon.
  function blocAutre(entree, etat, ici) {
    var autre = etat.autre.prenom;
    if (ici && !etat.autre.rejoint) return '';
    var pct = etat.autre.total ? Math.round(etat.autre.repondu / etat.autre.total * 100) : 0;
    var ligne = etat.autre.rejoint
      ? x('attente.autreProgression', { autre: autre, n: nombre(etat.autre.repondu), total: etat.autre.total ? nombre(etat.autre.total) : '…' })
      : x('attente.autrePasRejoint', { autre: autre });
    return '<div class="bilan-autre"><p>' + ligne + '</p>' +
      (etat.autre.rejoint ? '<div class="bilan-barre bilan-barre--autre"><span style="width:' + pct + '%"></span></div>' : '') +
      (ici ? '' : '<div class="bilan-actions bilan-actions--gauche">' +
      (!etat.autre.rejoint && etat.role === 'a' ? bouton('renvoyer', x('attente.renvoyer'), 'btn-outline btn-sm')
        : etat.autre.rejoint ? bouton('relancer', x('attente.relance', { autre: autre }), 'btn-outline btn-sm') : '') +
      '</div>') + '</div>';
  }

  // Le champ de l'adresse où recevoir le PDF.
  function champEmail(valeur, id) {
    return '<div class="bilan-champ bilan-email"><label for="' + id + '">' + x('paywall.emailLabel') + '</label>' +
      '<input id="' + id + '" class="bilan-input" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="' + x('paywall.emailPlaceholder') + '" value="' + esc(valeur || '') + '">' +
      '<p class="bilan-note">' + x('paywall.emailAide') + '</p></div>';
  }
  function emailValide(v) {
    return /^[^\s@<>()[\]",;:\\]{1,64}@[^\s@<>()[\]",;:\\.]+(\.[^\s@<>()[\]",;:\\.]+)+$/.test(v) && /\.[a-z]{2,}$/i.test(v) && v.length <= 254;
  }

  // L'aperçu de l'écran « rapport prêt » (resultat 402, apercu) : combien
  // d'accords, de réponses proches, d'écarts et de sujets décisifs en
  // désaccord, jamais lesquels (21 octobre 2026, Thomas a accepté cette
  // entorse à « aucun résultat gratuit »). Un serveur plus ancien n'envoie
  // rien : l'écran garde alors sa phrase d'avant.
  // Le radar de la synthèse, avant le paiement (22 octobre 2026, Thomas :
  // « une partie des résultats gratuite, mais vraiment rien, genre juste la
  // synthèse, le graphique araignée ») : dessiné par le gabarit du rapport
  // (window.QCBilanRapport.radar) à partir des scores des domaines que le
  // serveur envoie avec les comptes. Rien de plus : ni chiffre, ni question.
  function radarApercu(liste) {
    var R = window.QCBilanRapport;
    if (!liste || liste.length < 3 || !R || typeof R.radar !== 'function') return '';
    var bref = function (id) { return (Q && Q.domaines[id] && (Q.domaines[id].bref || Q.domaines[id].titre)) || id; };
    var dessin = R.radar(liste, bref, remplir(tr('rapport.synthese.radar', ''), {}), true);
    if (!dessin) return '';
    var cles = ['fort', 'moyen', 'faible'].map(function (b) {
      return '<span class="bilan-radar-cle bilan-radar-cle--' + b + '"><span aria-hidden="true"></span>' + x('rapport.carte.bandes.' + b) + '</span>';
    }).join('');
    return '<div class="bilan-apercu-radar"><p class="bilan-apercu-radar-titre">' + x('rapport.synthese.radar') + '</p>' + dessin +
      '<p class="bilan-apercu-radar-cles">' + cles + '</p></div>';
  }

  function blocApercu(ap, autre) {
    if (!ap) return '';
    var tuiles = [['accord', ap.accords, 'accords'], ['proche', ap.proches, 'proches'], ['ecart', ap.ecarts, 'ecarts']];
    var lignes = [];
    if (ap.ecarts > 0) lignes.push(x(ap.decisifs === 0 ? 'paywall.apercu.decisifs0' : ap.decisifs === 1 ? 'paywall.apercu.decisifsUn' : 'paywall.apercu.decisifsN', { n: nombre(ap.decisifs) }));
    if (MODE === 'solo' && ap.inconnus > 0) lignes.push(x(ap.inconnus === 1 ? 'paywall.apercu.inconnusUn' : 'paywall.apercu.inconnusN', { n: nombre(ap.inconnus), autre: autre }));
    return radarApercu(ap.radar) +
      '<p class="bilan-pret-intro">' + x('paywall.apercu.intro', { autre: autre }) + '</p>' +
      '<div class="bilan-tuiles">' + tuiles.map(function (t) {
        return '<div class="bilan-tuile bilan-tuile--' + t[0] + '"><span class="bilan-tuile-n">' + esc(nombre(t[1])) + '</span>' +
          '<span class="bilan-tuile-l">' + x('paywall.apercu.' + t[2] + (t[1] === 1 ? 'Un' : 'N')) + '</span></div>';
      }).join('') + '</div>' +
      (lignes.length ? '<p class="bilan-pret-decisif">' + lignes.join(' ') + '</p>' : '') +
      '<p class="bilan-pret-quoi">' + x('paywall.apercu.quoi') + '</p>';
  }

  // Une question du rapport, offerte (10 novembre 2026 : depuis le
  // 27 octobre, 70 % des couples allés au bout repartaient de cet écran sans
  // ouvrir la page de paiement, et trois sur quatre de ceux qui l'ouvraient
  // payaient). Le serveur choisit la plus grande différence hors des sujets
  // sensibles (apercuDe, extraitDe) ; la carte la montre comme le rapport :
  // le verdict et le domaine, la question sans prénom quand elle en a une
  // version neutre, et les deux réponses, chacune lue par celui qui l'a
  // donnée, sous son prénom et à sa couleur. Un serveur plus ancien n'envoie
  // pas d'extrait : rien ne s'affiche.
  function blocExtrait(ap, moi, autre, role, total) {
    var e = ap && ap.extrait;
    if (!e || !C || !C.INDEX[e.id] || !Q || !/^(accord|proche|ecart)$/.test(e.cat)) return '';
    var t = texteQ(e.id);
    if (!t.q || !Array.isArray(t.o)) return '';
    var lue = function (p, v, nomAutre) {
      var o = Number.isInteger(v) ? t.o[v] : null;
      return o == null ? '' : C.remplir(C.accorder(o, p.genre), { autre: nomAutre });
    };
    var mienne = lue(moi, role === 'a' ? e.a : e.b, autre.prenom);
    var sienne = lue(autre, role === 'a' ? e.b : e.a, moi.prenom);
    if (!mienne || !sienne) return '';
    var question = t.qNeutre ? C.accorder(t.qNeutre, null) : C.remplir(C.accorder(t.q, null), { autre: autre.prenom });
    var rep = function (p, rang, texte) {
      return '<div class="bilan-extrait-rep bilan-extrait-rep--' + perso(p.genre, rang) + '">' +
        '<p class="bilan-extrait-nom">' + esc(p.prenom) + '</p><p class="bilan-extrait-texte">' + esc(ins(texte)) + '</p></div>';
    };
    return '<div class="bilan-extrait bilan-extrait--' + e.cat + '">' +
      '<p class="bilan-extrait-sur">' + x('paywall.extrait.titre') + '</p>' +
      '<p class="bilan-extrait-intro">' + x('paywall.extrait.' + e.cat) + '</p>' +
      '<div class="bilan-extrait-carte">' +
        '<p class="bilan-extrait-bande"><span>' + x('rapport.cat.' + e.cat) + '</span><span>' + esc(titreDomaine(e.domaine)) + '</span></p>' +
        '<p class="bilan-extrait-q">' + esc(ins(question)) + '</p>' +
        '<div class="bilan-extrait-reps">' + rep(moi, 0, mienne) + rep(autre, 1, sienne) + '</div>' +
      '</div>' +
      (total > 1 ? '<p class="bilan-extrait-suite">' + x('paywall.extrait.suite', { n: nombre(total) }) + '</p>' : '') +
    '</div>';
  }

  // Ce que contient le rapport, avec leurs chiffres (25 octobre 2026 : 39
  // couples avaient vu l'écran « rapport prêt », 3 avaient payé ; le sommaire
  // était dans la carte du dessous, et rien ne disait dans la première ce
  // qu'on achetait). À deux, l'accroche est ce qu'on n'a pas encore vu : les
  // réponses de l'autre. Rien du contenu, seulement les comptes de l'aperçu.
  function blocPoints(ap, autre, avecExtrait, total) {
    var v = { autre: autre };
    var points = [x('paywall.points.reponses', v)];
    // Ce que le rapport fait de ces réponses (version 5, 29 novembre 2026).
    if (MODE !== 'solo') points.push(x('paywall.points.lecture', v));
    points.push(x('paywall.points.profils', v));
    if (ap.ecarts > 1) points.push(x('paywall.points.ecartsN', { n: nombre(ap.ecarts), autre: autre }));
    else if (ap.ecarts === 1) points.push(x('paywall.points.ecartsUn', v));
    else if (ap.proches > 0) points.push(x('paywall.points.ecarts0', v));
    else points.push(x('paywall.points.accords', v));
    if (MODE === 'solo' && ap.inconnus > 0) points.push(x(ap.inconnus === 1 ? 'paywall.points.ombreUn' : 'paywall.points.ombreN', { n: nombre(ap.inconnus), autre: autre }));
    if (ap.conversations > 1) points.push(x('paywall.points.conversationsN', { n: nombre(ap.conversations) }));
    else if (ap.conversations === 1) points.push(x('paywall.points.conversationsUn'));
    if (MODE !== 'solo') points.push(x('paywall.points.climat'));
    points.push(x('paywall.points.plan'));
    points.push(x('paywall.points.pdf'));
    var accroche = avecExtrait && total > 1 ? x('paywall.accrocheExtrait', { autre: autre, n: nombre(total - 1) }) : x('paywall.accroche', v);
    return '<div class="bilan-inclus"><h3 class="bilan-inclus-titre">' + accroche + '</h3>' +
      '<ul class="bilan-inclus-liste">' + points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>';
  }

  // Le prix. À deux, partagé en deux colonnes, une par personne avec son
  // personnage (25 octobre 2026, Thomas : « le prix divisé par deux en
  // colonne pour montrer que quand on divise par deux (vu que c'est un
  // couple) ça fait à peine plus de 3€ ») ; seul(e), le prix seul. La moitié
  // vient du prix que la page affiche (CFG.prixCentimes, celui des textes),
  // pour que les deux colonnes fassent toujours le total écrit dessous.
  function blocPrix(etat, promo) {
    var r = prixAvecOffre(etat) || prixRegion(etat);
    var c = r ? r.centimes : (CFG.prixCentimes || etat.prix || 0);
    var deux = MODE !== 'solo' && c > 0;
    var comparaison = FORMULE ? tr('paywall.comparaison', '') : '';
    var pastille = r ? (r.offre ? '' : r.badge) : promo ? promo.badge : '';
    var html = '<div class="bilan-prix' + (deux ? ' bilan-prix--deux' : '') + '">' +
      (r && r.offre ? '<p class="bilan-prix-pastille">' + pastilleOffre(r) + '</p>'
        : pastille ? '<p class="bilan-prix-pastille"><span class="promo-pastille">' + esc(pastille) + '</span></p>' : '');
    if (deux) {
      var chacun = prixEcrit(Math.round(c / 2));
      var part = function (p, rang) {
        var nom = perso(p.genre, rang);
        return '<span class="bilan-part bilan-part--' + nom + '">' + mascotte(nom, 'joie', 58) +
          '<span class="bilan-part-nom">' + esc(p.prenom) + '</span><span class="bilan-part-prix">' + esc(chacun) + '</span></span>';
      };
      html += '<div class="bilan-partage" aria-hidden="true">' + part(etat.moi, 0) + '<span class="bilan-part-plus">+</span>' + part(etat.autre, 1) + '</div>' +
        '<p class="bilan-note bilan-prix-cine"><span class="sr-only">' + x('paywall.chacunSr', { chacun: chacun }) + ' </span>' + x('paywall.cine') + '</p>';
    }
    return html +
      '<p class="bilan-prix-montant">' + (deux ? '<span class="bilan-prix-egal" aria-hidden="true">=</span> ' : '') +
      (r ? avecRegion(x('paywall.prix'), r, true) : avecPromo(x('paywall.prix'), !!promo)) + '</p>' +
      (r && r.offre ? '<p class="bilan-note bilan-offre-fin">' + finOffreTexte() + '</p>' : '') +
      (promo && !r ? '<p class="bilan-note bilan-prix-code">' + esc(promo.code) + '</p>' : '') +
      (comparaison ? '<p class="bilan-note bilan-prix-cine">' + x('paywall.comparaison') + '</p>' : '') +
      '<p class="bilan-note">' + x('paywall.prixAide', { autre: etat.autre.prenom }) + '</p></div>' +
      // Le prix d'une séance chez un conseiller conjugal : une langue qui n'a
      // pas de prix lu à sa source laisse le texte vide (japonais).
      (tr('paywall.conseiller', '') ? '<p class="bilan-note bilan-centre bilan-prix-conseiller">' + x('paywall.conseiller') + '</p>' : '');
  }

  // Le récapitulatif de la commande, juste avant la case et le bouton, pour
  // une langue qui l'écrit (`paywall.commande`, le japonais : 特定商取引法
  // 第12条の6, l'écran d'avant la page de paiement Stripe étant l'écran
  // final de la commande d'après la directive du 消費者庁) : ce qu'on achète,
  // le prix payé (barré devant quand une offre ou une région le change), le
  // paiement, le moment où le rapport est fourni (`attente` tant que l'autre
  // n'a pas fini) et l'annulation, avec le lien vers le tableau du vendeur.
  function blocCommande(etat, pret, r, promo) {
    var c = tr('paywall.commande', null);
    if (!c || typeof c !== 'object' || !Array.isArray(c.lignes) || !c.lignes.length) return '';
    var vars = { autre: etat.autre.prenom, moi: etat.moi.prenom };
    var prix = function (html) { return r ? avecRegion(html, r, true) : avecPromo(html, !!promo); };
    return '<div class="bilan-commande">' +
      (c.titre ? '<p class="bilan-commande-titre">' + esc(ins(remplir(c.titre, vars))) + '</p>' : '') +
      '<dl class="bilan-commande-lignes">' + c.lignes.map(function (l) {
        if (!l || !l.terme) return '';
        var v = (!pret && l.attente) ? l.attente : l.valeur;
        return '<div class="bilan-commande-ligne"><dt>' + esc(ins(remplir(l.terme, vars))) + '</dt><dd>' +
          prix(esc(ins(remplir(v, vars)))) + '</dd></div>';
      }).join('') + '</dl>' +
      (c.lien && CFG.cgv ? '<p class="bilan-commande-lien"><a href="' + esc(CFG.cgv) + '#tokushoho" target="_blank" rel="noopener">' + esc(ins(remplir(c.lien, vars))) + '</a></p>' : '') +
      '</div>';
  }

  // Sous le bouton : le paiement par Stripe, les moyens de paiement de la
  // page de vente (CFG.paiements, dessinés par bilan-couple.ejs) et ce qui se
  // passe une fois payé.
  var CADENAS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  // Le compteur d'achats, juste sous le bouton (28 novembre 2026, Thomas :
  // « sur les pages de vente il faut de la réassurance ») : les personnes qui
  // ont débloqué leur rapport d'évaluation (une évaluation à deux compte deux
  // personnes), ou celles du point pour le point et l'ancien seul(e).
  // CFG.preuves est écrit à la construction (get_preuves_achats), null sous
  // son seuil : rien alors. La partie entre [[ ]] passe en gras.
  function lignePreuve() {
    var p = CFG.preuves || {};
    var texte = FORMULE === 'celib' ? p.celib : (FORMULE === 'point' || MODE === 'solo') ? p.seul : p.rapport;
    if (!texte || typeof texte !== 'string') return '';
    var phrase = esc(texte).replace(/\[\[(.+?)\]\]/, '<strong class="bilan-achats-n">$1</strong>');
    var pile = [['rose', 'joie'], ['violet', 'salut'], ['rose', 'mignon']].map(function (m, i) {
      var svg = mascotte(m[0], m[1], 24);
      return svg ? '<span class="bilan-achats-av bilan-achats-av--' + (i + 1) + '">' + svg + '</span>' : '';
    }).join('');
    return '<p class="bilan-achats">' + (pile ? '<span class="bilan-achats-pile" aria-hidden="true">' + pile + '</span>' : '') +
      '<span class="bilan-achats-texte">' + phrase + '</span></p>';
  }
  function blocConfiance(pret) {
    var moyens = Array.isArray(CFG.paiements) ? CFG.paiements : [];
    return '<div class="bilan-confiance">' + lignePreuve() + '<p class="bilan-confiance-ligne">' + CADENAS + '<span>' + x('paywall.securite') + '</span></p>' +
      (moyens.length ? '<ul class="bilan-moyens" role="list" aria-label="' + x('paywall.moyens') + '">' + moyens.map(function (m) {
        return '<li class="bilan-moyen" title="' + esc(m.nom) + '">' + m.svg + '<span class="sr-only">' + esc(m.nom) + '</span></li>';
      }).join('') + '</ul>' : '') +
      (pret ? '<p class="bilan-note bilan-centre bilan-immediat">' + x('paywall.immediat') + '</p>' : '') + '</div>';
  }

  // La barre collée de l'écran « rapport prêt » : visible tant
  // que le bloc d'achat (prix, case, bouton) n'est pas à l'écran, et un appui
  // y descend. Elle ne paie pas elle-même : la case de la renonciation doit
  // être cochée avant.
  var obsColle = null;
  function barreColle(promo, r) {
    return '<div class="bilan-colle" id="bilan-colle" hidden><span class="bilan-colle-texte"><span class="bilan-colle-nom">' + x('paywall.colle') + '</span>' +
      '<span class="bilan-colle-prix">' + (r ? r.html : promo ? promo.html : esc(prixPage())) + '</span></span>' +
      bouton('versAchat', x('paywall.colleBouton'), 'btn-cta btn-gradient btn-sm') + '</div>';
  }
  function surveillerColle() {
    if (obsColle) { obsColle.disconnect(); obsColle = null; }
    var colle = document.getElementById('bilan-colle');
    var achat = document.getElementById('bilan-achat');
    if (!colle || !achat || !('IntersectionObserver' in window)) return;
    obsColle = new IntersectionObserver(function (entrees) {
      colle.hidden = entrees[entrees.length - 1].isIntersecting;
    }, { threshold: 0 });
    obsColle.observe(achat);
  }
  function versAchat() {
    var achat = document.getElementById('bilan-achat');
    if (!achat) return;
    try { achat.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { achat.scrollIntoView(true); }
  }

  // Ce que font les gens sur l'offre (13 novembre 2026 : depuis le 10, sur
  // dix-neuf couples allés au bout, un seul avait ouvert la page de paiement,
  // et rien ne disait où les autres s'arrêtaient sur l'écran). Compté une
  // fois par visite, sans rien changer à l'écran : le bouton de paiement
  // arrivé à l'écran (achat_vu), la case de la renonciation cochée
  // (case_cochee), et l'appui sur la barre collée (colle_clic, compté dans
  // actionsOffre). attente : l'offre repliée de l'écran d'attente, quand
  // l'autre n'a pas fini ; le bouton n'y compte qu'une fois l'offre dépliée.
  var obsAchat = null;
  function surveillerAchat(entree, mode, attente) {
    if (obsAchat) { obsAchat.disconnect(); obsAchat = null; }
    var achat = document.getElementById('bilan-achat');
    if (!achat) return;
    var o = { mode: mode, id: entree.id, formule: FORMULE };
    if (attente) o.cle = 'attente';
    var payer = achat.querySelector('[data-action="payer"]');
    if (payer && 'IntersectionObserver' in window) {
      var obs = obsAchat = new IntersectionObserver(function (entrees) {
        if (!entrees[entrees.length - 1].isIntersecting) return;
        compterVue('achat_vu', o);
        obs.disconnect();
        if (obsAchat === obs) obsAchat = null;
      }, { threshold: 0.6 });
      obs.observe(payer);
    }
    var caseR = document.getElementById('bilan-renonce');
    if (caseR) caseR.addEventListener('change', function () { if (caseR.checked) compterVue('case_cochee', o); });
  }

  // Le sommaire du rapport et sa couverture à leurs prénoms : les chapitres
  // de rapport.mjs (chapitresListe), dans le même ordre.
  function sommaire(etat) {
    if (FORMULE) return sommaireSerie(etat);
    // Le rapport version 5 (29 novembre 2026) : la lettre du début (à deux),
    // les profils, la façon de fonctionner à deux, et le plan.
    var cles = (MODE === 'solo' ? [] : ['lecture']).concat(['synthese', 'carte', 'profils', 'dynamiques', 'conversations', 'bloquants'])
      .concat(MODE === 'solo' ? ['ombre'] : []).concat(['climat', 'signaux', 'roles', 'domaines', 'fin', 'plan', 'suite']);
    var couv = '<div class="bilan-couv" aria-hidden="true"><p class="bilan-couv-de">' + x('rapport.couverture.de') + '</p>' +
      '<p class="bilan-couv-noms">' + esc(etat.moi.prenom) + (MODE === 'solo' ? '' : '<span class="bilan-couv-et">' + x('rapport.couverture.et') + '</span>' + esc(etat.autre.prenom)) + '</p>' +
      '<p class="bilan-couv-marque">Quiz Couple</p></div>';
    return '<h3 class="bilan-sous-titre">' + x('paywall.sommaire') + '</h3><div class="bilan-sommaire">' + couv +
      '<ol class="bilan-sommaire-liste">' + cles.map(function (k, i) {
        return '<li><span class="bilan-sommaire-num">' + (i < 9 ? '0' : '') + (i + 1) + '</span><span>' + x('rapport.chapitres.' + k) + '</span></li>';
      }).join('') + '</ol></div>';
  }

  // L'offre. pret : le rapport attend (les deux ont fini, ou la personne
  // seule) ; l'écran « rapport prêt » met le titre, l'aperçu, le prix, la case
  // et le bouton dans le premier écran d'un téléphone, et le sommaire dans une
  // seconde carte (21 octobre 2026 : sur 24 personnes au bout des cent
  // questions, une seule avait ouvert la page de paiement ; le bouton était à
  // deux écrans et demi du haut, sous un rapport d'exemple illisible). Sinon,
  // on a fini et l'autre pas encore : l'offre repliée sous l'attente.
  // tete : le haut de l'écran « rapport prêt ».
  function offre(etat, pret, tete) {
    var autre = etat.autre.prenom;
    if (!paiementOuvert(etat)) {
      return carte('<h3 class="bilan-sous-titre">' + x('paywall.titre') + '</h3><p class="bilan-alerte bilan-alerte--doux">' + x('paywall.ferme') + '</p>', 'bilan-offre');
    }
    // La réduction, seulement si le serveur dit qu'il l'appliquera (une
    // fonction plus ancienne ne le dit pas : rien n'est affiché).
    var promo = promoAffichee(etat.promo ? true : false);
    var r = regionOffre = prixAvecOffre(etat) || prixRegion(etat);
    if (r && r.offre) {
      finOffre = Date.now() + r.restant * 1000;
      // L'offre se voit dès l'arrivée, sous le titre de l'écran « prêt » :
      // depuis le 4 décembre 2026, aucun e-mail ne l'annonce, elle s'ouvre
      // quand on revient sur le rapport (serveur.mjs, ouvrirOffre) ; la
      // phrase dit pourquoi elle est là.
      if (pret) {
        var haut = '<p class="bilan-offre-retour">' + x('paywall.offre.retour') + '</p>' +
          '<p class="bilan-offre-haut">' + pastilleOffre(r) + '</p>';
        var finTitre = tete.indexOf('</h2>');
        tete = finTitre >= 0 ? tete.slice(0, finTitre + 5) + haut + tete.slice(finTitre + 5) : haut + tete;
      }
    }
    var achat = '<div class="bilan-achat" id="bilan-achat">' + blocPrix(etat, promo) +
      // Sans adresse connue (évaluation d'avant le 20 octobre 2026), le champ
      // reste ici ; sinon il est replié sous le sommaire.
      (etat.moi.email ? '' : champEmail('', 'bilan-email-paie')) +
      blocCommande(etat, pret, r, promo) +
      '<label class="bilan-case bilan-case--serree"><input type="checkbox" id="bilan-renonce"> <span>' + x('paywall.renonciation') + '</span></label>' +
      '<p class="bilan-alerte" id="bilan-erreur" hidden></p>' +
      '<div class="bilan-actions">' + bouton('payer', texteBoutonPayer(), 'btn-cta btn-gradient btn-lg') + '</div>' +
      blocConfiance(pret) + '</div>';
    var suite = sommaire(etat) +
      (etat.moi.email ? '<details class="bilan-email-autre bilan-offre-email"><summary>' + x('paywall.emailAutre') + '</summary>' + champEmail(etat.moi.email, 'bilan-email-paie') + '</details>' : '') +
      '<p class="bilan-note bilan-centre"><a href="' + esc(CFG.cgv) + '" target="_blank" rel="noopener">' + x('paywall.cgv') + '</a> · ' + x('paywall.tva') + '</p>';
    if (pret) return carte(tete + achat, 'bilan-offre bilan-offre--pret') + carte(suite, 'bilan-offre-suite') + (etat.sansColle ? '' : barreColle(promo, r));
    return carte('<details class="bilan-offre-plie"><summary><span class="bilan-offre-plie-titre">' + x('paywall.plie') + '</span>' +
      '<span class="bilan-offre-plie-prix">' + (r ? avecRegion(x('paywall.prix'), r, true) : avecPromo(x('paywall.prix'), !!promo)) + '</span></summary>' +
      '<p class="bilan-offre-intro">' + x('paywall.introAttente', { autre: autre }) + '</p>' + achat + suite + '</details>', 'bilan-offre bilan-offre--attente');
  }

  function actionsOffre(entree, mode) {
    return {
      versAchat: function () {
        compterVue('colle_clic', { mode: mode, id: entree.id, formule: FORMULE });
        versAchat();
      },
      payer: function (b) {
        var err = document.getElementById('bilan-erreur');
        var montre = function (cle) { err.textContent = ins(remplir(tr(cle, ''), {})); err.hidden = false; };
        var champ = document.getElementById('bilan-email-paie');
        var email = champ ? (champ.value || '').trim() : '';
        if (email && !emailValide(email)) { if (champ) champ.focus(); return montre('paywall.emailFaux'); }
        if (!document.getElementById('bilan-renonce').checked) {
          compterVue('case_manquante', { mode: mode, id: entree.id, formule: FORMULE });
          return montre('paywall.renonciationManque');
        }
        err.hidden = true;
        b.disabled = true;
        b.textContent = remplir(tr('paywall.redirection', ''), {});
        appel('payer', { id: entree.id, jeton: entree.jeton, renonciation: true, lang: LANG, email: email || undefined }).then(function (r) {
          if (r.statut === 200 && r.json.url) { location.href = r.json.url; return; }
          if (r.statut === 200 && r.json.paye) { ouvrir(entree); return; }
          // L'autre n'a pas encore fini : on ne paie qu'une fois les deux
          // séries finies, l'état dit la suite (l'attente).
          if (r.statut === 409 && r.json.erreur === 'attente') { ouvrir(entree); return; }
          b.disabled = false;
          b.innerHTML = texteBoutonPayer();
          montre(r.json.erreur === 'paiement_ferme' ? 'paywall.ferme' : 'erreurs.serveur');
        }).catch(function () {
          b.disabled = false;
          b.innerHTML = texteBoutonPayer();
          montre('erreurs.reseau');
        });
      },
    };
  }

  // Le bloc « recevoir le rapport par e-mail », une fois payé.
  // Le PDF part tout seul aux adresses connues (création, acceptation de
  // l'invitation, reçu Stripe) : le bloc dit où il est parti ou où il
  // partira, et ne demande rien. Changer d'adresse reste possible, replié.
  function blocEmail(etat) {
    var r = etat.rapport || {};
    var dest = (r.envoiA || []).join(', ');
    var ligne = dest
      ? '<p class="bilan-texte bilan-email-etat">' + x(r.envoye ? 'rapport.ecran.envoyeA' : 'rapport.ecran.envoiA', { emails: dest }) + '</p>'
      : '<p class="bilan-texte bilan-email-etat">' + x('rapport.ecran.envoiSans') + '</p>';
    return '<div class="bilan-email-bloc"><h3 class="bilan-sous-titre">' + x('rapport.ecran.emailTitre') + '</h3>' + ligne +
      '<details class="bilan-email-autre"><summary>' + x('rapport.ecran.emailAutre') + '</summary>' +
      '<div class="bilan-email-ligne"><input id="bilan-email" class="bilan-input" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="' + x('paywall.emailPlaceholder') + '" value="' + esc(etat.moi.email || '') + '" aria-label="' + x('rapport.ecran.emailChamp') + '">' +
      bouton('email', x('rapport.ecran.emailBouton'), 'btn-outline') + '</div>' +
      '<p class="bilan-note" id="bilan-email-msg" aria-live="polite">' + x('rapport.ecran.emailAide') + '</p></details></div>';
  }
  function actionEmail(entree) {
    return function (b) {
      var champ = document.getElementById('bilan-email');
      var msg = document.getElementById('bilan-email-msg');
      var v = (champ.value || '').trim();
      if (!emailValide(v)) { msg.textContent = ins(remplir(tr('rapport.ecran.emailFaux', ''), {})); msg.className = 'bilan-note bilan-erreur-texte'; champ.focus(); return; }
      b.disabled = true;
      appel('email', { id: entree.id, jeton: entree.jeton, email: v }).then(function (r) {
        b.disabled = false;
        if (r.statut !== 200) { msg.textContent = ins(remplir(tr(r.json.erreur === 'email' ? 'rapport.ecran.emailFaux' : 'erreurs.serveur', ''), {})); msg.className = 'bilan-note bilan-erreur-texte'; return; }
        msg.textContent = ins(remplir(tr('rapport.ecran.emailOk', ''), {}));
        msg.className = 'bilan-note bilan-ok-texte';
      }).catch(function () { b.disabled = false; msg.textContent = ins(remplir(tr('erreurs.reseau', ''), {})); msg.className = 'bilan-note bilan-erreur-texte'; });
    };
  }

  function attente(entree, etat) {
    S = null;
    P = null;
    var autre = etat.autre.prenom;
    var paye = !!etat.paye;
    // L'autre n'a pas fini et peut répondre sur ce téléphone. Sur un seul
    // téléphone, le bouton pour le lui passer, et le titre dit qui a fini ;
    // chacun sur le sien, quand l'invitation est ici et qu'il ne l'a pas
    // encore ouverte, la même chose en second, s'il est à côté
    // (19 novembre 2026 : un couple côte à côte arrivait ici sans moyen de se
    // passer le téléphone).
    var ici = { id: entree.id, role: etat.role, entree: entree, autre: etat.autre };
    var o = etat.autre.fini ? null : autreIci(ici, etat);
    var tel = !!unTelDe(entree) || !!(o && o !== 'inviter');
    var html = carte(
      duo('joie', 'repos', 86, etat.moi.genre, etat.autre.genre) +
      '<h2 class="bilan-titre">' + (paye ? x('attente.payeTitre') : tel ? x('attente.titreNom', { moi: etat.moi.prenom }) : x('attente.titre')) + '</h2>' +
      '<p class="bilan-texte">' + x(paye ? 'attente.payeTexte' : 'attente.texte', { autre: autre }) + '</p>' +
      // On ne paie qu'une fois les deux séries finies (13 décembre 2026) :
      // l'attente ne montre plus l'offre, elle le dit.
      (paye ? '' : '<p class="bilan-note">' + x('attente.payerApres', { autre: autre }) + '</p>') +
      // Sur un seul téléphone, et s'il préfère le sien : l'écran du lien
      // (passerTelephone, son code et son lien).
      (o && tel ? '<div class="bilan-actions">' + bouton('tourAutre', x('attente.tourAutre', { autre: autre }), 'btn-cta btn-gradient') + '</div>' +
        '<div class="bilan-q-bas">' + bouton('sonTel', x('unTel.lienTitre', { autre: autre }), 'btn-link') + '</div>' : '') +
      // L'e-mail « rapport prêt » partira dès que l'autre aura fini.
      (!paye && etat.moi.prevenu && etat.moi.email ? '<p class="bilan-prevenu">' + x('attente.prevenu', { email: etat.moi.email, autre: autre }) + '</p>' : '') +
      blocAutre(entree, etat, !!(o && tel)) +
      (o === 'inviter' && !tel ? '<div class="bilan-untel"><p class="bilan-untel-titre">' + x('attente.iciTitre', { autre: autre }) + '</p>' +
        '<p class="bilan-note">' + x('attente.iciTexte', { autre: autre }) + '</p>' +
        bouton('tourAutre', x('attente.iciBouton', { autre: autre }), 'btn-outline') + '</div>' : '') +
      (paye ? blocEmail(etat) : '') +
      '<p class="bilan-note">' + x('attente.maj') + '</p>', 'bilan-attente') +
      carte('<div class="bilan-actions bilan-actions--gauche">' + bouton('revoir', x('attente.revoir'), 'btn-outline btn-sm') + '</div>' +
        '<p class="bilan-note">' + x('attente.revoirAide', { autre: autre }) + '</p>', 'bilan-carte--discrete');
    afficher(html);
    if (!paye) compterVue('attente_vue', { mode: etat.mode, id: entree.id });
    var actions = actionsOffre(entree, etat.mode);
    actions.renvoyer = function (b) {
      if (entree.invitation) return invitation(entree, etat);
      // Le lien de la création n'est pas sur cet appareil : un nouveau lien,
      // l'ancien ne marche plus (action `inviter`, 24 octobre 2026).
      b.disabled = true;
      appel('inviter', { id: entree.id, jeton: entree.jeton }).then(function (r) {
        b.disabled = false;
        if (r.statut !== 200 || !r.json.invitation) return;
        entree.invitation = r.json.invitation;
        entree.invitationNeuve = true;
        majEntree(entree.id, entree.role, { invitation: r.json.invitation });
        invitation(entree, etat);
      }).catch(function () { b.disabled = false; });
    };
    actions.relancer = function (b) { relancer(b, autre); };
    actions.revoir = function () { commencerSession(entree, etat, true); };
    actions.tourAutre = function () { ouvrirAutreIci(entree, etat); };
    actions.sonTel = function () { passerTelephone(entree, etat); };
    actions.email = actionEmail(entree);
    ACTIONS = actions;
    var verifier = function () {
      if (document.visibilityState !== 'visible') return;
      appel('etat', { id: entree.id, jeton: entree.jeton }).then(function (r) {
        if (r.statut !== 200 || !racine.querySelector('.bilan-attente')) return;
        var e = r.json;
        if (e.verrouille) return ouvrirResultat(entree);
        // On ne redessine pas sous les doigts de quelqu'un qui écrit.
        var actif = document.activeElement;
        if (actif && racine.contains(actif) && /INPUT|TEXTAREA/.test(actif.tagName)) return;
        if (e.autre.repondu !== etat.autre.repondu || e.autre.rejoint !== etat.autre.rejoint || e.paye !== etat.paye) attente(entree, e);
      }).catch(function () {});
    };
    minuteur = setInterval(verifier, 15000);
    verifAttente = verifier;
  }
  // Au retour sur l'onglet, l'écran d'attente regarde tout de suite.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && verifAttente) verifAttente();
  });

  // Un petit message à l'autre, sans lien : il reprend sur son téléphone.
  function relancer(b, autre) {
    var message = remplir(tr('attente.relanceMessage', ''), { autre: autre });
    if (navigator.share) {
      navigator.share({ text: message }).catch(function () {});
      return;
    }
    copier(message, b);
  }

  // ── Le résultat ─────────────────────────────────────────────────────────

  function ouvrirResultat(entree, message) {
    S = null;
    P = null;
    chargement();
    appel('resultat', { id: entree.id, jeton: entree.jeton }).then(function (r) {
      if (r.statut === 404) { oublier(entree.id, entree.role); return messageErreur('introuvable', accueil); }
      if (r.statut === 402) {
        // Pas encore payé : l'offre, seule. Si l'un des deux n'a pas fini, on
        // repart de l'état (questions ou attente).
        if (!r.json.deuxFinis) return ouvrir(entree);
        majEntree(entree.id, entree.role, { statut: 'pret' });
        return aDebloquer(entree, r.json, message);
      }
      if (r.statut === 409) return ouvrir(entree);
      if (r.statut !== 200) return messageErreur(r.json.erreur, function () { ouvrirResultat(entree, message); });
      majEntree(entree.id, entree.role, { statut: 'resultat' });
      rapport(entree, r.json, message);
    }).catch(function () { messageErreur('reseau', function () { ouvrirResultat(entree, message); }); });
  }

  // Les deux ont fini, rien n'est payé : un seul écran, l'offre.
  function aDebloquer(entree, res, message) {
    MODE = res.mode === 'solo' ? 'solo' : 'duo';
    FORMULE = formuleDe(res.formule);
    if (FORMULE) return aDebloquerSerie(entree, res, message);
    var moi = res.role === 'a' ? res.a : res.b;
    var autre = res.role === 'a' ? res.b : res.a;
    var etat = {
      paiementOuvert: res.paiementOuvert, paiementTest: res.paiementTest, promo: res.promo || null, prix: res.prix, region: res.region || null,
      offre: res.offre || null,
      moi: { prenom: moi.prenom, genre: moi.genre, email: res.moiEmail || null }, autre: { prenom: autre.prenom, genre: autre.genre },
    };
    var ap = res.apercu || null;
    // Le nombre de questions de chacun (100 pour tout le monde), pour « une
    // question sur 100 » et « il vous reste 99 réponses de X ».
    var total = 0;
    try { total = res.situation ? C.progression(res.situation, {}).total : 0; } catch (e) { total = 0; }
    var extrait = ap && MODE !== 'solo' ? blocExtrait(ap, moi, autre, res.role, total) : '';
    afficher(
      (message ? carte('<p class="bilan-alerte bilan-alerte--doux">' + message + '</p>') : '') +
      offre(etat, true,
        '<p class="bilan-pret-sur">' + x('rapport.surtitre') + '</p>' +
        '<h2 class="bilan-titre bilan-pret-titre">' + x('paywall.pretTitre', { moi: moi.prenom, autre: autre.prenom }) + '</h2>' +
        (ap ? blocApercu(ap, autre.prenom) + extrait + blocPoints(ap, autre.prenom, !!extrait, total) : '<p class="bilan-offre-intro">' + x('paywall.introPret', { autre: autre.prenom }) + '</p>')));
    compterVue('offre_vue', { mode: MODE, id: entree.id, cle: res.region || '' });
    ACTIONS = actionsOffre(entree, MODE);
    surveillerColle();
    surveillerAchat(entree, MODE);
    suivreOffre(entree);
  }

  // Pendant l'offre personnelle, l'écran « rapport prêt » compte sa visite
  // (offre_perso_vue) et tient la pastille à l'heure ; à la fin de l'offre,
  // il se redessine avec le prix habituel (le serveur ne donne plus l'offre).
  // Jamais sous les doigts de quelqu'un qui écrit : on attend le passage
  // suivant. Sans offre à l'écran, voir surveillerRetour.
  function suivreOffre(entree) {
    if (!regionOffre || !regionOffre.offre) return surveillerRetour(entree);
    compterVue('offre_perso_vue', { mode: MODE, id: entree.id, formule: FORMULE });
    var maj = function () {
      if (!racine.querySelector('[data-offre-reste]')) return;
      var reste = finOffre - Date.now();
      if (reste <= 0) {
        var actif = document.activeElement;
        if (actif && racine.contains(actif) && /INPUT|TEXTAREA/.test(actif.tagName) && actif.type !== 'checkbox') return;
        arreterMinuteur();
        return ouvrirResultat(entree);
      }
      var t = tempsOffre(reste);
      racine.querySelectorAll('[data-offre-reste]').forEach(function (el) { if (el.textContent !== t) el.textContent = t; });
    };
    minuteur = setInterval(maj, 20000);
    verifAttente = maj;
  }

  // Sans offre à l'écran (4 décembre 2026) : un onglet resté ouvert sur
  // l'écran « prêt », où l'on revient une demi-heure plus tard ou plus, est
  // un retour. La page redemande l'écran au serveur, qui ouvre l'offre si le
  // rapport est prêt depuis une heure (six jusqu'au 7 décembre 2026 ;
  // serveur.mjs, ouvrirOffre), et ne le
  // redessine que si l'offre s'est ouverte, ou si le rapport a été payé
  // entre-temps (par l'autre, à deux). Au plus une demande par demi-heure ;
  // jamais sous les doigts de quelqu'un qui écrit.
  var RETOUR_ONGLET_MS = 30 * 60e3;
  function surveillerRetour(entree) {
    var vu = Date.now();
    verifAttente = function () {
      if (Date.now() - vu < RETOUR_ONGLET_MS) return;
      vu = Date.now();
      appel('resultat', { id: entree.id, jeton: entree.jeton }).then(function (r) {
        if (!racine.querySelector('#bilan-achat')) return;
        var actif = document.activeElement;
        if (actif && racine.contains(actif) && /INPUT|TEXTAREA/.test(actif.tagName) && actif.type !== 'checkbox') return;
        if (r.statut === 200) return ouvrirResultat(entree);
        if (r.statut === 402 && r.json.deuxFinis && r.json.offre && !r.json.paye) aDebloquer(entree, r.json);
      }).catch(function () {});
    };
  }

  // ── Le point : l'écran « votre point est prêt » ─────────────────────────
  // Ce qui est gratuit (C.apercuPoint, rien d'autre ne quitte le serveur) :
  // l'état de la relation, le climat, combien de signaux et de besoins en
  // manque, le style d'attachement, et, si les réponses parlent de peur ou
  // de violence, les numéros d'aide en premier. Le nom des signaux, les
  // besoins un par un, le plan et le reste sont dans le rapport.
  function blocApercuPoint(ap, moi, autre) {
    var acc = function (t) { return esc(ins(C.remplir(C.accorder(String(t || ''), moi.genre), { autre: autre.prenom }))); };
    var etatTitre = lireTexte(QP && QP.rapport, 'etats.' + ap.etat + '.titre');
    var style = lireTexte(QP && QP.rapport, 'styles.' + ap.attachement + '.titre');
    var secu = '';
    if (ap.securite === 'alerte' || ap.securite === 'vigilance') {
      var numeros = tr('paywall.numeros', []);
      secu = '<div class="bilan-pret-secu" role="note">' +
        (ap.securite === 'alerte' ? '<p class="bilan-pret-secu-titre">' + x('paywall.securiteTitre') + '</p>' : '') +
        '<p>' + acc(tr(ap.securite === 'alerte' ? 'paywall.alerte' : 'paywall.vigilance', '')) + '</p>' +
        (Array.isArray(numeros) && numeros.length ? '<ul class="bilan-pret-numeros">' + numeros.map(function (n) { return '<li>' + esc(ins(n)) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }
    var nb = function (n, cle) { return x('paywall.tuiles.' + cle + (n === 0 ? '0' : n === 1 ? 'Un' : 'N')); };
    var tuiles = [
      ['climat', esc(nombre(ap.climat)) + '<span class="bilan-tuile-pc">' + (LANG === 'nl' || LANG === 'ja' ? '%' : '\u00a0%') + '</span>', x('paywall.tuiles.climat')],
      ['signaux', esc(nombre(ap.signaux)), nb(ap.signaux, 'signaux')],
      ['manques', esc(nombre(ap.manques)), nb(ap.manques, 'manques')],
      ['attachement', acc(style), x('paywall.tuiles.attachement')],
    ];
    // En cas d'alerte, l'encadré de sécurité dit déjà l'état (« Votre
    // sécurité d'abord ») : la pastille ne le répète pas.
    return secu +
      (ap.etat === 'securite' ? '' : '<div class="bilan-pret-etat bilan-pret-etat--' + esc(ap.etat) + '"><p class="bilan-pret-etat-lib">' + x('paywall.etat') + '</p>' +
      '<p class="bilan-pret-etat-titre">' + acc(etatTitre) + '</p></div>') +
      '<div class="bilan-tuiles bilan-tuiles--point">' + tuiles.map(function (t) {
        return '<div class="bilan-tuile bilan-tuile--' + t[0] + '"><span class="bilan-tuile-n">' + t[1] + '</span><span class="bilan-tuile-l">' + t[2] + '</span></div>';
      }).join('') + '</div>';
  }
  // Le bilan célibataire : le profil par son nom, trois jauges et le nombre
  // de freins (C.apercuCelib). Ce que le profil veut dire, le nom des freins
  // et le plan sont dans le rapport.
  function blocApercuCelib(ap, moi) {
    var titre = lireTexte(QP && QP.rapport, 'profils.' + ap.profil + '.titre');
    var acc = function (t) { return esc(ins(C.accorder(String(t || ''), moi.genre))); };
    var pc = LANG === 'nl' || LANG === 'ja' ? '%' : '\u00a0%';
    var jauge = function (cle, v) {
      return '<div class="bilan-jauge bilan-jauge--' + cle + '"><p class="bilan-jauge-tete"><span>' + acc(lireTexte(QP && QP.rapport, 'essentiel.' + cle)) + '</span><strong>' + esc(nombre(v)) + pc + '</strong></p>' +
        '<div class="bilan-jauge-piste" aria-hidden="true"><span style="width:' + Math.max(3, Math.min(100, v)) + '%"></span></div></div>';
    };
    return '<div class="bilan-pret-etat bilan-pret-etat--celib"><p class="bilan-pret-etat-lib">' + x('paywall.etat') + '</p>' +
      '<p class="bilan-pret-etat-titre">' + acc(titre) + '</p></div>' +
      '<div class="bilan-jauges">' + jauge('place', ap.place) + jauge('confiance', ap.confiance) + jauge('occasions', ap.occasions) + '</div>' +
      '<p class="bilan-jauges-freins">' + x('paywall.freins' + (ap.freins === 0 ? '0' : ap.freins === 1 ? 'Un' : 'N'), { n: nombre(ap.freins) }) + '</p>';
  }
  // Ce que le rapport dit en plus, sous un cadenas.
  function blocVerrou(ap, autre) {
    var liste = tr(ap && ap.securite === 'alerte' ? 'paywall.verrouSecurite' : 'paywall.verrou', []);
    return '<div class="bilan-inclus bilan-verrou"><p class="bilan-pret-quoi">' + x('paywall.accroche', { autre: autre }) + '</p>' +
      '<h3 class="bilan-inclus-titre">' + x('paywall.verrouTitre') + '</h3>' +
      '<ul class="bilan-verrou-liste">' + (Array.isArray(liste) ? liste : []).map(function (t) {
        return '<li>' + CADENAS + '<span>' + esc(ins(remplir(t, { autre: autre }))) + '</span></li>';
      }).join('') + '</ul></div>';
  }
  // Le sommaire : la couverture à son prénom et les chapitres, dans l'ordre
  // du rapport (C.chapitresPoint).
  var apercuOffre = null;
  function sommaireSerie(etat) {
    var ap = apercuOffre || {};
    var cles = FORMULE === 'celib' ? C.chapitresCelib(ap.priorite || 'profil', !!ap.histoires)
      : C.chapitresPoint(ap.priorite || 'etat', ap.securite === 'alerte');
    var titre = function (k) { return esc(ins(C.accorder(String(lireTexte(QP && QP.rapport, 'chapitres.' + k) || k), etat.moi.genre))); };
    var couv = '<div class="bilan-couv bilan-couv--point" aria-hidden="true"><p class="bilan-couv-de">' + esc(ins(lireTexte(QP && QP.rapport, 'surtitre') || '')) + '</p>' +
      '<p class="bilan-couv-noms">' + esc(etat.moi.prenom) + '</p>' +
      '<p class="bilan-couv-marque">Quiz Couple</p></div>';
    return '<h3 class="bilan-sous-titre">' + x('paywall.sommaire') + '</h3><div class="bilan-sommaire">' + couv +
      '<ol class="bilan-sommaire-liste">' + cles.map(function (k, i) {
        return '<li><span class="bilan-sommaire-num">' + (i < 9 ? '0' : '') + (i + 1) + '</span><span>' + titre(k) + '</span></li>';
      }).join('') + '</ol></div>';
  }
  function aDebloquerSerie(entree, res, message) {
    chargement();
    preparerSerie().then(function () {
      var moi = res.a;
      var autre = res.b || res.a;
      var ap = apercuOffre = res.apercu || null;
      var alerte = !!(ap && ap.securite === 'alerte');
      var etat = {
        paiementOuvert: res.paiementOuvert, paiementTest: res.paiementTest, promo: null, prix: res.prix, region: res.region || null,
        offre: res.offre || null,
        moi: { prenom: moi.prenom, genre: moi.genre, email: res.moiEmail || null }, autre: { prenom: autre.prenom, genre: autre.genre },
        // Pas de barre collée qui pousse à payer quand les réponses parlent
        // de violence : les numéros d'aide passent d'abord.
        sansColle: alerte,
      };
      afficher(
        (message ? carte('<p class="bilan-alerte bilan-alerte--doux">' + message + '</p>') : '') +
        offre(etat, true,
          '<p class="bilan-pret-sur">' + esc(ins(lireTexte(QP && QP.rapport, 'surtitre') || '')) + '</p>' +
          '<h2 class="bilan-titre bilan-pret-titre">' + x('paywall.pretTitre', { moi: moi.prenom }) + '</h2>' +
          (ap ? (FORMULE === 'celib' ? blocApercuCelib(ap, moi) : blocApercuPoint(ap, moi, autre)) + blocVerrou(ap, autre.prenom) : '')));
      compterVue('offre_vue', { mode: 'solo', id: entree.id, cle: res.region || '', formule: FORMULE });
      ACTIONS = actionsOffre(entree, 'solo');
      surveillerColle();
      surveillerAchat(entree, 'solo');
      suivreOffre(entree);
    }).catch(function () { messageErreur('reseau', function () { aDebloquerSerie(entree, res, message); }); });
  }

  function retourPaiement(id, session) {
    var entree = entreeDe(id);
    nettoyerUrl();
    if (!entree) return accueil();
    afficher(carte('<p class="bilan-centre">' + x('paiement.verification') + '</p>', 'bilan-chargement'));
    var essais = 0;
    var essai = function () {
      appel('verifier', { id: id, jeton: entree.jeton, session: session }).then(function (r) {
        if (r.statut === 200 && r.json.paye) return ouvrirResultat(entree, x('paiement.ok'));
        if (++essais < 8) {
          afficher(carte('<p class="bilan-centre">' + x('paiement.attente') + '</p>', 'bilan-chargement'));
          return setTimeout(essai, 2500);
        }
        ouvrirResultat(entree, x('paiement.erreur'));
      }).catch(function () {
        if (++essais < 8) return setTimeout(essai, 3000);
        ouvrirResultat(entree, x('paiement.erreur'));
      });
    };
    essai();
  }

  // ── Le rapport ──────────────────────────────────────────────────────────
  // Le même gabarit que le PDF (window.QCBilanRapport, construit depuis
  // supabase/functions/_shared/bilan/rapport.mjs), en version écran.

  function feuilleRapport() {
    if (document.getElementById('bilan-rapport-css')) return;
    var l = document.createElement('link');
    l.id = 'bilan-rapport-css';
    l.rel = 'stylesheet';
    l.href = '/css/bilan-rapport.css' + (window.__QCV ? '?v=' + window.__QCV : '');
    document.head.appendChild(l);
  }

  // Les personnages de la charte (/js/mascottes.js, chargé par la page) pour
  // la couverture, les ouvertures et la fin du rapport ; sans eux, le rapport
  // se dessine sans personnages. Jamais déguisés : c'est un document.
  function optionsRapport() {
    var o = { format: 'ecran' };
    if (typeof window.mascotte === 'function' && window.POSES_MASCOTTES) {
      o.mascotte = window.mascotte;
      o.poses = window.POSES_MASCOTTES;
    }
    return o;
  }

  function rapport(entree, res, message) {
    MODE = res.mode === 'solo' ? 'solo' : 'duo';
    FORMULE = formuleDe(res.formule);
    feuilleRapport();
    if (FORMULE) {
      // Le gabarit du point et ses textes arrivent à la demande.
      chargement();
      Promise.all([preparerSerie(), scriptRapportSerie()]).then(function () {
        var corps, g = gabaritSerie();
        try {
          corps = window[g.nom][g.html](res, QP, optionsRapport()).html;
        } catch (e) {
          return messageErreur('serveur', function () { ouvrirResultat(entree, message); });
        }
        afficherRapport(entree, res, message, corps);
      }).catch(function () { messageErreur('reseau', function () { ouvrirResultat(entree, message); }); });
      return;
    }
    var R = window.QCBilanRapport;
    if (!R) return messageErreur('serveur', function () { ouvrirResultat(entree, message); });
    var corps;
    try {
      corps = R.rapportHtml(res, T, Q, optionsRapport()).html;
    } catch (e) {
      return messageErreur('serveur', function () { ouvrirResultat(entree, message); });
    }
    afficherRapport(entree, res, message, corps);
  }

  // Autour du rapport : le PDF, l'adresse où il part, et la suppression.
  function afficherRapport(entree, res, message, corps) {
    var r = res.rapport || {};
    var etatPdf = r.pret ? '' : '<p class="bilan-note" id="bilan-pdf-etat">' + x(r.statut === 'erreur' ? 'rapport.ecran.pdfErreur' : 'rapport.ecran.pdfPrepa') + '</p>';
    var etatEmail = { rapport: r, moi: { email: res.moiEmail || null } };
    afficher(
      (message ? carte('<p class="bilan-alerte bilan-alerte--doux">' + message + '</p>') : '') +
      carte('<div class="bilan-rapport-barre">' +
        '<div class="bilan-actions bilan-actions--gauche">' + bouton('pdf', x('rapport.ecran.telecharger')) + '</div>' + etatPdf +
        '</div>' + blocEmail(etatEmail), 'bilan-rapport-outils') +
      '<div class="bilan-rapport">' + corps + '</div>' +
      carte('<p class="bilan-note">' + x('rapport.ecran.garde') + '</p>' +
        '<div class="bilan-actions bilan-actions--gauche">' + bouton('supprimer', x('rapport.ecran.supprimer'), 'btn-outline btn-sm') + '</div>' +
        '<p class="bilan-note">' + x('rapport.ecran.supprimerAide') + '</p>', 'bilan-carte--discrete'),
      !!message);
    if (pdfDemande) {
      // Une seule fois : revenir sur la page ne relance pas le téléchargement.
      pdfDemande = false;
      if (r.pret) setTimeout(function () {
        var b = racine.querySelector('[data-action="pdf"]');
        if (b && ACTIONS.pdf) ACTIONS.pdf(b);
      }, 300);
    }
    ACTIONS = {
      pdf: function (b) {
        b.disabled = true;
        appel('pdf', { id: entree.id, jeton: entree.jeton }).then(function (rr) {
          b.disabled = false;
          if (rr.statut === 200 && rr.json.pret && rr.json.url) { location.href = rr.json.url; return; }
          var z = document.getElementById('bilan-pdf-etat');
          if (!z) {
            z = document.createElement('p');
            z.className = 'bilan-note';
            z.id = 'bilan-pdf-etat';
            b.parentNode.parentNode.appendChild(z);
          }
          z.textContent = ins(remplir(tr(rr.json.statut === 'erreur' ? 'rapport.ecran.pdfErreur' : 'rapport.ecran.pdfPrepa', ''), {}));
        }).catch(function () { b.disabled = false; });
      },
      email: actionEmail(entree),
      supprimer: function (b) {
        confirmerDeuxFois(b, x('rapport.ecran.supprimerConfirmer'), function () {
          b.disabled = true;
          appel('supprimer', { id: entree.id, jeton: entree.jeton }).then(function (rr) {
            if (rr.statut !== 200) { b.disabled = false; return; }
            oublier(entree.id);
            afficher(carte('<p class="bilan-texte">' + x('rapport.ecran.supprime') + '</p>' +
              '<div class="bilan-actions">' + bouton('accueil', x('attente.accueil'), 'btn-outline') + '</div>'));
          }).catch(function () { b.disabled = false; });
        });
      },
    };
  }

  // ── Le mode focus ───────────────────────────────────────────────────────
  // La page est d'abord une présentation. Dès que quelqu'un commence, ou
  // arrive par un lien, l'application prend toute la place : la
  // présentation est masquée, le bouton « retour » du navigateur la rend.

  var enFocus = false;
  function focus(oui, sansHistorique) {
    if (oui === enFocus) return;
    enFocus = oui;
    document.body.classList.toggle('bilan-focus', oui);
    if (oui && !sansHistorique) {
      try { history.pushState({ bilanFocus: true }, '', location.pathname); } catch (e) { /* rien */ }
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', function () {
    if (!enFocus) return;
    S = null;
    P = null;
    arreterMinuteur();
    focus(false, true);
    repriseSurLaPage();
  });
  function quitterFocus() {
    if (!enFocus) return;
    if (history.state && history.state.bilanFocus) { history.back(); return; }
    focus(false, true);
    repriseSurLaPage();
  }

  // La source de la visite, gardée le temps de la session pour la création
  // de l'évaluation. Elle arrive avec le clic sur un lien du site
  // (data-bilan-src, rangé par audience.js dans qc-bilan-clic), ou par
  // l'adresse pour les liens écrits avant le 20 octobre 2026 et ceux partis
  // ailleurs (?src=, ?mode=). L'adresse est alors nettoyée tout de suite :
  // l'adresse d'une page ne porte jamais de source (voir audience.js).
  var srcVisite = null;
  var CLE_SRC = 'qc-bilan-src' + (PRODUIT ? '-' + PRODUIT : '');
  function arrivee(query) {
    var src = query.get('src'), mode = query.get('mode'), clic = null;
    try {
      clic = JSON.parse(localStorage.getItem('qc-bilan-clic') || 'null');
      localStorage.removeItem('qc-bilan-clic');
    } catch (e) { clic = null; }
    var age = clic && typeof clic.t === 'number' ? Date.now() - clic.t : -1;
    if (age >= 0 && age < 10 * 60 * 1000) {
      src = src || clic.s;
      mode = mode || clic.m;
    }
    if (src && /^[a-z0-9-]{1,40}$/.test(src)) {
      srcVisite = src;
      try { sessionStorage.setItem(CLE_SRC, src); } catch (e) { /* rien */ }
    }
    if (mode === 'solo' || mode === 'duo') modeDemande = mode;
    if (query.has('src') || query.has('mode')) {
      var reste = new URLSearchParams(location.search);
      reste.delete('src');
      reste.delete('mode');
      reste = reste.toString();
      try { history.replaceState(history.state, '', location.pathname + (reste ? '?' + reste : '') + location.hash); } catch (e) { /* rien */ }
    }
  }
  function source() {
    try { return sessionStorage.getItem(CLE_SRC) || srcVisite || 'direct'; } catch (e) { return srcVisite || 'direct'; }
  }
  // La page, le bouton « Commencer » et chaque écran du parcours, comptés une
  // fois par visite (21 octobre 2026 : le bouton l'était à chaque clic, 240
  // clics pour beaucoup moins de personnes). `mode` ajoute le compte seul(e),
  // `cle` la cause d'une erreur du départ, `id` limite à une évaluation.
  function compterVue(quoi, o) {
    o = o || {};
    // Sur la page du bilan célibataire, tout se compte sous son nom.
    var formule = PRODUIT || (o.formule === 'point' ? 'point' : null);
    var cle = 'qc-bilan-' + quoi + (formule ? '-' + formule : '') + (o.cle ? '-' + o.cle : '') + (o.id ? '-' + o.id : '');
    try {
      if (sessionStorage.getItem(cle)) return;
      sessionStorage.setItem(cle, '1');
    } catch (e) { /* rien */ }
    try { if (localStorage.getItem('qc-no-track')) return; } catch (e) { /* rien */ }
    if (navigator.webdriver) return;
    var corps = { quoi: quoi, src: source() };
    if (o.mode === 'solo' || o.mode === 'duo') corps.mode = o.mode;
    if (o.cle) corps.cle = o.cle;
    if (formule) corps.formule = formule;
    appel('vue', corps).catch(function () {});
  }

  // Le bandeau « reprendre » en haut de la présentation, pour un bilan déjà
  // commencé sur cet appareil.
  function repriseSurLaPage() {
    var zone = document.getElementById('bilan-reprise');
    if (!zone) return;
    var liste = lireMiennes();
    if (!liste.length) { zone.hidden = true; zone.innerHTML = ''; return; }
    var e = liste[0];
    // Un couple sur ce téléphone : leurs deux prénoms.
    var o = e.mode === 'solo' ? null : entreeRole(e.id, roleAutre(e.role));
    var a = o && e.role !== 'a' ? o : e;
    var rapport = e.statut === 'resultat' || !!(o && o.statut === 'resultat');
    var texte = o ? x(rapport ? 'accueil.repriseRapportDeux' : 'accueil.repriseDeux', { moi: a.moi || '', autre: a.autre || '' })
      : x(rapport ? 'accueil.repriseRapport' : 'accueil.reprise', { autre: e.autre || '' });
    zone.innerHTML = '<p>' + texte + '</p>' +
      '<button type="button" class="btn btn-cta btn-gradient btn-sm" data-bilan-reprendre>' + x(rapport ? 'accueil.voir' : 'accueil.reprendre') + '</button>';
    zone.hidden = false;
  }

  // Commencer d'une façon donnée (à deux, seul(e)) : le clic compté, puis la
  // création, sans passer par les évaluations de l'appareil.
  function commencer(m) {
    compterVue('cta', { mode: m });
    focus(true);
    modeDemande = m;
    brouillon = null;
    chargement();
    preparer().then(function () { creation(); }).catch(function () { messageErreur('reseau'); });
  }

  document.addEventListener('click', function (ev) {
    var go = ev.target.closest('[data-bilan-commencer]');
    if (go) {
      ev.preventDefault();
      var m = go.getAttribute('data-bilan-commencer');
      // Un bouton qui dit la façon de faire (à deux, seul(e)) mène droit à
      // la création ; le bouton générique passe par les évaluations de
      // l'appareil.
      if (m === 'solo' || m === 'duo') { commencer(m); return; }
      compterVue('cta', { mode: modeDemande });
      focus(true);
      accueil();
      return;
    }
    if (ev.target.closest('[data-bilan-reprendre]')) {
      ev.preventDefault();
      focus(true);
      chargement();
      preparer().then(function () {
        // Une seule évaluation sur l'appareil (deux entrées pour un couple
        // sur un seul téléphone) : elle s'ouvre tout de suite.
        var ids = lireMiennes().map(function (e) { return e.id; }).filter(function (v, i, t) { return t.indexOf(v) === i; });
        if (ids.length === 1) ouvrir(entreeAOuvrir(ids[0])); else accueil();
      }).catch(function () { messageErreur('reseau'); });
      return;
    }
    if (ev.target.closest('[data-bilan-quitter]')) {
      ev.preventDefault();
      quitterFocus();
    }
  });

  demarrer();
})();
