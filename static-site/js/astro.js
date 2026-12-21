/* Le thème astral de couple : la page de vente, l'aperçu du ciel, le
 * paiement et l'arrivée du rapport.
 *
 * - Ce que la carte d'une entrée a laissé au clic (js/astro-carte.js,
 *   qc-astro-couple, 24 heures) : les prénoms et les signes du test des
 *   signes, les dates et les signes de la date de naissance et des signes
 *   chinois. Les prénoms qui manquent et les genres viennent des prénoms
 *   gardés du site (qc-joueurs). Sans rien, la page parle à « Vous » et
 *   « Votre moitié ».
 * - D'où vient la visite : la carte touchée (qc-astro-clic, 30 minutes, lu
 *   une fois puis gardé pour l'onglet), qui donne page_vue_<source> et la
 *   source de la commande.
 * - La scène (js/astro-scene.js) avance avec le défilement ; ce fichier fait
 *   apparaître ses légendes au bon moment.
 * - Les dates de naissance donnent tout de suite le ciel du couple
 *   (js/astro-ciel.js, le même calcul que la fonction serveur) : la roue, le
 *   profil, puis trois blocs (les astres de chacun, les six domaines, les
 *   douze mois) qui montrent un résultat et disent ce que le rapport en
 *   explique. Le reste du rapport est payant.
 * - Le paiement : action `creer` puis `payer` de la fonction `astro`, page de
 *   Stripe ; au retour (?paiement=…&r=…), `verifier`, puis le rapport.
 * - Le rapport s'ouvre aussi par son lien (#r=<id>&t=<jeton>), celui de
 *   l'e-mail : js/astro-rapport.js le dessine.
 */
(function () {
  'use strict';
  var CFG = window.QC_ASTRO || {};
  var T = CFG.textes || {};
  var page = document.getElementById('as-page');
  if (!page) return;

  // Le rapport s'ouvre dès l'arrivée (retour de Stripe, lien de l'e-mail) :
  // la page de vente ne s'affiche pas et la scène ne se monte pas.
  var arrivee = (function () {
    var h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search);
    return { id: h.get('r') || q.get('r'), jeton: h.get('t'), paiement: q.get('paiement'), annule: q.get('annule') };
  })();
  var modeRapport = !!(arrivee.id && (arrivee.jeton || arrivee.paiement));
  // L'en-tête est posé sur le haut de la scène (themeAstral.css) ; sans scène
  // (rapport, version fixe), il reprend sa place dans la page.
  function enFlux() { document.body.classList.add('as-en-flux'); }
  if (modeRapport) { page.classList.add('as-mode-rapport'); enFlux(); }

  var SIGNES = ['belier', 'taureau', 'gemeaux', 'cancer', 'lion', 'vierge', 'balance', 'scorpion', 'sagittaire', 'capricorne', 'verseau', 'poissons'];
  var GLYPHES = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  var ELEMENTS = ['feu', 'terre', 'air', 'eau'];
  var CLE_COUPLE = 'qc-astro-couple', CLE_COMMANDES = 'qc-astro-commandes', CLE_SAISIE = 'qc-astro-saisie';

  function lireT(chemin, defaut) {
    var o = T;
    var k = chemin.split('.');
    for (var i = 0; i < k.length; i++) { if (o == null) return defaut; o = o[k[i]]; }
    return o == null ? defaut : o;
  }
  // {{k}} remplacé par v[k] ; en français, « de » et « que » devant une
  // valeur qui commence par une voyelle s'élident (« la Lune d'Inès »), même
  // quand la valeur est en gras (<b>Inès</b>).
  var VOYELLE = /^(?:<[^>]+>)*[aeiouyàâäéèêëîïôöùûüÿœæ]/i;
  // En espagnol, « y » devient « e » devant un son « i » (« Lucía e Inés ») ;
  // en italien, « e » devient « ed » devant un « e » (le même choix que
  // conjonction.mjs de la fonction astro).
  function conjonction(mot, x) {
    var nu = String(x).replace(/<[^>]+>/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (CFG.lang === 'es' && (mot === 'y' || mot === 'Y')) return /^h?i(?!e)/i.test(nu) ? (mot === 'Y' ? 'E' : 'e') : mot;
    // langues: sans-nl, sans-ja (« ed » devant un « e » n'existe qu'en italien)
    if (CFG.lang === 'it' && (mot === 'e' || mot === 'E')) return /^e/i.test(nu) ? mot + 'd' : mot;
    return mot;
  }
  function remplace(s, v, vide) {
    return String(s || '').replace(/(^|[^A-Za-zÀ-ÖØ-öø-ÿ])(de|De|que|Que|y|Y|e|E) \{\{(\w+)\}\}|\{\{(\w+)\}\}/g, function (t, avant, mot, k1, k2) {
      if (k2) return v[k2] != null ? v[k2] : (vide ? '' : t);
      var x = v[k1];
      if (x == null) return vide ? avant + mot + ' ' : t;
      if (/^(de|De|que|Que)$/.test(mot)) return avant + (CFG.lang === 'fr' && VOYELLE.test(String(x)) ? mot.slice(0, -1) + "'" + x : mot + ' ' + x);
      return avant + conjonction(mot, x) + ' ' + x;
    });
  }
  function tpl(s, v) { return remplace(s, v, true); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function majuscule(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function lireJSON(cle) { try { return JSON.parse(localStorage.getItem(cle) || 'null'); } catch (e) { return null; } }
  function ecrireJSON(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } }
  function prixTexte(c) {
    var n = (c / 100).toFixed(2);
    // « €4.90 » en anglais et en japonais, « € 4,90 » en néerlandais,
    // « 4,90 € » ailleurs, comme le gabarit.
    if (CFG.lang === 'en' || CFG.lang === 'ja') return '€' + n;
    return CFG.lang === 'nl' ? '€ ' + n.replace('.', ',') : n.replace('.', ',') + ' €';
  }

  // ── Qui sont les deux personnes ─────────────────────────────
  function prenomPropre(p) { return String(p || '').replace(/\s+/g, ' ').trim().slice(0, 30); }
  function dateIso(d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + 'T00:00:00Z')) ? d : ''; }
  var couple = (function () {
    var c = lireJSON(CLE_COUPLE);
    var frais = c && c.t && Date.now() - c.t < 86400000;
    // Les prénoms gardés du site : le rang 0 tient le téléphone (« Vous »),
    // le rang 1 est son ou sa partenaire.
    var j = lireJSON('qc-joueurs');
    var joueurs = j && j.t && Date.now() - j.t < 86400000 && Array.isArray(j.j) ? j.j : [];
    function personne(i, qui) {
      var src = frais && c[qui] ? c[qui] : {};
      var g = joueurs[i] && joueurs[i].g;
      var nomJ = joueurs[i] && prenomPropre(joueurs[i].n);
      var prenom = prenomPropre(src.prenom) || nomJ || '';
      return {
        prenom: prenom,
        date: dateIso(src.date),
        signe: SIGNES.indexOf(src.signe) >= 0 ? src.signe : (qui === 'a' ? 'poissons' : 'lion'),
        genre: nomJ && prenom && nomJ.toLowerCase() === prenom.toLowerCase() && (g === 'femme' || g === 'homme') ? (g === 'femme' ? 'f' : 'm') : null
      };
    }
    return { a: personne(0, 'a'), b: personne(1, 'b') };
  })();
  // D'où vient la visite : la carte touchée sur un test, un outil ou un
  // article (js/astro-carte.js), lue une fois puis gardée pour l'onglet.
  var SOURCES = ['test', 'date', 'chinois', 'article'];
  var source = (function () {
    var s = '', m = lireJSON('qc-astro-clic');
    if (m && m.t && Date.now() - m.t < 30 * 60000 && SOURCES.indexOf(m.src) >= 0) s = m.src;
    try { localStorage.removeItem('qc-astro-clic'); } catch (e) { /* rien */ }
    try {
      if (s) sessionStorage.setItem('qc-astro-src', s);
      else if (SOURCES.indexOf(sessionStorage.getItem('qc-astro-src')) >= 0) s = sessionStorage.getItem('qc-astro-src');
    } catch (e) { /* navigation privée */ }
    return s;
  })();
  var inconnuA = lireT('scene.inconnu.a', ''), inconnuB = lireT('scene.inconnu.b', '');
  function nomDe(qui) { return couple[qui].prenom || (qui === 'a' ? inconnuA : inconnuB); }

  // ── Les textes de la scène ──────────────────────────────────
  function remplir() {
    page.querySelectorAll('[data-nom]').forEach(function (el) { el.textContent = nomDe(el.getAttribute('data-nom')); });
    ['a', 'b'].forEach(function (qui) {
      var s = couple[qui].signe, i = SIGNES.indexOf(s);
      var S = lireT('signes.' + s, {}), E = lireT('elements.' + ELEMENTS[i % 4], {});
      var set = function (cle, v) { var el = page.querySelector('[data-texte="' + cle + '"]'); if (el) el.textContent = v; };
      set('kicker-' + qui, tpl(lireT('scene.personne.kicker', ''), { du: S.du || '' }));
      set('signe-' + qui, (S.nom || '') + ' · ' + tpl(lireT('scene.personne.element', ''), { de: E.de || '' }));
      set('ligne-' + qui, S.ligne || '');
      var g = page.querySelector('[data-glyphe="' + qui + '"]');
      if (g) g.textContent = GLYPHES[i] + '︎';
    });
    var ia = SIGNES.indexOf(couple.a.signe), ib = SIGNES.indexOf(couple.b.signe);
    var ea = ELEMENTS[ia % 4], eb = ELEMENTS[ib % 4];
    var titre, texte;
    if (ea === eb) {
      titre = tpl(lireT('scene.elements.titreMeme', ''), { de: lireT('elements.' + ea + '.de', '') });
      texte = lireT('scene.elements.meme', '');
    } else {
      titre = majuscule(tpl(lireT('scene.elements.titre', ''), { leA: lireT('elements.' + ea + '.le', ''), leB: lireT('elements.' + eb + '.le', '') }));
      var paire = [ea, eb].sort().join('_');
      texte = paire === 'air_feu' ? lireT('scene.elements.allie_feu_air', '') : paire === 'eau_terre' ? lireT('scene.elements.allie_terre_eau', '') : lireT('scene.elements.contraste', '');
    }
    var et = page.querySelector('[data-texte="elements-titre"]'); if (et) et.textContent = titre;
    var ex = page.querySelector('[data-texte="elements-texte"]'); if (ex) ex.textContent = texte;
    if (couple.a.prenom && couple.b.prenom) document.title = couple.a.prenom + ' & ' + couple.b.prenom + ' · ' + lireT('scene.intro.kicker', document.title);
  }
  remplir();

  // ── La scène et ses légendes ────────────────────────────────
  var section = document.getElementById('as-scene');
  var etapes = [].slice.call(page.querySelectorAll('.as-etape'));
  var barre = page.querySelector('.as-progression span');
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var largeur = function () { return window.innerWidth >= 900; };
  // Chaque étape apparaît puis s'efface selon p. Les styles ne sont écrits
  // que s'ils changent : la plupart des étapes restent cachées d'une image à
  // l'autre, et rien ne bouge quand on ne défile pas.
  var mesures = etapes.map(function (el) {
    return {
      el: el, de: parseFloat(el.getAttribute('data-de')), a: parseFloat(el.getAttribute('data-a')),
      intro: el.classList.contains('as-etape--intro'), fin: el.classList.contains('as-etape--final'), o: '', t: '', v: null
    };
  });
  var dernierP = '';
  // Version fixe (sans WebGL, mouvement réduit) : toutes les étapes à la
  // suite, sans style posé par le défilement.
  function fixe() { return page.classList.contains('as-statique') || page.classList.contains('as-sans-gl'); }
  function libererEtapes() {
    mesures.forEach(function (m) { m.el.style.opacity = ''; m.el.style.transform = ''; m.o = ''; m.t = ''; m.el.classList.add('est-visible'); m.v = true; });
  }
  function legendes(p) {
    if (fixe()) return;
    var grand = largeur();
    mesures.forEach(function (m) {
      var entree = Math.min(1, Math.max(0, (p - m.de) / 0.035));
      var sortie = Math.min(1, Math.max(0, (m.a - p) / 0.035));
      if (m.de <= 0) entree = 1;
      var o = Math.min(entree, sortie);
      var dy = (1 - entree) * 18 - (1 - sortie) * 14;
      var base = grand ? (m.intro ? 'translate3d(-50%,-50%,0)' : m.fin ? 'translate3d(-50%,0,0)' : 'translate3d(0,-50%,0)')
        : (m.intro ? 'translate3d(0,-50%,0)' : '');
      var os = o.toFixed(3), ts = base + ' translate3d(0,' + dy.toFixed(1) + 'px,0)', v = o > 0.5;
      if (os !== m.o) { m.o = os; m.el.style.opacity = os; }
      if (o > 0 && ts !== m.t) { m.t = ts; m.el.style.transform = ts; }
      if (v !== m.v) { m.v = v; m.el.classList.toggle('est-visible', v); }
    });
    // La barre de progression grandit par transform (scaleY) : une hauteur
    // changée à chaque image refaisait la mise en page de la page entière.
    var ps = p.toFixed(3);
    if (barre && ps !== dernierP) { dernierP = ps; barre.style.transform = 'scaleY(' + ps + ')'; }
  }

  function monterScene(donnees) {
    if (!window.QCAstroScene || !section || page.classList.contains('as-sans-gl')) return;
    window.removeEventListener('scroll', avantLaScene);
    var html = function (qui) {
      var i = SIGNES.indexOf(couple[qui].signe);
      return esc(nomDe(qui)) + ' <small>' + GLYPHES[i] + '︎ ' + esc(lireT('signes.' + couple[qui].signe + '.nom', '')) + '</small>';
    };
    var scene = window.QCAstroScene.monter(section, {
      donnees: donnees,
      a: { signe: couple.a.signe, signeIndex: SIGNES.indexOf(couple.a.signe), html: html('a') },
      b: { signe: couple.b.signe, signeIndex: SIGNES.indexOf(couple.b.signe), html: html('b') },
      surProgression: legendes
    });
    if (!scene) { page.classList.remove('as-sans-gl'); section.classList.remove('as-sans-gl'); replier(); }
  }
  if (reduit) { page.classList.add('as-statique'); enFlux(); libererEtapes(); }

  // WebGL est-il là ? On demande le contexte tout de suite, sur la toile de
  // la scène et avec les attributs qu'elle utilisera (on obtient donc le même
  // objet) : sans lui, la version fixe se pose avant qu'on défile, au lieu de
  // replier la section sous les yeux une fois les constellations arrivées.
  var stage = section && section.querySelector('.as-stage');
  var toile = section && section.querySelector('.as-canvas');
  if (!modeRapport && !reduit && toile) {
    var gl0 = null;
    try { gl0 = toile.getContext('webgl', (window.QCAstroScene && window.QCAstroScene.attributs) || undefined); } catch (x) { gl0 = null; }
    if (!gl0) { page.classList.add('as-sans-gl'); enFlux(); libererEtapes(); }
  }

  // Avant que la scène soit montée (le temps de recevoir les constellations),
  // les textes suivent déjà le défilement : on ne voit pas tout sauter d'un
  // coup quand le ciel arrive.
  function avantLaScene() {
    if (!section || !stage || reduit || page.classList.contains('as-sans-gl')) return;
    legendes(window.QCAstroScene ? window.QCAstroScene.progressionDe(section, stage.clientHeight) : 0);
  }
  legendes(0);
  function demarrerScene() {
    window.addEventListener('scroll', avantLaScene, { passive: true });
    avantLaScene();
    fetch('/astro/constellations.json').then(function (r) { return r.json(); }).then(monterScene).catch(function () {
      // Sans les constellations, la version fixe ; posée tout de suite si
      // l'on n'a pas encore défilé, sinon en gardant à l'écran ce qu'on lisait.
      window.removeEventListener('scroll', avantLaScene);
      replier();
    });
  }
  if (!modeRapport) demarrerScene();
  function replier() {
    if (page.classList.contains('as-sans-gl')) return;
    var suite = document.getElementById('as-contenu');
    var avant = suite ? suite.getBoundingClientRect().top : 0;
    page.classList.add('as-sans-gl');
    enFlux();
    libererEtapes();
    if (suite && window.scrollY > 0) window.scrollBy(0, suite.getBoundingClientRect().top - avant);
  }

  // Les liens internes de la page glissent jusqu'à leur section.
  page.addEventListener('click', function (e) {
    var a = e.target.closest('[data-vers]');
    if (!a) return;
    var cible = document.getElementById(a.getAttribute('data-vers'));
    if (!cible) return;
    e.preventDefault();
    cible.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
    var champ = cible.querySelector('input, select');
    if (champ && a.getAttribute('data-vers') === 'as-dates') setTimeout(function () { try { champ.focus({ preventScroll: true }); } catch (x) { /* rien */ } }, 650);
  });

  // ── Le formulaire des dates ─────────────────────────────────
  var form = document.getElementById('as-formulaire');
  var saisie = lireJSON(CLE_SAISIE) || {};
  function champ(nom) { return form.querySelector('[name="' + nom + '"]'); }
  ['a', 'b'].forEach(function (qui) {
    var s = saisie[qui] || {};
    champ('prenom-' + qui).value = couple[qui].prenom || s.prenom || '';
    var g = couple[qui].genre || s.genre || null;
    form.querySelectorAll('.est-' + qui + ' .as-genre-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-genre') === g));
      b.addEventListener('click', function () {
        form.querySelectorAll('.est-' + qui + ' .as-genre-btn').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        b.closest('.as-genre').classList.remove('as-manque');
      });
    });
    // Les dates laissées par un outil passent devant celles d'une visite
    // d'avant.
    var dateConnue = couple[qui].date || dateIso(s.date);
    if (dateConnue) {
      var d = dateConnue.split('-');
      champ('annee-' + qui).value = String(Number(d[0]));
      champ('mois-' + qui).value = String(Number(d[1]));
      champ('jour-' + qui).value = String(Number(d[2]));
    }
    // L'heure, facultative, se déplie d'un geste ; elle reste ouverte quand on
    // l'a déjà donnée.
    var plus = form.querySelector('[data-heure="' + qui + '"]'), bloc = document.getElementById('as-heure-' + qui);
    function deplier() { plus.hidden = true; plus.setAttribute('aria-expanded', 'true'); bloc.hidden = false; }
    plus.addEventListener('click', function () { deplier(); champ('heure-' + qui).focus(); });
    if (s.heure) { champ('heure-' + qui).value = s.heure; deplier(); }
  });
  // Six visites sur dix arrivent d'un outil à dates, leurs dates déjà posées :
  // le titre le dit au lieu de les réclamer.
  if (lirePersonne('a').date && lirePersonne('b').date) {
    var titreDates = document.getElementById('as-dates-titre'), texteDates = document.getElementById('as-dates-texte');
    if (lireT('dates.titrePret', '')) titreDates.textContent = lireT('dates.titrePret', '');
    if (champ('prenom-a').value && champ('prenom-b').value) texteDates.hidden = true;
    else if (lireT('dates.textePret', '')) texteDates.textContent = lireT('dates.textePret', '');
  }

  function lirePersonne(qui) {
    var prenom = prenomPropre(champ('prenom-' + qui).value);
    var b = form.querySelector('.est-' + qui + ' .as-genre-btn[aria-pressed="true"]');
    var j = Number(champ('jour-' + qui).value), m = Number(champ('mois-' + qui).value), a = Number(champ('annee-' + qui).value);
    var heure = champ('heure-' + qui).value || '';
    var date = a && m && j ? a + '-' + String(m).padStart(2, '0') + '-' + String(j).padStart(2, '0') : '';
    return { prenom: prenom, genre: b ? b.getAttribute('data-genre') : null, date: date, heure: /^\d{2}:\d{2}$/.test(heure) ? heure : null };
  }
  function erreur(qui, cle, el) {
    var p = form.querySelector('[data-erreur="' + qui + '"]');
    p.textContent = lireT('dates.erreurs.' + cle, '');
    p.hidden = false;
    if (el) { el.classList.add('as-manque'); }
    return false;
  }
  function valider(qui, v) {
    var p = form.querySelector('[data-erreur="' + qui + '"]');
    p.hidden = true;
    form.querySelectorAll('.est-' + qui + ' .as-manque').forEach(function (x) { x.classList.remove('as-manque'); });
    if (!v.prenom) return erreur(qui, 'prenom', champ('prenom-' + qui));
    if (!v.genre) return erreur(qui, 'genre', form.querySelector('.est-' + qui + ' .as-genre'));
    if (!v.date || !window.QCAstroCiel || !window.QCAstroCiel.dateValide(v.date)) return erreur(qui, 'date', champ('jour-' + qui).closest('.as-date'));
    if (new Date(v.date + 'T00:00:00') > new Date()) return erreur(qui, 'futur', champ('annee-' + qui));
    return true;
  }

  var FUSEAU = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris'; } catch (e) { return 'Europe/Paris'; } })();
  var ZONE = (function () {
    var f = FUSEAU;
    if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel|Guatemala|Belize|Tegucigalpa|El_Salvador|Managua|Costa_Rica|Panama|Havana|Santo_Domingo|Port-au-Prince|Bogota|Caracas|Guayaquil|Lima|La_Paz|Santiago|Punta_Arenas|Asuncion|Montevideo|Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario|Sao_Paulo|Araguaina|Bahia|Belem|Boa_Vista|Campo_Grande|Cuiaba|Eirunepe|Fortaleza|Maceio|Manaus|Noronha|Porto_Velho|Recife|Rio_Branco|Santarem|Porto_Acre)$/.test(f)
      || /^(America\/Argentina|Mexico|Brazil|Chile)\//.test(f) || f === 'Cuba' || f === 'Pacific/Galapagos' || f === 'Pacific/Easter') return 'latam';
    return '';
  })();
  var PRIX = ZONE && CFG.prixRegions && CFG.prixRegions[ZONE] ? CFG.prixRegions[ZONE] : CFG.prix;

  var personnes = null, ciel = null, versLePrix = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = lirePersonne('a'), b = lirePersonne('b');
    var okA = valider('a', a), okB = valider('b', b);
    if (!okA || !okB) {
      var premier = form.querySelector('.as-manque');
      if (premier) premier.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    ecrireJSON(CLE_SAISIE, { a: a, b: b });
    personnes = [a, b];
    // Au Japon, le 干支 d'une année vaut du 1er janvier au 31 décembre :
    // l'aperçu compte comme le rapport (anneeCivile, serveur.mjs).
    ciel = window.QCAstroCiel.cielDuCouple([
      { date: a.date, heure: a.heure, fuseau: FUSEAU },
      { date: b.date, heure: b.heure, fuseau: FUSEAU }
    ], new Date(), { anneeCivile: CFG.lang === 'ja' });
    afficherCiel(versLePrix);
    versLePrix = false;
  });

  // ── L'aperçu du ciel ────────────────────────────────────────
  var PLANETES = ['soleil', 'lune', 'mercure', 'venus', 'mars'];
  var GLYPHES_P = { soleil: '☉', lune: '☽', mercure: '☿', venus: '♀', mars: '♂' };
  function nomSigne(i) { return lireT('signes.' + SIGNES[i] + '.nom', SIGNES[i]); }

  // Un cadenas et ce que le rapport explique de ce qu'on vient de lire.
  var CADENAS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function verrou(texte) { return '<p class="as-verrou">' + CADENAS + '<span>' + esc(texte) + '</span></p>'; }
  function nomsHtml(noms) {
    return '<span class="est-a">' + esc(noms.a) + '</span> <span class="as-et" aria-hidden="true">&amp;</span><span class="as-lecteur">' + esc(lireT('scene.et', 'et')) + '</span> <span class="est-b">' + esc(noms.b) + '</span>';
  }

  function afficherCiel(versLePrix) {
    var sCiel = document.getElementById('as-ciel'), sPrix = document.getElementById('as-prix');
    var noms = { a: personnes[0].prenom, b: personnes[1].prenom };
    var elNoms = document.getElementById('as-noms');
    elNoms.innerHTML = nomsHtml(noms);
    elNoms.classList.toggle('est-long', (noms.a + noms.b).length > 18);
    document.getElementById('as-roue').innerHTML = window.QCAstroRoue ? window.QCAstroRoue.svg(ciel, { lecteur: lireT('ciel.titre', '') }) : '';

    // Le profil : le nom, une phrase, les deux notes et ce que chacune mesure.
    var A = lireT('ciel.archetypes.' + ciel.profil.archetype, {});
    document.getElementById('as-profil').innerHTML =
      '<p class="as-kicker">' + esc(lireT('ciel.profilKicker', '')) + '</p>' +
      '<p class="as-profil-nom">' + esc(A.nom || '') + '</p>' +
      '<p class="as-profil-ligne">' + esc(A.ligne || '') + '</p>' +
      '<div class="as-jauges">' +
      jauge(lireT('ciel.douceur', ''), ciel.profil.douceur, '', lireT('ciel.douceurAide', '')) +
      jauge(lireT('ciel.etincelle', ''), ciel.profil.etincelle, ' as-jauge--etincelle', lireT('ciel.etincelleAide', '')) + '</div>';

    document.getElementById('as-blocs').innerHTML = blocAstres(noms) + blocDomaines() + blocAnnee();
    document.getElementById('as-livret').innerHTML = '<span class="as-livret-ciel"></span><span class="as-livret-titre">' + esc(lireT('scene.intro.kicker', '')) + '</span>' +
      '<span class="as-livret-noms"><span class="est-a">' + esc(noms.a) + '</span><i>&amp;</i><span class="est-b">' + esc(noms.b) + '</span></span>';

    sCiel.hidden = false; sPrix.hidden = false;
    var montant = prixTexte(PRIX);
    ['as-prix-montant', 'as-payer-prix', 'as-colle-prix'].forEach(function (id) { document.getElementById(id).textContent = montant; });
    document.getElementById('as-prix-chacun').textContent = tpl(lireT('prix.chacun', ''), { moitie: prixTexte(Math.round(PRIX / 2)) });
    document.getElementById('as-prix-region').hidden = !(ZONE && PRIX !== CFG.prix);
    if (versLePrix) document.getElementById('as-prix-carte').scrollIntoView({ block: 'center' });
    else sCiel.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
    surveiller();
    compter('ciel_vu');
  }

  // Les trois blocs de l'aperçu (21 décembre 2026, à la place de deux cartes
  // de placements et de six cartes de texte) : des faits calculés avec leurs
  // dates, et sous le cadenas ce que le rapport en dit.
  function blocAstres(noms) {
    var signe = function (x) {
      return x.doute && x.doute.length > 1 ? esc(nomSigne(x.doute[0])) + ' / ' + esc(nomSigne(x.doute[1])) : esc(nomSigne(x.signe));
    };
    var lignes = PLANETES.map(function (n) {
      return '<tr><th scope="row"><i aria-hidden="true">' + GLYPHES_P[n] + '\uFE0E</i>' + esc(lireT('ciel.planetes.' + n, n)) + '</th>' +
        '<td>' + signe(ciel.themes[0].planetes[n]) + '</td><td>' + signe(ciel.themes[1].planetes[n]) + '</td></tr>';
    }).join('');
    return '<section class="as-bloc as-bloc--astres"><h4>' + esc(lireT('ciel.placementsTitre', '')) + '</h4>' +
      '<table class="as-table"><thead><tr><td></td><th scope="col" class="est-a">' + esc(noms.a) + '</th><th scope="col" class="est-b">' + esc(noms.b) + '</th></tr></thead><tbody>' + lignes + '</tbody></table>' +
      '<div class="as-verrous">' + lireT('ciel.teasers.astres.suites', []).map(verrou).join('') + '</div></section>';
  }
  // Le domaine le plus fort et sa note ; les cinq autres restent fermés, dans
  // l'ordre du rapport (jamais celui des notes, qui les dirait).
  function blocDomaines() {
    var cles = Object.keys(lireT('ciel.domainesNoms', {})).filter(function (k) { return ciel.domaines[k] != null; });
    var fort = cles.slice().sort(function (x, y) { return ciel.domaines[y] - ciel.domaines[x]; })[0];
    var b = function (t) { return '<b>' + esc(t) + '</b>'; };
    return '<section class="as-bloc as-bloc--domaines"><h4>' + esc(lireT('ciel.teasers.domaines.titre', '')) + '</h4>' +
      '<p class="as-fait">' + tplHtml(lireT('ciel.teasers.domaines.fait', ''), { d: b(lireT('ciel.domaines.' + fort, fort)), n: b(String(ciel.domaines[fort])) }) + '</p>' +
      '<ul class="as-domaines">' + cles.map(function (k) {
        var ouvert = k === fort;
        return '<li' + (ouvert ? ' class="est-revele"' : '') + '><span>' + esc(lireT('ciel.domainesNoms.' + k, k)) + '</span><i aria-hidden="true">' +
          (ouvert ? '<u style="width:' + ciel.domaines[k] + '%"></u>' : '') + '</i><b>' + (ouvert ? ciel.domaines[k] : CADENAS) + '</b></li>';
      }).join('') + '</ul><div class="as-verrous">' + verrou(lireT('ciel.teasers.domaines.suite', '')) + '</div></section>';
  }
  // L'année en douze colonnes : le plus beau mois en or, celui où il faudra se
  // parler en corail. La hauteur suit le même compte que ciel.mjs.
  function blocAnnee() {
    var mois = ciel.annee.mois || [];
    var notes = mois.map(function (m) { return m.tendresse + 0.8 * m.desir + 0.5 * m.chance - (m.mercureRetro ? m.mercureRetro.jours / 12 : 0); });
    var bas = Math.min.apply(null, notes), haut = Math.max.apply(null, notes);
    var b = function (t) { return '<b>' + esc(t) + '</b>'; };
    var colonnes = mois.map(function (m, i) {
      var nom = lireT('ciel.moisNoms', [])[Number(m.mois.split('-')[1]) - 1] || '';
      var cl = m.mois === ciel.annee.meilleur ? ' class="est-beau"' : m.mois === ciel.annee.prudence ? ' class="est-prudent"' : '';
      return '<li' + cl + '><i style="height:' + Math.round(24 + 76 * (haut > bas ? (notes[i] - bas) / (haut - bas) : 0.5)) + '%"></i><span>' + esc((nom.match(/\d+/) || [nom.charAt(0).toUpperCase()])[0]) + '</span></li>';
    }).join('');
    return '<section class="as-bloc as-bloc--annee"><h4>' + esc(lireT('ciel.teasers.annee.titre', '')) + '</h4>' +
      '<p class="as-fait">' + tplHtml(lireT('ciel.teasers.annee.fait', ''), { m1: b(nomMois(ciel.annee.meilleur)), m2: '<b class="est-prudent">' + esc(nomMois(ciel.annee.prudence)) + '</b>' }) + '</p>' +
      '<ol class="as-mois" aria-hidden="true">' + colonnes + '</ol><div class="as-verrous">' + verrou(lireT('ciel.teasers.annee.suite', '')) + '</div></section>';
  }
  // « mars 2027 », ou la forme de la langue quand elle en a une
  // (ciel.moisDe : « {{a}}年{{m}} », 2027年3月).
  function nomMois(iso) {
    var p = String(iso || '').split('-');
    var nom = lireT('ciel.moisNoms', [])[Number(p[1]) - 1] || '';
    var modele = lireT('ciel.moisDe', '');
    return modele ? tpl(modele, { m: nom, a: p[0] }) : nom + ' ' + p[0];
  }
  // Un modèle dont les valeurs sont déjà du HTML échappé.
  function tplHtml(s, v) { return remplace(esc(s), v, false); }
  function jauge(nom, v, cl, aide) {
    return '<div><div class="as-jauge-tete"><span>' + esc(nom) + '</span><b>' + v + '<small>/100</small></b></div><div class="as-jauge' + cl + '"><span style="width:' + v + '%"></span></div>' +
      (aide ? '<p class="as-jauge-aide">' + esc(aide) + '</p>' : '') + '</div>';
  }

  // La barre du bas : de l'aperçu jusqu'à ce que le bouton de paiement soit à
  // l'écran. Elle descend au prix, où se coche la case.
  var barreBas = document.getElementById('as-colle'), surveille = false;
  function surveiller() {
    if (surveille || !('IntersectionObserver' in window)) return;
    surveille = true;
    var dansCiel = false, boutonVu = false;
    var regler = function () {
      var ouverte = dansCiel && !boutonVu;
      barreBas.classList.toggle('est-la', ouverte);
      barreBas.inert = !ouverte;
    };
    new IntersectionObserver(function (e) { dansCiel = e[e.length - 1].isIntersecting; regler(); }, { rootMargin: '0px 0px -45% 0px' }).observe(document.getElementById('as-ciel'));
    new IntersectionObserver(function (e) { boutonVu = e[e.length - 1].isIntersecting; if (boutonVu) compter('prix_vu'); regler(); }).observe(document.getElementById('as-payer'));
    document.getElementById('as-colle-btn').addEventListener('click', function () {
      compter('colle_clic');
      document.getElementById('as-prix-carte').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
    });
  }
  document.getElementById('as-modifier').addEventListener('click', function () {
    document.getElementById('as-dates').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
  });

  // ── Le serveur ──────────────────────────────────────────────
  function appel(action, corps) {
    return fetch(CFG.fonction, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CFG.cle || '', Authorization: 'Bearer ' + (CFG.cle || '') },
      body: JSON.stringify(Object.assign({ action: action, lang: CFG.lang, zone: ZONE }, corps || {}))
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j.__statut = r.status; return j; });
    });
  }
  var compte = {};
  function compter(etape) {
    if (compte[etape]) return;
    compte[etape] = true;
    try {
      if (navigator.webdriver || localStorage.getItem('qc-no-track')) return;
    } catch (e) { /* rien */ }
    appel('vue', { etape: etape }).catch(function () { /* la mesure ne bloque rien */ });
  }
  if (!modeRapport) compter(source ? 'page_vue_' + source : 'page_vue');

  // ── Le paiement ─────────────────────────────────────────────
  var bouton = document.getElementById('as-payer');
  var errPrix = document.getElementById('as-erreur-prix');
  bouton.addEventListener('click', function () {
    // Une seule case, qui porte les deux phrases (18 ans, et la renonciation).
    var accord = document.getElementById('as-accord');
    errPrix.hidden = true;
    accord.closest('.as-case').classList.toggle('as-manque', !accord.checked);
    if (!accord.checked) { errPrix.textContent = lireT('prix.erreurCase', ''); errPrix.hidden = false; compter('case_manquante'); accord.focus(); return; }
    if (!personnes) return;
    bouton.disabled = true;
    compter('paiement_clic');
    appel('creer', {
      personnes: personnes.map(function (p) { return { prenom: p.prenom, genre: p.genre, date: p.date, heure: p.heure, fuseau: FUSEAU }; }),
      source: source || 'direct'
    }).then(function (r) {
      if (!r.id || !r.jeton) throw new Error('creer');
      var commandes = lireJSON(CLE_COMMANDES) || {};
      commandes[r.id] = r.jeton;
      ecrireJSON(CLE_COMMANDES, commandes);
      return appel('payer', { id: r.id, jeton: r.jeton, majeur: true, renonciation: true });
    }).then(function (r) {
      if (!r.url) throw new Error('payer');
      window.location.href = r.url;
    }).catch(function () {
      bouton.disabled = false;
      errPrix.textContent = lireT('prix.erreurServeur', '');
      errPrix.hidden = false;
    });
  });

  // ── Le rapport : retour de Stripe ou lien de l'e-mail ───────
  // La feuille et le script du rapport ne se chargent qu'ici.
  function chargerRapport() {
    var v = CFG.v ? '?v=' + encodeURIComponent(CFG.v) : '';
    var css = new Promise(function (ok) {
      if (document.getElementById('as-rapport-css')) return ok();
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.id = 'as-rapport-css'; l.href = '/css/astro-rapport.css' + v;
      l.onload = ok; l.onerror = ok;
      document.head.appendChild(l);
    });
    var js = new Promise(function (ok, ko) {
      if (window.QCAstroRapport) return ok();
      var s = document.createElement('script');
      s.src = '/js/astro-rapport.js' + v; s.onload = ok; s.onerror = ko;
      document.head.appendChild(s);
    });
    // Les personnages de Quiz Couple, pour la dernière page du rapport ; sans
    // eux, le rapport s'affiche quand même.
    var persos = new Promise(function (ok) {
      if (typeof window.mascotte === 'function') return ok();
      var s = document.createElement('script');
      s.src = '/js/mascottes.js' + v; s.onload = ok; s.onerror = ok;
      document.head.appendChild(s);
    });
    return Promise.all([css, js, persos]);
  }
  function ouvrirRapport(id, jeton, apresPaiement) {
    page.classList.add('as-mode-rapport');
    enFlux();
    var zone = document.getElementById('as-rapport');
    zone.hidden = false;
    zone.innerHTML = '<div class="as-attente" role="status"><span class="as-attente-astre" aria-hidden="true"></span><p>' +
      esc(lireT(apresPaiement ? 'rapport.attente' : 'rapport.chargement', '')) + '</p></div>';
    var essai = 0;
    function lire() {
      return appel('rapport', { id: id, jeton: jeton }).then(function (r) {
        if (r.__statut === 402 && apresPaiement && essai++ < 8) return new Promise(function (ok) { setTimeout(ok, 1500); }).then(lire);
        return r;
      });
    }
    Promise.all([chargerRapport(), lire()]).then(function (res) {
      var r = res[1];
      if (!r || !r.rapport) throw new Error('rapport');
      var P = r.rapport.personnes;
      document.title = P[0].prenom + ' & ' + P[1].prenom + ' · ' + lireT('rapport.kicker', document.title);
      window.QCAstroRapport.afficher(zone, r.rapport, T, {
        supprimer: function () {
          return appel('supprimer', { id: id, jeton: jeton }).then(function (x) {
            if (!x || !x.supprime) throw new Error('supprimer');
            var c = lireJSON(CLE_COMMANDES) || {};
            delete c[id];
            ecrireJSON(CLE_COMMANDES, c);
            history.replaceState(null, '', location.pathname);
          });
        }
      });
      window.scrollTo(0, 0);
      compter('rapport_vu');
    }).catch(function () {
      zone.innerHTML = '<div class="as-attente" role="alert"><p>' + esc(lireT('rapport.erreur', '')) + '</p></div>';
    });
  }
  (function () {
    var id = arrivee.id, jeton = arrivee.jeton;
    if (arrivee.paiement && id) {
      var commandes = lireJSON(CLE_COMMANDES) || {};
      jeton = jeton || commandes[id];
      history.replaceState(null, '', location.pathname + (jeton ? '#r=' + id + '&t=' + jeton : ''));
      if (!jeton) {
        // Payé sur un autre appareil : le lien arrive par e-mail ; ici, la page.
        page.classList.remove('as-mode-rapport');
        if (!page.classList.contains('as-statique') && !page.classList.contains('as-sans-gl')) document.body.classList.remove('as-en-flux');
        demarrerScene();
        return;
      }
      appel('verifier', { id: id, jeton: jeton, session: arrivee.paiement }).then(function () { ouvrirRapport(id, jeton, true); }, function () { ouvrirRapport(id, jeton, true); });
      return;
    }
    if (id && jeton) { ouvrirRapport(id, jeton, false); return; }
    // Retour de Stripe sans payer : on retrouve l'aperçu, et l'écran au prix.
    if (arrivee.annule) {
      history.replaceState(null, '', location.pathname);
      if (saisie.a && saisie.b) setTimeout(function () {
        versLePrix = true;
        if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true }));
      }, 0);
    }
  })();
})();
