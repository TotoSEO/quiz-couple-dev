/**
 * Quiz Couple - Core Quiz Engine (vanilla JS)
 * Complete engine with specialized quiz types:
 * - SoloTest: toxic, divorce, mariage (single player, weighted points)
 * - DuoMatchQuiz: tester-couple, common-points (2 players + gender, match answers)
 * - CoquinQuiz: coquin (guess & reveal mechanic, 30 rounds)
 * - KnowledgeQuiz: knowledge (oral validation with check/cross buttons)
 * - FunnyQuiz: marrant (discussion-only, "Question suivante" button)
 * - MostQuiz: most (2-8 players, vote for one player per question)
 * - HealthyQuiz: couple-sain (weighted scoring, 2 players + gender)
 */

var QuizEngine = (function() {
  'use strict';

  var SUPABASE_URL = 'https://lojvajnnvhatfplevyvy.supabase.co';
  var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvanZham5udmhhdGZwbGV2eXZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNzk3NDIsImV4cCI6MjA4Nzg1NTc0Mn0.gdd9HRbRvfQr6io9jGN6hUCW6tBOtognhwbsTJtSTng';

  // ─── Translation helper ───────────────────────────────────
  var gdTranslations = null;
  var gdFrTranslations = null;
  var gamesTranslations = null;

  // Prefix aliases: non-FR languages use different prefix names for some quizzes
  var PREFIX_ALIASES = {
    // 'couple' -> 'testerC' a ete retire : l'alias datait de l'epoque ou le
    // test de couple s'appelait 'couple' en francais et 'testerC' ailleurs.
    // 'testerC' est desormais le pool propre du test de couple dans les cinq
    // langues, et 'couple' celui du test sain en francais. Garder l'alias
    // faisait deborder l'un sur l'autre.
    'commonPoints': 'cp',
    'coquin': 'coquinQ',
    'marrant': 'funny'
  };

  // Préfixes déjà chargés, pour qu'une page à deux moteurs (le test de
  // jalousie en compte deux) ne retélécharge pas ce qu'elle a déjà.
  var gdPrefixesCharges = {};

  function _fusionne(cible, donnees) {
    for (var k in donnees) if (Object.prototype.hasOwnProperty.call(donnees, k)) cible[k] = donnees[k];
  }

  // Empreinte de la construction, posée par le générateur dans l'en-tête de la
  // page. Les fichiers de questions sont demandés avec elle : un cache qui
  // garderait la version d'avant ne peut plus répondre à la place du serveur,
  // et une page dont le quiz vient de naître trouve toujours ses données.
  function _v(url) {
    var v = (typeof window !== 'undefined' && window.__QCV) || '';
    return v ? url + '?v=' + v : url;
  }

  // Charge un préfixe isolé dans les deux langues utiles. Un fragment absent
  // n'est pas une erreur : selon la langue, c'est le préfixe ou son alias qui
  // existe (couple/testerC, commonPoints/cp), et certains n'existent que d'un
  // seul côté (healthy hors FR, zamours en FR). C'est le contrôle « aucune
  // question trouvée » côté chargeur qui décide du repli complet.
  function _chargeFragment(prefix, lang) {
    function tente(url) {
      return fetch(url).then(function(r) { return r.ok ? r.json() : {}; }).catch(function() { return {}; });
    }
    var att = [tente(_v('/js/data/gd/' + prefix + '-' + lang + '.json'))];
    att.push(lang === 'fr' ? Promise.resolve({}) : tente(_v('/js/data/gd/' + prefix + '-fr.json')));
    return Promise.all(att);
  }

  function _chargeComplet(lang) {
    return fetch(_v('/js/data/gd-' + lang + '.json'))
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(d) {
        gdTranslations = d;
        if (lang === 'fr') { gdFrTranslations = d; return null; }
        return fetch(_v('/js/data/gd-fr.json')).then(function(r) { return r.json(); })
          .then(function(fr) { gdFrTranslations = fr; });
      })
      .catch(function() {
        return fetch(_v('/js/data/gd-fr.json')).then(function(r) { return r.json(); })
          .then(function(d) { gdTranslations = d; gdFrTranslations = d; })
          .catch(function() {});
      });
  }

  // prefixes : liste facultative des préfixes de données dont l'appelant a
  // besoin. Fournie, seuls ces fragments sont téléchargés au lieu des ~300 Ko
  // du fichier complet. Absente ou en cas d'échec, on charge tout comme avant.
  function loadTranslations(lang, callback, prefixes) {
    function fini() { if (callback) callback(); }

    var jeux = fetch(_v('/js/data/games-' + lang + '.json')).then(function(r) { return r.json(); })
      .then(function(d) { gamesTranslations = d; })
      .catch(function() {
        return fetch(_v('/js/data/games-fr.json')).then(function(r) { return r.json(); })
          .then(function(d) { gamesTranslations = d; }).catch(function() {});
      });

    var gd;
    if (prefixes && prefixes.length) {
      var manquants = [];
      for (var i = 0; i < prefixes.length; i++) {
        if (prefixes[i] && !gdPrefixesCharges[prefixes[i] + '|' + lang]) manquants.push(prefixes[i]);
      }
      if (!manquants.length && gdTranslations) {
        gd = Promise.resolve();
      } else {
        if (!gdTranslations) { gdTranslations = {}; gdFrTranslations = gdFrTranslations || (lang === 'fr' ? gdTranslations : {}); }
        gd = Promise.all(manquants.map(function(p) {
          return _chargeFragment(p, lang).then(function(res) {
            _fusionne(gdTranslations, res[0]);
            if (lang === 'fr') _fusionne(gdFrTranslations, res[0]);
            else if (res[1]) _fusionne(gdFrTranslations, res[1]);
            gdPrefixesCharges[p + '|' + lang] = true;
          });
        })).catch(function() {
          // Un fragment manque : on revient au fichier complet, donc le
          // comportement est strictement celui d'avant le découpage.
          gdTranslations = null; gdFrTranslations = null;
          return _chargeComplet(lang);
        });
      }
    } else {
      gd = _chargeComplet(lang);
    }

    Promise.all([gd, jeux]).then(fini, fini);
  }

  // Repli explicite, utilisé quand les fragments chargés ne suffisent pas.
  function loadAllTranslations(lang, callback) {
    gdPrefixesCharges = {};
    _chargeComplet(lang).then(function() { if (callback) callback(); }, function() { if (callback) callback(); });
  }

  function _lookup(data, key) {
    if (!data) return undefined;
    var parts = key.split('.');
    var val = data;
    for (var i = 0; i < parts.length; i++) {
      if (!val || typeof val !== 'object') return undefined;
      val = val[parts[i]];
    }
    return (val !== undefined && val !== null) ? val : undefined;
  }

  function _tryAllPrefixes(data, prefix, rest) {
    var val = _lookup(data, prefix + '.' + rest);
    if (val !== undefined) return val;
    if (PREFIX_ALIASES[prefix]) {
      val = _lookup(data, PREFIX_ALIASES[prefix] + '.' + rest);
      if (val !== undefined) return val;
    }
    return undefined;
  }

  function tgd(key, fallback, nativeOnly) {
    // 1. Try current language (exact key)
    var val = _lookup(gdTranslations, key);
    if (val !== undefined) return val;

    var dotIdx = key.indexOf('.');
    if (dotIdx > 0) {
      var prefix = key.substring(0, dotIdx);
      var rest = key.substring(dotIdx + 1);

      // 2. Try alias prefix in current language
      if (PREFIX_ALIASES[prefix]) {
        val = _lookup(gdTranslations, PREFIX_ALIASES[prefix] + '.' + rest);
        if (val !== undefined) return val;
      }

      // 3. Try numeric variant for question keys: q{N} → {N}
      var numMatch = rest.match(/^q(\d+)$/);
      if (numMatch) {
        val = _tryAllPrefixes(gdTranslations, prefix, numMatch[1]);
        if (val !== undefined) return val;
      }

      // 4. Try option pattern variants: q{N}a → q{N}o0 or q{N}A
      var optMatch = rest.match(/^q(\d+)([a-e])$/);
      if (optMatch) {
        var qNum = optMatch[1];
        var letterIdx = optMatch[2].charCodeAt(0) - 97; // a=0, b=1, c=2, d=3, e=4
        // Try o-pattern: q{N}o{idx}
        val = _tryAllPrefixes(gdTranslations, prefix, 'q' + qNum + 'o' + letterIdx);
        if (val !== undefined) return val;
        // Try uppercase pattern: q{N}A/B/C/D
        val = _tryAllPrefixes(gdTranslations, prefix, 'q' + qNum + optMatch[2].toUpperCase());
        if (val !== undefined) return val;
      }
    }

    // 5. Fallback to FR (skipped when nativeOnly, used during option discovery
    //    so a non-FR quiz never inherits FR-only options it doesn't actually have,
    //    e.g. the FR distance quiz has 4 options where non-FR natively has 3)
    if (!nativeOnly) {
      val = _lookup(gdFrTranslations, key);
      if (val !== undefined) return val;
    }

    return (fallback !== undefined && fallback !== null) ? fallback : key;
  }

  function tg(key, fallback) {
    if (!gamesTranslations) return fallback || key;
    var parts = key.split('.');
    var val = gamesTranslations;
    for (var i = 0; i < parts.length; i++) {
      if (!val || typeof val !== 'object') return fallback || key;
      val = val[parts[i]];
    }
    return (val !== undefined && val !== null) ? val : (fallback || key);
  }

  // ─── Ecran de depart commun ───────────────────────────────
  // La direction artistique des tests a deux (badge en degrade, titre, pastille
  // d'informations, gros bouton pleine largeur) n'avait jamais ete reportee sur
  // les tests solo ni sur les jeux : ils gardaient une intro plate, un emoji nu
  // et un bouton de taille ordinaire. Ce constructeur donne le meme cadre a
  // tout le monde, chaque moteur n'apportant que son contenu.
  //   icone     : emoji affiche dans le badge (ignore si iconeSvg est fourni)
  //   iconeSvg  : markup SVG, pour les moteurs qui ont deja une icone dessinee
  //   titre     : titre de l'ecran
  //   desc      : sous-titre, facultatif
  //   corps     : noeuds inseres entre la description et la pastille
  //   meta      : contenu de la pastille, en HTML deja construit
  //   bouton    : libelle du bouton de depart
  //   onStart   : ce que fait ce bouton
  // Le bandeau rose du titre etait un pseudo-element cale sur le bas du bloc :
  // des que le titre passait sur deux lignes il barrait la deuxieme au lieu de
  // souligner les deux. Le texte est donc porte par un span en display:inline,
  // ou le fond se decoupe ligne par ligne (box-decoration-break: clone).
  function titreSurligne(texte) {
    var h = el('h2', 'text-2xl font-bold mb-3 text-center');
    var t = el('span', 'quiz-setup-h2-txt', esc(insecables(texte || '')));
    h.appendChild(t);
    return h;
  }

  // Le site ecrit une espace ordinaire avant « ? ! : ; » : sur un ecran de
  // 360 px, le point d'interrogation d'un titre passait seul a la ligne.
  // L'espace devient insecable, le signe reste avec son mot.
  function insecables(texte) {
    return String(texte).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  }

  // Ce qui precede « ! ? : ; » dans une phrase que le moteur assemble : une
  // espace insecable en francais, rien dans les autres langues (« Léa ! »,
  // « Sanne! »). Et un pourcentage : colle au nombre en anglais et en
  // neerlandais, apres une espace insecable ailleurs.
  function langueDuMoteur() { return (document.documentElement.lang || 'fr').slice(0, 2); }
  function avantPonct() { return langueDuMoteur() === 'fr' ? '\u00a0' : ''; }
  var PCT_COLLE = ['en', 'nl', 'ja'];
  function pctTexte(lang, v) { return v + (PCT_COLLE.indexOf(lang) >= 0 ? '%' : '\u00a0%'); }
  // Le japonais n'écrit pas d'espace entre les mots, ni entre un nombre et
  // son unité : « 20問 », « 5分 », « 3回 ». Un texte que le moteur colle à un
  // nombre ou à un autre texte passe par espMots() au lieu d'une espace.
  var LANGUES_SANS_ESPACES = ['ja']; // langues: sans-nl (le néerlandais sépare ses mots)
  function espMots() { return LANGUES_SANS_ESPACES.indexOf(langueDuMoteur()) >= 0 ? '' : ' '; }
  function minutesTexte(n) { return n + (espMots() ? ' min' : '分'); }
  // Un point d'exclamation après un texte traduit : « Bravo ! » en français,
  // « Bravo! » ailleurs, et le point pleine chasse en japonais.
  function exclam() { return espMots() ? avantPonct() + '!' : '！'; }
  // Deux-points après un libellé traduit : « Score actuel : » en français,
  // « Score: » ailleurs, et les deux-points pleine chasse en japonais.
  function deuxPoints() { return espMots() ? avantPonct() + ': ' : '\uff1a'; }
  // La virgule entre les éléments d'une liste : « , » suivie d'une espace,
  // et la virgule japonaise, sans espace.
  function virguleListe() { return espMots() ? ', ' : '\u3001'; }
  // Un texte facultatif : vide quand la langue ne l'a pas. tg() rend la clé
  // elle-même quand elle manque, que l'on prendrait sinon pour le texte.
  function tgSi(cle) {
    var v = tg(cle, '');
    return (typeof v === 'string' && v && v !== cle) ? v : '';
  }

  // Le signe des deux boutons du vrai ou faux : la coche et la croix, sauf
  // dans une langue qui a les siens (au Japon, on corrige par 〇 et ×, et la
  // coche y marque souvent une faute). Dans le socle, comme tout ce qu'un
  // moteur appelle hors de ses propres methodes (build/moteurs.js).
  function iconeVraiFaux(vrai) {
    return esc(tgSi(vrai ? 'truefalse.iconeVrai' : 'truefalse.iconeFaux')) || (vrai ? '✓' : '✗');
  }

  // Une phrase qui place deux prénoms là où la langue les veut (« {{a}}さんは
  // {{b}}さんのことを… ») quand la langue a sa forme entière ; sinon le
  // moteur garde l'assemblage d'avant.
  function avecNoms(cle, a, b) {
    var g = tgSi(cle);
    return g ? g.replace(/\{\{a\}\}/g, a).replace(/\{\{b\}\}/g, b) : '';
  }

  // ─── L'écran de départ, refait le 24 décembre 2026 ─────────
  // Thomas : « Améliorer visuellement sur chaque page l'encart de démarrage
  // [...] que ça donne envie de cliquer ». Le test arrive désormais juste sous
  // le titre de la page (testEnTete, generate.js) et son écran de départ est
  // une affiche : la photo de la page en tête, les deux personnages posés
  // dessus, le titre, deux pastilles qui disent la vraie longueur, et le
  // bouton, dans le premier écran d'un téléphone. Les mises en garde et le
  // mode à distance passent sous le bouton. Voir docs/jouabilite/REFONTE.md.
  function racineMoteur() { return document.getElementById('quiz-engine') || document.querySelector('[data-quiz]'); }

  // La photo de la page et les deux personnages (badgeDepart). Le conteneur
  // du moteur porte l'adresse de la photo (data-photo, data-photo-set) ; sans
  // elle, un fond de couleur. La même photo est déjà dans la page avant le
  // moteur (partials/quiz-loading.ejs) : elle ne clignote pas.
  // La première affiche prend la place de celle que la page porte déjà
  // (quiz-loading.ejs) : aucun fondu, sinon elle disparaît puis revient.
  var affichesVues = 0;
  function arriveeAffiche() { return affichesVues++ ? ' animate-fade-in' : ''; }
  function promesse(repli) {
    return ((racineMoteur() || {}).dataset || {}).promesse || repli || '';
  }
  function sceneDepart(poses) {
    var d = (racineMoteur() || {}).dataset || {};
    var scene = el('div', 'qd-scene' + (d.photo ? '' : ' qd-scene--unie') + (d.dessin ? ' qd-scene--dessin' : ''));
    scene.setAttribute('aria-hidden', 'true');
    if (d.photo) {
      var img = document.createElement('img');
      img.className = 'qd-photo';
      if (d.photoSet) { img.sizes = QD_TAILLES; img.srcset = d.photoSet; }
      img.src = d.photo;
      img.alt = '';
      img.width = 1200; img.height = 630;
      img.decoding = 'async';
      scene.appendChild(img);
    }
    // Une image déjà dessinée avec les deux personnages n'en reçoit pas deux de plus.
    if (mascottesDispo() && !d.dessin) {
      var p = poses || ['salut', 'mignon'];
      var duo = el('div', 'qd-duo');
      duo.innerHTML = mascotteSvg('rose', p[0], 76) + mascotteSvg('violet', p[1], 84);
      scene.appendChild(duo);
    }
    return scene;
  }
  // La largeur affichée de la photo, la même que dans le préchargement de
  // base.ejs : elle change là-bas et ici en même temps.
  var QD_TAILLES = '(min-width: 768px) 340px, calc(100vw - 36px)';

  // Très peu de texte (Thomas, le même jour : « y'a beaucoup de texte au
  // lancement, beaucoup trop ») : une phrase, ce que la page promet
  // (data-promesse, common.json), les pastilles, le bouton, et au plus une
  // ligne en petit dessous. Une explication ne va jamais ici : le premier
  // écran du jeu montre comment on joue.
  //   o.titre  : le titre quand la page n'a pas de promesse
  //   o.bouton, o.onStart
  //   o.meta   : les pastilles (pastilleMeta)
  //   o.corps  : ce qu'il faut remplir ou choisir avant de commencer
  //   o.note   : une ligne en petit sous le bouton
  // ajoute(noeud) pose un bloc de plus sous le bouton (le mode à distance).
  // Après un choix de mode, un écran sans rien à remplir ne servirait qu'à
  // faire toucher « Commencer » une seconde fois : le test part tout de suite.
  function ecranDepart(o) {
    var corps = (o.corps || []).filter(Boolean);
    if (departDirect && !corps.length && !o.aRemplir) {
      departDirect = false;
      if (o.onStart) setTimeout(o.onStart, 0);
      var vide = el('div', 'quiz-engine qd-direct');
      return { wrap: vide, bouton: el('button'), meta: null, ajoute: function () {} };
    }
    departDirect = false;
    var wrap = el('div', 'quiz-engine quiz-setup-screen qd' + arriveeAffiche());
    wrap.appendChild(badgeDepart(o.iconeSvg, o.icone || '📝', 'mb-6', o.poses));
    var zone = el('div', 'qd-corps');
    zone.appendChild(titreSurligne(o.sansPromesse ? o.titre : promesse(o.titre)));
    var metaEl = null;
    if (o.meta) { metaEl = el('div', 'quiz-setup-meta', o.meta); zone.appendChild(metaEl); }
    corps.forEach(function(n) { zone.appendChild(n); });
    var btn = el('button', 'btn btn-cta btn-gradient quiz-setup-start-btn', esc(o.bouton || ''));
    btn.type = 'button';
    if (o.onStart) btn.addEventListener('click', o.onStart);
    zone.appendChild(btn);
    if (o.note) zone.appendChild(el('p', 'qd-note', esc(insecables(o.note))));
    wrap.appendChild(zone);
    brancherEntree(wrap, btn);
    return { wrap: wrap, bouton: btn, meta: metaEl, ajoute: function (n) { if (n) zone.appendChild(n); } };
  }
  // Posé par le choix d'un mode (ecranModes) : l'écran de départ qui suit est
  // sauté s'il n'a rien à demander.
  var departDirect = false;

  // Les jeux saisissaient leurs prenoms dans un <form> : la touche Entree
  // lancait la partie. Les ecrans de depart n'ont pas de formulaire, on
  // rebranche donc le raccourci sur chaque champ de prenom.
  function brancherEntree(wrap, bouton) {
    wrap.querySelectorAll('input[type="text"]').forEach(function(champ) {
      champ.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !bouton.hidden) { e.preventDefault(); bouton.click(); }
      });
    });
  }

  // Les pastilles de l'écran de départ : le nombre de questions et la durée.
  // Jusqu'au 24 décembre 2026, chaque page annonçait « 5 min », pour des
  // médianes de 2 à 16 minutes : un test plus long qu'annoncé fait partir les
  // gens. La durée vient de la page quand elle est mesurée (data-duree, en
  // minutes, DUREES de config.js), sinon du nombre de questions.
  function dureeEstimee(n, secondes) { return Math.max(1, Math.round(n * (secondes || 12) / 60)); }
  function pastilleMeta(n, mot, duree, moteur) {
    var t = longueurDe(n, duree, etapesDe(moteur, +n)[0]);
    return '<span class="qd-puce"><span aria-hidden="true">📝</span> ' + esc(t.n) + espMots() + esc(mot || tg('meta.questionsWord', 'questions')) + '</span>' +
      '<span class="qd-puce"><span aria-hidden="true">⏱</span> ' + esc(t.min) + '</span>';
  }
  // Un jeu sans fin : ce qu'il contient, et on s'arrête quand on veut.
  function pastilleLibre(n, mot) {
    return '<span class="qd-puce"><span aria-hidden="true">📝</span> ' + n + espMots() + esc(mot) + '</span>' +
      '<span class="qd-puce"><span aria-hidden="true">⏱</span> ' + esc(tg('qd.libre', 'à votre rythme')) + '</span>';
  }
  // Un test qui donne un premier résultat en route l'annonce : « 10 à 20
  // questions », « 2 à 4 min ». On sait à quoi l'on s'engage.
  function longueurDe(n, duree, etape, secondes) {
    var d = (racineMoteur() || {}).dataset || {};
    var min = typeof duree === 'number' && duree > 0 ? duree : (!duree && +d.duree) || dureeEstimee(+n || 20, secondes);
    function entre(a, b) { return a === b ? String(b) : tg('qd.entre', '{{a}} à {{b}}').replace('{{a}}', a).replace('{{b}}', b); }
    if (!etape) return { n: String(n), min: typeof duree === 'string' ? duree : minutesTexte(min) };
    return { n: entre(etape, n), min: minutesTexte(entre(Math.max(1, Math.round(min * etape / n)), min)) };
  }

  // ─── Prenom injecte dans le texte d'une question ──────────
  // Chaque langue a ete ecrite avec son propre jeton : NAME en anglais et en
  // allemand, NOMBRE en espagnol, NOME en italien. Le moteur ne remplacait que
  // NAME, si bien que l'espagnol et l'italien affichaient le mot du jeton en
  // clair au joueur, sur 160 questions chacun. On les traite tous au meme
  // endroit pour que le prochain jeton ajoute ne reparte pas dans l'oubli.
  // Le « s » optionnel est le genitif allemand : dix-huit questions sont
  // ecrites « NAMEs Lieblingsgericht », et une frontiere de mot apres NAME ne
  // les attrapait pas. On le capture pour le recoller derriere le prenom.
  var JETONS_PRENOM = /\{\{name\}\}|\b(?:NAME|NOMBRE|NOME|PRENOM|PRÉNOM)(s)?\b/g;
  function injecterPrenom(texte, prenom) {
    if (texte == null) return '';
    return String(texte).replace(JETONS_PRENOM, function(_, genitif) {
      return (prenom || '') + (genitif || '');
    });
  }

  // ─── Choix du format, quand une page en propose deux ──────
  // Certaines pages repondent a deux intentions differentes sous le meme mot.
  // « Quiz genant » par exemple : une partie des visiteurs veut savoir si son
  // couple est genant, l'autre veut se poser des questions genantes. Plutot que
  // de trancher pour tout le monde, on demande.
  //   titre / desc : l'accroche commune
  //   modes        : [{ id, emoji, titre, desc, meta }]
  //   onChoix      : recoit l'identifiant du mode retenu
  // Un mode s'écrit en deux mots et une ligne : « Seul(e) », « 20 questions ·
  // 4 min ». Les textes sont communs à toutes les pages (qd.* de
  // quizGames.json) ; un mode qui n'y figure pas garde les siens.
  var GENRE_DU_MODE = { homme: 'violet', femme: 'rose', garcon: 'violet', fille: 'rose' };
  function ligneDuMode(m) {
    var id = m.id, titre = tg('qd.' + id, ''), ligne = tg('qd.' + id + 'Desc', '');
    if (titre.indexOf('qd.') === 0) titre = '';
    if (ligne.indexOf('qd.') === 0) ligne = '';
    if (!ligne && m.nb) {
      var t = longueurDe(m.nb, id === 'duo' ? Math.max(dureeEstimee(m.nb, SECONDES_A_DEUX), +((racineMoteur() || {}).dataset || {}).duree || 0) : 0, m.sansEtape ? 0 : (m.etape || rythme(m.nb)[0]));
      ligne = tg('qd.longueur', '{{n}} questions · {{m}}').replace('{{n}}', t.n).replace('{{m}}', t.min);
    }
    return { titre: titre || m.titre || '', ligne: GENRE_DU_MODE[id] ? '' : ligne };
  }
  // Le choix d'un mode : la même affiche, et une grande touche par mode. Un
  // mode qui n'a rien d'autre à demander lance la première question.
  function ecranModes(o) {
    var wrap = el('div', 'quiz-engine quiz-setup-screen quiz-modes qd' + arriveeAffiche());
    wrap.appendChild(badgeDepart(null, o.icone || '🎲', 'mb-6', o.poses));
    var zone = el('div', 'qd-corps');
    zone.appendChild(titreSurligne(promesse(o.titre)));
    var modes = o.modes || [];
    // Homme ou femme : la question se lit au-dessus des deux touches. Seul(e)
    // ou à deux : les touches se suffisent.
    var genres = modes.some(function (m) { return GENRE_DU_MODE[m.id]; });
    if (genres && o.titre && promesse('')) zone.appendChild(el('p', 'qd-question', esc(insecables(o.titre))));
    var liste = el('div', 'qd-modes' + (genres ? ' qd-modes--genre' : ''));
    modes.forEach(function(m, i) {
      var t = ligneDuMode(m);
      var carte = el('button', 'qd-mode qd-mode--' + (i + 1) + ' qd-mode--' + m.id);
      carte.type = 'button';
      var perso = GENRE_DU_MODE[m.id];
      var dessin = perso ? mascotteSvg(perso, perso === 'rose' ? 'salut' : 'mignon', 54)
        : m.id === 'solo' ? mascotteSvg('rose', 'salut', 44)
        : m.id === 'duo' ? mascotteSvg('rose', 'salut', 38) + mascotteSvg('violet', 'mignon', 42) : '';
      carte.innerHTML =
        '<span class="qd-mode-picto" aria-hidden="true">' + (dessin || esc(m.emoji || '▶')) + '</span>' +
        '<span class="qd-mode-corps"><span class="qd-mode-titre">' + esc(insecables(t.titre)) + '</span>' +
          (t.ligne ? '<span class="qd-mode-ligne">' + esc(insecables(t.ligne)) + '</span>' : '') + '</span>' +
        (genres ? '' : '<span class="qd-mode-fleche" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span>');
      carte.addEventListener('click', function() { departDirect = true; if (o.onChoix) o.onChoix(m.id); });
      liste.appendChild(carte);
    });
    if (genres && o.nb) zone.insertBefore(el('div', 'quiz-setup-meta', pastilleMeta(o.nb, null, null, { apercu: 1, arrete: 1, sansEtape: o.sansEtape })), zone.querySelector('.qd-question') || liste);
    zone.appendChild(liste);
    wrap.appendChild(zone);
    return wrap;
  }

  // Les prenoms gardes d'un test a l'autre (14 novembre 2026, pour les pages
  // vues par visite) : les deux prenoms et les genres tapes sur un ecran de
  // depart reviennent tout seuls sur le suivant, pendant 24 heures, dans le
  // navigateur du visiteur seulement (rien ne part au serveur). Le rang 0 est
  // celui qui tient le telephone (« Votre prenom », joueur 1), le rang 1 son
  // ou sa partenaire. 24 heures et pas un mois : sur une tablette de famille,
  // un prenom tape la veille ne doit pas attendre le suivant. Le tu preferes
  // passe par QuizEngine.prenomsGardes ; la calculatrice et les prenoms et
  // signes, qui ne chargent pas le moteur, recopient ces quelques lignes dans
  // leur gabarit (meme cle, meme forme : { t, j: [{ n, g }, { n, g }] }).
  var CLE_PRENOMS = 'qc-joueurs';
  var DUREE_PRENOMS = 24 * 3600 * 1000;
  function prenomsGardes() {
    try {
      var d = JSON.parse(localStorage.getItem(CLE_PRENOMS) || 'null');
      if (!d || !Array.isArray(d.j) || !(Date.now() - (+d.t || 0) < DUREE_PRENOMS)) return [{}, {}];
      return [0, 1].map(function (i) {
        var p = d.j[i] || {};
        return {
          nom: typeof p.n === 'string' ? p.n.slice(0, 30) : '',
          genre: p.g === 'homme' || p.g === 'femme' ? p.g : null
        };
      });
    } catch (e) { return [{}, {}]; }
  }
  function garderPrenom(rang, champs) {
    if (rang !== 0 && rang !== 1) return;
    try {
      var j = prenomsGardes();
      var p = j[rang] || {};
      if ('nom' in champs) {
        var nom = String(champs.nom || '').trim().slice(0, 30);
        // Un autre prenom tape la ou aucun genre ne se choisit : le genre
        // garde etait celui de l'ancien prenom.
        if (!('genre' in champs) && nom.toLowerCase() !== String(p.nom || '').toLowerCase()) p.genre = null;
        p.nom = nom;
      }
      if ('genre' in champs) p.genre = champs.genre === 'homme' || champs.genre === 'femme' ? champs.genre : null;
      j[rang] = p;
      localStorage.setItem(CLE_PRENOMS, JSON.stringify({
        t: Date.now(),
        j: j.map(function (x) { return { n: x.nom || '', g: x.genre || null }; })
      }));
    } catch (e) {}
  }

  // Une carte de prenom, la meme pour tous les ecrans de depart a deux. En
  // tete, la pastille du numero (rose pour le premier joueur, violet pour le
  // second, comme les deux personnages) et le libelle ; dessous, le champ,
  // et a cote du champ les deux boutons de genre quand le test les demande.
  // La carte est un aplat teinte, sans trait ni ombre : dans le cadre a
  // l'encre du moteur, seuls le champ et les boutons gardent un contour.
  //   o.rang        : 0 ou 1 (numero et couleur) ; null : sans numero
  //   o.id          : identifiant du champ
  //   o.libelle     : « Joueur 1 » par defaut
  //   o.placeholder : « Prenom » par defaut
  //   o.maxLength   : 20 par defaut ; o.valeur : texte de depart
  //   o.genre       : les deux boutons de genre, aucun choisi d'avance
  //   o.genreChoisi : 'homme' ou 'femme' deja retenu
  //   o.surGenre    : recoit 'homme' ou 'femme' au clic, et le genre garde
  //                   quand la carte le reprend des prenoms gardes
  //   o.classe      : une classe de plus sur la carte
  //   o.memoire     : 0 ou 1, la place dans les prenoms gardes (le rang par
  //                   defaut) ; null : la carte ne lit ni n'ecrit rien
  function cartePrenom(o) {
    var numero = o.rang === 0 || o.rang === 1;
    var memoire = o.memoire !== undefined ? o.memoire : (numero ? o.rang : null);
    if (memoire !== 0 && memoire !== 1) memoire = null;
    // Une valeur donnee par le moteur (un retour en arriere, la carte « moi »
    // deja remplie) l'emporte sur les prenoms gardes.
    // Le quiz des ados ne garde aucun prénom et n'en reprend aucun.
    if ((racineMoteur() || { dataset: {} }).dataset.quiz === 'ado') memoire = null;
    var garde = memoire !== null && !o.valeur ? prenomsGardes()[memoire] : null;
    var nomRang = o.libelle || tg('playerSetup.player' + ((o.rang || 0) + 1), 'Joueur ' + ((o.rang || 0) + 1));
    var carte = el('div', 'quiz-player-card' +
      (numero ? ' quiz-player-card--j' + (o.rang + 1) : '') +
      (o.genre ? ' quiz-player-card--genre' : '') +
      (o.classe ? ' ' + o.classe : ''));
    var champ = el('input', 'input quiz-player-champ');
    champ.type = 'text';
    champ.id = o.id;
    champ.maxLength = o.maxLength || 20;
    champ.autocomplete = o.autocomplete || 'off';
    champ.placeholder = o.placeholder || (tg('playerSetup.firstName', 'Prénom') + (numero ? espMots() + (o.rang + 1) : ''));
    if (o.valeur) champ.value = o.valeur;
    else if (garde && garde.nom) champ.value = garde.nom.slice(0, champ.maxLength);
    // Le genre affiche sur la carte part avec le prenom (sans choix du
    // personnage, le prenom part seul).
    var genreActuel = null;
    if (memoire !== null) {
      champ.addEventListener('input', function () {
        garderPrenom(memoire, o.genre ? { nom: champ.value, genre: genreActuel } : { nom: champ.value });
      });
    }
    var libelle = el('label', numero ? 'sr-only' : 'quiz-player-libelle', esc(nomRang));
    libelle.setAttribute('for', o.id);
    carte.appendChild(libelle);

    // Le personnage du joueur (24 decembre 2026, a la place de la pastille du
    // numero et des deux boutons 👨 👩) : rose pour le premier, violet pour le
    // second. Quand le test se sert du genre, on touche le personnage pour le
    // changer (rose : une femme, violet : un homme) ; ne rien toucher ne dit
    // rien (genre null), comme avant.
    var avatar = null;
    function dessine() {
      if (!avatar) return;
      var qui = genreActuel === 'homme' ? 'violet' : genreActuel === 'femme' ? 'rose' : (o.rang === 1 ? 'violet' : 'rose');
      avatar.innerHTML = (mascotteSvg(qui, 'salut', 44) || esc(String((o.rang || 0) + 1))) +
        (o.genre ? '<span class="qd-avatar-change" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5"/></svg></span>' : '');
      if (o.genre) avatar.setAttribute('aria-label', nomRang + deuxPoints() + tg(qui === 'violet' ? 'playerSetup.male' : 'playerSetup.female', qui === 'violet' ? 'Homme' : 'Femme') + '. ' + tg('playerSetup.changePerso', 'Changer de personnage'));
    }
    if (numero || o.genre) {
      avatar = el(o.genre ? 'button' : 'span', 'qd-avatar');
      if (o.genre) {
        avatar.type = 'button';
        avatar.addEventListener('click', function () {
          var montre = genreActuel || (o.rang === 1 ? 'homme' : 'femme');
          genreActuel = montre === 'homme' ? 'femme' : 'homme';
          dessine();
          avatar.classList.remove('qd-avatar--saute'); void avatar.offsetWidth; avatar.classList.add('qd-avatar--saute');
          if (o.surGenre) o.surGenre(genreActuel);
          if (memoire !== null) garderPrenom(memoire, { genre: genreActuel });
        });
      } else avatar.setAttribute('aria-hidden', 'true');
      // Le genre garde ne revient qu'avec son prenom : seul, il ne dirait pas
      // a qui il appartient.
      var genreGarde = !o.genreChoisi && garde && garde.nom ? garde.genre : null;
      if (o.genre) {
        genreActuel = o.genreChoisi || genreGarde || null;
        if (genreGarde && o.surGenre) o.surGenre(genreGarde);
      }
      dessine();
    }
    var ligne = el('div', 'quiz-player-ligne');
    if (avatar) ligne.appendChild(avatar);
    ligne.appendChild(champ);
    carte.appendChild(ligne);
    return { el: carte, champ: champ };
  }

  // Les deux cartes de prenoms des tests a deux.
  //   options.genre : deux boutons de genre a cote de chaque prenom, aucun
  //   choisi d'avance et rien d'obligatoire ; grille.lireGenres() les rend. Le
  //   plateau s'en sert pour choisir la figurine de chacun.
  //   options.depart : le premier numero des identifiants (1 par defaut)
  //   grille.lireJoueurs() : [{ name, gender }, { name, gender }], « Joueur 1 »
  //   et « Joueur 2 » pour un prenom laisse vide.
  function cartesDeuxJoueurs(idPrefixe, options) {
    var o = options || {};
    var genres = [null, null];
    var depart = o.depart === undefined ? 1 : o.depart;
    var grille = el('div', 'quiz-setup-grid');
    var champs = [0, 1].map(function(i) {
      var c = cartePrenom({
        rang: i, id: idPrefixe + (i + depart), genre: !!o.genre, maxLength: o.maxLength,
        surGenre: function (g) { genres[i] = g; }
      });
      grille.appendChild(c.el);
      return c.champ;
    });
    grille.lireGenres = function () { return genres.slice(); };
    grille.lireJoueurs = function () {
      return [0, 1].map(function (i) {
        return { name: champs[i].value.trim() || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1)), gender: genres[i] || null };
      });
    };
    return grille;
  }

  // Les secondes que prend une question a laquelle les deux repondent sur le
  // meme ecran, et le choix d'une longueur (coquin, je n'ai jamais...) : des
  // touches cote a cote, la premiere retenue d'avance.
  var SECONDES_A_DEUX = 16;
  function choixLongueur(longueurs, courant, surChoix, titre) {
    var bloc = el('div', 'qd-longueur');
    if (titre) bloc.appendChild(el('p', 'qd-longueur-titre', esc(titre)));
    var rang = el('div', 'qd-longueur-choix');
    longueurs.forEach(function (o) {
      var b = el('button', 'qd-longueur-btn' + (o.n === courant ? ' est-choisi' : ''));
      b.type = 'button';
      b.setAttribute('aria-pressed', o.n === courant ? 'true' : 'false');
      b.innerHTML = '<strong>' + esc(String(o.montre || o.n)) + '</strong> ' + esc(o.unite || tg('meta.questionsWord', 'questions')) +
        (o.libelle ? '<span class="qd-longueur-nom">' + esc(o.libelle) + '</span>' : '');
      b.addEventListener('click', function () {
        rang.querySelectorAll('.qd-longueur-btn').forEach(function (x) { x.classList.remove('est-choisi'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('est-choisi'); b.setAttribute('aria-pressed', 'true');
        surChoix(o.n);
      });
      rang.appendChild(b);
    });
    bloc.appendChild(rang);
    return bloc;
  }

  // Badge de tour partage par les jeux a deux. L'ancien libelle etait une
  // ligne grise de la taille du texte courant : sur un telephone pose entre
  // deux personnes, on ne voyait plus a qui c'etait. La pastille reprend la
  // couleur et l'initiale du pion, pour que le lien avec le plateau soit
  // immediat.
  function badgeDeTour(nom, phrase, indice) {
    return '<span class="party-tour party-tour--j' + (indice + 1) + '">' +
      '<span class="party-tour-pion" aria-hidden="true">' + esc(String(nom || '?').charAt(0).toUpperCase()) + '</span>' +
      '<span class="party-tour-texte">' + esc(phrase) + '</span></span>';
  }

  // ─── Le mode a distance ───────────────────────────────────
  // Tout ce qui parle au reseau vit dans salon.js, charge seulement quand
  // quelqu'un allume l'interrupteur ou arrive avec un code dans l'adresse.
  var salonEnAttente = null;
  function chargerSalon(cb) {
    if (window.QCSalon) { cb(window.QCSalon); return; }
    if (salonEnAttente) { salonEnAttente.push(cb); return; }
    salonEnAttente = [cb];
    var sc = document.createElement('script');
    sc.src = _v('/js/salon.js'); sc.async = true;
    function fini() {
      var liste = salonEnAttente || []; salonEnAttente = null;
      liste.forEach(function (f) { try { f(window.QCSalon || null); } catch (e) {} });
    }
    sc.onload = fini;
    sc.onerror = fini;
    document.head.appendChild(sc);
  }

  // La carte « moi » du mode a distance : un prenom, et le genre si le test
  // s'en sert. Servie a l'ecran des prenoms et au formulaire de celui qui
  // rejoint, pour que les deux se ressemblent.
  function carteMoi(needsGender, valeurs) {
    var genre = (valeurs && valeurs.genre) || null;
    var c = cartePrenom({
      rang: null, memoire: 0, id: 'salon-prenom', classe: 'salon-moi',
      libelle: tg('salon.votrePrenom', 'Votre prénom'),
      autocomplete: 'given-name',
      valeur: valeurs && valeurs.nom,
      genre: !!needsGender, genreChoisi: genre,
      surGenre: function (g) { genre = g; }
    });
    return {
      el: c.el,
      champ: c.champ,
      lire: function () { return { nom: c.champ.value.trim(), genre: genre }; }
    };
  }

  // L'interrupteur « activer le mode a distance », pose sur l'ecran des
  // prenoms des tests a deux. Eteint, rien ne change : les deux cartes et le
  // bouton de depart restent tels quels. Allume, il les remplace par une
  // seule carte (moi) et deux sorties : creer la partie, ou rejoindre avec
  // un code. Le module reseau n'est charge qu'au clic sur l'une des deux.
  //   o.formulaire, o.bouton        : ce qu'il masque quand il est allume
  //   o.meta                        : la pastille, qui reste affichee
  //   o.needsGender                 : demander le genre
  //   o.creer(moi, Salon)           : { nom, genre } saisis
  //   o.rejoindre(moi, code, Salon)
  function zoneDistance(o) {
    var zone = el('div', 'salon-zone');
    var ligne = el('div', 'salon-interrupteur-ligne');
    var label = el('label', 'salon-interrupteur');
    var interrupteur = el('input');
    interrupteur.type = 'checkbox'; interrupteur.id = 'salon-interrupteur';
    interrupteur.setAttribute('role', 'switch'); interrupteur.setAttribute('aria-checked', 'false');
    label.appendChild(interrupteur);
    label.appendChild(el('span', 'salon-glissiere'));
    label.appendChild(el('span', 'salon-libelle', '<span class="salon-picto" aria-hidden="true">📲</span> ' + esc(tg('qd.distance', 'Chacun sur son téléphone'))));
    ligne.appendChild(label);
    var aideBtn = el('button', 'salon-aide-btn', '?');
    aideBtn.type = 'button';
    aideBtn.setAttribute('aria-label', tg('salon.aideBtn', 'En savoir plus sur le mode à distance'));
    aideBtn.setAttribute('aria-expanded', 'false');
    aideBtn.setAttribute('aria-controls', 'salon-aide');
    ligne.appendChild(aideBtn);
    zone.appendChild(ligne);
    var aide = el('p', 'salon-aide', esc(tg('salon.aide', '')));
    aide.id = 'salon-aide'; aide.hidden = true;
    aideBtn.addEventListener('click', function () {
      aide.hidden = !aide.hidden;
      aideBtn.setAttribute('aria-expanded', aide.hidden ? 'false' : 'true');
    });
    zone.appendChild(aide);

    var detail = el('div', 'salon-detail');
    detail.hidden = true;
    var carte = carteMoi(!!o.needsGender);
    var grille = el('div', 'quiz-setup-grid quiz-setup-grid--seul');
    grille.appendChild(carte.el);
    detail.appendChild(grille);

    var choix = el('div', 'salon-choix');
    var creer = el('button', 'btn btn-cta btn-gradient', esc(tg('salon.creer', 'Créer la partie')));
    creer.type = 'button';
    var rejoindre = el('button', 'btn btn-outline', esc(tg('salon.jaiUnCode', 'J\'ai un code')));
    rejoindre.type = 'button';
    choix.appendChild(creer); choix.appendChild(rejoindre);
    detail.appendChild(choix);

    var zoneCode = el('div', 'salon-code-zone');
    zoneCode.hidden = true;
    var codeLabel = el('label', 'block text-sm font-semibold mb-2 text-center', esc(tg('salon.codeLabel', 'Code de la partie')));
    codeLabel.setAttribute('for', 'salon-code');
    var codeChamp = el('input', 'input w-full salon-code-saisie');
    codeChamp.type = 'text'; codeChamp.id = 'salon-code'; codeChamp.maxLength = 8;
    codeChamp.autocomplete = 'off'; codeChamp.autocapitalize = 'characters'; codeChamp.spellcheck = false;
    codeChamp.placeholder = 'ABC123';
    var erreur = el('p', 'salon-erreur'); erreur.hidden = true;
    var valider = el('button', 'btn btn-cta salon-valider-code', esc(tg('salon.rejoindre', 'Rejoindre')));
    valider.type = 'button';
    zoneCode.appendChild(codeLabel); zoneCode.appendChild(codeChamp); zoneCode.appendChild(erreur); zoneCode.appendChild(valider);
    detail.appendChild(zoneCode);
    zone.appendChild(detail);

    function prenomOuFocus() {
      var moi = carte.lire();
      if (!moi.nom) { carte.champ.focus(); return null; }
      return moi;
    }
    creer.addEventListener('click', function () {
      var moi = prenomOuFocus(); if (!moi) return;
      creer.disabled = true;
      chargerSalon(function (S) {
        creer.disabled = false;
        if (!S) { erreur.textContent = tg('salon.erreurReseau', ''); erreur.hidden = false; zoneCode.hidden = false; return; }
        o.creer(moi, S);
      });
    });
    rejoindre.addEventListener('click', function () {
      zoneCode.hidden = false;
      codeChamp.focus();
    });
    function tenterRejoindre() {
      var moi = prenomOuFocus(); if (!moi) return;
      chargerSalon(function (S) {
        if (!S) { erreur.textContent = tg('salon.erreurReseau', ''); erreur.hidden = false; return; }
        var code = S.normaliserCode(codeChamp.value);
        if (!S.codeValide(code)) { erreur.textContent = tg('salon.codeInvalide', ''); erreur.hidden = false; codeChamp.focus(); return; }
        erreur.hidden = true;
        o.rejoindre(moi, code, S);
      });
    }
    valider.addEventListener('click', tenterRejoindre);
    codeChamp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tenterRejoindre(); } });
    carte.champ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!zoneCode.hidden) tenterRejoindre(); } });

    interrupteur.addEventListener('change', function () {
      var on = interrupteur.checked;
      interrupteur.setAttribute('aria-checked', on ? 'true' : 'false');
      var cache = function (x) {
        if (!x) return;
        if (Array.isArray(x)) x.forEach(function (n) { if (n) n.hidden = on; });
        else x.hidden = on;
      };
      // La pastille reste : elle est sous la description, et le nombre de
      // questions est le meme a distance.
      cache(o.formulaire); cache(o.bouton);
      detail.hidden = !on;
      if (on) setTimeout(function () { try { carte.champ.focus({ preventScroll: true }); } catch (e) {} }, 60);
    });
    return zone;
  }

  // ── Creer ou rejoindre un salon depuis l'ecran des prenoms d'un moteur ──
  // Le moteur porte quizType, modeId et son reservoir de questions, et sait
  // demarrer (demarrerADistance). Les questions jouees sont celles du
  // createur : il envoie leurs identifiants, le rejoignant remet les siennes
  // dans le meme ordre. Un moteur qui tire autrement (une longueur choisie,
  // des manches sans numero) fournit ses propres idsDepart et appliquerTirage.
  function idsDepart(moteur) {
    if (moteur.idsDepart) return moteur.idsDepart();
    return moteur.questions.map(function (q) { return q.id; });
  }
  function remettreDansLOrdre(moteur, ids) {
    var source = moteur.pool || moteur.questions || [];
    var parId = {};
    for (var i = 0; i < source.length; i++) parId[source[i].id] = source[i];
    var liste = [];
    for (var j = 0; j < ids.length; j++) if (parId[ids[j]]) liste.push(parId[ids[j]]);
    if (!liste.length || liste.length !== ids.length) return false;
    moteur.questions = liste;
    return true;
  }
  function appliquerTirage(moteur, ids) {
    if (moteur.appliquerTirage) return moteur.appliquerTirage(ids || []);
    return remettreDansLOrdre(moteur, ids || []);
  }
  function salonCreer(moteur, moi, S) {
    S.creer({
      quizType: moteur.quizType, modeId: moteur.modeId || null,
      ids: idsDepart(moteur), moi: moi, container: moteur.container,
      onPartenaire: function (partenaire, salon) { moteur.demarrerADistance(salon, 0, moi, partenaire); },
      onRetour: function () { moteur.phase = 'setup'; moteur.render(); }
    });
  }
  function salonRejoindre(moteur, moi, code, S) {
    var retour = function () { moteur.phase = 'setup'; moteur.render(); };
    S.rejoindre({
      code: code, quizType: moteur.quizType, moi: moi, container: moteur.container,
      onDepart: function (dep, salon) {
        if (!appliquerTirage(moteur, dep.ids)) {
          salon.fermer();
          S.ecranErreur(moteur.container, S.messageErreur('reseau'), { onRetour: retour });
          return;
        }
        moteur.demarrerADistance(salon, 1, moi, dep.createur);
      },
      onErreur: function (motif) { S.ecranErreur(moteur.container, S.messageErreur(motif), { onRetour: retour }); }
    });
  }
  // L'interrupteur « Activer le mode a distance » branche sur un moteur.
  function zoneDistancePour(moteur, o) {
    return zoneDistance({
      formulaire: o.formulaire, bouton: o.bouton, meta: o.meta, needsGender: !!o.needsGender,
      creer: function (moi, S) { salonCreer(moteur, moi, S); },
      rejoindre: function (moi, code, S) { salonRejoindre(moteur, moi, code, S); }
    });
  }
  // Partie rejointe par un lien : le chargeur a connecte le salon et le passe
  // au moteur dans sa configuration. Le moteur remet ses questions dans
  // l'ordre du createur et demarre. Renvoie vrai si le moteur n'a rien
  // d'autre a faire (il ne dessine pas son ecran de depart).
  function reprendrePartieRejointe(moteur, config) {
    if (!config.salon || !config.moiInfo || !config.partenaireInfo) return false;
    var S = window.QCSalon;
    if (!appliquerTirage(moteur, config.idsDepart)) {
      config.salon.fermer();
      S.ecranErreur(moteur.container, S.messageErreur('reseau'), {
        onRetour: function () { S.retirerCodeDeUrl(); location.reload(); }
      });
      return true;
    }
    moteur.demarrerADistance(config.salon, 1, config.moiInfo, config.partenaireInfo);
    return true;
  }
  // Les deux joueurs dans l'ordre createur, rejoignant, avec un prenom de
  // repli si l'un n'en a pas donne.
  function joueursDuSalon(moi, moiInfo, partenaireInfo) {
    function lire(info, rang) {
      var nom = String((info && (info.nom || info.name)) || '').trim();
      return { name: nom || tg('playerSetup.player' + (rang + 1), 'Joueur ' + (rang + 1)),
               gender: (info && (info.genre || info.gender)) || null };
    }
    var a = lire(moiInfo, moi), b = lire(partenaireInfo, 1 - moi);
    return moi === 0 ? [a, b] : [b, a];
  }
  function pointsOption(q, id) {
    var opts = (q && q.options) || [];
    for (var i = 0; i < opts.length; i++) if (opts[i].id === id) return opts[i].points || 0;
    return 0;
  }

  // ── Le tour par tour a distance, commun a tous les tests a deux ─────────
  // Un moteur qui joue a distance fournit peu de choses : la question a poser
  // a un rang donne (un texte et des options), et quoi faire des deux series
  // de reponses a la fin, avant d'afficher son ecran de resultat habituel.
  // Tout le reste est ici, une seule fois : chacun repond sur son ecran et
  // attend l'autre, les deux reponses s'affichent sur la question pour en
  // parler, et on ne passe a la suivante que quand les deux ont appuye sur
  // « Suivant ». Le resultat se calcule a l'identique des deux cotes.
  //
  //   moteur      : le moteur (son conteneur, son verrou de reponse)
  //   salon, moi  : le salon connecte, et mon rang (0 a cree, 1 a rejoint)
  //   noms        : [prenom du createur, prenom du rejoignant]
  //   couleurs    : la couleur du badge de chacun, classe CSS ou { bg, text }
  //   total       : nombre de questions
  //   question    : rang -> { texte, options: [{ id, texte }], sur }
  //   progression : rang -> libelle de la barre (facultatif)
  //   verdict     : (ma reponse, sa reponse, rang) -> { texte, accord } :
  //                 la phrase sous les deux reponses et sa couleur (accord :
  //                 vert). Facultatif : « meme reponse » ou non sinon. Une
  //                 question lue a l'envers chez l'autre (« qui fait le
  //                 premier pas ») a la meme lettre des deux cotes sans accord.
  //   surFin      : (reponses du createur, reponses du rejoignant) -> rien
  // Une question peut aussi porter grille: true (une note a donner, de 0 a
  // 10 par exemple) : les options deviennent une grille de pastilles sans
  // lettre, et bornes: [gauche, droite] nomme les deux bouts dessous.
  function TourParTour(o) {
    var self = this;
    this.moteur = o.moteur;
    this.container = o.moteur.container;
    this.salon = o.salon;
    this.moi = o.moi;
    this.noms = o.noms;
    this.couleurs = o.couleurs || ['badge-pink', 'badge-blue'];
    // Les mascottes des deux, d'apres les joueurs du moteur quand il en a
    // (genre choisi), sinon rose pour le createur et violet pour l'autre.
    this.persos = o.persos || persosDe(o.moteur.players);
    this.total = o.total;
    this.question = o.question;
    this.progression = o.progression || null;
    this.verdict = o.verdict || null;
    this.surFin = o.surFin;
    this.reponses = [new Array(this.total).fill(null), new Array(this.total).fill(null)];
    // Jusqu'a quelle question chacun a appuye sur « suivant ».
    this.pretsMoi = -1;
    this.pretsAutre = -1;
    this.questionRendue = -1;
    this.idx = 0;
    this.fini = false;
    o.moteur.tourParTour = this;

    o.salon.brancherBandeau();
    o.salon.on('reponses', function (d) {
      var arr = new Array(self.total).fill(null);
      for (var i = 0; i < Math.min(self.total, d.a.length); i++) arr[i] = d.a[i];
      self.reponses[1 - self.moi] = arr;
      // Ce qui s'affiche depend de ce qu'on sait : on redessine la question.
      if (!self.fini) self.render();
    });
    o.salon.on('pret', function (d) {
      if (d.q > self.pretsAutre) self.pretsAutre = d.q;
      if (!self.fini && self.pretsMoi >= self.idx) self.avancerSiPossible();
    });
    o.salon.on('resync', function () { self.envoyerReponses(); self.envoyerPret(); });
    o.salon.on('annule', function (d) {
      self.fini = true;
      window.QCSalon.ecranAnnulee(self.container, d.par, function () { location.reload(); });
    });
    this.render();
    // Le bandeau vit juste au-dessus du moteur : c'est lui qu'on amene en
    // haut, sinon il reste cache sous l'en-tete collant.
    smoothScroll(o.salon.bandeauEl || this.container, 'start');
  }

  TourParTour.prototype.envoyerReponses = function () {
    this.salon.envoyer('reponses', { a: this.reponses[this.moi] });
  };
  TourParTour.prototype.envoyerPret = function () {
    if (this.pretsMoi >= 0) this.salon.envoyer('pret', { q: this.pretsMoi });
  };
  TourParTour.prototype.repondues = function () {
    var n = 0;
    for (var j = 0; j < 2; j++) {
      for (var i = 0; i < this.total; i++) {
        if (this.reponses[j][i] !== null && this.reponses[j][i] !== undefined) n++;
      }
    }
    return n;
  };
  // Les deux ont appuye sur « suivant » : on avance ensemble, ou on termine.
  TourParTour.prototype.avancerSiPossible = function () {
    if (this.fini) return;
    // L'un des deux n'a pas encore appuye : l'ecran le dit et on attend.
    if (this.pretsMoi < this.idx || this.pretsAutre < this.idx) { this.render(); return; }
    if (this.idx < this.total - 1) { this.idx++; this.render(); return; }
    this.fini = true;
    this.salon.terminer();
    this.surFin(this.reponses[0], this.reponses[1]);
  };

  // Une question a distance, en quatre etapes :
  //   repondre        : je n'ai pas encore repondu
  //   attenteReponse  : j'ai repondu, l'autre pas encore (mes options figees)
  //   reveal          : les deux ont repondu, les deux choix sont marques
  //   attenteSuivant  : j'ai appuye sur suivant, j'attends que l'autre le fasse
  TourParTour.prototype.render = function () {
    var self = this;
    var idx = this.idx, total = this.total;
    var q = this.question(idx);
    var maRep = this.reponses[this.moi][idx];
    var saRep = this.reponses[1 - this.moi][idx];
    var vide = function (v) { return v === null || v === undefined; };
    var etape = vide(maRep) ? 'repondre'
      : (vide(saRep) ? 'attenteReponse' : (this.pretsMoi >= idx ? 'attenteSuivant' : 'reveal'));
    var nomMoi = this.noms[this.moi], nomAutre = this.noms[1 - this.moi];
    var S = window.QCSalon;

    // L'animation d'entree ne joue qu'a l'arrivee sur une nouvelle question :
    // les redessins d'etape sur la meme question ne doivent pas la faire sauter.
    var nouvelle = this.questionRendue !== idx;
    this.questionRendue = idx;
    this.container.innerHTML = '';
    var wrap = el('div', 'quiz-engine salon-question salon-question--' + etape + (nouvelle ? ' quiz-question-enter' : ''));

    var libelle = this.progression ? this.progression(idx)
      : (tg('question.question', 'Question') + ' ' + (idx + 1) + '/' + total);
    renderProgressBar(wrap, this.repondues(), total * 2, libelle,
      { marche: this.persos[this.moi], attend: this.persos[1 - this.moi] });

    var couleur = this.couleurs[this.moi];
    var badge = el('div', 'text-center mb-4');
    badge.innerHTML = (couleur && typeof couleur === 'object')
      ? '<span class="badge" style="background:' + couleur.bg + ';color:' + couleur.text + '">' + esc(nomMoi) + '</span>'
      : '<span class="badge ' + (couleur || 'badge-primary') + '">' + esc(nomMoi) + '</span>';
    wrap.appendChild(badge);

    if (q.sur) wrap.appendChild(el('p', 'salon-question-sur', esc(q.sur)));
    wrap.appendChild(el('h3', 'text-xl font-semibold mb-6 text-center', esc(q.texte)));

    var optionsWrap = q.grille ? this.grille(q, idx, etape, maRep, saRep) : el('div', 'space-y-2');
    var optLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    (q.grille ? [] : q.options).forEach(function (opt, k) {
      var optBtn = el('button', 'quiz-option');
      optBtn.type = 'button';
      var noms = '';
      if (etape === 'reveal' || etape === 'attenteSuivant') {
        var qui = [];
        if (maRep === opt.id) qui.push({ nom: nomMoi, cls: 'moi' });
        if (saRep === opt.id) qui.push({ nom: nomAutre, cls: 'autre' });
        if (qui.length) {
          optBtn.classList.add('salon-option--choisie');
          noms = '<span class="salon-option-noms">' + qui.map(function (x) {
            return '<span class="salon-option-nom salon-option-nom--' + x.cls + '">' + esc(x.nom) + '</span>';
          }).join('') + '</span>';
        }
      } else if (etape === 'attenteReponse' && maRep === opt.id) {
        optBtn.classList.add('selected');
      }
      optBtn.innerHTML = '<span class="quiz-option-letter">' + (optLetters[k] || '') + '</span><span>' + esc(opt.texte) + '</span>' + noms;
      if (nouvelle) optBtn.style.animationDelay = (k * 60) + 'ms';
      if (etape === 'repondre') {
        optBtn.addEventListener('click', function () {
          if (!answerLock(self.moteur)) return;
          self.reponses[self.moi][idx] = opt.id;
          self.envoyerReponses();
          self.render();
        });
      } else {
        optBtn.disabled = true;
        optBtn.classList.add('salon-option--figee');
      }
      optionsWrap.appendChild(optBtn);
    });
    wrap.appendChild(optionsWrap);

    var pied = el('div', 'salon-pied');
    function attente(texte) {
      var p = el('p', 'salon-attente');
      p.innerHTML = '<span class="salon-spinner" aria-hidden="true"></span> ' + esc(texte);
      return p;
    }
    if (etape === 'repondre') {
      if (!vide(saRep)) pied.appendChild(el('p', 'salon-indice', esc(S.avec(tg('salon.aRepondu', '{{nom}} a répondu, à vous !'), { nom: nomAutre }))));
    } else if (etape === 'attenteReponse') {
      pied.appendChild(attente(S.avec(tg('salon.attenteDe', 'Dans l\'attente de {{nom}}…'), { nom: nomAutre })));
    } else {
      var pareil = maRep === saRep;
      var dit = pareil ? tg('salon.pareil', 'Vous avez répondu la même chose !') : tg('salon.different', 'Pas la même réponse. On en parle ?');
      if (this.verdict) {
        var v = this.verdict(maRep, saRep, idx) || {};
        dit = v.texte || '';
        pareil = !!v.accord;
      }
      pied.appendChild(el('p', 'salon-verdict-question' + (pareil ? ' est-pareil' : ''), esc(dit)));
      var dernier = idx >= total - 1;
      var suivant = el('button', 'btn btn-cta btn-gradient salon-suivant',
        esc(dernier ? tg('salon.voirResultats', 'Voir nos résultats') : tg('salon.suivant', 'Suivant')));
      suivant.type = 'button';
      if (etape === 'attenteSuivant') {
        suivant.disabled = true;
        pied.appendChild(suivant);
        pied.appendChild(attente(S.avec(tg('salon.attenteSuivant', '{{nom}} n\'a pas encore cliqué sur suivant…'), { nom: nomAutre })));
      } else {
        suivant.addEventListener('click', function () {
          self.pretsMoi = idx;
          self.envoyerPret();
          self.avancerSiPossible();
        });
        pied.appendChild(suivant);
      }
    }
    wrap.appendChild(pied);
    this.container.appendChild(wrap);
  };

  // La version en grille d'une question a distance : des pastilles sans
  // lettre (les notes de 0 a 10 du « c'est un 10 mais »). A la revelation,
  // la pastille de chacun prend sa couleur et les deux notes s'ecrivent en
  // clair dessous, avec les prenoms : une pastille ne porte pas de nom.
  TourParTour.prototype.grille = function (q, idx, etape, maRep, saRep) {
    var self = this;
    var revele = etape === 'reveal' || etape === 'attenteSuivant';
    var bloc = el('div', 'notes-bloc');
    var grille = el('div', 'notes-grille' + (revele ? ' notes-grille--revelee' : ''));
    grille.setAttribute('role', 'group');
    grille.setAttribute('aria-label', q.texte || '');
    q.options.forEach(function (opt) {
      var b = el('button', 'notes-btn', esc(opt.texte));
      b.type = 'button';
      var moi = maRep === opt.id, autre = saRep === opt.id;
      if (moi && (revele || etape === 'attenteReponse')) b.classList.add('notes-btn--moi');
      if (autre && revele) b.classList.add('notes-btn--autre');
      if (etape === 'repondre') {
        b.addEventListener('click', function () {
          if (!answerLock(self.moteur)) return;
          self.reponses[self.moi][idx] = opt.id;
          self.envoyerReponses();
          self.render();
        });
      } else {
        b.disabled = true;
      }
      grille.appendChild(b);
    });
    bloc.appendChild(grille);
    if (q.bornes) {
      var bornes = el('p', 'notes-bornes');
      bornes.innerHTML = '<span>' + esc(q.bornes[0] || '') + '</span><span>' + esc(q.bornes[1] || '') + '</span>';
      bloc.appendChild(bornes);
    }
    if (revele) {
      var texte = function (id) {
        for (var i = 0; i < q.options.length; i++) if (q.options[i].id === id) return q.options[i].texte;
        return '';
      };
      var duo = el('div', 'notes-duo');
      duo.innerHTML =
        '<span class="notes-duo-item notes-duo-item--moi">' + esc(this.noms[this.moi]) + ' <b>' + esc(texte(maRep)) + '</b></span>' +
        '<span class="notes-duo-item notes-duo-item--autre">' + esc(this.noms[1 - this.moi]) + ' <b>' + esc(texte(saRep)) + '</b></span>';
      bloc.appendChild(duo);
    }
    return bloc;
  };

  // ─── Utility ──────────────────────────────────────────────
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function esc(str) {
    var d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  // Les verdicts et les conseils viennent de nos fichiers de traduction et
  // portent parfois un lien interne. On echappe tout, puis on redonne vie a
  // la petite liste de balises qu'on s'autorise, et aux liens qui restent sur
  // le site : rien d'autre ne passe.
  function escRiche(str) {
    return esc(str)
      .replace(/&lt;(\/?(?:strong|em|b|i))&gt;/g, '<$1>')
      .replace(/&lt;br\s*\/?&gt;/g, '<br>')
      .replace(/&lt;a href="(\/[^"&<>]*)"&gt;/g, '<a href="$1">')
      .replace(/&lt;\/a&gt;/g, '</a>');
  }

  // ── Phase C : partage + avis par quiz + compteur (ecran de resultat 2 colonnes) ──
  function pcLabels(lang) {
    var M = {
      fr: { share: 'Partager', close: 'Fermer', rate: 'Votre avis sur ce test en 1 clic', more: "Plus que votre / vos prénom(s), et c'est en ligne !", name: 'Votre prénom (ou vos prénoms)', comment: 'Un mot (optionnel)', submit: 'Publier mon avis', thanks: 'Votre avis sera visible après validation.', merci: 'Merci infiniment de votre soutien !', insta: 'Suivez-nous sur Instagram ❤️', err: 'Erreur, réessayez.', doneT: 'Ce test a déjà été réalisé {n} fois', doneQ: 'Ce quiz a déjà été joué {n} fois', minAvis: 'Trois étoiles ou moins ? Dites-nous ce qui n\'a pas marché, en 90 caractères au minimum.', minReste: 'Encore {n} caractères.', minPlace: 'Ce qui n\'a pas marché (90 caractères minimum)', nomRegle: 'Votre prénom doit faire de 3 à 60 caractères, espaces compris.' },
      en: { share: 'Share', close: 'Close', rate: 'Rate this test in one click', more: 'Just your first name(s), and it goes live!', name: 'Your first name(s)', comment: 'A word (optional)', submit: 'Post my review', thanks: 'Your review will show after moderation.', merci: 'Thank you so much for your support!', insta: 'Follow us on Instagram ❤️', err: 'Error, please retry.', doneT: 'This test has been taken {n} times', doneQ: 'This quiz has been played {n} times', minAvis: 'Three stars or fewer? Tell us what went wrong, in at least 90 characters.', minReste: '{n} characters to go.', minPlace: 'What went wrong (90 characters minimum)', nomRegle: 'Your first name must be 3 to 60 characters long, spaces included.' },
      es: { share: 'Compartir', close: 'Cerrar', rate: 'Tu opinión en 1 clic', more: '¡Solo tu(s) nombre(s) y se publica!', name: 'Tu nombre (o nombres)', comment: 'Una palabra (opcional)', submit: 'Publicar mi opinión', thanks: 'Tu opinión se verá tras la validación.', merci: '¡Muchísimas gracias por tu apoyo!', insta: 'Síguenos en Instagram ❤️', err: 'Error, inténtalo de nuevo.', doneT: 'Este test se ha realizado {n} veces', doneQ: 'Este quiz se ha jugado {n} veces', minAvis: '¿Tres estrellas o menos? Cuéntanos qué no ha funcionado, con 90 caracteres como mínimo.', minReste: 'Faltan {n} caracteres.', minPlace: 'Qué no ha funcionado (90 caracteres mínimo)', nomRegle: 'Tu nombre debe tener entre 3 y 60 caracteres, espacios incluidos.' },
      de: { share: 'Teilen', close: 'Schließen', rate: 'Bewertung mit 1 Klick', more: 'Nur noch dein(e) Vorname(n), dann ist sie online!', name: 'Dein Vorname (oder Vornamen)', comment: 'Ein Wort (optional)', submit: 'Bewertung veröffentlichen', thanks: 'Deine Bewertung erscheint nach der Prüfung.', merci: 'Vielen, vielen Dank für deine Unterstützung!', insta: 'Folge uns auf Instagram ❤️', err: 'Fehler, bitte erneut.', doneT: 'Dieser Test wurde {n} mal gemacht', doneQ: 'Dieses Quiz wurde {n} mal gespielt', minAvis: 'Drei Sterne oder weniger? Schreib uns, was nicht gepasst hat, mit mindestens 90 Zeichen.', minReste: 'Noch {n} Zeichen.', minPlace: 'Was nicht gepasst hat (mindestens 90 Zeichen)', nomRegle: 'Dein Vorname muss 3 bis 60 Zeichen lang sein, Leerzeichen eingeschlossen.' },
      it: { share: 'Condividi', close: 'Chiudi', rate: 'La tua opinione in 1 clic', more: 'Solo il tuo/i vostri nome(i) e va online!', name: 'Il tuo nome (o i vostri nomi)', comment: 'Una parola (facoltativo)', submit: 'Pubblica', thanks: 'La recensione sarà visibile dopo la moderazione.', merci: 'Grazie infinite per il tuo sostegno!', insta: 'Seguici su Instagram ❤️', err: 'Errore, riprova.', doneT: 'Questo test è stato fatto {n} volte', doneQ: 'Questo quiz è stato giocato {n} volte', minAvis: 'Tre stelle o meno? Dicci cosa non ha funzionato, con almeno 90 caratteri.', minReste: 'Ancora {n} caratteri.', minPlace: 'Cosa non ha funzionato (minimo 90 caratteri)', nomRegle: 'Il tuo nome deve avere da 3 a 60 caratteri, spazi inclusi.' },
      nl: { share: 'Delen', close: 'Sluiten', rate: 'Je review in 1 klik', more: 'Alleen nog je voornaam (of jullie voornamen) en hij staat online!', name: 'Je voornaam (of jullie voornamen)', comment: 'Een woord (optioneel)', submit: 'Plaats mijn review', thanks: 'Je review is zichtbaar zodra hij is gecontroleerd.', merci: 'Heel erg bedankt voor je steun!', insta: 'Volg ons op Instagram ❤️', err: 'Er ging iets mis, probeer het opnieuw.', doneT: 'Deze test is al {n} keer gedaan', doneQ: 'Deze quiz is al {n} keer gespeeld', minAvis: 'Drie sterren of minder? Vertel ons wat er niet goed ging, in minstens 90 tekens.', minReste: 'Nog {n} tekens.', minPlace: 'Wat er niet goed ging (minstens 90 tekens)', nomRegle: 'Je voornaam moet 3 tot 60 tekens hebben, spaties meegeteld.' },
      ja: { share: 'シェア', close: '閉じる', rate: 'この診断を1クリックで評価', more: 'あとは名前を入れるだけで公開されます！', name: 'お名前（ニックネームでもOK）', comment: 'ひとこと（任意）', submit: 'レビューを投稿する', thanks: 'レビューは確認後に表示されます。', merci: '応援、本当にありがとうございます！', insta: 'Instagramもフォローしてね ❤️', err: 'エラーが起きました。もう一度お試しください。', doneT: 'この診断はこれまでに{n}回行われました', doneQ: 'このクイズはこれまでに{n}回プレイされました', minAvis: '星3つ以下の場合は、よくなかった点を40文字以上で教えてください。', minReste: 'あと{n}文字です。', minPlace: 'よくなかった点（40文字以上）', nomRegle: 'お名前は1〜60文字で入力してください。' },
    };
    return M[lang] || M.fr;
  }
  function pcConfig() {
    var c = document.getElementById('reviews-config'), pq = document.getElementById('pq-reviews');
    if (!c || !pq || !c.dataset.url || !c.dataset.key) return null;
    return { url: c.dataset.url, key: c.dataset.key, slug: pq.dataset.quizSlug };
  }
  // ── L'URL qu'on met dans un message de partage ───────────────────────────
  // Les applications de messagerie ne transmettent aucun referent : un lien
  // envoye par WhatsApp, par SMS ou par Messenger arrive donc exactement
  // comme une adresse tapee a la main, et les deux se retrouvaient melangees
  // sous « direct » dans les statistiques. Le lien partage porte desormais un
  // marqueur, seul element qu'on maitrise dans la chaine.
  //
  // Le marqueur existant est retire avant d'etre repose : quelqu'un qui
  // arrive par un partage et repartage a son tour ne doit pas produire
  // « ?part&part ». Les autres parametres de l'adresse sont conserves.
  function urlDePartage() {
    try {
      var restants = [];
      var p = new URLSearchParams(location.search);
      p.forEach(function (v, k) {
        if (k === 'part') return;
        // « resultat » n'a de sens que pour la partie en cours : partage, il
        // n'ouvrirait rien et serait retire au chargement.
        if (k === 'resultat') return;
        // Le code d'un salon meurt avec la partie : partage, il ouvrirait
        // un salon vide.
        if (k === 'salon') return;
        restants.push(encodeURIComponent(k) + (v ? '=' + encodeURIComponent(v) : ''));
      });
      restants.push('part');
      return location.origin + location.pathname + '?' + restants.join('&');
    } catch (e) {
      return location.href;
    }
  }

  function pcShare(title) {
    var url = urlDePartage();
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(url); }
  }
  // ── Le frein sur les mauvaises notes ────────────────────────────────
  // Jumeau de celui de quiz-extras.js, pour le formulaire d'avis pose dans
  // l'ecran de resultat. Les deux fichiers ne se chargent pas toujours
  // ensemble, le code y est donc ecrit deux fois : une modification ici en
  // appelle une la-bas.
  //
  // Une note de quatre ou cinq etoiles arrive presque toujours avec un mot.
  // Une note de trois ou moins arrive presque toujours toute seule : c'est
  // quelqu'un qui n'a pas eu le score qu'il esperait. Sous quatre etoiles, le
  // message devient obligatoire, avec quatre-vingt-dix caracteres au minimum.
  // En japonais, un caractère porte bien plus qu'une lettre : quarante y
  // demandent autant qu'ici quatre-vingt-dix, et un prénom peut tenir en un
  // seul kanji (愛, 蓮). Jumeau de l'autre formulaire, comme le reste.
  var AVIS_JA = String(document.documentElement.lang || '').slice(0, 2) === 'ja';
  var AVIS_MIN_NOTE = 3;
  var AVIS_MIN_SIGNES = AVIS_JA ? 40 : 90;
  // Le prenom : de trois a soixante caracteres, espaces compris (Thomas,
  // 7 octobre 2026). Jumeau de quiz-extras.js, comme le reste.
  var AVIS_NOM_MIN = AVIS_JA ? 1 : 3;
  var AVIS_NOM_MAX = 60;

  function nomAvis(champ) {
    var nom = (champ && champ.value ? champ.value : '').trim();
    return { nom: nom, ok: nom.length >= AVIS_NOM_MIN && nom.length <= AVIS_NOM_MAX };
  }

  // La langue de la page part avec l'avis depuis le 12 octobre 2026 (colonne
  // lang de reviews) : le classement de l'admin range les avis par page et
  // par langue. Si la base ne connait pas encore la colonne, ou refuse la
  // langue (contrainte reviews_lang_valeur), l'avis repart sans elle, il ne
  // se perd jamais pour une information en plus. Jumeau de
  // quiz-extras.js (et de reviews.js pour l'accueil).
  var LANGUES_AVIS = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];
  function langueAvis(l) {
    l = String(l || '').slice(0, 2).toLowerCase();
    return LANGUES_AVIS.indexOf(l) >= 0 ? l : null;
  }
  function envoiAvis(url, entetes, corps) {
    var envoi = function (c) { return fetch(url, { method: 'POST', headers: entetes, body: JSON.stringify(c) }); };
    return envoi(corps).then(function (r) {
      if (r.status !== 400 || !corps.lang) return r;
      return r.clone().json().catch(function () { return null; }).then(function (e) {
        if (!e || (e.code !== 'PGRST204' && !/lang/.test(String(e.message || '')))) return r;
        var sans = {};
        Object.keys(corps).forEach(function (k) { if (k !== 'lang') sans[k] = corps[k]; });
        return envoi(sans);
      });
    });
  }

  function freinAvis(champ, note) {
    var c = (champ && champ.value ? champ.value.trim() : '');
    if (note > AVIS_MIN_NOTE) return { ok: true, reste: 0 };
    return { ok: c.length >= AVIS_MIN_SIGNES, reste: AVIS_MIN_SIGNES - c.length };
  }

  function brancheFrein(racine, L) {
    var champ = racine.querySelector('.pqx-comment');
    if (!champ) return function () {};
    var placeholderNormal = champ.placeholder;
    var lignesNormales = champ.rows || 2;
    var avert = el('p', 'pqx-min');
    avert.hidden = true;
    avert.id = 'qr-min-' + Math.random().toString(36).slice(2, 8);
    if (champ.parentNode) champ.parentNode.insertBefore(avert, champ.nextSibling);
    var noteCourante = 0;
    function rafraichis() {
      if (noteCourante === 0 || noteCourante > AVIS_MIN_NOTE) {
        avert.hidden = true;
        champ.placeholder = placeholderNormal;
        champ.removeAttribute('aria-describedby');
        champ.rows = lignesNormales;
        return;
      }
      champ.placeholder = L.minPlace;
      champ.rows = Math.max(lignesNormales, 4);
      champ.setAttribute('aria-describedby', avert.id);
      var e = freinAvis(champ, noteCourante);
      avert.hidden = false;
      avert.classList.toggle('est-atteint', e.ok);
      avert.textContent = e.ok ? L.minAvis : L.minAvis + ' ' + L.minReste.replace('{n}', e.reste);
    }
    champ.addEventListener('input', rafraichis);
    return function (note) { noteCourante = note; rafraichis(); };
  }

  // Après un avis : un grand merci et le lien vers le compte Instagram (demande
  // de Thomas, 7 octobre 2026). Le même bloc est écrit dans quiz-extras.js
  // (formulaire du bas de page) : une modification dans l'un en appelle une
  // dans l'autre, comme pour AVIS_MIN_NOTE.
  var INSTAGRAM_URL = 'https://www.instagram.com/quiz_couple_official/';
  function merciAvis(L) {
    return '<div class="pqx-thanks" style="display:flex;flex-direction:column;align-items:center;gap:.35rem"><p class="pqx-thanks-titre" style="margin:0;font-size:1.1rem;font-weight:800">' + esc(L.merci) + '</p><p class="pqx-thanks-sous" style="margin:0 0 .5rem;font-size:.85rem;font-weight:500;opacity:.8">' + esc(L.thanks) + '</p>' +
      '<a class="btn btn-cta pqx-insta" style="display:inline-flex;align-items:center;gap:.5rem" href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener">' +
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg> ' +
      esc(L.insta) + '</a></div>';
  }
  function pcReviewForm(lang) {
    var box = el('div', 'qr-review');
    var cfg = pcConfig(); var L = pcLabels(lang);
    if (!cfg || !cfg.slug) return box;
    var starsHtml = '';
    for (var s = 1; s <= 5; s++) starsHtml += '<button type="button" class="pqx-star-btn" data-star="' + s + '" aria-label="' + s + '"><svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg></button>';
    box.innerHTML = '<p class="qr-review-title">' + esc(L.rate) + '</p><div class="pqx-input-stars">' + starsHtml + '</div>'
      + '<form class="pqx-form"><div class="pqx-more" hidden><p class="pqx-more-msg">' + esc(L.more) + '</p>'
      + '<input type="text" class="pqx-name input" maxlength="' + AVIS_NOM_MAX + '" placeholder="' + esc(L.name) + '" autocomplete="off">'
      + '<textarea class="pqx-comment textarea" rows="2" maxlength="200" placeholder="' + esc(L.comment) + '"></textarea>'
      + '<button type="submit" class="pqx-submit btn btn-cta">' + esc(L.submit) + '</button>'
      + '<p class="pqx-msg" aria-live="polite"></p>'
      + '<button type="button" class="pqx-fermer">' + esc(L.close) + '</button></div></form>';
    var rating = 0;
    var majFrein = brancheFrein(box, L);
    var starBtns = box.querySelectorAll('.pqx-star-btn');
    var starsWrap = box.querySelector('.pqx-input-stars');
    var more = box.querySelector('.pqx-more');
    var nameI = box.querySelector('.pqx-name');
    function paint(n) { starBtns.forEach(function (x) { x.classList.toggle('on', +x.dataset.star <= n); }); }
    starBtns.forEach(function (b) {
      b.addEventListener('mouseenter', function () { paint(+b.dataset.star); });
      b.addEventListener('click', function () {
        rating = +b.dataset.star;
        paint(rating);
        b.classList.remove('just-picked');
        void b.offsetWidth;
        b.classList.add('just-picked');
        // Reveal du formulaire court : une seule etape percue
        if (more.hidden) { more.hidden = false; more.classList.add('pqx-more-reveal'); }
        majFrein(rating);
        if (nameI) setTimeout(function () { nameI.focus({ preventScroll: true }); }, 80);
      });
    });
    if (starsWrap) starsWrap.addEventListener('mouseleave', function () { paint(rating); });
    // Une note donnee ouvrait le formulaire sans aucun moyen de le refermer :
    // il fallait publier son avis pour recuperer l'ecran. Le bouton le replie
    // et remet les etoiles a vide, puisque rien n'a ete envoye.
    var fermer = box.querySelector('.pqx-fermer');
    if (fermer) fermer.addEventListener('click', function () {
      rating = 0;
      paint(0);
      majFrein(0);
      more.hidden = true;
      more.classList.remove('pqx-more-reveal');
    });
    box.querySelector('.pqx-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = box.querySelector('.pqx-msg');
      var nom = nomAvis(nameI);
      var name = nom.nom;
      if (!rating) { if (msg) { msg.textContent = L.err; msg.className = 'pqx-msg err'; } return; }
      if (!nom.ok) {
        if (msg) { msg.textContent = L.nomRegle; msg.className = 'pqx-msg err'; }
        if (nameI) { nameI.setAttribute('aria-invalid', 'true'); nameI.focus({ preventScroll: true }); }
        return;
      }
      if (nameI) nameI.removeAttribute('aria-invalid');
      var champC = box.querySelector('.pqx-comment');
      var frein = freinAvis(champC, rating);
      if (!frein.ok) {
        if (msg) { msg.textContent = L.minAvis + ' ' + L.minReste.replace('{n}', frein.reste); msg.className = 'pqx-msg err'; }
        majFrein(rating);
        if (champC) champC.focus({ preventScroll: true });
        return;
      }
      var sub = box.querySelector('.pqx-submit'); if (sub) sub.disabled = true;
      var body = { author_name: name.substring(0, AVIS_NOM_MAX), rating: rating, quiz_slug: cfg.slug, is_approved: false };
      var cm = box.querySelector('.pqx-comment').value.trim(); if (cm) body.comment = cm.substring(0, 200);
      if (langueAvis(lang)) body.lang = langueAvis(lang);
      envoiAvis(cfg.url + '/rest/v1/reviews', { 'Content-Type': 'application/json', 'apikey': cfg.key, 'Authorization': 'Bearer ' + cfg.key, 'Prefer': 'return=minimal' }, body)
        .then(function (r) { if (r.ok || r.status === 201) { box.querySelector('.pqx-form').innerHTML = merciAvis(L); } else throw new Error('x'); })
        .catch(function () { if (msg) { msg.textContent = L.err; msg.className = 'pqx-msg err'; } if (sub) sub.disabled = false; });
    });
    return box;
  }
  function shuffleArray(arr) {
    var shuffled = arr.slice();
    for (var i = shuffled.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = temp;
    }
    return shuffled;
  }

  // ── Motion / accessibility helpers ────────────────────────
  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // On ne déplace la page que si la cible est entièrement hors de l'écran.
  //
  // Avant, chaque réponse, chaque vote, chaque changement d'écran recollait le
  // haut du moteur en haut de la fenêtre. Le moteur était pourtant déjà sous
  // les yeux : la page sautait sans raison, à chaque clic, pendant toute la
  // partie. C'est désagréable au point de faire quitter la page, et sur les
  // jeux au moteur haut placé le bandeau venait mordre sur le texte au-dessus.
  //
  // La règle est donc simple : si on voit déjà ne serait-ce qu'un bout de la
  // cible, on ne touche à rien, l'écran reste strictement immobile. Le
  // défilement ne subsiste que comme filet de sécurité, quand ce qui vient
  // d'apparaître se trouve complètement en dehors du champ de vision.
  function smoothScroll(node, block) {
    if (!node) return;
    // Un resultat qui a pris son adresse a deja son propre defilement
    // (defileVersLeVerdict) : le centrer ici l'emmenait sous le verdict.
    if (node.getAttribute && node.getAttribute('data-arrivee')) return;
    try {
      var r = node.getBoundingClientRect();
      var h = window.innerHeight || document.documentElement.clientHeight;
      var visible = r.bottom > 0 && r.top < h;
      if (visible) return;
      node.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: block || 'center' });
    } catch (e) { try { node.scrollIntoView(); } catch (_) {} }
  }

  // Tween a percentage value 0→target inside an element (count-up effect)
  function animateCountUp(elemId, target) {
    var node = document.getElementById(elemId);
    if (!node) return;
    if (prefersReducedMotion()) { node.textContent = target + '%'; return; }
    var startTs = null, duration = 900;
    function step(ts) {
      if (startTs === null) startTs = ts;
      var t = Math.min((ts - startTs) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      node.textContent = Math.round(target * eased) + '%';
      if (t < 1) requestAnimationFrame(step); else node.textContent = target + '%';
    }
    requestAnimationFrame(step);
  }

  var _scoreRingSeq = 0;


  // ─── SVG Icons ────────────────────────────────────────────
  var ICONS = {
    heart: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    users: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    mapPin: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    flame: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 23c-3.6 0-8-2.4-8-8.3C4 8.4 9.5 3.2 11.1 1.6c.3-.3.8-.3 1.1-.1.3.2.5.5.4.9-.3 2.2.5 3.7 1.6 5.4 1 1.5 2.1 3.2 2.4 5.7.4 3.4-1 6.5-4.6 6.5z"/></svg>',
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    cross: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    plus: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    trash: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    share: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>'
  };

  // ── Message de partage ────────────────────────────────────
  // Le partage ne doit jamais se resumer a l'URL : on compose une phrase qui
  // porte le score, le nom du quiz, le verdict obtenu et une invitation.
  //   { type: 'solo' | 'duo' | 'profil' | 'fun',
  //     score, total, pct, verdict }
  // L'emoji vient du quiz et jamais du score : sur les tests ou un score eleve
  // est un mauvais signe (toxique, PN, divorce), un 🎉 serait deplace.
  function nomDuQuiz() {
    // Deux pages portent leur moteur dans un conteneur a elles : sans ce
    // repli, le partage retombait sur le H1 entier et sur l'emoji par defaut.
    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
    var cle = quizEl ? quizEl.dataset.quiz : '';
    var fiche = null;
    for (var i = 0; i < ALL_QUIZZES_LIST.length; i++) {
      if (ALL_QUIZZES_LIST[i].key === cle) { fiche = ALL_QUIZZES_LIST[i]; break; }
    }
    var nom = '';
    if (fiche) nom = tg('quizNames.' + fiche.route, '');
    if (!nom || nom.indexOf('quizNames.') === 0) {
      var h1 = document.querySelector('h1');
      nom = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
    }
    return { nom: nom, emoji: fiche ? fiche.icon : '💜' };
  }

  function messagePartage(o) {
    o = o || {};
    var q = nomDuQuiz();
    var type = o.type || 'fun';
    var phrase;
    if (type === 'solo' && o.total) phrase = tg('share.soloScore', 'J\'ai obtenu {{score}}/{{total}} au {{quiz}}');
    else if (type === 'solo') phrase = tg('share.soloPct', 'J\'ai obtenu {{pct}} % au {{quiz}}');
    else if (type === 'cartes') phrase = tg('share.duoCartes', 'On a relevé {{score}} cartes sur {{total}} au {{quiz}}');
    else if (type === 'plateau') phrase = tg('share.plateau', '{{nom}} gagne la partie en {{score}} tours au {{quiz}}');
    else if (type === 'duo' && o.points) phrase = tg('share.duoPoints', 'On a marqué {{score}} points au {{quiz}}');
    else if (type === 'duo') phrase = tg('share.duoPct', 'On a obtenu {{pct}} % au {{quiz}}');
    else if (type === 'profil') phrase = tg('share.profil', 'J\'ai fait le {{quiz}}');
    else phrase = tg('share.fun', 'On vient de faire le {{quiz}}');

    phrase = phrase
      .replace(/\{\{quiz\}\}/g, q.nom)
      .replace(/\{\{nom\}\}/g, o.nom)
      .replace(/\{\{score\}\}/g, o.score)
      .replace(/\{\{total\}\}/g, o.total)
      .replace(/\{\{pct\}\}/g, o.pct);

    if (o.verdict) {
      phrase += tg('share.verdict', ' : « {{result}} »').replace(/\{\{result\}\}/g, o.verdict);
    }

    var appel = type === 'solo' ? tg('share.ctaSolo', 'Et vous, vous en êtes où ? Faites le test 👉')
      : (type === 'duo' || type === 'cartes' || type === 'plateau') ? tg('share.ctaDuo', 'Et vous, vous faites combien ? Essayez 👉')
      : type === 'profil' ? tg('share.ctaProfil', 'Et vous, quel est le vôtre ? 👉')
      : tg('share.ctaFun', 'À votre tour 👉');

    return q.emoji + ' ' + phrase + '\n' + appel + ' ' + urlDePartage();
  }

  // ── Share result (Web Share API with copy fallback) ──
  // `partage` est soit l'objet decrit ci-dessus, soit une chaine deja prete.
  function renderShareButton(wrap, partage) {
    var shareRow = el('div', 'result-share-row mt-6');
    var btn = el('button', 'result-share-btn');
    var label = tg('result.shareYourResult', 'Partagez votre résultat !');
    btn.innerHTML = ICONS.share + '<span>' + esc(label) + '</span>';

    function flashCopied() {
      var original = btn.innerHTML;
      btn.classList.add('result-share-btn--copied');
      btn.innerHTML = ICONS.check + '<span>' + esc(tg('share.messageCopied', 'Message copié ! 💜')) + '</span>';
      setTimeout(function() {
        btn.innerHTML = original;
        btn.classList.remove('result-share-btn--copied');
      }, 2200);
    }
    function fallbackCopy(text) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.focus(); ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        flashCopied();
      } catch (e) {}
    }

    btn.addEventListener('click', function() {
      // Le message contient deja l'URL. On ne passe donc pas `url` a
      // navigator.share : plusieurs applications ne retiennent que ce champ et
      // laissent tomber le texte, ce qui ne partageait qu'un lien nu.
      var texte = typeof partage === 'string' ? partage + '\n' + urlDePartage() : messagePartage(partage);
      if (navigator.share) {
        navigator.share({ title: tg('share.titre', 'Quiz Couple'), text: texte }).catch(function() {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texte).then(flashCopied).catch(function() { fallbackCopy(texte); });
      } else {
        fallbackCopy(texte);
      }
    });

    shareRow.appendChild(btn);
    // L'image de story ne doit jamais pouvoir casser un ecran de resultat :
    // tout echec (canvas absent, police, memoire) laisse le partage texte seul.
    try { renderStoryShare(shareRow, partage); } catch (e) {}
    wrap.appendChild(shareRow);
  }

  // ─── Image de résultat pour les stories ───────────────────────────────────
  // Le partage texte passe bien sur WhatsApp, mais sur Instagram, TikTok,
  // Snapchat ou Facebook, ce qui circule c'est une image verticale. On dessine
  // donc le résultat au canvas, en 1080x1920, dans trois visuels au choix.
  // Tout est tracé à la main (dégradés, bulles, cœurs) : aucune ressource à
  // télécharger, pas d'emoji dont le rendu dépend du téléphone, et l'image
  // sort en une frame même hors connexion.
  var STORY_L = 1080, STORY_H = 1920;

  // Les prénoms au moment du résultat, quel que soit le moteur : chaque
  // famille de moteurs a son champ, on les essaie dans l'ordre. Un moteur
  // sans prénoms rend un tableau vide et l'image garde son étiquette générique.
  function nomsPartage(m) {
    if (!m || m === window) return [];
    var bruts = [];
    if (typeof m.playerName === 'string' && m.playerName) bruts = [m.playerName];
    else if (m.noms && m.noms.length) bruts = m.noms;
    else if (m.joueurs && m.joueurs.length) bruts = m.joueurs;
    else if (m.players && m.players.length) bruts = m.players;
    var noms = [];
    for (var i = 0; i < bruts.length; i++) {
      var n = bruts[i];
      if (n && typeof n === 'object') n = n.name || n.nom || '';
      n = String(n || '').trim();
      if (n) noms.push(n);
    }
    return noms;
  }

  function storyDonnees(partage) {
    var o = (partage && typeof partage === 'object') ? partage : {};
    var q = nomDuQuiz();
    var score = '';
    if (o.pct !== undefined && o.pct !== null && o.pct !== '') score = pctTexte(langueDuMoteur(), o.pct);
    else if (o.score !== undefined && o.score !== null && o.total) score = o.score + '/' + o.total;
    else if (o.score !== undefined && o.score !== null && o.score !== '') score = String(o.score);
    // Les prénoms prennent la place de l'étiquette générique : « Léa & Hugo »
    // dit bien mieux « c'est nous » que « Notre résultat ». Au-delà de trois
    // prénoms, la ligne devient illisible, on repasse au générique.
    var noms = o.noms || [];
    var qui = '';
    if (noms.length >= 1 && noms.length <= 3) qui = noms.join(' & ');
    var etiquette = qui || ((o.type === 'duo' || o.type === 'cartes' || o.type === 'plateau')
      ? tg('story.scoreDuo', 'Notre résultat')
      : tg('story.scoreSolo', 'Mon résultat'));
    // Les guillemets suivent la langue : on reprend ceux du message texte
    // (« » en français, “ ” en anglais, „ “ en allemand...), et une insécable
    // les colle au texte pour qu'un guillemet ne parte jamais seul à la ligne.
    var verdictCite = '';
    if (o.verdict) {
      var gabarit = tg('share.verdict', ' : « {{result}} »').replace(/^\s*[:：]\s*/, '');
      verdictCite = gabarit.replace(/\{\{result\}\}/g, o.verdict)
        .replace(/^([«„“"]) /, '$1 ').replace(/ ([»“”"])$/, ' $1');
    }
    return {
      quiz: q.nom || 'Quiz Couple',
      score: score,
      verdict: verdictCite,
      etiquette: etiquette,
      cta: tg('story.ctaImage', 'Fais le test toi aussi sur'),
      url: 'quiz-couple.com'
    };
  }

  // Découpe un texte en lignes qui tiennent dans maxL, deux lignes au plus :
  // au-delà, on tronque avec une ellipse plutôt que de rapetisser à l'infini.
  // La coupe se fait sur l'espace simple : l'insécable reste collée au mot.
  function storyLignes(ctx, texte, maxL, maxLignes) {
    var mots = String(texte).split(' '), lignes = [], courante = '';
    for (var i = 0; i < mots.length; i++) {
      var essai = courante ? courante + ' ' + mots[i] : mots[i];
      if (ctx.measureText(essai).width <= maxL || !courante) courante = essai;
      else { lignes.push(courante); courante = mots[i]; }
    }
    if (courante) lignes.push(courante);
    if (lignes.length > maxLignes) {
      lignes = lignes.slice(0, maxLignes);
      var der = lignes[maxLignes - 1];
      while (der && ctx.measureText(der + '…').width > maxL) der = der.slice(0, -1).replace(/\s+$/, '');
      lignes[maxLignes - 1] = der + '…';
    }
    return lignes;
  }

  function storyFont(px, gras, poppins) {
    return (gras ? '700 ' : '400 ') + px + 'px ' + (poppins ? "'Poppins', " : '') +
      "'Inter', system-ui, -apple-system, sans-serif";
  }

  // Un texte long rétrécit avant d'être tronqué : on descend le corps
  // jusqu'à ce qu'il tienne dans le nombre de lignes autorisé.
  function storyLignesAjuste(ctx, texte, maxL, maxLignes, px, pxMin) {
    var essai = px;
    while (essai > pxMin) {
      ctx.font = storyFont(essai, true);
      var lignes = storyLignes(ctx, texte, maxL, maxLignes + 1);
      if (lignes.length <= maxLignes) return { lignes: lignes, px: essai };
      essai -= 4;
    }
    ctx.font = storyFont(pxMin, true);
    return { lignes: storyLignes(ctx, texte, maxL, maxLignes), px: pxMin };
  }

  // Le corps qui fait tenir un texte d'une ligne dans sa forme : le score
  // dans le cercle ou le cœur, les prénoms dans leur bandeau. Laisse la
  // police réglée sur le corps retenu.
  function storyCorps(ctx, texte, maxL, px, pxMin, poppins) {
    var essai = px;
    while (essai > pxMin) {
      ctx.font = storyFont(essai, true, poppins);
      if (ctx.measureText(texte).width <= maxL) return essai;
      essai -= 6;
    }
    ctx.font = storyFont(pxMin, true, poppins);
    return pxMin;
  }

  function storyPastille(ctx, x, y, l, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + l, y, x + l, y + h, r);
    ctx.arcTo(x + l, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + l, y, r);
    ctx.closePath();
  }

  function storyCoeur(ctx, cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.38);
    ctx.bezierCurveTo(cx - s * 0.62, cy - s * 0.02, cx - s * 0.34, cy - s * 0.5, cx, cy - s * 0.18);
    ctx.bezierCurveTo(cx + s * 0.34, cy - s * 0.5, cx + s * 0.62, cy - s * 0.02, cx, cy + s * 0.38);
    ctx.closePath();
  }

  // Le texte centré multi-lignes revient dans les trois visuels.
  function storyTexteCentre(ctx, lignes, cx, y, interligne) {
    for (var i = 0; i < lignes.length; i++) ctx.fillText(lignes[i], cx, y + i * interligne);
    return y + (lignes.length - 1) * interligne;
  }

  // La marque en haut de l'image : un cœur dessiné + « Quiz Couple ».
  // Pas d'emoji, le rendu est identique sur tous les téléphones.
  function storyMarque(ctx, y, fond, couleurTexte, couleurCoeur) {
    ctx.font = storyFont(44, true, true);
    var texte = 'Quiz Couple';
    var lT = ctx.measureText(texte).width;
    var coeurS = 46, ecart = 20, marge = 52, h = 96;
    var lM = lT + coeurS + ecart + marge * 2;
    var x = (STORY_L - lM) / 2;
    if (fond) {
      storyPastille(ctx, x, y, lM, h, h / 2);
      ctx.fillStyle = fond;
      ctx.fill();
    }
    storyCoeur(ctx, x + marge + coeurS / 2, y + h / 2 + 2, coeurS);
    ctx.fillStyle = couleurCoeur;
    ctx.fill();
    ctx.fillStyle = couleurTexte;
    ctx.textAlign = 'left';
    ctx.fillText(texte, x + marge + coeurS + ecart, y + h / 2 + 15);
    ctx.textAlign = 'center';
  }

  // La pastille « quiz-couple.com » du bas, partagée par les trois visuels ;
  // seules les couleurs changent.
  function storyPied(ctx, d, yCta, couleurCta, fondPastille, couleurUrl, contour) {
    ctx.textAlign = 'center';
    ctx.font = storyFont(40, false);
    ctx.fillStyle = couleurCta;
    ctx.fillText(d.cta, STORY_L / 2, yCta);
    ctx.font = storyFont(56, true, true);
    var lUrl = ctx.measureText(d.url).width + 120, hUrl = 108;
    var xUrl = (STORY_L - lUrl) / 2, yUrl = yCta + 44;
    storyPastille(ctx, xUrl, yUrl, lUrl, hUrl, hUrl / 2);
    ctx.fillStyle = fondPastille;
    ctx.fill();
    if (contour) { ctx.strokeStyle = contour; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = couleurUrl;
    ctx.fillText(d.url, STORY_L / 2, yUrl + hUrl / 2 + 20);
  }

  // ── Visuel 1 : le dégradé signature, bulles et cœurs flottants ──
  function storyVisuel1(ctx, d) {
    var fond = ctx.createLinearGradient(0, 0, STORY_L, STORY_H);
    fond.addColorStop(0, 'hsl(340, 70%, 62%)');
    fond.addColorStop(1, 'hsl(270, 45%, 42%)');
    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, STORY_L, STORY_H);

    var bulles = [[130, 240, 110, 0.10], [950, 170, 150, 0.08], [990, 620, 70, 0.12], [90, 890, 55, 0.14],
      [180, 1560, 130, 0.09], [930, 1420, 100, 0.10], [540, 130, 45, 0.12], [880, 1750, 60, 0.12]];
    for (var i = 0; i < bulles.length; i++) {
      ctx.beginPath();
      ctx.arc(bulles[i][0], bulles[i][1], bulles[i][2], 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + bulles[i][3] + ')';
      ctx.fill();
    }
    var coeurs = [[100, 480, 70, 0.25, -0.3], [980, 380, 55, 0.3, 0.25], [940, 950, 80, 0.22, 0.15],
      [140, 1200, 50, 0.3, -0.2], [850, 1620, 65, 0.25, -0.15], [230, 1780, 85, 0.2, 0.3]];
    for (i = 0; i < coeurs.length; i++) {
      ctx.save();
      ctx.translate(coeurs[i][0], coeurs[i][1]);
      ctx.rotate(coeurs[i][4]);
      storyCoeur(ctx, 0, 0, coeurs[i][2]);
      ctx.fillStyle = 'rgba(255,255,255,' + coeurs[i][3] + ')';
      ctx.fill();
      ctx.restore();
    }

    ctx.textAlign = 'center';
    storyMarque(ctx, 150, 'rgba(255,255,255,0.95)', 'hsl(340, 65%, 45%)', 'hsl(340, 70%, 58%)');

    var pxEti = storyCorps(ctx, d.etiquette.toUpperCase(), 880, 52, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(d.etiquette.toUpperCase(), STORY_L / 2, 452);

    var cy = 810, r = 300;
    ctx.save();
    ctx.shadowColor = 'rgba(60, 10, 60, 0.35)';
    ctx.shadowBlur = 70;
    ctx.shadowOffsetY = 24;
    ctx.beginPath();
    ctx.arc(STORY_L / 2, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(STORY_L / 2, cy, r + 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 6;
    ctx.stroke();

    var accent = ctx.createLinearGradient(STORY_L / 2 - r, cy - r, STORY_L / 2 + r, cy + r);
    accent.addColorStop(0, 'hsl(340, 70%, 55%)');
    accent.addColorStop(1, 'hsl(270, 50%, 48%)');
    ctx.fillStyle = accent;
    if (d.score) {
      // Le score reste dans le cercle quelle que soit sa longueur : le corps
      // descend jusqu'à ce que le texte tienne dans la corde utile.
      var pxScore = storyCorps(ctx, d.score, 440, 200, 90, true);
      ctx.fillText(d.score, STORY_L / 2, cy + pxScore * 0.34);
    } else {
      storyCoeur(ctx, STORY_L / 2, cy, 340);
      ctx.fill();
    }

    ctx.fillStyle = '#fff';
    ctx.font = storyFont(64, true, true);
    var lignesQuiz = storyLignes(ctx, d.quiz, 880, 2);
    var yQuiz = storyTexteCentre(ctx, lignesQuiz, STORY_L / 2, 1270, 82);

    var basVerdict = yQuiz;
    if (d.verdict) {
      var aj = storyLignesAjuste(ctx, d.verdict, 760, 2, 48, 36);
      var lignesV = aj.lignes, inter = Math.round(aj.px * 1.32);
      var hV = 70 + lignesV.length * inter;
      var lV = 0;
      for (i = 0; i < lignesV.length; i++) lV = Math.max(lV, ctx.measureText(lignesV[i]).width);
      lV += 130;
      var yV = yQuiz + 70;
      storyPastille(ctx, (STORY_L - lV) / 2, yV, lV, hV, hV / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.fill();
      ctx.fillStyle = 'hsl(335, 55%, 38%)';
      storyTexteCentre(ctx, lignesV, STORY_L / 2, yV + 46 + aj.px * 0.72, inter);
      basVerdict = yV + hV;
    }

    storyPied(ctx, d, Math.max(basVerdict + 130, 1700), 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0.16)', '#fff', 'rgba(255,255,255,0.7)');
  }

  // ── Visuel 2 : fond crème, carte blanche arrondie, semis de cœurs ──
  function storyVisuel2(ctx, d) {
    ctx.fillStyle = 'hsl(18, 64%, 96%)';
    ctx.fillRect(0, 0, STORY_L, STORY_H);
    for (var ly = 0; ly < 13; ly++) {
      for (var lx = 0; lx < 7; lx++) {
        var px = lx * 170 + (ly % 2 ? 85 : 0), py = ly * 160 + 40;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(((lx + ly) % 3 - 1) * 0.35);
        storyCoeur(ctx, 0, 0, 34);
        ctx.fillStyle = 'hsla(340, 65%, 62%, 0.10)';
        ctx.fill();
        ctx.restore();
      }
    }

    // La carte s'ajuste au texte : on mesure d'abord, on dessine ensuite,
    // sinon un nom de test court laisse un grand vide blanc en bas.
    var cx = STORY_L / 2, xC = 96, lC = STORY_L - 192;
    ctx.textAlign = 'center';
    ctx.font = storyFont(62, true, true);
    var lignesQuiz = storyLignes(ctx, d.quiz, lC - 160, 2);
    var lignesV = null, pxV = 46;
    if (d.verdict) {
      var ajV = storyLignesAjuste(ctx, d.verdict, lC - 240, 2, 46, 36);
      lignesV = ajV.lignes;
      pxV = ajV.px;
    }
    var interV = Math.round(pxV * 1.32);
    var yC = lignesQuiz.length > 1 ? 440 : 480;
    var basQuiz = yC + 250 + (lignesQuiz.length - 1) * 78;
    var basScore = basQuiz + (d.score ? 320 : 330);
    var basCarte = basScore + (lignesV ? 104 + lignesV.length * interV : 0) + 80;
    var hC = basCarte - yC;

    ctx.save();
    ctx.shadowColor = 'hsla(340, 60%, 45%, 0.22)';
    ctx.shadowBlur = 80;
    ctx.shadowOffsetY = 30;
    storyPastille(ctx, xC, yC, lC, hC, 72);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();

    // Le ruban porte les prénoms (ou l'étiquette générique) et rétrécit
    // pour rester dans la carte.
    var pxR = storyCorps(ctx, d.etiquette, lC - 200, 48, 32, true);
    var lR = ctx.measureText(d.etiquette).width + 130, hR = 110;
    var grad = ctx.createLinearGradient(cx - lR / 2, 0, cx + lR / 2, 0);
    grad.addColorStop(0, 'hsl(340, 70%, 58%)');
    grad.addColorStop(1, 'hsl(270, 45%, 52%)');
    ctx.save();
    ctx.shadowColor = 'hsla(340, 70%, 45%, 0.4)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 10;
    storyPastille(ctx, cx - lR / 2, yC - hR / 2, lR, hR, hR / 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.fillText(d.etiquette, cx, yC + pxR * 0.36);

    ctx.fillStyle = 'hsl(335, 25%, 22%)';
    ctx.font = storyFont(62, true, true);
    storyTexteCentre(ctx, lignesQuiz, cx, yC + 250, 78);

    var accent = ctx.createLinearGradient(cx - 250, 0, cx + 250, 0);
    accent.addColorStop(0, 'hsl(340, 70%, 55%)');
    accent.addColorStop(1, 'hsl(270, 50%, 48%)');
    ctx.fillStyle = accent;
    if (d.score) {
      var pxScore = storyCorps(ctx, d.score, lC - 260, 210, 90, true);
      ctx.fillText(d.score, cx, basQuiz + 170 + pxScore * 0.34);
    } else {
      storyCoeur(ctx, cx, basQuiz + 190, 300);
      ctx.fill();
    }

    if (lignesV) {
      ctx.font = storyFont(pxV, true);
      var hV = 64 + lignesV.length * interV, lV = 0;
      for (var i = 0; i < lignesV.length; i++) lV = Math.max(lV, ctx.measureText(lignesV[i]).width);
      lV += 120;
      storyPastille(ctx, cx - lV / 2, basScore + 24, lV, hV, hV / 2);
      ctx.fillStyle = 'hsl(340, 65%, 95%)';
      ctx.fill();
      ctx.fillStyle = 'hsl(335, 55%, 42%)';
      storyTexteCentre(ctx, lignesV, cx, basScore + 44 + pxV * 0.72, interV);
    }

    storyPied(ctx, d, Math.max(basCarte + 130, 1700), 'hsl(335, 25%, 40%)', 'hsl(340, 65%, 92%)', 'hsl(335, 60%, 42%)', null);
  }

  // ── Visuel 3 : nuit néon, cœur lumineux ──
  function storyVisuel3(ctx, d) {
    ctx.fillStyle = 'hsl(268, 45%, 10%)';
    ctx.fillRect(0, 0, STORY_L, STORY_H);
    var halo = ctx.createRadialGradient(STORY_L / 2, 760, 80, STORY_L / 2, 760, 900);
    halo.addColorStop(0, 'hsla(320, 80%, 45%, 0.28)');
    halo.addColorStop(1, 'hsla(268, 45%, 10%, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, STORY_L, STORY_H);

    var graines = [[90, 160, 3], [240, 90, 2], [520, 200, 2.6], [820, 120, 3.4], [1000, 300, 2],
      [80, 640, 2.4], [1010, 760, 3], [150, 1120, 2], [960, 1180, 2.6], [110, 1500, 3],
      [890, 1560, 2.2], [420, 1820, 2.6], [700, 1760, 2], [560, 60, 2], [980, 1860, 2.8]];
    for (var i = 0; i < graines.length; i++) {
      ctx.beginPath();
      ctx.arc(graines[i][0], graines[i][1], graines[i][2], 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.save();
    ctx.shadowColor = 'hsl(340, 90%, 60%)';
    ctx.shadowBlur = 26;
    storyMarque(ctx, 150, null, '#fff', 'hsl(340, 95%, 64%)');
    ctx.restore();

    // Les prénoms au-dessus du cœur, hors de la forme pour ne jamais la chevaucher.
    var pxEti = storyCorps(ctx, d.etiquette.toUpperCase(), 880, 46, 32);
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'hsl(340, 90%, 60%)';
    ctx.shadowBlur = 22;
    ctx.fillText(d.etiquette.toUpperCase(), STORY_L / 2, 430);
    ctx.restore();

    var cy = 850, s = 600;
    ctx.save();
    ctx.strokeStyle = 'hsl(340, 95%, 64%)';
    ctx.lineWidth = 12;
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'hsl(340, 95%, 58%)';
    ctx.shadowBlur = 60;
    storyCoeur(ctx, STORY_L / 2, cy, s);
    ctx.stroke();
    ctx.shadowBlur = 24;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'hsl(340, 95%, 62%)';
    ctx.shadowBlur = 42;
    if (d.score) {
      // Le cœur se resserre vers le bas : la largeur utile est prise à
      // hauteur du texte, et le corps descend jusqu'à y tenir.
      var pxScore = storyCorps(ctx, d.score, 400, 170, 80, true);
      ctx.fillText(d.score, STORY_L / 2, cy + pxScore * 0.30);
    } else {
      storyCoeur(ctx, STORY_L / 2, cy, 260);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#fff';
    ctx.font = storyFont(62, true, true);
    var lignesQuiz = storyLignes(ctx, d.quiz, 880, 2);
    var yQuiz = storyTexteCentre(ctx, lignesQuiz, STORY_L / 2, 1330, 80);

    var basVerdict = yQuiz;
    if (d.verdict) {
      var aj = storyLignesAjuste(ctx, d.verdict, 760, 2, 46, 36);
      var lignesV = aj.lignes, inter = Math.round(aj.px * 1.32);
      var hV = 66 + lignesV.length * inter, lV = 0;
      for (i = 0; i < lignesV.length; i++) lV = Math.max(lV, ctx.measureText(lignesV[i]).width);
      lV += 130;
      var yV = yQuiz + 66;
      ctx.save();
      storyPastille(ctx, (STORY_L - lV) / 2, yV, lV, hV, hV / 2);
      ctx.strokeStyle = 'hsl(268, 80%, 72%)';
      ctx.lineWidth = 5;
      ctx.shadowColor = 'hsl(268, 80%, 65%)';
      ctx.shadowBlur = 26;
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'hsl(268, 90%, 88%)';
      storyTexteCentre(ctx, lignesV, STORY_L / 2, yV + 44 + aj.px * 0.72, inter);
      basVerdict = yV + hV;
    }

    storyPied(ctx, d, Math.max(basVerdict + 130, 1700), 'hsla(268, 80%, 88%, 0.9)', 'hsla(340, 90%, 60%, 0.16)', '#fff', 'hsl(340, 90%, 60%)');
  }

  var STORY_VISUELS = [storyVisuel1, storyVisuel2, storyVisuel3];

  function storyDessine(indice, d, echelle) {
    var canvas = document.createElement('canvas');
    canvas.width = Math.round(STORY_L * echelle);
    canvas.height = Math.round(STORY_H * echelle);
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(echelle, echelle);
    ctx.textBaseline = 'alphabetic';
    STORY_VISUELS[indice](ctx, d);
    return canvas;
  }

  // Les logos des réseaux où l'image a sa place. Facebook a bien des stories,
  // au même format vertical que les autres.
  var STORY_RESEAUX = [
    { nom: 'Instagram', html: '<span class="story-reseau story-reseau--ig"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.2" cy="6.8" r="1.15" fill="#fff" stroke="none"/></svg></span>' },
    { nom: 'TikTok', html: '<span class="story-reseau story-reseau--tt"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></span>' },
    { nom: 'Snapchat', html: '<span class="story-reseau story-reseau--sc"><svg viewBox="0 0 24 24" fill="#fff" stroke="rgba(0,0,0,0.14)" stroke-width="0.6"><path d="M12 2.6c-3.1 0-5.3 2.3-5.3 5.4v3c0 .4-.35.72-.86.9l-2 .76c-.55.21-.55.98 0 1.19l2.62.98c.4.15.7.5.8.92l.26.98c.12.44.6.68 1.04.55.76-.23 2.1-.56 3.44-.56s2.68.33 3.44.56c.44.13.92-.11 1.04-.55l.26-.98c.1-.42.4-.77.8-.92l2.62-.98c.55-.21.55-.98 0-1.19l-2-.76c-.51-.18-.86-.5-.86-.9V8c0-3.1-2.2-5.4-5.3-5.4z"/></svg></span>' },
    { nom: 'Facebook', html: '<span class="story-reseau story-reseau--fb"><svg viewBox="0 0 24 24" fill="#fff"><path d="M13.6 21v-7.4h2.5l.38-2.9H13.6V8.85c0-.84.23-1.41 1.44-1.41h1.54V4.85c-.27-.04-1.18-.12-2.24-.12-2.22 0-3.74 1.36-3.74 3.85v2.12H8.1v2.9h2.5V21h3z"/></svg></span>' }
  ];

  function renderStoryShare(shareRow, partage) {
    var canvasTest = document.createElement('canvas');
    if (!canvasTest.getContext || !canvasTest.getContext('2d') || !canvasTest.toBlob) return;

    var d = storyDonnees(partage);
    var bloc = el('div', 'story-share');

    var titre = el('p', 'story-share-titre');
    titre.textContent = tg('story.titre', 'Votre résultat en image, prêt pour la story :');
    bloc.appendChild(titre);

    var carrousel = el('div', 'story-share-carrousel');
    carrousel.setAttribute('role', 'listbox');
    carrousel.setAttribute('aria-label', tg('story.choix', 'Choisissez votre visuel'));
    var points = el('div', 'story-share-points');
    var choisi = 0;
    var slides = [], pastilles = [];

    function choisir(i) {
      choisi = i;
      for (var j = 0; j < slides.length; j++) {
        slides[j].classList.toggle('est-choisi', j === i);
        slides[j].setAttribute('aria-selected', j === i ? 'true' : 'false');
        pastilles[j].classList.toggle('est-actif', j === i);
      }
      // Centrer la vignette dans le carrousel, a l'horizontale seulement.
      // scrollIntoView faisait aussi defiler la page jusqu'au carrousel, en
      // bas de l'ecran de resultat : appele a la construction, il emmenait
      // tout le monde sous son verdict (et sous le pave place juste apres).
      try {
        var cr = carrousel.getBoundingClientRect(), sr = slides[i].getBoundingClientRect();
        if (!cr.width) return;
        var ecart = (sr.left + sr.width / 2) - (cr.left + cr.width / 2);
        if (Math.abs(ecart) > 1) carrousel.scrollBy({ left: ecart, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } catch (e) {}
    }

    for (var i = 0; i < STORY_VISUELS.length; i++) {
      (function(i) {
        var slide = el('button', 'story-share-slide');
        slide.type = 'button';
        slide.setAttribute('role', 'option');
        slide.setAttribute('aria-label', tg('story.apercu', 'Visuel {{n}}').replace('{{n}}', i + 1));
        slide.addEventListener('click', function() { choisir(i); });
        slides.push(slide);
        carrousel.appendChild(slide);
        var p = el('span', 'story-share-point');
        pastilles.push(p);
        points.appendChild(p);
      })(i);
    }

    var btn = el('button', 'story-share-btn');
    btn.type = 'button';
    btn.innerHTML = '<span>' + esc(tg('story.bouton', 'Ajouter en story !')) + '</span>';

    var reseaux = el('div', 'story-share-reseaux');
    reseaux.setAttribute('aria-label', tg('story.reseaux', 'À poster sur Instagram, TikTok, Snapchat ou Facebook'));
    var htmlReseaux = '';
    for (i = 0; i < STORY_RESEAUX.length; i++) htmlReseaux += STORY_RESEAUX[i].html.replace('<span ', '<span title="' + STORY_RESEAUX[i].nom + '" ');
    reseaux.innerHTML = htmlReseaux;

    var note = el('p', 'story-share-note');
    note.hidden = true;

    bloc.appendChild(carrousel);
    bloc.appendChild(points);
    bloc.appendChild(btn);
    bloc.appendChild(reseaux);
    bloc.appendChild(note);
    shareRow.appendChild(bloc);

    // Les aperçus attendent les polices : dessinés trop tôt, Poppins retombe
    // sur la police système et les trois vignettes changent de tête au rechargement.
    function peindreApercus() {
      for (var i = 0; i < STORY_VISUELS.length; i++) {
        try {
          var c = storyDessine(i, d, 0.22);
          if (!c) continue;
          var img = document.createElement('img');
          img.src = c.toDataURL('image/png');
          img.alt = tg('story.apercu', 'Visuel {{n}}').replace('{{n}}', i + 1);
          img.width = c.width;
          img.height = c.height;
          slides[i].innerHTML = '';
          slides[i].appendChild(img);
        } catch (e) {}
      }
      choisir(0);
    }
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      var lance = false;
      var go = function() { if (!lance) { lance = true; peindreApercus(); } };
      document.fonts.ready.then(go).catch(go);
      setTimeout(go, 1200);
    } else {
      peindreApercus();
    }

    btn.addEventListener('click', function() {
      var canvas;
      try { canvas = storyDessine(choisi, d, 1); } catch (e) { return; }
      if (!canvas) return;
      canvas.toBlob(function(blob) {
        if (!blob) return;
        var fichier;
        try { fichier = new File([blob], 'quiz-couple-story.png', { type: 'image/png' }); } catch (e) { fichier = null; }
        if (fichier && navigator.canShare && navigator.canShare({ files: [fichier] }) && navigator.share) {
          navigator.share({ files: [fichier], title: tg('share.titre', 'Quiz Couple') }).catch(function() {});
        } else {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'quiz-couple-story.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function() { URL.revokeObjectURL(a.href); }, 4000);
          note.textContent = tg('story.enregistree', 'Image enregistrée ! Ouvrez Instagram, TikTok, Snapchat ou Facebook et ajoutez-la à votre story.');
          note.hidden = false;
        }
      }, 'image/png');
    });
  }

  // ─── Common UI Components ─────────────────────────────────

  // Les gestionnaires de réponse neutralisent les options via pointer-events,
  // ce qui ne bloque que la souris : deux « Entrée » rapprochés au clavier
  // rejouaient le gestionnaire, comptaient le point en double et sautaient la
  // question suivante. Ce verrou expire de lui-même, il ne peut donc jamais
  // figer un moteur si un chemin de code sort par une branche imprévue.
  // Temps pendant lequel la reponse choisie reste a l'ecran avant de passer a
  // la suivante. A 350 ms, cette attente s'ajoutait a une animation d'entree
  // de 400 ms : trois quarts de seconde d'immobilite a chaque question, ce qui
  // se ressent comme un a-coup plutot que comme un enchainement. La reponse
  // selectionnee reste tres lisible a 260 ms, et le verrou anti-double-clic
  // d'answerLock (600 ms) n'en depend pas.
  var DELAI_REPONSE = 260;

  function answerLock(obj, ms) {
    var now = Date.now();
    if (obj.__answerLockUntil && now < obj.__answerLockUntil) return false;
    obj.__answerLockUntil = now + (ms || 600);
    return true;
  }

  // ─── Le tour de chacun, sur un seul téléphone ─────────────────────────────
  // Jusqu'au 13 novembre 2026, un écran de relais s'intercalait entre deux
  // réponses (« À Léa de répondre ! Passez le téléphone ou détournez le
  // regard », 1,3 s à chaque fois, soit quarante relais sur un test de vingt
  // questions joué chacun son tour). Des joueurs le trouvaient trop lent, et
  // Thomas aussi : « ça ralentit la dynamique des tests ». La question
  // suivante arrive désormais tout de suite, et son bandeau dit à qui c'est
  // le tour (bandeauTour, plus bas). Quand la main change, les réponses
  // restent sourdes un court instant : sans ce délai, le doigt du joueur
  // précédent qui retombe sur l'écran répondrait à la place de l'autre.
  var TOUR_GARDE = 450;

  // ─── Les mascottes ────────────────────────────────────────
  // Les deux personnages de la charte (reseaux/charte/mascottes.js, copie en
  // /js/mascottes.js par le build et charge juste avant le moteur) : la rose
  // est la fille, le violet le garcon. Le module n'est pas indispensable :
  // sans lui, chaque fonction d'ici rend une chaine vide ou null, et les
  // ecrans gardent leur forme d'avant (badge en degrade, barre nue, anneau
  // seul). Tout ce qui bouge le fait en transform et en opacity.
  var MASCOTTE_BOITES = { rose: [260, 280], violet: [220, 300] };
  function mascottesDispo() {
    return typeof window.mascotte === 'function' && !!window.POSES_MASCOTTES;
  }
  // Le personnage d'un joueur : son genre quand le test le demande (femme :
  // rose, homme : violet), sinon son rang (le premier rose, le second violet).
  function mascotteDe(joueur, rang) {
    var g = joueur && (joueur.gender || joueur.genre);
    if (g === 'homme') return 'violet';
    if (g === 'femme') return 'rose';
    return rang === 1 ? 'violet' : 'rose';
  }
  // Les deux personnages d'un test a deux, dans l'ordre des joueurs.
  function persosDe(joueurs) {
    return [mascotteDe(joueurs && joueurs[0], 0), mascotteDe(joueurs && joueurs[1], 1)];
  }
  // Pour la barre : celui qui joue marche, l'autre attend au bout.
  function persosBarre(joueurs, courant) {
    var c = courant === 1 ? 1 : 0;
    var p = persosDe(joueurs);
    return { marche: p[c], attend: p[1 - c] };
  }
  // Une mascotte en SVG a la hauteur voulue, en pixels. La largeur suit les
  // proportions du dessin et les deux sont ecrites dans la balise : la taille
  // est juste des le premier rendu, avant meme la feuille de style.
  // Les deguisements de saison du site (Halloween 2026 : la rose en
  // sorciere, le violet en vampire) : le body porte data-saison quand la
  // saison est active (build/config.js, SAISON) et le module des mascottes
  // dit quoi mettre a qui (SAISONS_MASCOTTES). Sans saison, rien ne change.
  function accessoiresSaison(nom) {
    var s = document.body && document.body.getAttribute('data-saison');
    var T = window.SAISONS_MASCOTTES;
    return (s && T && T[s] && T[s][nom]) || null;
  }
  function mascotteSvg(nom, pose, hauteur, extra, classe) {
    if (!mascottesDispo()) return '';
    var base = window.POSES_MASCOTTES[pose] || window.POSES_MASCOTTES.repos || {};
    var o = { couleurs: 'hex' }, k;
    for (k in base) o[k] = base[k];
    var deguisement = accessoiresSaison(nom);
    for (k in (deguisement || {})) o[k] = deguisement[k];
    for (k in (extra || {})) o[k] = extra[k];
    var boite = MASCOTTE_BOITES[nom] || MASCOTTE_BOITES.rose;
    var largeur = Math.round(hauteur * boite[0] / boite[1]);
    var svg;
    try { svg = window.mascotte(nom, o); } catch (e) { return ''; }
    return svg
      .replace(/^<svg /, '<svg class="qc-masc qc-masc--' + nom + (classe ? ' ' + classe : '') + '" aria-hidden="true" focusable="false" ')
      .replace(/ width="\d+" height="\d+"/, ' width="' + largeur + '" height="' + hauteur + '"');
  }
  // Le duo de l'ecran de depart, a la place du badge a emoji : la rose
  // salue, le violet fait le mignon. Le quiz coquin les montre amoureux.
  function duoDepart(poses, classes) {
    if (!mascottesDispo()) return null;
    var p = poses || ['salut', 'mignon'];
    var d = el('div', 'quiz-setup-icon quiz-setup-icon--mascottes' + (classes ? ' ' + classes : ''));
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = mascotteSvg('rose', p[0], 84) + mascotteSvg('violet', p[1], 92);
    return d;
  }
  // Le badge d'un ecran de depart : le duo quand les mascottes sont la, sinon
  // l'icone ou l'emoji d'avant dans son carre en degrade.
  function badgeDepart(iconeSvg, icone, marge, poses, classeBadge) {
    return sceneDepart(poses);
  }
  // Les deux mascottes de part et d'autre d'un compteur de resultat (anneau,
  // cercle, trophee), qui sautillent a l'arrivee puis restent la.
  //   persos : [gauche, droite], poses : [gauche, droite] (joie des deux
  //   cotes par defaut ; une autre pose ne sautille pas).
  function feteAutour(html, persos, poses) {
    if (!mascottesDispo()) return html;
    var p = persos || ['rose', 'violet'];
    var q = poses || ['joie', 'joie'];
    var cote = function (c, nom, pose, h) {
      return '<span class="qc-masc-fete qc-masc-fete--' + c + (pose === 'joie' ? '' : ' qc-masc-fete--calme') + '">' +
        mascotteSvg(nom, pose, h) + '</span>';
    };
    return '<div class="qc-fete">' + html + cote('g', p[0], q[0], 64) + cote('d', p[1], q[1], 70) + '</div>';
  }
  // Sur la barre de progression : le personnage de celui qui joue marche
  // jusqu'a sa progression, l'autre attend au bout. La barre est redessinee
  // a chaque question, donc le marcheur part de sa position precedente,
  // gardee ici, et glisse vers la nouvelle une fois dans la page.
  var _marcheurPct = null;
  function mascottesSurLaBarre(progressWrap, header, progress, current, persos) {
    if (!mascottesDispo()) return;
    var p = persos || {};
    var marche = p.marche || 'rose';
    var attend = p.attend || (marche === 'rose' ? 'violet' : 'rose');
    var piste = el('div', 'qc-masc-piste');
    piste.setAttribute('aria-hidden', 'true');
    // Deux dessins du marcheur, une jambe devant puis l'autre : pendant le
    // trajet ils alternent, a l'arret seul le premier reste visible.
    var marcheur = el('span', 'qc-masc-marcheur');
    marcheur.innerHTML = mascotteSvg(marche, 'profil', 40, { jambesAngles: [22, -22] }, 'qc-masc-pas qc-masc-pas--a') +
      mascotteSvg(marche, 'profil', 40, { jambesAngles: [-22, 22] }, 'qc-masc-pas qc-masc-pas--b');
    var depuis = (_marcheurPct === null || current === 0 || prefersReducedMotion()) ? progress : _marcheurPct;
    marcheur.style.left = depuis + '%';
    piste.appendChild(marcheur);
    var qui = el('span', 'qc-masc-attend');
    qui.innerHTML = mascotteSvg(attend, 'repos', 36, { regard: [-6, 0] });
    piste.appendChild(qui);
    progressWrap.insertBefore(piste, header.nextSibling);
    _marcheurPct = progress;
    if (depuis !== progress) {
      marcheur.classList.add('qc-masc-marcheur--bouge');
      var fin = function () { marcheur.classList.remove('qc-masc-marcheur--bouge'); };
      marcheur.addEventListener('transitionend', fin, { once: true });
      setTimeout(fin, 900);
      // Deux images plus tard, le dessin est dans la page : le marcheur part.
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { marcheur.style.left = progress + '%'; });
      });
    }
  }

  // Le bandeau du tour, en tête de l'écran de question : le personnage du
  // joueur, puis « À Léa de répondre ! » avec le prénom à sa couleur.
  //   o.nom     : le prénom (texte brut, échappé ici)
  //   o.rang    : 0 ou 1, le rang du joueur dans la partie
  //   o.joueurs : les deux joueurs ({ gender }), pour le personnage et la
  //               couleur (mascotteDe) ; sans eux, rose puis violet
  //   o.phrase  : le modèle, avec {{name}} ou {{nom}} (par défaut
  //               question.turnToAnswer)
  //   o.note    : une ligne de plus, sous la phrase (texte brut)
  // Quand le joueur change d'un écran à l'autre (moteur.__tour), le bandeau
  // arrive en sautant et les réponses restent sourdes TOUR_GARDE ms. Deux
  // joueurs qui ont le même personnage gardent chacun leur teinte : le
  // second prend la teinte foncée.
  function bandeauTour(moteur, o) {
    o = o || {};
    var rang = o.rang === 1 ? 1 : 0;
    var persos = persosDe(o.joueurs);
    var perso = persos[rang];
    var cle = rang + '|' + (o.nom || '');
    var precedent = moteur ? moteur.__tour : null;
    var change = precedent !== cle;
    if (moteur) {
      if (change && precedent != null) {
        moteur.__answerLockUntil = Math.max(moteur.__answerLockUntil || 0, Date.now() + TOUR_GARDE);
      }
      moteur.__tour = cle;
    }
    var b = el('div', 'qc-tour qc-tour--' + perso +
      (rang === 1 && persos[0] === persos[1] ? ' qc-tour--fonce' : '') +
      (change ? ' qc-tour--arrive' : ''));
    b.setAttribute('role', 'status');
    var dessin = mascottesDispo() ? mascotteSvg(perso, 'salut', 46) : '';
    var nom = esc(o.nom || '');
    var modele = esc(insecables(o.phrase || tg('question.turnToAnswer', 'À {{name}} de répondre !')));
    b.innerHTML = (dessin
        ? '<span class="qc-tour-perso" aria-hidden="true">' + dessin + '</span>'
        : '<span class="qc-tour-pion" aria-hidden="true">' + esc(String(o.nom || '?').charAt(0).toUpperCase()) + '</span>') +
      '<span class="qc-tour-corps"><span class="qc-tour-phrase">' +
        // Une fonction plutôt qu'une chaîne : un « $ » dans un prénom serait
        // lu comme un motif de remplacement.
        modele.replace(/\{\{(?:name|nom)\}\}/g, function () { return '<strong class="qc-tour-nom">' + nom + '</strong>'; }) + '</span>' +
        (o.note ? '<span class="qc-tour-note">' + esc(insecables(o.note)) + '</span>' : '') +
      '</span>';
    return b;
  }

  // persos : { marche, attend }, les mascottes de celui qui joue et de
  // l'autre (voir persosBarre). Sans lui, la rose marche et le violet attend.
  // droite : le mot a droite de la barre (« Encore 7 avant le résultat »), le
  // pourcentage sinon.
  function renderProgressBar(wrap, current, total, label, persos, droite) {
    var progress = Math.round((current / total) * 100);
    var progressWrap = el('div', 'quiz-progress-wrapper');
    var header = el('div', 'quiz-progress-header');
    header.innerHTML = '<span class="quiz-progress-label">' + esc(label || (tg('question.question', 'Question') + ' ' + (current + 1) + '/' + total)) + '</span><span class="quiz-progress-pct">' + (droite ? esc(insecables(droite)) : progress + '%') + '</span>';
    var barOuter = el('div', 'quiz-progress-bar');
    barOuter.setAttribute('role', 'progressbar');
    barOuter.setAttribute('aria-valuenow', String(progress));
    barOuter.setAttribute('aria-valuemin', '0');
    barOuter.setAttribute('aria-valuemax', '100');
    barOuter.setAttribute('aria-label', tg('question.question', 'Question') + ' ' + (current + 1) + '/' + total);
    var barInner = el('div', 'quiz-progress-fill');
    barInner.style.width = progress + '%';
    barOuter.appendChild(barInner);
    progressWrap.appendChild(header);
    progressWrap.appendChild(barOuter);
    mascottesSurLaBarre(progressWrap, header, progress, current, persos);
    wrap.appendChild(progressWrap);
    return progressWrap;
  }

  // ─── L'écran de question, commun à tous les tests (24 décembre 2026) ─────
  // Une seule écriture pour la vingtaine de moteurs qui posent une question et
  // des réponses. docs/jouabilite/REFONTE.md dit pourquoi : quarante écrans
  // pour vingt questions à deux, rien qui réponde quand on répond, aucune
  // sortie quand aucune réponse ne va, et une fin qu'on ne voit pas venir.
  //   o.rang, o.total : la question en cours (0 pour la première) et le nombre
  //   o.texte   : la question ; o.sur : une ligne au-dessus ; o.remarque : dessous
  //   o.options : [{ id, texte }]
  //   o.duo     : les deux joueurs [{ name, gender }], pour répondre à deux
  //   o.cache   : à deux, la première réponse reste cachée jusqu'à la seconde
  //   o.choisi  : ce qui est déjà répondu (un id, ou [idA, idB]) au retour
  //   o.passer  : « Je ne sais pas » : la réponse NSP, que le moteur met à part
  //   o.pareil  : (idA, idB) → les deux disent la même chose
  //   o.ordre   : à deux, qui répond en premier ([0, 1] par défaut)
  //   o.etats   : à deux, ce qui se lit pendant le tour de chacun
  //   o.mots    : à deux, { pareil, different } à la place des mots communs
  //   o.points  : à deux, le score affiché à côté de chaque prénom
  //   o.surReponse : (id) seul, (idA, idB) à deux
  //   o.surPrecedent : revient à la question d'avant
  var NSP = 'nsp';
  var LETTRES = ['A', 'B', 'C', 'D', 'E', 'F'];
  function pioche(cle, repli, rang) {
    var l = tg(cle, null);
    if (!l || typeof l === 'string' || !l.length) l = repli;
    return l[(rang || 0) % l.length];
  }

  // Les questions d'un test à plusieurs sujets, un sujet après l'autre : la
  // première moitié les touche tous, et le premier résultat aussi.
  function alterne(questions, sujetDe) {
    var tas = {}, ordre = [];
    shuffleArray(questions).forEach(function (q) {
      var k = sujetDe(q) || '';
      if (!tas[k]) { tas[k] = []; ordre.push(k); }
      tas[k].push(q);
    });
    var out = [];
    while (out.length < questions.length) ordre.forEach(function (k) { if (tas[k].length) out.push(tas[k].shift()); });
    return out;
  }
  // Les réponses mélangées à l'affichage gardent leur ordre tant que dure la
  // partie : revenir en arrière ne les rebat pas.
  function reponsesMelangees(moteur, q) {
    moteur.__ordres = moteur.__ordres || {};
    if (!moteur.__ordres[q.id]) moteur.__ordres[q.id] = shuffleArray(q.options);
    return moteur.__ordres[q.id];
  }
  // La réponse NSP (« je ne sais pas ») se range en null : elle ne compte ni
  // pour ni contre, ni dans le maximum.
  function sansNsp(id) { return id === NSP ? null : id; }
  function dejaDit(moteur, rang, serie) {
    return moteur.__nsp && moteur.__nsp[rang + '|' + serie] ? NSP : undefined;
  }
  // L'ordre d'un test à étape : la première moitié prend les questions qui
  // pèsent le plus (et celles de `dAbord`, comme les questions de sécurité),
  // pour que le premier résultat soit déjà juste ; elle s'ouvre sur la moins
  // lourde d'entre elles. À poids égal, le hasard.
  function poidsParPoints(q) {
    return (q.options || []).reduce(function (m, o) { return Math.max(m, o.points || 0); }, 0);
  }
  function lourdesDAbord(questions, poidsDe, dAbord) {
    var moitie = rythme(questions.length)[0];
    if (!moitie) return questions;
    var tri = shuffleArray(questions).map(function (q) {
      return { q: q, p: ((dAbord || []).indexOf(q.id) >= 0 ? 1000 : 0) + (poidsDe(q) || 0) };
    });
    tri.sort(function (a, b) { return b.p - a.p; });
    var une = tri.slice(0, moitie), deux = tri.slice(moitie);
    var ouvre = une.reduce(function (m, x) { return x.p < m.p ? x : m; }, une[0]);
    une = [ouvre].concat(shuffleArray(une.filter(function (x) { return x !== ouvre; })));
    return une.concat(shuffleArray(deux)).map(function (x) { return x.q; });
  }
  // Le résultat d'étape : un test de dix-huit questions ou plus donne un
  // premier résultat à la moitié, et un test plus long toutes les douze
  // questions. Le moteur sait le faire s'il a apercu(n) (ce que disent les n
  // premières réponses) et arrete(n) (s'en tenir là).
  function etapesDe(moteur, total) {
    if (!moteur || moteur.sansEtape || !moteur.apercu || !moteur.arrete) return [];
    if (moteur.etapes) return moteur.etapes;
    return rythme(total, moteur.etapeA);
  }
  function rythme(total, pas) {
    if (total < 18) return [];
    pas = pas || (total <= 24 ? Math.round(total / 2) : 12);
    var out = [];
    for (var n = pas; n <= total - 6; n += pas) out.push(n);
    return out;
  }
  // Où s'arrête la manche en cours : la prochaine étape pas encore vue, ou la fin.
  function mancheDe(moteur, rang, total) {
    var debut = 0, fin = total;
    etapesDe(moteur, total).forEach(function (e) {
      if (rang >= e) debut = e;
      else if (fin === total && e > (moteur.__etapeVue || 0)) fin = e;
    });
    return { debut: debut, fin: fin };
  }
  // Après une réponse : la question suivante, l'étape ou le résultat.
  function questionSuivante(moteur, rang, total, suivant, finir) {
    var fait = rang + 1;
    if (fait >= total) { finir(); return; }
    if (etapesDe(moteur, total).indexOf(fait) >= 0 && fait > (moteur.__etapeVue || 0)) {
      moteur.__etapeVue = fait;
      premierResultat(moteur, fait, mancheDe(moteur, fait, total).fin - fait, suivant, finir);
      return;
    }
    suivant();
  }
  // Une nouvelle partie repart de zéro.
  function nouvellePartie(moteur) {
    moteur.__etapeVue = 0; moteur.__etapes = 0; moteur.__pareils = []; moteur.__nsp = {}; moteur.__serieMax = 0; moteur.__ordres = {}; moteur.__mot = null;
    _marcheurPct = null;
  }

  // La barre va jusqu'à la prochaine étape, puis repart : chaque réponse la fait
  // avancer d'un bon pas, du début à la fin.
  function progresQuestion(moteur, o) {
    var m = mancheDe(moteur, o.rang, o.total);
    var reste = m.fin - o.rang;
    var droite = o.sansResultat ? (o.rang + 1) + '/' + o.total : reste <= 1 ? tg('qz.derniere', 'Dernière question !')
      : tg('qz.reste', 'Encore {{n}} avant le résultat').replace('{{n}}', reste);
    return { fait: o.rang - m.debut, sur: m.fin - m.debut, label: tg('question.question', 'Question') + espMots() + (o.rang + 1), droite: droite };
  }
  // Un mot du personnage qui marche, au quart, à la moitié et aux trois quarts.
  function motDuMarcheur(moteur, fait, sur, barre) {
    if (sur < 6 || moteur.__mot === fait + '/' + sur) return;
    var cle = fait === Math.round(sur / 4) ? 0 : fait === Math.round(sur / 2) ? 1 : fait === Math.round(sur * 3 / 4) ? 2 : -1;
    if (cle < 0) return;
    moteur.__mot = fait + '/' + sur;
    var marcheur = barre.querySelector('.qc-masc-marcheur');
    if (!marcheur) return;
    var b = el('span', 'qz-mot', esc(insecables(pioche('qz.mots', ['Bien parti !', 'Déjà la moitié !', 'Presque fini !'], cle))));
    if (fait / sur > 0.55) b.classList.add('qz-mot--gauche');
    marcheur.appendChild(b);
  }

  // Quelques cœurs qui sautent de la réponse choisie, et une petite vibration
  // sur les téléphones qui savent le faire. transform et opacity seulement.
  function eclats(noeud, signes, combien) {
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    if (prefersReducedMotion() || !noeud || !noeud.animate) return;
    var r = noeud.getBoundingClientRect();
    var zone = el('div', 'qz-eclats');
    zone.setAttribute('aria-hidden', 'true');
    zone.style.left = (r.left + r.width / 2) + 'px';
    zone.style.top = (r.top + r.height / 2) + 'px';
    var n = combien || 7;
    for (var i = 0; i < n; i++) {
      var s = el('span', null, esc(signes[i % signes.length]));
      zone.appendChild(s);
    }
    document.body.appendChild(zone);
    Array.prototype.forEach.call(zone.children, function (s, i) {
      var angle = (Math.PI * 2 * i) / n - Math.PI / 2 + (i % 2 ? 0.3 : -0.2);
      var d = 34 + (i % 3) * 16;
      var x = Math.cos(angle) * d, y = Math.sin(angle) * d - 12;
      s.animate([
        { transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(1)', opacity: 1, offset: 0.6 },
        { transform: 'translate(calc(-50% + ' + (x * 1.15) + 'px), calc(-50% + ' + (y + 22) + 'px)) scale(.8)', opacity: 0 }
      ], { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    });
    setTimeout(function () { zone.remove(); }, 680);
  }

  function ecranQuestion(moteur, o) {
    if (!moteur.__nsp) nouvellePartie(moteur);
    var wrap = el('div', 'quiz-engine quiz-question-enter qz' + (o.duo ? ' qz--duo' : ''));
    var p = progresQuestion(moteur, o);
    var barre = renderProgressBar(wrap, p.fait, p.sur, p.label, o.persos || (o.duo ? persosBarre(o.duo, 0) : null), p.droite);
    motDuMarcheur(moteur, p.fait, p.sur, barre);
    if (o.badge) wrap.appendChild(el('p', 'qz-badge', esc(o.badge)));
    if (o.sur) wrap.appendChild(el('p', 'qz-sur', esc(o.sur)));
    wrap.appendChild(el('h3', 'qz-question', esc(insecables(o.texte))));
    if (o.remarque) wrap.appendChild(el('p', 'qz-remarque', '💡 ' + esc(o.remarque)));
    var corps = o.duo ? reponsesADeux(moteur, o) : reponsesSeul(moteur, o);
    wrap.appendChild(corps);
    if (o.aide) wrap.appendChild(el('p', 'qz-aide qz-aide--seule', esc(insecables(o.aide))));
    // Revenir en arrière, et passer : le tiers des questions au plus, sans quoi
    // le résultat ne voudrait plus rien dire.
    var nav = el('div', 'qz-nav');
    if (o.surPrecedent) {
      var avant = el('button', 'qz-nav-btn', '<span aria-hidden="true">←</span> ' + esc(tg('qz.precedent', 'Précédente')));
      avant.type = 'button';
      avant.addEventListener('click', function () { if (corps.__stop) corps.__stop(); o.surPrecedent(); });
      nav.appendChild(avant);
    } else nav.appendChild(el('span'));
    if (o.passer && !o.duo) {
      var passes = Object.keys(moteur.__nsp).filter(function (k) { return +k !== o.rang; }).length;
      if (passes < Math.floor(o.total / (o.nsp ? 2 : 3))) {
        var passe = el('button', 'qz-nav-btn', esc(o.nsp || tg('qz.nsp', 'Je ne sais pas')) + ' <span aria-hidden="true">→</span>');
        passe.type = 'button';
        passe.addEventListener('click', function () {
          if (!answerLock(moteur)) return;
          moteur.__nsp[o.rang] = 1;
          o.surReponse(NSP);
        });
        nav.appendChild(passe);
      }
    }
    if (nav.querySelector('button')) wrap.appendChild(nav);
    moteur.container.innerHTML = '';
    moteur.container.appendChild(wrap);
    return wrap;
  }

  function reponsesSeul(moteur, o) {
    // o.forme : « reactions » (trois visages côte à côte), « joueurs » (des
    // prénoms en grille) ; sinon la liste des réponses.
    var liste = el('div', 'qz-reponses' + (o.forme ? ' qz-reponses--' + o.forme : ''));
    o.options.forEach(function (opt, i) {
      var b = el('button', 'quiz-option' + (o.choisi === opt.id ? ' est-deja' : ''));
      b.type = 'button';
      b.innerHTML = (opt.dessin ? '<span class="quiz-option-letter quiz-option-perso" aria-hidden="true">' + opt.dessin + '</span>'
        : '<span class="quiz-option-letter">' + (opt.signe ? esc(opt.signe) : (LETTRES[i] || '')) + '</span>') + '<span>' + esc(insecables(opt.texte)) + '</span>';
      b.style.animationDelay = (i * 45) + 'ms';
      b.addEventListener('click', function () {
        // Sourd le temps de la transition, pas plus : un joueur rapide ne perd
        // pas sa réponse, et un double appui ne répond pas deux fois.
        if (!answerLock(moteur, DELAI_REPONSE + 180)) return;
        delete moteur.__nsp[o.rang];
        b.classList.add('selected');
        liste.classList.add('est-repondu');
        eclats(b.querySelector('.quiz-option-letter'), o.signes || ['💗', '✨', '💜'], 6);
        setTimeout(function () { o.surReponse(opt.id); }, DELAI_REPONSE + 60);
      });
      liste.appendChild(b);
    });
    return liste;
  }

  // À deux sur la même question (Thomas, 24 décembre 2026 : « les réponses sont
  // au milieu, et à gauche y'a les cases du joueur 1 [...] et à droite les cases
  // du joueur 2 [...] pour modifier la réponse faut juste recliquer sur la
  // bulle ») : une rangée par réponse, la bulle du premier à gauche, celle du
  // second à droite, à la couleur de leur personnage. Toucher le texte répond
  // pour celui dont c'est le tour. Quand les deux ont répondu, un mot dit si
  // c'est pareil et la question suivante arrive toute seule.
  function reponsesADeux(moteur, o) {
    var persos = persosDe(o.duo);
    var rep = [undefined, undefined];
    if (o.choisi) rep = [o.choisi[0], o.choisi[1]];
    var pareil = o.pareil || function (a, b) { return a === b; };
    var minuteur = null, fini = false, garde = 0;
    var ordre = o.ordre || [0, 1];
    // Celui dont c'est le tour, ou -1 quand les deux ont répondu.
    function auTour() { return rep[ordre[0]] === undefined ? ordre[0] : rep[ordre[1]] === undefined ? ordre[1] : -1; }
    var bloc = el('div', 'qz-deux' + (o.cache ? ' qz-deux--cache' : '') + (o.forme ? ' qz-deux--' + o.forme : ''));
    var noms = o.duo.map(function (j, i) { return (j && j.name) || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1)); });
    function teinte(i) { return persos[i] + (i === 1 && persos[0] === persos[1] ? ' est-fonce' : ''); }

    var tete = el('div', 'qz-tete' + (o.points ? ' qz-tete--points' : ''));
    var joueurs = [0, 1].map(function (i) {
      var j = el('div', 'qz-joueur qz-joueur--' + (i ? 'd' : 'g') + ' qz-t--' + teinte(i));
      j.innerHTML = '<span class="qz-joueur-perso" aria-hidden="true">' + (mascotteSvg(persos[i], i ? 'mignon' : 'salut', 40) || (i + 1)) + '</span>' +
        '<span class="qz-joueur-nom">' + esc(noms[i]) + '</span>' +
        (o.points ? '<span class="qz-joueur-pts">' + o.points[i] + '</span>' : '');
      return j;
    });
    var etat = el('div', 'qz-etat');
    etat.setAttribute('aria-live', 'polite');
    tete.appendChild(joueurs[0]); tete.appendChild(etat); tete.appendChild(joueurs[1]);
    bloc.appendChild(tete);

    var lignes = [];
    var options = o.options.slice();
    if (o.passer) options.push({ id: NSP, texte: tg('qz.nsp', 'Je ne sais pas'), nsp: true });
    options.forEach(function (opt, k) {
      var ligne = el('div', 'qz-ligne' + (opt.nsp ? ' qz-ligne--nsp' : ''));
      ligne.style.animationDelay = (k * 45) + 'ms';
      var bulles = [0, 1].map(function (i) {
        var b = el('button', 'qz-bulle qz-bulle--' + (i ? 'd' : 'g') + ' qz-t--' + teinte(i));
        b.type = 'button';
        b.setAttribute('aria-label', noms[i] + deuxPoints() + opt.texte);
        b.innerHTML = '<span aria-hidden="true">' + (mascotteSvg(persos[i], 'joie', 27) || '✓') + '</span>';
        b.addEventListener('click', function () { touche(i, opt.id, b); });
        return b;
      });
      var texte = el('button', 'quiz-option qz-texte', '<span>' + esc(insecables(opt.texte)) + '</span>');
      texte.type = 'button';
      texte.addEventListener('click', function () {
        // Le texte répond pour celui dont c'est le tour ; un double appui ne
        // répond pas pour les deux.
        if (Date.now() < garde) return;
        var i = auTour();
        if (i >= 0) touche(i, opt.id, bulles[i]);
      });
      ligne.appendChild(bulles[0]); ligne.appendChild(texte); ligne.appendChild(bulles[1]);
      bloc.appendChild(ligne);
      lignes.push({ id: opt.id, bulles: bulles, el: ligne });
    });
    var pied = el('div', 'qz-verdict');
    bloc.appendChild(pied);

    function touche(i, id, bulle) {
      if (fini) return;
      clearTimeout(minuteur);
      if (rep[i] === id) { rep[i] = undefined; dessine(); return; }
      rep[i] = id;
      garde = Date.now() + 320;
      eclats(bulle, persos[i] === 'rose' ? ['💗', '✨'] : ['💜', '✨'], 5);
      dessine();
      if (rep[0] !== undefined && rep[1] !== undefined) {
        var memes = verdict();
        minuteur = setTimeout(envoie, (o.cache ? 700 : 0) + (memes ? 1250 : 1100));
      }
    }
    function envoie() {
      if (fini) return;
      fini = true;
      clearTimeout(minuteur);
      o.surReponse(rep[0], rep[1]);
    }
    function dessine() {
      var tour = auTour();
      var complet = tour < 0;
      joueurs.forEach(function (j, i) {
        j.classList.toggle('est-au-tour', !complet && rep[i] === undefined);
        j.classList.toggle('a-repondu', rep[i] !== undefined);
      });
      bloc.classList.toggle('est-complet', complet);
      lignes.forEach(function (l) {
        [0, 1].forEach(function (i) {
          var choisi = rep[i] === l.id;
          var montre = choisi && (!o.cache || complet);
          l.bulles[i].classList.toggle('est-choisie', montre);
          l.bulles[i].classList.toggle('est-eteinte', rep[i] !== undefined && !montre);
          l.bulles[i].setAttribute('aria-pressed', montre ? 'true' : 'false');
        });
        l.el.classList.toggle('est-commune', complet && rep[0] === l.id && rep[1] === l.id);
      });
      etat.innerHTML = complet ? '' : '<span>' + esc(insecables((o.etats && o.etats[tour]) || tg('qz.aToi', 'À {{nom}}'))).replace('{{nom}}', function () { return '<strong>' + esc(noms[tour]) + '</strong>'; }) + '</span>';
      if (o.texteDe && !complet) {
        var enonce = moteur.container.querySelector('.qz-question');
        if (enonce) enonce.textContent = insecables(o.texteDe(tour));
        o.options.forEach(function (opt, k) {
          if (opt.texteDe) lignes[k].el.querySelector('.qz-texte span').textContent = insecables(opt.texteDe(tour));
        });
      }
      if (!complet) pied.innerHTML = (o.rang === 0 || o.cache)
        ? '<span class="qz-aide">' + esc(insecables(o.cache && rep[ordre[0]] !== undefined ? tg('qz.cachee', 'Réponse cachée ! À l\'autre maintenant.') : o.cache ? tg('qz.aideCache', 'Répondez l\'un après l\'autre : tout se dévoile quand vous avez fini.') : tg('qz.aide', 'Chacun touche une bulle de son côté. Retouchez-la pour changer d\'avis.'))) + '</span>' : '';
    }
    function verdict() {
      var passe = rep[0] === NSP || rep[1] === NSP;
      var memes = !passe && pareil(rep[0], rep[1]);
      moteur.__pareils = moteur.__pareils || [];
      moteur.__pareils[o.rang] = memes;
      var serie = 0;
      for (var k = o.rang; k >= 0 && moteur.__pareils[k]; k--) serie++;
      moteur.__serieMax = Math.max(moteur.__serieMax || 0, serie);
      var mot = passe ? tg('qz.passe', 'On passe !')
        : o.mots ? (memes ? o.mots.pareil : o.mots.different)
        : memes ? (serie >= 3 ? tg('qz.serie', '{{n}} fois de suite !').replace('{{n}}', serie) : pioche('qz.pareil', ['Pareil !', 'Même réponse !', 'Vous êtes raccord !'], o.rang))
        : pioche('qz.different', ['Pas pareil !', 'Tiens, tiens...', 'À vous d\'en parler !'], o.rang);
      pied.innerHTML = '<span class="qz-mot-verdict ' + (memes ? 'est-pareil' : 'est-different') + '">' +
        (memes ? '<span aria-hidden="true">' + (serie >= 3 ? '🔥' : '💞') + '</span> ' : '') + esc(insecables(mot)) + '</span>';
      var suite = el('button', 'qz-suivante', esc(tg('qz.suivante', 'Suivante')) + ' <span aria-hidden="true">→</span>');
      suite.type = 'button';
      suite.addEventListener('click', envoie);
      pied.appendChild(suite);
      joueurs.forEach(function (j, i) {
        var perso = j.querySelector('.qz-joueur-perso');
        if (perso && mascottesDispo()) perso.innerHTML = mascotteSvg(persos[i], memes ? 'joie' : passe ? 'repos' : 'sceptique', 40) || perso.innerHTML;
        j.classList.toggle('est-content', memes);
      });
      if (memes) eclats(etat, serie >= 3 ? ['🔥', '💞', '✨'] : ['💞', '💗', '💜'], 9);
      return memes;
    }
    dessine();
    if (rep[0] !== undefined && rep[1] !== undefined) verdict();
    bloc.__stop = function () { fini = true; clearTimeout(minuteur); };
    return bloc;
  }

  // « Léa mène 6 à 4 », ou l'égalité.
  function quiMene(noms, p) {
    if (p[0] === p[1]) return tg('kq.egalite', 'Égalité, {{n}} partout !').replace('{{n}}', p[0]);
    var t = p[0] > p[1] ? 0 : 1;
    return tg('kq.mene', '{{nom}} mène {{x}} à {{y}}').replace('{{nom}}', noms[t]).replace('{{x}}', p[t]).replace('{{y}}', p[1 - t]);
  }
  // Le score de deux joueurs, face à face : celui qui a le plus de points saute.
  function duelDePoints(joueurs, pts) {
    var persos = persosDe(joueurs);
    var d = el('div', 'qz-duel');
    d.innerHTML = [0, 1].map(function (i) {
      var gagne = pts[i] > pts[1 - i];
      return '<div class="qz-duel-joueur' + (gagne ? ' est-gagnant' : '') + '"><span class="qz-duel-perso" aria-hidden="true">' +
        mascotteSvg(persos[i], gagne || pts[0] === pts[1] ? 'joie' : 'triste', 78) + '</span>' +
        '<strong class="qz-duel-pts">' + pts[i] + '</strong><span class="qz-duel-nom">' + esc(joueurs[i].name) + '</span></div>';
    }).join('');
    return d;
  }

  // Sous un résultat demandé à mi-parcours : il ne vaut que ce qui a été répondu.
  function noteCourte(n) {
    return el('p', 'qz-note-courte', esc(insecables(tg('qz.noteCourte', 'Résultat calculé sur vos {{n}} premières réponses.').replace('{{n}}', n))));
  }

  // Le premier résultat, à mi-parcours : le vrai écran de résultat, calculé sur
  // les réponses données (moteur.arrete), avec de quoi continuer. Le 24 décembre
  // 2026, c'était un écran à part, avec le score et deux autres tests : la nuit
  // de sa mise en ligne, 40 % des gens qui commençaient un test à faire seul
  // arrivaient au résultat, contre 60 % avant. Ils lisaient leur score et
  // s'en allaient, sans avoir vu les conseils, la suite ni les avis.
  //   n : les questions faites ; reste : celles de la manche suivante
  var _premier = null;
  function premierResultat(moteur, n, reste, continuer, finir) {
    var a = moteur.apercu(n) || {};
    var ga = function (nom) { try { if (window.gtag) window.gtag('event', nom, { questions: n }); } catch (e) {} };
    var sur = a.suite || (moteur.__etapes ? tg('qz.etapeSuite', 'Votre résultat après {{n}} questions') : tg('qz.etapeSur', 'Premier résultat, après {{n}} questions'));
    moteur.__etapes = (moteur.__etapes || 0) + 1;
    var photo = photoDe(moteur);
    moteur.arrete(n);
    _premier = {
      sur: sur.replace('{{n}}', n), reste: reste,
      continuer: function () {
        ga('etape_continuer');
        Object.keys(photo).forEach(function (k) { moteur[k] = photo[k]; });
        document.body.classList.remove('quiz-has-result');
        try { if (window.QCResultat) window.QCResultat.retour(); } catch (e) {}
        continuer();
        smoothScroll(moteur.container, 'start');
      }
    };
    try { finir(); } finally { _premier = null; }
    ga('etape_vue');
  }
  // L'état du moteur avant de s'arrêter, pour reprendre la partie là où elle
  // était : les nombres, les textes, et une copie des listes (rangées parfois
  // par joueur, { p1: [], p2: [] }), que l'arrêt raccourcit sur place. Une même
  // liste tenue par deux noms (questions et serie) reste une seule liste.
  function photoDe(moteur) {
    var deja = [], copies = [];
    function copie(v, fond) {
      var liste = Array.isArray(v);
      if (!v || typeof v !== 'object' || fond > 2 || !(liste || Object.getPrototypeOf(v) === Object.prototype)) return v;
      var i = deja.indexOf(v);
      if (i >= 0) return copies[i];
      var c = liste ? [] : {};
      deja.push(v); copies.push(c);
      Object.keys(v).forEach(function (k) {
        // Les objets rangés dans une liste (les questions, les manches) ne
        // changent pas à l'arrêt : on garde les mêmes.
        c[k] = liste && !Array.isArray(v[k]) ? v[k] : copie(v[k], fond + 1);
      });
      return c;
    }
    var o = {};
    Object.keys(moteur).forEach(function (k) {
      if (['container', 'config', 'pool', 'labels', 'ui', 'jeton'].indexOf(k) < 0) o[k] = copie(moteur[k], 0);
    });
    return o;
  }
  // En tête du résultat, ce qu'il est et de quoi continuer ; le même bouton,
  // en grand, une fois le verdict lu.
  function poserLaReprise(wrap, resultat, premier) {
    wrap.setAttribute('data-premier', '');
    function bouton(classe, mots) {
      var b = el('button', classe, esc(insecables(mots)));
      b.type = 'button';
      b.addEventListener('click', premier.continuer);
      return b;
    }
    var bande = el('div', 'qz-premier', '<p class="qz-premier-texte">' + esc(insecables(premier.sur)) + '</p>');
    bande.appendChild(bouton('qz-premier-btn', tg('qz.continuerCourt', 'Continuer')));
    resultat.insertBefore(bande, resultat.firstChild);
    var pied = el('div', 'qz-premier-pied', '<p>' + esc(insecables(tg('qz.etapeTexte', 'Ça peut encore changer avec les {{n}} questions qui restent.').replace('{{n}}', premier.reste))) + '</p>');
    pied.appendChild(bouton('btn btn-cta btn-gradient qz-premier-grand', tg('qz.continuer', 'Continuer ({{n}} questions)').replace('{{n}}', premier.reste)));
    resultat.appendChild(pied);
  }

  // SVG gradient definition (injected once for score rings)
  function ensureScoreGradient() {
    if (document.getElementById('scoreGradientSvg')) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'scoreGradientSvg';
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.innerHTML = '<defs><linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="hsl(340, 65%, 65%)"/><stop offset="100%" stop-color="hsl(270, 40%, 70%)"/></linearGradient></defs>';
    document.body.appendChild(svg);
  }

  // celebrate : force ou interdit les confettis. Sans lui, le seuil fixe de
  // 70 % arrose de confettis des paliers que le verdict, lui, ne celebre pas.
  // persos : [gauche, droite], les mascottes qui fetent le score de part et
  // d'autre du grand anneau (jamais du petit). Rose et violet par defaut.
  // poses : celles des deux personnages autour de l'anneau (feteAutour), la
  // joie par defaut ; ['repos', 'repos'] sous une mauvaise nouvelle.
  function renderScoreRing(pct, size, celebrate, persos, poses) {
    ensureScoreGradient();
    var circumference = 283; // 2 * PI * 45
    var offset = circumference - (circumference * pct / 100);
    var sizeClass = size === 'sm' ? ' score-ring-wrap--sm' : '';
    var confetti = '';
    if ((celebrate === undefined ? pct >= 70 : celebrate) && size !== 'sm') {
      var colors = ['#ec4899','#a855f7','#f59e0b','#22c55e','#3b82f6','#ef4444','#8b5cf6','#06b6d4'];
      for (var i = 0; i < 8; i++) {
        var angle = (i / 8) * Math.PI * 2;
        var tx = Math.round(Math.cos(angle) * 60);
        var ty = Math.round(Math.sin(angle) * 60);
        confetti += '<span class="confetti-dot" style="background:' + colors[i] + ';--tx:' + tx + 'px;--ty:' + ty + 'px;animation-delay:' + (0.1 * i) + 's"></span>';
      }
    }
    var valId = 'scoreRingVal' + (++_scoreRingSeq);
    var startVal = prefersReducedMotion() ? pct : 0;
    // Count the value up after it's in the DOM
    setTimeout(function() { animateCountUp(valId, pct); }, 80);
    var anneau = '<div class="score-ring-wrap' + sizeClass + '">' +
      (confetti ? '<div class="confetti-container" aria-hidden="true">' + confetti + '</div>' : '') +
      '<svg viewBox="0 0 100 100" class="score-ring" aria-hidden="true">' +
        '<circle cx="50" cy="50" r="45" class="score-ring-bg"/>' +
        '<circle cx="50" cy="50" r="45" class="score-ring-fill" style="stroke-dashoffset:' + offset + '"/>' +
      '</svg>' +
      '<span class="score-ring-value" id="' + valId + '">' + startVal + '%</span>' +
    '</div>';
    return size === 'sm' ? anneau : feteAutour(anneau, persos, poses);
  }

  // ─── Related quizzes data ────────────────────────────────
  // `key` = valeur de data-quiz sur la page, `route` = cle de traduction et de
  // slug. Cette liste sert au bloc « Poursuivez avec d'autres tests » et au nom
  // du quiz dans le message de partage : une page absente d'ici n'etait jamais
  // proposee ailleurs et partageait un nom vide.
  var ALL_QUIZZES_LIST = [
    { type: 'test', key: 'purete', icon: '🌡️', route: 'testPurete' },
    { type: 'test', key: 'tester-couple', icon: '💕', route: 'testCouple' },
    { type: 'test', key: 'common-points', icon: '🎯', route: 'testCommonPoints' },
    { type: 'test', key: 'compatibilite', icon: '💘', route: 'testCompatibilite' },
    { type: 'test', key: 'ame-soeur', icon: '💫', route: 'testAmeSoeur' },
    { type: 'test', key: 'suis-je-amoureux', icon: '💗', route: 'testSuisJeAmoureux' },
    { type: 'test', key: 'distance', icon: '🌍', route: 'testDistance' },
    { type: 'test', key: 'toxic', icon: '⚠️', route: 'testToxic' },
    { type: 'test', key: 'red-flag', icon: '🚩', route: 'testRedFlag' },
    { type: 'test', key: 'love-bombing', icon: '💐', route: 'testLoveBombing' },
    { type: 'test', key: 'therapie-couple', icon: '🩹', route: 'testTherapieCouple' },
    { type: 'test', key: 'cavaliers', icon: '🐎', route: 'testCavaliers' },
    { type: 'test', key: 'gaslighting', icon: '🕯️', route: 'testGaslighting' },
    { type: 'test', key: 'situationship', icon: '🤷', route: 'testSituationship' },
    { type: 'test', key: 'fin-couple', icon: '🪢', route: 'testFinCouple' },
    { type: 'test', key: 'amour-amitie', icon: '🧭', route: 'testAmourAmitie' },
    { type: 'test', key: 'crush', icon: '💘', route: 'testCrush' },
    { type: 'test', key: 'pervers', icon: '🎭', route: 'testPervers' },
    { type: 'test', key: 'amour-habitude', icon: '☕', route: 'testAmourHabitude' },
    { type: 'test', key: 'amour-ou-attachement', icon: '🌹', route: 'testAmourAttachement' },
    { type: 'test', key: 'je-l-aime-encore', icon: '🕯️', route: 'testJeLaimeEncore' },
    { type: 'test', key: 'sain', icon: '💚', route: 'testCoupleSain' },
    { type: 'test', key: 'mariage', icon: '💒', route: 'testMariage' },
    { type: 'test', key: 'divorce', icon: '⚖️', route: 'testDivorce' },
    { type: 'test', key: 'parentalite', icon: '👶', route: 'testParentalite' },
    { type: 'test', key: 'emmenager', icon: '🏠', route: 'testEmmenager' },
    { type: 'test', key: 'karmique', icon: '🔮', route: 'testKarmique' },
    { type: 'test', key: 'date-naissance', icon: '📅', route: 'testDateNaissance' },
    { type: 'test', key: 'signes-chinois', icon: '🐉', route: 'testSignesChinois' },
    { type: 'test', key: 'compteur-couple', icon: '📆', route: 'compteurCouple' },
    { type: 'test', key: 'bons-amour', icon: '🎟️', route: 'bonsAmour' },
    { type: 'test', key: 'noces-mariage', icon: '💍', route: 'nocesMariage' },
    { type: 'test', key: 'difference-age', icon: '🎂', route: 'differenceAge' },
    { type: 'test', key: 'dependance', icon: '⚓', route: 'testDependance' },
    { type: 'test', key: 'jalousie1', icon: '🫣', route: 'testJalousie' },
    { type: 'test', key: 'jalousie2', icon: '🫣', route: 'testJalousie' },
    { type: 'test', key: 'infidelite', icon: '💔', route: 'testInfidelite' },
    { type: 'test', key: 'couche', icon: '🛏️', route: 'testCouche' },
    { type: 'test', key: 'secret', icon: '💌', route: 'testSecret' },
    { type: 'test', key: 'distance-aime', icon: '📞', route: 'testDistanceAime' },
    { type: 'test', key: 'aime-encore', icon: '💞', route: 'testAimeEncore' },
    { type: 'test', key: 'emprise', icon: '🔒', route: 'testEmprise' },
    { type: 'test', key: 'amour-ami', icon: '🧡', route: 'testAmourAmi' },
    { type: 'test', key: 'ex', icon: '🕰️', route: 'testEx' },
    { type: 'test', key: 'encore-amoureux-ex', icon: '🥀', route: 'testEncoreAmoureuxEx' },
    { type: 'test', key: 'oublier-ex', icon: '🌊', route: 'testOublierEx' },
    { type: 'test', key: 'ex-revenir', icon: '🚪', route: 'testExRevenir' },
    { type: 'test', key: 'remettre-ex', icon: '🧩', route: 'testRemettreEx' },
    { type: 'test', key: 'oublie-son-ex', icon: '💭', route: 'testOublieSonEx' },
    { type: 'test', key: 'pourquoi-quitte', icon: '🔑', route: 'testPourquoiQuitte' },
    { type: 'test', key: 'trouver-amour', icon: '🧭', route: 'testTrouverAmour' },
    { type: 'test', key: 'celibataire', icon: '🔍', route: 'testCelibataire' },
    { type: 'test', key: 'couple-ou-celibat', icon: '🛋️', route: 'testCoupleOuCelibat' },
    { type: 'test', key: 'pret-nouvelle-relation', icon: '🌱', route: 'testPretRelation' },
    { type: 'test', key: 'duree-celibat', icon: '⏳', route: 'testDureeCelibat' },
    { type: 'test', key: 'est-ce-le-bon', icon: '🔑', route: 'testEstCeLeBon' },
    { type: 'test', key: 'compatibilite-sexuelle', icon: '🔥', route: 'testCompatSexuelle' },
    { type: 'test', key: 'qui-aime', icon: '💞', route: 'testQuiAime' },
    { type: 'test', key: 'veux-enfant', icon: '🌱', route: 'testVeuxEnfant' },
    // Les quiz speciaux d'Halloween (16 octobre 2026), ranges avec les quiz
    { type: 'quiz', key: 'serial-killer', icon: '🔪', route: 'quizSerialKiller' },
    { type: 'quiz', key: 'film-horreur', icon: '🎬', route: 'quizMortFilmHorreur' },
    { type: 'quiz', key: 'possession', icon: '👻', route: 'quizPossession' },
    { type: 'quiz', key: 'super-vilain', icon: '🦹', route: 'quizSuperVilain' },
    { type: 'quiz', key: 'duo-vilains', icon: '🎭', route: 'quizDuoVilains' },
    // Les quiz fun « pour nous » (11 novembre 2026)
    { type: 'quiz', key: 'chien-nous', icon: '🐶', route: 'quizChienNous' },
    { type: 'quiz', key: 'maison-nous', icon: '🏡', route: 'quizMaisonNous' },
    { type: 'quiz', key: 'ou-vivre', icon: '🗺️', route: 'quizOuVivre' },
    { type: 'quiz', key: 'mariage-nous', icon: '💍', route: 'quizMariageNous' },
    { type: 'quiz', key: 'me-connais', icon: '💌', route: 'quizMeConnais' },
    { type: 'quiz', key: 'saint-valentin', icon: '💘', route: 'quizSaintValentin' },
    { type: 'quiz', key: 'porte-culotte', icon: '👖', route: 'quizPorteCulotte' },
    { type: 'quiz', key: 'couple-legende', icon: '🌹', route: 'quizCoupleLegende' },
    { type: 'quiz', key: 'enfants-nous', icon: '🧸', route: 'quizEnfantsNous' },
    { type: 'quiz', key: 'partenaires-nous', icon: '💑', route: 'quizPartenairesNous' },
    { type: 'quiz', key: 'animaux-nous', icon: '🐾', route: 'quizAnimauxNous' },
    { type: 'test', key: 'charge-mentale', icon: '🧠', route: 'testChargeMentale' },
    { type: 'quiz', key: 'rencontre', icon: '💬', route: 'quizRencontre' },
    { type: 'test', key: 'langage-amour', icon: '💬', route: 'testLangageAmour' },
    { type: 'test', key: 'personnalite', icon: '💘', route: 'testPersonnalite' },
    { type: 'test', key: 'attachement', icon: '🔗', route: 'testAttachement' },
    { type: 'test', key: 'confiance', icon: '🤝', route: 'testConfiance' },
    { type: 'quiz', key: 'amoureux', icon: '❤️', route: 'quizAmoureux' },
    { type: 'quiz', key: 'type-couple', icon: '🧩', route: 'quizTypeCouple' },
    { type: 'quiz', key: 'coquin', icon: '🔥', route: 'quizCoquin' },
    { type: 'quiz', key: 'marrant', icon: '😂', route: 'quizMarrant' },
    { type: 'quiz', key: 'knowledge', icon: '🧠', route: 'quizKnowledge' },
    { type: 'quiz', key: 'most', icon: '🏆', route: 'quizMost' },
    { type: 'quiz', key: 'ado', icon: '🌟', route: 'quizAdo' },
    { type: 'quiz', key: 'genant', icon: '😳', route: 'quizGenant' },
    { type: 'quiz', key: 'vrai-faux', icon: '✅', route: 'quizVraiFaux' },
    { type: 'quiz', key: 'zamours', icon: '📺', route: 'zamours' },
    { type: 'quiz', key: 'tentation', icon: '🏝️', route: 'quizTentation' },
    // Les jeux forment leur propre categorie, distincte des quiz.
    { type: 'jeu', key: 'tu-preferes', icon: '🤔', route: 'quizTuPreferes' },
    { type: 'jeu', key: 'action-ou-verite', icon: '🎲', route: 'jeuActionVerite' },
    { type: 'jeu', key: 'action-ou-verite-coquin', icon: '🌶️', route: 'jeuActionVeriteHot' },
    { type: 'jeu', key: 'gage-couple', icon: '🎡', route: 'jeuGages' },
    { type: 'jeu', key: 'plateau-couple', icon: '🎲', route: 'jeuPlateau' },
    { type: 'jeu', key: 'qui-de-nous-deux', icon: '👀', route: 'jeuQuiDeNous' },
    { type: 'jeu', key: 'dilemmes', icon: '⚖️', route: 'jeuDilemmes' },
    { type: 'jeu', key: 'pour-contre', icon: '👍', route: 'pourContre' },
    { type: 'jeu', key: 'jamais', icon: '🙊', route: 'jeuJamais' },
    { type: 'jeu', key: 'qui-pourrait', icon: '🏆', route: 'jeuQuiPourrait' },
    { type: 'jeu', key: 'questions-rapides', icon: '⚡', route: 'jeuQuestionsRapides' },
    { type: 'jeu', key: 'nouvel-an', icon: '🥂', route: 'jeuNouvelAn' },
    { type: 'jeu', key: 'jeux-message', icon: '📱', route: 'jeuxParMessage' },
    { type: 'jeu', key: 'marguerite', icon: '🌼', route: 'jeuMarguerite' },
    { type: 'jeu', key: 'oui-non', icon: '✅', route: 'jeuOuiNon' },
    { type: 'jeu', key: 'phrases', icon: '💬', route: 'jeuPhrases' },
    { type: 'jeu', key: 'dix-mais', icon: '🔟', route: 'jeuDixMais' },
    { type: 'jeu', key: 'soiree', icon: '🎉', route: 'jeuSoireeCouples' },
  ];

  // Suggestions de fin de partie, choisies une par une pour chaque page.
  //
  // Avant, on tirait trois pages au hasard dans la liste ci-dessus. Ça donnait
  // des enchaînements absurdes : le quiz coquin ne proposait jamais action ou
  // vérité coquin, et un test sur l'emprise pouvait enchaîner sur un jeu de
  // gages. Ici chaque liste répond à une seule question : ces personnes-là,
  // à cet instant précis, dans cet état d'esprit, ont envie de quoi ensuite ?
  //
  // Deux règles ont guidé tous les choix :
  //   1. Le nombre de joueurs doit suivre. Quelqu'un qui vient de faire seul
  //      un test sur l'infidélité n'a personne à côté de lui : lui proposer un
  //      jeu à deux, c'est lui proposer une porte fermée.
  //   2. Le ton doit suivre. Après un test lourd on enchaîne sur ce qui répond
  //      à la question suivante, jamais sur du divertissement.
  //
  // Les listes comptent parfois quatre entrées : on garde les trois premières
  // qui existent dans la langue affichée. Seul Les Z'Amours est limité au
  // français, d'où les doublures là où il apparaît.
  //
  // Depuis le 9 novembre 2026, ces listes ouvrent celles des cartes « À faire
  // ensuite » du bas de page (related-tests.ejs), que le bloc de renvoi
  // recopie quand la page les a : une suggestion changée ici se change
  // aussi là-bas. Elles ne servent plus directement que de repli.
  var SUGGESTIONS_PAR_QUIZ = {
    // ── Tests à deux, ambiance posée ────────────────────────────────────
    // Ils viennent de mesurer leur couple ensemble, le téléphone passe de
    // main en main. On reste à deux.
    'tester-couple':   ['testCompatibilite', 'quizKnowledge', 'testCoupleSain'],
    'common-points':   ['jeuQuiDeNous', 'quizKnowledge', 'testCompatibilite'],
    'compatibilite':   ['testCouple', 'testMariage', 'testEmmenager'],
    'sain':            ['testConfiance', 'testCouple', 'testCompatibilite'],
    'distance':        ['testDistanceAime', 'quizKnowledge', 'testCouple'],

    // ── Tests de projet de vie ──────────────────────────────────────────
    // Une étape validée donne envie de regarder la suivante.
    'mariage':         ['testEmmenager', 'testParentalite', 'testCompatibilite'],
    'emmenager':       ['testParentalite', 'testMariage', 'testCompatibilite'],
    'parentalite':     ['testVeuxEnfant', 'testEmmenager', 'testMariage'],

    // ── Tests d'alerte, faits seul ──────────────────────────────────────
    // Personne ne fait ces tests pour s'amuser. On enchaîne sur la question
    // d'après, jamais sur un jeu.
    'toxic':           ['testRedFlag', 'testPervers', 'testCoupleSain'],
    // Le red flag appelle la relation telle qu'elle est, puis l'autre face du
    // doute, puis la question de rester.
    'red-flag':        ['testToxic', 'testEstCeLeBon', 'testFinCouple'],
    // Un debut trop parfait appelle les signaux en general, puis l'emprise
    // quand le controle s'est installe, puis la relation telle qu'elle est.
    'love-bombing':    ['testRedFlag', 'testEmprise', 'testToxic'],
    // Le besoin d'une therapie appelle la facon de se disputer, puis la
    // question de la fin, puis la relation telle qu'elle est.
    'therapie-couple': ['testCavaliers', 'testFinCouple', 'testCoupleSain'],
    'cavaliers':       ['testTherapieCouple', 'testCoupleSain', 'testToxic'],
    'gaslighting':     ['testEmprise', 'testPervers', 'testLoveBombing'],
    'situationship':   ['testSecret', 'testCrush', 'testPretRelation'],
    'pervers':         ['testToxic', 'testJalousie', 'testDivorce'],
    'divorce':         ['testFinCouple', 'testAmourHabitude', 'testToxic'],
    'fin-couple':      ['testCouche', 'testToxic', 'testDivorce'],
    'amour-habitude':  ['testSuisJeAmoureux', 'testDivorce', 'testCoupleSain'],
    // Le doute sur ce qui lie appelle l'usure du quotidien, puis ce qui se
    // passe quand on s'accroche, puis la question de la fin.
    'amour-ou-attachement': ['testAmourHabitude', 'testDependance', 'testFinCouple'],
    // Douter de ses propres sentiments appelle la question miroir (les siens),
    // puis ce qui lie encore, puis ce qui tient encore.
    'je-l-aime-encore': ['testAimeEncore', 'testAmourAttachement', 'testFinCouple'],

    // ── Tests de doute et de soupçon, faits seul ────────────────────────
    // Le soupçon appelle toujours une deuxième vérification.
    'infidelite':      ['testCouche', 'testConfiance', 'testJalousie'],
    'couche':          ['testInfidelite', 'testFinCouple', 'testConfiance'],
    'jalousie1':       ['testConfiance', 'testInfidelite', 'testToxic'],
    'jalousie2':       ['testConfiance', 'testInfidelite', 'testToxic'],
    'confiance':       ['testJalousie', 'testCoupleSain', 'testInfidelite'],

    // ── Tests d'introspection, faits seul ───────────────────────────────
    // « Ce que je ressens » appelle « ce qu'il ou elle ressent ».
    'suis-je-amoureux': ['testAmourAmitie', 'testSecret', 'testAttachement'],
    'amour-amitie':    ['testSecret', 'testSuisJeAmoureux', 'testAmourHabitude'],
    'crush':           ['testSecret', 'testRedFlag', 'testSuisJeAmoureux'],
    // Le doute sur l'ami appelle la question de l'autre, puis celle du lien.
    'amour-ami':       ['testSecret', 'testAmourAmitie', 'testCrush'],
    // Le célibat qui dure appelle la façon de s'attacher, le manque, puis l'ex.
    'trouver-amour':   ['testCelibataire', 'testAttachement', 'testDependance'],
    'celibataire':     ['testTrouverAmour', 'testAttachement', 'testSuisJeAmoureux'],
    // Savoir si on est fait pour la vie a deux appelle d'abord ce qui retient,
    // puis la facon de s'attacher, puis le manque quand l'autre s'eloigne.
    'couple-ou-celibat': ['testCelibataire', 'testAttachement', 'testDependance'],
    // Se sentir pret appelle la question de la rencontre, puis celle de l'ex,
    // puis la facon de s'attacher qu'on emporte avec soi.
    'pret-nouvelle-relation': ['testTrouverAmour', 'testEx', 'testAttachement'],
    // Après une rupture : ce que fait l'ex appelle ce qu'on ressent soi-même,
    // puis le temps qu'il faudra ; ce qu'on ressent appelle le temps, puis l'ex ;
    // le temps appelle ce qu'on ressent, puis la question d'après, la rencontre.
    'ex':                 ['testExRevenir', 'testEncoreAmoureuxEx', 'testOublierEx'],
    'encore-amoureux-ex': ['testOublierEx', 'testRemettreEx', 'testEx'],
    'oublier-ex':         ['testEncoreAmoureuxEx', 'testPretRelation', 'testEx'],
    // Les chances d'un retour appellent la question de s'y remettre, et
    // l'inverse ; chacune propose aussi le temps qu'il faudra pour oublier.
    'ex-revenir':         ['testRemettreEx', 'testEx', 'testOublierEx'],
    'remettre-ex':        ['testExRevenir', 'testEncoreAmoureuxEx', 'testRedFlag'],
    // L'ex de son partenaire appelle la jalousie et la confiance ; pourquoi
    // c'est fini appelle les chances d'un retour et le temps pour oublier.
    'oublie-son-ex':      ['testJalousie', 'testConfiance', 'testAimeEncore'],
    'pourquoi-quitte':    ['testExRevenir', 'testOublierEx', 'testEncoreAmoureuxEx'],
    // Savoir si c'est la bonne personne appelle la solidite du couple, puis
    // ce qui reste de l'amour, puis la question de la fin.
    'est-ce-le-bon': ['testCoupleSain', 'testJeLaimeEncore', 'testFinCouple'],
    // Un type de couple appelle la facon d'aimer de chacun, puis le langage
    // de l'autre, puis la solidite de l'ensemble.
    'type-couple': ['testPersonnalite', 'testLangageAmour', 'testCouple'],
    'secret':          ['testSuisJeAmoureux', 'jeuMarguerite', 'testLangageAmour'],
    'distance-aime':   ['testDistance', 'testAimeEncore', 'testAttachement'],
    // Le doute sur ses sentiments appelle la question du couple, puis de soi.
    'aime-encore':     ['testFinCouple', 'testAmourHabitude', 'testCouple'],
    // L'emprise appelle le regard sur la relation, puis sur l'autre.
    'emprise':         ['testToxic', 'testPervers', 'testLoveBombing'],
    'personnalite':    ['testLangageAmour', 'testAttachement', 'testCouple'],
    'langage-amour':   ['testQuiAime', 'testPersonnalite', 'testAttachement'],
    'attachement':     ['testPersonnalite', 'testLangageAmour', 'testConfiance'],

    // ── Tests à lecture symbolique ──────────────────────────────────────
    // On enchaîne sur l'autre lecture symbolique avant de revenir au concret.
    'karmique':        ['testDateNaissance', 'testAttachement', 'testSuisJeAmoureux'],
    'date-naissance':  ['testKarmique', 'testCompatibilite', 'testCouple'],

    // ── Quiz à deux, ambiance légère ────────────────────────────────────
    'amoureux':        ['jeuDilemmes', 'quizTuPreferes', 'quizKnowledge'],
    'marrant':         ['quizGenant', 'quizMost', 'jeuActionVerite'],
    'genant':          ['quizMarrant', 'jeuActionVerite', 'quizMost'],
    'knowledge':       ['jeuQuiDeNous', 'jeuQuestionsRapides', 'zamours', 'testCommonPoints', 'quizMost'],
    'most':            ['jeuSoireeCouples', 'jeuActionVerite', 'quizMarrant'],
    'vrai-faux':       ['quizKnowledge', 'zamours', 'quizMarrant', 'jeuDilemmes'],
    'zamours':         ['quizKnowledge', 'jeuQuiDeNous', 'quizMost'],
    'ado':             ['quizMarrant', 'quizTuPreferes', 'testCouple'],

    // ── Le fil chaud ────────────────────────────────────────────────────
    // Deux personnes seules, l'ambiance est montée d'un cran. C'est le
    // moment où elles sont le plus disposées à enchaîner : on garde le ton.
    'coquin':                  ['jeuActionVeriteHot', 'testCompatSexuelle', 'jeuGages'],
    'compatibilite-sexuelle':  ['quizCoquin', 'jeuActionVeriteHot', 'testCompatibilite'],
    'qui-aime':                ['testLangageAmour', 'testCommonPoints', 'testCoupleSain'],
    'veux-enfant':             ['testParentalite', 'testEstCeLeBon', 'testMariage'],
    // Halloween : d'un quiz special a l'autre, puis un jeu
    'serial-killer':    ['quizSuperVilain', 'quizMortFilmHorreur', 'quizPossession'],
    'film-horreur':     ['quizPossession', 'quizSerialKiller', 'quizDuoVilains'],
    'possession':       ['quizMortFilmHorreur', 'quizSerialKiller', 'quizSuperVilain'],
    'super-vilain':     ['quizDuoVilains', 'quizSerialKiller', 'quizMortFilmHorreur'],
    'duo-vilains':      ['quizSuperVilain', 'quizPossession', 'quizTuPreferes'],
    // Les quiz fun « pour nous » : l'autre projet à deux, puis le test qui va avec
    'chien-nous':       ['quizMaisonNous', 'testEmmenager', 'quizTypeCouple'],
    'maison-nous':      ['quizChienNous', 'testEmmenager', 'testMariage'],
    'ou-vivre':         ['quizMaisonNous', 'testEmmenager', 'quizChienNous'],
    'mariage-nous':     ['testMariage', 'quizOuVivre', 'quizMaisonNous'],
    // Qui porte la culotte : qui pense a tout, qui aime le plus, puis un quiz leger
    'porte-culotte':    ['testChargeMentale', 'testQuiAime', 'quizTypeCouple'],
    'saint-valentin':   ['testCompatibilite', 'quizMarrant', 'quizCoquin'],
    'me-connais':       ['quizKnowledge', 'jeuQuestionsRapides', 'jeuxParMessage'],
    'couple-legende': ['quizAnimauxNous', 'quizTypeCouple', 'quizPartenairesNous'],
    'enfants-nous': ['testVeuxEnfant', 'testParentalite', 'quizOuVivre'],
    'partenaires-nous': ['testLangageAmour', 'quizTypeCouple', 'quizAnimauxNous'],
    'animaux-nous': ['quizPartenairesNous', 'quizTypeCouple', 'quizChienNous'],
    'action-ou-verite-coquin': ['quizCoquin', 'jeuGages', 'quizTentation'],
    'tentation':               ['testInfidelite', 'quizCoquin', 'testConfiance'],

    // ── Jeux ────────────────────────────────────────────────────────────
    // Un jeu fini appelle un autre jeu, et surtout pas un test.
    'tu-preferes':      ['jeuDilemmes', 'pourContre', 'jeuActionVerite'],
    'action-ou-verite': ['jeuActionVeriteHot', 'jeuGages', 'jeuPlateau'],
    'gage-couple':      ['jeuActionVerite', 'jeuActionVeriteHot', 'jeuPlateau'],
    'plateau-couple':   ['jeuActionVerite', 'jeuQuiDeNous', 'jeuDilemmes'],
    'qui-de-nous-deux': ['quizKnowledge', 'jeuQuestionsRapides', 'jeuDilemmes', 'zamours', 'quizMost'],
    'dilemmes':         ['pourContre', 'quizTuPreferes', 'jeuQuiDeNous'],
    'pour-contre':      ['jeuDilemmes', 'quizTuPreferes', 'jeuQuiDeNous'],
    'phrases':          ['jeuQuiDeNous', 'jeuJamais', 'quizKnowledge'],
    'dix-mais':         ['jeuOuiNon', 'jeuDilemmes', 'quizTuPreferes'],
    'questions-rapides': ['quizKnowledge', 'jeuQuiDeNous', 'quizTuPreferes'],
    'nouvel-an':        ['jeuQuestionsRapides', 'quizTuPreferes', 'jeuActionVeriteHot'],
  };

  function getRelatedQuizUrl(routeKey, lang) {
    // Build localized URL from ROUTE_SLUGS-like data embedded in page
    var slugEl = document.querySelector('[data-route-slugs]');
    if (slugEl) {
      try {
        var slugs = JSON.parse(slugEl.dataset.routeSlugs);
        var slug = slugs[routeKey] && slugs[routeKey][lang];
        if (slug) return lang === 'fr' ? '/' + slug + '/' : '/' + lang + '/' + slug + '/';
      } catch(e) {}
    }
    // Fallback: just go home
    return '/';
  }

  // La carte du livre dans « Et maintenant ? » (19 novembre 2026, Thomas :
  // « oui fais la carte du livre dans les pages qui sont propices à afficher
  // ça » ; LIVRE_APRES_RESULTAT dans config.js). related-tests.ejs prépare le
  // bloc entier dans <template id="qc-livre"> sur les pages où il a sa place ;
  // un test qui note le couple ne le montre qu'à partir de data-des (en %).
  // Rend une copie du bloc, ou null. Le tu préfères la reprend par
  // QuizEngine.livreSelonResultat, les deux outils par quiz-extras.js.
  function livreSelonResultat(score) {
    var tpl = document.getElementById('qc-livre');
    if (!tpl || !tpl.content || !tpl.content.firstElementChild) return null;
    var des = tpl.getAttribute('data-des');
    if (des !== null && !(typeof score === 'number' && !isNaN(score) && score >= +des)) return null;
    var bloc = document.importNode(tpl.content.firstElementChild, true);
    var lien = bloc.querySelector('a.suite-livre');
    var source = tpl.getAttribute('data-source') || '';
    if (lien) lien.addEventListener('click', function () {
      try { if (window.gtag) window.gtag('event', 'livre_suite_clic', { source: lien.getAttribute('data-livre-lien') || source, score: typeof score === 'number' ? score : '' }); } catch (e) {}
    });
    return bloc;
  }

  function renderRelatedQuizzes(wrap, currentQuizKey, lang, score, profil) {
    // La suite mise en avant (24 décembre 2026) : une grande carte, la page
    // que les gens ouvrent le plus après ce résultat, puis deux autres en
    // lignes. related-tests.ejs la prépare dans <template id="qc-suite"> et
    // écrit QCSuite juste après, qui en rend une copie selon le score. Le
    // livre, là où il a sa place, vient dessous. SUGGESTIONS_PAR_QUIZ n'est
    // plus que le repli d'une page sans ce bloc.
    var bloc = null;
    try { bloc = window.QCSuite ? window.QCSuite(score, profil) : null; } catch (e) { bloc = null; }
    var livre = score === -1 ? null : livreSelonResultat(score);
    if (bloc) wrap.appendChild(bloc);
    if (livre) wrap.appendChild(livre);
    if (bloc) return;
    var courant = null;
    for (var c = 0; c < ALL_QUIZZES_LIST.length; c++) {
      if (ALL_QUIZZES_LIST[c].key === currentQuizKey) { courant = ALL_QUIZZES_LIST[c].route; break; }
    }

    function ficheParRoute(route) {
      for (var i = 0; i < ALL_QUIZZES_LIST.length; i++) {
        if (ALL_QUIZZES_LIST[i].route === route) return ALL_QUIZZES_LIST[i];
      }
      return null;
    }

    var choisis = [];
    var vues = {};
    var voulus = SUGGESTIONS_PAR_QUIZ[currentQuizKey];
    if (voulus) {
      for (var v = 0; v < voulus.length && choisis.length < 3; v++) {
        var route = voulus[v];
        // On ecarte la page courante, les doublons, et les pages qui n'existent
        // pas dans cette langue : Les Z'Amours n'a pas de version traduite.
        if (route === courant || vues[route]) continue;
        if (getRelatedQuizUrl(route, lang) === '/') continue;
        var fiche = ficheParRoute(route);
        if (!fiche) continue;
        vues[route] = true;
        choisis.push(fiche);
      }
    }
    // Filet de securite si une cle n'a pas encore sa liste : on complete au
    // hasard plutot que de n'afficher aucune suggestion.
    if (choisis.length < 3) {
      var restants = shuffleArray(ALL_QUIZZES_LIST.filter(function(q) {
        if (q.route === courant || vues[q.route]) return false;
        if (getRelatedQuizUrl(q.route, lang) === '/') return false;
        vues[q.route] = true;
        return true;
      }));
      choisis = choisis.concat(restants.slice(0, 3 - choisis.length));
    }
    var shuffled = choisis;
    if (shuffled.length === 0) return;

    var section = el('div', 'result-related-section mt-10');
    var title = el('p', 'text-lg font-bold text-center mb-6', tg('result.relatedTitle', 'Poursuivez avec d\'autres tests / quiz !'));
    section.appendChild(title);

    var grid = el('div', 'result-related-grid');
    for (var i = 0; i < shuffled.length; i++) {
      var q = shuffled[i];
      var card = el('a', 'result-related-card');
      card.href = getRelatedQuizUrl(q.route, lang);
      var emoji = el('span', 'result-related-emoji', q.icon);
      var name = el('span', 'result-related-name', esc(tg('quizNames.' + q.route, q.key)));
      var typeLabel = el('span', 'result-related-type',
        q.type === 'test' ? tg('result.typeTest', 'Test')
        : q.type === 'jeu' ? tg('result.typeJeu', 'Jeu')
        : tg('result.typeQuiz', 'Quiz'));
      card.appendChild(emoji);
      card.appendChild(name);
      card.appendChild(typeLabel);
      grid.appendChild(card);
    }
    section.appendChild(grid);
    wrap.appendChild(section);
  }

  // La pause toutes les dix cartes des jeux sans fin (14 novembre 2026, pour
  // les pages vues par visite : sur l'action ou verite, le oui ou non, les
  // dilemmes, le pour ou contre et la roue, trois visites sur quatre
  // n'allaient sur aucune autre page, puisque le jeu ne finit jamais et
  // qu'aucun ecran de resultat ne montre les cartes « À faire ensuite »).
  // Entre la dixieme carte et la onzieme (puis la vingtieme et la vingt et
  // unieme...), un ecran : « Déjà 10 dilemmes ! », les deux premieres cartes
  // « À faire ensuite » de la page (related-tests.ejs, rangees par
  // _relatedMap, donc les plus proches du jeu) et « Continuer à jouer », qui
  // reprend exactement la ou on en etait. Une page sans ces cartes n'a pas
  // de pause. n est le numero de la carte qu'on vient de finir, celui que le
  // jeu affiche ; une pause n'est jamais montree deux fois pour le meme n.
  var PAUSE_TOUTES = 10;
  function cartesDePause() {
    var grille = document.querySelector('.related-tests-section .suite-grille');
    var cartes = grille ? grille.querySelectorAll('a.suite-carte') : [];
    return Array.prototype.slice.call(cartes, 0, 2);
  }
  function pauseDue(moteur, n) {
    if (!(n > 0) || n % PAUSE_TOUTES !== 0 || moteur.__pauseVue === n) return false;
    return cartesDePause().length >= 2;
  }
  //   quoi : ce qu'on compte, cle de pause.quoi_<quoi> (cartes, situations,
  //   dilemmes, propositions, gages)
  //   continuer : reprend le jeu a la carte suivante
  function ecranPause(moteur, n, quoi, continuer) {
    moteur.__pauseVue = n;
    var wrap = el('div', 'quiz-engine jnj-palier qc-pause animate-fade-in text-center');
    var duoPause = duoDepart(['salut', 'mignon'], 'mx-auto mb-3');
    if (duoPause) wrap.appendChild(duoPause);
    wrap.appendChild(el('h2', 'jnj-palier-titre', esc(tg('pause.titre', 'Déjà {{n}} {{quoi}} !')
      .replace('{{n}}', n).replace('{{quoi}}', tg('pause.quoi_' + quoi, quoi)))));
    wrap.appendChild(el('p', 'jnj-palier-texte', esc(tg('pause.texte', 'Envie de changer un peu ? Essayez l\'un de ces deux‑là. Sinon, on continue !'))));
    var grille = el('div', 'suite-grille suite-grille--resultat qc-pause-cartes');
    cartesDePause().forEach(function (c) { grille.appendChild(c.cloneNode(true)); });
    grille.addEventListener('click', function (e) {
      var lien = e.target && e.target.closest ? e.target.closest('a.suite-carte') : null;
      if (!lien) return;
      try { if (window.gtag) window.gtag('event', 'pause_jeu_clic', { cartes: n, page: lien.getAttribute('href') || '' }); } catch (err) {}
    });
    wrap.appendChild(grille);
    // La carte du livre, seule, sous les deux cartes (19 novembre 2026) : les
    // jeux sans fin n'arrivent presque jamais à un écran de résultat, la pause
    // est leur « Et maintenant ? ». Sa source dit à la page du livre que la
    // visite vient d'une pause (suite-pause).
    var blocLivre = livreSelonResultat(null);
    var carteLivre = blocLivre && blocLivre.querySelector('a.suite-livre');
    if (carteLivre) {
      carteLivre.setAttribute('data-livre-lien', 'suite-pause');
      var placeLivre = el('div', 'qc-pause-livre');
      placeLivre.appendChild(carteLivre);
      wrap.appendChild(placeLivre);
    }
    var bouton = el('button', 'btn btn-cta btn-lg qc-pause-continuer', esc(tg('pause.continuer', 'Continuer à jouer')));
    bouton.type = 'button';
    bouton.addEventListener('click', function () {
      try { if (window.gtag) window.gtag('event', 'pause_jeu_continuer', { cartes: n }); } catch (err) {}
      continuer();
      smoothScroll(moteur.container, 'start');
    });
    wrap.appendChild(bouton);
    moteur.container.innerHTML = '';
    moteur.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
    try { if (window.gtag) window.gtag('event', 'pause_jeu', { cartes: n }); } catch (err) {}
  }

  // Finisseur d'ecran de resultat, commun a tous les types (sauf SoloTest qui
  // a sa propre mise en page) : transforme le resultat en 2 colonnes.
  //   gauche = le resultat deja construit + avis sur CE quiz
  //   droite = "Poursuivez avec d'autres tests / quiz"
  //   pied   = UN partage + actions (recommencer, autres questions, joueurs)

  // La zone d'avis, ou rien du tout : le formulaire revient vide quand les avis
  // ne sont pas configures pour la page. La zone afficherait alors un cadre en
  // pointilles sans rien dedans, et depuis qu'elle ouvre l'ecran de resultat,
  // ce cadre vide serait la premiere chose qu'on voit.
  function zoneAvis(lang) {
    var formulaire = pcReviewForm(lang);
    if (!formulaire.firstChild) return null;
    var zone = el('div', 'quiz-reveal-enter');
    zone.appendChild(formulaire);
    return zone;
  }

  // ─── Disposition commune des ecrans de resultat ───────────
  // Un resultat se lit toujours dans le meme ordre : la note, ce que j'ai
  // obtenu, ou aller ensuite, ce que je peux faire, et l'image a partager. La
  // notation ouvre l'ecran et le suit : collee en haut de sa colonne, elle
  // reste sous la main pendant toute la lecture du verdict, puis s'arrete avec
  // la colonne, avant le contenu de la page.
  //
  // Les deux actions qu'on veut vraiment faire apres un resultat, elles,
  // arrivaient autrefois tout en bas, derriere une liste de six autres tests :
  // elles suivent maintenant le verdict de pres.
  function dispositionResultat(wrap, zones) {
    wrap.classList.add('qr-plan');
    // La colonne principale rassemble l'avis, le resultat, les actions et la
    // story. Elle existe pour une seule raison : donner au bloc d'avis, place
    // en tete, de quoi suivre le defilement. Colle a son sommet, il accompagne
    // la lecture du verdict et s'arrete avec la colonne, donc avant le contenu
    // de la page. Sur telephone elle s'efface (display: contents) pour que le
    // bloc de renvoi garde sa place entre le resultat et les actions.
    var colonne = el('div', 'qr-colonne');
    // L'encart de nos propres offres se glisse entre le resultat et le
    // reste : l'evaluation de couple ou le point sur ma relation, selon la
    // page (BILAN_ENTREES). C'est la seule zone que le moteur ne construit pas
    // lui-meme, elle depend de la page, pas du type de test. Les produits
    // Amazon et les partenaires Affilae qui l'occupaient sur les autres pages
    // sont partis le 9 novembre 2026 (Thomas : « ça ne fonctionne pas,
    // utilise une partie des écrans de résultats », et le livre Quiz Couple
    // sera le seul produit promu, une fois publié).
    // sansOffre : un verdict qui parle de violence ou de peur (SoloTest,
    // sansOffreDes) ne se fait suivre d'aucune offre.
    if (!zones.produits && !zones.sansOffre) {
      var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
      var cleQuiz = quizEl ? quizEl.dataset.quiz : '';
      var langQuiz = quizEl ? (quizEl.dataset.lang || 'fr') : 'fr';
      // Le livre est déjà dans « Et maintenant ? » (livreSelonResultat) :
      // l'encart montre alors l'évaluation seule, le livre n'est jamais deux
      // fois sur le même écran.
      var sansLivre = !!(zones.suite && zones.suite.querySelector('.qc-livre'));
      // Sous le score des tests à deux qui en donnent un (10 novembre 2026),
      // une carte courte qui reprend leurs prénoms et leur score, à la place
      // de l'encart sous le résultat : du 11 octobre au 9 novembre 2026,
      // environ 12 000 résultats du test de couple vus, et 94 visites de la
      // page de l'évaluation venues d'un encart posé loin sous le score.
      var sousScore = zones.bilan ? carteBilanScore(cleQuiz, langQuiz, zones.bilan, sansLivre) : null;
      // Depuis le 24 décembre 2026, elle vient après la suite, plus sous le
      // score : du 23 novembre au 23 décembre, 833 visites de la page de
      // l'évaluation venaient de là et aucune vente (une seule sur 23 venait
      // d'un écran de résultat, les autres du menu, de l'accueil et de la
      // carte sous le moteur), et elle repoussait le premier autre test à
      // deux écrans de téléphone.
      if (sousScore) {
        zones.produits = sousScore;
      } else {
        var produits = encartBilan(cleQuiz, langQuiz, sansLivre);
        if (produits) zones.produits = produits;
      }
    }
    // Le pave de la regie (format 2) reste dans le texte, apres la premiere
    // section : du 1er au 7 octobre 2026 il etait remonte ici, sous le
    // verdict, et le CPM du domaine a chute (voir CLAUDE.md, publicite).
    ['avis', 'resultat', 'produits', 'actions'].forEach(function(nom) {
      var z = zones[nom];
      if (!z) return;
      z.classList.add('qr-zone', 'qr-zone--' + nom);
      colonne.appendChild(z);
    });
    wrap.appendChild(colonne);
    if (zones.suite) {
      zones.suite.classList.add('qr-zone', 'qr-zone--suite');
      wrap.appendChild(zones.suite);
    }
    // Le bloc de l'image story ferme la colonne : on lit son verdict, on agit,
    // et c'est seulement la qu'on propose de le mettre en story. Il est
    // construit avec le bouton de partage, on le deplace donc ici, au seul
    // endroit ou toutes les zones sont assemblees.
    var story = wrap.querySelector('.story-share');
    if (story) {
      story.classList.add('qr-zone', 'qr-zone--story');
      colonne.appendChild(story);
    }
    if (zones.resultat) alignerLaProse(zones.resultat);
    if (_premier && zones.resultat) poserLaReprise(wrap, zones.resultat, _premier);
    // Tous les moteurs finissent ici, y compris SoloTest et le jeu de
    // dilemmes qui ont leur propre mise en page : c'est donc le seul endroit
    // ou signaler qu'un resultat vient de s'afficher, pour que ce moment
    // prenne sa propre adresse et compte comme une page vue.
    arriveeAuResultat(wrap);
  }

  // Le resultat est deja construit : si une porte s'intercale un jour devant
  // lui, il n'y a rien a recalculer a son ouverture, seulement a remonter
  // dessus. Le fichier n'a pas ete charge ? Le resultat s'affiche comme
  // avant, il ne prend simplement pas d'adresse a lui.
  //
  // L'arrivee amene le haut du resultat sous l'en-tete collant. Deux pieges,
  // mesures le 6 octobre 2026 : on est appele avant que le moteur ait insere
  // la carte dans la page, et un scrollIntoView sur un element detache ne
  // fait rien (sur ordinateur, la page ne bougeait pas, le verdict restait
  // sous la ligne de flottaison) ; et chaque moteur appelle ensuite
  // smoothScroll(wrap, 'center') sur tout le plan de resultat, haut de
  // plusieurs ecrans, ce qui posait le telephone au milieu, sous le verdict
  // et sous le pave qui le suit. On attend donc que la carte soit dans la
  // page, et data-arrivee dit a smoothScroll de s'effacer.
  function arriveeAuResultat(wrap) {
    if (!window.QCResultat) return;
    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
    if (wrap && wrap.setAttribute) wrap.setAttribute('data-arrivee', '1');
    window.QCResultat.arrivee(wrap, {
      lang: quizEl ? (quizEl.dataset.lang || 'fr') : 'fr',
      apres: function () { defileVersLeVerdict(wrap, 0); }
    });
  }

  function defileVersLeVerdict(wrap, essai) {
    if (!wrap) return;
    if (!wrap.isConnected) {
      if (essai < 30) window.requestAnimationFrame(function () { defileVersLeVerdict(wrap, essai + 1); });
      return;
    }
    // Une image de plus pour que la carte ait sa taille definitive.
    window.requestAnimationFrame(function () {
      try {
        // Le haut du plan, pas celui de la carte : le plan commence par le
        // bloc de notation, collant, qui recouvrait l'anneau du score quand
        // on visait la carte. Vise ici, il prend sa place au-dessus d'elle.
        var entete = document.querySelector('header');
        var marge = (entete && getComputedStyle(entete).position === 'sticky' ? entete.offsetHeight : 0) + 12;
        // La position de mise en page, pas celle de getBoundingClientRect : le
        // plan entre avec une animation d'echelle (quizResultPop, de 0,9 a 1),
        // et le rectangle mesure pendant l'animation remontait de 5 % de sa
        // hauteur, soit 133 px sur telephone. offsetTop ignore les transformations.
        var haut = 0;
        for (var n = wrap; n; n = n.offsetParent) haut += n.offsetTop;
        var surEcran = haut - window.pageYOffset;
        // Deja bien place : le haut du plan est visible, dans le premier
        // tiers de l'ecran. On ne bouge rien.
        if (surEcran >= marge - 4 && surEcran <= window.innerHeight / 3) return;
        window.scrollTo({ top: Math.max(0, haut - marge), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } catch (e) {}
    });
  }

  // Les verdicts sont centres, ce qui va tres bien a « Un couple tres solide »
  // et beaucoup moins a un paragraphe de douze lignes sur un telephone : le
  // bord gauche devient irregulier et l'oeil perd la ligne suivante. On ne
  // change donc l'alignement que des paragraphes reellement longs, quel que
  // soit le moteur qui les a produits.
  var PROSE_MIN = 160;
  function alignerLaProse(zone) {
    var blocs = zone.querySelectorAll('p, li');
    for (var i = 0; i < blocs.length; i++) {
      if ((blocs[i].textContent || '').trim().length >= PROSE_MIN) blocs[i].classList.add('qr-prose');
    }
  }

  // ── Recommencer : on recharge la page ─────────────────────
  // Le bouton redessinait le bloc du moteur sur place. La partie repartait
  // bien de zero, mais l'URL ne bougeait pas : rien ne comptait comme une page
  // vue, alors que c'est le bouton le plus clique de l'ecran de resultat.
  // Un rechargement rend cette reprise visible dans les mesures, et remet la
  // page entiere dans son etat de depart sans qu'aucun moteur ait a se
  // souvenir de ce qu'il doit reinitialiser.
  //
  // Le rappel du moteur est tout de meme execute avant : c'est lui qui efface
  // la partie enregistree en local. Sans lui, le rechargement la restaurerait
  // aussitot et ramenerait droit a l'ecran de resultat qu'on voulait quitter.
  // Le redessin qu'il declenche au passage n'est jamais peint, la navigation
  // est demandee dans la meme tache.
  function recommenceLaPage(rappel) {
    try { if (typeof rappel === 'function') rappel(); } catch (e) {}
    // Sans ca le navigateur rouvre la page a la hauteur ou elle etait, soit au
    // milieu d'un ecran de resultat qui n'existe plus. Le drapeau dit a
    // quiz-extras de ramener la vue sur le moteur une fois celui-ci en place.
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    try { sessionStorage.setItem('qc-rejoue', '1'); } catch (e) {}
    // L'ecran de resultat a pose « ?resultat » dans l'adresse. Recharger
    // celle-ci telle quelle rouvrirait une adresse de resultat sur un ecran
    // de depart : on repart de l'adresse propre. location.replace plutot que
    // reload pour ne pas laisser l'adresse de resultat derriere soi dans
    // l'historique, alors qu'on vient justement de la quitter.
    if (window.QCResultat) {
      try { location.replace(window.QCResultat.urlPropre()); return; } catch (e) {}
    }
    location.reload();
  }

  // Les actions d'apres-resultat : partager en premier, puis rejouer.
  function zoneActions(opts) {
    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
    var zone = el('div', 'quiz-reveal-enter');
    renderShareButton(zone, opts.share || opts.shareText);

    var actions = el('div', 'result-actions-grid');
    function bouton(icone, libelle, action, principal) {
      var b = el('button', 'result-action-btn' + (principal ? ' result-action-btn--primary' : ''));
      b.type = 'button';
      b.innerHTML = '<span class="result-action-icon">' + icone + '</span>' +
        '<span class="result-action-label">' + esc(libelle) + '</span>';
      b.addEventListener('click', action);
      actions.appendChild(b);
    }
    // « Autres questions » et « Recommencer » faisaient la même promesse à un
    // tirage près, côte à côte, au moment où il fallait au contraire une seule
    // sortie évidente. Il ne reste que la reprise depuis le début.
    if (opts.restart) bouton('🔄', tg('result.restartFromBeginning', 'Recommencer'), function () {
      recommenceLaPage(opts.restart);
    }, true);
    // Seule action de l'ecran de resultat qui redessine sur place au lieu de
    // recharger : l'adresse doit perdre « ?resultat » elle aussi, sinon elle
    // annonce un resultat devant la saisie des prenoms.
    if (opts.changePlayers) bouton('👥', tg('result.changePlayers', 'Changer de joueurs'), function () {
      if (window.QCResultat) window.QCResultat.retour();
      opts.changePlayers();
    });
    if (actions.childNodes.length) zone.appendChild(actions);
    return zone;
  }

  // ── Le bilan de couple, sous le verdict des tests de couple ──────────
  // Le body porte data-bilan (l'adresse de la page dans la langue) quand
  // l'évaluation de couple est ouverte (BILAN_OUVERT, config.js), et data-bilan-groupe et
  // data-bilan-id sur les pages qui y renvoient (BILAN_ENTREES) : sans eux,
  // rien. Le lien porte data-bilan-src="resultat-<id>", que l'onglet
  // Évaluation de l'admin lit. docs/bilan/CONCEPTION.md.
  // Un seul texte pour tous les tests depuis le 22 octobre 2026 (Thomas,
  // devant « Faites le point, à deux ou seul(e) » : « ça va pas. Remplace
  // par : Quiz Couple vous propose l'évaluation pour couple la plus complète
  // en ligne ! ... ») : un titre, une phrase et quatre points. Les textes par
  // groupe (score, projet, doute, jeu, questions) et par test sont partis.
  var BILAN_TEXTES = {
    fr: { sur: 'Évaluation de couple',
          commun: ['Quiz Couple vous propose l\'évaluation pour couple la plus complète en ligne !', 'Pas besoin d\'aller chez un pro. Faites le point sur votre relation, et vérifiez si vous êtes vraiment solides.'],
          points: ['À faire ensemble, chacun sur son téléphone', 'Test conçu sur des recherches en psychologie du couple', 'Une vingtaine de minutes, sans voir les réponses de l\'autre', 'Résultats immédiats & rapport en ligne + PDF'],
          bouton: 'Découvrir l\'évaluation', prix: 'Questions gratuites · rapport {{prix}} pour vous deux' },
    en: { sur: 'Relationship assessment',
          commun: ['Quiz Couple offers the most complete relationship assessment online!', 'No need to see a professional. Take stock of your relationship and check whether you\'re really solid together.'],
          points: ['Do it together, each on your own phone', 'Test designed on research in couple psychology', 'About twenty minutes, without seeing each other\'s answers', 'Instant results & online report + PDF'],
          bouton: 'Discover the assessment', prix: 'Free questions · report {{prix}} for both of you' },
    es: { sur: 'Evaluación de pareja',
          commun: ['¡Quiz Couple os propone la evaluación de pareja más completa de internet!', 'No hace falta ir a un profesional. Haced balance de vuestra relación y comprobad si sois realmente sólidos.'],
          points: ['Para hacer juntos, cada uno en su teléfono', 'Test diseñado a partir de investigaciones en psicología de pareja', 'Unos veinte minutos, sin ver las respuestas del otro', 'Resultados inmediatos e informe en línea + PDF'],
          bouton: 'Descubrir la evaluación', prix: 'Preguntas gratis · informe {{prix}} para los dos' },
    de: { sur: 'Beziehungsanalyse',
          commun: ['Quiz Couple bietet euch die umfassendste Beziehungsanalyse im Netz!', 'Ihr müsst dafür nicht zu einer Fachperson gehen. Zieht Bilanz über eure Beziehung und findet heraus, ob ihr wirklich stabil seid.'],
          points: ['Zusammen machen, jeder auf dem eigenen Handy', 'Test auf Grundlage der Forschung zur Paarpsychologie', 'Etwa zwanzig Minuten, ohne die Antworten des anderen zu sehen', 'Sofortige Ergebnisse & Online-Bericht + PDF'],
          bouton: 'Die Analyse entdecken', prix: 'Fragen kostenlos · Bericht {{prix}} für euch beide' },
    it: { sur: 'Valutazione di coppia',
          commun: ['Quiz Couple vi propone la valutazione di coppia più completa online!', 'Non serve andare da un professionista. Fate il punto sulla vostra relazione e verificate se siete davvero solidi.'],
          points: ['Da fare insieme, ciascuno sul proprio telefono', 'Test costruito su ricerche in psicologia di coppia', 'Una ventina di minuti, senza vedere le risposte dell\'altro', 'Risultati immediati & report online + PDF'],
          bouton: 'Scopri la valutazione', prix: 'Domande gratuite · report {{prix}} per tutti e due' },
    nl: { sur: 'Relatiecheck',
          commun: ['Quiz Couple heeft de meest complete relatiecheck die je online kunt doen!', 'Daarvoor hoef je niet naar een therapeut. Sta samen stil bij jullie relatie en ontdek hoe stevig die staat.'],
          points: ['Samen te doen, ieder op de eigen telefoon', 'Gebaseerd op onderzoek naar relaties', 'Een minuut of twintig, zonder de antwoorden van de ander te zien', 'Meteen resultaat & rapport online + pdf'],
          bouton: 'Ontdek de relatiecheck', prix: 'Vragen gratis · rapport {{prix}} voor jullie samen' },
    // Le japonais ne dit pas « la plus complète » : un superlatif qu'on ne
    // peut pas prouver (景品表示法, et L121-2 en France) ; 本格診断 dit le sérieux.
    ja: { sur: 'ふたりの関係診断',
          commun: ['Quiz Coupleの、ふたりで受ける本格診断です！', '専門家に相談しなくても大丈夫。ふたりの関係を見つめ直して、本当にしっかりした関係かどうか確かめてみましょう。'],
          points: ['ふたりで、それぞれのスマホから答えます', 'カップル心理学の研究をもとにした質問', 'ひとり約20分。相手の答えは見えません', '結果はすぐにわかり、レポートはオンラインとPDFで'],
          bouton: 'ふたりの関係診断を見る', prix: '質問は無料・レポートはふたりで{{prix}}' },
  };
  // « Le point sur ma relation » (4 novembre 2026, Thomas : « que du coup le
  // test solo est mis en avant sur les pages de tests à faire seul les plus
  // propices ») : sur les tests où l'on se pose seul(e) une question sur sa
  // relation (formule: 'point' dans BILAN_ENTREES, data-bilan-formule sur le
  // body), l'encart propose le point, 4,90 € sans réduction, et garde un lien
  // discret vers l'évaluation à deux. Le bouton mène à la page de
  // l'évaluation avec #point, qui ouvre tout de suite le départ du point.
  var BILAN_POINT_TEXTES = {
    fr: { sur: 'Le point sur ma relation',
          titre: 'Faites le point sur votre relation, de votre côté',
          texte: 'Votre partenaire n\'a pas besoin d\'être au courant. 50 questions sur ce que vous vivez, et un rapport rien que pour vous : où vous en êtes, ce qui pèse, ce qui vous fait rester, et comment en parler.',
          points: ['Seul(e), sans prévenir votre partenaire', '50 questions, une douzaine de minutes', 'Construit à partir de la recherche en psychologie du couple', 'Votre rapport tout de suite, en ligne et en PDF'],
          bouton: 'Faire le point sur ma relation', prix: 'Questions gratuites · rapport {{prix}}',
          duoAvant: 'Plutôt à deux, chacun sur son téléphone ?', duoLien: 'Voir l\'évaluation de couple' },
    en: { sur: 'My Relationship Check-Up',
          titre: 'Take stock of your relationship, on your own',
          texte: 'Your partner doesn\'t need to know. 50 questions about what you\'re living, and a report just for you: where you stand, what weighs on you, what makes you stay, and how to talk about it.',
          points: ['On your own, without telling your partner', '50 questions, about twelve minutes', 'Built on research in couple psychology', 'Your report right away, online and as a PDF'],
          bouton: 'Start my check-up', prix: 'Free questions · report {{prix}}',
          duoAvant: 'Rather do it together, each on your own phone?', duoLien: 'See the relationship assessment' },
    es: { sur: 'Mi relación, en claro',
          titre: 'Haz balance de tu relación, por tu lado',
          texte: 'Tu pareja no tiene por qué enterarse. 50 preguntas sobre lo que vives, y un informe solo para ti: dónde estás, lo que te pesa, lo que te hace quedarte y cómo hablarlo.',
          points: ['A solas, sin avisar a tu pareja', '50 preguntas, unos doce minutos', 'Construido a partir de la investigación en psicología de pareja', 'Tu informe al momento, en línea y en PDF'],
          bouton: 'Hacer el balance de mi relación', prix: 'Preguntas gratis · informe {{prix}}',
          duoAvant: '¿Mejor en pareja, cada uno en su teléfono?', duoLien: 'Ver la evaluación de pareja' },
    de: { sur: 'Wo steht meine Beziehung?',
          titre: 'Schau ganz für dich, wie es um deine Beziehung steht',
          texte: 'Dein Partner oder deine Partnerin muss nichts davon wissen. 50 Fragen dazu, was du erlebst, und ein Bericht nur für dich: wo du stehst, was dich belastet, was dich bleiben lässt und wie du darüber reden kannst.',
          points: ['Allein, ohne deinem Partner oder deiner Partnerin Bescheid zu geben', '50 Fragen, etwa zwölf Minuten', 'Aufgebaut auf der Forschung zur Paarpsychologie', 'Dein Bericht sofort, online und als PDF'],
          bouton: 'Den Check allein machen', prix: 'Fragen kostenlos · Bericht {{prix}}',
          duoAvant: 'Lieber zu zweit, jeder auf dem eigenen Handy?', duoLien: 'Zur Beziehungsanalyse' },
    it: { sur: 'Il punto sulla mia relazione',
          titre: 'Fai il punto sulla tua relazione, per conto tuo',
          texte: 'Il tuo partner non ha bisogno di saperlo. 50 domande su quello che vivi, e un report solo per te: a che punto sei, cosa ti pesa, cosa ti fa restare e come parlarne.',
          points: ['Da solo/a, senza avvisare il tuo partner', '50 domande, una dozzina di minuti', 'Costruito a partire dalla ricerca in psicologia di coppia', 'Il tuo report subito, online e in PDF'],
          bouton: 'Fare il punto sulla mia relazione', prix: 'Domande gratuite · report {{prix}}',
          duoAvant: 'Meglio in due, ciascuno sul proprio telefono?', duoLien: 'Vedi la valutazione di coppia' },
    nl: { sur: 'Waar staat mijn relatie?',
          titre: 'Breng je relatie voor jezelf in kaart',
          texte: 'Je partner hoeft er niets van te weten. 50 vragen over wat je beleeft, en een rapport alleen voor jou: waar je staat, wat zwaar weegt, waarom je blijft en hoe je erover kunt praten.',
          points: ['Alleen, zonder je partner op de hoogte te brengen', '50 vragen, een minuut of twaalf', 'Gebaseerd op onderzoek naar relaties', 'Je rapport meteen, online en als pdf'],
          bouton: 'De check alleen doen', prix: 'Vragen gratis · rapport {{prix}}',
          duoAvant: 'Liever samen, ieder op de eigen telefoon?', duoLien: 'Bekijk de relatiecheck' },
    ja: { sur: 'ひとりで受ける関係診断',
          titre: 'ひとりで、いまの関係を見つめ直してみませんか？',
          texte: 'パートナーに知らせる必要はありません。いまの気持ちについての50問と、あなただけのレポート。関係がいまどんな状態か、何が重荷になっているか、何があなたをこの関係にとどめているか、そしてどう話せばいいかがわかります。',
          points: ['パートナーに知らせずに、ひとりで', '50問、約12分', 'カップル心理学の研究をもとにした質問', 'レポートはすぐに、オンラインとPDFで'],
          bouton: 'ひとりで診断する', prix: '質問は無料・レポートは{{prix}}',
          duoAvant: 'ふたりで答えたいときは？', duoLien: 'ふたりの関係診断を見る' },
  };
  var COCHE_BILAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  // La carte sous le score (10 novembre 2026, Thomas : « Je suis d'accord
  // avec tout » sur une carte remontée sous le score, avec leur score et
  // leurs prénoms déjà remplis) : les tests à deux du groupe `score` de
  // BILAN_ENTREES qui donnent un pourcentage (DuoMatchQuiz : test de couple,
  // compatibilité, points communs, amoureux) la demandent par opts.bilan
  // ({ pct, n, joueurs, moi, apres }, `apres` étant le bloc du score). Courte :
  // le score et les prénoms, la phrase de Thomas, un bouton, le prix, sans
  // image. Elle reste nette sous la porte e-mail (capture.js, HORS_PORTE) :
  // la porte se pose sous le titre du verdict, la carte après le bloc du
  // score. Le clic garde les deux prénoms et les genres une demi-heure sur
  // l'appareil (qc-bilan-prenoms), et le départ de l'évaluation les reprend
  // (bilan.js, creation) ; rien ne part au serveur avant la création. Source
  // score-<id>, à part de resultat-<id> dans l'onglet Évaluation.
  var BILAN_SCORE_TEXTES = {
    fr: { titreNoms: '{{noms}}, vous avez eu {{pct}} sur {{n}} questions. L\'évaluation de couple en pose 100.',
          titre: 'Vous avez eu {{pct}} sur {{n}} questions. L\'évaluation de couple en pose 100.',
          suite: 'Chacun y répond sur son téléphone, sans voir les réponses de l\'autre, et le rapport vous montre sur quoi vous êtes d\'accord et de quoi il faudrait parler.',
          bouton: 'Faire l\'évaluation à deux', et: 'et' },
    en: { titreNoms: '{{noms}}, you scored {{pct}} on {{n}} questions. The relationship assessment has 100.',
          titre: 'You scored {{pct}} on {{n}} questions. The relationship assessment has 100.',
          suite: 'Each of you answers on your own phone, without seeing the other\'s answers, and the report shows where you agree and what you should talk about.',
          bouton: 'Take the assessment together', et: 'and' },
    es: { titreNoms: '{{noms}}, habéis sacado un {{pct}} en {{n}} preguntas. La evaluación de pareja tiene 100.',
          titre: 'Habéis sacado un {{pct}} en {{n}} preguntas. La evaluación de pareja tiene 100.',
          suite: 'Cada uno responde en su teléfono, sin ver las respuestas del otro, y el informe os muestra en qué estáis de acuerdo y de qué tendríais que hablar.',
          bouton: 'Hacer la evaluación en pareja', et: 'y' },
    de: { titreNoms: '{{noms}}, ihr habt bei {{n}} Fragen {{pct}} erreicht. Die Beziehungsanalyse stellt euch 100.',
          titre: 'Ihr habt bei {{n}} Fragen {{pct}} erreicht. Die Beziehungsanalyse stellt euch 100.',
          suite: 'Jeder antwortet auf dem eigenen Handy, ohne die Antworten des anderen zu sehen, und der Bericht zeigt euch, worin ihr euch einig seid und worüber ihr reden solltet.',
          bouton: 'Die Analyse zu zweit machen', et: 'und' },
    it: { titreNoms: '{{noms}}, il vostro punteggio è {{pct}} su {{n}} domande. La valutazione di coppia ne fa 100.',
          titre: 'Il vostro punteggio è {{pct}} su {{n}} domande. La valutazione di coppia ne fa 100.',
          suite: 'Ciascuno risponde sul proprio telefono, senza vedere le risposte dell\'altro, e il report vi mostra su cosa siete d\'accordo e di cosa dovreste parlare.',
          bouton: 'Fare la valutazione in due', et: 'e' },
    nl: { titreNoms: '{{noms}}, jullie scoorden {{pct}} op {{n}} vragen. De relatiecheck stelt er 100.',
          titre: 'Jullie scoorden {{pct}} op {{n}} vragen. De relatiecheck stelt er 100.',
          suite: 'Ieder antwoordt op de eigen telefoon, zonder de antwoorden van de ander te zien, en het rapport laat zien waar jullie het eens zijn en waarover jullie zouden moeten praten.',
          bouton: 'Doe de relatiecheck samen', et: 'en' },
    ja: { titreNoms: '{{noms}}は、{{n}}問の診断で{{pct}}でした。ふたりの関係診断の質問は100問です。',
          titre: 'ふたりは、{{n}}問の診断で{{pct}}でした。ふたりの関係診断の質問は100問です。',
          suite: 'それぞれが自分のスマホで、相手の答えを見ずに答えます。レポートを見れば、ふたりの考えが合っているところと、話し合ったほうがいいところがわかります。',
          bouton: 'ふたりで関係診断を受ける', et: 'と' },
  };
  var CLE_PRENOMS_BILAN = 'qc-bilan-prenoms';
  // La moitié « livre » de l'encart (14 novembre 2026, Thomas : « scinde
  // aussi en deux du coup les endroits qui mettent en avant l'évaluation de
  // couple : Met aussi de la promo vers le livre et un badge en dessous
  // "Cadeau de Noël idéal !" ») : la même carte que partials/livre-encart.ejs,
  // écrite d'après data-livre-encart (base.ejs, livreEncartPour dans
  // generate.js : dans les langues où le livre est en vente, à côté de l'évaluation à deux seulement), et
  // posée avec la carte de l'évaluation dans un même bloc (.qr-duo,
  // styles.css). Sans l'attribut, la carte de l'évaluation reste seule. Le
  // lien dit d'où part la visite (data-livre-lien, audience.js).
  var CADEAU_LIVRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg>';
  function avecLivre(carte, source, classe) {
    var corps = document.body;
    var d = null;
    try { d = JSON.parse((corps && corps.getAttribute('data-livre-encart')) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d.url !== 'string' || !/^(https:\/\/|\/)/.test(d.url) || !d.titre) return carte;
    var lien = ' href="' + esc(d.url) + '" data-livre-lien="' + esc(source) + '"';
    // Le dossier des images de l'édition de la page (/livre/ en français,
    // /livre/en/ en anglais : LIVRE dans config.js).
    var img = (typeof d.images === 'string' && /^\/livre\/([a-z]{2}\/)?$/.test(d.images)) ? d.images : '/livre/';
    var livre = el('div', 'qr-livre');
    livre.innerHTML = '<a class="qr-livre-visuel"' + lien + ' tabindex="-1" aria-hidden="true"><img src="' + img + 'livre-3d-480.webp" srcset="' + img + 'livre-3d-240.webp 240w, ' + img + 'livre-3d-480.webp 480w" sizes="7.5rem" alt="" width="480" height="518" loading="lazy" decoding="async" draggable="false"></a>' +
      '<div class="qr-livre-corps"><p class="qr-livre-sur">' + esc(d.sur || '') + '</p>' +
      '<h3 class="qr-livre-titre">' + esc(d.titre) + '</h3>' +
      (d.texte ? '<p class="qr-livre-texte">' + esc(d.texte) + '</p>' : '') +
      '<a class="qr-livre-bouton"' + lien + '>' + esc(d.bouton || '') +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
      (d.badge ? '<p class="qr-livre-badge">' + CADEAU_LIVRE + '<span>' + esc(d.badge) + '</span></p>' : '') +
      '</div>';
    var duo = el('div', 'qr-duo' + (classe ? ' ' + classe : ''));
    var dedans = el('div', 'qr-duo-corps');
    dedans.appendChild(carte);
    dedans.appendChild(livre);
    duo.appendChild(dedans);
    return duo;
  }
  // Le compteur d'achats des cartes de l'évaluation (28 novembre 2026,
  // Thomas : « sur les pages de vente il faut de la réassurance ») : les
  // personnes qui ont débloqué leur rapport (une évaluation à deux compte deux
  // personnes), celles du point sur les pages qui proposent le point. La page
  // le pose sur le <body>, data-bilan-preuve, déjà écrit dans sa langue et
  // seulement au-dessus du seuil (base.ejs, preuves de generate.js) ; la
  // partie entre [[ ]] passe en gras. Juste au-dessus du bouton.
  function lignePreuveCarte() {
    var texte = document.body && document.body.getAttribute('data-bilan-preuve');
    if (!texte) return '';
    var phrase = esc(texte).replace(/\[\[(.+?)\]\]/, '<strong class="qr-bilan-achats-n">$1</strong>');
    var pile = mascottesDispo() ? [['rose', 'joie'], ['violet', 'salut'], ['rose', 'mignon']].map(function (m, i) {
      return '<span class="qr-bilan-achats-av qr-bilan-achats-av--' + (i + 1) + '">' + mascotteSvg(m[0], m[1], 24) + '</span>';
    }).join('') : '';
    return '<p class="qr-bilan-achats">' + (pile ? '<span class="qr-bilan-achats-pile" aria-hidden="true">' + pile + '</span>' : '') +
      '<span class="qr-bilan-achats-texte">' + phrase + '</span></p>';
  }
  function carteBilanScore(cle, lang, ctx, sansLivre) {
    var corps = document.body;
    var chemin = corps && corps.getAttribute('data-bilan');
    if (!chemin || corps.getAttribute('data-bilan-groupe') !== 'score' || corps.getAttribute('data-bilan-formule') === 'point') return null;
    if (!ctx || !ctx.apres || !ctx.apres.parentNode) return null;
    var pct = Number(ctx.pct), n = Number(ctx.n);
    if (!isFinite(pct) || pct < 0 || pct > 100 || !(n > 0)) return null;
    var t = BILAN_SCORE_TEXTES[lang] || BILAN_SCORE_TEXTES.fr;
    var tb = BILAN_TEXTES[lang] || BILAN_TEXTES.fr;
    // Les prénoms tapés au départ, celui du téléphone d'abord à distance ;
    // « Joueur 1 » et « Joueur 2 », mis quand le champ est resté vide, ne
    // comptent pas.
    var defauts = [tg('playerSetup.player1', 'Joueur 1'), tg('playerSetup.player2', 'Joueur 2')];
    var joueurs = (ctx.joueurs || []).slice(0, 2).map(function (j) {
      var nom = String((j && j.name) || '').trim().slice(0, 30);
      return { prenom: defauts.indexOf(nom) >= 0 ? '' : nom, genre: j && j.gender === 'femme' ? 'f' : j && j.gender === 'homme' ? 'h' : null };
    });
    if (ctx.moi === 1 && joueurs.length === 2) joueurs.reverse();
    var deuxNoms = joueurs.length === 2 && !!joueurs[0].prenom && !!joueurs[1].prenom;
    var et = t.et;
    // En espagnol, « y » devient « e » devant un son « i » (Pablo e Inés).
    if (lang === 'es' && deuxNoms && /^h?[ií](?![aeouáéóú])/i.test(joueurs[1].prenom)) et = 'e';
    // En japonais, chaque prénom prend « さん » et « と » se colle aux deux
    // (« さくらさんとはるとさん »).
    var noms = !deuxNoms ? '' : lang === 'ja' ? joueurs[0].prenom + 'さん' + et + joueurs[1].prenom + 'さん'
      : joueurs[0].prenom + ' ' + et + ' ' + joueurs[1].prenom;
    var vars = { pct: pctTexte(lang, Math.round(pct)), n: String(Math.round(n)), noms: noms };
    var remplit = function (s) { return s.replace(/\{\{(\w+)\}\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); };
    var prix = corps.getAttribute('data-bilan-prix') || '';
    var id = corps.getAttribute('data-bilan-id') || cle || 'test';
    var zone = el('section', 'qr-bilan qr-bilan--score');
    zone.setAttribute('aria-label', tb.sur);
    zone.innerHTML = '<div class="qr-bilan-corps"><p class="qr-bilan-sur">' + esc(tb.sur) + '</p>' +
      '<p class="qr-bilan-titre">' + esc(insecables(remplit(deuxNoms ? t.titreNoms : t.titre))) + '</p>' +
      '<p class="qr-bilan-texte">' + esc(insecables(tb.commun[0] + espMots() + t.suite)) + '</p>' + lignePreuveCarte() +
      '<div class="qr-bilan-boutons"><a class="qr-bilan-bouton" href="' + esc(chemin) + '" data-bilan-src="' + esc('score-' + id) + '">' + esc(t.bouton) +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>' +
      (prix ? '<p class="qr-bilan-prix">' + esc(insecables(tb.prix.replace('{{prix}}', prix))) + '</p>' : '') +
      '</div>';
    // Les prénoms qu'ils viennent de taper, pour ne pas les taper deux fois.
    if (joueurs.length === 2 && (joueurs[0].prenom || joueurs[1].prenom)) {
      zone.querySelector('.qr-bilan-bouton').addEventListener('click', function () {
        try { localStorage.setItem(CLE_PRENOMS_BILAN, JSON.stringify({ t: Date.now(), a: joueurs[0], b: joueurs[1] })); } catch (e) { /* rien */ }
      });
    }
    return sansLivre ? zone : avecLivre(zone, 'encart-score', 'qr-duo--score');
  }
  function encartBilan(cle, lang, sansLivre) {
    var corps = document.body;
    var chemin = corps && corps.getAttribute('data-bilan');
    var groupe = corps && corps.getAttribute('data-bilan-groupe');
    if (!chemin || !groupe) return null;
    if (corps.getAttribute('data-bilan-formule') === 'point') return encartPoint(cle, lang, chemin);
    var t = BILAN_TEXTES[lang] || BILAN_TEXTES.fr;
    var prix = corps.getAttribute('data-bilan-prix') || '';
    // La réduction en cours, posée par la page (generate.js, promoBilanPour) :
    // pastille à côté du surtitre et prix habituel barré devant le prix réduit.
    var promo = null;
    try { promo = JSON.parse(corps.getAttribute('data-bilan-promo') || 'null'); } catch (e) { promo = null; }
    var lignePrix = prix ? esc(t.prix.replace('{{prix}}', prix)) : '';
    if (promo && promo.base && prix) {
      lignePrix = lignePrix.replace(esc(prix), '<span class="prix-promo"><span class="prix-promo-avant"><span class="sr-only">' + esc(promo.avant) + ' </span><s>' + esc(promo.base) + '</s></span> ' +
        '<span class="prix-promo-apres"><span class="sr-only">' + esc(promo.apres) + ' </span>' + esc(prix) + '</span></span>');
    }
    var id = corps.getAttribute('data-bilan-id') || cle || 'test';
    var texte = t.commun;
    // La source part par data-bilan-src (audience.js), jamais dans l'adresse.
    var src = ' data-bilan-src="' + esc('resultat-' + id) + '"';
    var zone = el('section', 'qr-bilan');
    zone.setAttribute('aria-label', t.sur);
    // Une vraie page du rapport d'exemple (bilan/apercus.mjs), dans la langue.
    var visuel = '<div class="qr-bilan-visuel" aria-hidden="true"><img draggable="false" src="/bilan/apercu-synthese-' + esc(BILAN_TEXTES[lang] ? lang : 'fr') +
      '.webp" alt="" width="240" height="340" loading="lazy" decoding="async"></div>';
    zone.innerHTML = visuel +
      '<div class="qr-bilan-corps"><p class="qr-bilan-sur">' + esc(t.sur) + (promo && promo.badge ? ' <span class="promo-pastille">' + esc(promo.badge) + '</span>' : '') + '</p>' +
      '<h3 class="qr-bilan-titre">' + esc(insecables(texte[0])) + '</h3>' +
      '<p class="qr-bilan-texte">' + esc(insecables(texte[1])) + '</p>' +
      '<ul class="qr-bilan-points">' + t.points.map(function (p) { return '<li>' + COCHE_BILAN + '<span>' + esc(p) + '</span></li>'; }).join('') + '</ul>' + lignePreuveCarte() +
      // Un seul bouton, vers la page de vente : le second, seul(e), est parti
      // le 27 octobre 2026 (166 évaluations seul(e), aucune page de paiement
      // ouverte) ; le seul(e) ne reste proposé que sur la page de vente.
      '<div class="qr-bilan-boutons"><a class="qr-bilan-bouton" href="' + esc(chemin) + '"' + src + '>' + esc(t.bouton) +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>' +
      (prix ? '<p class="qr-bilan-prix">' + lignePrix + '</p>' : '') +
      '</div>';
    return sansLivre ? zone : avecLivre(zone, 'encart-resultat', 'qr-duo--resultat');
  }

  // L'encart du point : même carte que l'évaluation à deux (.qr-bilan), une
  // page du rapport du point (bilan/apercus.mjs --point), le prix du point
  // sans réduction, et le lien vers l'évaluation à deux en dessous. Les deux
  // liens portent la même source, resultat-<id> : l'onglet Évaluation de
  // l'admin compte à part ce qui devient un point (get_bilan_point).
  function encartPoint(cle, lang, chemin) {
    var corps = document.body;
    var t = BILAN_POINT_TEXTES[lang] || BILAN_POINT_TEXTES.fr;
    var prix = corps.getAttribute('data-bilan-prix-point') || '';
    var id = corps.getAttribute('data-bilan-id') || cle || 'test';
    var src = ' data-bilan-src="' + esc('resultat-' + id) + '"';
    var zone = el('section', 'qr-bilan qr-bilan--point');
    zone.setAttribute('aria-label', t.sur);
    zone.innerHTML = '<div class="qr-bilan-visuel" aria-hidden="true"><img draggable="false" src="/bilan/apercu-point-' + esc(BILAN_POINT_TEXTES[lang] ? lang : 'fr') +
      '.webp" alt="" width="240" height="340" loading="lazy" decoding="async"></div>' +
      '<div class="qr-bilan-corps"><p class="qr-bilan-sur">' + esc(t.sur) + '</p>' +
      '<h3 class="qr-bilan-titre">' + esc(insecables(t.titre)) + '</h3>' +
      '<p class="qr-bilan-texte">' + esc(insecables(t.texte)) + '</p>' +
      '<ul class="qr-bilan-points">' + t.points.map(function (p) { return '<li>' + COCHE_BILAN + '<span>' + esc(p) + '</span></li>'; }).join('') + '</ul>' + lignePreuveCarte() +
      '<div class="qr-bilan-boutons"><a class="qr-bilan-bouton" href="' + esc(chemin + '#point') + '"' + src + ' data-bilan-mode="solo">' + esc(t.bouton) +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' + '</a></div>' +
      (prix ? '<p class="qr-bilan-prix">' + esc(t.prix.replace('{{prix}}', prix)) + '</p>' : '') +
      '<p class="qr-bilan-autre">' + esc(insecables(t.duoAvant)) + ' <a href="' + esc(chemin) + '"' + src + '>' + esc(t.duoLien) + '</a></p>' +
      '</div>';
    return zone;
  }

  function renderActionButtons(wrap, opts) {
    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
    var currentKey = quizEl ? quizEl.dataset.quiz : '';
    var currentLang = quizEl ? (quizEl.dataset.lang || 'fr') : 'fr';

    // Ce que le moteur a déjà produit devient la zone « résultat ».
    var resultat = el('div', 'quiz-reveal-enter');
    while (wrap.firstChild) resultat.appendChild(wrap.firstChild);

    var avis = zoneAvis(currentLang);

    var suite = el('div', 'qr-right quiz-reveal-enter');
    // Le score du resultat choisit la suite, sur les pages a tranches (QCSuite).
    var score = typeof opts.score === 'number' ? opts.score
      : (opts.bilan && typeof opts.bilan.pct === 'number') ? opts.bilan.pct
      : (opts.share && typeof opts.share.pct === 'number') ? opts.share.pct : null;
    renderRelatedQuizzes(suite, currentKey, currentLang, score, opts.profil);

    dispositionResultat(wrap, {
      resultat: resultat, actions: zoneActions(opts), avis: avis, suite: suite, bilan: opts.bilan || null
    });
  }

  function renderGenderButtons(container, selectedGender, onSelect) {
    var genderWrap = el('div', 'flex gap-2 mt-2');
    var maleLbl = tg('playerSetup.male', 'Homme');
    var femaleLbl = tg('playerSetup.female', 'Femme');
    var maleBtn = el('button', 'gender-btn' + (selectedGender === 'homme' ? ' gender-btn-selected gender-btn-male' : ''));
    maleBtn.textContent = '👨';
    maleBtn.setAttribute('aria-label', maleLbl);
    maleBtn.title = maleLbl;
    maleBtn.addEventListener('click', function() { onSelect('homme'); });
    var femaleBtn = el('button', 'gender-btn' + (selectedGender === 'femme' ? ' gender-btn-selected gender-btn-female' : ''));
    femaleBtn.textContent = '👩';
    femaleBtn.setAttribute('aria-label', femaleLbl);
    femaleBtn.title = femaleLbl;
    femaleBtn.addEventListener('click', function() { onSelect('femme'); });
    genderWrap.appendChild(maleBtn);
    genderWrap.appendChild(femaleBtn);
    container.appendChild(genderWrap);
    return genderWrap;
  }

  function getPlayerColor(player, otherPlayer, playerIndex) {
    if (!player || !player.gender) return { bg: '#ec4899', text: '#fff' };
    var sameGender = player.gender === (otherPlayer && otherPlayer.gender);
    if (player.gender === 'femme') {
      if (sameGender) return playerIndex === 0 ? { bg: '#ec4899', text: '#fff' } : { bg: '#be185d', text: '#fff' };
      return { bg: '#ec4899', text: '#fff' };
    }
    if (sameGender) return playerIndex === 0 ? { bg: '#3b82f6', text: '#fff' } : { bg: '#3730a3', text: '#fff' };
    return { bg: '#3b82f6', text: '#fff' };
  }

  // ── Quiz de saison : ce que PortraitQuiz et SurvieQuiz partagent ────────
  // Ces fonctions vivent dans le socle, pas dans un moteur : la construction
  // decoupe quiz-engine-core.js en un paquet par moteur (build/moteurs.js) et
  // un paquet ne contient que le socle et les methodes du moteur servi. Une
  // methode copiee d'un moteur a l'autre (SurvieQuiz.prototype.x =
  // PortraitQuiz.prototype.x) referait un paquet sans PortraitQuiz planter au
  // chargement, c'est arrive le 16 octobre 2026.
  function saisonEtg(cle, repli) {
    var plein = this.prefix + '.' + cle;
    var v = tgd(plein, null);
    return (v && v !== plein) ? v : (repli === undefined ? '' : repli);
  }
  function saisonTexteQuestion(q) { return tgd(this.prefix + '.q' + q.id, q.text); }
  function saisonTexteOption(q, opt) { return tgd(this.prefix + '.q' + q.id + opt.id, opt.text); }
  function saisonCouleur(rang) { return getPlayerColor(this.players[rang], this.players[1 - rang], rang); }
  function saisonPct(lang, v) { return pctTexte(lang, v); }
  function saisonOptionDe(q, id) {
    for (var i = 0; i < q.options.length; i++) if (q.options[i].id === id) return q.options[i];
    return null;
  }
  function saisonRender() {
    this.container.innerHTML = '';
    if (this.phase === 'modes') this.renderModes();
    else if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'results') this.renderResults();
    else this.renderQuestion();
  }
  // Seul(e) ou a deux : la question se pose avant les prenoms.
  function saisonRenderModes() {
    var self = this;
    var modes = [
      { id: 'solo', nb: this.questions.length },
      { id: 'duo', nb: this.questions.length }
    ];
    // Les quiz « pour nous » se jouent d'abord à deux : ce mode passe en tête.
    if (this.duoDabord) modes.reverse();
    this.container.appendChild(ecranModes({
      icone: this.icone,
      titre: this.etg('modesTitre', 'Seul(e) ou à deux ?'),
      modes: modes,
      onChoix: function(id) { self.mode = id; self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    }));
  }
  function saisonBoutonRetourModes() {
    var self = this;
    if (!(this.modes.solo && this.modes.duo)) return null;
    var b = el('button', 'quiz-modes-retour', '← ' + esc(this.etg('modesRetour', 'Changer de mode')));
    b.type = 'button';
    b.addEventListener('click', function() { self.mode = null; self.phase = 'modes'; self.render(); smoothScroll(self.container, 'start'); });
    return b;
  }
  // Le profil obtenu part dans profil_resultats, une fois par test et par
  // navigateur ; ProfileQuiz et les quiz de saison passent tous par ici.
  function enregistreProfilResultat(moteur, profil) {
    var bloc = document.getElementById('pq-reviews');
    var slug = bloc ? bloc.dataset.quizSlug : null;
    if (!slug || !profil) return;
    // Une seule fois par test et par navigateur : sinon, refaire le test pour
    // comparer deux réponses gonflerait la répartition d'un même profil.
    var cle = 'qc-profil-' + slug;
    try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, profil); } catch (e) {}
    fetch(SUPABASE_URL + '/rest/v1/profil_resultats', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ quiz_slug: slug, profil: profil, lang: moteur.lang })
    }).catch(function () {});
  }

  // ═══════════════════════════════════════════════════════════
  // SOLO TEST - toxic, divorce, mariage, ado
  // Single player, points-based scoring
  // ═══════════════════════════════════════════════════════════
  function SoloTest(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.results = config.results;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.labels = config.labels || {};
    this.quizType = config.quizType || 'solo';
    this.hasSkip = config.hasSkip || false;
    this.hasLocalStorage = config.hasLocalStorage || false;
    this.needsName = config.needsName || false;
    this.phase = 'intro';
    this.currentQ = 0;
    this.answers = [];
    // La lettre choisie a chaque question, a cote des points : les planchers
    // (ci-dessous) ont besoin de savoir quelle reponse a ete donnee, pas
    // seulement combien elle valait.
    this.choix = [];
    // Planchers : une reponse qui, a elle seule, decrit une situation que le
    // total ne doit pas pouvoir diluer (des coups, une surveillance, la peur
    // de ce que l'autre ferait). Chaque entree nomme la question, la lettre
    // et le palier minimum : { q: 6, o: 'e', palier: 4 }. Aucun test n'en
    // declare par defaut, rien ne change pour les autres.
    this.planchers = config.planchers || [];
    // Plafonds, l'inverse : une reponse qui, a elle seule, interdit les
    // verdicts du haut, quel que soit le reste (la peur de sa reaction avant
    // de se remettre avec un ex, une nouvelle histoire serieuse quand on se
    // demande s'il va revenir). Meme forme : { q: 8, o: 'c', palier: 1 }.
    this.plafonds = config.plafonds || [];
    // Le mot du bouton « Je ne sais pas » quand il doit dire autre chose : au
    // test d'une nouvelle relation, « Je n'ai pas d'ex ».
    this.nsp = config.nsp || '';
    // A partir de ce palier (1 pour le premier), aucune offre sous le verdict :
    // un resultat qui parle de violence ou de peur ne se fait pas suivre
    // d'une evaluation a faire a deux. 0 : l'offre a chaque palier.
    this.sansOffreDes = config.sansOffreDes || 0;
    // Les deux personnages autour de l'anneau sautent de joie et des
    // confettis partent au-dessus de 70 % : c'est une fête, et elle n'a pas
    // sa place sous une mauvaise nouvelle (« Relation toxique », « Jalousie
    // intense », un verdict qui donne le 3919). calmeDes : a partir de ce
    // palier, les personnages restent debout, sans sauter, et sans confettis
    // (par defaut, le palier de sansOffreDes) ; calmeJusqua : jusqu'a ce
    // palier, pour un test dont les verdicts du bas sont les mauvais (« Ne
    // vous remettez pas avec votre ex »). 0 : la fete a chaque palier.
    this.calmeDes = config.calmeDes || this.sansOffreDes || 0;
    this.calmeJusqua = config.calmeJusqua || 0;
    this.totalScore = 0;
    this.skippedCount = 0;
    this.playerName = '';
    // Toute la série, telle qu'elle a été tirée : les bornes des verdicts sont
    // écrites pour elle. Un résultat demandé à mi-parcours, ou avec des
    // questions passées, y est ramené (ramene()).
    this.serie = this.questions;
    // Un récit qui se lit dans l'ordre et qui garde ses questions de sécurité
    // pour la fin ne donne pas de premier résultat : il rassurerait à tort.
    var garde = this.planchers.concat(this.plafonds).map(function (x) { return x.q; });
    if (config.dansLOrdre) { if (garde.length || this.sansOffreDes) this.sansEtape = true; }
    else this.questions = this.serie = lourdesDAbord(this.questions, poidsParPoints, garde.concat(config.dAbord || []));
    // Restore from localStorage if applicable
    if (this.hasLocalStorage) {
      try {
        var saved = JSON.parse(localStorage.getItem('quiz-' + this.prefix) || 'null');
        if (saved && saved.currentQ > 0 && saved.questionCount === this.questions.length) {
          this.currentQ = saved.currentQ;
          this.answers = saved.answers;
          this.totalScore = saved.totalScore;
          this.skippedCount = saved.skippedCount || 0;
          this.phase = saved.isComplete ? 'results' : 'playing';
        } else if (saved) {
          localStorage.removeItem('quiz-' + this.prefix);
        }
      } catch(e) {}
    }
    this.render();
  }

  SoloTest.prototype.saveState = function() {
    if (!this.hasLocalStorage) return;
    try {
      localStorage.setItem('quiz-' + this.prefix, JSON.stringify({
        currentQ: this.currentQ, answers: this.answers,
        totalScore: this.totalScore, skippedCount: this.skippedCount,
        isComplete: this.phase === 'results',
        questionCount: this.questions.length
      }));
    } catch(e) {}
  };

  SoloTest.prototype.render = function() {
    this.container.innerHTML = '';
    document.body.classList.remove('quiz-has-result');
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  SoloTest.prototype.renderIntro = function() {
    var self = this;
    var corps = [];
    // Un sujet sensible pose son cadre, en une ligne sous le bouton : les
    // tests qui déclarent un `disclaimer` sous leur quizType.
    var cadre = tg(this.quizType + '.disclaimer', '');
    var note = cadre && cadre.indexOf(this.quizType + '.') !== 0 ? tg('qd.note', '') : '';

    // Le test ado demande le prenom du/de la partenaire avant de commencer.
    var nameInput = null;
    if (this.needsName) {
      var nameWrap = el('div', 'quiz-setup-nom');
      var nameLabel = el('label', 'quiz-setup-nom-label');
      nameLabel.textContent = tg('ui.yourName', 'Prénom de ton/ta partenaire');
      nameInput = el('input', 'input');
      nameInput.type = 'text';
      nameInput.placeholder = tg('ui.namePlaceholder', 'Ex : Lucas');
      nameInput.maxLength = 30;
      nameLabel.setAttribute('for', 'solo-nom');
      nameInput.id = 'solo-nom';
      nameWrap.appendChild(nameLabel);
      nameWrap.appendChild(nameInput);
      corps.push(nameWrap);
    }

    var ecran = ecranDepart({
      icone: this.labels.icon || '📝',
      titre: tg('playerSetup.readyForTest', 'Prêt pour le test ?'),
      corps: corps,
      note: note,
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: this.labels.start || tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        if (self.needsName && nameInput) {
          var name = nameInput.value.trim();
          if (!name) {
            nameInput.classList.add('input--erreur');
            nameInput.focus();
            return;
          }
          self.playerName = name;
        }
        self.phase = 'playing';
        self.currentQ = 0;
        self.questions = self.serie;
        self.answers = []; self.choix = [];
        self.totalScore = 0;
        self.skippedCount = 0;
        nouvellePartie(self);
        self.render();
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  SoloTest.prototype.renderQuestion = function() {
    var self = this;
    var q = this.questions[this.currentQ];
    var total = this.questions.length;
    var rang = this.currentQ;
    var qText = tgd(this.prefix + '.q' + q.id, q.text);
    if (this.playerName) qText = qText.replace(/\{\{name\}\}/g, function () { return self.playerName; });
    var cleRemarque = this.prefix + '.q' + q.id + '_r';
    var remarque = tgd(cleRemarque, null);
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: qText,
      remarque: remarque && remarque !== cleRemarque ? remarque : '',
      options: q.options.map(function (opt) { return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) }; }),
      choisi: this.choix[rang],
      passer: true, nsp: this.nsp,
      surReponse: function (id) {
        var opt = q.options.filter(function (x) { return x.id === id; })[0];
        self.answers[rang] = opt ? (opt.points || 0) : 'skip';
        self.choix[rang] = opt ? id : 'skip';
        self.recompte();
        // Divorce : la question 10 dit s'il y a des enfants.
        if (self.quizType === 'divorce' && q.id === 10) self.hasChildren = (id === 'b');
        // Fin de couple : la premiere question situe la relation et ne rapporte
        // aucun point, elle decide seulement des pistes proposees a la fin.
        if (self.quizType === 'fin-couple' && q.id === 1) self.aDistance = (id === 'c');
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.saveState(); self.render(); },
          function () { self.phase = 'results'; self.saveState(); self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };

  SoloTest.prototype.recompte = function() {
    this.totalScore = this.answers.reduce(function (t, v) { return t + (typeof v === 'number' ? v : 0); }, 0);
    this.skippedCount = this.answers.filter(function (v) { return v === 'skip'; }).length;
  };
  // S'arrêter après n questions : les suivantes n'ont pas été posées.
  SoloTest.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.answers.length = n; this.choix.length = n;
    this.recompte();
  };
  // Les points ramenés à la série entière : ce qui a été répondu, rapporté au
  // maximum de ce qui a été répondu. Sans question passée ni arrêt à
  // mi-parcours, c'est le total tel quel.
  SoloTest.prototype.ramene = function(n) {
    var self = this, recu = 0, possible = 0;
    var tout = this.serie.reduce(function (t, q) { return t + poidsParPoints(q); }, 0);
    for (var i = 0; i < n; i++) {
      if (typeof self.answers[i] !== 'number') continue;
      recu += self.answers[i]; possible += poidsParPoints(self.questions[i]);
    }
    if (!possible) return 0;
    return possible >= tout ? recu : Math.round(recu / possible * tout);
  };
  // Le verdict d'un total : le palier, puis les planchers et les plafonds.
  // Les planchers : si une des reponses donnees en declenche un, le score est
  // porte au seuil du palier minimum et le verdict suit. Le score est releve
  // plutot que le seul verdict, pour que l'anneau, les points et le titre
  // disent la meme chose. Bouder de temps en temps et lever la main ne peuvent
  // pas peser pareil, meme noyes dans dix-neuf autres reponses. Les plafonds
  // passent apres : quand les deux jouent, la prudence l'emporte, et le score
  // est ramene a la borne haute du palier le plus bas qui est declenche.
  SoloTest.prototype.verdictDe = function(score) {
    var self = this, R = this.results;
    var result = R.filter(function (r) { return score >= r.min && score <= r.max; })[0] || R[R.length - 1] || null;
    function declenche(liste, mieux) {
      var palier = 0;
      liste.forEach(function (x) {
        self.questions.forEach(function (q, i) {
          if (q.id === x.q && self.choix[i] === x.o && (!palier || mieux(x.palier, palier))) palier = x.palier;
        });
      });
      return palier > 0 && palier <= R.length ? R[palier - 1] : null;
    }
    var bas = declenche(this.planchers, function (a, b) { return a > b; });
    if (bas && score < bas.min) { score = bas.min; result = bas; }
    var haut = declenche(this.plafonds, function (a, b) { return a < b; });
    if (haut && score > haut.max) { score = haut.max; result = haut; }
    var max = R.length ? R[R.length - 1].max : 100;
    var rang = result ? R.indexOf(result) + 1 : 0;
    return { score: score, max: max, pct: Math.round(score / max * 100), result: result, rang: rang,
      calme: rang > 0 && ((this.calmeDes > 0 && rang >= this.calmeDes) || (this.calmeJusqua > 0 && rang <= this.calmeJusqua)) };
  };
  SoloTest.prototype.apercu = function(n) {
    var v = this.verdictDe(this.ramene(n));
    return { pct: v.pct, titre: v.result ? v.result.title : '', calme: v.calme };
  };

  SoloTest.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card');
    var verdict = this.verdictDe(this.ramene(this.questions.length));
    var result = verdict.result, pct = verdict.pct, maxScore = verdict.max;
    this.totalScore = verdict.score;

    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');

    // ── Le résultat : le score, puis tout de suite ce qu'il veut dire.
    // L'anneau et le verdict vivaient dans deux colonnes différentes : sur
    // téléphone, où elles s'empilent, le formulaire d'avis de la colonne
    // gauche venait donc s'intercaler entre le score et son explication.
    var resultat = el('div', 'quiz-reveal-enter');
    var entete = el('div', 'qr-entete');
    var scoreDiv = el('div', 'qr-score');
    var rangVerdict = verdict.rang;
    var calme = verdict.calme;
    scoreDiv.innerHTML = calme ? renderScoreRing(pct, undefined, false, undefined, ['repos', 'repos']) : renderScoreRing(pct);
    entete.appendChild(scoreDiv);
    entete.appendChild(el('p', 'qr-score-label', this.totalScore + '/' + maxScore + espMots() + esc(tg('meta.pointsWord', 'points'))));
    resultat.appendChild(entete);
    if (this.questions.length < this.serie.length) resultat.appendChild(noteCourte(this.questions.length));
    if (result) {
      resultat.appendChild(el('h3', 'qr-title', esc(result.title)));
      resultat.appendChild(el('p', 'qr-desc', result.description));
      if (result.advice) {
        var advice = el('div', 'qr-advice');
        advice.innerHTML = '<strong>' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(result.advice);
        resultat.appendChild(advice);
      }
    }

    // Fin de couple : le score dit ou en est la relation, il ne dit pas
    // pourquoi. Les trois pistes ci-dessous repondent chacune a une question
    // precise que ce test-la ne pose pas, et la piste « a distance » ne
    // s'affiche que pour ceux qui ont declare vivre a distance.
    if (this.quizType === 'fin-couple') {
      var pistes = [
        { route: 'testCouche', cle: 'couche', si: true },
        { route: 'testDistanceAime', cle: 'distance', si: !!this.aDistance },
        { route: 'testToxic', cle: 'toxique', si: true }
      ].filter(function (p) {
        if (!p.si) return false;
        p.url = getRelatedQuizUrl(p.route, self.lang);
        return p.url && p.url !== '/';
      });
      if (pistes.length) {
        var orient = el('div', 'qr-orientation');
        orient.appendChild(el('p', 'qr-orientation-titre',
          esc(tg('finCouple.orientationTitre', 'Ce que ce test ne vous a pas demandé'))));
        pistes.forEach(function (p) {
          var a = document.createElement('a');
          a.className = 'qr-orientation-lien';
          a.href = p.url;
          a.innerHTML = '<span class="qr-orientation-nom">' +
            esc(tg('finCouple.orient_' + p.cle + '_nom', '')) + '</span>' +
            '<span class="qr-orientation-raison">' +
            esc(tg('finCouple.orient_' + p.cle + '_raison', '')) + '</span>' +
            '<span class="qr-orientation-fleche" aria-hidden="true">→</span>';
          orient.appendChild(a);
        });
        resultat.appendChild(orient);
      }
    }

    var avis = zoneAvis(this.lang);

    var suite = el('div', 'qr-right quiz-reveal-enter');
    // Le pourcentage choisit la suite : le livre ne vient qu'avec le meilleur
    // verdict du test « prêts à vous marier » (LIVRE_APRES_RESULTAT).
    // Un verdict qui donne les numéros d'aide a sa propre suite (score -1).
    var sansOffre = !!(this.sansOffreDes && rangVerdict >= this.sansOffreDes);
    renderRelatedQuizzes(suite, quizEl ? quizEl.dataset.quiz : '', quizEl ? (quizEl.dataset.lang || 'fr') : 'fr', sansOffre ? -1 : pct);

    // Ni offre ni porte e-mail (capture.js) sous un verdict qui donne les
    // numéros d'aide : on ne floute pas un numéro d'urgence.
    if (sansOffre) wrap.setAttribute('data-sans-porte', '');
    dispositionResultat(wrap, {
      resultat: resultat,
      actions: zoneActions({
        share: { noms: nomsPartage(this), type: 'solo', score: this.totalScore, total: maxScore, pct: pct, verdict: result ? result.title : '' },
        restart: function() {
          if (self.hasLocalStorage) { try { localStorage.removeItem('quiz-' + self.prefix); } catch (e) {} }
          self.phase = 'intro'; self.render();
        }
      }),
      avis: avis,
      suite: suite,
      sansOffre: sansOffre
    });
    this.container.appendChild(wrap);
    document.body.classList.add('quiz-has-result');
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // DUO MATCH QUIZ - tester-couple, common-points
  // 2 players (optionally with gender), answer matching
  // ═══════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════
  // TEST DE COUPLE - bareme pondere de la solidite
  // ═══════════════════════════════════════════════════════════
  // Toutes les questions ne disent pas la meme chose de la solidite d'un
  // couple : ne pas se projeter a cinq ans pese plus lourd qu'un week-end
  // solo mal vecu. Chaque question porte donc une dimension et un poids.
  //   3 = fondamental (vie commune, epreuves traversees, projection, securite)
  //   2 = structurant (jalons sociaux, ancrage materiel, reparation)
  //   1 = confort     (vacances, autonomie, anciennete du dernier doute)
  // `n` liste les rangs de reponse neutres : « pas encore », « jamais eu
  // l'occasion ». Onze questions mesurent des jalons (vivre ensemble, familles
  // rencontrees, epreuve traversee, vacances...) qu'un couple de quatre mois
  // n'a simplement pas encore vecus. Comptes zero, ces jalons pesaient un
  // tiers du bareme, et selon le tirage jusqu'a dix questions sur vingt : un
  // jeune couple heureux tombait une fois sur deux sur « a consolider », avec
  // un texte sur ses « zones de friction ». Une reponse neutre sort donc du
  // calcul, au numerateur comme au denominateur : la note se fait sur ce que
  // le couple a reellement vecu. Un jalon franchi compte toujours pour lui.
  // `p` range chaque question dans l'un des cinq piliers que montre le
  // résultat (21 décembre 2026) : la confiance, les disputes, l'avenir, la
  // place dans la vie de l'autre (engagement) et l'équilibre (épreuves
  // traversées, vie à soi). Le même jour, trois poids revus : la dernière fois
  // que l'un a envisagé de partir (28) et le sens des douze derniers mois (32)
  // passent à 3, ce sont parmi les signaux les plus forts du test ; la durée
  // de la relation (1) passe à 1, elle ne dit pas à elle seule la solidité.
  var TESTER_BAREME = {
    testerC: {
      1:  { d: 'anciennete', w: 1, n: [2, 3], p: 'equilibre' },
      2:  { d: 'jalons',     w: 2, n: [2, 3], p: 'engagement' },
      3:  { d: 'social',     w: 2, n: [3], p: 'engagement' },
      4:  { d: 'ancrage',    w: 3, n: [2, 3], p: 'engagement' },
      5:  { d: 'jalons',     w: 1, n: [3], p: 'equilibre' },
      6:  { d: 'epreuves',   w: 3, n: [3], p: 'equilibre' },
      7:  { d: 'projection', w: 3, n: [3], p: 'avenir' },
      8:  { d: 'ancrage',    w: 2, n: [2], p: 'engagement' },
      9:  { d: 'epreuves',   w: 3, p: 'disputes' },
      10: { d: 'fiabilite',  w: 3, p: 'confiance' },
      11: { d: 'securite',   w: 3, p: 'disputes' },
      12: { d: 'reparation', w: 2, p: 'disputes' },
      13: { d: 'projection', w: 3, p: 'avenir' },
      14: { d: 'social',     w: 2, p: 'engagement' },
      15: { d: 'social',     w: 2, p: 'engagement' },
      16: { d: 'social',     w: 2, n: [3], p: 'engagement' },
      17: { d: 'fiabilite',  w: 2, p: 'confiance' },
      18: { d: 'epreuves',   w: 2, p: 'disputes' },
      19: { d: 'reparation', w: 3, p: 'disputes' },
      20: { d: 'ancrage',    w: 2, p: 'engagement' },
      21: { d: 'projection', w: 2, p: 'avenir' },
      22: { d: 'autonomie',  w: 1, p: 'equilibre' },
      23: { d: 'fiabilite',  w: 2, p: 'confiance' },
      24: { d: 'securite',   w: 3, p: 'confiance' },
      25: { d: 'jalons',     w: 1, n: [2], p: 'engagement' },
      26: { d: 'epreuves',   w: 3, p: 'confiance' },
      27: { d: 'projection', w: 2, p: 'avenir' },
      28: { d: 'anciennete', w: 3, p: 'confiance' },
      29: { d: 'ancrage',    w: 2, p: 'avenir' },
      30: { d: 'securite',   w: 2, p: 'confiance' },
      31: { d: 'epreuves',   w: 2, n: [3], p: 'equilibre' },
      32: { d: 'anciennete', w: 3, p: 'avenir' },
      33: { d: 'autonomie',  w: 1, p: 'equilibre' }
    }
  };

  // Valeur de chaque reponse selon son rang, de la plus solide a la moins
  // solide. La marche entre la 2e et la 3e reponse est volontairement plus
  // large que celle entre la 1re et la 2e : repondre « oui avec une nuance »
  // reste un bon signe, « plutot non » en est un mauvais.
  var TESTER_VALEURS = [1, 0.75, 0.4, 0];

  // Le test de compatibilite (25 decembre 2026, Thomas : « chaque question [...]
  // un poids propre en fonction de l'importance »). Deux reponses ne sont pas
  // seulement pareilles ou differentes : « oui, mais plus tard » est tout pres
  // de « oui », pas de « non ». Chaque question porte un poids de 1 a 5 (les
  // enfants et la fidelite valent cinq fois les animaux ou les vacances), un
  // theme, et la proximite de chaque paire de reponses differentes, dans
  // l'ordre 1-2, 1-3, 2-3 (trois reponses) ou 1-2, 1-3, 1-4, 2-3, 2-4, 3-4.
  // Le taux est la moyenne ponderee des proximites. Calage : deux inconnus
  // font 60 %, un couple qui se repond pareil deux fois sur trois 80 %.
  var COMPAT_BAREME = {
    compatibilite: {
      1:  { w: 3, p: 'lien',      m: [.6, 0, .6] },
      2:  { w: 4, p: 'projets',   m: [.5, 0, .3, .6, .8, .6] },
      3:  { w: 5, p: 'projets',   m: [.75, .3, 0, .5, 0, .35] },
      4:  { w: 3, p: 'quotidien', m: [.6, 0, .6] },
      5:  { w: 1, p: 'quotidien', m: [.5, .2, .2, .7, .6, .4] },
      6:  { w: 2, p: 'quotidien', m: [.5, 0, .5] },
      7:  { w: 3, p: 'lien',      m: [.6, 0, .4] },
      8:  { w: 3, p: 'valeurs',   m: [.5, 0, .6] },
      9:  { w: 5, p: 'valeurs',   m: [.5, 0, .3] },
      10: { w: 3, p: 'projets',   m: [.6, 0, .3, .6, .2, .2] },
      11: { w: 3, p: 'lien',      m: [.5, 0, .5] },
      12: { w: 4, p: 'lien',      m: [.5, 0, .5] },
      13: { w: 3, p: 'lien',      m: [.5, 0, .5] },
      14: { w: 2, p: 'valeurs',   m: [.5, 0, .5] },
      15: { w: 1, p: 'quotidien', m: [.3, .2, .5, .4, .5, .5] },
      16: { w: 2, p: 'quotidien', m: [.6, .3, .5] },
      17: { w: 1, p: 'quotidien', m: [.6, 0, .5] },
      18: { w: 3, p: 'valeurs',   m: [.5, 0, .6] },
      19: { w: 1, p: 'quotidien', m: [.6, 0, .6] },
      20: { w: 4, p: 'projets',   m: [.1, .6, .3, .4, .5, .5] }
    }
  };
  var THEMES_COMPAT = ['projets', 'valeurs', 'lien', 'quotidien'];
  var SUITE_THEME = { projets: 'testMariage', valeurs: 'testConfiance', lien: 'testLangageAmour', quotidien: 'testEmmenager' };
  function procheDe(m, a, b) {
    if (a === b) return 1;
    var x = Math.min(a, b), y = Math.max(a, b), rang;
    if (m.length === 3) rang = x === 0 ? y - 1 : 2;
    else rang = x === 0 ? y - 1 : x === 1 ? y + 1 : 5;
    return m[rang] || 0;
  }

  function DuoMatchQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.results = config.results;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.needsGender = config.needsGender || false;
    this.useScoring = config.useScoring || false;
    // En solo le couple repond ensemble : une seule serie de reponses, pas de
    // prenoms, pas de tour de role, et une note unique a l'arrivee.
    this.modeSolo = config.modeSolo || false;
    this.setupTitle = config.setupTitle || '';
    this.setupDesc = config.setupDesc || '';
    // Les verdicts propres au test, a la place des paliers du test de couple
    // (coupleLevel) : le test a distance passe les siens, en pourcentage, avec
    // leur conseil et une etiquette courte (initDuoMatchQuiz, quiz-loader.js).
    this.verdicts = (config.verdicts && config.verdicts.length) ? config.verdicts : null;
    this.verdictsTitre = config.verdictsTitre || '';
    // Le mode a distance : le reservoir complet sert a rejouer le tirage du
    // createur, la page et le format servent a nommer le salon.
    this.pool = config.pool || null;
    this.quizType = config.quizType || '';
    this.modeId = config.modeId || null;
    this.distance = !!config.distance && !this.modeSolo;
    this.phase = 'setup';
    this.players = [null, null];
    this.currentQ = 0;
    this.currentPlayer = 0;
    this.answers = { p1: [], p2: [] };
    // Toute la série : les bornes des verdicts des points communs sont écrites
    // pour elle, un résultat à mi-parcours y est ramené.
    var table = TESTER_BAREME[this.prefix];
    if (this.useScoring) this.questions = lourdesDAbord(this.questions, function (q) { return table ? ((table[q.id] || {}).w || 1) : poidsParPoints(q); });
    this.compat = COMPAT_BAREME[this.prefix] || null;
    if (this.compat) { var compat = this.compat; this.questions = lourdesDAbord(this.questions, function (q) { return (compat[q.id] || {}).w || 1; }); }
    this.serie = this.questions;
    // Partie rejointe par un lien : le chargeur a deja connecte le salon.
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  DuoMatchQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  // Ecran de depart du mode solo : rien a saisir, le couple est devant l'ecran.
  DuoMatchQuiz.prototype.renderSetupSolo = function() {
    var self = this;
    this.container.appendChild(ecranDepart({
      titre: tg('playerSetup.soloReady', 'Prêts, tous les deux ?'),
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.players = [{ name: '', gender: '' }, { name: '', gender: '' }];
        self.currentQ = 0; self.currentPlayer = 0;
        self.questions = self.serie;
        self.answers = { p1: [], p2: [] };
        nouvellePartie(self);
        self.phase = 'playing'; self.render();
      }
    }).wrap);
  };

  DuoMatchQuiz.prototype.renderSetup = function() {
    var self = this;
    if (this.modeSolo) return this.renderSetupSolo();
    var form = cartesDeuxJoueurs('player-input-', { genre: !!this.needsGender, depart: 0 });
    var ecran = ecranDepart({
      titre: this.setupTitle || tg('playerSetup.readyToPlay', 'Prêts à jouer ensemble ?'),
      meta: pastilleMeta(this.questions.length, null, dureeEstimee(this.questions.length, SECONDES_A_DEUX), this),
      corps: [form],
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.players = form.lireJoueurs();
        self._moiDistance = null;
        self.phase = 'playing';
        self.currentQ = 0;
        self.currentPlayer = 0;
        self.questions = self.serie;
        self.answers = { p1: [], p2: [] };
        nouvellePartie(self);
        self.render();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: form, bouton: ecran.bouton, meta: ecran.meta, needsGender: this.needsGender }));
    this.container.appendChild(ecran.wrap);
  };

  // ── Le mode a distance de DuoMatch ─────────────────────────
  // Le tour par tour commun fait tout ; il ne reste qu'a lui donner les
  // questions et a ranger les deux series de reponses a la fin.
  DuoMatchQuiz.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    this.players = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.currentPlayer = moi;
    this._moiDistance = moi;
    this.phase = 'playing';
    var couleurs = this.needsGender
      ? [getPlayerColor(this.players[0], this.players[1], 0), getPlayerColor(this.players[1], this.players[0], 1)]
      : null;
    new TourParTour({
      moteur: this, salon: salon, moi: moi,
      noms: [this.players[0].name, this.players[1].name],
      couleurs: couleurs,
      total: this.questions.length,
      question: function (idx) {
        var q = self.questions[idx];
        return {
          texte: self.nomme(tgd(self.prefix + '.q' + q.id, q.text)),
          options: q.options.map(function (opt) {
            return { id: opt.id, texte: self.nomme(tgd(self.prefix + '.q' + q.id + opt.id, opt.text)) };
          })
        };
      },
      surFin: function (a, b) {
        self.answers = { p1: a, p2: b };
        self.currentQ = self.questions.length - 1;
        self.phase = 'results';
        self.render();
      }
    });
  };

  // Une question qui nomme l'autre ({{name}}) : son prénom sur chaque téléphone,
  // les deux prénoms sur un seul écran (chacun y lit celui de l'autre).
  DuoMatchQuiz.prototype.nomme = function(texte) {
    var j = this.players || [], moi = this._moiDistance;
    var nom = moi === 0 || moi === 1 ? (j[1 - moi] || {}).name : ((j[0] || {}).name || '') + '/' + ((j[1] || {}).name || '');
    return injecterPrenom(texte, nom);
  };
  DuoMatchQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    var A = this.answers;
    function enregistre(a, b) {
      A.p1[rang] = a;
      if (!self.modeSolo) A.p2[rang] = b;
      questionSuivante(self, rang, total,
        function () { self.currentQ = rang + 1; self.render(); },
        function () { self.phase = 'results'; self.render(); });
    }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: this.nomme(tgd(this.prefix + '.q' + q.id, q.text)),
      options: q.options.map(function (opt) { return { id: opt.id, texte: self.nomme(tgd(self.prefix + '.q' + q.id + opt.id, opt.text)) }; }),
      duo: this.modeSolo ? null : this.players,
      choisi: this.modeSolo ? A.p1[rang] : (A.p1[rang] !== undefined ? [A.p1[rang], A.p2[rang]] : null),
      passer: true,
      surReponse: enregistre,
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  DuoMatchQuiz.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.answers.p1.length = n;
    if (!this.modeSolo) this.answers.p2.length = n;
  };
  // Les réponses identiques, sur les questions où les deux ont tranché,
  // ramenées à la série entière pour lire le bon verdict.
  DuoMatchQuiz.prototype.accords = function(n) {
    var pareils = 0, comptees = 0, score = 0, max = 0;
    for (var i = 0; i < n; i++) {
      var a = this.answers.p1[i], b = this.answers.p2[i];
      if (!a || !b || a === NSP || b === NSP) continue;
      comptees++;
      if (a === b) pareils++;
      if (this.compat) {
        var fiche = this.compat[this.questions[i].id];
        if (fiche) { max += fiche.w; score += fiche.w * procheDe(fiche.m, this.rangDe(i, a), this.rangDe(i, b)); }
      }
    }
    var pct = comptees ? Math.round(pareils / comptees * 100) : 0;
    var rapporte = comptees ? Math.round(pareils / comptees * this.serie.length) : 0;
    // La compatibilite : un taux pondere, et des verdicts en pourcentage.
    if (this.compat) { pct = max ? Math.round(score / max * 100) : 0; rapporte = pct; }
    var result = null;
    for (var j = 0; j < this.results.length && !result; j++) {
      var r = this.results[j];
      if (rapporte >= (r.minScore || r.min || 0) && rapporte <= (r.maxScore || r.max || 999)) result = r;
    }
    // Un verdict qui s'adresse aux deux par leur prénom (le quiz des ados).
    var j2 = this.players || [];
    function noms(t) {
      return t && String(t).replace(/\{\{name1\}\}/g, (j2[0] || {}).name || '').replace(/\{\{name2\}\}/g, (j2[1] || {}).name || '');
    }
    if (result) result = { title: noms(result.title), description: noms(result.description), advice: noms(result.advice) };
    return { pareils: pareils, comptees: comptees, pct: pct, result: result };
  };
  // La note de chacun et celle du couple sur les n premières questions.
  // Bareme pondere : la contribution d'une reponse vaut poids x valeur, et la
  // note est le rapport au total des poids reellement poses. Elle reste donc
  // juste quel que soit le tirage. Sans table de bareme, on retombe sur les
  // points portes par les options. Chaque joueur a son propre total : une
  // reponse neutre (voir TESTER_BAREME) ou « je ne sais pas » ne compte ni pour
  // ni contre celui qui l'a donnee.
  DuoMatchQuiz.prototype.rangDe = function(i, optId) {
    var opts = this.questions[i].options || [];
    for (var k = 0; k < opts.length; k++) if (opts[k].id === optId) return k;
    return -1;
  };
  DuoMatchQuiz.prototype.notes = function(n) {
    var self = this, bareme = TESTER_BAREME[this.prefix] || null;
    function note(serie) {
      var score = 0, max = 0;
      for (var i = 0; i < n; i++) {
        var q = self.questions[i], r = self.rangDe(i, serie[i]);
        if (r < 0) continue;
        if (bareme) {
          var fiche = bareme[q.id] || {}, w = fiche.w || 1;
          if ((fiche.n || []).indexOf(r) >= 0) continue;
          max += w; score += w * (TESTER_VALEURS[r] || 0);
        } else {
          max += poidsParPoints(q); score += q.options[r].points || 0;
        }
      }
      return Math.round(score / (max || 1) * 100);
    }
    var a = note(this.answers.p1), b = this.modeSolo ? a : note(this.answers.p2);
    var cl = tg('coupleLevel', null);
    if (!cl || !cl.bands || !cl.bands.length) cl = COUPLE_LEVEL_FALLBACK;
    if (this.verdicts) cl = { heading: this.verdictsTitre || cl.heading, bands: this.verdicts };
    function bande(pct) {
      for (var j = 0; j < cl.bands.length; j++) if (pct >= cl.bands[j].min && pct <= cl.bands[j].max) return cl.bands[j];
      return cl.bands[cl.bands.length - 1];
    }
    return { a: a, b: b, couple: Math.round((a + b) / 2), niveaux: cl, bande: bande };
  };
  DuoMatchQuiz.prototype.apercu = function(n) {
    if (this.useScoring) {
      var r = this.notes(n);
      return { pct: r.couple, titre: r.bande(r.couple).title || '', persos: persosDe(this.players) };
    }
    var m = this.accords(n);
    return { pct: m.pct, titre: m.result ? m.result.title || '' : '', persos: persosDe(this.players) };
  };

  // Bandes de niveau de couple (fallback FR ; surcharge via games-*.json → result.coupleLevel)
  var COUPLE_LEVEL_FALLBACK = {
    heading: 'Niveau de votre couple',
    yourScore: 'Score de {name}',
    globalScore: 'Score du couple',
    bands: [
      { min: 0, max: 19, tag: 'À en parler', title: 'Beaucoup de choses à se dire', desc: 'Sur la plupart des questions, vos réponses vont dans le même sens : la confiance a pris des coups, et les disputes ne se referment pas bien. Un test ne sait pas ce que vous vivez, alors il ne va pas vous dire ce que vaut votre couple. Ce qu\'il peut dire, c\'est que ces sujets méritent une vraie conversation, au calme, un jour où ça va. Et si vous n\'y arrivez pas à deux, en parler avec quelqu\'un de neutre aide souvent.' },
      { min: 20, max: 34, tag: 'À reprendre', title: 'Quelques fondations à reprendre', desc: 'Plusieurs réponses montrent que ça coince au même endroit : la façon de se parler, ou ce qui reste après une dispute. Rien d\'irréversible, beaucoup de couples passent par là. Le plus utile, c\'est de choisir le sujet qui pèse le plus et de l\'ouvrir calmement, pas au milieu d\'une dispute.' },
      { min: 35, max: 49, tag: 'En chantier', title: 'Un couple qui cherche son équilibre', desc: 'Il y a du lien, et il y a des sujets qui grincent. Vos réponses montrent où, et c\'est là qu\'il faut regarder en premier. Pas besoin de tout traiter d\'un coup : prenez-en un ou deux, et occupez-vous-en pour de vrai.' },
      { min: 50, max: 62, tag: 'À consolider', title: 'Une vraie base, des chantiers connus', desc: 'Votre couple tient sur de vraies fondations, avec des zones de friction que vous connaissez probablement déjà. La différence entre les couples qui progressent et les autres : les premiers en parlent avant que ça coince, pas après.' },
      { min: 63, max: 74, tag: 'Solide', title: 'Un couple solide', desc: 'Communication et confiance répondent présent, les frictions restent gérables. Votre marge de progression est dans les sujets que vous évitez encore : c\'est souvent là que dorment les 10 points manquants.' },
      { min: 75, max: 84, tag: 'Très solide', title: 'Un couple très solide', desc: 'Vous avez construit quelque chose de stable et d\'équilibré, qui traverse les tempêtes sans prendre l\'eau. Entretenez ce qui marche, et gardez un œil sur la routine : c\'est la seule vraie menace à ce niveau.' },
      { min: 85, max: 94, tag: 'Complice', title: 'Un couple rare', desc: 'Confiance, complicité, projets, réparation : presque tout y est, et vos réponses se rejoignent là où ça compte. Ce genre d\'équilibre ne doit rien au hasard, il dit le travail que vous faites l\'un pour l\'autre au quotidien.' },
      { min: 95, max: 100, tag: 'Exceptionnel', title: 'Un accord presque parfait', desc: 'Un score pareil est exceptionnel, à une condition : que vous ayez répondu chacun avec votre vérité, pas avec la réponse qui fait plaisir. Si c\'est le cas, félicitations sincères. Si un doute subsiste, refaites-le en jouant franc-jeu : le résultat n\'en sera que plus beau.' }
    ]
  };

  DuoMatchQuiz.prototype.renderResults = function() {
    if (this.useScoring) { return this.renderScoringResults(); }
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var bilan = this.accords(this.questions.length);
    var total = bilan.comptees || this.questions.length;
    var matchCount = bilan.pareils, pct = bilan.pct, result = bilan.result;

    // Self-contained, centered "hero" so the result stays centered and styled
    // once renderActionButtons moves it into the 2-column results layout.
    // Le palier visuel suit le verdict retenu, pas un seuil de pourcentage
    // parallele : les deux grilles ne coincidaient pas et un score de 7/20
    // (35 %) affichait un titre positif sous l'emoji dubitatif du palier bas.
    var ri = result ? this.results.indexOf(result) : -1;
    var tier = ri < 0
      ? (pct >= 70 ? 'high' : pct >= 40 ? 'mid' : 'low')
      : (ri >= this.results.length - 1 ? 'high' : ri === 0 ? 'low' : 'mid');
    var hero = el('div', 'duo-result-hero duo-result-hero--' + tier);
    hero.appendChild(el('div', 'duo-result-emoji', tier === 'high' ? '🎉' : tier === 'mid' ? '😊' : '🤔'));
    var ringWrap = el('div', 'duo-result-ring');
    ringWrap.innerHTML = renderScoreRing(pct, null, tier === 'high', persosDe(this.players));
    hero.appendChild(ringWrap);
    hero.appendChild(el('div', 'duo-result-match', matchCount + '/' + total + espMots() + tg('result.identicalAnswers', 'réponses identiques')));
    if (result) {
      hero.appendChild(el('h3', 'duo-result-title', esc(result.title || '')));
      if (result.description) hero.appendChild(el('p', 'duo-result-desc', result.description));
    }
    wrap.appendChild(hero);
    if (this.questions.length < this.serie.length) hero.appendChild(noteCourte(this.questions.length));
    var detail = this.blocThemes();
    if (detail) wrap.appendChild(detail);
    if (result && result.advice) {
      var advice = el('div', 'duo-result-advice');
      advice.innerHTML = '<strong>' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(result.advice);
      wrap.appendChild(advice);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct, verdict: result ? result.title : '' },
      bilan: { pct: pct, n: total, joueurs: this.players, moi: this._moiDistance, apres: detail || hero },
      restart: function() { self.phase = 'setup'; self.render(); }
    });

    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // Le détail du test de couple (21 décembre 2026, Thomas : « les gens ne
  // doivent pas se barrer après leur premier test ») : une jauge par pilier,
  // le pilier le plus fort et le plus faible, chacun avec sa phrase, le test à
  // faire pour creuser le plus faible, et à deux, jusqu'à trois questions où
  // les réponses sont à deux crans ou plus l'une de l'autre. Un pilier ne
  // s'affiche qu'avec deux questions comptées au moins (les réponses neutres
  // ne comptent pas, comme dans la note). Textes : coupleDetail de
  // quizGames.json.
  var PILIERS_COUPLE = ['confiance', 'disputes', 'avenir', 'engagement', 'equilibre'];
  var SUITE_PILIER = { confiance: 'testConfiance', disputes: 'testCavaliers', avenir: 'testCompatibilite', engagement: 'testEstCeLeBon', equilibre: 'testDependance' };
  // Le detail de la compatibilite : une jauge par theme, l'accord le plus fort
  // et le theme a discuter, puis les desaccords qui comptent le plus.
  DuoMatchQuiz.prototype.blocThemes = function() {
    var self = this, T = tg('compatDetail', null);
    if (!this.compat || !T || !T.piliers) return null;
    var acc = {}, ecarts = [];
    THEMES_COMPAT.forEach(function (t) { acc[t] = { s: 0, m: 0, n: 0 }; });
    this.questions.forEach(function (q, i) {
      var f = self.compat[q.id], a = self.answers.p1[i], b = self.answers.p2[i];
      if (!f || !a || !b || a === NSP || b === NSP) return;
      var c = procheDe(f.m, self.rangDe(i, a), self.rangDe(i, b)), t = acc[f.p];
      t.s += f.w * c; t.m += f.w; t.n++;
      if (c < 0.5) ecarts.push({ i: i, d: f.w * (1 - c), w: f.w, a: a, b: b });
    });
    var liste = THEMES_COMPAT.filter(function (t) { return acc[t].n >= 2 && T.piliers[t]; })
      .map(function (t) { return { id: t, pct: Math.round(acc[t].s / acc[t].m * 100), t: T.piliers[t] }; });
    if (liste.length < 2) return null;
    // Chacun a la couleur de son personnage.
    var teintes = persosDe(this.players).map(function (g) { return { bg: 'hsl(var(--' + (g === 'violet' ? 'secondary' : 'primary') + '-texte))' }; });
    return this.rendPiliers(T, liste, ecarts, SUITE_THEME, this.players[0].name, this.players[1].name, teintes[0], teintes[1]);
  };
  DuoMatchQuiz.prototype.blocPiliers = function(bareme, rangDe, valeurDe, nameA, nameB, colorA, colorB) {
    var self = this;
    var T = tg('coupleDetail', null);
    if (!T || !T.piliers) return null;
    var acc = {};
    PILIERS_COUPLE.forEach(function(pi) { acc[pi] = { sa: 0, ma: 0, na: 0, sb: 0, mb: 0, nb: 0 }; });
    var ecarts = [];
    for (var i = 0; i < this.questions.length; i++) {
      var q = this.questions[i];
      var fiche = bareme[q.id];
      if (!fiche || !fiche.p || !acc[fiche.p]) continue;
      var w = fiche.w || 1, neutres = fiche.n || [];
      var a = acc[fiche.p];
      var rA = rangDe(i, this.answers.p1[i]);
      if (rA >= 0 && neutres.indexOf(rA) === -1) { a.sa += w * valeurDe(rA); a.ma += w; a.na++; }
      if (!this.modeSolo) {
        var rB = rangDe(i, this.answers.p2[i]);
        if (rB >= 0 && neutres.indexOf(rB) === -1) { a.sb += w * valeurDe(rB); a.mb += w; a.nb++; }
        if (rA >= 0 && rB >= 0 && Math.abs(rA - rB) >= 2) ecarts.push({ i: i, d: Math.abs(rA - rB), w: w, a: this.answers.p1[i], b: this.answers.p2[i] });
      }
    }
    var liste = [];
    PILIERS_COUPLE.forEach(function(pi) {
      var a = acc[pi], parts = [];
      if (a.na >= 2) parts.push(a.sa / a.ma);
      if (!self.modeSolo && a.nb >= 2) parts.push(a.sb / a.mb);
      if (!parts.length || !T.piliers[pi]) return;
      var moy = parts.reduce(function(x, y) { return x + y; }, 0) / parts.length;
      liste.push({ id: pi, pct: Math.round(moy * 100), t: T.piliers[pi] });
    });
    if (liste.length < 3) return null;
    return this.rendPiliers(T, liste, ecarts, SUITE_PILIER, nameA, nameB, colorA, colorB);
  };
  DuoMatchQuiz.prototype.rendPiliers = function(T, liste, ecarts, suites, nameA, nameB, colorA, colorB) {
    var self = this;
    var bloc = el('div', 'tc-detail');
    bloc.appendChild(el('p', 'tc-titre', esc(T.titre || '')));
    var jauges = el('div', 'tc-jauges');
    liste.forEach(function(p) {
      var ligne = el('div', 'tc-jauge');
      ligne.innerHTML = '<span class="tc-jauge-nom">' + esc(p.t.nom) + '</span>' +
        '<span class="tc-jauge-barre" aria-hidden="true"><span style="width:' + p.pct + '%"></span></span>' +
        '<span class="tc-jauge-pct">' + pctTexte(self.lang, p.pct) + '</span>';
      jauges.appendChild(ligne);
    });
    bloc.appendChild(jauges);

    var tri = liste.slice().sort(function(x, y) { return y.pct - x.pct; });
    var fort = tri[0], faible = tri[tri.length - 1];
    var cartes = el('div', 'tc-cartes');
    // Des piliers proches et tous hauts : une seule carte, positive. Proches
    // mais bas, ou éloignés, le point fort et le point faible.
    var equilibres = fort.pct - faible.pct < 8 && faible.pct >= 75;
    if (equilibres) {
      var c0 = el('div', 'tc-carte tc-carte--fort');
      c0.appendChild(el('p', 'tc-carte-titre', esc(T.equilibreTitre || '')));
      c0.appendChild(el('p', 'tc-carte-texte', esc(T.equilibreTexte || '')));
      cartes.appendChild(c0);
      bloc.appendChild(cartes);
      cartes.classList.add('tc-cartes--une');
    } else if (fort.pct >= 60 && fort.pct - faible.pct >= 8) {
      // Le point fort n'est montré que s'il en est un : à 60 % au moins, et
      // huit points au-dessus du plus faible. Sinon ses phrases (« vous savez
      // sur qui compter ») ne seraient pas vraies.
      var c1 = el('div', 'tc-carte tc-carte--fort');
      c1.appendChild(el('p', 'tc-carte-titre', esc(T.fortTitre || '') + ' <strong>' + esc(fort.t.nom) + '</strong>'));
      c1.appendChild(el('p', 'tc-carte-texte', esc(fort.t.fort || '')));
      cartes.appendChild(c1);
    }
    if (!equilibres) {
    var c2 = el('div', 'tc-carte tc-carte--faible');
    var titreFaible = faible.pct >= 75 ? (T.entretenirTitre || '') : (T.faibleTitre || '');
    c2.appendChild(el('p', 'tc-carte-titre', esc(titreFaible) + ' <strong>' + esc(faible.t.nom) + '</strong>'));
    c2.appendChild(el('p', 'tc-carte-texte', esc(faible.pct >= 75 ? (faible.t.entretenir || faible.t.faible || '') : (faible.t.faible || ''))));
    var route = suites[faible.id];
    var nomTest = route ? tg('quizNames.' + route, '') : '';
    if (route && nomTest && nomTest.indexOf('quizNames.') !== 0) {
      var lien = document.createElement('a');
      lien.className = 'tc-carte-lien';
      lien.href = getRelatedQuizUrl(route, this.lang);
      lien.setAttribute('data-suite-pilier', faible.id);
      lien.innerHTML = esc(T.lien || '') + ' <strong>' + esc(nomTest) + '</strong> <span aria-hidden="true">→</span>';
      lien.addEventListener('click', function() {
        try { if (window.gtag) window.gtag('event', 'suite_pilier_clic', { pilier: faible.id, test: route }); } catch (e) {}
      });
      if (lien.getAttribute('href') !== '/') c2.appendChild(lien);
    }
    cartes.appendChild(c2);
    if (cartes.children.length < 2) cartes.classList.add('tc-cartes--une');
    bloc.appendChild(cartes);
    }

    if (!this.modeSolo && ecarts.length) {
      ecarts.sort(function(x, y) { return (y.d - x.d) || (y.w - x.w); });
      var zone = el('div', 'tc-ecarts');
      zone.appendChild(el('p', 'tc-titre', esc(T.ecartsTitre || '')));
      if (T.ecartsSous) zone.appendChild(el('p', 'tc-ecarts-sous', esc(T.ecartsSous)));
      ecarts.slice(0, 3).forEach(function(e) {
        var q = self.questions[e.i];
        function rep(id) {
          var opts = q.options || [];
          for (var k = 0; k < opts.length; k++) if (opts[k].id === id) return tgd(self.prefix + '.q' + q.id + id, opts[k].text);
          return '';
        }
        var item = el('div', 'tc-ecart');
        item.appendChild(el('p', 'tc-ecart-q', esc(tgd(self.prefix + '.q' + q.id, q.text))));
        var ra = el('p', 'tc-ecart-r');
        ra.innerHTML = '<span class="tc-ecart-nom"' + (colorA ? ' style="color:' + colorA.bg + '"' : '') + '>' + esc(nameA) + '</span> ' + esc(rep(e.a));
        var rb = el('p', 'tc-ecart-r');
        rb.innerHTML = '<span class="tc-ecart-nom"' + (colorB ? ' style="color:' + colorB.bg + '"' : '') + '>' + esc(nameB) + '</span> ' + esc(rep(e.b));
        item.appendChild(ra); item.appendChild(rb);
        zone.appendChild(item);
      });
      bloc.appendChild(zone);
    }
    return bloc;
  };

  // Resultat scoring (tester-couple) : score par joueur + score global, 3 blocs.
  DuoMatchQuiz.prototype.renderScoringResults = function() {
    var self = this;
    var total = this.questions.length;

    var bareme = TESTER_BAREME[this.prefix] || null;
    function rangDe(qi, optId) { return self.rangDe(qi, optId); }
    function valeurDe(rang) {
      if (rang < 0) return 0;
      return TESTER_VALEURS[rang] !== undefined ? TESTER_VALEURS[rang] : 0;
    }
    var notes = this.notes(total);
    var pctA = notes.a, pctB = notes.b, pctG = notes.couple, cl = notes.niveaux, bandFor = notes.bande;
    var bG = bandFor(pctG), bA = bandFor(pctA), bB = bandFor(pctB);
    var nameA = (this.players[0] && this.players[0].name) || tg('playerSetup.player1', 'Joueur 1');
    var nameB = (this.players[1] && this.players[1].name) || tg('playerSetup.player2', 'Joueur 2');
    var colorA = this.needsGender ? getPlayerColor(this.players[0], this.players[1], 0) : null;
    var colorB = this.needsGender ? getPlayerColor(this.players[1], this.players[0], 1) : null;

    var wrap = el('div', 'quiz-engine quiz-result-card');
    var box = el('div', 'duo-score');

    // Bloc verdict global (commun)
    var verdict = el('div', 'duo-verdict');
    verdict.appendChild(el('p', 'duo-verdict-label', esc(cl.heading || 'Niveau de votre couple')));
    var gRing = el('div', 'duo-verdict-ring');
    gRing.innerHTML = renderScoreRing(pctG, null, undefined, persosDe(this.players));
    verdict.appendChild(gRing);
    if (bG.tag) verdict.appendChild(el('span', 'duo-tag duo-tag--global', esc(bG.tag)));
    verdict.appendChild(el('h3', 'duo-verdict-title', esc(bG.title || '')));
    verdict.appendChild(el('p', 'duo-verdict-desc', bG.desc || ''));
    box.appendChild(verdict);
    if (total < this.serie.length) verdict.appendChild(noteCourte(total));
    // Le conseil du verdict, quand le test en ecrit un (le test a distance) :
    // juste sous le verdict, comme dans son mode solo.
    if (bG.advice) {
      var conseil = el('div', 'duo-result-advice duo-verdict-conseil');
      conseil.innerHTML = '<strong>' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(bG.advice);
      box.appendChild(conseil);
    }

    // Bloc scores individuels. En solo il n'y a qu'une grille de reponses :
    // afficher deux cartes identiques sans prenom n'apprendrait rien.
    if (!this.modeSolo) {
    var indivHead = el('p', 'duo-indiv-head', esc(tg('result.discoverScores', 'Découvrez vos scores individuels')));
    box.appendChild(indivHead);
    var row = el('div', 'duo-players-scores');
    function playerCard(name, pct, band, color) {
      var card = el('div', 'duo-pcard');
      var nm = el('span', 'duo-pcard-name', esc(name));
      if (color) nm.style.color = color.bg;
      card.appendChild(nm);
      var r = el('div', 'duo-pcard-ring');
      r.innerHTML = renderScoreRing(pct, 'sm');
      card.appendChild(r);
      if (band.tag) card.appendChild(el('span', 'duo-tag', esc(band.tag)));
      return card;
    }
    row.appendChild(playerCard(nameA, pctA, bA, colorA));
    row.appendChild(playerCard(nameB, pctB, bB, colorB));
    box.appendChild(row);
    }

    // Le test de couple (testerC) détaille son score pilier par pilier, et à
    // deux, les questions où les réponses s'écartent le plus (21 décembre
    // 2026). La tranche de dix points du score part dans profil_resultats,
    // une fois par navigateur, pour caler un jour les paliers sur les vrais
    // résultats.
    var detail = null;
    if (bareme && this.prefix === 'testerC') {
      detail = this.blocPiliers(bareme, rangDe, valeurDe, nameA, nameB, colorA, colorB);
      if (detail) box.appendChild(detail);
      enregistreProfilResultat(this, (this.modeSolo ? 'solo-' : 'duo-') + Math.min(9, Math.floor(pctG / 10)));
    }

    wrap.appendChild(box);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pctG, verdict: (bG && bG.title) || '' },
      // La carte de l'évaluation se pose sous le détail des piliers quand il
      // existe : on lit d'abord tout son résultat, puis l'offre.
      bilan: { pct: pctG, n: total, joueurs: this.modeSolo ? [] : this.players, moi: this._moiDistance, apres: detail || verdict },
      restart: function() { self.phase = 'setup'; self.render(); }
    });

    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // COQUIN QUIZ - Guess & Reveal mechanic
  // Player A guesses what Player B would answer, then B reveals
  // 30 rounds (15 per player), alternating guesser/target
  // ═══════════════════════════════════════════════════════════
  function CoquinQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.phase = 'setup';
    this.players = [null, null];
    this.rounds = [];
    this.currentRound = 0;
    // Adapt to however many questions we actually received: each player needs
    // a distinct set (p1 guesses about p2 and vice-versa), so half the pool
    // per player. Guards against passing fewer than 30 questions (would have
    // left half the rounds with an undefined question and crashed).
    this.questionsPerPlayer = Math.max(1, Math.min(15, Math.floor((this.questions.length || 0) / 2)));
    this.totalRounds = this.questionsPerPlayer * 2;
    // Trente questions, avec un premier résultat toutes les dix (etapesDe) : on
    // s'arrête quand on veut, et une question posée ne revient jamais.
    this.limite = this.totalRounds;
    this.etapeA = 10;
    this.render();
  }

  // Manches effectivement jouées. Sert de dénominateur au score : celui qui
  // s'arrête à quinze doit lire « sur 15 », pas « sur 30 ».
  CoquinQuiz.prototype.jouees = function() {
    return this.rounds.filter(function(r) { return r.correct !== null; }).length;
  };

  // Score en toutes lettres, au singulier ou au pluriel. « bonne(s)
  // réponse(s) » est une facilité d'écriture, pas du français ; et l'anglais
  // dirait « 1 correct answers ». Chaque langue fournit ses deux formes.
  // `avecNombre` distingue la phrase complète de l'étiquette d'une pastille,
  // qui affiche déjà le nombre dans sa puce.
  CoquinQuiz.prototype.texteScore = function(bonnes, total, avecNombre) {
    var un = bonnes <= 1;
    var cle = avecNombre
      ? (un ? 'coquin.scoreUn' : 'coquin.scorePluriel')
      : (un ? 'coquin.etiquetteUn' : 'coquin.etiquettePluriel');
    var repli = avecNombre
      ? (un ? '{{bonnes}} bonne réponse sur {{total}}' : '{{bonnes}} bonnes réponses sur {{total}}')
      : (un ? 'bonne réponse sur {{total}}' : 'bonnes réponses sur {{total}}');
    return tg(cle, repli).replace('{{bonnes}}', bonnes).replace('{{total}}', total);
  };

  CoquinQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderManche();
    else if (this.phase === 'results') this.renderResults();
  };

  CoquinQuiz.prototype.renderSetup = function() {
    var self = this;
    var form = cartesDeuxJoueurs('coquin-player-', { depart: 0 });
    this.container.appendChild(ecranDepart({
      poses: ['amoureux', 'amoureux'],
      titre: tg('coquin.readyToSpice', 'Prêts à pimenter ?'),
      meta: pastilleMeta(this.totalRounds, null, dureeEstimee(this.totalRounds, SECONDES_A_DEUX), this),
      corps: [form],
      note: tg('qd.adultes', ''),
      bouton: '🔥 ' + tg('coquin.lightTheFlame', 'Allumer la flamme'),
      onStart: function() {
        self.players = form.lireJoueurs();
        self.limite = self.totalRounds;
        self.initRounds();
        nouvellePartie(self);
        self.phase = 'playing'; self.render();
      }
    }).wrap);
  };

  CoquinQuiz.prototype.initRounds = function() {
    var allIndices = [];
    for (var i = 0; i < this.questions.length; i++) allIndices.push(i);
    var shuffled = shuffleArray(allIndices);
    var p1Questions = shuffled.slice(0, this.questionsPerPlayer);
    var p2Questions = shuffled.slice(this.questionsPerPlayer, this.questionsPerPlayer * 2);

    this.rounds = [];
    for (var j = 0; j < this.questionsPerPlayer; j++) {
      this.rounds.push({ qIdx: p1Questions[j], guesser: 0, target: 1, guess: null, actual: null, correct: null });
      this.rounds.push({ qIdx: p2Questions[j], guesser: 1, target: 0, guess: null, actual: null, correct: null });
    }
    this.currentRound = 0;
  };

  // Une manche tient sur un seul écran depuis le 24 décembre 2026 : l'un devine
  // la réponse de l'autre, sa réponse reste cachée, l'autre dit la vérité, et
  // les deux bulles se dévoilent ensemble. Il fallait trois écrans et deux
  // passages de téléphone par question, et 13 % des visites allaient au bout.
  CoquinQuiz.prototype.renderManche = function() {
    var self = this;
    var rang = this.currentRound;
    var round = this.rounds[rang];
    var q = this.questions[round.qIdx];
    var guesser = this.players[round.guesser], target = this.players[round.target];
    var etats = [];
    etats[round.guesser] = tg('qz.devine', '{{nom}} devine');
    etats[round.target] = tg('qz.verite', '{{nom}} dit la vérité');
    var choisi = [];
    choisi[round.guesser] = round.guess || undefined;
    choisi[round.target] = round.actual || undefined;
    ecranQuestion(this, {
      rang: rang, total: this.limite,
      sur: avecNoms('coquin.guessForNoms', guesser.name, target.name) ||
        (guesser.name + ' ' + tg('coquin.guessFor', 'devine pour') + ' ' + target.name),
      texte: injecterPrenom(tgd(this.prefix + '.q' + q.id, q.text), target.name),
      options: q.options.map(function (opt) { return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) }; }),
      duo: this.players,
      cache: true,
      ordre: [round.guesser, round.target],
      etats: etats,
      mots: { pareil: tg('coquin.correctGuess', 'Bien deviné !'), different: tg('coquin.wrongGuess', 'Raté !') },
      points: this.points(),
      choisi: choisi,
      surReponse: function (a, b) {
        var reps = [a, b];
        round.guess = reps[round.guesser]; round.actual = reps[round.target];
        round.correct = round.guess === round.actual;
        questionSuivante(self, rang, self.limite,
          function () { self.currentRound = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentRound = rang - 1; self.render(); } : null
    });
  };
  CoquinQuiz.prototype.points = function() {
    var p = [0, 0];
    this.rounds.forEach(function (r) { if (r.correct) p[r.guesser]++; });
    return p;
  };
  CoquinQuiz.prototype.arrete = function(n) { this.limite = n; };
  CoquinQuiz.prototype.apercu = function(n) {
    var p = this.points();
    return { pct: Math.round((p[0] + p[1]) / n * 100), titre: this.texteScore(p[0] + p[1], n, true), persos: persosDe(this.players) };
  };

  CoquinQuiz.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var score = this.rounds.filter(function(r) { return r.correct === true; }).length;
    // Le dénominateur est le nombre de manches réellement jouées : celui qui
    // s'arrête à quinze verrait sinon son score divisé par trente.
    var jouees = Math.max(1, this.jouees());
    var pct = Math.round((score / jouees) * 100);

    wrap.appendChild(el('div', 'text-5xl mb-4', '🔥'));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', avecNoms('coquin.resultsOfNoms', esc(this.players[0].name), esc(this.players[1].name)) ||
      (tg('coquin.resultsOf', 'Résultats de') + ' ' + esc(this.players[0].name) + ' & ' + esc(this.players[1].name))));
    var cercle = el('div', 'mb-4');
    cercle.innerHTML = feteAutour('<div class="quiz-score-circle">' + pct + '%</div>', persosDe(this.players));
    wrap.appendChild(cercle);
    wrap.appendChild(el('p', 'text-muted-foreground mb-6', score + '/' + jouees + espMots() + tg('coquin.goodGuesses', 'bonnes devinettes')));
    wrap.appendChild(duelDePoints(this.players, this.points()));

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct },
      restart: function() { self.phase = 'setup'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // QUI CONNAÎT LE MIEUX L'AUTRE
  // À deux : l'un devine à voix haute, l'autre valide, chacun son tour, et le
  // score monte à côté des prénoms. Seul(e) (24 décembre 2026) : on dit si l'on
  // connaît la réponse, et le résultat donne la liste des questions à poser à
  // l'autre. Une personne seule devant son téléphone n'avait rien à faire ici.
  // ═══════════════════════════════════════════════════════════
  function KnowledgeQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.serie = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.phase = 'modes';
    this.mode = 'duo';
    this.players = [null, null];
    this.currentQ = 0;
    // À deux : vrai ou faux par question ; seul(e) : 1, 0.5 ou 0.
    this.reponses = [];
    this.render();
  }

  KnowledgeQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'modes') this.renderModes();
    else if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'question') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  KnowledgeQuiz.prototype.renderModes = function() {
    var self = this;
    this.container.appendChild(ecranModes({
      titre: tg('playerSetup.whoKnowsBest', 'Qui connait l\'autre par cœur ?'),
      modes: [{ id: 'duo', nb: this.serie.length }, { id: 'solo', nb: this.serie.length }],
      onChoix: function (id) { self.mode = id; self.phase = 'setup'; self.render(); }
    }));
  };

  KnowledgeQuiz.prototype.renderSetup = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var form = duo ? cartesDeuxJoueurs('knowledge-player-', { depart: 0 }) : el('div', 'quiz-setup-grid quiz-setup-grid--seul');
    var autre = null;
    if (!duo) {
      autre = cartePrenom({ rang: 1, id: 'knowledge-player-0', libelle: tg('kq.sonPrenom', 'Son prénom'), placeholder: tg('kq.sonPrenom', 'Son prénom') });
      form.appendChild(autre.el);
    }
    this.container.appendChild(ecranDepart({
      titre: tg('playerSetup.whoKnowsBest', 'Qui connait l\'autre par cœur ?'),
      meta: pastilleMeta(this.serie.length, null, duo ? dureeEstimee(this.serie.length, 25) : dureeEstimee(this.serie.length, 9), this),
      corps: [form],
      bouton: tg('playerSetup.startQuiz', 'Commencer le quiz'),
      onStart: function() {
        self.players = duo ? form.lireJoueurs() : [{ name: '' }, { name: autre.champ.value.trim() || tg('kq.autre', 'l\'autre') }];
        self.questions = self.serie;
        self.currentQ = 0; self.reponses = [];
        nouvellePartie(self);
        self.phase = 'question'; self.render();
      }
    }).wrap);
  };

  // Celui qui devine : une question sur deux.
  KnowledgeQuiz.prototype.devine = function(i) { return (i === undefined ? this.currentQ : i) % 2; };
  KnowledgeQuiz.prototype.points = function() {
    var p = [0, 0], self = this;
    this.reponses.forEach(function (r, i) { if (r) p[self.devine(i)]++; });
    return p;
  };
  KnowledgeQuiz.prototype.texteQ = function(q, nom) { return injecterPrenom(tgd(this.prefix + '.q' + q.id, q.text), nom); };

  KnowledgeQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    function repond(v) {
      self.reponses[rang] = v;
      questionSuivante(self, rang, total,
        function () { self.currentQ = rang + 1; self.render(); },
        function () { self.phase = 'results'; self.render(); });
    }
    var precedent = rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null;
    if (this.mode === 'solo') {
      var ids = { sait: 1, hesite: 0.5, ignore: 0 };
      ecranQuestion(this, {
        rang: rang, total: total,
        texte: this.texteQ(q, this.players[1].name),
        options: [
          { id: 'sait', signe: '✓', texte: tg('kq.sait', 'Je sais') },
          { id: 'hesite', signe: '~', texte: tg('kq.hesite', 'J\'hésite') },
          { id: 'ignore', signe: '?', texte: tg('kq.ignore', 'Aucune idée') }
        ],
        choisi: this.reponses[rang] === undefined ? undefined : this.reponses[rang] === 1 ? 'sait' : this.reponses[rang] ? 'hesite' : 'ignore',
        surReponse: function (id) { repond(ids[id]); },
        surPrecedent: precedent
      });
      return;
    }
    var g = this.devine(), t = 1 - g;
    var persos = persosDe(this.players);
    var pts = this.points();
    var wrap = ecranQuestion(this, {
      rang: rang, total: total,
      persos: persosBarre(this.players, g),
      texte: this.texteQ(q, this.players[t].name),
      options: [
        { id: 'oui', signe: '✓', texte: tg('question.guesserFound', '{{name}} a trouvé !').replace('{{name}}', this.players[g].name) },
        { id: 'non', signe: '✗', texte: tg('question.guesserMissed', '{{name}} s\'est trompé(e) !').replace('{{name}}', this.players[g].name) }
      ],
      signes: ['⭐', '💗', '✨'],
      surReponse: function (id) { repond(id === 'oui'); },
      surPrecedent: precedent
    });
    // Les deux joueurs de part et d'autre, avec leur score, et une ligne qui
    // dit qui parle et qui juge.
    var tete = el('div', 'qz-tete kq-tete');
    [0, 1].forEach(function (i) {
      var j = el('div', 'qz-joueur qz-joueur--' + (i ? 'd' : 'g') + (i === g ? ' est-au-tour' : ''));
      j.innerHTML = '<span class="qz-joueur-perso" aria-hidden="true">' + (mascotteSvg(persos[i], i === g ? 'salut' : 'mignon', 44) || (i + 1)) + '</span>' +
        '<span class="qz-joueur-nom">' + esc(self.players[i].name) + '</span><span class="qz-joueur-pts">' + pts[i] + '</span>';
      tete.appendChild(j);
      if (!i) tete.appendChild(el('span', 'qz-etat'));
    });
    var question = wrap.querySelector('.qz-question');
    wrap.insertBefore(tete, question);
    wrap.insertBefore(el('p', 'qz-sur', esc(insecables(tg('kq.consigne', '{{a}} devine à voix haute, {{b}} valide').replace('{{a}}', this.players[g].name).replace('{{b}}', this.players[t].name)))), question);
    wrap.classList.add('kq');
  };
  KnowledgeQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.reponses.length = n; };
  // Seul(e), la part de ce que l'on sait ; à deux, celle des bonnes réponses.
  KnowledgeQuiz.prototype.part = function() {
    var n = this.reponses.length || 1;
    return Math.round(this.reponses.reduce(function (t, r) { return t + (+r || 0); }, 0) / n * 100);
  };
  KnowledgeQuiz.prototype.verdictSolo = function(pct) {
    var r = pct >= 85 ? 4 : pct >= 60 ? 3 : pct >= 35 ? 2 : 1, nom = this.players[1].name;
    return { titre: tg('kq.r' + r + '_t', '').replace(/\{\{nom\}\}/g, nom), texte: tg('kq.r' + r + '_d', '').replace(/\{\{nom\}\}/g, nom) };
  };
  KnowledgeQuiz.prototype.quiMene = function() {
    return quiMene([this.players[0].name, this.players[1].name], this.points());
  };
  KnowledgeQuiz.prototype.apercu = function() {
    if (this.mode === 'solo') { var pct = this.part(); return { pct: pct, titre: this.verdictSolo(pct).titre, persos: ['rose', 'violet'] }; }
    return { titre: this.quiMene() };
  };

  KnowledgeQuiz.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var pct = this.part();
    var titre = '';
    if (this.mode === 'solo') {
      var v = this.verdictSolo(pct);
      titre = v.titre;
      var anneau = el('div');
      anneau.innerHTML = renderScoreRing(pct, null, pct >= 60);
      wrap.appendChild(anneau);
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(v.titre))));
      wrap.appendChild(el('p', 'text-muted-foreground mb-4 max-w-lg mx-auto', esc(insecables(v.texte))));
      var aDemander = this.questions.filter(function (q, i) { return self.reponses[i] !== 1; }).slice(0, 8);
      if (aDemander.length) {
        var bloc = el('div', 'kq-demander');
        bloc.appendChild(el('h3', 'kq-demander-titre', esc(insecables(tg('kq.demander', 'À lui demander ce soir')))));
        var ul = el('ul');
        aDemander.forEach(function (q) { ul.appendChild(el('li', null, esc(insecables(self.texteQ(q, self.players[1].name))))); });
        bloc.appendChild(ul);
        wrap.appendChild(bloc);
      }
    } else {
      var p = this.points(), diff = p[0] - p[1];
      if (diff === 0) titre = tg('result.perfectTie', 'Égalité parfaite !');
      else {
        var nomA = this.players[diff > 0 ? 0 : 1].name, nomB = this.players[diff > 0 ? 1 : 0].name;
        titre = avecNoms(Math.abs(diff) >= 5 ? 'result.knowsMuchBetterNoms' : Math.abs(diff) >= 3 ? 'result.knowsSlightlyBetterNoms' : 'result.knowsLittleBetterNoms', nomA, nomB) || nomA;
      }
      wrap.appendChild(duelDePoints(this.players, p));
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(titre))));
      wrap.appendChild(el('p', 'text-muted-foreground mb-4', (p[0] + p[1]) + '/' + this.reponses.length + espMots() + esc(tg('coquin.correctAnswers', 'bonnes réponses'))));
    }
    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct, verdict: titre },
      restart: function() { self.phase = 'modes'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // FUNNY QUIZ : des questions qu'on se pose l'un à l'autre, à voix haute.
  // Depuis le 24 décembre 2026, on note chaque question d'un geste (fou rire,
  // sourire, bof) et le résultat donne le taux de fou rire et les questions qui
  // ont le mieux marché : on ne faisait que « question suivante » vingt fois de
  // suite pour lire « bravo » à la fin, et 18 % des visites allaient au bout.
  // ═══════════════════════════════════════════════════════════
  // Les familles ne sont pas ecrites ici : chaque page qui utilise ce moteur
  // apporte les siennes. Le quiz marrant en a six, le second format du quiz
  // genant en a quatre.
  var FUNNY_FAMILLES = [
    { id: 'debuts',    emoji: '💘' },
    { id: 'genant',    emoji: '😬' },
    { id: 'quotidien', emoji: '🏠' },
    { id: 'betises',   emoji: '🤣' },
    { id: 'avoue',     emoji: '🙈' },
    { id: 'siOn',      emoji: '🎬' }
  ];
  var FUNNY_TOTAL = 20;

  function FunnyQuiz(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'marrant';
    this.lang = config.lang || 'fr';
    this.familles = (config.familles && config.familles.length) ? config.familles : FUNNY_FAMILLES;
    this.total = config.total || FUNNY_TOTAL;
    // Certaines series ne se melangent pas. Le quiz de premier rendez-vous
    // monte en intimite palier par palier : jouer ses trois niveaux dans le
    // desordre reviendrait a poser la question la plus intime en deuxieme,
    // ce qui est exactement ce que le format cherche a eviter. En mode
    // ordonne les familles se suivent, et un ecran annonce chaque palier.
    this.ordonne = !!config.ordonne;
    this.phase = 'setup';
    this.currentQ = 0;
    this.questions = [];
    // La note de chaque question : 2, 1 ou 0.
    this.notes = [];
    this.tirer();
    this.render();
  }

  FunnyQuiz.prototype.lireFamille = function(id) {
    var out = [];
    for (var i = 1; i <= 60; i++) {
      var k = this.prefix + '.' + id + i;
      var t = tgd(k, null);
      if (!t || t === k) { if (i > 2) break; else continue; }
      out.push({ id: id + i, famille: id, text: t });
    }
    return out;
  };

  // On pioche autant de questions dans chaque famille : une partie passe
  // toujours par les debuts, le quotidien, les moments genants et le reste,
  // au lieu de tomber sur vingt questions de la meme veine.
  FunnyQuiz.prototype.tirer = function() {
    var parFamille = Math.ceil(this.total / this.familles.length);
    var lot = [];
    this.familles.forEach(function(f) {
      lot = lot.concat(shuffleArray(this.lireFamille(f.id)).slice(0, parFamille));
    }, this);
    // En mode ordonne on garde l'ordre des familles et on ne melange qu'a
    // l'interieur de chacune : deux parties posent des questions differentes,
    // mais toujours dans le meme sens de progression.
    this.questions = this.ordonne ? lot.slice(0, this.total) : alterne(lot, function (q) { return q.famille; }).slice(0, this.total);
    this.serie = this.questions;
    this.notes = [];
    // Par paliers, le jeu s'arrête à la fin de chaque niveau.
    if (this.ordonne) {
      this.etapes = [];
      for (var i = 1; i < this.questions.length; i++) {
        if (this.questions[i].famille !== this.questions[i - 1].famille) this.etapes.push(i);
      }
    }
  };

  // Rang du palier (1, 2, 3...) de la question en cours.
  FunnyQuiz.prototype.rangFamille = function(id) {
    for (var i = 0; i < this.familles.length; i++) {
      if (this.familles[i].id === id) return i + 1;
    }
    return 1;
  };

  FunnyQuiz.prototype.emojiFamille = function(id) {
    for (var i = 0; i < this.familles.length; i++) {
      if (this.familles[i].id === id) return this.familles[i].emoji;
    }
    return '💬';
  };

  FunnyQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  FunnyQuiz.prototype.renderSetup = function() {
    var self = this;
    this.container.appendChild(ecranDepart({
      titre: tgd(this.prefix + '.setupTitre', tg('playerSetup.readyToLaugh', 'Prêts à rire ensemble ?')),
      meta: pastilleMeta(this.questions.length, null, dureeEstimee(this.questions.length, this.ordonne ? 75 : 30), this),
      bouton: tgd(this.prefix + '.setupBouton', tg('playerSetup.startQuiz', 'Commencer')),
      onStart: function() {
        self.questions = self.serie; self.notes = []; self.currentQ = 0;
        nouvellePartie(self);
        self.phase = 'playing'; self.render();
      }
    }).wrap);
  };

  FunnyQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var serieux = this.ordonne;
    var wrap = ecranQuestion(this, {
      rang: rang, total: this.questions.length,
      sur: this.emojiFamille(q.famille) + ' ' + tgd(this.prefix + '.theme_' + q.famille, ''),
      texte: q.text,
      forme: 'reactions',
      options: serieux ? [
        { id: '2', signe: '😍', texte: tg('fy.passionnant', 'Passionnant') },
        { id: '1', signe: '🙂', texte: tg('fy.sympa', 'Sympa') },
        { id: '0', signe: '⏭️', texte: tg('fy.passe', 'On passe') }
      ] : [
        { id: '2', signe: '😂', texte: tg('fy.fou', 'Fou rire') },
        { id: '1', signe: '😄', texte: tg('fy.sourire', 'Sourire') },
        { id: '0', signe: '😐', texte: tg('fy.bof', 'Bof') }
      ],
      choisi: this.notes[rang] === undefined ? undefined : String(this.notes[rang]),
      signes: serieux ? ['💗', '✨', '💜'] : ['😂', '🤣', '✨'],
      aide: tg('fy.consigne', 'Répondez chacun votre tour à voix haute, puis notez la question.'),
      surReponse: function (id) {
        self.notes[rang] = +id;
        questionSuivante(self, rang, self.questions.length,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
    wrap.classList.add('qz--carte', 'qz--' + q.famille);
  };
  FunnyQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.notes.length = n; };
  FunnyQuiz.prototype.taux = function() {
    return Math.round(this.notes.reduce(function (t, n) { return t + n; }, 0) / (2 * (this.notes.length || 1)) * 100);
  };
  FunnyQuiz.prototype.apercu = function(n) {
    if (this.ordonne) {
      var f = this.questions[n].famille, niveau = tgd(this.prefix + '.paliersTitre', 'Niveau {{n}}');
      return { suite: niveau.replace('{{n}}', this.rangFamille(f)) + avantPonct() + ': ' + tgd(this.prefix + '.theme_' + f, '') };
    }
    return { pct: this.taux(), titre: tg('fy.taux', 'Votre taux de fou rire'), persos: ['rose', 'violet'] };
  };

  FunnyQuiz.prototype.renderResults = function() {
    var self = this;
    var pct = this.taux();
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var anneau = el('div');
    anneau.innerHTML = renderScoreRing(pct, null, pct >= 45, ['rose', 'violet']);
    wrap.appendChild(anneau);
    wrap.appendChild(el('p', 'qz-legende', esc(this.ordonne ? tg('fy.legendeDate', 'de questions qui vous ont fait parler') : tg('fy.legende', 'de fou rire'))));
    // « Vous avez tenu jusqu'au bout ! » ne se dit qu'à la fin.
    if (this.questions.length >= this.serie.length) wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(tgd(this.prefix + '.finTitre', tg('result.bravo', 'Bravo') + exclam())))));
    var tops = this.questions.filter(function (q, i) { return self.notes[i] === 2; }).slice(0, 5);
    if (tops.length) {
      var bloc = el('div', 'kq-demander');
      bloc.appendChild(el('h3', 'kq-demander-titre', esc(insecables(tg(this.ordonne ? 'fy.meilleuresDate' : 'fy.meilleures', 'Vos meilleures questions')))));
      var ul = el('ul');
      tops.forEach(function (q) { ul.appendChild(el('li', null, esc(insecables(q.text)))); });
      bloc.appendChild(ul);
      wrap.appendChild(bloc);
    }
    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'fun', pct: pct },
      restart: function() { self.tirer(); self.phase = 'setup'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // MOST QUIZ - "Qui est le plus..." (2-8 players, vote)
  // Players vote for who best matches each question
  // ═══════════════════════════════════════════════════════════
  function MostQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.serie = config.questions;
    this.phase = 'setup';
    this.players = [];
    this.currentQ = 0;
    // La lettre du joueur désigné à chaque question, « - » pour personne.
    this.votes = [];
    this.render();
  }

  MostQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'question') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  MostQuiz.prototype.renderSetup = function() {
    var self = this;
    this.players = [{ name: '', letter: 'A' }, { name: '', letter: 'B' }];
    // Une ligne par joueur, dans le meme aplat que les cartes de prenoms des
    // tests a deux : la lettre, le champ, et la corbeille au-dela de deux.
    var playersContainer = el('div', 'most-joueurs');
    playersContainer.id = 'most-players-list';

    function renderPlayersList() {
      playersContainer.innerHTML = '';
      self.players.forEach(function(p, idx) {
        var card = el('div', 'most-joueur');
        var lettre = String.fromCharCode(65 + idx);
        var letter = el('span', 'quiz-player-letter', lettre);
        letter.setAttribute('aria-hidden', 'true');
        card.appendChild(letter);
        var input = el('input', 'input quiz-player-champ');
        input.type = 'text';
        input.placeholder = tg('playerSetup.playerName', 'Prénom du joueur');
        input.setAttribute('aria-label', tg('playerSetup.playerName', 'Prénom du joueur') + ' ' + lettre);
        input.maxLength = 20;
        input.value = p.name;
        input.addEventListener('input', function() { self.players[idx].name = this.value; });
        card.appendChild(input);
        if (self.players.length > 2) {
          var removeBtn = el('button', 'btn-icon most-joueur-retirer');
          removeBtn.type = 'button';
          removeBtn.innerHTML = ICONS.trash;
          removeBtn.title = tg('playerSetup.removePlayer', 'Supprimer');
          removeBtn.setAttribute('aria-label', tg('playerSetup.removePlayer', 'Supprimer') + ' ' + lettre);
          removeBtn.addEventListener('click', function() {
            self.players.splice(idx, 1);
            renderPlayersList();
          });
          card.appendChild(removeBtn);
        }
        playersContainer.appendChild(card);
      });

      // Add player button
      if (self.players.length < 8) {
        var addBtn = el('button', 'quiz-add-player-btn');
        addBtn.type = 'button';
        addBtn.innerHTML = ICONS.plus + ' <span>' + tg('playerSetup.addPlayer', 'Ajouter un joueur') + '</span> <span class="text-muted-foreground text-xs">(' + self.players.length + '/8)</span>';
        addBtn.addEventListener('click', function() {
          self.players.push({ name: '', letter: String.fromCharCode(65 + self.players.length) });
          renderPlayersList();
        });
        playersContainer.appendChild(addBtn);
      }
    }

    renderPlayersList();

    var ecran = ecranDepart({
      titre: tg('playerSetup.whoParticipates', 'Qui participe au quiz ?'),
      meta: pastilleMeta(this.questions.length, null, null, this),
      corps: [playersContainer],
      bouton: tg('playerSetup.startQuiz', 'Commencer le quiz'),
      onStart: function() {
        // Un prénom laissé vide devient « Joueur N » : l'oubli ne bloque plus.
        self.players.forEach(function(p, i) {
          p.letter = String.fromCharCode(65 + i);
          p.name = p.name.trim() || (tg('playerSetup.player1', 'Joueur 1').replace('1', String(i + 1)));
        });
        self.questions = self.serie; self.votes = [];
        self.currentQ = 0;
        nouvellePartie(self);
        self.phase = 'question'; self.render();
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  MostQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    ecranQuestion(this, {
      rang: rang, total: this.questions.length,
      texte: tgd(this.prefix + '.q' + q.id, q.text),
      forme: 'joueurs',
      options: this.players.map(function (p) { return { id: p.letter, signe: p.letter, texte: p.name }; })
        .concat([{ id: '-', signe: '🤷', texte: tg('question.nobody', 'Personne') }]),
      choisi: this.votes[rang],
      signes: ['🏆', '✨', '🎉'],
      aide: rang === 0 ? tg('question.voteInstruction', 'Votez ensemble ! Qui correspond le mieux ?') : '',
      surReponse: function (id) {
        self.votes[rang] = id;
        questionSuivante(self, rang, self.questions.length,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  MostQuiz.prototype.compte = function(lettre) { return this.votes.filter(function (v) { return v === lettre; }).length; };
  MostQuiz.prototype.classement = function() {
    var self = this;
    return this.players.slice().sort(function (a, b) { return self.compte(b.letter) - self.compte(a.letter); });
  };
  MostQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.votes.length = n; };
  MostQuiz.prototype.apercu = function() {
    var c = this.classement(), n = this.compte(c[0].letter);
    return { titre: n > this.compte(c[1].letter)
      ? tg('fy.tete', '{{nom}} est en tête avec {{n}} votes').replace('{{nom}}', c[0].name).replace('{{n}}', n)
      : tg('kq.egalite', 'Égalité, {{n}} partout !').replace('{{n}}', n) };
  };

  MostQuiz.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');

    wrap.appendChild(el('h2', 'text-2xl font-bold mb-6', tg('result.quizResults', 'Résultats du quiz')));

    // Sort players by designation count
    var sorted = this.classement();

    // Ranking
    var ranking = el('div', 'space-y-3 max-w-md mx-auto mb-6');
    sorted.forEach(function(p, idx) {
      var count = self.compte(p.letter);
      var podiumClass = idx === 0 ? 'quiz-podium-gold' : idx === 1 ? 'quiz-podium-silver' : idx === 2 ? 'quiz-podium-bronze' : '';
      var card = el('div', 'glass-card rounded-xl p-4 flex items-center gap-3 quiz-reveal-enter ' + podiumClass);
      card.style.animationDelay = (idx * 100) + 'ms';
      var medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : (idx + 1) + '.';
      var barPct = Math.round((count / (self.compte(sorted[0].letter) || 1)) * 100);
      card.innerHTML = '<span class="text-2xl">' + medal + '</span>' +
        '<span class="quiz-player-letter-sm">' + esc(p.letter) + '</span>' +
        '<div class="flex-1"><span class="font-medium block">' + esc(p.name) + '</span>' +
        '<div class="quiz-podium-bar mt-1"><div class="quiz-podium-bar-fill" style="width:' + barPct + '%"></div></div></div>' +
        '<span class="text-muted-foreground font-semibold">' + count + espMots() + tg('result.times', 'fois') + '</span>';
      ranking.appendChild(card);
    });
    wrap.appendChild(ranking);

    // Winner message
    var topCount = self.compte(sorted[0].letter);
    var secondCount = sorted.length > 1 ? self.compte(sorted[1].letter) : 0;
    var msg = '';
    if (topCount === 0) msg = tg('result.nobodyDominated', 'Personne n\'a vraiment dominé ce quiz !');
    else if (topCount - secondCount >= 5) msg = esc(sorted[0].name) + espMots() + tg('result.clearlyTheStar', 'est clairement la star !');
    else if (topCount > secondCount) msg = esc(sorted[0].name) + espMots() + tg('result.standsOut', 'se démarque du groupe !');
    else msg = tg('result.nobodyDominated', 'Égalité ! Vous êtes tous uniques !');
    wrap.appendChild(el('p', 'text-lg font-medium mb-4', msg));

    // Ce quiz n'offrait que « Autres questions » et « Changer de joueurs » :
    // en retirant le premier, il ne serait plus resté aucune façon de rejouer
    // avec la même équipe. La reprise depuis le début rejoue donc ici aussi,
    // en repartant des mêmes joueurs et en remettant les compteurs à zéro.
    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'fun' },
      restart: function() {
        self.questions = self.serie; self.votes = [];
        self.currentQ = 0;
        nouvellePartie(self);
        self.phase = 'question';
        self.render();
        smoothScroll(self.container, 'start');
      },
      changePlayers: function() { self.phase = 'setup'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // BAREME PONDERE DU TEST COUPLE SAIN
  // Chaque question porte un poids d'importance et une dimension.
  //   w: 3 = fondamental (confiance, securite, avenir, bien-etre ressenti)
  //      2 = structurant (communication, conflits, intimite, autonomie)
  //      1 = confort (repartition des taches, belle-famille, telephone)
  // s: true = question de securite. Une reponse au pire niveau empeche
  //           le verdict le plus haut, quel que soit le total.
  // La contribution d'une reponse vaut poids x valeur de la reponse,
  // ce qui evite qu'un desaccord sur les taches pese autant qu'une
  // absence totale de projets communs.
  // ═══════════════════════════════════════════════════════════
  var REPONSE_VALEURS = { a: 1, b: 0.75, c: 0.4, d: 0 };
  // Pool international : les reponses vont de la moins saine a la plus
  // saine, on lit donc la valeur de la lettre symetrique.
  var REPONSE_MIROIR = { a: 'd', b: 'c', c: 'b', d: 'a' };

  var HEALTHY_BAREME = {
    // Pool francais (prefixe 'couple', 30 questions, a = plus sain)
    couple: {
      1:  { d: 'communication', w: 2 },
      2:  { d: 'confiance',     w: 3 },
      3:  { d: 'complicite',    w: 2 },
      4:  { d: 'conflits',      w: 2 },
      5:  { d: 'soutien',       w: 2 },
      6:  { d: 'intimite',      w: 2 },
      7:  { d: 'complicite',    w: 1 },
      8:  { d: 'avenir',        w: 3 },
      9:  { d: 'autonomie',     w: 2 },
      10: { d: 'communication', w: 2 },
      11: { d: 'equite',        w: 1 },
      12: { d: 'bienetre',      w: 1 },
      13: { d: 'bienetre',      w: 3 },
      14: { d: 'conflits',      w: 2 },
      15: { d: 'communication', w: 2 },
      16: { d: 'avenir',        w: 3 },
      17: { d: 'bienetre',      w: 3 },
      18: { d: 'complicite',    w: 1 },
      19: { d: 'avenir',        w: 3 },
      20: { d: 'bienetre',      w: 2 },
      21: { d: 'equite',        w: 1 },
      22: { d: 'conflits',      w: 2 },
      23: { d: 'complicite',    w: 1 },
      24: { d: 'equite',        w: 1 },
      25: { d: 'equite',        w: 1 },
      26: { d: 'intimite',      w: 2 },
      27: { d: 'autonomie',     w: 1 },
      28: { d: 'complicite',    w: 1 },
      29: { d: 'soutien',       w: 3 },
      30: { d: 'conflits',      w: 2 }
    },
    // Pool international (prefixe 'healthy', 78 questions, d = plus sain)
    healthy: {
      1:  { d: 'communication', w: 2 },
      2:  { d: 'conflits',      w: 2 },
      3:  { d: 'communication', w: 2 },
      4:  { d: 'communication', w: 2 },
      5:  { d: 'conflits',      w: 2 },
      6:  { d: 'avenir',        w: 3 },
      7:  { d: 'complicite',    w: 1 },
      8:  { d: 'respect',       w: 3 },
      9:  { d: 'confiance',     w: 3 },
      10: { d: 'respect',       w: 3 },
      11: { d: 'securite',      w: 3, s: true },
      12: { d: 'respect',       w: 3 },
      13: { d: 'respect',       w: 3 },
      14: { d: 'confiance',     w: 3 },
      15: { d: 'confiance',     w: 2 },
      16: { d: 'communication', w: 2 },
      17: { d: 'autonomie',     w: 2 },
      18: { d: 'autonomie',     w: 2 },
      19: { d: 'autonomie',     w: 1 },
      20: { d: 'autonomie',     w: 3 },
      21: { d: 'autonomie',     w: 2 },
      22: { d: 'autonomie',     w: 3 },
      23: { d: 'autonomie',     w: 1 },
      24: { d: 'bienetre',      w: 3 },
      25: { d: 'intimite',      w: 2 },
      26: { d: 'intimite',      w: 2 },
      27: { d: 'intimite',      w: 2 },
      28: { d: 'intimite',      w: 2 },
      29: { d: 'intimite',      w: 2 },
      30: { d: 'complicite',    w: 1 },
      31: { d: 'soutien',       w: 3 },
      32: { d: 'complicite',    w: 1 },
      33: { d: 'conflits',      w: 2 },
      34: { d: 'conflits',      w: 2 },
      35: { d: 'securite',      w: 3, s: true },
      36: { d: 'conflits',      w: 2 },
      37: { d: 'equite',        w: 2 },
      38: { d: 'conflits',      w: 1 },
      39: { d: 'conflits',      w: 2 },
      40: { d: 'conflits',      w: 2 },
      41: { d: 'avenir',        w: 3 },
      42: { d: 'avenir',        w: 3 },
      43: { d: 'soutien',       w: 2 },
      44: { d: 'avenir',        w: 3 },
      45: { d: 'avenir',        w: 2 },
      46: { d: 'avenir',        w: 3 },
      47: { d: 'avenir',        w: 2 },
      48: { d: 'avenir',        w: 2 },
      49: { d: 'bienetre',      w: 3 },
      50: { d: 'bienetre',      w: 3 },
      51: { d: 'bienetre',      w: 3 },
      52: { d: 'bienetre',      w: 2 },
      53: { d: 'securite',      w: 3, s: true },
      54: { d: 'bienetre',      w: 3 },
      55: { d: 'securite',      w: 3, s: true },
      56: { d: 'bienetre',      w: 3 },
      57: { d: 'equite',        w: 1 },
      58: { d: 'equite',        w: 2 },
      59: { d: 'equite',        w: 1 },
      60: { d: 'equite',        w: 1 },
      61: { d: 'equite',        w: 1 },
      62: { d: 'equite',        w: 2 },
      63: { d: 'equite',        w: 2 },
      64: { d: 'equite',        w: 2 },
      65: { d: 'evolution',     w: 2 },
      66: { d: 'bienetre',      w: 2 },
      67: { d: 'evolution',     w: 2 },
      68: { d: 'evolution',     w: 1 },
      69: { d: 'evolution',     w: 1 },
      70: { d: 'evolution',     w: 1 },
      71: { d: 'evolution',     w: 1 },
      72: { d: 'evolution',     w: 1 },
      73: { d: 'securite',      w: 3, s: true },
      74: { d: 'securite',      w: 3, s: true },
      75: { d: 'confiance',     w: 2 },
      76: { d: 'complicite',    w: 1 },
      77: { d: 'soutien',       w: 2 },
      78: { d: 'bienetre',      w: 3 }
    }
  };

  // Paliers exprimes en pourcentage, contigus et couvrant 0 a 100.
  var HEALTHY_PALIERS = [
    { max: 34 },   // r1 fondations a reconstruire
    { max: 54 },   // r2 merite plus d'attention
    { max: 74 },   // r3 solide avec points d'amelioration
    { max: 100 }   // r4 epanouissante
  ];
  // Une question de securite au pire niveau plafonne le verdict a r3.
  var HEALTHY_PALIER_MAX_ALERTE = 2;

  // Tirage stratifie : couvre toutes les dimensions au lieu de piocher au
  // hasard, pour que deux parties du meme couple mesurent la meme chose.
  function tirageStratifieSain(questions, prefixe, combien) {
    return tirageStratifie(questions, HEALTHY_BAREME[prefixe] || {}, combien);
  }

  // Meme principe pour le test de couple : les 20 questions posees couvrent
  // toutes les dimensions du bareme, pour que deux parties du meme couple
  // mesurent la meme chose.
  function tirageStratifieTester(questions, combien) {
    return tirageStratifie(questions, TESTER_BAREME.testerC || {}, combien);
  }

  function tirageStratifie(questions, table, combien) {
    if (questions.length <= combien) return shuffleArray(questions);

    var securite = [], parDimension = {}, ordre = [];
    for (var i = 0; i < questions.length; i++) {
      var fiche = table[questions[i].id];
      if (fiche && fiche.s) { securite.push(questions[i]); continue; }
      var dim = (fiche && fiche.d) || 'autre';
      if (!parDimension[dim]) { parDimension[dim] = []; ordre.push(dim); }
      parDimension[dim].push(questions[i]);
    }

    var retenues = [];
    // Les questions de securite sont toujours representees, sans dominer.
    if (securite.length) {
      retenues = retenues.concat(shuffleArray(securite).slice(0, Math.min(3, securite.length)));
    }

    var budget = combien - retenues.length;
    if (budget <= 0) return shuffleArray(retenues).slice(0, combien);

    // Un creneau garanti par dimension, puis repartition au prorata du pool.
    var quotas = {}, restant = budget, dispo = 0, d;
    for (var a = 0; a < ordre.length; a++) {
      d = ordre[a];
      quotas[d] = 0;
      dispo += parDimension[d].length;
    }
    for (var b = 0; b < ordre.length && restant > 0; b++) {
      quotas[ordre[b]] = 1; restant--;
    }
    // Le reliquat va aux dimensions les mieux fournies, pour que le tirage
    // reflete le poids reel de chaque theme dans le questionnaire.
    var reste = ordre.slice().sort(function(x, y) {
      return parDimension[y].length - parDimension[x].length;
    });
    while (restant > 0) {
      var avance = false;
      for (var c = 0; c < reste.length && restant > 0; c++) {
        d = reste[c];
        if (quotas[d] < parDimension[d].length) { quotas[d]++; restant--; avance = true; }
      }
      if (!avance) break;
    }

    for (var e = 0; e < ordre.length; e++) {
      d = ordre[e];
      retenues = retenues.concat(shuffleArray(parDimension[d]).slice(0, quotas[d]));
    }
    return shuffleArray(retenues).slice(0, combien);
  }

  // ═══════════════════════════════════════════════════════════
  // HEALTHY QUIZ - couple-sain
  // Deux modes : SOLO (le couple repond ensemble, score unique) et
  // DUO (chacun repond aux memes questions a tour de role, scores
  // individuels + moyenne).
  // Score pondere : chaque reponse vaut poids de la question x valeur
  // de la reponse, rapporte au total des poids reellement poses.
  // ═══════════════════════════════════════════════════════════
  function HealthyQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.results = config.results;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    // Les questions 'couple' (FR) sont ecrites a = le plus sain. Les questions
    // natives 'healthy' (non-FR) sont ecrites dans l'autre sens : leurs valeurs
    // de reponse doivent donc etre inversees.
    this.reverseScore = config.reverseScore || false;
    this.bareme = HEALTHY_BAREME[this.prefix] || {};
    this.mode = null;           // 'solo' ou 'duo'
    this.phase = 'mode';
    this.players = [null, null];
    this.currentQ = 0;
    this.currentPlayer = 0;
    this.reponses = [[], []];   // en solo, seul l'indice 0 sert
    var soi = this;
    // Les questions de sécurité (la peur, le mépris) sont dans la première
    // moitié : le premier résultat en tient compte.
    this.questions = lourdesDAbord(this.questions, function (q) { return soi.poidsDe(q); },
      this.questions.filter(function (q) { return soi.estSecurite(q); }).map(function (q) { return q.id; }));
    this.serie = this.questions;
    // Le mode a distance : le reservoir sert a rejouer le tirage du createur.
    this.quizType = config.quizType || '';
    this.modeId = config.modeId || null;
    this.distance = !!config.distance;
    this.pool = config.pool || null;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  // Valeur d'une reponse, dans le bon sens selon le pool de questions.
  // On permute les lettres et non la valeur : faire 1 - v renverserait bien
  // l'ordre mais deformerait la courbe, et noterait les langues non
  // francaises plus severement que le francais a reponses equivalentes.
  HealthyQuiz.prototype.valeurReponse = function(lettre) {
    var cle = this.reverseScore ? (REPONSE_MIROIR[lettre] || lettre) : lettre;
    var v = REPONSE_VALEURS[cle];
    return (typeof v === 'number') ? v : 0;
  };

  HealthyQuiz.prototype.poidsDe = function(question) {
    var fiche = this.bareme[question.id];
    return (fiche && fiche.w) || 1;
  };

  HealthyQuiz.prototype.estSecurite = function(question) {
    var fiche = this.bareme[question.id];
    return !!(fiche && fiche.s);
  };

  // Pourcentage pondere d'un jeu de reponses, plus le drapeau d'alerte.
  HealthyQuiz.prototype.calculer = function(reponses) {
    var poidsTotal = 0, obtenu = 0, alerte = false;
    for (var i = 0; i < reponses.length; i++) {
      var r = reponses[i];
      if (!r) continue;               // « je ne sais pas »
      poidsTotal += r.poids;
      obtenu += r.poids * r.valeur;
      if (r.securite && r.valeur === 0) alerte = true;
    }
    return {
      pct: poidsTotal > 0 ? Math.round((obtenu / poidsTotal) * 100) : 0,
      alerte: alerte
    };
  };

  // Palier correspondant a un pourcentage, plafonne si alerte securite.
  HealthyQuiz.prototype.palierPour = function(pct, alerte) {
    if (!this.results || !this.results.length) return null;
    var idx = HEALTHY_PALIERS.length - 1;
    for (var i = 0; i < HEALTHY_PALIERS.length; i++) {
      if (pct <= HEALTHY_PALIERS[i].max) { idx = i; break; }
    }
    if (alerte && idx > HEALTHY_PALIER_MAX_ALERTE) idx = HEALTHY_PALIER_MAX_ALERTE;
    if (idx >= this.results.length) idx = this.results.length - 1;
    return this.results[idx];
  };

  HealthyQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'mode') this.renderMode();
    else if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  // ── Choix du mode ─────────────────────────────────────────
  HealthyQuiz.prototype.renderMode = function() {
    var self = this;
    this.container.appendChild(ecranModes({
      titre: tg('sainMode.titre', 'Comment voulez-vous passer le test ?'),
      modes: [{ id: 'solo', nb: this.questions.length }, { id: 'duo', nb: this.questions.length }],
      onChoix: function(id) {
        self.mode = id;
        self.currentQ = 0; self.currentPlayer = 0; self.reponses = [[], []];
        self.questions = self.serie; nouvellePartie(self);
        if (id === 'solo') { self.players = [null, null]; self.phase = 'playing'; }
        else self.phase = 'setup';
        self.render();
      }
    }));
  };

  // ── Prénoms et genres (mode DUO uniquement) ───────────────
  HealthyQuiz.prototype.renderSetup = function() {
    var self = this;
    var form = cartesDeuxJoueurs('healthy-player-', { genre: true, depart: 0 });
    var ecran = ecranDepart({
      titre: tg('playerSetup.readyForTest', 'Prêts pour le test ?'),
      meta: pastilleMeta(this.questions.length, null, dureeEstimee(this.questions.length, SECONDES_A_DEUX), this),
      corps: [form],
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.players = form.lireJoueurs();
        self.currentQ = 0; self.currentPlayer = 0; self.reponses = [[], []];
        self.questions = self.serie; nouvellePartie(self);
        self.phase = 'playing'; self.render();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: form, bouton: ecran.bouton, meta: ecran.meta, needsGender: true }));
    var retour = el('button', 'quiz-modes-retour', '← ' + tg('sainMode.retour', 'Changer de mode'));
    retour.type = 'button';
    retour.addEventListener('click', function() { self.phase = 'mode'; self.render(); });
    ecran.ajoute(retour);
    this.container.appendChild(ecran.wrap);
  };

  HealthyQuiz.prototype.renderQuestion = function() {
    var self = this;
    var solo = this.mode === 'solo';
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    function fiche(id) {
      return id === NSP ? null : { poids: self.poidsDe(q), valeur: self.valeurReponse(id), securite: self.estSecurite(q), id: id };
    }
    function choix(j) { var r = self.reponses[j][rang]; return r === undefined ? undefined : r === null ? NSP : r.id; }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: tgd(this.prefix + '.q' + q.id, q.text),
      options: q.options.map(function (opt) { return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) }; }),
      duo: solo ? null : this.players,
      choisi: solo ? choix(0) : [choix(0), choix(1)],
      passer: true,
      surReponse: function (a, b) {
        self.reponses[0][rang] = fiche(a);
        if (!solo) self.reponses[1][rang] = fiche(b);
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  HealthyQuiz.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.reponses.forEach(function (r) { r.length = Math.min(r.length, n); });
  };
  HealthyQuiz.prototype.apercu = function() {
    var a = this.calculer(this.reponses[0]), b = this.mode === 'solo' ? a : this.calculer(this.reponses[1]);
    var pct = Math.round((a.pct + b.pct) / 2);
    var r = this.palierPour(pct, a.alerte || b.alerte);
    return { pct: pct, titre: r ? r.title : '', calme: a.alerte || b.alerte || pct < 50, persos: persosDe(this.players) };
  };

  // A distance : le mode DUO, chacun sur son telephone. Les reponses arrivent
  // en lettres, on les convertit au bareme comme le fait l'ecran de question.
  HealthyQuiz.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    this.mode = 'duo';
    this.players = joueursDuSalon(moi, moiInfo, partenaireInfo).map(function (p, i) {
      return { name: p.name, gender: p.gender || (i === 0 ? 'homme' : 'femme') };
    });
    this.currentPlayer = moi;
    this.phase = 'playing';
    new TourParTour({
      moteur: this, salon: salon, moi: moi,
      noms: [this.players[0].name, this.players[1].name],
      couleurs: [getPlayerColor(this.players[0], this.players[1], 0), getPlayerColor(this.players[1], this.players[0], 1)],
      total: this.questions.length,
      question: function (idx) {
        var q = self.questions[idx];
        return {
          texte: tgd(self.prefix + '.q' + q.id, q.text),
          options: q.options.map(function (opt) {
            return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) };
          })
        };
      },
      surFin: function (a, b) {
        self.reponses = [a, b].map(function (serie) {
          return serie.map(function (id, i) {
            var q = self.questions[i];
            return { poids: self.poidsDe(q), valeur: self.valeurReponse(id), securite: self.estSecurite(q) };
          });
        });
        self.phase = 'results';
        self.render();
      }
    });
  };

  HealthyQuiz.prototype.renderResults = function() {
    var self = this;
    var solo = this.mode === 'solo';
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');

    var bilan1 = this.calculer(this.reponses[0]);
    var bilan2 = solo ? null : this.calculer(this.reponses[1]);
    var pct = solo ? bilan1.pct : Math.round((bilan1.pct + bilan2.pct) / 2);
    var alerte = solo ? bilan1.alerte : (bilan1.alerte || bilan2.alerte);

    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2',
      solo ? tg('result.coupleScore', 'Score de votre couple')
           : tg('result.coupleAverage', 'Moyenne de votre couple')));
    var mainRingDiv = el('div', '');
    mainRingDiv.innerHTML = renderScoreRing(pct, null, undefined, persosDe(this.players));
    wrap.appendChild(mainRingDiv);

    if (!solo) {
      var scoresGrid = el('div', 'grid grid-cols-2 gap-4 mb-6');
      for (var i = 0; i < 2; i++) {
        var bilan = i === 0 ? bilan1 : bilan2;
        var color = getPlayerColor(this.players[i], this.players[i === 0 ? 1 : 0], i);
        var card = el('div', 'glass-card rounded-xl p-4 text-center');
        card.innerHTML = '<p class="font-semibold mb-2" style="color:' + color.bg + '">' + esc(this.players[i].name) + '</p>' +
          renderScoreRing(bilan.pct, 'sm');
        scoresGrid.appendChild(card);
      }
      wrap.appendChild(scoresGrid);

      // Ecart significatif entre les deux perceptions
      if (Math.abs(bilan1.pct - bilan2.pct) > 15) {
        var gapAlert = el('div', 'glass-card rounded-xl p-4 mb-4 border-l-4 border-orange-400');
        gapAlert.innerHTML = '<p class="text-sm">' + esc(tg('healthy.gapWarning', '⚠️ L\'écart entre vos scores est significatif. Prenez le temps de discuter de vos perceptions respectives.')) + '</p>';
        wrap.appendChild(gapAlert);
      }
    }

    var result = this.palierPour(pct, alerte);
    if (result) {
      wrap.appendChild(el('h3', 'text-xl font-bold mb-3', esc(result.title)));
      wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed max-w-lg mx-auto mb-4', result.description));
      if (result.advice) {
        var adviceEl = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto');
        adviceEl.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(result.advice);
        wrap.appendChild(adviceEl);
      }
    }

    if (alerte) {
      var noteSecu = el('div', 'glass-card rounded-xl p-4 mt-4 border-l-4 border-rose-400 text-left max-w-lg mx-auto');
      noteSecu.innerHTML = '<p class="text-sm">' + esc(tg('healthy.securiteNote', 'Une de vos réponses porte sur la peur, la manipulation ou l\'humiliation. Ce point compte davantage que le reste du score : il mérite d\'être regardé de près, seul·e ou accompagné·e.')) + '</p>';
      wrap.appendChild(noteSecu);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct, verdict: result ? result.title : '' },
      restart: function() {
        self.phase = 'mode'; self.mode = null;
        self.currentQ = 0; self.currentPlayer = 0;
        self.reponses = [[], []];
        self.render();
      }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // PARENTALITE QUIZ - 2 players, same questions, fixed point values per answer
  // Each answer has explicit points (0-3), both players answer all 20 questions
  // Individual scores + combined score, max 60 per player / 120 total
  // ═══════════════════════════════════════════════════════════
  function ParentaliteQuiz(config) {
    this.container = config.container;
    // La parentalité range ses questions à la main (ordre, quiz-loader.js) ;
    // emménager met d'abord celles qui valent le plus de points.
    this.questions = config.limite ? config.questions : lourdesDAbord(config.questions, poidsParPoints);
    this.results = config.results || [];
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.phase = 'setup';
    this.players = [null, null];
    this.currentQ = 0;
    this.currentPlayer = 0;
    this.scores = [[], []];
    // Nombre de questions posees avant de proposer le resultat une premiere
    // fois. Sans limite c'est tout le lot et le test se comporte comme avant.
    this.limiteInitiale = Math.min(config.limite || this.questions.length, this.questions.length);
    this.limite = this.limiteInitiale;
    this.quizType = config.quizType || '';
    this.modeId = config.modeId || null;
    this.distance = !!config.distance;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  // Total de points atteignable par personne sur les questions effectivement
  // posees. Le calculer sur tout le lot diviserait le score de la version
  // courte par deux et la ferait tomber systematiquement dans le verdict bas.
  ParentaliteQuiz.prototype.maxParPersonne = function(j) {
    var max = 0;
    for (var i = 0; i < Math.min(this.limite, this.questions.length); i++) {
      if (j !== undefined && typeof this.scores[j][i] !== 'number') continue;
      max += poidsParPoints(this.questions[i]);
    }
    return max || 60;
  };
  // La part de chacun, en pourcentage de ce qu'il a répondu, et celle du couple.
  ParentaliteQuiz.prototype.notes = function() {
    var self = this;
    var s = [0, 1].map(function (j) {
      var pts = self.scores[j].reduce(function (t, v) { return t + (typeof v === 'number' ? v : 0); }, 0);
      var max = self.maxParPersonne(j);
      return { pts: pts, max: max, pct: Math.round(pts / max * 100) };
    });
    var pct = Math.round((s[0].pts + s[1].pts) / (s[0].max + s[1].max) * 100);
    var result = this.results.filter(function (r) {
      return pct >= (r.minPct !== undefined ? r.minPct : 0) && pct <= (r.maxPct !== undefined ? r.maxPct : 100);
    })[0] || null;
    return { chacun: s, pct: pct, result: result };
  };
  ParentaliteQuiz.prototype.apercu = function() {
    var n = this.notes();
    return { pct: n.pct, titre: n.result ? n.result.title : '', persos: persosDe(this.players) };
  };
  ParentaliteQuiz.prototype.arrete = function(n) { this.limite = n; };

  ParentaliteQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  ParentaliteQuiz.prototype.renderSetup = function() {
    var self = this;
    var form = cartesDeuxJoueurs('parentalite-player-', { depart: 0 });
    var ecran = ecranDepart({
      titre: tg('playerSetup.readyForTest', 'Prêts pour le test ?'),
      meta: pastilleMeta(this.questions.length, null, dureeEstimee(this.questions.length, SECONDES_A_DEUX), this),
      corps: [form],
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.players = form.lireJoueurs();
        self.currentQ = 0; self.currentPlayer = 0; self.scores = [[], []]; self.choix = [[], []];
        self.limite = self.questions.length;
        nouvellePartie(self);
        self.phase = 'playing'; self.render();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: form, bouton: ecran.bouton, meta: ecran.meta }));
    this.container.appendChild(ecran.wrap);
  };

  // A distance on joue la longueur du format choisi par le createur (la
  // version courte s'arrete a ses douze questions, sans proposer la suite) :
  // le rejoignant recoit exactement les questions a jouer.
  ParentaliteQuiz.prototype.idsDepart = function () {
    return this.questions.slice(0, this.limite).map(function (q) { return q.id; });
  };
  ParentaliteQuiz.prototype.appliquerTirage = function (ids) {
    if (!remettreDansLOrdre(this, ids)) return false;
    this.limite = this.questions.length;
    return true;
  };
  ParentaliteQuiz.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    this.players = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.currentPlayer = moi;
    this.phase = 'playing';
    var total = Math.min(this.limite, this.questions.length);
    new TourParTour({
      moteur: this, salon: salon, moi: moi,
      noms: [this.players[0].name, this.players[1].name],
      couleurs: [{ bg: '#ec4899', text: '#fff' }, { bg: '#3b82f6', text: '#fff' }],
      total: total,
      question: function (idx) {
        var q = self.questions[idx];
        return {
          texte: tgd(self.prefix + '.q' + q.id, q.text),
          options: q.options.map(function (opt) {
            return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) };
          })
        };
      },
      surFin: function (a, b) {
        self.limite = total;
        self.scores = [a, b].map(function (serie) {
          return serie.map(function (id, i) { return pointsOption(self.questions[i], id); });
        });
        self.phase = 'results';
        self.render();
      }
    });
  };

  ParentaliteQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.limite;
    this.choix = this.choix || [[], []];
    function points(id) { return id === NSP ? null : pointsOption(q, id); }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: tgd(this.prefix + '.q' + q.id, q.text),
      options: q.options.map(function (opt) { return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) }; }),
      duo: this.players,
      choisi: [this.choix[0][rang], this.choix[1][rang]],
      passer: true,
      surReponse: function (a, b) {
        self.choix[0][rang] = a; self.choix[1][rang] = b;
        self.scores[0][rang] = points(a); self.scores[1][rang] = points(b);
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };

  // Palier : la version courte est finie, on continue ou on s'arrete ici.
  // Le couple qui vient de repondre a douze questions chacun a montre qu'il
  // accrochait ; c'est la que la proposition d'aller plus loin porte, pas au
  // depart ou vingt-quatre questions font reculer. Le resultat reste le bouton
  // principal : ils sont venus pour lui.
  ParentaliteQuiz.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');

    var notes = this.notes();
    var s1 = notes.chacun[0].pts, s2 = notes.chacun[1].pts;
    var totalScore = s1 + s2, maxTotal = notes.chacun[0].max + notes.chacun[1].max;
    var pct = notes.pct;

    // Combined score header
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', tg('parentalite.combinedScore', 'Score global du couple')));
    var mainRingP = el('div', '');
    mainRingP.innerHTML = renderScoreRing(pct, null, undefined, persosDe(this.players));
    wrap.appendChild(mainRingP);
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-6 quiz-reveal-enter', totalScore + '/' + maxTotal));

    // Individual scores
    var scoresGrid = el('div', 'grid grid-cols-2 gap-4 mb-6');
    var colors = [{ bg: '#ec4899' }, { bg: '#3b82f6' }];
    for (var i = 0; i < 2; i++) {
      var score = i === 0 ? s1 : s2;
      var card = el('div', 'glass-card rounded-xl p-4 text-center');
      var iPctP = notes.chacun[i].pct;
      card.innerHTML = '<p class="font-semibold mb-2" style="color:' + colors[i].bg + '">' + esc(this.players[i].name) + '</p>' +
        renderScoreRing(iPctP, 'sm') +
        '<p class="text-xs text-muted-foreground">' + score + '/' + notes.chacun[i].max + '</p>';
      scoresGrid.appendChild(card);
    }
    wrap.appendChild(scoresGrid);

    // Alert if big gap between scores. Le seuil suit le format joue : quinze
    // points d'ecart sur trente-six n'ont pas le meme sens que sur soixante-douze.
    if (Math.abs(notes.chacun[0].pct - notes.chacun[1].pct) > 21) {
      var gapAlert = el('div', 'glass-card rounded-xl p-4 mb-6 border-l-4 border-orange-400');
      gapAlert.innerHTML = '<p class="text-sm">' + esc(tg('parentalite.gapWarning', 'Il y a un écart significatif entre vos deux scores. C\'est souvent dans ces écarts que se trouvent les discussions les plus importantes à avoir.')) + '</p>';
      wrap.appendChild(gapAlert);
    }

    // Le verdict se lit en pourcentage du maximum atteignable : le meme couple
    // tombe sur le meme palier qu'il ait joue douze questions ou vingt-quatre.
    var result = notes.result;
    if (this.limite < this.questions.length) wrap.appendChild(noteCourte(this.limite));
    if (result) {
      var resultCard = el('div', 'glass-card rounded-xl p-6 mb-6 text-left max-w-lg mx-auto');
      resultCard.innerHTML = '<h3 class="text-xl font-bold mb-3 text-center">' + esc(result.title) + '</h3>' +
        '<p class="text-muted-foreground leading-relaxed mb-4">' + escRiche(result.description) + '</p>';
      if (result.advice) {
        resultCard.innerHTML += '<div class="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-3"><strong class="block mb-2">' +
          esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong><span class="text-sm text-muted-foreground">' + escRiche(result.advice) + '</span></div>';
      }
      wrap.appendChild(resultCard);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct, verdict: result ? result.title : '' },
      restart: function() { self.phase = 'setup'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // TRUE/FALSE QUIZ - vrai-faux (solo, correct answer reveal)
  // Single player: statement → Vrai/Faux → reveal correct + explanation
  // ═══════════════════════════════════════════════════════════
  function TruefalseQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.serie = config.questions;
    this.etapeA = 10;
    this.results = config.results;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.phase = 'intro';
    this.currentQ = 0;
    this.score = 0;
    this.answers = [];
    this.render();
  }

  TruefalseQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  TruefalseQuiz.prototype.renderIntro = function() {
    var self = this;
    this.container.appendChild(ecranDepart({
      titre: tg('truefalse.ready', 'Prêt pour le vrai ou faux ?'),
      meta: pastilleMeta(this.serie.length, tg('truefalse.statements', 'affirmations'), null, this),
      bouton: tg('playerSetup.startQuiz', 'Commencer le quiz'),
      onStart: function() {
        self.questions = self.serie;
        self.phase = 'playing';
        self.currentQ = 0; self.score = 0; self.answers = [];
        nouvellePartie(self);
        self.render();
      }
    }).wrap);
  };

  // La réponse s'affiche sur la carte même : le bon bouton passe au vert,
  // l'explication se déplie dessous, et la série de bonnes réponses s'allonge.
  TruefalseQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    var deja = this.answers[rang];
    var wrap = ecranQuestion(this, {
      rang: rang, total: total, texte: tgd(this.prefix + '.q' + q.id, q.text), options: [],
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
    var paire = el('div', 'qz-vf');
    var boutons = {};
    ['true', 'false'].forEach(function (v) {
      var b = el('button', 'quiz-tf-btn quiz-tf-btn--' + v);
      b.type = 'button';
      b.innerHTML = '<span class="quiz-tf-icon">' + iconeVraiFaux(v === 'true') + '</span><span class="quiz-tf-label">' +
        esc(v === 'true' ? tg('truefalse.true', 'Vrai') : tg('truefalse.false', 'Faux')) + '</span>';
      b.addEventListener('click', function () { if (!self.answers[rang]) repond(v, true); });
      boutons[v] = b;
      paire.appendChild(b);
    });
    var liste = wrap.querySelector('.qz-reponses');
    liste.parentNode.replaceChild(paire, liste);
    var suite = el('div', 'qz-vf-suite');
    paire.parentNode.insertBefore(suite, paire.nextSibling);

    function repond(v, neuf) {
      var juste = tgd(self.prefix + '.q' + q.id + 'answer', q.answer || 'true').trim().toLowerCase();
      var ok = v === juste;
      if (neuf) self.answers[rang] = { qId: q.id, userAnswer: v, correctAnswer: juste, correct: ok };
      self.score = self.answers.filter(function (x) { return x && x.correct; }).length;
      ['true', 'false'].forEach(function (x) {
        boutons[x].classList.add(x === juste ? 'quiz-tf-btn--bonne' : x === v ? 'quiz-tf-btn--mauvaise' : 'quiz-tf-btn--eteint');
      });
      if (neuf && ok) eclats(boutons[v], ['⭐', '✨', '💗'], 9);
      var serie = 0;
      for (var i = rang; i >= 0 && self.answers[i] && self.answers[i].correct; i--) serie++;
      suite.innerHTML = '';
      suite.appendChild(el('p', 'qz-vf-verdict ' + (ok ? 'est-juste' : 'est-faux'), esc(insecables(
        (ok ? tg('truefalse.correct', 'Bonne réponse !') : tg('truefalse.wrong', 'Mauvaise réponse')) +
        (serie >= 3 ? ' 🔥 ' + tg('qz.serie', '{{n}} de suite !').replace('{{n}}', serie) : '')))));
      var exp = tgd(self.prefix + '.q' + q.id + 'exp', '');
      if (exp) suite.appendChild(el('p', 'qz-vf-exp', esc(insecables(exp))));
      var b = el('button', 'qz-suivante qz-suivante--grande', esc(tg('qz.suivante', 'Suivante')) + ' <span aria-hidden="true">→</span>');
      b.type = 'button';
      b.addEventListener('click', function () {
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      });
      suite.appendChild(b);
      suite.classList.add('est-ouverte');
    }
    if (deja) repond(deja.userAnswer, false);
  };
  TruefalseQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.answers.length = n; };
  // Les paliers sont écrits pour la partie entière : on y ramène le score.
  TruefalseQuiz.prototype.verdict = function() {
    var n = this.answers.length || 1, ramene = Math.round(this.score / n * this.serie.length);
    for (var i = 0; i < this.results.length; i++) if (ramene >= this.results[i].min && ramene <= this.results[i].max) return this.results[i];
    return this.results[this.results.length - 1] || null;
  };
  TruefalseQuiz.prototype.apercu = function(n) {
    var v = this.verdict();
    return { pct: Math.round(this.score / n * 100), titre: v ? v.title : '', persos: ['rose', 'violet'] };
  };

  TruefalseQuiz.prototype.renderResults = function() {
    var self = this;
    var total = this.questions.length;
    var pct = Math.round((this.score / total) * 100);
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');

    // Score ring
    var scoreRingTf = el('div', '');
    scoreRingTf.innerHTML = renderScoreRing(pct);
    wrap.appendChild(scoreRingTf);
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-6 quiz-reveal-enter', this.score + '/' + total + espMots() + tg('truefalse.correctAnswers', 'bonnes réponses')));

    var result = this.verdict();
    if (result) {
      wrap.appendChild(el('h3', 'text-2xl font-bold mb-3', esc(result.title)));
      wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto', result.description));
      if (result.advice) {
        var advice = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto');
        advice.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(result.advice);
        wrap.appendChild(advice);
      }
    }

    // Review answers summary
    var summaryWrap = el('div', 'mt-8 max-w-lg mx-auto text-left');
    summaryWrap.appendChild(el('h4', 'text-lg font-bold mb-4 text-center', esc(tg('truefalse.summary', 'Résumé de vos réponses'))));
    for (var j = 0; j < this.answers.length; j++) {
      var a = this.answers[j];
      var qObj = this.questions[j];
      var qTextSum = tgd(this.prefix + '.q' + qObj.id, qObj.text);
      // Le rond rouge 〇 dit « juste » là où la langue corrige par 〇 et ×.
      var icon = a.correct ? (tgSi('truefalse.iconeVrai') ? '⭕' : '✅') : '❌';
      var row = el('div', 'flex items-start gap-2 py-2 border-b border-border last:border-0');
      row.innerHTML = '<span class="shrink-0 mt-0.5">' + icon + '</span>' +
        '<span class="text-sm text-muted-foreground">' + esc(qTextSum) + '</span>';
      summaryWrap.appendChild(row);
    }
    wrap.appendChild(summaryWrap);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', score: this.score, total: total, pct: pct, verdict: result ? result.title : '' },
      restart: function() { self.phase = 'intro'; self.render(); }
    });

    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // PROFILE QUIZ - typologie (categorical, not a linear score)
  // Chaque option est rattachee a un axe ; l'axe dominant designe le
  // profil. Par defaut : les trois axes du test d'attachement
  // (secure/anxious/avoidant) et ses quatre styles, disorganized
  // couvrant le cas ou les deux axes insecures sont eleves.
  // Un quiz peut fournir ses propres axes (axes + axisLabels) et sa
  // propre regle de classement (classify), comme le test karmique.
  // ═══════════════════════════════════════════════════════════
  var PROFILE_AXES_DEFAUT = [
    { id: 'secure', color: '#22c55e' },
    { id: 'anxious', color: '#f59e0b' },
    { id: 'avoidant', color: '#6366f1' }
  ];

  function ProfileQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.labels = config.labels || {};
    this.categoryMap = config.categoryMap || { a: 'secure', b: 'secure', c: 'avoidant', d: 'anxious' };
    this.profiles = config.profiles || {};
    this.axes = config.axes || PROFILE_AXES_DEFAUT;
    this.axisLabels = config.axisLabels || { secure: 'Sécure', anxious: 'Anxieux', avoidant: 'Évitant' };
    this.classifier = typeof config.classify === 'function' ? config.classify : null;
    // Réponses comptées à part, sans barre : le moment à soi des langages de
    // l'amour. Choisies au moins « seuil » fois, elles ajoutent une carte au
    // résultat (voir renderResults).
    this.nuances = config.nuances || [];
    // Classement complet des axes, pour nommer le second sous le titre.
    this.classement = typeof config.classement === 'function' ? config.classement : null;
    this.rangLabels = config.rangLabels || null;
    this.dureeMeta = config.dureeMeta || null;
    this.introTitle = config.introTitle || tg('attachment.introTitle', 'Quel est votre style d\'attachement ?');
    this.resultLabel = config.resultLabel || tg('attachment.yourStyle', 'Votre style d\'attachement');
    this.phase = 'intro';
    this.currentQ = 0;
    this.answers = [];
    this.choix = [];
    this.etapeA = config.etapeA || 0;
    // Le nombre de questions de la partie : toutes, ou celles d'une étape
    // quand on s'arrête au premier résultat (arrete).
    this.limite = this.questions.length;
    this.tally = this.tallyVierge();
    this.render();
  }

  // Combien de questions ont ete posees. C'est le denominateur des
  // pourcentages : compter sur trente alors que quinze ont ete posees
  // diviserait chaque axe par deux.
  ProfileQuiz.prototype.nbPosees = function() {
    var n = 0;
    for (var i = 0; i < this.limite; i++) if (this.answers[i]) n++;
    return n || 1;
  };

  ProfileQuiz.prototype.tallyVierge = function() {
    var t = {};
    for (var i = 0; i < this.axes.length; i++) t[this.axes[i].id] = 0;
    for (var j = 0; j < this.nuances.length; j++) t[this.nuances[j].id] = 0;
    return t;
  };

  // Les réponses données, question par question : une typologie qui doit
  // départager deux axes à égalité y regarde ce qui a été choisi aux
  // questions qu'elle juge décisives.
  ProfileQuiz.prototype.contexte = function() {
    var reponses = [];
    for (var i = 0; i < this.limite; i++) {
      reponses.push({ q: this.questions[i].id, axe: this.answers[i] || null });
    }
    return { reponses: reponses };
  };

  // Quel axe marque cette réponse. La plupart des typologies rattachent une
  // lettre à un axe une fois pour toutes. Certaines font tourner ce sens d'une
  // question à l'autre, pour qu'on ne puisse pas répondre « toujours a » sans
  // lire : celles-là fournissent une fonction plutôt qu'une table figée.
  ProfileQuiz.prototype.axePour = function(optId, questionId) {
    return typeof this.categoryMap === 'function'
      ? this.categoryMap(optId, questionId)
      : this.categoryMap[optId];
  };

  ProfileQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  ProfileQuiz.prototype.renderIntro = function() {
    var self = this;
    var ecran = ecranDepart({
      icone: this.labels.icon || '🔗',
      titre: this.introTitle,
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.phase = 'playing'; self.currentQ = 0; self.answers = []; self.choix = [];
        self.limite = self.questions.length;
        nouvellePartie(self);
        self.tally = self.tallyVierge();
        self.render();
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  ProfileQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.limite;
    // L'ordre des réponses est mélangé : personne ne coche toujours la même
    // lettre, et l'axe se lit sur l'identifiant, jamais sur la place.
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: tgd(this.prefix + '.q' + q.id, q.text),
      options: reponsesMelangees(this, q).map(function (opt) { return { id: opt.id, texte: tgd(self.prefix + '.q' + q.id + opt.id, opt.text) }; }),
      choisi: this.choix[rang],
      passer: true,
      surReponse: function (id) {
        self.choix[rang] = id;
        self.answers[rang] = id === NSP ? null : self.axePour(id, q.id);
        self.recompte();
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  ProfileQuiz.prototype.recompte = function() {
    var t = this.tallyVierge();
    for (var i = 0; i < this.limite; i++) if (this.answers[i] && t[this.answers[i]] !== undefined) t[this.answers[i]]++;
    this.tally = t;
  };
  ProfileQuiz.prototype.arrete = function(n) { this.limite = n; this.recompte(); };
  ProfileQuiz.prototype.apercu = function() { return { titre: (this.profiles[this.classify()] || {}).title || '' }; };

  // Palier : la version courte est finie, on continue ou on s'arrete ici.
  // Celui qui vient de repondre a quinze questions a montre qu'il accrochait,
  // et c'est la que la proposition d'aller plus loin porte, pas au depart ou
  // trente questions font reculer. Le resultat reste le bouton principal :
  // la personne est venue pour lui, on ne le lui dispute pas.
  ProfileQuiz.prototype.classify = function() {
    var n = this.nbPosees();
    if (this.classifier) return this.classifier(this.tally, n, this.contexte());
    var s = this.tally.secure, anx = this.tally.anxious, av = this.tally.avoidant;
    if (s >= Math.ceil(n * 0.45)) return 'secure';
    // Both insecure axes substantial → disorganized (fearful-avoidant)
    if (Math.min(anx, av) >= Math.ceil(n * 0.2)) return 'disorganized';
    return anx >= av ? 'anxious' : 'avoidant';
  };

  // Le profil obtenu part en base, sans rien de nominatif ni aucune réponse :
  // c'est ce qui permet aux pages d'annoncer une répartition réelle plutôt
  // qu'un chiffre repris d'une étude américaine. Silencieux par nature : si la
  // table n'existe pas encore, la page se contente de masquer ses statistiques.
  ProfileQuiz.prototype.enregistreProfil = function(profil) { enregistreProfilResultat(this, profil); };

  ProfileQuiz.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var key = this.classify();
    var profile = this.profiles[key] || {};
    this.enregistreProfil(key);
    var n = this.nbPosees();
    var pcts = {};
    for (var a = 0; a < this.axes.length; a++) {
      var idA = this.axes[a].id;
      pcts[idA] = Math.round((this.tally[idA] || 0) / n * 100);
    }

    wrap.appendChild(el('div', 'text-5xl mb-3', this.labels.icon || '🔗'));
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-1', this.resultLabel));
    var titre = el('h2', 'text-2xl font-bold mb-5 quiz-reveal-enter', esc(profile.title || key));
    wrap.appendChild(titre);

    // Le second du classement, sous le titre : « langage secondaire », ou
    // « à égalité avec » quand il a autant de réponses que le premier et
    // n'a perdu qu'au départage. Rien quand le second est à égalité avec le
    // troisième : le nommer serait tirer au sort.
    if (this.classement && this.rangLabels) {
      var rang = this.classement(this.tally, n, this.contexte());
      var suite = [];
      for (var r = 0; r < rang.length; r++) { if (rang[r] !== key) suite.push(rang[r]); }
      var second = suite[0] || null;
      var nPremier = this.tally[key] || 0;
      var nSecond = second ? (this.tally[second] || 0) : 0;
      var nTroisieme = suite[1] ? (this.tally[suite[1]] || 0) : 0;
      var modele = nSecond === nPremier ? this.rangLabels.egal : this.rangLabels.second;
      if (second && nSecond > 0 && nSecond > nTroisieme && modele) {
        var ligne = el('p', 'text-sm text-muted-foreground mb-5 quiz-reveal-enter');
        ligne.innerHTML = esc(modele).replace('{{axe}}',
          '<strong class="text-foreground">' + esc(this.axisLabels[second] || second) + '</strong>');
        titre.className = 'text-2xl font-bold mb-2 quiz-reveal-enter';
        wrap.appendChild(ligne);
      }
    }

    // ── Axis breakdown bars ──
    var breakdown = el('div', 'profile-breakdown max-w-md mx-auto mb-6');
    var axes = this.axes;
    axes.forEach(function(ax) {
      var pct = pcts[ax.id];
      var row = el('div', 'profile-axis-row');
      row.innerHTML =
        '<div class="profile-axis-head"><span>' + esc(self.axisLabels[ax.id] || ax.id) + '</span>' +
        '<span class="profile-axis-pct">' + pct + '%</span></div>' +
        '<div class="profile-axis-bar"><div class="profile-axis-fill" data-w="' + pct + '" style="width:0%;background:' + ax.color + '"></div></div>';
      breakdown.appendChild(row);
    });
    wrap.appendChild(breakdown);
    setTimeout(function() {
      var fills = wrap.querySelectorAll('.profile-axis-fill');
      for (var i = 0; i < fills.length; i++) fills[i].style.width = fills[i].getAttribute('data-w') + '%';
    }, 120);

    if (profile.description) wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto quiz-reveal-enter', profile.description));
    if (profile.advice) {
      var advice = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
      advice.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(profile.advice);
      wrap.appendChild(advice);
    }

    // Une carte par nuance choisie assez souvent, avec le nombre de fois.
    for (var iNu = 0; iNu < this.nuances.length; iNu++) {
      var nuance = this.nuances[iNu];
      var fois = this.tally[nuance.id] || 0;
      if (fois < (nuance.seuil || 2) || !nuance.titre) continue;
      var carteNu = el('div', 'text-sm text-foreground bg-secondary/5 border border-secondary/30 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
      carteNu.setAttribute('data-nuance', nuance.id);
      carteNu.innerHTML = '<strong class="block mb-2">' + (nuance.icone ? esc(nuance.icone) + ' ' : '') + esc(nuance.titre) + '</strong>' +
        esc(String(nuance.texte || '').replace('{{n}}', fois));
      wrap.appendChild(carteNu);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: profile.title || '' },
      restart: function() { self.phase = 'intro'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // DIAGNOSTIC QUIZ - pourquoi je suis encore celibataire
  // Un test qui cherche une cause, pas un score. Chaque reponse pese sur une
  // ou plusieurs causes (dans gd.json, q{N}{lettre}_axes vaut par exemple
  // « occasions:2,social:1 »). Le resultat est la cause la plus chargee, en
  // pourcentage de ce qu'elle pouvait recevoir sur les questions posees, et
  // celle qui vient juste derriere quand elle pese presque autant. Quand
  // aucune cause ne depasse le seuil, le verdict le dit : rien ne bloque.
  //
  // Deux questions changent selon une reponse precedente (q{N}_si vaut
  // « 3:a » ou « 8:c,d ») : la reserve compte donc plus de questions qu'il
  // n'en est pose, et tout le monde en voit le meme nombre. Les questions
  // sont posees dans l'ordre du fichier, jamais melangees : une question qui
  // depend d'une autre doit venir apres elle.
  // ═══════════════════════════════════════════════════════════
  var DIAGNOSTIC_SEUIL_PRINCIPAL = 30;   // en dessous, aucune cause ne se detache
  var DIAGNOSTIC_PART_SECONDAIRE = 0.6;  // la seconde cause pese au moins 60 % de la premiere

  function DiagnosticQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.quizType = config.quizType || 'diagnostic';
    this.axes = config.axes || [];
    this.axisLabels = config.axisLabels || {};
    this.profils = config.profils || {};
    this.labels = config.labels || {};
    this.totalQ = Math.min(config.totalQ || this.questions.length, this.questions.length);
    // Le seuil en dessous duquel aucune cause ne se detache : 30 % par
    // defaut, 20 % pour les quatre cavaliers, ou une seule reponse grave
    // doit suffire a nommer le cavalier.
    this.seuil = config.seuil || DIAGNOSTIC_SEUIL_PRINCIPAL;
    this.phase = 'intro';
    this.reponses = {};   // identifiant de question -> lettre choisie
    this.pile = [];       // rangs des questions deja posees, dans l'ordre
    this.courant = this.prochaine(-1);
    this.render();
  }

  // La prochaine question dont la condition est remplie, ou -1.
  DiagnosticQuiz.prototype.prochaine = function(depuis) {
    for (var i = depuis + 1; i < this.questions.length; i++) {
      var q = this.questions[i];
      if (!q.si) return i;
      var rep = this.reponses[q.si.q];
      if (rep && q.si.o.indexOf(rep) !== -1) return i;
    }
    return -1;
  };

  DiagnosticQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    document.body.classList.remove('quiz-has-result');
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  DiagnosticQuiz.prototype.renderIntro = function() {
    var self = this;
    var ecran = ecranDepart({
      icone: this.labels.icon || '🔍',
      titre: this.labels.introTitle || '',
      meta: pastilleMeta(this.totalQ, null, null, this),
      bouton: this.labels.start || tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.reponses = {};
        self.pile = [];
        nouvellePartie(self);
        self.courant = self.prochaine(-1);
        self.phase = 'playing';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  DiagnosticQuiz.prototype.renderQuestion = function() {
    var self = this;
    var q = this.questions[this.courant];
    var rang = this.pile.length;
    // Les réponses gardent l'ordre du fichier : elles décrivent des situations
    // différentes, pas une échelle, et chacune pèse sur ses propres causes.
    ecranQuestion(this, {
      rang: rang, total: this.totalQ,
      texte: q.text,
      options: q.options.map(function (opt) { return { id: opt.id, texte: opt.text }; }),
      choisi: this.reponses[q.id],
      passer: true,
      surReponse: function (id) {
        self.reponses[q.id] = id;
        self.pile.push(self.courant);
        var suivante = self.prochaine(self.courant);
        function finir() { self.phase = 'results'; self.render(); }
        if (suivante === -1) { finir(); return; }
        questionSuivante(self, rang, self.totalQ, function () { self.courant = suivante; self.render(); }, finir);
      },
      // On revient d'une question : sa réponse reste affichée, et changer
      // d'avis refait l'embranchement qu'elle ouvrait.
      surPrecedent: rang > 0 ? function () { self.courant = self.pile.pop(); self.render(); } : null
    });
  };
  // La pile ne contient que les questions posées : le bilan s'arrête avec elle.
  DiagnosticQuiz.prototype.arrete = function() {};
  DiagnosticQuiz.prototype.apercu = function() {
    return { titre: (this.profils[this.bilan().principal] || {}).title || '' };
  };

  // Le poids de chaque cause, rapporte a ce qu'elle pouvait recevoir sur les
  // questions effectivement posees : une cause servie par cinq questions et
  // une cause servie par trois se comparent ainsi sur la meme echelle.
  DiagnosticQuiz.prototype.bilan = function() {
    var self = this;
    var tally = {}, max = {};
    this.axes.forEach(function(a) { tally[a.id] = 0; max[a.id] = 0; });
    for (var i = 0; i < this.pile.length; i++) {
      var q = this.questions[this.pile[i]];
      var choisi = this.reponses[q.id];
      if (choisi === NSP) continue;
      var maxQ = {};
      q.options.forEach(function(opt) {
        var ax = opt.axes || {};
        for (var k in ax) {
          if (max[k] === undefined) continue;
          if (ax[k] > (maxQ[k] || 0)) maxQ[k] = ax[k];
          if (opt.id === choisi) tally[k] += ax[k];
        }
      });
      for (var k2 in maxQ) max[k2] += maxQ[k2];
    }
    var pcts = {};
    this.axes.forEach(function(a) { pcts[a.id] = max[a.id] ? Math.round(tally[a.id] / max[a.id] * 100) : 0; });
    var ordre = this.axes.map(function(a) { return a.id; }).sort(function(x, y) {
      return (pcts[y] - pcts[x]) || (tally[y] - tally[x]);
    });
    var tete = ordre[0], second = ordre[1];
    var principal = (tete && pcts[tete] >= this.seuil) ? tete : 'ouvert';
    var secondaire = null;
    if (principal !== 'ouvert' && second && pcts[second] >= this.seuil &&
        pcts[second] >= pcts[tete] * DIAGNOSTIC_PART_SECONDAIRE) secondaire = second;
    return { tally: tally, max: max, pcts: pcts, ordre: ordre, principal: principal, secondaire: secondaire };
  };

  // Meme enregistrement anonyme que les tests a profil : la cause obtenue,
  // rien d'autre, une fois par navigateur.
  DiagnosticQuiz.prototype.enregistreProfil = function(profil) {
    var bloc = document.getElementById('pq-reviews');
    var slug = bloc ? bloc.dataset.quizSlug : null;
    if (!slug || !profil) return;
    var cle = 'qc-profil-' + slug;
    try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, profil); } catch (e) {}
    fetch(SUPABASE_URL + '/rest/v1/profil_resultats', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ quiz_slug: slug, profil: profil, lang: this.lang })
    }).catch(function () {});
  };

  DiagnosticQuiz.prototype.renderResults = function() {
    var self = this;
    var b = this.bilan();
    var profil = this.profils[b.principal] || {};
    this.enregistreProfil(b.principal);

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', this.labels.icon || '🔍'));
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-1', esc(this.labels.resultLabel || '')));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-5 quiz-reveal-enter', esc(profil.title || b.principal)));

    // Les causes, de la plus lourde a la plus legere : c'est la lecture qu'on
    // attend d'un diagnostic, pas l'ordre du fichier.
    var breakdown = el('div', 'profile-breakdown max-w-md mx-auto mb-6');
    b.ordre.forEach(function(id) {
      var ax = null;
      for (var i = 0; i < self.axes.length; i++) if (self.axes[i].id === id) ax = self.axes[i];
      var pct = b.pcts[id];
      var row = el('div', 'profile-axis-row');
      row.innerHTML =
        '<div class="profile-axis-head"><span>' + esc(self.axisLabels[id] || id) + '</span>' +
        '<span class="profile-axis-pct">' + pct + '%</span></div>' +
        '<div class="profile-axis-bar"><div class="profile-axis-fill" data-w="' + pct + '" style="width:0%;background:' + (ax ? ax.color : '#999') + '"></div></div>';
      breakdown.appendChild(row);
    });
    wrap.appendChild(breakdown);
    setTimeout(function() {
      var fills = wrap.querySelectorAll('.profile-axis-fill');
      for (var i = 0; i < fills.length; i++) fills[i].style.width = fills[i].getAttribute('data-w') + '%';
    }, 120);

    if (profil.description) wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto text-left quiz-reveal-enter', escRiche(profil.description)));
    var second = b.secondaire ? this.profils[b.secondaire] : null;
    if (second && second.court) {
      var sec = el('p', 'text-sm leading-relaxed max-w-lg mx-auto mb-4 text-left quiz-reveal-enter');
      sec.innerHTML = '<strong>' + esc(this.labels.secondLabel || '') + '</strong> ' + escRiche(second.court);
      wrap.appendChild(sec);
    }
    if (profil.advice) {
      var advice = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
      advice.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(profil.advice);
      wrap.appendChild(advice);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: profil.title || '' },
      restart: function() { self.phase = 'intro'; self.render(); }
    });
    this.container.appendChild(wrap);
    document.body.classList.add('quiz-has-result');
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // BALANCE QUIZ - fait pour vivre seul ou a deux
  // Le resultat n'est pas un score sur cent : ce sont deux parts qui font
  // cent ensemble. Chaque reponse vaut des points du cote « a deux », entre
  // zero et le poids de sa question ; ce qu'elle ne prend pas va au cote
  // « seul ». La part a deux vaut donc la somme des points sur la somme des
  // poids, et l'autre est son complement, par construction.
  //
  // Les poids sont dans gd.json, un par reponse (q{N}{lettre}_pts) : une
  // question decisive (ce qu'on ressent en rentrant chez soi, le temps seul
  // dont on a besoin) pese six, une question de detail deux ou trois. Le
  // poids d'une question est le maximum de ses reponses, il n'y a donc rien
  // a declarer en plus.
  // ═══════════════════════════════════════════════════════════
  function BalanceQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.quizType = config.quizType || 'balance';
    this.labels = config.labels || {};
    this.verdicts = config.verdicts || [];
    this.paliers = config.paliers || [];
    this.serie = this.questions;
    this.phase = 'intro';
    this.currentQ = 0;
    this.reponses = [];
    this.render();
  }

  BalanceQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    document.body.classList.remove('quiz-has-result');
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  BalanceQuiz.prototype.renderIntro = function() {
    var self = this;
    var ecran = ecranDepart({
      icone: this.labels.icon || '⚖️',
      titre: this.labels.introTitle || '',
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: this.labels.start || tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.questions = self.serie;
        self.reponses = [];
        nouvellePartie(self);
        self.currentQ = 0;
        self.phase = 'playing';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  BalanceQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    // Les réponses gardent l'ordre du fichier : elles vont d'un bout à l'autre
    // d'une échelle, et cette progression aide à se situer.
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: q.text,
      options: q.options.map(function (opt) { return { id: opt.id, texte: opt.text }; }),
      choisi: this.reponses[rang] ? this.reponses[rang].id : undefined,
      passer: true,
      surReponse: function (id) {
        self.reponses[rang] = q.options.filter(function (x) { return x.id === id; })[0] || null;
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  BalanceQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.reponses.length = n; };
  BalanceQuiz.prototype.apercu = function() {
    return { titre: this.verdictPour(this.partCouple()).title || '' };
  };

  // La part « a deux », en pourcentage des poids des questions repondues.
  BalanceQuiz.prototype.partCouple = function() {
    var pris = 0, total = 0;
    for (var i = 0; i < this.questions.length; i++) {
      var q = this.questions[i];
      if (!this.reponses[i]) continue;   // « je ne sais pas »
      var max = 0;
      for (var j = 0; j < q.options.length; j++) {
        if ((q.options[j].points || 0) > max) max = q.options[j].points || 0;
      }
      total += max;
      if (this.reponses[i]) pris += (this.reponses[i].points || 0);
    }
    return total ? Math.round(pris / total * 100) : 50;
  };

  BalanceQuiz.prototype.verdictPour = function(pct) {
    // Les paliers donnent la borne haute de chaque verdict sauf le dernier.
    for (var i = 0; i < this.paliers.length; i++) {
      if (pct <= this.paliers[i]) return this.verdicts[i] || {};
    }
    return this.verdicts[this.paliers.length] || {};
  };

  // Meme enregistrement anonyme que les tests a profil : le verdict obtenu,
  // rien d'autre, une fois par navigateur.
  BalanceQuiz.prototype.enregistreProfil = function(profil) {
    var bloc = document.getElementById('pq-reviews');
    var slug = bloc ? bloc.dataset.quizSlug : null;
    if (!slug || !profil) return;
    var cle = 'qc-profil-' + slug;
    try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, profil); } catch (e) {}
    fetch(SUPABASE_URL + '/rest/v1/profil_resultats', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ quiz_slug: slug, profil: profil, lang: this.lang })
    }).catch(function () {});
  };

  BalanceQuiz.prototype.renderResults = function() {
    var self = this;
    var couple = this.partCouple();
    var seul = 100 - couple;
    var v = this.verdictPour(couple);
    this.enregistreProfil(v.cle || '');

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', this.labels.icon || '⚖️'));
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-4', esc(this.labels.resultLabel || '')));

    // Les deux parts, face a face, avec la barre qui les separe. C'est la
    // lecture qu'on attend d'un resultat en deux parts : les deux chiffres
    // se voient d'un coup, et la barre dit lequel l'emporte.
    var bal = el('div', 'bal-duo');
    bal.innerHTML =
      '<div class="bal-cote bal-cote--seul"><span class="bal-nb">' + seul + '<span class="bal-pct">%</span></span>'
      + '<span class="bal-lib">' + esc(this.labels.coteSeul || '') + '</span></div>'
      + '<div class="bal-cote bal-cote--couple"><span class="bal-nb">' + couple + '<span class="bal-pct">%</span></span>'
      + '<span class="bal-lib">' + esc(this.labels.coteCouple || '') + '</span></div>';
    wrap.appendChild(bal);

    var barre = el('div', 'bal-barre');
    barre.setAttribute('role', 'img');
    barre.setAttribute('aria-label', seul + ' % ' + (this.labels.coteSeul || '') + ', ' + couple + ' % ' + (this.labels.coteCouple || ''));
    barre.innerHTML = '<span class="bal-part bal-part--seul" style="width:0%"></span><span class="bal-part bal-part--couple" style="width:0%"></span>';
    wrap.appendChild(barre);
    setTimeout(function() {
      var parts = barre.querySelectorAll('.bal-part');
      if (parts[0]) parts[0].style.width = seul + '%';
      if (parts[1]) parts[1].style.width = couple + '%';
    }, 120);

    if (v.title) wrap.appendChild(el('h2', 'text-2xl font-bold mb-4 mt-6 quiz-reveal-enter', esc(v.title)));
    if (v.description) wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto text-left quiz-reveal-enter', escRiche(v.description)));
    if (v.advice) {
      var advice = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
      advice.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(v.advice);
      wrap.appendChild(advice);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: v.title || '' },
      restart: function() { self.phase = 'intro'; self.render(); }
    });
    this.container.appendChild(wrap);
    document.body.classList.add('quiz-has-result');
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // DUREE QUIZ - combien de temps vais-je rester celibataire ?
  // Une estimation en mois, pas un score. Chaque reponse multiplie la chance
  // de commencer une histoire dans le mois (table `facteurs` du chargeur, la
  // meme dans les cinq langues). La somme de leurs logarithmes, amortie par
  // `pente`, donne cette chance mensuelle p, et la duree affichee est la
  // mediane d'une attente a chance constante : ln 2 / -ln(1 - p). La
  // fourchette va du 30e au 70e centile de la meme attente.
  //
  // Le resultat dit aussi ce qui joue pour et contre la personne (les
  // reponses qui pesent le plus dans un sens ou dans l'autre) et le levier
  // qui ferait gagner le plus de temps : parmi les questions marquees
  // `levier`, celle dont la meilleure reponse raccourcirait le plus
  // l'estimation. L'age, la ville ou l'anciennete du celibat ne sont jamais
  // proposes comme levier.
  // ═══════════════════════════════════════════════════════════
  function DureeQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.quizType = config.quizType || 'duree';
    this.labels = config.labels || {};
    this.verdicts = config.verdicts || [];
    this.paliers = config.paliers || [];
    this.base = config.base || 0.0445;
    this.pente = config.pente || 0.45;
    this.plafond = config.plafond || 120;
    this.serie = this.questions;
    this.phase = 'intro';
    this.currentQ = 0;
    this.reponses = [];
    this.render();
  }

  DureeQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    document.body.classList.remove('quiz-has-result');
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  DureeQuiz.prototype.renderIntro = function() {
    var self = this;
    var ecran = ecranDepart({
      icone: this.labels.icon || '⏳',
      titre: this.labels.introTitle || '',
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: this.labels.start || tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.questions = self.serie;
        self.reponses = [];
        nouvellePartie(self);
        self.currentQ = 0;
        self.phase = 'playing';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  DureeQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    // Les réponses gardent l'ordre du fichier : elles vont d'un bout à l'autre
    // d'une échelle, et cette progression aide à se situer.
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: q.text,
      options: q.options.map(function (opt) { return { id: opt.id, texte: opt.text }; }),
      choisi: this.reponses[rang] ? this.reponses[rang].id : undefined,
      passer: true,
      surReponse: function (id) {
        self.reponses[rang] = q.options.filter(function (x) { return x.id === id; })[0] || null;
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  DureeQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.reponses.length = n; };
  // Le premier résultat est une durée : elle bouge encore, et c'est le jeu.
  DureeQuiz.prototype.apercu = function() {
    var L = this.labels, mois = this.moisPour(this.reponses), trop = mois > this.plafond;
    return { titre: (trop ? (L.plusDe || '{{duree}}') : (L.environ || '{{duree}}')).replace('{{duree}}', this.texteDuree(trop ? this.plafond : mois)) };
  };

  // La duree mediane, en mois, pour une serie de reponses.
  DureeQuiz.prototype.moisPour = function(reponses) {
    var somme = 0;
    for (var i = 0; i < this.questions.length; i++) {
      var o = reponses[i];
      if (o && o.mult > 0) somme += Math.log(o.mult);
    }
    var p = Math.min(0.5, this.base * Math.exp(this.pente * somme));
    return Math.log(2) / -Math.log(1 - p);
  };

  // « 7 mois », « 1 an et 4 mois », « 5 ans ». Au-dela de quatre ans, le
  // mois pres ne veut plus rien dire : on arrondit a l'annee.
  // `apres` : la duree suit une preposition (« entre », « a », « au lieu
  // de »). L'allemand y met le datif (« zwischen 5 und 17 Monaten ») : la
  // langue donne alors moisNApres et anNApres, les autres gardent la forme
  // ordinaire.
  DureeQuiz.prototype.texteDuree = function(mois, apres) {
    var L = this.labels;
    var moisN = (apres && L.moisNApres) || L.moisN, anN = (apres && L.anNApres) || L.anN;
    function unite(n, un, plusieurs) { return n === 1 ? (un || '1') : (plusieurs || '{{n}}').replace('{{n}}', n); }
    var m = Math.max(1, Math.round(mois));
    if (m < 24) return unite(m, L.moisUn, moisN);
    if (m >= 48) return unite(Math.round(m / 12), L.anUn, anN);
    var ans = Math.floor(m / 12), reste = m % 12;
    var t = unite(ans, L.anUn, anN);
    return reste ? t + (L.et || ' + ') + unite(reste, L.moisUn, moisN) : t;
  };

  // La fourchette : « entre 5 et 17 mois », l'unite une seule fois quand
  // les deux bornes la partagent (mois sous deux ans, annees au-dela).
  DureeQuiz.prototype.texteFourchette = function(bas, haut) {
    var L = this.labels;
    var moisN = L.moisNApres || L.moisN, anN = L.anNApres || L.anN;
    function borne(mois) {
      var m = Math.max(1, Math.round(mois));
      if (m < 24) return { n: m, enMois: true, texte: m === 1 ? (L.moisUn || '1') : (moisN || '{{n}}').replace('{{n}}', m) };
      var a = Math.round(m / 12);
      return { n: a, enMois: false, texte: a === 1 ? (L.anUn || '1') : (anN || '{{n}}').replace('{{n}}', a) };
    }
    var a = borne(bas), b = borne(haut);
    var debut = (a.enMois === b.enMois && a.n !== 1) ? String(a.n) : a.texte;
    return (L.fourchette || '').replace('{{a}}', debut).replace('{{b}}', b.texte);
  };

  DureeQuiz.prototype.verdictPour = function(mois) {
    for (var i = 0; i < this.paliers.length; i++) {
      if (mois <= this.paliers[i]) return this.verdicts[i] || {};
    }
    return this.verdicts[this.paliers.length] || {};
  };

  DureeQuiz.prototype.enregistreProfil = function(profil) {
    var bloc = document.getElementById('pq-reviews');
    var slug = bloc ? bloc.dataset.quizSlug : null;
    if (!slug || !profil) return;
    var cle = 'qc-profil-' + slug;
    try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, profil); } catch (e) {}
    fetch(SUPABASE_URL + '/rest/v1/profil_resultats', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ quiz_slug: slug, profil: profil, lang: this.lang })
    }).catch(function () {});
  };

  // Le levier le plus fort : la question marquee `levier` dont la meilleure
  // reponse ferait gagner le plus de mois. Au-dessus du plafond, un seul
  // changement ne se voit pas (« plus de 10 ans au lieu de plus de 10 ans ») :
  // on cumule alors les meilleurs, quatre au plus, jusqu'a repasser dessous.
  // Rien sous un mois de gain, rien si quatre changements ne suffisent pas.
  DureeQuiz.prototype.meilleurLevier = function(mois) {
    var reponses = this.reponses.slice(), choix = [], courant = mois;
    for (var tour = 0; tour < 4; tour++) {
      var meilleur = null;
      for (var i = 0; i < this.questions.length; i++) {
        var q = this.questions[i], actuelle = reponses[i];
        if (!q.levier || !actuelle) continue;
        var mieux = null;
        for (var j = 0; j < q.options.length; j++) {
          if (!mieux || q.options[j].mult > mieux.mult) mieux = q.options[j];
        }
        if (!mieux || mieux.mult <= actuelle.mult) continue;
        var essai = reponses.slice();
        essai[i] = mieux;
        var apres = this.moisPour(essai);
        if (courant - apres >= 1 && (!meilleur || apres < meilleur.apres)) {
          meilleur = { i: i, q: q, reponse: mieux, apres: apres };
        }
      }
      if (!meilleur) break;
      reponses[meilleur.i] = meilleur.reponse;
      choix.push(meilleur);
      courant = meilleur.apres;
      if (courant <= this.plafond) break;
    }
    if (!choix.length || courant > this.plafond) return null;
    return { choix: choix, apres: courant };
  };

  DureeQuiz.prototype.renderResults = function() {
    var self = this;
    var L = this.labels;
    var mois = this.moisPour(this.reponses);
    var auDela = mois > this.plafond;
    var v = this.verdictPour(mois);
    this.enregistreProfil(v.cle || '');
    var duree = auDela
      ? (L.plusDe || '{{duree}}').replace('{{duree}}', this.texteDuree(this.plafond))
      : (L.environ || '{{duree}}').replace('{{duree}}', this.texteDuree(mois));

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', L.icon || '⏳'));
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-2', esc(L.resultLabel || '')));
    wrap.appendChild(el('p', 'dur-chiffre', esc(duree)));

    if (!auDela) {
      wrap.appendChild(el('p', 'dur-fourchette', esc(this.texteFourchette(mois * 0.5146, mois * 1.737))));
      // La date approximative, au mois pres sous trois ans, a l'annee au-dela.
      if (L.vers && mois <= 60) {
        var d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() + Math.round(mois));
        var auMois = mois <= 36;
        var format = auMois ? { month: 'long', year: 'numeric' } : { year: 'numeric' };
        var date = '';
        try { date = new Intl.DateTimeFormat(this.lang, format).format(d); } catch (e) { date = String(d.getFullYear()); }
        // « im Juli 2027 » mais « ungefähr 2029 » : une langue peut avoir sa
        // tournure pour l'année seule (versAn).
        var modele = (!auMois && L.versAn) ? L.versAn : L.vers;
        wrap.appendChild(el('p', 'dur-date', esc(modele.replace('{{date}}', date))));
      }
    }

    if (v.title) wrap.appendChild(el('h2', 'text-2xl font-bold mb-4 mt-6 quiz-reveal-enter', esc(v.title)));
    if (v.description) wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto text-left quiz-reveal-enter', escRiche(v.description)));

    // Ce qui joue pour et contre : les trois reponses qui pesent le plus dans
    // chaque sens, avec une barre proportionnelle a leur poids. Une question
    // qui ne fait que corriger le calcul (`horsListe`, le temps depuis la
    // rupture du test sur l'ex) compte dans la duree sans y figurer.
    var poids = [];
    for (var i = 0; i < this.questions.length; i++) {
      var o = this.reponses[i];
      if (o && o.mult > 0 && !this.questions[i].horsListe) poids.push({ q: this.questions[i], o: o, c: Math.log(o.mult) });
    }
    var pour = poids.filter(function(x) { return x.c > 0.04; }).sort(function(a, b) { return b.c - a.c; }).slice(0, 3);
    var contre = poids.filter(function(x) { return x.c < -0.04; }).sort(function(a, b) { return a.c - b.c; }).slice(0, 3);
    var plusFort = 0;
    pour.concat(contre).forEach(function(x) { if (Math.abs(x.c) > plusFort) plusFort = Math.abs(x.c); });
    function liste(titre, items, sens) {
      if (!items.length) return '';
      var h = '<div class="dur-col dur-col--' + sens + '"><p class="dur-col-titre">' + esc(titre) + '</p><ul>';
      items.forEach(function(x) {
        var largeur = plusFort ? Math.max(12, Math.round(Math.abs(x.c) / plusFort * 100)) : 50;
        h += '<li><span class="dur-facteur">' + esc(x.q.facteur || x.q.text) + '</span>'
          + '<span class="dur-reponse">' + esc(x.o.text) + '</span>'
          + '<span class="dur-jauge"><span style="width:' + largeur + '%"></span></span></li>';
      });
      return h + '</ul></div>';
    }
    var colonnes = liste(L.atouts || '', pour, 'pour') + liste(L.freins || '', contre, 'contre');
    if (colonnes) {
      var bloc = el('div', 'dur-facteurs quiz-reveal-enter');
      bloc.innerHTML = colonnes;
      wrap.appendChild(bloc);
    }

    var levier = this.meilleurLevier(mois);
    if (levier && L.levierTexte) {
      var apres = this.texteDuree(levier.apres, true);
      var avant = auDela ? (L.plusDe || '{{duree}}').replace('{{duree}}', this.texteDuree(this.plafond, true)) : this.texteDuree(mois, true);
      var lv = el('div', 'dur-levier quiz-reveal-enter');
      var h = '<strong class="dur-levier-titre">' + esc(L.levierTitre || '') + '</strong>';
      if (levier.choix.length === 1 || !L.levierTexteMulti) {
        var c = levier.choix[0];
        h += '<p>' + esc(L.levierTexte
          .replace('{{facteur}}', c.q.facteur || c.q.text)
          .replace('{{reponse}}', c.reponse.text)
          .replace('{{apres}}', apres)
          .replace('{{avant}}', avant)) + '</p>';
      } else {
        h += '<p>' + esc(L.levierTexteMulti
          .replace('{{n}}', levier.choix.length)
          .replace('{{apres}}', apres)
          .replace('{{avant}}', avant)) + '</p><ul>';
        levier.choix.forEach(function(c) {
          h += '<li><strong>' + esc(c.q.facteur || c.q.text) + '</strong> ' + esc(c.reponse.text) + '</li>';
        });
        h += '</ul>';
      }
      lv.innerHTML = h;
      wrap.appendChild(lv);
    }

    if (v.advice) {
      var advice = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
      advice.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(v.advice);
      wrap.appendChild(advice);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: (L.partage || '{{duree}}').replace('{{duree}}', duree) },
      restart: function() { self.phase = 'intro'; self.render(); }
    });
    this.container.appendChild(wrap);
    document.body.classList.add('quiz-has-result');
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // AXES QUIZ - amour ou attachement
  // Deux axes mesures separement, pas une note unique. L'elan vers la
  // personne d'un cote, ce qui vous retient de l'autre : les deux peuvent
  // etre hauts en meme temps, et c'est meme le cas des couples qui vont
  // bien. Une seule note melangerait un lien tiede des deux cotes et un
  // lien fort des deux cotes dans la meme tranche du milieu, alors que ce
  // sont deux situations opposees.
  //
  // Le verdict ne sort donc pas d'une tranche de score mais de la FORME du
  // profil : les deux hauts, l'un nettement au-dessus de l'autre, les deux
  // bas, ou presque a egalite.
  // ═══════════════════════════════════════════════════════════
  function AxesQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.quizType = config.quizType || 'axes';
    this.labels = config.labels || {};
    this.profils = config.profils || {};
    this.seuils = config.seuils || { bas: 40, haut: 60, ecart: 15 };
    this.serie = this.questions;
    this.phase = 'intro';
    this.currentQ = 0;
    this.reponses = [];
    this.render();
  }

  AxesQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    document.body.classList.remove('quiz-has-result');
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  AxesQuiz.prototype.renderIntro = function() {
    var self = this;
    var ecran = ecranDepart({
      icone: this.labels.icon || '🌹',
      titre: this.labels.introTitle || '',
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: this.labels.start || tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        self.questions = self.serie;
        self.reponses = [];
        nouvellePartie(self);
        self.currentQ = 0;
        self.phase = 'playing';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  AxesQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    // Les réponses gardent l'ordre du fichier : elles vont d'un bout à l'autre
    // d'une échelle, et cette progression aide à se situer.
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: q.text,
      options: q.options.map(function (opt) { return { id: opt.id, texte: opt.text }; }),
      choisi: this.reponses[rang] ? this.reponses[rang].id : undefined,
      passer: true,
      surReponse: function (id) {
        self.reponses[rang] = q.options.filter(function (x) { return x.id === id; })[0] || null;
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  AxesQuiz.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); this.reponses.length = n; };
  AxesQuiz.prototype.apercu = function() {
    var p = this.parts();
    return { titre: (this.profils[this.classe(p.a, p.b)] || {}).title || '' };
  };

  // Chaque axe est ramene a son propre maximum : les deux pourcentages sont
  // independants et ne font pas cent a eux deux, contrairement au test
  // couple ou celibat.
  AxesQuiz.prototype.parts = function() {
    var pris = {}, max = {};
    for (var i = 0; i < this.questions.length; i++) {
      var q = this.questions[i], axe = q.axe || 'a', m = 0;
      if (!this.reponses[i]) continue;   // « je ne sais pas »
      for (var j = 0; j < q.options.length; j++) {
        if ((q.options[j].points || 0) > m) m = q.options[j].points || 0;
      }
      max[axe] = (max[axe] || 0) + m;
      pris[axe] = (pris[axe] || 0) + (this.reponses[i] ? (this.reponses[i].points || 0) : 0);
    }
    return {
      a: max.a ? Math.round(pris.a / max.a * 100) : 0,
      b: max.b ? Math.round(pris.b / max.b * 100) : 0
    };
  };

  // La forme du profil, pas la hauteur du total : deux liens qui marquent
  // 55 et 55 ne disent pas la meme chose que 20 et 90.
  AxesQuiz.prototype.classe = function(a, b) {
    var s = this.seuils;
    if (a < s.bas && b < s.bas) return 'fini';
    if (b - a >= s.ecart) return 'attachement';
    if (a - b >= s.ecart) return 'amour';
    if (a >= s.haut && b >= s.haut) return 'deux';
    return 'melange';
  };

  AxesQuiz.prototype.enregistreProfil = function(profil) {
    var bloc = document.getElementById('pq-reviews');
    var slug = bloc ? bloc.dataset.quizSlug : null;
    if (!slug || !profil) return;
    var cle = 'qc-profil-' + slug;
    try { if (localStorage.getItem(cle)) return; localStorage.setItem(cle, profil); } catch (e) {}
    fetch(SUPABASE_URL + '/rest/v1/profil_resultats', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ quiz_slug: slug, profil: profil, lang: this.lang })
    }).catch(function () {});
  };

  AxesQuiz.prototype.renderResults = function() {
    var self = this;
    var p = this.parts();
    var cle = this.classe(p.a, p.b);
    var v = this.profils[cle] || {};
    this.enregistreProfil(cle);

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', this.labels.icon || '🌹'));
    wrap.appendChild(el('p', 'text-sm text-muted-foreground mb-4', esc(this.labels.resultLabel || '')));

    // Deux jauges l'une sous l'autre, chacune avec son maximum : on lit
    // d'abord la hauteur de chaque axe, puis l'ecart entre les deux.
    var zone = el('div', 'axe-jauges');
    [['a', this.labels.axeA, p.a], ['b', this.labels.axeB, p.b]].forEach(function(t) {
      var bloc = el('div', 'axe-jauge axe-jauge--' + t[0]);
      bloc.innerHTML =
        '<div class="axe-tete"><span class="axe-lib">' + esc(t[1] || '') + '</span>'
        + '<span class="axe-nb">' + t[2] + '<span class="axe-pct">%</span></span></div>'
        + '<div class="axe-piste" role="img" aria-label="' + esc(t[1] || '') + deuxPoints() + pctTexte(langueDuMoteur(), t[2]) + '">'
        + '<span class="axe-part" style="width:0%"></span></div>';
      zone.appendChild(bloc);
    });
    wrap.appendChild(zone);
    setTimeout(function() {
      var parts = zone.querySelectorAll('.axe-part');
      if (parts[0]) parts[0].style.width = p.a + '%';
      if (parts[1]) parts[1].style.width = p.b + '%';
    }, 120);

    if (v.title) wrap.appendChild(el('h2', 'text-2xl font-bold mb-4 mt-6 quiz-reveal-enter', esc(v.title)));
    if (v.description) wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto text-left quiz-reveal-enter', escRiche(v.description)));
    if (v.advice) {
      var advice = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
      advice.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(v.advice);
      wrap.appendChild(advice);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: v.title || '' },
      restart: function() { self.phase = 'intro'; self.render(); }
    });
    this.container.appendChild(wrap);
    document.body.classList.add('quiz-has-result');
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // PILIERS QUIZ - ame soeur
  // Un test a points, mais dont le verdict ne sort pas d'une tranche de
  // score : il sort de la FORME du profil. Un lien peut marquer tres haut
  // sur l'evidence et l'accord, et ne pas etre une ame soeur pour autant
  // si l'un des deux a disparu en chemin. C'est ce que la classification
  // regarde, et c'est ce qui distingue ce moteur des tests solo.
  //
  // L'indice affiche est la moyenne des piliers, le plus faible compte
  // double : une ame soeur ne se juge pas a son meilleur cote. Sans cette
  // regle, un profil fusionnel affichait 85 % au-dessus d'un verdict qui
  // disait le contraire.
  //
  // Deux modes : seul, sur un prenom saisi, ou a deux, chacun repondant
  // aux memes questions sur l'autre.
  // ═══════════════════════════════════════════════════════════
  function PiliersQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.piliers = config.piliers || [];
    this.fiches = config.fiches || {};
    this.classe = config.classify;
    this.verdicts = config.verdicts || {};
    this.verdictsCouple = config.verdictsCouple || {};
    this.duo = !!config.duo;
    this.labels = config.labels || {};
    this.phase = 'setup';
    this.joueurs = ['', ''];
    this.courant = 0;
    this.currentQ = 0;
    this.reponses = [[], []];
    // Le mode a distance n'a de sens qu'en duo : chacun repond sur l'autre.
    this.quizType = config.quizType || '';
    this.modeId = config.modeId || null;
    this.distance = !!config.distance && this.duo;
    this.pool = config.pool || null;
    var fiches = this.fiches;
    this.questions = this.serie = alterne(this.questions, function (q) { return (fiches[q.id] || {}).d; });
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  // Le prenom de l'autre, cote joueur qui repond. En solo il n'y a qu'un
  // prenom saisi ; en duo, chacun repond sur son partenaire.
  PiliersQuiz.prototype.autre = function(i) {
    var j = (i === undefined) ? this.courant : i;
    return this.duo ? this.joueurs[1 - j] : this.joueurs[0];
  };

  // Les enonces, les reponses ET les verdicts portent le prenom. Le moteur
  // solo ne le remplacait que dans l'enonce, ce qui laissait « {{name}} »
  // a l'ecran des que la reponse en contenait un.
  PiliersQuiz.prototype.prenom = function(t, i) {
    var nom = this.autre(i);
    return nom ? String(t || '').replace(/\{\{name\}\}/g, nom) : String(t || '');
  };

  PiliersQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  PiliersQuiz.prototype.renderSetup = function() {
    var self = this;
    var corps = [], champs = [];
    if (this.duo) {
      // A deux : les deux cartes de prenoms communes aux tests a deux.
      var grille = el('div', 'quiz-setup-grid');
      [0, 1].forEach(function (idx) {
        var c = cartePrenom({ rang: idx, id: 'piliers-nom-' + idx, maxLength: 30 });
        grille.appendChild(c.el);
        champs.push(c.champ);
      });
      corps.push(grille);
    } else {
      var bloc = el('div', 'quiz-setup-nom');
      var lab = el('label', 'quiz-setup-nom-label', esc(tg('ui.yourName', 'Prénom de votre partenaire')));
      var champ = el('input', 'input');
      champ.type = 'text';
      champ.placeholder = tg('playerSetup.firstName', 'Prénom');
      champ.maxLength = 30;
      champ.id = 'piliers-nom-0';
      lab.setAttribute('for', champ.id);
      bloc.appendChild(lab);
      bloc.appendChild(champ);
      corps.push(bloc);
      champs.push(champ);
    }

    var ecran = ecranDepart({
      icone: this.labels.icon || '💫',
      titre: this.labels.introTitle || tg('playerSetup.readyForTest', 'Prêt pour le test ?'),
      corps: corps,
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        for (var k = 0; k < champs.length; k++) {
          var v = champs[k].value.trim();
          if (!v) { champs[k].classList.add('input--erreur'); champs[k].focus(); return; }
          self.joueurs[k] = v;
        }
        self.currentQ = 0;
        self.courant = 0;
        self.questions = self.serie;
        self.reponses = [[], []];
        nouvellePartie(self);
        self.phase = 'playing';
        self.render();
      }
    });
    if (this.distance) {
      ecran.ajoute(zoneDistancePour(this, { formulaire: corps, bouton: ecran.bouton, meta: ecran.meta }));
    }
    this.container.appendChild(ecran.wrap);
  };

  // A distance, chacun repond sur son partenaire depuis son telephone : les
  // enonces portent le prenom de l'autre, comme sur un seul telephone.
  PiliersQuiz.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    var joueurs = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.joueurs = [joueurs[0].name, joueurs[1].name];
    this.courant = moi;
    this.phase = 'playing';
    new TourParTour({
      moteur: this, salon: salon, moi: moi, noms: this.joueurs.slice(),
      total: this.questions.length,
      question: function (idx) {
        var q = self.questions[idx];
        return {
          texte: self.prenom(tgd(self.prefix + '.q' + q.id, q.text), moi),
          options: q.options.map(function (opt) {
            return { id: opt.id, texte: self.prenom(tgd(self.prefix + '.q' + q.id + opt.id, opt.text), moi) };
          })
        };
      },
      surFin: function (a, b) {
        self.reponses = [a, b].map(function (serie) {
          return serie.map(function (id, i) {
            var q = self.questions[i];
            return { id: q.id, points: pointsOption(q, id) };
          });
        });
        self.phase = 'results';
        self.render();
      }
    });
  };

  PiliersQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    // La question cite l'autre par son prénom : à deux, elle change de prénom
    // avec celui dont c'est le tour.
    function texteDe(j) { return self.prenom(tgd(self.prefix + '.q' + q.id, q.text), j); }
    function optionDe(opt, j) { return self.prenom(tgd(self.prefix + '.q' + q.id + opt.id, opt.text), j); }
    function range(id) {
      if (id === NSP) return null;
      return { id: q.id, points: pointsOption(q, id) || 0, choix: id };
    }
    function choix(j) { var r = self.reponses[j][rang]; return r === undefined ? undefined : r === null ? NSP : r.choix; }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: texteDe(0),
      texteDe: this.duo ? texteDe : null,
      options: q.options.map(function (opt) {
        return { id: opt.id, texte: optionDe(opt, 0), texteDe: self.duo ? function (j) { return optionDe(opt, j); } : null };
      }),
      duo: this.duo ? this.joueurs.map(function (n) { return { name: n }; }) : null,
      choisi: this.duo ? [choix(0), choix(1)] : choix(0),
      passer: true,
      surReponse: function (a, b) {
        self.reponses[0][rang] = range(a);
        if (self.duo) self.reponses[1][rang] = range(b);
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  PiliersQuiz.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.reponses.forEach(function (r) { r.length = Math.min(r.length, n); });
  };
  PiliersQuiz.prototype.apercu = function() {
    var a = this.verdictDe(0);
    if (!this.duo) return { pct: a.indice, titre: a.titre };
    var b = this.verdictDe(1);
    return { pct: Math.round((a.indice + b.indice) / 2), titre: a.cle === b.cle ? a.titre : '' };
  };

  // Pourcentage par pilier, puis indice global. Le maximum se recalcule a
  // partir des points reellement poses, donc le bareme peut changer sans
  // qu'aucun seuil ne soit a reecrire.
  PiliersQuiz.prototype.profil = function(joueur) {
    var obtenu = {}, maxi = {}, i, p;
    for (i = 0; i < this.piliers.length; i++) { obtenu[this.piliers[i].id] = 0; maxi[this.piliers[i].id] = 0; }
    var parId = {};
    for (i = 0; i < this.questions.length; i++) parId[this.questions[i].id] = this.questions[i];
    var reponses = this.reponses[joueur] || [];
    for (i = 0; i < reponses.length; i++) {
      if (!reponses[i]) continue;     // « je ne sais pas »
      var q = parId[reponses[i].id];
      if (!q) continue;
      var fiche = this.fiches[q.id];
      var pilier = fiche && fiche.d;
      if (!pilier || obtenu[pilier] === undefined) continue;
      if (fiche.n === reponses[i].points) continue;   // « trop recente » ne compte pas
      var meilleur = 0;
      for (var o = 0; o < q.options.length; o++) if ((q.options[o].points || 0) > meilleur) meilleur = q.options[o].points;
      obtenu[pilier] += reponses[i].points;
      maxi[pilier] += meilleur;
    }
    var pct = {}, mini = null, somme = 0, nb = 0;
    for (i = 0; i < this.piliers.length; i++) {
      p = this.piliers[i].id;
      pct[p] = maxi[p] ? Math.round(obtenu[p] / maxi[p] * 100) : 0;
      if (!maxi[p]) continue;         // aucun des quatre sujets n'a de réponse
      somme += pct[p]; nb++;
      if (mini === null || pct[p] < mini) mini = pct[p];
    }
    var indice = nb ? Math.round((somme + (mini || 0)) / (nb + 1)) : 0;
    return { pct: pct, indice: Math.max(0, Math.min(100, indice)) };
  };

  PiliersQuiz.prototype.barres = function(pct, compact) {
    var self = this;
    var bloc = el('div', 'profile-breakdown' + (compact ? ' profile-breakdown--compact' : ' max-w-md mx-auto mb-6'));
    this.piliers.forEach(function(pi) {
      var v = pct[pi.id] || 0;
      var ligne = el('div', 'profile-axis-row');
      ligne.innerHTML =
        '<div class="profile-axis-head"><span>' + esc(pi.label || pi.id) + '</span>' +
        '<span class="profile-axis-pct">' + v + '%</span></div>' +
        '<div class="profile-axis-bar"><div class="profile-axis-fill" data-w="' + v + '" style="width:0%;background:' + pi.color + '"></div></div>';
      bloc.appendChild(ligne);
    });
    setTimeout(function() {
      var f = self.container.querySelectorAll('.profile-axis-fill');
      for (var i = 0; i < f.length; i++) f[i].style.width = f[i].getAttribute('data-w') + '%';
    }, 120);
    return bloc;
  };

  PiliersQuiz.prototype.verdictDe = function(joueur) {
    var r = this.profil(joueur);
    var cle = this.classe ? this.classe(r.pct, r.indice) : '';
    var v = this.verdicts[cle] || {};
    return {
      cle: cle, indice: r.indice, pct: r.pct,
      titre: this.prenom(v.title, joueur),
      texte: this.prenom(v.description, joueur),
      conseil: this.prenom(v.advice, joueur)
    };
  };

  PiliersQuiz.prototype.renderResults = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card');

    if (!this.duo) {
      var r = this.verdictDe(0);
      var haut = el('div', 'text-center');
      haut.appendChild(el('p', 'text-sm text-muted-foreground mb-1', this.labels.resultLabel || ''));
      var anneau = el('div', '');
      anneau.innerHTML = renderScoreRing(r.indice);
      haut.appendChild(anneau);
      haut.appendChild(el('h2', 'text-2xl font-bold mt-3 mb-5 quiz-reveal-enter', esc(r.titre)));
      wrap.appendChild(haut);
      wrap.appendChild(this.barres(r.pct));
      if (r.texte) wrap.appendChild(el('p', 'text-muted-foreground leading-relaxed mb-4 max-w-lg mx-auto text-center quiz-reveal-enter', r.texte));
      if (r.conseil) {
        var enc = el('div', 'text-sm text-foreground bg-primary/5 border border-primary/20 rounded-xl p-5 mt-4 text-left max-w-lg mx-auto quiz-reveal-enter');
        enc.innerHTML = '<strong class="block mb-2">' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + escRiche(r.conseil);
        wrap.appendChild(enc);
      }
      renderActionButtons(wrap, {
        share: { noms: nomsPartage(this), type: 'profil', verdict: r.titre },
        restart: function() { self.phase = 'setup'; self.render(); }
      });
      this.container.appendChild(wrap);
      smoothScroll(wrap, 'center');
      return;
    }

    wrap.appendChild(el('h2', 'text-2xl font-bold text-center mb-6', tg('result.quizResults', 'Résultats du quiz')));
    var grille = el('div', 'grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6');
    var res = [this.verdictDe(0), this.verdictDe(1)];
    for (var i = 0; i < 2; i++) {
      var carte = el('div', 'glass-card rounded-xl p-4 text-center');
      carte.appendChild(el('p', 'font-semibold mb-2', esc(this.joueurs[i])));
      var bague = el('div', '');
      bague.innerHTML = renderScoreRing(res[i].indice, 'sm');
      carte.appendChild(bague);
      carte.appendChild(el('p', 'font-bold mt-2 mb-3', esc(res[i].titre)));
      carte.appendChild(this.barres(res[i].pct, true));
      if (res[i].texte) carte.appendChild(el('p', 'text-sm text-muted-foreground text-left mt-3', res[i].texte));
      grille.appendChild(carte);
    }
    wrap.appendChild(grille);

    var ecart = Math.abs(res[0].indice - res[1].indice);
    var moyenne = Math.round((res[0].indice + res[1].indice) / 2);
    var cleCouple = ecart >= 20 ? 'ecart' : (moyenne >= 70 ? 'h' : (moyenne >= 45 ? 'm' : 'l'));
    var texteCouple = this.verdictsCouple[cleCouple];
    if (texteCouple) {
      var boite = el('div', 'glass-card rounded-xl p-5 text-center mb-4');
      boite.appendChild(el('h3', 'font-bold mb-2', tg('result.coupleVerdict', 'Verdict du couple')));
      boite.appendChild(el('p', 'text-muted-foreground', texteCouple));
      wrap.appendChild(boite);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: moyenne },
      restart: function() { self.phase = 'setup'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // CHARGE MENTALE
  // Les autres moteurs a deux joueurs mesurent l'accord : DuoMatchQuiz
  // compte les reponses identiques. Ici l'accord n'est que la moitie du
  // sujet. Une repartition peut etre tres desequilibree et parfaitement
  // vue des deux cotes, ou tres desequilibree et vue par une seule
  // personne. Ce sont deux situations differentes, et c'est la seconde
  // qui fait le sujet de la page.
  //
  // On mesure donc deux choses :
  //   - la repartition, sur un axe a cinq crans de -2 (toujours le
  //     joueur 1) a +2 (toujours le joueur 2) ;
  //   - l'ecart de perception, la distance entre les deux reponses
  //     donnees a la meme tache.
  // En solo il n'y a qu'une serie : on ne rend que la repartition, et on
  // le dit, plutot que d'inventer un ecart qui n'existe pas.
  // ═══════════════════════════════════════════════════════════
  function ChargeMentaleQuiz(config) {
    this.container = config.container;
    this.questions = config.questions;      // [{ id, dom }]
    this.prefix = config.prefix || 'chargeMentale';
    this.lang = config.lang || 'fr';
    this.duo = !!config.duo;
    this.domaines = config.domaines || [];  // [{ id, cle, color }]
    this.verdicts = config.verdicts || {};
    this.labels = config.labels || {};
    this.phase = 'setup';
    this.joueurs = ['', ''];
    this.courant = 0;
    this.currentQ = 0;
    this.reponses = [[], []];
    this.quizType = config.quizType || '';
    this.modeId = config.modeId || null;
    this.distance = !!config.distance && this.duo;
    this.questions = this.serie = alterne(this.questions, function (q) { return q.dom; });
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  ChargeMentaleQuiz.CRANS = [-2, -1, 0, 1, 2];

  ChargeMentaleQuiz.prototype.txt = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  // Les cinq reponses portent les prenoms saisis, elles ne peuvent donc pas
  // etre ecrites en dur dans gd.json. En solo la personne parle d'elle et de
  // son partenaire, en duo on nomme les deux joueurs.
  ChargeMentaleQuiz.prototype.options = function() {
    var a = this.joueurs[0], b = this.joueurs[1];
    var self = this;
    function rendre(cle, repli, nomA, nomB) {
      return String(self.txt(cle, repli))
        .replace(/\{\{a\}\}/g, nomA || '')
        .replace(/\{\{b\}\}/g, nomB || '');
    }
    if (!this.duo) {
      // En solo le prenom saisi est celui du partenaire, et il est range en
      // joueurs[1] : c'est l'autre bout de l'axe. Le lire dans joueurs[0],
      // vide a ce stade, affichait « Plutot » et « Toujours » sans nom.
      return [
        rendre('optToujoursMoi', 'Toujours moi'),
        rendre('optPlutotMoi', 'Plutôt moi'),
        rendre('optDeux', 'À deux, équitablement'),
        rendre('optPlutotAutre', 'Plutôt {{a}}', b),
        rendre('optToujoursAutre', 'Toujours {{a}}', b)
      ];
    }
    return [
      rendre('optToujoursA', 'Toujours {{a}}', a),
      rendre('optPlutotA', 'Plutôt {{a}}', a),
      rendre('optDeux', 'À deux, équitablement'),
      rendre('optPlutotB', 'Plutôt {{b}}', a, b),
      rendre('optToujoursB', 'Toujours {{b}}', a, b)
    ];
  };

  ChargeMentaleQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'playing') this.renderQuestion();
    else if (this.phase === 'results') this.renderResults();
  };

  ChargeMentaleQuiz.prototype.renderSetup = function() {
    var self = this;
    var corps = [], champs = [];
    if (this.duo) {
      // A deux : les deux cartes de prenoms communes aux tests a deux.
      var grille = el('div', 'quiz-setup-grid');
      [0, 1].forEach(function (idx) {
        var c = cartePrenom({ rang: idx, id: 'cm-nom-' + idx, maxLength: 30 });
        grille.appendChild(c.el);
        champs.push(c.champ);
      });
      corps.push(grille);
    } else {
      var bloc = el('div', 'quiz-setup-nom');
      var champ = el('input', 'input');
      champ.type = 'text';
      champ.placeholder = tg('playerSetup.firstName', 'Prénom');
      champ.maxLength = 30;
      champ.id = 'cm-nom-0';
      var lab = el('label', 'quiz-setup-nom-label', esc(this.txt('nomPartenaire', 'Prénom de votre partenaire')));
      lab.setAttribute('for', champ.id);
      bloc.appendChild(lab);
      bloc.appendChild(champ);
      corps.push(bloc);
      champs.push(champ);
    }

    var ecran = ecranDepart({
      icone: '🧠',
      titre: this.labels.introTitle || tg('playerSetup.readyForTest', 'Prêt pour le test ?'),
      corps: corps,
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() {
        for (var k = 0; k < champs.length; k++) {
          var v = champs[k].value.trim();
          if (!v) { champs[k].classList.add('input--erreur'); champs[k].focus(); return; }
          self.joueurs[k] = v;
        }
        // En solo le second prenom sert d'etiquette a l'autre bout de l'axe.
        if (!self.duo) { self.joueurs[1] = self.joueurs[0]; self.joueurs[0] = ''; }
        self.currentQ = 0;
        self.courant = 0;
        self.questions = self.serie;
        self.reponses = [[], []];
        nouvellePartie(self);
        self.phase = 'playing';
        self.render();
      }
    });
    if (this.distance) {
      ecran.ajoute(zoneDistancePour(this, { formulaire: corps, bouton: ecran.bouton, meta: ecran.meta }));
    }
    this.container.appendChild(ecran.wrap);
  };

  // A distance : les cinq reponses portent les deux prenoms, dans l'ordre
  // createur puis rejoignant, pareil sur les deux telephones.
  ChargeMentaleQuiz.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    var joueurs = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.joueurs = [joueurs[0].name, joueurs[1].name];
    this.courant = moi;
    this.phase = 'playing';
    new TourParTour({
      moteur: this, salon: salon, moi: moi, noms: this.joueurs.slice(),
      total: this.questions.length,
      question: function (idx) {
        var q = self.questions[idx];
        return {
          texte: self.txt('q' + q.id, ''),
          options: self.options().map(function (libelle, k) { return { id: k, texte: libelle }; })
        };
      },
      surFin: function (a, b) {
        self.reponses = [a, b].map(function (serie) {
          return serie.map(function (k) {
            var cran = ChargeMentaleQuiz.CRANS[Number(k)];
            return (typeof cran === 'number') ? cran : 0;
          });
        });
        self.phase = 'results';
        self.render();
      }
    });
  };

  ChargeMentaleQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    function cran(id) { return id === NSP ? null : ChargeMentaleQuiz.CRANS[+id]; }
    function choix(j) {
      var v = self.reponses[j][rang];
      return v === undefined ? undefined : v === null ? NSP : String(ChargeMentaleQuiz.CRANS.indexOf(v));
    }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: this.txt('q' + q.id, ''),
      options: this.options().map(function (libelle, i) { return { id: String(i), texte: libelle }; }),
      duo: this.duo ? this.joueurs.map(function (n) { return { name: n }; }) : null,
      choisi: this.duo ? [choix(0), choix(1)] : choix(0),
      passer: true,
      surReponse: function (a, b) {
        self.reponses[0][rang] = cran(a);
        if (self.duo) self.reponses[1][rang] = cran(b);
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  ChargeMentaleQuiz.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.reponses.forEach(function (r) { r.length = Math.min(r.length, n); });
  };
  ChargeMentaleQuiz.prototype.apercu = function() {
    var r = this.calcul();
    var moi = this.duo ? this.joueurs[0] : this.txt('partMoi', '');
    var v = this.verdicts[this.cleVerdict(r)] || {};
    return { pct: r.partA, titre: v.title || v.titre || moi || '' };
  };

  // ── Le calcul ────────────────────────────────────────────────────────
  // moyenne : position sur l'axe -2..+2, negative si le joueur 1 porte.
  // partA   : part de la charge portee par le joueur 1, en pourcentage.
  // ecart   : nombre de taches sur lesquelles les deux ne sont pas d'accord,
  //           et distance moyenne entre leurs reponses.
  ChargeMentaleQuiz.prototype.calcul = function() {
    var n = this.questions.length, self = this;
    var series = this.duo ? [this.reponses[0], this.reponses[1]] : [this.reponses[0]];
    var somme = 0, compte = 0;
    series.forEach(function(s) {
      for (var i = 0; i < n; i++) { if (typeof s[i] === 'number') { somme += s[i]; compte++; } }
    });
    var moyenne = compte ? somme / compte : 0;
    // -2 => le joueur 1 porte tout (100 %), +2 => il n'en porte rien (0 %).
    var partA = Math.round((1 - (moyenne + 2) / 4) * 100);

    var desaccords = 0, distance = 0, communes = 0, parTache = [];
    if (this.duo) {
      for (var i = 0; i < n; i++) {
        if (typeof this.reponses[0][i] !== 'number' || typeof this.reponses[1][i] !== 'number') continue;
        var d = Math.abs(this.reponses[0][i] - this.reponses[1][i]);
        communes++;
        if (d > 0) desaccords++;
        distance += d;
        parTache.push({ id: this.questions[i].id, d: d });
      }
      parTache.sort(function(x, y) { return y.d - x.d; });
    }

    // Repartition par domaine, pour les barres de l'ecran de resultat.
    var domaines = this.domaines.map(function(dom) {
      var s = 0, c = 0;
      self.questions.forEach(function(q, i) {
        if (q.dom !== dom.id) return;
        series.forEach(function(serie) { if (typeof serie[i] === 'number') { s += serie[i]; c++; } });
      });
      var m = c ? s / c : 0;
      return { id: dom.id, cle: dom.cle, color: dom.color,
               pct: Math.round((1 - (m + 2) / 4) * 100) };
    });

    return {
      partA: partA, partB: 100 - partA,
      desaccords: desaccords,
      // 0 = ils voient exactement la meme chose, 100 = ils sont a l'oppose.
      indiceEcart: this.duo ? Math.round((distance / ((communes || 1) * 4)) * 100) : null,
      top: parTache.slice(0, 3).filter(function(t) { return t.d > 0; }),
      domaines: domaines
    };
  };

  // Le verdict croise les deux mesures : une repartition desequilibree ne
  // dit pas la meme chose selon qu'elle est vue par les deux ou par une
  // seule personne.
  ChargeMentaleQuiz.prototype.cleVerdict = function(r) {
    var desequilibre = Math.abs(r.partA - 50) >= 15;
    if (!this.duo) return desequilibre ? 'soloDesequilibre' : 'soloEquilibre';
    var divergent = r.indiceEcart >= 20;
    if (!desequilibre && !divergent) return 'equipe';
    if (!desequilibre && divergent) return 'flou';
    if (desequilibre && !divergent) return 'assume';
    return 'invisible';
  };

  ChargeMentaleQuiz.prototype.renderResults = function() {
    var self = this;
    var r = this.calcul();
    var cle = this.cleVerdict(r);
    var v = this.verdicts[cle] || {};
    var nomA = this.duo ? this.joueurs[0] : this.txt('vous', 'Vous');
    var nomB = this.joueurs[1];
    function prenoms(t) {
      return String(t || '').replace(/\{\{a\}\}/g, nomA).replace(/\{\{b\}\}/g, nomB);
    }

    var wrap = el('div', 'quiz-engine quiz-result-card');
    var porteur = r.partA >= r.partB ? nomA : nomB;
    var partPorteur = Math.max(r.partA, r.partB);

    var hero = el('div', 'duo-result-hero duo-result-hero--' + (Math.abs(r.partA - 50) >= 15 ? 'low' : 'high'));
    hero.appendChild(el('div', 'duo-result-emoji', Math.abs(r.partA - 50) >= 15 ? '⚖️' : '🤝'));
    var ring = el('div', 'duo-result-ring');
    ring.innerHTML = renderScoreRing(partPorteur, null, false);
    hero.appendChild(ring);
    // « Vous porte 60 % de la charge » : en solo le porteur peut etre le
    // joueur lui-meme, et la phrase a la troisieme personne devient fausse
    // dans les cinq langues. Une formulation propre lui est reservee.
    var phrasePart = (!this.duo && porteur === nomA)
      ? this.txt('portePartVous', 'Vous portez {{n}} % de la charge')
      : String(this.txt('portePart', '{{p}} porte {{n}} % de la charge')).replace('{{p}}', porteur);
    hero.appendChild(el('div', 'duo-result-match',
      prenoms(phrasePart).replace('{{n}}', partPorteur)));
    if (v.title) hero.appendChild(el('h3', 'duo-result-title', esc(prenoms(v.title))));
    if (v.description) hero.appendChild(el('p', 'duo-result-desc', prenoms(v.description)));
    wrap.appendChild(hero);

    // La repartition, en une barre a deux couleurs.
    var barre = el('div', 'cm-repartition');
    barre.innerHTML =
      '<div class="cm-repartition-legende"><span>' + esc(nomA) + ' ' + r.partA + '%</span>' +
      '<span>' + esc(nomB) + ' ' + r.partB + '%</span></div>' +
      '<div class="cm-repartition-barre"><div class="cm-repartition-a" style="width:' + r.partA + '%"></div>' +
      '<div class="cm-repartition-b" style="width:' + r.partB + '%"></div></div>';
    wrap.appendChild(barre);

    // Une barre par domaine : la charge n'est presque jamais desequilibree
    // partout de la meme facon, et c'est utile de voir ou elle penche.
    var bloc = el('div', 'profile-breakdown max-w-md mx-auto mb-6');
    r.domaines.forEach(function(dom) {
      var ligne = el('div', 'profile-axis-row');
      ligne.innerHTML =
        '<div class="profile-axis-head"><span>' + esc(self.txt(dom.cle, dom.cle)) + '</span>' +
        '<span class="profile-axis-pct">' + dom.pct + '%</span></div>' +
        '<div class="profile-axis-bar"><div class="profile-axis-fill" data-w="' + dom.pct + '" style="width:0%;background:' + dom.color + '"></div></div>';
      bloc.appendChild(ligne);
    });
    wrap.appendChild(bloc);
    setTimeout(function() {
      var f = self.container.querySelectorAll('.profile-axis-fill');
      for (var i = 0; i < f.length; i++) f[i].style.width = f[i].getAttribute('data-w') + '%';
    }, 120);

    // Le coeur utile du test : les trois taches sur lesquelles les deux ne
    // sont pas d'accord. C'est ce dont il faut parler, et rien d'autre.
    if (this.duo && r.top.length) {
      var dis = el('div', 'cm-desaccords');
      dis.appendChild(el('h4', 'cm-desaccords-titre',
        this.txt('desaccordsTitre', 'Vos trois plus gros désaccords')));
      dis.appendChild(el('p', 'cm-desaccords-intro',
        this.txt('desaccordsIntro', '') .replace('{{n}}', r.desaccords)));
      var ul = el('ul', 'cm-desaccords-liste');
      r.top.forEach(function(t) {
        ul.appendChild(el('li', '', self.txt('q' + t.id, '')));
      });
      dis.appendChild(ul);
      wrap.appendChild(dis);
    }

    if (v.advice) {
      var conseil = el('div', 'duo-result-advice');
      conseil.innerHTML = '<strong>' + esc(tg('result.ourAdvice', 'Notre conseil')) + '</strong>' + prenoms(v.advice);
      wrap.appendChild(conseil);
    }

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: partPorteur, verdict: v.title ? prenoms(v.title) : '' },
      restart: function() { self.phase = 'setup'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // LES Z'AMOURS - TV game-show engine
  // Faithful to the France 2 show: one partner secretly answers, the
  // other guesses; dramatic reveal, animated TV scoreboard, alternating
  // rounds ("manches") + a 45-second speed FINALE for the jackpot.
  // Draws a fresh random subset from the full bank every game.
  // ═══════════════════════════════════════════════════════════
  function ZamoursQuiz(config) {
    this.container = config.container;
    this.pool = config.questions || [];
    this.prefix = config.prefix || 'zamours';
    this.lang = config.lang || 'fr';
    this.perGame = config.perGame || 14;
    this.MAIN = 8;                 // main "manches"
    this.FINAL_MAX = 6;            // finale questions
    this.finalTarget = 4;          // correct guesses needed for the jackpot
    this.finalDuration = 45;       // seconds
    this.players = [null, null];
    this.phase = 'setup';
    this._timer = null;
    this.render();
  }

  ZamoursQuiz.prototype._clearTimer = function () {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  };

  ZamoursQuiz.prototype.initGame = function () {
    var idx = [];
    for (var i = 0; i < this.pool.length; i++) idx.push(i);
    idx = shuffleArray(idx).slice(0, this.perGame);
    var mainN = Math.min(this.MAIN, idx.length);
    this.rounds = [];
    for (var r = 0; r < mainN; r++) {
      var pts = r === 0 ? 10 : (r === mainN - 1 ? 15 : 5);
      var g = r % 2;
      this.rounds.push({ qIdx: idx[r], guesser: g, target: g === 0 ? 1 : 0, pts: pts, guess: null, actual: null, correct: null });
    }
    this.finalRounds = [];
    for (var f = mainN; f < idx.length && this.finalRounds.length < this.FINAL_MAX; f++) {
      var fg = this.finalRounds.length % 2;
      this.finalRounds.push({ qIdx: idx[f], guesser: fg, target: fg === 0 ? 1 : 0, guess: null, actual: null, correct: null });
    }
    this.roundIdx = 0; this.score = 0; this.correct = 0;
    this.finalIdx = 0; this.finalCorrect = 0; this.finalWon = false; this.finalPlayed = false;
  };

  ZamoursQuiz.prototype.qText = function (q, targetName) {
    var t = tgd(this.prefix + '.q' + q.id, q.text) || q.text;
    return injecterPrenom(t, targetName);
  };
  ZamoursQuiz.prototype.optText = function (q, opt) {
    return tgd(this.prefix + '.q' + q.id + opt.id, opt.text) || opt.text;
  };

  ZamoursQuiz.prototype.render = function () {
    this._clearTimer();
    this.container.innerHTML = '';
    if (this.phase === 'results') { this.renderResults(); return; }
    var stage = el('div', 'zamours-stage');
    stage.innerHTML = '<span class="zamours-lights" aria-hidden="true"></span>';
    this.stage = stage;
    this.container.appendChild(stage);
    var p = this.phase;
    if (p === 'setup') this.renderSetup();
    else if (p === 'guess') this.renderTurn(false);
    else if (p === 'reveal') this.renderTurn(true);
    else if (p === 'verdict') this.renderVerdict();
    else if (p === 'finalIntro') this.renderFinalIntro();
    else if (p === 'finalGuess') this.renderFinalTurn(false);
    else if (p === 'finalReveal') this.renderFinalTurn(true);
    else if (p === 'finalResult') this.renderFinalResult();
    else if (p === 'results') this.renderResults();
  };

  // Big TV title lockup
  ZamoursQuiz.prototype._marquee = function () {
    return '<div class="zamours-logo"><span class="zamours-logo-heart">💛</span>'
      + '<span class="zamours-logo-text">Les Z’Amours</span></div>';
  };

  ZamoursQuiz.prototype._scoreboard = function (roundLabel) {
    var nameA = esc(this.players[0].name), nameB = esc(this.players[1].name);
    var sb = el('div', 'zamours-scoreboard');
    sb.innerHTML =
      '<div class="zamours-couple"><span class="zamours-couple-name zamours--p1">' + nameA + '</span>'
      + '<span class="zamours-couple-amp">&amp;</span>'
      + '<span class="zamours-couple-name zamours--p2">' + nameB + '</span></div>'
      + '<div class="zamours-score-pill"><span class="zamours-score-num">' + this.score + '</span>'
      + '<span class="zamours-score-lbl">pts</span></div>'
      + (roundLabel ? '<div class="zamours-round-lbl">' + roundLabel + '</div>' : '');
    return sb;
  };

  ZamoursQuiz.prototype.renderSetup = function () {
    var self = this, stage = this.stage;
    stage.classList.add('zamours-stage--intro');
    var wrap = el('div', 'zamours-panel animate-fade-in');
    wrap.innerHTML = this._marquee()
      + '<p class="zamours-tagline">L’un devine, l’autre révèle, le buzzer tranche&nbsp;!</p>';

    var form = el('div', 'zamours-setup-form');
    for (var i = 0; i < 2; i++) {
      var pc = el('div', 'zamours-input-card zamours--p' + (i + 1));
      pc.innerHTML = '<label class="zamours-input-lbl">' + (i === 0 ? 'Joueur 1' : 'Joueur 2') + '</label>';
      var input = el('input', 'zamours-input');
      input.type = 'text'; input.maxLength = 18;
      input.placeholder = i === 0 ? 'Ton prénom…' : 'Son prénom…';
      input.id = 'zamours-p' + i;
      pc.appendChild(input);
      form.appendChild(pc);
    }
    wrap.appendChild(form);

    var btn = el('button', 'zamours-btn zamours-btn--go', '🎬 Lancer la partie');
    btn.addEventListener('click', function () {
      var n1 = (document.getElementById('zamours-p0').value || '').trim() || 'Joueur 1';
      var n2 = (document.getElementById('zamours-p1').value || '').trim() || 'Joueur 2';
      self.players = [{ name: n1 }, { name: n2 }];
      self.initGame();
      self.phase = 'guess'; self.render();
    });
    wrap.appendChild(btn);
    stage.appendChild(wrap);
  };

  // Shared main-round screen. reveal=false → guesser predicts; reveal=true → target reveals.
  ZamoursQuiz.prototype.renderTurn = function (reveal) {
    var self = this;
    var round = this.rounds[this.roundIdx];
    var q = this.pool[round.qIdx];
    var guesser = this.players[round.guesser];
    var target = this.players[round.target];
    var actor = reveal ? target : guesser;
    var actorSide = reveal ? round.target : round.guesser;

    var wrap = el('div', 'zamours-panel zamours-question-enter');
    wrap.appendChild(this._scoreboard('Manche ' + (this.roundIdx + 1) + '/' + this.rounds.length
      + (round.pts === 15 ? ' &middot; BONUS ×15' : '')));

    var cue = el('div', 'zamours-cue zamours--p' + (actorSide + 1));
    if (reveal) {
      cue.innerHTML = '<span class="zamours-cue-pass">📱 Passe le téléphone à</span>'
        + '<span class="zamours-cue-name">' + esc(target.name) + '</span>'
        + '<span class="zamours-cue-sub">' + esc(guesser.name) + ', ne regarde pas ! 🙈</span>';
    } else {
      cue.innerHTML = '<span class="zamours-cue-pass">À toi de deviner</span>'
        + '<span class="zamours-cue-name">' + esc(guesser.name) + '</span>'
        + '<span class="zamours-cue-sub">Que va répondre <strong>' + esc(target.name) + '</strong> ?</span>';
    }
    wrap.appendChild(cue);

    wrap.appendChild(el('h3', 'zamours-question', esc(this.qText(q, target.name))));
    wrap.appendChild(this._options(q, function (opt) {
      if (reveal) {
        round.actual = opt.id;
        round.correct = (round.guess === opt.id);
        if (round.correct) { self.score += round.pts; self.correct++; }
        self.phase = 'verdict';
      } else {
        round.guess = opt.id;
        self.phase = 'reveal';
      }
      self.render();
    }));
    this.stage.appendChild(wrap);
  };

  // Build an options list; onPick(opt) fires after a short select animation.
  ZamoursQuiz.prototype._options = function (q, onPick) {
    var self = this;
    var box = el('div', 'zamours-options');
    var letters = ['A', 'B', 'C', 'D', 'E'];
    var done = false; // guard: a pick is final, ignore any further/duplicate taps
    q.options.forEach(function (opt, idx) {
      var b = el('button', 'zamours-opt');
      b.style.animationDelay = (idx * 55) + 'ms';
      b.innerHTML = '<span class="zamours-opt-letter">' + (letters[idx] || '') + '</span>'
        + '<span class="zamours-opt-text">' + esc(self.optText(q, opt)) + '</span>';
      b.addEventListener('click', function () {
        if (done) return; done = true;
        b.classList.add('is-picked');
        var sib = box.querySelectorAll('.zamours-opt');
        for (var s = 0; s < sib.length; s++) { sib[s].style.pointerEvents = 'none'; if (sib[s] !== b) sib[s].classList.add('is-dimmed'); }
        setTimeout(function () { onPick(opt); }, 300);
      });
      box.appendChild(b);
    });
    return box;
  };

  ZamoursQuiz.prototype.renderVerdict = function () {
    var self = this;
    var round = this.rounds[this.roundIdx];
    var q = this.pool[round.qIdx];
    var guesser = this.players[round.guesser];
    var target = this.players[round.target];
    var ok = round.correct;

    var wrap = el('div', 'zamours-panel zamours-verdict ' + (ok ? 'is-win' : 'is-miss'));
    wrap.appendChild(this._scoreboard(null));

    var badge = el('div', 'zamours-verdict-badge ' + (ok ? 'is-win' : 'is-miss'));
    badge.innerHTML = ok
      ? '<span class="zamours-verdict-emoji">🔔</span><span class="zamours-verdict-word">Dans le mille !</span><span class="zamours-verdict-pts">+' + round.pts + ' pts</span>'
      : '<span class="zamours-verdict-emoji">📛</span><span class="zamours-verdict-word">Raté&hellip;</span><span class="zamours-verdict-pts">+0</span>';
    wrap.appendChild(badge);
    if (ok) this._confetti(wrap);

    var gOpt = null, aOpt = null;
    q.options.forEach(function (o) { if (o.id === round.guess) gOpt = o; if (o.id === round.actual) aOpt = o; });
    var recap = el('div', 'zamours-recap');
    recap.innerHTML =
      '<div class="zamours-recap-row"><span class="zamours-recap-who zamours--p' + (round.guesser + 1) + '">' + esc(guesser.name) + ' a deviné</span>'
      + '<span class="zamours-recap-ans">' + esc(gOpt ? this.optText(q, gOpt) : '-') + '</span></div>'
      + '<div class="zamours-recap-row"><span class="zamours-recap-who zamours--p' + (round.target + 1) + '">' + esc(target.name) + ' a répondu</span>'
      + '<span class="zamours-recap-ans is-real">' + esc(aOpt ? this.optText(q, aOpt) : '-') + '</span></div>';
    wrap.appendChild(recap);

    var last = this.roundIdx + 1 >= this.rounds.length;
    var btn = el('button', 'zamours-btn', last ? '🏆 Passer à la FINALE' : 'Manche suivante →');
    btn.addEventListener('click', function () {
      if (last) { self.phase = 'finalIntro'; }
      else { self.roundIdx++; self.phase = 'guess'; }
      self.render();
    });
    wrap.appendChild(btn);
    this.stage.appendChild(wrap);
  };

  ZamoursQuiz.prototype.renderFinalIntro = function () {
    var self = this;
    var wrap = el('div', 'zamours-panel zamours-final-intro animate-fade-in');
    wrap.innerHTML = '<div class="zamours-final-badge">FINALE</div>'
      + '<h3 class="zamours-final-h">45 secondes pour décrocher le jackpot 🏆</h3>'
      + '<p class="zamours-final-p">Enchaînez les questions le plus vite possible. <strong>' + this.finalTarget
      + ' bonnes réponses</strong> avant la fin du chrono et vous partez (virtuellement) en week-end&nbsp;!</p>'
      + '<p class="zamours-final-mini">Score des manches : <strong>' + this.score + ' pts</strong></p>';
    if (!this.finalRounds || this.finalRounds.length === 0) {
      var skip = el('button', 'zamours-btn zamours-btn--go', 'Voir le résultat');
      skip.addEventListener('click', function () { self.phase = 'results'; self.render(); });
      wrap.appendChild(skip);
      this.stage.appendChild(wrap); return;
    }
    var btn = el('button', 'zamours-btn zamours-btn--go', '⏱️ C’est parti !');
    btn.addEventListener('click', function () {
      self.finalPlayed = true;
      self.finalEndTime = Date.now() + self.finalDuration * 1000;
      self.phase = 'finalGuess'; self.render();
    });
    wrap.appendChild(btn);
    this.stage.appendChild(wrap);
  };

  ZamoursQuiz.prototype.renderFinalTurn = function (reveal) {
    var self = this;
    if (this.finalIdx >= this.finalRounds.length) { this.phase = 'finalResult'; this.render(); return; }
    var round = this.finalRounds[this.finalIdx];
    var q = this.pool[round.qIdx];
    var guesser = this.players[round.guesser];
    var target = this.players[round.target];

    var wrap = el('div', 'zamours-panel zamours-final-play zamours-question-enter');

    var top = el('div', 'zamours-final-top');
    top.innerHTML = this._timerRingSVG()
      + '<div class="zamours-final-tally"><span class="zamours-final-tally-num">' + this.finalCorrect + '</span>'
      + '<span class="zamours-final-tally-lbl">/ ' + this.finalTarget + '</span></div>';
    wrap.appendChild(top);

    var actorSide = reveal ? round.target : round.guesser;
    var cue = el('div', 'zamours-cue zamours-cue--mini zamours--p' + (actorSide + 1));
    cue.innerHTML = reveal
      ? '<span class="zamours-cue-name">' + esc(target.name) + '</span><span class="zamours-cue-sub">ta vraie réponse, vite&nbsp;!</span>'
      : '<span class="zamours-cue-name">' + esc(guesser.name) + '</span><span class="zamours-cue-sub">devine pour ' + esc(target.name) + '</span>';
    wrap.appendChild(cue);

    wrap.appendChild(el('h3', 'zamours-question zamours-question--mini', esc(this.qText(q, target.name))));
    wrap.appendChild(this._options(q, function (opt) {
      if (reveal) {
        round.actual = opt.id;
        round.correct = (round.guess === opt.id);
        if (round.correct) self.finalCorrect++;
        self.finalIdx++;
        if (self.finalCorrect >= self.finalTarget) { self.finalWon = true; self.phase = 'finalResult'; }
        else if (self.finalIdx >= self.finalRounds.length) { self.phase = 'finalResult'; }
        else { self.phase = 'finalGuess'; }
      } else {
        round.guess = opt.id;
        self.phase = 'finalReveal';
      }
      self.render();
    }));
    this.stage.appendChild(wrap);
    this._startFinalTimer();
  };

  ZamoursQuiz.prototype._timerRingSVG = function () {
    var R = 34, C = 2 * Math.PI * R;
    return '<div class="zamours-timer"><svg viewBox="0 0 80 80" class="zamours-timer-svg">'
      + '<circle cx="40" cy="40" r="' + R + '" class="zamours-timer-track"/>'
      + '<circle cx="40" cy="40" r="' + R + '" class="zamours-timer-fill" '
      + 'style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:0"/></svg>'
      + '<span class="zamours-timer-num">' + this.finalDuration + '</span></div>';
  };

  ZamoursQuiz.prototype._startFinalTimer = function () {
    var self = this;
    var R = 34, C = 2 * Math.PI * R;
    var fill = this.stage.querySelector('.zamours-timer-fill');
    var num = this.stage.querySelector('.zamours-timer-num');
    var tick = function () {
      var remain = Math.max(0, self.finalEndTime - Date.now());
      var secs = Math.ceil(remain / 1000);
      if (num) { num.textContent = secs; if (secs <= 10) num.classList.add('is-urgent'); }
      if (fill) { var frac = remain / (self.finalDuration * 1000); fill.style.strokeDashoffset = ((1 - frac) * C).toFixed(1); }
      if (remain <= 0) { self._clearTimer(); self.phase = 'finalResult'; self.render(); }
    };
    tick();
    this._timer = setInterval(tick, 100);
  };

  ZamoursQuiz.prototype.renderFinalResult = function () {
    var self = this;
    var won = this.finalWon || this.finalCorrect >= this.finalTarget;
    var wrap = el('div', 'zamours-panel zamours-final-result animate-fade-in ' + (won ? 'is-win' : 'is-miss'));
    wrap.innerHTML = won
      ? '<div class="zamours-jackpot">🏆</div><h3 class="zamours-final-h">JACKPOT&nbsp;!</h3>'
        + '<p class="zamours-final-p">' + this.finalCorrect + ' bonnes réponses&nbsp;: vous décrochez le séjour en amoureux 🧳❤️</p>'
      : '<div class="zamours-jackpot">⏰</div><h3 class="zamours-final-h">Si près&nbsp;!</h3>'
        + '<p class="zamours-final-p">' + this.finalCorrect + '/' + this.finalTarget + ' bonnes réponses. Le séjour sera pour la prochaine&nbsp;!</p>';
    if (won) this._confetti(wrap);
    var btn = el('button', 'zamours-btn zamours-btn--go', 'Voir le score final →');
    btn.addEventListener('click', function () { self.phase = 'results'; self.render(); });
    wrap.appendChild(btn);
    this.stage.appendChild(wrap);
  };

  ZamoursQuiz.prototype._verdictTier = function () {
    var c = this.correct, n = this.rounds.length;
    var r = n ? c / n : 0;
    if (r >= 0.85) return { t: 'Couple en or 🥇', d: 'Vous vous connaissez par cœur. Les Z’Amours n’ont plus de secrets pour vous&nbsp;!' };
    if (r >= 0.6) return { t: 'Sacrée complicité 💞', d: 'Belle connexion&nbsp;: vous devinez presque tout l’un de l’autre.' };
    if (r >= 0.35) return { t: 'Encore des secrets 🤔', d: 'Vous vous connaissez bien, mais il reste de belles choses à découvrir.' };
    return { t: 'À la découverte 🌱', d: 'Le jeu ne fait que commencer&nbsp;: rejouez pour apprendre à mieux vous deviner&nbsp;!' };
  };

  ZamoursQuiz.prototype.renderResults = function () {
    var self = this;
    var tier = this._verdictTier();
    var wrap = el('div', 'quiz-engine zamours-results quiz-result-card');
    var jackpot = this.finalPlayed && (this.finalWon || this.finalCorrect >= this.finalTarget);

    // Self-contained dark "TV" hero so it stays readable once renderActionButtons
    // moves it into the light 2-column results layout.
    var hero = el('div', 'zamours-results-hero');
    hero.innerHTML = this._marquee()
      + '<div class="zamours-results-emoji">' + (jackpot ? '🏆' : '💛') + '</div>'
      + '<h2 class="zamours-results-title">' + esc(tier.t) + '</h2>'
      + '<p class="zamours-results-sub">' + tier.d + '</p>'
      + '<div class="zamours-results-stats">'
      + '<div class="zamours-stat"><span class="zamours-stat-num">' + this.score + '</span><span class="zamours-stat-lbl">points</span></div>'
      + '<div class="zamours-stat"><span class="zamours-stat-num">' + this.correct + '/' + this.rounds.length + '</span><span class="zamours-stat-lbl">bonnes manches</span></div>'
      + (this.finalPlayed ? '<div class="zamours-stat"><span class="zamours-stat-num">' + (jackpot ? '🏆' : this.finalCorrect + '/' + this.finalTarget) + '</span><span class="zamours-stat-lbl">finale</span></div>' : '')
      + '</div>'
      + '<p class="zamours-results-couple">Bravo <strong>' + esc(this.players[0].name) + '</strong> &amp; <strong>' + esc(this.players[1].name) + '</strong> !</p>';
    if (jackpot) this._confetti(hero);
    wrap.appendChild(hero);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', points: true, score: this.score },
      restart: function () { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  ZamoursQuiz.prototype._confetti = function (node) {
    var colors = ['#ff4d94', '#a855f7', '#ffd23f', '#22c55e', '#38bdf8'];
    var html = '<div class="confetti-container" aria-hidden="true">';
    for (var i = 0; i < 26; i++) {
      var tx = (Math.random() * 300 - 150).toFixed(0);
      var ty = (Math.random() * -220 - 60).toFixed(0);
      html += '<span class="confetti-dot" style="background:' + colors[i % colors.length]
        + ';--tx:' + tx + 'px;--ty:' + ty + 'px;animation-delay:' + (0.04 * i).toFixed(2) + 's"></span>';
    }
    html += '</div>';
    var c = el('div', 'zamours-confetti', html);
    node.appendChild(c);
  };

  // ══════════════════════════════════════════════════════════
  //  TentationQuiz - "Survivrez-vous à l'île de la tentation ?"
  //  Solo immersive run that mirrors the show's structure: a 12-day stay
  //  on the island, one tempting situation per day, punctuated by the
  //  ritual "feu de camp" (bonfire) every 4 days, then a final bonfire
  //  verdict. Every option carries 0..3 temptation points; the lower the
  //  total, the better you resisted.
  //  All UI copy comes from quizGames.json (tentation.*) so the skin works
  //  in the 5 languages the show actually airs in.
  // ══════════════════════════════════════════════════════════
  function TentationQuiz(config) {
    this.container = config.container;
    this.pool = config.questions || [];
    this.results = config.results || [];
    this.prefix = config.prefix || 'tentation';
    this.lang = config.lang || 'fr';
    this.days = Math.min(config.days || 12, this.pool.length);
    this.bonfireEvery = 4;              // ritual bonfire cadence, as on the show
    this.phase = 'setup';
    this.render();
  }

  TentationQuiz.prototype.tt = function (key, fallback) {
    return tg('tentation.' + key, fallback);
  };

  TentationQuiz.prototype.initStay = function () {
    // Les douze situations tirées au sort gardent l'ordre de la banque, qui
    // suit le séjour : l'arrivée, les feux de camp, la dernière soirée.
    // Mélangées, « Jour 1 » ou « Dernier feu de camp » tombaient n'importe
    // quel jour du séjour.
    this.deck = shuffleArray(this.pool.slice()).slice(0, this.days)
      .sort(function (a, b) { return a.id - b.id; });
    this.dayIdx = 0;
    this.score = 0;          // temptation points accumulated
    this.answers = [];
    this.maxScore = 0;
    for (var i = 0; i < this.deck.length; i++) {
      var best = 0;
      for (var j = 0; j < this.deck[i].options.length; j++) {
        if ((this.deck[i].options[j].points || 0) > best) best = this.deck[i].options[j].points || 0;
      }
      this.maxScore += best;
    }
  };

  // Le jour du séjour, « Jour 3/12 » dans le badge et « Jour 3 » au feu de
  // camp. Une langue qui dit le rang autrement (« 3日目 ») donne ses modèles,
  // {{n}} pour le jour et {{total}} pour la durée du séjour.
  TentationQuiz.prototype.jourBadge = function (n, total) {
    var modele = tgSi('tentation.jourSur');
    if (modele) return esc(modele).replace('{{n}}', '<strong>' + n + '</strong>').replace('{{total}}', total);
    return esc(this.tt('day', 'Jour')) + ' <strong>' + n + '</strong>/' + total;
  };
  TentationQuiz.prototype.jourSimple = function (n) {
    var modele = tgSi('tentation.jourN');
    if (modele) return esc(modele.replace('{{n}}', n));
    return esc(this.tt('day', 'Jour')) + ' ' + n;
  };

  TentationQuiz.prototype.qText = function (q) {
    var t = tgd(this.prefix + '.q' + q.id, q.text) || q.text;
    return String(t).replace(/\{\{name\}\}/g, this.partner || '');
  };
  TentationQuiz.prototype.optText = function (q, opt) {
    var t = tgd(this.prefix + '.q' + q.id + opt.id, opt.text) || opt.text;
    return String(t).replace(/\{\{name\}\}/g, this.partner || '');
  };

  TentationQuiz.prototype.render = function () {
    this.container.innerHTML = '';
    document.body.classList.remove('quiz-has-result');
    if (this.phase === 'results') { this.renderResults(); return; }
    var island = el('div', 'tentation-island');
    island.innerHTML =
      '<span class="tentation-sky" aria-hidden="true"></span>'
      + '<span class="tentation-moon" aria-hidden="true"></span>'
      + '<span class="tentation-sea" aria-hidden="true"></span>'
      + '<span class="tentation-palms" aria-hidden="true"></span>';
    this.island = island;
    this.container.appendChild(island);
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'day') this.renderDay();
    else if (this.phase === 'bonfire') this.renderBonfire();
  };

  TentationQuiz.prototype._logo = function () {
    return '<div class="tentation-logo">'
      + '<span class="tentation-logo-top">' + esc(this.tt('logoTop', "L'île de la")) + '</span>'
      + '<span class="tentation-logo-main">' + esc(this.tt('logoMain', 'TENTATION')) + '</span>'
      + '</div>';
  };

  // Small flame used both as decor and as the bonfire centrepiece.
  TentationQuiz.prototype._flame = function (cls) {
    return '<span class="tentation-flame ' + (cls || '') + '" aria-hidden="true">'
      + '<span class="tentation-flame-core"></span>'
      + '<span class="tentation-flame-glow"></span>'
      + '</span>';
  };

  TentationQuiz.prototype.renderSetup = function () {
    var self = this;
    this.island.classList.add('tentation-island--intro');
    var wrap = el('div', 'tentation-panel animate-fade-in');
    wrap.innerHTML = this._logo()
      + '<p class="tentation-tagline">' + esc(this.tt('tagline', '12 jours sur une île paradisiaque, entouré·e de tentations. Y résisterez-vous ?')) + '</p>';

    var form = el('div', 'tentation-setup-form');
    var fields = [
      { id: 'tentation-you', lbl: this.tt('yourName', 'Votre prénom'), ph: this.tt('yourNamePh', 'Ex : Camille') },
      { id: 'tentation-partner', lbl: this.tt('partnerName', 'Le prénom de votre partenaire'), ph: this.tt('partnerNamePh', 'Ex : Alex') }
    ];
    fields.forEach(function (f) {
      var card = el('div', 'tentation-input-card');
      card.innerHTML = '<label class="tentation-input-lbl" for="' + f.id + '">' + esc(f.lbl) + '</label>';
      var input = el('input', 'tentation-input');
      input.type = 'text'; input.maxLength = 18; input.id = f.id; input.placeholder = f.ph;
      card.appendChild(input);
      form.appendChild(card);
    });
    wrap.appendChild(form);

    var btn = el('button', 'tentation-btn tentation-btn--go', '🏝️ ' + esc(this.tt('start', 'Partir sur l\'île')));
    btn.addEventListener('click', function () {
      var you = (document.getElementById('tentation-you').value || '').trim();
      var partner = (document.getElementById('tentation-partner').value || '').trim();
      self.you = you || self.tt('defaultYou', 'Vous');
      // En japonais, le prénom tapé prend « さん » ; le mot générique
      // (« 恋人 ») n'en prend pas. Les autres langues n'ont pas ce suffixe.
      self.partner = partner ? partner + tgSi('tentation.suffixeNom') : self.tt('defaultPartner', 'votre partenaire');
      self.initStay();
      self.phase = 'day';
      self.render();
      smoothScroll(self.container, 'start');
    });
    wrap.appendChild(btn);
    this.island.appendChild(wrap);
  };

  // Day counter + resistance meter shown above each situation.
  TentationQuiz.prototype._hud = function () {
    var hud = el('div', 'tentation-hud');
    var pct = this.maxScore > 0 ? Math.round(100 - (this.score / this.maxScore) * 100) : 100;
    hud.innerHTML =
      '<div class="tentation-day-badge">' + this.jourBadge(this.dayIdx + 1, this.deck.length) + '</div>'
      + '<div class="tentation-meter" role="img" aria-label="' + esc(this.tt('resistance', 'Résistance')) + ' ' + pct + '%">'
      + '<span class="tentation-meter-fill" style="width:' + pct + '%"></span>'
      + '</div>'
      + '<div class="tentation-meter-lbl">' + esc(this.tt('resistance', 'Résistance')) + ' ' + pct + '%</div>';
    return hud;
  };

  TentationQuiz.prototype.renderDay = function () {
    var self = this;
    var q = this.deck[this.dayIdx];
    var wrap = el('div', 'tentation-panel tentation-panel--day animate-fade-in');
    wrap.appendChild(this._hud());

    var card = el('div', 'tentation-situation');
    card.innerHTML = '<span class="tentation-situation-tag">' + esc(this.tt('situation', 'La situation')) + '</span>'
      + '<h3 class="tentation-question">' + esc(this.qText(q)) + '</h3>';
    wrap.appendChild(card);

    var opts = el('div', 'tentation-options');
    q.options.forEach(function (opt, i) {
      var b = el('button', 'tentation-option');
      b.innerHTML = '<span class="tentation-option-letter">' + ['A', 'B', 'C', 'D', 'E'][i] + '</span>'
        + '<span class="tentation-option-text">' + esc(self.optText(q, opt)) + '</span>';
      b.style.animationDelay = (i * 70) + 'ms';
      b.addEventListener('click', function () {
        if (!answerLock(self)) return;
        if (wrap.dataset.done === '1') return;   // guard against double taps
        wrap.dataset.done = '1';
        b.classList.add('is-picked');
        var all = opts.querySelectorAll('.tentation-option');
        for (var k = 0; k < all.length; k++) { all[k].style.pointerEvents = 'none'; if (all[k] !== b) all[k].classList.add('is-dimmed'); }
        self.score += (opt.points || 0);
        self.answers.push({ id: q.id, points: opt.points || 0 });
        setTimeout(function () {
          var day = self.dayIdx + 1;
          if (day >= self.deck.length) { self.phase = 'bonfire'; self.isFinal = true; }
          else if (day % self.bonfireEvery === 0) { self.phase = 'bonfire'; self.isFinal = false; }
          else { self.dayIdx++; }
          self.render();
        }, 420);
      });
      opts.appendChild(b);
    });
    wrap.appendChild(opts);
    this.island.appendChild(wrap);
  };

  // The show's signature ritual: a night bonfire where the footage is revealed.
  TentationQuiz.prototype.renderBonfire = function () {
    var self = this;
    this.island.classList.add('tentation-island--night');
    var wrap = el('div', 'tentation-panel tentation-panel--bonfire animate-fade-in');

    // Temptation ratio so far → which reaction your partner has at the bonfire.
    var soFarMax = 0;
    for (var i = 0; i <= this.dayIdx && i < this.deck.length; i++) {
      var best = 0;
      for (var j = 0; j < this.deck[i].options.length; j++) {
        if ((this.deck[i].options[j].points || 0) > best) best = this.deck[i].options[j].points || 0;
      }
      soFarMax += best;
    }
    var ratio = soFarMax > 0 ? this.score / soFarMax : 0;
    var mood = ratio < 0.25 ? 'calm' : (ratio < 0.55 ? 'doubt' : 'burn');
    var moodCopy = {
      calm: this.tt('bonfireCalm', 'Les images tournent. {{name}} sourit : rien, dans ce que vous avez fait, ne l\'a blessé·e.'),
      doubt: this.tt('bonfireDoubt', 'Les images tournent. Le sourire de {{name}} se fige. Un doute vient de s\'installer.'),
      burn: this.tt('bonfireBurn', 'Les images tournent. {{name}} détourne le regard, les mâchoires serrées. Ça brûle.')
    }[mood];

    var isFinal = !!this.isFinal;
    wrap.innerHTML =
      '<div class="tentation-bonfire-head">'
      + '<span class="tentation-bonfire-kicker">' + esc(isFinal ? this.tt('finalBonfire', 'Dernier feu de camp') : this.tt('bonfire', 'Feu de camp')) + '</span>'
      + (isFinal ? '' : '<span class="tentation-bonfire-day">' + this.jourSimple(this.dayIdx + 1) + '</span>')
      + '</div>'
      + '<div class="tentation-fire">' + this._flame('tentation-flame--big') + '</div>'
      + '<p class="tentation-bonfire-text">' + esc(String(moodCopy).replace(/\{\{name\}\}/g, this.partner)) + '</p>';

    var btn = el('button', 'tentation-btn tentation-btn--fire');
    btn.innerHTML = isFinal
      ? '💔 ' + esc(this.tt('seeVerdict', 'Découvrir le verdict'))
      : '🔥 ' + esc(this.tt('continueStay', 'Continuer le séjour'));
    btn.addEventListener('click', function () {
      if (isFinal) { self.phase = 'results'; }
      else { self.dayIdx++; self.phase = 'day'; }
      self.isFinal = false;
      self.render();
      smoothScroll(self.container, 'start');
    });
    wrap.appendChild(btn);
    this.island.appendChild(wrap);
  };

  TentationQuiz.prototype.renderResults = function () {
    var self = this;
    var result = null;
    for (var i = 0; i < this.results.length; i++) {
      var r = this.results[i];
      if (this.score >= r.min && this.score <= r.max) { result = r; break; }
    }
    if (!result && this.results.length > 0) result = this.results[this.results.length - 1];
    var resistance = this.maxScore > 0 ? Math.round(100 - (this.score / this.maxScore) * 100) : 100;

    var wrap = el('div', 'quiz-engine tentation-results quiz-result-card');

    // Self-contained dark island hero: renderActionButtons moves these children
    // into the light 2-column layout, so the block must carry its own styling.
    var hero = el('div', 'tentation-results-hero');
    hero.innerHTML = this._logo()
      + '<div class="tentation-fire tentation-fire--result">' + this._flame('tentation-flame--big') + '</div>'
      + '<div class="tentation-results-ring"><span class="tentation-results-pct">' + resistance + '%</span>'
      + '<span class="tentation-results-ring-lbl">' + esc(this.tt('resistance', 'Résistance')) + '</span></div>'
      + '<h2 class="tentation-results-title">' + esc(result ? result.title : '') + '</h2>'
      + '<p class="tentation-results-sub">' + (result ? result.description : '') + '</p>'
      + (result && result.advice ? '<p class="tentation-results-advice">' + result.advice + '</p>' : '')
      + '<p class="tentation-results-couple">' + esc(this.tt('scoreLabel', 'Score de tentation')) + deuxPoints() + '<strong>'
      + this.score + '/' + this.maxScore + '</strong></p>';
    wrap.appendChild(hero);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'solo', pct: resistance },
      restart: function () { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // PARTY GAME - action ou verite a deux
  // On saisit les deux prenoms, puis a chaque tour le joueur designe choisit
  // lui-meme entre verite et action : c'est le principe du jeu, il ne subit
  // pas le tirage. Les cartes viennent d'un paquet unique par page (les deux
  // series de la page sont fusionnees) et ne se repetent pas tant que le
  // paquet n'est pas vide. Refuser fait tomber un gage. La partie s'arrete
  // quand les joueurs le decident.
  // ═══════════════════════════════════════════════════════════
  function PartyGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'jeu';
    this.lang = config.lang || 'fr';
    this.series = config.series || [];
    this.phase = 'setup';
    this.noms = ['', ''];
    this.piocheQ = [];
    this.piocheD = [];
    this.gages = [];
    this.carte = null;
    this.tour = 0;
    this.releves = 0;
    this.passes = 0;
    this.render();
  }

  // Lit toutes les cartes d'un type, toutes series confondues :
  // jeu.classique_q1, jeu.marrant_q1...
  PartyGame.prototype.cartes = function(type) {
    var out = [];
    for (var s = 0; s < this.series.length; s++) {
      for (var i = 1; i <= 60; i++) {
        var cle = this.prefix + '.' + this.series[s] + '_' + type + i;
        var t = tgd(cle, null);
        if (!t || t === cle) { if (i > 3) break; else continue; }
        out.push({ type: type, texte: t });
      }
    }
    return out;
  };

  PartyGame.prototype.joueur = function() {
    return this.noms[this.tour % 2] || tg('playerSetup.player' + (this.tour % 2 + 1), 'Joueur ' + (this.tour % 2 + 1));
  };

  PartyGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'choix') this.renderChoix();
    else if (this.phase === 'carte') this.renderCarte();
    else this.renderRecap();
  };

  PartyGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('party-nom');
    var ecran = ecranDepart({
      icone: '🎲',
      titre: tg('jeu.setupTitre', 'Qui joue ce soir ?'),
      corps: [grille],
      meta: pastilleLibre(this.cartes('q').length + this.cartes('d').length + this.cartes('g').length,
        tg('jeu.cartesMot', 'cartes')),
      bouton: tg('jeu.commencer', 'Commencer la partie'),
      onStart: function() {
        self.noms = [
          grille.querySelector('#party-nom1').value.trim() || tg('playerSetup.player1', 'Joueur 1'),
          grille.querySelector('#party-nom2').value.trim() || tg('playerSetup.player2', 'Joueur 2')
        ];
        self.piocheQ = shuffleArray(self.cartes('q'));
        self.piocheD = shuffleArray(self.cartes('d'));
        self.gages = self.cartes('g');
        if (!self.piocheQ.length && !self.piocheD.length) return;
        self.tour = 0; self.releves = 0; self.passes = 0;
        self.phase = 'choix';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  PartyGame.prototype.annonce = function() {
    var nom = this.joueur();
    var voyelle = /^[aeiouyàâäéèêëîïôöùûüh]/i.test(nom);
    var prefixe = voyelle ? tg('jeu.tourDeVoyelle', tg('jeu.tourDe', 'Au tour de')) : tg('jeu.tourDe', 'Au tour de');
    // Une langue qui met le prénom en tête (« ゆいさんの番 ») a une forme
    // entière, avec {{nom}}, lue en premier.
    var forme = tg('jeu.tourForme', '');
    if (forme.indexOf('{{nom}}') >= 0) return forme.replace('{{nom}}', nom);
    return /['\u2019]$/.test(prefixe) ? prefixe + nom : prefixe + ' ' + nom;
  };

  PartyGame.prototype.entete = function(wrap) {
    var self = this;
    var entete = el('div', 'party-entete');
    entete.innerHTML = badgeDeTour(this.joueur(), this.annonce(), this.tour) +
      '<button class="party-changer" type="button">' + esc(tg('jeu.arreter', 'Terminer la partie')) + '</button>';
    wrap.appendChild(entete);
    entete.querySelector('.party-changer').addEventListener('click', function() {
      self.phase = 'recap'; self.render();
    });
  };

  // Le joueur choisit lui-meme verite ou action.
  PartyGame.prototype.renderChoix = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-question-enter');
    this.entete(wrap);

    var demande = el('p', 'party-demande', tg('jeu.demande', 'Vérité ou action ?'));
    wrap.appendChild(demande);

    var choix = el('div', 'party-choix');
    [
      { type: 'q', emoji: '💬', cle: 'question' },
      { type: 'd', emoji: '🎯', cle: 'defi' }
    ].forEach(function(o) {
      var reste = o.type === 'q' ? self.piocheQ.length : self.piocheD.length;
      var b = el('button', 'party-choix-btn party-choix-btn--' + o.cle);
      b.type = 'button';
      b.innerHTML = '<span class="party-choix-emoji">' + o.emoji + '</span>' +
        '<span class="party-choix-nom">' + esc(tg('jeu.type_' + o.cle, o.cle)) + '</span>';
      if (!reste) b.disabled = true;
      b.addEventListener('click', function() { self.piocher(o.type); });
      choix.appendChild(b);
    });
    wrap.appendChild(choix);
    wrap.appendChild(el('p', 'party-compteur', (this.releves + this.passes) + espMots() + tg('jeu.cartes', 'cartes jouées')));
    this.container.appendChild(wrap);
  };

  PartyGame.prototype.piocher = function(type) {
    var pioche = type === 'q' ? this.piocheQ : this.piocheD;
    if (!pioche.length) {
      // paquet epuise : on le remelange pour que la partie ne bloque jamais
      if (type === 'q') { this.piocheQ = shuffleArray(this.cartes('q')); pioche = this.piocheQ; }
      else { this.piocheD = shuffleArray(this.cartes('d')); pioche = this.piocheD; }
    }
    this.carte = pioche.pop();
    if (!this.carte) return;
    this.phase = 'carte';
    this.render();
  };

  PartyGame.prototype.renderCarte = function() {
    var self = this;
    var c = this.carte;
    var wrap = el('div', 'quiz-engine quiz-question-enter');
    this.entete(wrap);

    var badge = c.type === 'q' ? { e: '💬', k: 'question' } : c.type === 'd' ? { e: '🎯', k: 'defi' } : { e: '😈', k: 'gage' };
    var carte = el('div', 'party-carte party-carte--' + badge.k);
    carte.innerHTML = '<span class="party-carte-type">' + badge.e + ' ' +
      esc(tg('jeu.type_' + badge.k, badge.k)) + '</span>' +
      '<p class="party-carte-texte">' + esc(c.texte) + '</p>';
    wrap.appendChild(carte);

    var actions = el('div', 'party-actions');
    if (c.type === 'g') {
      var fini = el('button', 'btn btn-cta btn-lg', tg('jeu.gageFait', 'Gage accompli !'));
      fini.addEventListener('click', function() { self.tourSuivant(); });
      actions.appendChild(fini);
    } else {
      var fait = el('button', 'btn btn-cta btn-lg', tg('jeu.fait', 'C\'est fait !'));
      fait.addEventListener('click', function() { self.releves++; self.tourSuivant(); });
      var passe = el('button', 'btn btn-outline btn-lg', tg('jeu.passe', 'Je passe'));
      passe.addEventListener('click', function() {
        self.passes++;
        if (!self.gages.length) { self.tourSuivant(); return; }
        self.carte = shuffleArray(self.gages.slice())[0];
        self.render();
      });
      actions.appendChild(fait);
      actions.appendChild(passe);
    }
    wrap.appendChild(actions);
    wrap.appendChild(el('p', 'party-compteur', (this.releves + this.passes) + espMots() + tg('jeu.cartes', 'cartes jouées')));
    this.container.appendChild(wrap);
  };

  PartyGame.prototype.tourSuivant = function() {
    var self = this;
    this.tour++;
    this.phase = 'choix';
    // Toutes les dix cartes, la pause (ecranPause, dans le socle).
    if (pauseDue(this, this.tour)) {
      ecranPause(this, this.tour, 'cartes', function() { self.render(); });
      return;
    }
    this.render();
  };

  PartyGame.prototype.renderRecap = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var total = this.releves + this.passes;
    wrap.appendChild(el('div', 'text-5xl mb-3', '🎉'));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-4', tg('jeu.recapTitre', 'Belle partie !')));
    wrap.appendChild(el('p', 'text-lg mb-2', esc(
      tg('jeu.recapTexte', 'Vous avez relevé {{releves}} cartes sur {{total}}.')
        .replace('{{releves}}', this.releves).replace('{{total}}', total))));
    if (this.passes > 0) {
      wrap.appendChild(el('p', 'text-muted-foreground mb-4', esc(
        tg('jeu.recapGages', '{{passes}} gage(s) au passage.').replace('{{passes}}', this.passes))));
    }
    var rejouer = el('button', 'btn btn-cta btn-lg mb-2', tg('jeu.rejouer', 'Rejouer'));
    rejouer.addEventListener('click', function() {
      self.piocheQ = shuffleArray(self.cartes('q'));
      self.piocheD = shuffleArray(self.cartes('d'));
      self.tour = 0; self.releves = 0; self.passes = 0;
      self.phase = 'choix'; self.render(); smoothScroll(self.container, 'start');
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'cartes', score: this.releves, total: total },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // WHEEL GAME - la roue des gages
  // Une roue a huit secteurs qu'on relance autant de fois qu'on veut. Chaque
  // secteur est une famille de gages ; le huitieme, surprise, pioche dans
  // toutes les autres. Un gage ne retombe pas tant que sa pioche n'est pas
  // vide. La partie n'a pas de fin : il n'y a que le bouton relancer.
  // ═══════════════════════════════════════════════════════════
  var ROUE_COULEURS = [
    '340 65% 62%', '270 45% 58%', '12 78% 56%', '190 60% 45%',
    '340 65% 72%', '270 45% 68%', '38 85% 55%', '160 50% 45%'
  ];

  function WheelGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'gageRoue';
    this.lang = config.lang || 'fr';
    this.secteurs = (config.segments || []).map(function(id, i) {
      return { id: id, couleur: ROUE_COULEURS[i % ROUE_COULEURS.length] };
    });
    // le dernier secteur pioche dans tous les autres
    this.secteurs.push({ id: 'surprise', couleur: ROUE_COULEURS[this.secteurs.length % ROUE_COULEURS.length], joker: true });
    this.pioches = {};
    this.gage = null;
    this.secteurTire = null;
    this.tours = 0;
    this.dernier = -1;
    this.enCours = false;
    this.angle = 0;
    this.render();
  }

  // Lit les gages d'une famille : gageRoue.bisou1, bisou2...
  WheelGame.prototype.lireFamille = function(id) {
    var out = [];
    for (var i = 1; i <= 40; i++) {
      var cle = this.prefix + '.' + id + i;
      var t = tgd(cle, null);
      if (!t || t === cle) { if (i > 2) break; else continue; }
      out.push(t);
    }
    return out;
  };

  WheelGame.prototype.piocher = function(id) {
    // La case surprise n'a pas de pioche a elle : elle emprunte celle d'une
    // famille reelle, sinon le meme gage pourrait tomber deux fois, une fois
    // par sa famille et une fois par le joker.
    if (id === 'surprise') {
      var reelles = this.secteurs.filter(function(s) { return !s.joker; });
      if (!reelles.length) return null;
      var dispo = reelles.filter(function(s) {
        return !this.pioches[s.id] || this.pioches[s.id].length;
      }, this);
      var choix = (dispo.length ? dispo : reelles)[Math.floor(Math.random() * (dispo.length ? dispo.length : reelles.length))];
      return this.piocher(choix.id);
    }
    if (!this.pioches[id] || !this.pioches[id].length) {
      this.pioches[id] = shuffleArray(this.lireFamille(id));
    }
    return this.pioches[id].pop() || null;
  };

  WheelGame.prototype.nom = function(id) {
    return tgd(this.prefix + '.seg_' + id, id);
  };

  WheelGame.prototype.svg = function() {
    var n = this.secteurs.length;
    var pas = 360 / n, cx = 100, cy = 100, r = 96;
    var pt = function(a, rayon) {
      var rad = (a - 90) * Math.PI / 180;
      return [(cx + rayon * Math.cos(rad)).toFixed(2), (cy + rayon * Math.sin(rad)).toFixed(2)];
    };
    var s = '<svg viewBox="0 0 200 200" class="roue-svg" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var a1 = i * pas, a2 = (i + 1) * pas, mid = a1 + pas / 2;
      var p1 = pt(a1, r), p2 = pt(a2, r);
      s += '<path d="M ' + cx + ' ' + cy + ' L ' + p1[0] + ' ' + p1[1] +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + p2[0] + ' ' + p2[1] + ' Z" fill="hsl(' + this.secteurs[i].couleur + ')"/>';
      // Libelles radiaux : ils partent du moyeu vers la jante. Sur la moitie
      // gauche de la roue, le secteur est tourne de plus de 180 degres et le
      // texte se retrouverait la tete en bas : on le retourne alors de 180 de
      // plus et on ancre par la fin, pour qu'il coure toujours vers la jante
      // tout en restant lisible.
      var yEmoji = cy - r * 0.82, yLabel = cy - r * 0.22;
      var retourne = mid > 180;
      s += '<g transform="rotate(' + mid.toFixed(2) + ' ' + cx + ' ' + cy + ')">' +
        '<text x="' + cx + '" y="' + yLabel.toFixed(2) + '" class="roue-label"' +
        ' text-anchor="' + (retourne ? 'end' : 'start') + '"' +
        ' transform="rotate(' + (retourne ? 90 : -90) + ' ' + cx + ' ' + yLabel.toFixed(2) + ')">' +
        esc(this.nom(this.secteurs[i].id)) + '</text>' +
        '<text x="' + cx + '" y="' + yEmoji.toFixed(2) + '" class="roue-emoji" text-anchor="middle" dominant-baseline="middle">' +
        esc(SECTEUR_EMOJIS[this.secteurs[i].id] || '🎁') + '</text></g>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="14" class="roue-moyeu"/></svg>';
    return s;
  };

  WheelGame.prototype.render = function() {
    var self = this;
    this.container.innerHTML = '';
    var wrap = el('div', 'quiz-engine roue-jeu animate-fade-in text-center');
    // La roue n'a pas de fin : le premier gage tire vaut partie jouee. On le
    // marque ici plutot qu'avec .quiz-result-card, dont le style ne convient
    // pas a un panneau qui se rejoue a chaque tour.
    if (this.gage) wrap.setAttribute('data-quiz-done', '1');

    var scene = el('div', 'roue-scene');
    scene.innerHTML = '<span class="roue-fleche" aria-hidden="true"></span>' +
      '<div class="roue-plateau">' + this.svg() + '</div>';
    wrap.appendChild(scene);

    // Un secteur est une famille, pas un gage : le nombre de gages le dit.
    var reelles = this.secteurs.filter(function(s) { return !s.joker; });
    var parFamille = reelles.length ? this.lireFamille(reelles[0].id).length : 0;
    if (parFamille > 1 && !this.tours) {
      wrap.appendChild(el('p', 'quiz-setup-meta roue-meta', pastilleLibre(reelles.length * parFamille, tg('pause.quoi_gages', 'gages'))));
    }

    var bouton = el('button', 'btn btn-cta btn-lg roue-bouton',
      this.tours === 0 ? tg('roue.lancer', 'Lancer la roue') : tg('roue.relancer', 'Relancer la roue'));
    bouton.type = 'button';
    wrap.appendChild(bouton);

    var zone = el('div', 'roue-resultat');
    zone.setAttribute('aria-live', 'polite');
    if (this.gage) {
      zone.innerHTML = '<span class="roue-resultat-famille">' +
        esc((SECTEUR_EMOJIS[this.secteurTire] || '🎁') + ' ' + this.nom(this.secteurTire)) + '</span>' +
        '<p class="roue-resultat-texte">' + esc(this.gage) + '</p>';
    } else {
      zone.innerHTML = '<p class="roue-invite">' + esc(tg('roue.intro', 'Appuyez sur le bouton : la roue choisit le gage à votre place.')) + '</p>';
    }
    wrap.appendChild(zone);

    if (this.tours > 0) {
      var compte = this.tours === 1
        ? tg('roue.compteur1', '1 gage tiré')
        : tg('roue.compteur', '{{n}} gages tirés').replace('{{n}}', this.tours);
      wrap.appendChild(el('p', 'roue-compteur', compte));
      // Pas de bloc « poursuivez avec » ici : la partie n'a pas de fin, il ne
      // faut pas transformer chaque tour en ecran de resultat.
      renderShareButton(wrap, { noms: nomsPartage(this), type: 'fun' });
    }

    this.container.appendChild(wrap);
    var plateau = wrap.querySelector('.roue-plateau');
    plateau.style.transform = 'rotate(' + this.angle + 'deg)';
    bouton.addEventListener('click', function() { self.lancer(plateau, bouton, zone); });
  };

  WheelGame.prototype.lancer = function(plateau, bouton, zone) {
    if (this.enCours) return;
    var self = this;
    // Tous les dix gages, la pause (ecranPause, dans le socle), au moment de
    // relancer ; « Continuer à jouer » remet la roue et la lance.
    if (pauseDue(this, this.tours)) {
      ecranPause(this, this.tours, 'gages', function() {
        self.render();
        var c = self.container;
        self.lancer(c.querySelector('.roue-plateau'), c.querySelector('.roue-bouton'), c.querySelector('.roue-resultat'));
      });
      return;
    }
    var n = this.secteurs.length, pas = 360 / n;

    // on evite de retomber deux fois de suite sur le meme secteur
    var k = Math.floor(Math.random() * n);
    if (n > 1 && k === this.dernier) k = (k + 1 + Math.floor(Math.random() * (n - 1))) % n;
    this.dernier = k;

    var gage = this.piocher(this.secteurs[k].id);
    if (!gage) return;

    var doux = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cible = 360 - (k * pas + pas / 2) + (Math.random() * (pas * 0.6) - pas * 0.3);
    var base = this.angle - (this.angle % 360);
    var fin = base + 360 * (doux ? 1 : 5) + cible;
    if (fin <= this.angle) fin += 360;

    this.enCours = true;
    bouton.disabled = true;
    bouton.textContent = tg('roue.enCours', 'La roue tourne...');
    zone.innerHTML = '';

    var duree = doux ? 400 : 4200;
    plateau.style.transition = 'transform ' + duree + 'ms cubic-bezier(0.16, 0.84, 0.28, 1)';
    // force le navigateur a prendre en compte l'angle courant avant d'animer
    void plateau.offsetWidth;
    plateau.style.transform = 'rotate(' + fin + 'deg)';

    window.setTimeout(function() {
      self.angle = fin;
      self.gage = gage;
      self.secteurTire = self.secteurs[k].id;
      self.tours++;
      self.enCours = false;
      self.render();
    }, duree + 60);
  };

  var SECTEUR_EMOJIS = {
    bisou: '💋', massage: '💆', show: '🎤', aveu: '🤫',
    grimace: '😜', photo: '📸', douceur: '🍫', surprise: '🎁'
  };

  // ═══════════════════════════════════════════════════════════
  // BOARD GAME - le plateau du couple
  // Le seul de nos jeux qui se gagne : deux figurines, un de, quarante cases
  // et une arrivee. Chaque case declenche une epreuve (verite, defi, verite
  // ou defi au choix, souvenir, duel) ou un coup de chance. Les cartes
  // viennent du paquet d'action ou verite, le plateau n'apporte que ses
  // souvenirs, ses duels et ses coups de chance.
  // Depuis octobre 2026, plus aucun gage impose : les quatre cases gage sont
  // devenues « action ou verite », ou celui qui joue choisit sa carte, et le
  // perdant choisit aussi la derniere a l'arrivee. Et la case chance ne fait
  // plus jamais reculer ni echanger les pions : un avis a une etoile venait
  // de quelqu'un renvoye six cases en arriere par un echange de place, sur
  // une case qui s'appelle « chance ».
  // ═══════════════════════════════════════════════════════════
  var PLATEAU_CASES = [
    'depart',   'verite', 'defi',     'souvenir', 'duel',
    'chance',   'verite', 'defi',     'choix',    'souvenir',
    'duel',     'verite', 'defi',     'chance',   'souvenir',
    'verite',   'duel',   'defi',     'choix',    'verite',
    'souvenir', 'defi',   'chance',   'verite',   'duel',
    'defi',     'souvenir', 'verite', 'choix',    'chance',
    'defi',     'duel',   'verite',   'souvenir', 'defi',
    'verite',   'choix',  'duel',     'souvenir', 'arrivee'
  ];
  // L'ordre de la legende et des regles.
  var PLATEAU_TYPES = ['verite', 'defi', 'duel', 'souvenir', 'choix', 'chance'];
  var PLATEAU_EMOJIS = {
    depart: '🚩', arrivee: '🏁', verite: '💬', defi: '🎯',
    choix: '🎭', souvenir: '💭', duel: '⚔️', chance: '🍀'
  };
  // Les coups de chance : tous font avancer ou rejouer. Le rattrapage amene
  // sur la case de l'autre quand on est derriere ; devant, il devient deux
  // cases de plus (voir ouvrirCase).
  var PLATEAU_CHANCES = [
    { id: 'avance3', pas: 3 },
    { id: 'avance2', pas: 2 },
    { id: 'avance1', pas: 1 },
    { id: 'rejoue', pas: 0, rejoue: true },
    { id: 'rattrape', pas: 0, rattrape: true }
  ];
  // Duree d'un pas de figurine : on la voit avancer, ou reculer, case par
  // case, plutot que glisser d'un trait a travers le plateau.
  var PLATEAU_PAS_MS = 210;
  // Hauteur du dessin d'une figurine, en pixels (la feuille de style la
  // redimensionne ensuite selon l'ecran).
  var PLATEAU_FIGURINE = 40;

  function BoardGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'plateau';
    this.prefixCartes = config.prefixCartes || 'actionVerite';
    this.lang = config.lang || 'fr';
    this.cases = PLATEAU_CASES;
    this.phase = 'setup';
    this.noms = ['', ''];
    this.genres = [null, null];
    this.persos = ['rose', 'violet'];
    this.pos = [0, 0];
    // La case ou chaque figurine est dessinee : pendant un deplacement elle
    // rattrape la vraie position pas a pas.
    this.affiche = [0, 0];
    this.tour = 0;
    this.tours = 0;
    this.de = null;
    this.epreuve = null;
    this.gagnant = null;
    this.piles = {};
    this.render();
  }

  // Lit une serie numerotee sous un prefixe : plateau.souvenir1, souvenir2...
  BoardGame.prototype.lire = function(prefixe, cle) {
    var out = [];
    for (var i = 1; i <= 60; i++) {
      var k = prefixe + '.' + cle + i;
      var t = tgd(k, null);
      if (!t || t === k) { if (i > 2) break; else continue; }
      out.push(t);
    }
    return out;
  };

  // Les cartes verite et defi viennent des deux series du jeu de cartes.
  BoardGame.prototype.lireCartes = function(type) {
    var out = [];
    var series = ['classique', 'marrant'];
    for (var s = 0; s < series.length; s++) {
      out = out.concat(this.lire(this.prefixCartes, series[s] + '_' + type));
    }
    return out;
  };

  BoardGame.prototype.piocher = function(type) {
    if (!this.piles[type] || !this.piles[type].length) {
      var source;
      if (type === 'verite') source = this.lireCartes('q');
      else if (type === 'defi') source = this.lireCartes('d');
      else source = this.lire(this.prefix, type);
      this.piles[type] = shuffleArray(source);
    }
    return this.piles[type].pop() || null;
  };

  BoardGame.prototype.joueur = function(i) {
    var n = typeof i === 'number' ? i : this.tour;
    return this.noms[n] || tg('playerSetup.player' + (n + 1), 'Joueur ' + (n + 1));
  };

  BoardGame.prototype.annonce = function() {
    var nom = this.joueur();
    var voyelle = /^[aeiouyàâäéèêëîïôöùûüh]/i.test(nom);
    var prefixe = voyelle ? tg('jeu.tourDeVoyelle', tg('jeu.tourDe', 'Au tour de')) : tg('jeu.tourDe', 'Au tour de');
    var forme = tg('jeu.tourForme', '');
    if (forme.indexOf('{{nom}}') >= 0) return forme.replace('{{nom}}', nom);
    return /['’]$/.test(prefixe) ? prefixe + nom : prefixe + ' ' + nom;
  };

  BoardGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'fin') this.renderFin();
    else this.renderPlateau();
  };

  BoardGame.prototype.renderSetup = function() {
    var self = this;
    // Le genre ne sert qu'a choisir la figurine (mascotteDe) : on ne le
    // demande que si les mascottes sont la, et personne n'est oblige de repondre.
    var grille = cartesDeuxJoueurs('plateau-nom', { genre: mascottesDispo() });
    var ecran = ecranDepart({
      icone: '🎲',
      titre: tg('plateau.setupTitre', 'Qui prend le départ ?'),
      corps: [grille],
      meta: pastilleMeta(this.cases.length, tg('plateau.casesMot', 'cases')),
      bouton: tg('plateau.commencer', 'Prendre le départ'),
      onStart: function() {
        self.noms = [
          grille.querySelector('#plateau-nom1').value.trim() || tg('playerSetup.player1', 'Joueur 1'),
          grille.querySelector('#plateau-nom2').value.trim() || tg('playerSetup.player2', 'Joueur 2')
        ];
        self.genres = grille.lireGenres ? grille.lireGenres() : [null, null];
        self.persos = [mascotteDe({ gender: self.genres[0] }, 0), mascotteDe({ gender: self.genres[1] }, 1)];
        self.pos = [0, 0]; self.affiche = [0, 0]; self.tour = 0; self.tours = 0;
        self.piles = {}; self.de = null; self.epreuve = null; self.gagnant = null;
        self.phase = 'jeu';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  BoardGame.prototype.renderPlateau = function() {
    var self = this;
    // Un rendu n'arrive qu'entre deux deplacements : les figurines sont la
    // ou sont vraiment les joueurs.
    this.affiche = [this.pos[0], this.pos[1]];
    var wrap = el('div', 'quiz-engine plateau-jeu');

    // barre de tour
    var entete = el('div', 'party-entete');
    // Le plateau se redessine a chaque tour : le libelle du bouton doit
    // repartir de l'etat reel du bloc, sinon il annonce « voir » alors que
    // les regles sont deja ouvertes.
    var blocRegles = document.getElementById('plateau-regles');
    var reglesOuvertes = !!blocRegles && !blocRegles.hasAttribute('hidden');
    entete.innerHTML = badgeDeTour(this.joueur(), this.annonce(), this.tour) +
      '<span class="party-entete-actions">' +
      (blocRegles ? '<button class="party-changer party-regles-btn" type="button" aria-expanded="' + (reglesOuvertes ? 'true' : 'false') +
        '" aria-controls="plateau-regles">' +
        esc(reglesOuvertes ? tg('plateau.reglesFermer', 'Masquer les règles') : tg('plateau.regles', 'Voir les règles')) + '</button>' : '') +
      '<button class="party-changer party-arreter-btn" type="button">' + esc(tg('plateau.abandonner', 'Arrêter la partie')) + '</button>' +
      '</span>';
    wrap.appendChild(entete);

    // plateau : cinq colonnes sur mobile, huit sur ecran large, sinon le
    // serpentin devient une colonne interminable a faire defiler.
    var cols = this.colonnes = window.innerWidth >= 640 ? 8 : 5;
    var scene = el('div', 'plateau-scene');
    // Le chemin : une bande qui relie les cases dans l'ordre du serpentin,
    // dessinee sous elles une fois les cases mesurees (placerPions).
    var chemin = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chemin.setAttribute('class', 'plateau-chemin');
    chemin.setAttribute('aria-hidden', 'true');
    chemin.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'polyline'));
    scene.appendChild(chemin);
    var grille = el('div', 'plateau-grille');
    grille.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    this.cases.forEach(function(type, i) {
      var ligne = Math.floor(i / cols);
      var col = ligne % 2 === 0 ? (i % cols) + 1 : cols - (i % cols);
      var c = el('div', 'plateau-case plateau-case--' + type);
      c.style.gridRow = String(ligne + 1);
      c.style.gridColumn = String(col);
      c.innerHTML = '<span class="plateau-case-emoji" aria-hidden="true">' + PLATEAU_EMOJIS[type] + '</span>' +
        '<span class="plateau-case-num">' + (i + 1) + '</span>';
      grille.appendChild(c);
    });
    scene.appendChild(grille);
    [0, 1].forEach(function(j) { scene.appendChild(self.figurine(j)); });
    wrap.appendChild(scene);

    // legende
    var legende = el('ul', 'plateau-legende');
    PLATEAU_TYPES.forEach(function(t) {
      var li = el('li', 'plateau-legende-item');
      li.innerHTML = '<span aria-hidden="true">' + PLATEAU_EMOJIS[t] + '</span> ' + esc(tgd(self.prefix + '.type_' + t, t));
      legende.appendChild(li);
    });
    wrap.appendChild(legende);

    if (this.phase === 'jeu') {
      var zone = el('div', 'plateau-action');
      var deAff = el('div', 'plateau-de', this.de ? String(this.de) : '?');
      zone.appendChild(deAff);
      var lancer = el('button', 'btn btn-cta btn-lg', tg('plateau.lancerDe', 'Lancer le dé'));
      lancer.type = 'button';
      lancer.addEventListener('click', function() { self.lancerDe(lancer, deAff); });
      zone.appendChild(lancer);
      wrap.appendChild(zone);
    } else {
      wrap.appendChild(this.carteEpreuve());
    }

    wrap.appendChild(el('p', 'party-compteur', tg('plateau.compteur', '{{n}} tours joués').replace('{{n}}', this.tours)));
    this.container.appendChild(wrap);

    var regles = wrap.querySelector('.party-regles-btn');
    if (regles) regles.addEventListener('click', function() { self.basculerRegles(regles); });
    var arret = wrap.querySelector('.party-arreter-btn');
    if (arret) arret.addEventListener('click', function() { self.phase = 'setup'; self.render(); });
    this.placerPions(true);
    this.suivreRedimensionnement();
  };

  // La figurine d'un joueur : sa mascotte sur un petit socle, celle de celui
  // qui joue respire doucement. Sans le module des mascottes, le pion rond a
  // l'initiale d'avant.
  BoardGame.prototype.figurine = function(j) {
    var fig = el('div', 'plateau-figurine plateau-figurine--' + (j + 1) + (j === this.tour ? ' plateau-figurine--actif' : ''));
    fig.title = this.joueur(j);
    if (mascottesDispo()) {
      fig.classList.add('plateau-figurine--' + this.persos[j]);
      fig.innerHTML = '<span class="plateau-figurine-socle"></span>' +
        '<span class="plateau-figurine-perso">' + mascotteSvg(this.persos[j], 'repos', PLATEAU_FIGURINE) + '</span>';
    } else {
      fig.classList.add('plateau-figurine--pion');
      fig.textContent = (this.noms[j] || '?').charAt(0).toUpperCase();
    }
    return fig;
  };

  BoardGame.prototype.poserPerso = function(fig, j, pose) {
    var span = fig.querySelector('.plateau-figurine-perso');
    if (span) span.innerHTML = mascotteSvg(this.persos[j], pose, PLATEAU_FIGURINE);
  };

  // Les regles sont deja ecrites et traduites dans la page : le bouton
  // devoile ce bloc au lieu d'en dupliquer une version dans le moteur.
  BoardGame.prototype.basculerRegles = function(bouton) {
    var bloc = document.getElementById('plateau-regles');
    if (!bloc) return;
    var ouvert = !bloc.hasAttribute('hidden');
    if (ouvert) { bloc.setAttribute('hidden', ''); }
    else { bloc.removeAttribute('hidden'); smoothScroll(bloc, 'start'); }
    bouton.textContent = ouvert ? tg('plateau.regles', 'Voir les règles')
                                : tg('plateau.reglesFermer', 'Masquer les règles');
    bouton.setAttribute('aria-expanded', ouvert ? 'false' : 'true');
  };

  // Les figurines et le chemin sont positionnes en pixels : il faut les
  // replacer quand la largeur change, et refaire le plateau si le nombre de
  // colonnes bascule.
  BoardGame.prototype.suivreRedimensionnement = function() {
    var self = this;
    if (this._resize) return;
    this._resize = function() {
      if (self.phase === 'setup' || self.phase === 'fin') return;
      var cols = window.innerWidth >= 640 ? 8 : 5;
      if (cols !== self.colonnes) self.render(); else self.placerPions(true);
    };
    window.addEventListener('resize', this._resize);
  };

  // Pose chaque figurine sur sa case affichee et trace le chemin.
  // immediat : sans glissement, pour une figurine qui vient d'etre recreee
  // par un rendu et doit apparaitre a sa place.
  BoardGame.prototype.placerPions = function(immediat) {
    var self = this;
    var grille = this.container.querySelector('.plateau-grille');
    if (!grille || !grille.children.length) return;
    var cases = grille.children;
    // Toute la geometrie est lue d'abord, puis tout est ecrit : une lecture
    // apres une ecriture force une mise en page complete.
    var centres = [];
    for (var i = 0; i < cases.length; i++) {
      centres.push([cases[i].offsetLeft + cases[i].offsetWidth / 2, cases[i].offsetTop + cases[i].offsetHeight / 2]);
    }
    var largeurCase = cases[0].offsetWidth;
    var largeurGrille = grille.offsetWidth, hauteurGrille = grille.offsetHeight;
    var figs = [0, 1].map(function(j) {
      var f = self.container.querySelector('.plateau-figurine--' + (j + 1));
      return f ? { el: f, w: f.offsetWidth, h: f.offsetHeight } : null;
    });
    var trace = this.container.querySelector('.plateau-chemin polyline');
    if (trace) {
      var svg = trace.ownerSVGElement;
      svg.setAttribute('viewBox', '0 0 ' + largeurGrille + ' ' + hauteurGrille);
      svg.setAttribute('preserveAspectRatio', 'none');
      trace.setAttribute('points', centres.map(function(c) { return Math.round(c[0]) + ',' + Math.round(c[1]); }).join(' '));
      trace.setAttribute('stroke-width', String(Math.max(8, Math.round(largeurCase * 0.5))));
    }
    // Deux figurines sur la meme case se cotoient sans se recouvrir ; une
    // figurine seule reste centree.
    var ensemble = this.affiche[0] === this.affiche[1];
    figs.forEach(function(f, j) {
      if (!f) return;
      var c = centres[Math.max(0, Math.min(self.affiche[j], centres.length - 1))];
      var ecart = ensemble ? (j === 0 ? -0.2 : 0.2) * largeurCase : 0;
      var dx = c[0] - f.w / 2 + ecart;
      // Les pieds un peu sous le centre de la case : la figurine parait
      // posee dessus plutot que flottante.
      var dy = c[1] - f.h * 0.72;
      if (immediat) f.el.style.transition = 'none';
      f.el.style.transform = 'translate(' + Math.round(dx) + 'px, ' + Math.round(dy) + 'px)';
      if (immediat) { void f.el.offsetWidth; f.el.style.transition = ''; }
    });
  };

  // Mene la figurine de j, case par case, jusqu'a sa vraie position, puis
  // appelle suite. Chaque pas est un petit saut vers la case voisine, et la
  // mascotte se tourne dans le sens de la marche : on la voit avancer, ou
  // reculer. Mouvement reduit : elle est posee directement.
  BoardGame.prototype.animerFigurine = function(j, suite) {
    var self = this;
    var cible = Math.max(0, Math.min(this.cases.length - 1, this.pos[j]));
    var fig = this.container.querySelector('.plateau-figurine--' + (j + 1));
    if (!fig || this.affiche[j] === cible) {
      this.affiche[j] = cible;
      this.placerPions();
      setTimeout(suite, 0);
      return;
    }
    if (prefersReducedMotion()) {
      this.affiche[j] = cible;
      this.placerPions(true);
      setTimeout(suite, 60);
      return;
    }
    var sens = cible > this.affiche[j] ? 1 : -1;
    var grille = this.container.querySelector('.plateau-grille');
    fig.classList.add('plateau-figurine--marche');
    this.poserPerso(fig, j, 'profil');
    var pas = function() {
      var avant = self.affiche[j], apres = avant + sens;
      // Tournee vers la gauche quand la case suivante est plus a gauche a
      // l'ecran : une ligne sur deux du serpentin, et tous les reculs.
      var ca = grille && grille.children[avant], cb = grille && grille.children[apres];
      if (ca && cb) fig.classList.toggle('plateau-figurine--gauche', cb.offsetLeft < ca.offsetLeft);
      self.affiche[j] = apres;
      self.placerPions();
      if (apres === cible) {
        setTimeout(function() {
          fig.classList.remove('plateau-figurine--marche');
          fig.classList.remove('plateau-figurine--gauche');
          self.poserPerso(fig, j, 'repos');
          suite();
        }, PLATEAU_PAS_MS + 80);
      } else {
        setTimeout(pas, PLATEAU_PAS_MS);
      }
    };
    pas();
  };

  // Pendant un deplacement la carte reste a l'ecran : sans cela, un deuxieme
  // clic sur « relevé » relancerait la resolution une fois le verrou expire.
  BoardGame.prototype.figerActions = function() {
    var b = this.container.querySelectorAll('.party-actions button, .party-choix button');
    for (var i = 0; i < b.length; i++) b[i].disabled = true;
  };

  // Un clic resolu verrouille brievement le plateau : sans cela un double-clic
  // valide deux fois la meme carte, ou relance le de a la place du joueur
  // suivant puisque le bouton reapparait au meme endroit.
  BoardGame.prototype.verrouille = function() {
    if (this._verrou) return true;
    var self = this;
    this._verrou = true;
    setTimeout(function() { self._verrou = false; }, 400);
    return false;
  };

  BoardGame.prototype.lancerDe = function(bouton, deAff) {
    var self = this;
    bouton.disabled = true;
    var doux = prefersReducedMotion();
    var valeur = 1 + Math.floor(Math.random() * 6);
    var tours = doux ? 0 : 8, n = 0;
    deAff.classList.add('plateau-de--roule');
    var timer = setInterval(function() {
      n++;
      deAff.textContent = String(1 + Math.floor(Math.random() * 6));
      if (n >= tours) {
        clearInterval(timer);
        deAff.textContent = String(valeur);
        deAff.classList.remove('plateau-de--roule');
        self.de = valeur;
        self.avancer(valeur);
      }
    }, doux ? 1 : 70);
  };

  BoardGame.prototype.avancer = function(pas) {
    var self = this;
    var j = this.tour;
    this.pos[j] = Math.max(0, Math.min(this.cases.length - 1, this.pos[j] + pas));
    this.animerFigurine(j, function() {
      if (self.pos[j] >= self.cases.length - 1) { self.gagnant = j; self.phase = 'fin'; self.render(); return; }
      self.ouvrirCase();
    });
  };

  BoardGame.prototype.ouvrirCase = function() {
    var type = this.cases[this.pos[this.tour]];
    if (type === 'chance') {
      var ev = PLATEAU_CHANCES[Math.floor(Math.random() * PLATEAU_CHANCES.length)];
      // Rattraper l'autre n'a de sens que derriere lui : devant, le coup de
      // chance devient deux cases de plus.
      if (ev.rattrape && this.pos[this.tour] >= this.pos[1 - this.tour]) ev = PLATEAU_CHANCES[1];
      this.epreuve = { type: 'chance', evenement: ev, texte: tgd(this.prefix + '.chance_' + ev.id, '') };
    } else if (type === 'choix') {
      // La carte n'est tiree qu'une fois le paquet choisi (carteEpreuve).
      this.epreuve = { type: 'choix' };
    } else {
      this.epreuve = { type: type, texte: this.piocher(type) };
    }
    this.phase = 'epreuve';
    this.render();
  };

  // La carte d'une epreuve : son type et son texte.
  BoardGame.prototype.carteTexte = function(type, texte) {
    var carte = el('div', 'party-carte party-carte--' + (type === 'defi' ? 'defi' : 'question'));
    carte.innerHTML = '<span class="party-carte-type">' + PLATEAU_EMOJIS[type] + ' ' +
      esc(tgd(this.prefix + '.type_' + type, type)) + '</span>' +
      '<p class="party-carte-texte">' + esc(texte || '') + '</p>';
    return carte;
  };

  // Les deux boutons « verite » / « defi », comme dans action ou verite.
  // surChoix recoit le type retenu.
  BoardGame.prototype.boutonsChoix = function(surChoix) {
    var self = this;
    var choix = el('div', 'party-choix');
    [{ type: 'verite', cle: 'question' }, { type: 'defi', cle: 'defi' }].forEach(function(o) {
      var b = el('button', 'party-choix-btn party-choix-btn--' + o.cle);
      b.type = 'button';
      b.innerHTML = '<span class="party-choix-emoji">' + PLATEAU_EMOJIS[o.type] + '</span>' +
        '<span class="party-choix-nom">' + esc(tgd(self.prefix + '.type_' + o.type, o.type)) + '</span>';
      b.addEventListener('click', function() { surChoix(o.type); });
      choix.appendChild(b);
    });
    return choix;
  };

  BoardGame.prototype.carteEpreuve = function() {
    var self = this;
    var e = this.epreuve;
    var bloc = el('div', 'plateau-epreuve');

    // La case au choix : d'abord « verite ou defi ? », puis la carte tiree
    // dans le paquet choisi, qui se joue comme n'importe quelle autre.
    if (e.type === 'choix') {
      var question = el('div', 'party-carte party-carte--choix');
      question.innerHTML = '<span class="party-carte-type">' + PLATEAU_EMOJIS.choix + ' ' +
        esc(tgd(this.prefix + '.type_choix', 'Action ou vérité')) + '</span>' +
        '<p class="party-carte-texte">' + esc(tg('plateau.choixTitre', 'Vérité ou défi ?')) + '</p>' +
        '<p class="plateau-choix-aide">' + esc(tg('plateau.choixDesc', '')) + '</p>';
      bloc.appendChild(question);
      bloc.appendChild(this.boutonsChoix(function(type) {
        if (self.verrouille()) return;
        self.epreuve = { type: type, texte: self.piocher(type), choisi: true };
        self.render();
      }));
      return bloc;
    }

    bloc.appendChild(this.carteTexte(e.type, e.texte));

    var actions = el('div', 'party-actions');
    if (e.type === 'chance') {
      var ok = el('button', 'btn btn-cta btn-lg', tg('plateau.ok', 'Compris !'));
      ok.addEventListener('click', function() { self.appliquerChance(e.evenement); });
      actions.appendChild(ok);
    } else if (e.type === 'duel') {
      var accord = el('button', 'btn btn-cta btn-lg', tg('plateau.dAccord', 'On est d\'accord'));
      accord.addEventListener('click', function() { self.finTour(2); });
      var desaccord = el('button', 'btn btn-outline btn-lg', tg('plateau.pasDAccord', 'Pas d\'accord'));
      desaccord.addEventListener('click', function() { self.finTour(0); });
      actions.appendChild(accord);
      actions.appendChild(desaccord);
    } else {
      var fait = el('button', 'btn btn-cta btn-lg', tg('plateau.releve', 'Relevé, j\'avance'));
      fait.addEventListener('click', function() { self.finTour(1); });
      var passe = el('button', 'btn btn-outline btn-lg', tg('plateau.refuse', 'Je passe, je recule'));
      passe.addEventListener('click', function() { self.finTour(-1); });
      actions.appendChild(fait);
      actions.appendChild(passe);
    }
    bloc.appendChild(actions);
    return bloc;
  };

  BoardGame.prototype.appliquerChance = function(ev) {
    if (this.verrouille()) return;
    var self = this;
    var j = this.tour;
    if (ev.rattrape) this.pos[j] = this.pos[1 - j];
    else if (ev.pas) this.pos[j] = Math.max(0, Math.min(this.cases.length - 1, this.pos[j] + ev.pas));
    this.tours++;
    this.figerActions();
    this.animerFigurine(j, function() {
      if (self.pos[j] >= self.cases.length - 1) { self.gagnant = j; self.phase = 'fin'; self.render(); return; }
      if (!ev.rejoue) self.tour = 1 - self.tour;
      self.de = null;
      self.phase = 'jeu';
      self.render();
    });
  };

  // bonus : nombre de cases gagnees (ou perdues) une fois l'epreuve resolue.
  // La figurine finit de bouger tant que c'est encore le tour de celui qui
  // joue : le passage de main n'arrive qu'apres.
  BoardGame.prototype.finTour = function(bonus) {
    if (this.verrouille()) return;
    var self = this;
    var j = this.tour;
    if (bonus) this.pos[j] = Math.max(0, Math.min(this.cases.length - 1, this.pos[j] + bonus));
    this.tours++;
    this.figerActions();
    this.animerFigurine(j, function() {
      if (self.pos[j] >= self.cases.length - 1) { self.gagnant = j; self.phase = 'fin'; self.render(); return; }
      self.tour = 1 - self.tour;
      self.de = null;
      self.phase = 'jeu';
      self.render();
    });
  };

  BoardGame.prototype.renderFin = function() {
    var self = this;
    var g = this.gagnant, p = 1 - this.gagnant;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    // Les deux figurines autour du trophee, dans l'ordre des joueurs : le
    // gagnant saute de joie, le perdant boude.
    var trophee = el('div', 'plateau-fin-trophee');
    trophee.innerHTML = feteAutour('<div class="plateau-fin-coupe">🏆</div>', this.persos,
      [g === 0 ? 'joie' : 'boude', g === 1 ? 'joie' : 'boude']);
    wrap.appendChild(trophee);
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(
      tg('plateau.victoire', '{{nom}} gagne la partie !').replace('{{nom}}', this.joueur(g)))));
    wrap.appendChild(el('p', 'text-lg mb-4', esc(
      tg('plateau.victoireTexte', 'Arrivée atteinte en {{n}} tours.').replace('{{n}}', this.tours))));

    // Le dernier mot revient au perdant : une verite ou un defi, a son
    // choix, que le gagnant lui lit. Plus de gage tire au sort.
    var fin = el('div', 'plateau-fin-choix');
    fin.appendChild(el('p', 'party-demande', esc(
      tg('plateau.finChoix', '{{nom}} a perdu : vérité ou défi ?').replace('{{nom}}', this.joueur(p)))));
    fin.appendChild(el('p', 'plateau-choix-aide', esc(tg('plateau.finChoixDesc', ''))));
    fin.appendChild(this.boutonsChoix(function(type) {
      var texte = self.piocher(type);
      fin.innerHTML = '';
      fin.appendChild(self.carteTexte(type, texte));
    }));
    wrap.appendChild(fin);

    var rejouer = el('button', 'btn btn-cta btn-lg mt-6 mb-2', tg('jeu.rejouer', 'Rejouer'));
    rejouer.addEventListener('click', function() {
      self.pos = [0, 0]; self.affiche = [0, 0]; self.tour = 0; self.tours = 0; self.piles = {};
      self.de = null; self.epreuve = null; self.gagnant = null;
      self.phase = 'jeu'; self.render(); smoothScroll(self.container, 'start');
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'plateau', nom: this.joueur(g), score: this.tours },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ─── Qui de nous deux ─────────────────────────────────────
  // Chacun vote en secret sur son tour, puis les deux votes sont reveles
  // ensemble : le jeu mesure a quel point vous vous voyez pareil.
  var QDN_THEMES = [
    { id: 'quotidien', emoji: '🏠' },
    { id: 'amour',     emoji: '💗' },
    { id: 'caractere', emoji: '🎭' },
    { id: 'drole',     emoji: '😄' }
  ];
  // Vingt questions, cinq par thème, avec un premier résultat à dix.
  var QDN_MANCHES = 20;

  // Un vote vaut 0 ou 1 (le joueur designe), NSP quand on ne sait pas, et null
  // tant que personne n'a repondu.
  var QDN_NSP = -1;

  function DuoVoteGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'quiDeNous';
    this.lang = config.lang || 'fr';
    this.phase = 'setup';
    // « secret » : chacun vote de son cote, on revele en meme temps.
    // « ensemble » : on designe quelqu'un a voix haute, sans se cacher.
    this.mode = 'secret';
    this.noms = ['', ''];
    this.manches = [];
    this.idx = 0;
    this.votes = [null, null];
    this.accords = 0;
    this.serie = 0;
    this.meilleureSerie = 0;
    this.designations = [0, 0];   // combien de fois chacun a été désigné
    this.debatsGagnes = 0;        // désaccords que le débat a tranchés
    this.historique = [];
    this.minuteurs = [];
    this.quizType = config.quizType || '';
    this.distance = !!config.distance;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  DuoVoteGame.prototype.doux = function() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  // Tous les minuteurs sont traces : un retour au menu en plein decompte ne
  // doit pas faire surgir l'ecran suivant par-dessus.
  DuoVoteGame.prototype.attendre = function(ms, fn) {
    var self = this;
    var id = setTimeout(function() {
      self.minuteurs = self.minuteurs.filter(function(x) { return x !== id; });
      fn();
    }, this.doux() ? Math.min(ms, 120) : ms);
    this.minuteurs.push(id);
  };

  DuoVoteGame.prototype.stopper = function() {
    this.minuteurs.forEach(clearTimeout);
    this.minuteurs = [];
  };

  DuoVoteGame.prototype.lireTheme = function(id) {
    var out = [];
    // Un numero par question, stable d'un telephone a l'autre : c'est lui
    // que le createur d'une partie a distance envoie au rejoignant.
    var rang = 0;
    for (var r = 0; r < QDN_THEMES.length; r++) if (QDN_THEMES[r].id === id) rang = r;
    for (var i = 1; i <= 40; i++) {
      var k = this.prefix + '.' + id + i;
      var t = tgd(k, null);
      if (!t || t === k) { if (i > 2) break; else continue; }
      out.push({ theme: id, texte: t, num: (rang + 1) * 100 + i });
    }
    return out;
  };

  // Une partie pioche autant de manches dans chaque theme : personne ne tombe
  // sur douze questions coquines d'affilee.
  DuoVoteGame.prototype.tirerManches = function() {
    var parTheme = Math.ceil(QDN_MANCHES / QDN_THEMES.length);
    var lot = [];
    QDN_THEMES.forEach(function(th) {
      lot = lot.concat(shuffleArray(this.lireTheme(th.id)).slice(0, parTheme));
    }, this);
    this.manches = alterne(lot, function (m) { return m.theme; }).slice(0, QDN_MANCHES);
  };

  DuoVoteGame.prototype.joueur = function(i) {
    return this.noms[i] || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1));
  };

  DuoVoteGame.prototype.emojiTheme = function(id) {
    for (var i = 0; i < QDN_THEMES.length; i++) if (QDN_THEMES[i].id === id) return QDN_THEMES[i].emoji;
    return '💬';
  };

  DuoVoteGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'fin') this.renderFin();
    else this.renderVote();
  };

  DuoVoteGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('qdn-nom');
    var ecran = ecranDepart({
      icone: '👀',
      titre: tg('quiDeNous.setupTitre', 'Qui de nous deux ?'),
      corps: [grille],
      meta: pastilleMeta(QDN_MANCHES, null, dureeEstimee(QDN_MANCHES, 9), this),
      bouton: tg('quiDeNous.commencer', 'On commence !'),
      onStart: function() {
        self.noms = [
          grille.querySelector('#qdn-nom1').value.trim() || tg('playerSetup.player1', 'Joueur 1'),
          grille.querySelector('#qdn-nom2').value.trim() || tg('playerSetup.player2', 'Joueur 2')
        ];
        self.nouvellePartie();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta }));
    this.container.appendChild(ecran.wrap);
  };

  // A distance c'est le vote secret, sans se passer le telephone : chacun
  // designe sur son ecran, la revelation est commune. Pas de debat a
  // distance : un desaccord reste dans la liste « a reparler ensemble ».
  DuoVoteGame.prototype.idsDepart = function () {
    this.tirerManches();
    return this.manches.map(function (m) { return m.num; });
  };
  DuoVoteGame.prototype.appliquerTirage = function (ids) {
    var self = this, parNum = {};
    QDN_THEMES.forEach(function (th) { self.lireTheme(th.id).forEach(function (m) { parNum[m.num] = m; }); });
    var liste = [];
    for (var i = 0; i < ids.length; i++) if (parNum[ids[i]]) liste.push(parNum[ids[i]]);
    if (!liste.length || liste.length !== ids.length) return false;
    this.manches = liste;
    return true;
  };
  DuoVoteGame.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    var joueurs = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.stopper();
    this.noms = [joueurs[0].name, joueurs[1].name];
    this.mode = 'secret';
    this.aDistance = true;
    this.idx = 0; this.votes = [null, null]; this.tour = 0;
    this.accords = 0; this.serie = 0; this.meilleureSerie = 0;
    this.designations = [0, 0]; this.debatsGagnes = 0;
    this.historique = [];
    this.phase = 'vote';
    var total = this.manches.length;
    new TourParTour({
      moteur: this, salon: salon, moi: moi, noms: this.noms.slice(),
      total: total,
      question: function (idx) {
        var m = self.manches[idx];
        return {
          sur: self.emojiTheme(m.theme) + ' ' + tgd(self.prefix + '.theme_' + m.theme, m.theme),
          texte: tg('quiDeNous.amorce', 'Qui de vous deux…') + espMots() + m.texte,
          options: [
            { id: 0, texte: self.joueur(0) },
            { id: 1, texte: self.joueur(1) },
            { id: QDN_NSP, texte: tg('quiDeNous.nsp', 'On ne sait pas') }
          ]
        };
      },
      progression: function (idx) {
        return tg('quiDeNous.manche', 'Manche {{n}} / {{total}}').replace('{{n}}', idx + 1).replace('{{total}}', total);
      },
      surFin: function (a, b) {
        for (var i = 0; i < total; i++) {
          var m = self.manches[i];
          var votes = [Number(a[i]), Number(b[i])];
          var passe = isNaN(votes[0]) || isNaN(votes[1]) || votes[0] === QDN_NSP || votes[1] === QDN_NSP;
          var accord = !passe && votes[0] === votes[1];
          self.historique[i] = { texte: m.texte, theme: m.theme, votes: votes, accord: accord, passe: passe, tranche: accord ? null : false };
          if (accord) {
            self.accords++;
            self.serie++;
            if (self.serie > self.meilleureSerie) self.meilleureSerie = self.serie;
            if (votes[0] >= 0) self.designations[votes[0]]++;
          } else if (!passe) self.serie = 0;
        }
        self.idx = total;
        self.phase = 'fin';
        self.render();
      }
    });
  };

  DuoVoteGame.prototype.nouvellePartie = function() {
    this.stopper();
    this.tirerManches();
    this.idx = 0; this.votes = [null, null];
    this.accords = 0; this.serie = 0; this.meilleureSerie = 0;
    this.designations = [0, 0]; this.debatsGagnes = 0;
    this.historique = [];
    nouvellePartie(this);
    this.phase = 'vote';
    this.render();
    smoothScroll(this.container, 'start');
  };

  // Les deux votent sur le même écran (24 décembre 2026) : le premier vote
  // reste caché, le second le découvre en votant. Le compte à rebours, l'écran
  // de révélation, celui du débat et le passage du téléphone sont partis.
  DuoVoteGame.prototype.renderVote = function() {
    var self = this;
    var rang = this.idx;
    var m = this.manches[rang];
    var h = this.historique[rang];
    function choix(j) { return h ? (h.votes[j] === QDN_NSP ? NSP : String(h.votes[j])) : undefined; }
    ecranQuestion(this, {
      rang: rang, total: this.manches.length,
      sur: this.emojiTheme(m.theme) + ' ' + tg('quiDeNous.amorce', 'Qui de vous deux…'),
      texte: m.texte,
      options: [{ id: '0', texte: this.joueur(0) }, { id: '1', texte: this.joueur(1) }],
      duo: [{ name: this.joueur(0) }, { name: this.joueur(1) }],
      cache: true, passer: true,
      choisi: [choix(0), choix(1)],
      surReponse: function (a, b) {
        var votes = [a, b].map(function (v) { return v === NSP ? QDN_NSP : +v; });
        var passe = votes[0] === QDN_NSP || votes[1] === QDN_NSP;
        self.historique[rang] = { texte: m.texte, theme: m.theme, votes: votes, passe: passe, accord: !passe && votes[0] === votes[1], tranche: false };
        questionSuivante(self, rang, self.manches.length,
          function () { self.idx = rang + 1; self.render(); },
          function () { self.compteTout(); self.phase = 'fin'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.idx = rang - 1; self.render(); } : null
    });
  };
  DuoVoteGame.prototype.compteTout = function() {
    var self = this;
    this.accords = 0; this.serie = 0; this.meilleureSerie = 0; this.designations = [0, 0];
    this.historique.forEach(function (h) {
      if (!h) return;
      if (h.accord) {
        self.accords++; self.serie++;
        self.meilleureSerie = Math.max(self.meilleureSerie, self.serie);
        self.designations[h.votes[0]]++;
      } else if (!h.passe) self.serie = 0;
    });
  };
  DuoVoteGame.prototype.arrete = function(n) { this.manches = this.manches.slice(0, n); this.historique.length = n; };
  DuoVoteGame.prototype.apercu = function() {
    this.compteTout();
    var jouees = this.historique.filter(function (h) { return h && !h.passe; }).length;
    return { pct: jouees ? Math.round(this.accords / jouees * 100) : 0, titre: tg('quiDeNous.finTitre', 'Votre score d\'harmonie') };
  };

  DuoVoteGame.prototype.renderFin = function() {
    var self = this;
    var ensemble = this.mode === 'ensemble';
    // Les manches mises de cote ne comptent pas contre vous : le score se
    // calcule sur celles ou quelqu'un a bien ete designe.
    var jouees = this.historique.filter(function(h) { return h && !h.passe; }).length;
    var total = this.manches.length;
    var base = jouees || total;
    var pct = Math.round((this.accords / base) * 100);
    var palier = pct >= 80 ? 4 : pct >= 60 ? 3 : pct >= 40 ? 2 : 1;

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');

    // En mode « on choisit ensemble » il n'y a pas d'accord a mesurer : le
    // resultat, c'est qui a ete designe le plus souvent.
    if (ensemble) {
      var d = this.designations;
      var vainqueur = d[0] === d[1] ? -1 : (d[0] > d[1] ? 0 : 1);
      wrap.appendChild(el('div', 'text-5xl mb-3', vainqueur === -1 ? '🤝' : '👑'));
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-4', esc(vainqueur === -1
        ? tg('quiDeNous.finEgaliteTitre', 'Parfaitement à égalité')
        : tg('quiDeNous.finVainqueurTitre', '{{nom}}, c\'est vous').replace('{{nom}}', this.joueur(vainqueur)))));

      var duel = el('div', 'qdn-duel');
      [0, 1].forEach(function(j) {
        var c = el('div', 'qdn-duel-carte' + (vainqueur === j ? ' qdn-duel-carte--gagne' : ''));
        c.innerHTML =
          '<span class="qdn-duel-pastille qdn-duel-pastille--' + (j + 1) + '">' +
            esc(self.joueur(j).charAt(0).toUpperCase()) + '</span>' +
          '<span class="qdn-duel-nom">' + esc(self.joueur(j)) + '</span>' +
          '<span class="qdn-duel-score">' + d[j] + '</span>';
        duel.appendChild(c);
      });
      wrap.appendChild(duel);
      wrap.appendChild(el('p', 'qdn-fin-detail', esc(
        tg('quiDeNous.finEnsembleDetail', '{{n}} manches désignées sur {{total}}')
          .replace('{{n}}', d[0] + d[1]).replace('{{total}}', total))));
      this.finCommun(wrap, pct, tg('quiDeNous.finVerdictEnsemble', ''));
      return;
    }

    wrap.appendChild(el('div', 'text-5xl mb-3', ['🙈', '🤔', '💞', '🧠'][palier - 1]));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-4', esc(tg('quiDeNous.finTitre', 'Votre score d\'harmonie'))));

    // Anneau : le pourcentage se remplit tout seul a l'affichage.
    // Le « % » etait dans un <small> separe du nombre : sur un ecran etroit il
    // passait a la ligne tout seul. Il reste sur la meme ligne, quoi qu'il
    // arrive.
    var anneau = el('div', 'qdn-anneau');
    var circ = 2 * Math.PI * 52;
    anneau.innerHTML =
      '<svg viewBox="0 0 120 120" role="img" aria-label="' + esc(pctTexte(langueDuMoteur(), pct)) + '">' +
        '<circle class="qdn-anneau-fond" cx="60" cy="60" r="52"></circle>' +
        '<circle class="qdn-anneau-jauge" cx="60" cy="60" r="52" stroke-dasharray="' + circ.toFixed(1) + '" ' +
          'stroke-dashoffset="' + circ.toFixed(1) + '"></circle>' +
      '</svg>' +
      '<span class="qdn-anneau-valeur"><span class="qdn-anneau-nb">' + pct + '</span><small>%</small></span>';
    wrap.appendChild(anneau);

    wrap.appendChild(el('p', 'qdn-fin-detail', esc(
      tg('quiDeNous.finDetail', '{{n}} accords sur {{total}} manches')
        .replace('{{n}}', this.accords).replace('{{total}}', jouees || total))));
    if (jouees < total) {
      wrap.appendChild(el('p', 'qdn-fin-passees', esc(
        tg('quiDeNous.finPassees', '{{n}} manche(s) mise(s) de côté').replace('{{n}}', total - jouees))));
    }
    if (this.debatsGagnes) {
      wrap.appendChild(el('p', 'qdn-fin-debats', '🏆 ' + esc(
        tg('quiDeNous.finDebats', '{{n}} débat(s) tranché(s)').replace('{{n}}', this.debatsGagnes))));
    }
    if (this.meilleureSerie >= 2) {
      wrap.appendChild(el('p', 'qdn-fin-serie', '🔥 ' + esc(
        tg('quiDeNous.finSerie', 'Meilleure série : {{n}} d\'affilée').replace('{{n}}', this.meilleureSerie))));
    }

    var verdict = tg('quiDeNous.palier' + palier + 'Titre', '');
    var bloc = el('div', 'qdn-fin-verdict');
    bloc.innerHTML = '<h3>' + esc(verdict) + '</h3><p>' + esc(tg('quiDeNous.palier' + palier + 'Texte', '')) + '</p>';
    wrap.appendChild(bloc);

    this.finCommun(wrap, pct, verdict);

    // Le remplissage part apres le premier rendu, sinon il n'y a pas de transition.
    var jauge = anneau.querySelector('.qdn-anneau-jauge');
    this.attendre(120, function() {
      jauge.style.strokeDashoffset = String(circ * (1 - pct / 100));
    });
  };

  // Le bas de l'ecran de fin est le meme quel que soit le mode : ce dont il
  // faut reparler, rejouer, partager.
  DuoVoteGame.prototype.finCommun = function(wrap, pct, verdict) {
    var self = this;

    // Recapitulatif : les manches sans accord, et celles qu'on a mises de côté.
    var aReparler = this.historique.filter(function(h) {
      return h && (h.passe || (!h.accord && h.tranche === false));
    });
    if (aReparler.length) {
      var liste = el('div', 'qdn-recap');
      var lignes = '<h3 class="qdn-recap-titre">⚡ ' +
        esc(tg('quiDeNous.recapTitre', 'À reparler ensemble')) + '</h3><ul>';
      var amorce = tg('quiDeNous.amorce', 'Qui de vous deux…');
      aReparler.forEach(function(h) {
        lignes += '<li><span aria-hidden="true">' + self.emojiTheme(h.theme) + '</span> ' +
          '<span><em class="qdn-recap-amorce">' + esc(amorce) + '</em>' + espMots() + esc(h.texte) + '</span></li>';
      });
      liste.innerHTML = lignes + '</ul>';
      wrap.appendChild(liste);
    }

    var rejouer = el('button', 'btn btn-cta btn-lg mt-6 mb-2', esc(tg('quiDeNous.rejouer', 'Rejouer avec de nouvelles questions')));
    rejouer.type = 'button';
    // Une partie a distance est finie pour de bon : rejouer, c'est repartir
    // de la page, chacun de son cote.
    rejouer.addEventListener('click', function() { if (self.aDistance) { location.reload(); return; } self.nouvellePartie(); });
    wrap.appendChild(rejouer);

    // On peut refaire une partie dans l'autre mode sans repasser par les prenoms.
    var autreMode = el('button', 'btn btn-outline mb-2', esc(tg('quiDeNous.changerMode', 'Changer de façon de jouer')));
    autreMode.type = 'button';
    autreMode.addEventListener('click', function() {
      if (self.aDistance) { location.reload(); return; }
      self.stopper(); self.phase = 'mode'; self.render();
    });
    wrap.appendChild(autreMode);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct, verdict: verdict },
      restart: function() { self.stopper(); self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // DILEMMES DE COUPLE - on accepte ou on refuse un marche
  // Cent situations « tel avantage MAIS telle contrepartie », tirees dans un
  // ordre different a chaque partie. Le couple repond OK ou PAS OK, puis
  // decouvre comment les autres couples ont tranche : deux camps, un nombre
  // de voix et un pourcentage de chaque cote.
  //
  // A ne pas confondre avec « tu preferes », qui fait choisir entre deux
  // options : ici il n'y a qu'une proposition, on la prend ou on la laisse.
  // ═══════════════════════════════════════════════════════════
  var DIL_OK = 'ok', DIL_NON = 'pasok';
  var DIL_CLE_VOTES = 'dilemmes-votes';     // ce que ce navigateur a deja vote
  var DIL_CLE_AVIS = 'dilemmes-avis-propose'; // l'invitation a laisser un avis
  var DIL_VOTES_AVANT_AVIS = 15;            // votes d'affilee avant de la poser

  function DilemmeGame(config) {
    this.container = config.container;
    this.dilemmes = shuffleArray(config.dilemmes.slice());
    this.prefix = config.prefix || 'dilemmes';
    this.lang = config.lang || 'fr';
    this.idx = 0;
    this.choix = null;          // le vote du tour en cours
    this.compte = null;         // { ok: n, pasok: n } renvoye par le serveur
    this.envoiEnCours = false;
    this.historique = [];
    this.totaux = null;         // comptes de tous les dilemmes, charges une fois
    this.dejaVotes = lireVotesLocaux(DIL_CLE_VOTES);
    this.phase = 'intro';
    this.render();
  }

  // ─── Infrastructure de vote, partagee par les jeux qui comptent les voix ──
  // Les dilemmes et le pour ou contre posent la meme question au navigateur :
  // qu'as-tu deja vote, et qui es-tu ? Les deux jeux tiennent chacun leur
  // propre cle de stockage et leur propre sel, ils ne se melangent donc pas.

  // Les votes deja emis par ce navigateur. Ils servent a deux choses : ne pas
  // recompter quelqu'un qui recharge la page, et lui remontrer son propre
  // choix quand il retombe sur une carte qu'il a deja tranchee.
  function lireVotesLocaux(cle) {
    try { return JSON.parse(localStorage.getItem(cle) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function ecrireVoteLocal(cle, id, choix) {
    try {
      var v = lireVotesLocaux(cle); v[id] = choix;
      localStorage.setItem(cle, JSON.stringify(v));
    } catch (e) {}
  }

  // Identifiant de votant. Le localStorage seul ne resiste pas a une fenetre
  // privee, alors on le combine a l'adresse IP vue par le serveur, hachee
  // avant d'etre envoyee pour qu'aucune adresse ne soit stockee en clair.
  // C'est la contrainte d'unicite en base qui fait foi, pas ce fichier.
  //
  // Le sel differe d'un jeu a l'autre, donc le meme visiteur ne porte pas le
  // meme identifiant des deux cotes : rien ne permet de recouper ses votes.
  var _votants = {};
  function identifiantVotant(cleLocale, sel) {
    if (_votants[sel]) return Promise.resolve(_votants[sel]);
    var local;
    try {
      local = localStorage.getItem(cleLocale);
      if (!local) {
        local = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
        localStorage.setItem(cleLocale, local);
      }
    } catch (e) { local = 'x' + Math.random().toString(36).slice(2, 10); }

    return fetch(SUPABASE_URL + '/functions/v1/get-client-ip', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' }
    })
      .then(function (r) { return r.json(); })
      .then(function (d) { return d && d.ip ? d.ip : local; })
      .catch(function () { return local; })
      .then(function (texte) { return hacher(sel, texte); })
      .then(function (h) { _votants[sel] = h; return h; });
  }
  function hacher(sel, texte) {
    if (!(window.crypto && window.crypto.subtle && window.TextEncoder)) {
      // Repli sans SubtleCrypto (contexte non securise) : un hachage court
      // suffit, il ne protege rien d'autre que la lisibilite.
      var h = 0, s = sel + texte;
      for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
      return Promise.resolve('f' + (h >>> 0).toString(36));
    }
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(sel + texte))
      .then(function (buf) {
        var o = '', v = new Uint8Array(buf);
        for (var i = 0; i < 16; i++) o += ('0' + v[i].toString(16)).slice(-2);
        return o;
      });
  }

  // Les deux camps sous forme de barre coupee en deux, chaque cote portant son
  // nombre de voix et son pourcentage. Le remplissage part apres le premier
  // rendu, sinon la barre arrive deja pleine et il n'y a pas d'animation.
  // opts.prefixe donne les classes : {p}-camps, {p}-camp, {p}-camp--{suffixe},
  // {p}-barre, {p}-barre-{suffixe}. Chaque jeu garde ainsi sa propre feuille
  // de style sans que le balisage soit ecrit deux fois.
  function blocDeuxCamps(opts) {
    var p = opts.prefixe;
    var camps = el('div', p + '-camps');
    function cote(c) {
      return '<div class="' + p + '-camp ' + p + '-camp--' + c.suffixe +
          (c.sien ? ' est-le-votre' : '') + '">' +
        '<span class="' + p + '-camp-lbl">' + c.emoji + ' ' + esc(c.libelle) + '</span>' +
        '<span class="' + p + '-camp-pct">' + c.pct + '%</span>' +
        '<span class="' + p + '-camp-nb">' + fmtNombre(c.voix, opts.lang) + espMots() +
          esc(c.voix === 1 ? opts.voix1 : opts.voix) + '</span>' +
      '</div>';
    }
    camps.innerHTML = cote(opts.a) + cote(opts.b);

    var barre = el('div', p + '-barre');
    barre.innerHTML = '<div class="' + p + '-barre-' + opts.a.suffixe + '" style="width:0%"></div>' +
      '<div class="' + p + '-barre-' + opts.b.suffixe + '" style="width:0%"></div>';
    setTimeout(function () {
      var ea = barre.querySelector('.' + p + '-barre-' + opts.a.suffixe);
      var eb = barre.querySelector('.' + p + '-barre-' + opts.b.suffixe);
      if (ea) ea.style.width = opts.a.pct + '%';
      if (eb) eb.style.width = opts.b.pct + '%';
    }, 60);

    return { camps: camps, barre: barre };
  }

  DilemmeGame.prototype.render = function () {
    this.container.innerHTML = '';
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'vote') this.renderVote();
    else if (this.phase === 'resultat') this.renderResultat();
    else if (this.phase === 'fin') this.renderFin();
  };

  DilemmeGame.prototype.tg = function (cle, repli) { return tg('dilemme.' + cle, repli); };

  DilemmeGame.prototype.renderIntro = function () {
    var self = this;
    var ecran = ecranDepart({
      icone: '⚖️',
      titre: this.tg('introTitre', 'Prêts à trancher ?'),
      meta: pastilleLibre(this.dilemmes.length, this.tg('metaDilemmes', 'dilemmes')),
      bouton: this.tg('commencer', 'Premier dilemme'),
      onStart: function () { self.phase = 'vote'; self.render(); }
    });
    this.container.appendChild(ecran.wrap);
    // Les totaux servent a afficher les deux camps sans attendre apres chaque
    // vote : on les charge une seule fois, pendant que l'ecran d'intro est la.
    this.chargerTotaux();
  };

  DilemmeGame.prototype.chargerTotaux = function () {
    var self = this;
    if (this._chargement) return this._chargement;
    this._chargement = fetch(SUPABASE_URL + '/rest/v1/rpc/get_dilemme_counts', {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: '{}'
    })
      .then(function (r) { return r.json(); })
      .then(function (lignes) {
        var t = {};
        if (Array.isArray(lignes)) {
          lignes.forEach(function (l) {
            t[l.dilemme_id] = { ok: +l.ok || 0, pasok: +l.pasok || 0 };
          });
        }
        self.totaux = t;
        return t;
      })
      .catch(function () { self.totaux = {}; return {}; });
    return this._chargement;
  };

  DilemmeGame.prototype.dilemmeCourant = function () { return this.dilemmes[this.idx]; };

  // La carte, identique sur l'ecran de vote et sur celui du resultat : la
  // situation, le « MAIS » bien detache, puis la contrepartie.
  DilemmeGame.prototype.carte = function (d) {
    var c = el('div', 'dil-carte');
    c.appendChild(el('p', 'dil-haut', esc(d.haut)));
    c.appendChild(el('span', 'dil-mais', esc(this.tg('mais', 'MAIS'))));
    c.appendChild(el('p', 'dil-bas', esc(d.bas)));
    return c;
  };

  DilemmeGame.prototype.renderVote = function () {
    var self = this;
    var d = this.dilemmeCourant();
    var wrap = el('div', 'quiz-engine dil-jeu quiz-question-enter');
    wrap.appendChild(this.carte(d));

    // Un dilemme deja tranche depuis ce navigateur : on montre directement le
    // resultat plutot que de laisser voter une deuxieme fois.
    if (this.dejaVotes[d.id]) {
      this.choix = this.dejaVotes[d.id];
      this.phase = 'resultat';
      this.render();
      return;
    }

    wrap.appendChild(el('p', 'dil-consigne', esc(this.tg('consigne', 'Décidez ensemble, à voix haute.'))));

    var choix = el('div', 'dil-choix');
    [[DIL_OK, this.tg('ok', 'OK'), '👍'], [DIL_NON, this.tg('pasok', 'PAS OK'), '👎']].forEach(function (c) {
      var b = el('button', 'dil-choix-btn dil-choix-btn--' + c[0]);
      b.type = 'button';
      b.innerHTML = '<span class="dil-choix-emoji">' + c[2] + '</span><span class="dil-choix-txt">' + esc(c[1]) + '</span>';
      b.addEventListener('click', function () { self.voter(c[0], b); });
      choix.appendChild(b);
    });
    wrap.appendChild(choix);

    var passer = el('button', 'dil-passer', esc(this.tg('passer', 'Passer ce dilemme')));
    passer.type = 'button';
    passer.addEventListener('click', function () { self.suivant(); });
    wrap.appendChild(passer);

    this.container.appendChild(wrap);
  };

  DilemmeGame.prototype.voter = function (choix, bouton) {
    var self = this;
    if (this.envoiEnCours) return;
    this.envoiEnCours = true;
    var d = this.dilemmeCourant();
    if (bouton) bouton.classList.add('est-choisi');
    this.choix = choix;
    this.historique.push({ id: d.id, choix: choix });
    ecrireVoteLocal(DIL_CLE_VOTES, d.id, choix);
    this.dejaVotes[d.id] = choix;

    // On compte le vote localement tout de suite : l'ecran de resultat ne doit
    // pas attendre le reseau, et un envoi qui echoue ne doit pas bloquer le jeu.
    if (!this.totaux) this.totaux = {};
    if (!this.totaux[d.id]) this.totaux[d.id] = { ok: 0, pasok: 0 };
    this.totaux[d.id][choix]++;

    identifiantVotant('dilemmes-votant', 'quiz-couple-dilemmes:').then(function (votant) {
      return fetch(SUPABASE_URL + '/rest/v1/dilemme_votes', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json', 'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ dilemme_id: d.id, choix: choix, lang: self.lang, votant: votant })
      });
    }).catch(function () {});

    setTimeout(function () {
      self.envoiEnCours = false;
      self.phase = 'resultat';
      self.render();
    }, 320);
  };

  DilemmeGame.prototype.renderResultat = function () {
    var self = this;
    var d = this.dilemmeCourant();
    var c = (this.totaux && this.totaux[d.id]) || { ok: 0, pasok: 0 };
    var total = c.ok + c.pasok;
    // Sans aucun vote connu, le sien compte quand meme : la barre ne doit
    // jamais s'afficher vide sous les yeux de celui qui vient de voter.
    if (total === 0) { c = { ok: this.choix === DIL_OK ? 1 : 0, pasok: this.choix === DIL_NON ? 1 : 0 }; total = 1; }
    var pctOk = Math.round((c.ok / total) * 100);
    var pctNon = 100 - pctOk;

    var wrap = el('div', 'quiz-engine dil-jeu dil-jeu--resultat quiz-question-enter');
    wrap.appendChild(this.carte(d));

    // La phrase entiere vient de la traduction : l'espace avant le deux-points
    // est une regle francaise, l'anglais, l'espagnol, l'allemand et l'italien
    // ne la suivent pas et recollaient un espace en trop.
    wrap.appendChild(el('p', 'dil-votre-choix',
      esc(this.tg('votreReponse', 'Votre réponse : {{r}}'))
        .replace('{{r}}', '<strong>' + esc(this.choix === DIL_OK ? this.tg('ok', 'OK') : this.tg('pasok', 'PAS OK')) + '</strong>')));

    // Les deux camps. Une seule barre coupee en deux, chaque cote portant son
    // nombre de voix et son pourcentage : on voit d'un coup d'oeil de quel
    // cote penche la majorite, et si on est avec elle.
    var duo = blocDeuxCamps({
      prefixe: 'dil', lang: this.lang,
      voix: this.tg('voix', 'voix'), voix1: this.tg('voix1', 'voix'),
      a: { suffixe: 'ok', emoji: '👍', libelle: this.tg('ok', 'OK'),
           pct: pctOk, voix: c.ok, sien: this.choix === DIL_OK },
      b: { suffixe: 'pasok', emoji: '👎', libelle: this.tg('pasok', 'PAS OK'),
           pct: pctNon, voix: c.pasok, sien: this.choix === DIL_NON }
    });
    wrap.appendChild(duo.camps);
    wrap.appendChild(duo.barre);

    // Un seul votant, c'est le sien : la phrase doit rester au singulier.
    var phraseTotal = total === 1
      ? this.tg('surTotal1', 'Vous êtes le premier couple à trancher ce dilemme')
      : this.tg('surTotal', '{{n}} couples ont tranché ce dilemme').replace('{{n}}', fmtNombre(total, this.lang));
    wrap.appendChild(el('p', 'dil-total', esc(phraseTotal)));

    var suite = el('div', 'dil-suite');
    var dernier = this.idx + 1 >= this.dilemmes.length;
    var suivant = el('button', 'btn btn-cta dil-suivant',
      esc(dernier ? this.tg('voirBilan', 'Voir notre bilan') : this.tg('suivant', 'Dilemme suivant')));
    suivant.type = 'button';
    suivant.addEventListener('click', function () { self.suivant(); });
    suite.appendChild(suivant);
    if (this.historique.length >= 3 && !dernier) {
      var arret = el('button', 'dil-arret', esc(this.tg('arreter', 'Arrêter et voir notre bilan')));
      arret.type = 'button';
      arret.addEventListener('click', function () { self.phase = 'fin'; self.render(); });
      suite.appendChild(arret);
    }
    wrap.appendChild(suite);

    var invite = this.inviteAvis();
    if (invite) wrap.appendChild(invite);

    this.container.appendChild(wrap);
  };

  // Cent dilemmes, c'est long, et presque personne ne va au bout : l'ecran de
  // fin etait donc la seule occasion de demander un avis, et il n'arrivait
  // jamais. On la propose une fois arrive au quinzieme vote de la partie, quand
  // le couple a joue assez pour avoir un avis, et une seule fois par
  // navigateur : reposer la question tous les quinze dilemmes serait du
  // harcelement, pas une invitation.
  DilemmeGame.prototype.inviteAvis = function () {
    if (this.historique.length !== DIL_VOTES_AVANT_AVIS) return null;
    try {
      if (localStorage.getItem(DIL_CLE_AVIS)) return null;
      localStorage.setItem(DIL_CLE_AVIS, '1');
    } catch (e) { /* navigation privee : on montre l'invitation quand meme */ }
    // Le bloc n'affiche que son titre et son texte : la rangee d'etoiles y est
    // greffee par quiz-extras, qui sait deja pre-remplir le formulaire d'avis
    // de la page et y faire descendre.
    var boite = el('div', 'qr-invite dil-invite');
    boite.appendChild(el('p', 'dil-invite-titre',
      esc(this.tg('inviteAvisTitre', 'Déjà 15 dilemmes tranchés à deux 👏'))));
    boite.appendChild(el('p', 'dil-invite-texte',
      esc(this.tg('inviteAvisTexte', 'Vous vous amusez ? Dites-le en une seconde, ça nous aide énormément.'))));
    return boite;
  };

  DilemmeGame.prototype.suivant = function () {
    if (this.idx + 1 >= this.dilemmes.length) { this.phase = 'fin'; this.render(); return; }
    // Tous les dix dilemmes, la pause (ecranPause, dans le socle).
    var self = this;
    if (pauseDue(this, this.idx + 1)) {
      ecranPause(this, this.idx + 1, 'dilemmes', function () { self.suivant(); });
      return;
    }
    this.idx++;
    this.choix = null;
    this.phase = 'vote';
    this.render();
    smoothScroll(this.container, 'start');
  };

  // Le bilan porte sur tous les votes enregistres par ce navigateur, pas sur
  // la seule session en cours : quelqu'un qui revient finir les derniers
  // dilemmes verrait sinon « 1 OK sur 1 », et n'aurait jamais les
  // felicitations puisqu'il n'en aurait tranche qu'un aujourd'hui.
  DilemmeGame.prototype.bilan = function () {
    var self = this, n = 0, oks = 0;
    this.dilemmes.forEach(function (d) {
      var v = self.dejaVotes[d.id];
      if (!v) return;
      n++;
      if (v === DIL_OK) oks++;
    });
    return { n: n, oks: oks, pct: n ? Math.round((oks / n) * 100) : 0 };
  };

  DilemmeGame.prototype.renderFin = function () {
    var self = this;
    var b = this.bilan();
    var n = b.n, oks = b.oks, pct = b.pct;
    var palier = pct >= 75 ? 4 : pct >= 50 ? 3 : pct >= 25 ? 2 : 1;

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var resultat = el('div', 'quiz-reveal-enter');
    var entete = el('div', 'qr-entete');
    var anneau = el('div', 'qr-score');
    anneau.innerHTML = renderScoreRing(pct);
    entete.appendChild(anneau);
    entete.appendChild(el('p', 'qr-score-label',
      esc(this.tg('bilanDetail', '{{ok}} OK sur {{n}} dilemmes tranchés')
        .replace('{{ok}}', oks).replace('{{n}}', n))));
    resultat.appendChild(entete);

    // Etre alle au bout des cent merite d'etre dit, et c'est le seul moment
    // ou le nombre total a un sens : pendant la partie, personne ne joue pour
    // atteindre un compteur.
    var toutFait = n >= this.dilemmes.length;
    if (toutFait) {
      var bravo = el('div', 'dil-bravo');
      bravo.appendChild(el('span', 'dil-bravo-emoji', '🎉'));
      bravo.appendChild(el('p', 'dil-bravo-titre', esc(this.tg('bravoTitre', 'Bravo, et merci !'))));
      bravo.appendChild(el('p', 'dil-bravo-texte',
        esc(this.tg('bravoTexte', 'Vous avez répondu à tous les dilemmes. Vos votes comptent maintenant dans les pourcentages que verront les prochains couples.'))));
      var urlWyr = getRelatedQuizUrl('quizTuPreferes', this.lang);
      if (urlWyr && urlWyr !== '/') {
        var lien = el('a', 'btn btn-outline dil-bravo-suite', esc(this.tg('bravoSuite', 'Essayez le tu préfères')));
        lien.href = urlWyr;
        bravo.appendChild(lien);
      }
      resultat.appendChild(bravo);
    }

    resultat.appendChild(el('h3', 'qr-title', esc(this.tg('palier' + palier + 'Titre', ''))));
    resultat.appendChild(el('p', 'qr-desc', esc(this.tg('palier' + palier + 'Texte', ''))));

    var avis = zoneAvis(this.lang);
    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
    var suite = el('div', 'qr-right quiz-reveal-enter');
    renderRelatedQuizzes(suite, quizEl ? quizEl.dataset.quiz : '', this.lang);

    dispositionResultat(wrap, {
      resultat: resultat,
      actions: zoneActions({
        share: { noms: nomsPartage(this), type: 'solo', score: oks, total: n, pct: pct, verdict: this.tg('palier' + palier + 'Titre', '') },
        restart: function () {
          self.dilemmes = shuffleArray(self.dilemmes);
          self.idx = 0; self.choix = null; self.historique = [];
          self.phase = 'intro'; self.render(); smoothScroll(self.container, 'start');
        }
      }),
      avis: avis,
      suite: suite
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // POUR OU CONTRE
  //
  // Une proposition par carte, le couple tranche ensemble, et decouvre juste
  // apres combien de couples ont dit pour et combien ont dit contre.
  //
  // A ne pas confondre avec les dilemmes, qui posent un marche en deux temps
  // (« vous gagnez ceci MAIS vous perdez cela ») : ici la proposition tient en
  // une ligne, et il n'y a rien a mettre en balance a part son propre avis.
  // Les deux jeux partagent l'infrastructure de vote, pas leurs donnees.
  // ═══════════════════════════════════════════════════════════
  var PC_POUR = 'pour', PC_CONTRE = 'contre';
  var PC_CLE_VOTES = 'pour-contre-votes';

  function PourContreGame(config) {
    this.container = config.container;
    this.questions = shuffleArray(config.questions.slice());
    this.lang = config.lang || 'fr';
    this.idx = 0;
    this.choix = null;
    this.envoiEnCours = false;
    this.historique = [];
    this.totaux = null;         // comptes de toutes les cartes, charges une fois
    this.dejaVotes = lireVotesLocaux(PC_CLE_VOTES);
    this.phase = 'intro';
    this.render();
  }

  PourContreGame.prototype.render = function () {
    this.container.innerHTML = '';
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'vote') this.renderVote();
    else if (this.phase === 'resultat') this.renderResultat();
    else if (this.phase === 'fin') this.renderFin();
  };

  PourContreGame.prototype.tg = function (cle, repli) { return tg('pourContre.' + cle, repli); };

  PourContreGame.prototype.renderIntro = function () {
    var self = this;
    var ecran = ecranDepart({
      icone: '👍',
      titre: this.tg('introTitre', 'Pour ou contre ?'),
      meta: pastilleLibre(this.questions.length, this.tg('metaQuestions', 'propositions')),
      bouton: this.tg('commencer', 'Première proposition'),
      onStart: function () { self.phase = 'vote'; self.render(); }
    });
    this.container.appendChild(ecran.wrap);
    // Les totaux servent a afficher les deux camps sans attendre apres chaque
    // vote : on les charge une seule fois, pendant que l'ecran d'intro est la.
    this.chargerTotaux();
  };

  PourContreGame.prototype.chargerTotaux = function () {
    var self = this;
    if (this._chargement) return this._chargement;
    this._chargement = fetch(SUPABASE_URL + '/rest/v1/rpc/get_pour_contre_counts', {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: '{}'
    })
      .then(function (r) { return r.json(); })
      .then(function (lignes) {
        var t = {};
        if (Array.isArray(lignes)) {
          lignes.forEach(function (l) {
            t[l.question_id] = { pour: +l.pour || 0, contre: +l.contre || 0 };
          });
        }
        self.totaux = t;
        return t;
      })
      .catch(function () { self.totaux = {}; return {}; });
    return this._chargement;
  };

  PourContreGame.prototype.questionCourante = function () { return this.questions[this.idx]; };

  // La carte, identique sur l'ecran de vote et sur celui du resultat : le
  // theme en petit, « Pour ou contre » en amorce, puis la proposition. Le
  // « pour ou contre » n'est pas dans les donnees, il serait recopie soixante
  // fois par langue pour rien.
  PourContreGame.prototype.carte = function (q) {
    var c = el('div', 'pc-carte');
    if (q.theme) c.appendChild(el('span', 'pc-theme', esc(q.theme)));
    c.appendChild(el('span', 'pc-amorce', esc(this.tg('amorce', 'Pour ou contre'))));
    c.appendChild(el('p', 'pc-texte', esc(q.texte)));
    return c;
  };

  PourContreGame.prototype.renderVote = function () {
    var self = this;
    var q = this.questionCourante();

    // Une proposition deja tranchee depuis ce navigateur : on montre
    // directement le resultat plutot que de laisser voter une deuxieme fois.
    if (this.dejaVotes[q.id]) {
      this.choix = this.dejaVotes[q.id];
      this.phase = 'resultat';
      this.render();
      return;
    }

    var wrap = el('div', 'quiz-engine pc-jeu quiz-question-enter');
    wrap.appendChild(this.carte(q));
    wrap.appendChild(el('p', 'pc-consigne', esc(this.tg('consigne', 'Décidez ensemble, à voix haute.'))));

    var choix = el('div', 'pc-choix');
    [[PC_POUR, this.tg('pour', 'POUR'), '👍'], [PC_CONTRE, this.tg('contre', 'CONTRE'), '👎']].forEach(function (c) {
      var b = el('button', 'pc-choix-btn pc-choix-btn--' + c[0]);
      b.type = 'button';
      b.innerHTML = '<span class="pc-choix-emoji">' + c[2] + '</span><span class="pc-choix-txt">' + esc(c[1]) + '</span>';
      b.addEventListener('click', function () { self.voter(c[0], b); });
      choix.appendChild(b);
    });
    wrap.appendChild(choix);

    var passer = el('button', 'pc-passer', esc(this.tg('passer', 'Passer cette proposition')));
    passer.type = 'button';
    passer.addEventListener('click', function () { self.suivant(); });
    wrap.appendChild(passer);

    this.container.appendChild(wrap);
  };

  PourContreGame.prototype.voter = function (choix, bouton) {
    var self = this;
    if (this.envoiEnCours) return;
    this.envoiEnCours = true;
    var q = this.questionCourante();
    if (bouton) bouton.classList.add('est-choisi');
    this.choix = choix;
    this.historique.push({ id: q.id, choix: choix });
    ecrireVoteLocal(PC_CLE_VOTES, q.id, choix);
    this.dejaVotes[q.id] = choix;

    // On compte le vote localement tout de suite : l'ecran de resultat ne doit
    // pas attendre le reseau, et un envoi qui echoue ne doit pas bloquer le jeu.
    if (!this.totaux) this.totaux = {};
    if (!this.totaux[q.id]) this.totaux[q.id] = { pour: 0, contre: 0 };
    this.totaux[q.id][choix]++;

    identifiantVotant('pour-contre-votant', 'quiz-couple-pour-contre:').then(function (votant) {
      return fetch(SUPABASE_URL + '/rest/v1/pour_contre_votes', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json', 'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ question_id: q.id, choix: choix, lang: self.lang, votant: votant })
      });
    }).catch(function () {});

    setTimeout(function () {
      self.envoiEnCours = false;
      self.phase = 'resultat';
      self.render();
    }, 320);
  };

  PourContreGame.prototype.renderResultat = function () {
    var self = this;
    var q = this.questionCourante();
    var c = (this.totaux && this.totaux[q.id]) || { pour: 0, contre: 0 };
    var total = c.pour + c.contre;
    // Sans aucun vote connu, le sien compte quand meme : la barre ne doit
    // jamais s'afficher vide sous les yeux de celui qui vient de voter.
    if (total === 0) { c = { pour: this.choix === PC_POUR ? 1 : 0, contre: this.choix === PC_CONTRE ? 1 : 0 }; total = 1; }
    var pctPour = Math.round((c.pour / total) * 100);
    var pctContre = 100 - pctPour;

    var wrap = el('div', 'quiz-engine pc-jeu pc-jeu--resultat quiz-question-enter');
    wrap.appendChild(this.carte(q));

    // La phrase entiere vient de la traduction : l'espace avant le deux-points
    // est une regle francaise, l'anglais, l'espagnol, l'allemand et l'italien
    // ne la suivent pas et recollaient un espace en trop.
    wrap.appendChild(el('p', 'pc-votre-choix',
      esc(this.tg('votreReponse', 'Votre réponse : {{r}}'))
        .replace('{{r}}', '<strong>' + esc(this.choix === PC_POUR ? this.tg('pour', 'POUR') : this.tg('contre', 'CONTRE')) + '</strong>')));

    var duo = blocDeuxCamps({
      prefixe: 'pc', lang: this.lang,
      voix: this.tg('voix', 'voix'), voix1: this.tg('voix1', 'voix'),
      a: { suffixe: 'pour', emoji: '👍', libelle: this.tg('pour', 'POUR'),
           pct: pctPour, voix: c.pour, sien: this.choix === PC_POUR },
      b: { suffixe: 'contre', emoji: '👎', libelle: this.tg('contre', 'CONTRE'),
           pct: pctContre, voix: c.contre, sien: this.choix === PC_CONTRE }
    });
    wrap.appendChild(duo.camps);
    wrap.appendChild(duo.barre);

    // Un seul votant, c'est le sien : la phrase doit rester au singulier.
    var phraseTotal = total === 1
      ? this.tg('surTotal1', 'Vous êtes le premier couple à trancher cette proposition')
      : this.tg('surTotal', '{{n}} couples ont tranché cette proposition').replace('{{n}}', fmtNombre(total, this.lang));
    wrap.appendChild(el('p', 'pc-total', esc(phraseTotal)));

    var suite = el('div', 'pc-suite');
    var dernier = this.idx + 1 >= this.questions.length;
    var suivant = el('button', 'btn btn-cta pc-suivant',
      esc(dernier ? this.tg('voirBilan', 'Voir notre bilan') : this.tg('suivant', 'Proposition suivante')));
    suivant.type = 'button';
    suivant.addEventListener('click', function () { self.suivant(); });
    suite.appendChild(suivant);
    if (this.historique.length >= 3 && !dernier) {
      var arret = el('button', 'pc-arret', esc(this.tg('arreter', 'Arrêter et voir notre bilan')));
      arret.type = 'button';
      arret.addEventListener('click', function () { self.phase = 'fin'; self.render(); });
      suite.appendChild(arret);
    }
    wrap.appendChild(suite);

    this.container.appendChild(wrap);
  };

  PourContreGame.prototype.suivant = function () {
    if (this.idx + 1 >= this.questions.length) { this.phase = 'fin'; this.render(); return; }
    // Toutes les dix propositions, la pause (ecranPause, dans le socle).
    var self = this;
    if (pauseDue(this, this.idx + 1)) {
      ecranPause(this, this.idx + 1, 'propositions', function () { self.suivant(); });
      return;
    }
    this.idx++;
    this.choix = null;
    this.phase = 'vote';
    this.render();
    smoothScroll(this.container, 'start');
  };

  // Le bilan porte sur tous les votes enregistres par ce navigateur, pas sur
  // la seule session en cours : quelqu'un qui revient finir les dernieres
  // propositions verrait sinon « 1 POUR sur 1 ».
  PourContreGame.prototype.bilan = function () {
    var self = this, n = 0, pours = 0;
    this.questions.forEach(function (q) {
      var v = self.dejaVotes[q.id];
      if (!v) return;
      n++;
      if (v === PC_POUR) pours++;
    });
    return { n: n, pours: pours, pct: n ? Math.round((pours / n) * 100) : 0 };
  };

  PourContreGame.prototype.renderFin = function () {
    var self = this;
    var b = this.bilan();
    var n = b.n, pours = b.pours, pct = b.pct;
    var palier = pct >= 75 ? 4 : pct >= 50 ? 3 : pct >= 25 ? 2 : 1;

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var resultat = el('div', 'quiz-reveal-enter');
    var entete = el('div', 'qr-entete');
    var anneau = el('div', 'qr-score');
    anneau.innerHTML = renderScoreRing(pct);
    entete.appendChild(anneau);
    entete.appendChild(el('p', 'qr-score-label',
      esc(this.tg('bilanDetail', '{{pour}} POUR sur {{n}} propositions tranchées')
        .replace('{{pour}}', pours).replace('{{n}}', n))));
    resultat.appendChild(entete);

    // Etre alle au bout des soixante merite d'etre dit, et c'est le seul
    // moment ou le nombre total a un sens : pendant la partie, personne ne
    // joue pour atteindre un compteur.
    var toutFait = n >= this.questions.length;
    if (toutFait) {
      var bravo = el('div', 'pc-bravo');
      bravo.appendChild(el('span', 'pc-bravo-emoji', '🎉'));
      bravo.appendChild(el('p', 'pc-bravo-titre', esc(this.tg('bravoTitre', 'Bravo, et merci !'))));
      bravo.appendChild(el('p', 'pc-bravo-texte',
        esc(this.tg('bravoTexte', 'Vous avez tranché toutes les propositions. Vos votes comptent maintenant dans les pourcentages que verront les prochains couples.'))));
      var urlSuite = getRelatedQuizUrl('jeuDilemmes', this.lang);
      if (urlSuite && urlSuite !== '/') {
        var lien = el('a', 'btn btn-outline pc-bravo-suite', esc(this.tg('bravoSuite', 'Enchaînez sur les dilemmes')));
        lien.href = urlSuite;
        bravo.appendChild(lien);
      }
      resultat.appendChild(bravo);
    }

    resultat.appendChild(el('h3', 'qr-title', esc(this.tg('palier' + palier + 'Titre', ''))));
    resultat.appendChild(el('p', 'qr-desc', esc(this.tg('palier' + palier + 'Texte', ''))));

    var avis = zoneAvis(this.lang);
    var quizEl = document.getElementById('quiz-engine') || document.querySelector('[data-quiz]');
    var apres = el('div', 'qr-right quiz-reveal-enter');
    renderRelatedQuizzes(apres, quizEl ? quizEl.dataset.quiz : '', this.lang);

    dispositionResultat(wrap, {
      resultat: resultat,
      actions: zoneActions({
        share: { noms: nomsPartage(this), type: 'solo', score: pours, total: n, pct: pct, verdict: this.tg('palier' + palier + 'Titre', '') },
        restart: function () {
          self.questions = shuffleArray(self.questions);
          self.idx = 0; self.choix = null; self.historique = [];
          self.phase = 'intro'; self.render(); smoothScroll(self.container, 'start');
        }
      }),
      avis: avis,
      suite: apres
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // Un nombre lisible : 1 240 plutot que 1240.
  function fmtNombre(n, lang) {
    try { return Number(n).toLocaleString(lang === 'en' ? 'en-US' : lang); }
    catch (e) { return String(n); }
  }


  // ── Je n'ai jamais, version couple ─────────────────────────
  // Deux joueurs, la même affirmation posée aux deux, chacun son tour : le
  // premier répond, la carte ne bouge pas, et le bandeau demande « Et toi ? »
  // à l'autre. Rien à gagner : le résultat est le portrait de la partie, un
  // camembert par joueur avec ses « j'ai déjà » et ses « je n'ai jamais ».
  //
  // Celui qui ouvre la carte alterne à chaque question : répondre en premier
  // engage plus que confirmer derrière l'autre, la pression doit tourner.
  //
  // Le réservoir fait cent affirmations et une partie en pose quinze ou
  // trente : « recommencer avec d'autres questions » a un sens, le moteur
  // retient ce qui a déjà été posé depuis l'arrivée sur la page et pioche
  // d'abord dans le reste.
  function JamaisGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'jamais';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];
    this.phase = 'setup';
    this.noms = ['', ''];
    this.limite = this.pool.length;
    this.etapeA = 10;
    this.questions = [];
    this.idx = 0;
    // Les deux réponses de chaque carte, « jai » ou « jamais ».
    this.reps = [];
    this.compte = [{ jai: 0, jamais: 0 }, { jai: 0, jamais: 0 }];
    this.dejaVues = {};
    this.quizType = config.quizType || '';
    this.distance = !!config.distance;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  // Les libellés du jeu vivent dans gd.json, à côté des cent affirmations :
  // c'est tgd qui les lit. tg chercherait dans les chaînes communes, ne
  // trouverait rien, et servirait le repli français dans les cinq langues.
  JamaisGame.prototype.jtg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  JamaisGame.prototype.joueur = function(i) {
    return this.noms[i] || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1));
  };

  // Une séquence complète est tirée au départ : les cartes jamais posées
  // d'abord, puis les autres si la session a déjà épuisé le réservoir.
  JamaisGame.prototype.tirer = function() {
    var self = this;
    var fraiches = this.pool.filter(function(q) { return !self.dejaVues[q.id]; });
    var revues = this.pool.filter(function(q) { return self.dejaVues[q.id]; });
    this.questions = shuffleArray(fraiches).concat(shuffleArray(revues));
  };

  JamaisGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'resultats') this.renderResultats();
    else this.renderJeu();
  };

  JamaisGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('jnj-nom', { genre: true });
    var ecran = ecranDepart({
      titre: this.jtg('setupTitre', 'Je n\'ai jamais, version couple'),
      meta: pastilleMeta(this.pool.length, null, dureeEstimee(this.pool.length, 10), this),
      corps: [grille],
      bouton: this.jtg('commencer', 'On commence !'),
      onStart: function() {
        self.joueurs = grille.lireJoueurs();
        self.noms = [self.joueurs[0].name, self.joueurs[1].name];
        self.nouvelle();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta }));
    this.container.appendChild(ecran.wrap);
  };
  JamaisGame.prototype.nouvelle = function() {
    this.tirer();
    this.limite = this.questions.length;
    this.idx = 0; this.reps = [];
    nouvellePartie(this);
    this.phase = 'jeu';
    this.render();
    smoothScroll(this.container, 'start');
  };

  // A distance : le createur tire la sequence et n'envoie que les cartes de
  // la longueur choisie ; chacun repond sur son telephone, les deux reponses
  // s'affichent, et le camembert final se calcule pareil des deux cotes.
  JamaisGame.prototype.idsDepart = function () {
    this.limite = 15;
    this.tirer();
    return this.questions.slice(0, this.limite).map(function (q) { return q.id; });
  };
  JamaisGame.prototype.appliquerTirage = function (ids) {
    if (!remettreDansLOrdre(this, ids)) return false;
    this.limite = this.questions.length;
    return true;
  };
  JamaisGame.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    var joueurs = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.noms = [joueurs[0].name, joueurs[1].name];
    this.aDistance = true;
    this.phase = 'jeu';
    var total = Math.min(this.limite, this.questions.length);
    new TourParTour({
      moteur: this, salon: salon, moi: moi, noms: this.noms.slice(),
      total: total,
      question: function (idx) {
        return {
          texte: self.questions[idx].texte,
          options: [
            { id: 'jai', texte: self.jtg('btnJai', 'J\'ai déjà') },
            { id: 'jamais', texte: self.jtg('btnJamais', 'Je n\'ai jamais') }
          ]
        };
      },
      progression: function (idx) {
        return self.jtg('questionSur', 'Question {{n}} / {{total}}').replace('{{n}}', idx + 1).replace('{{total}}', total);
      },
      surFin: function (a, b) {
        self.compte = [a, b].map(function (serie) {
          var c = { jai: 0, jamais: 0 };
          serie.forEach(function (v) { if (v === 'jai') c.jai++; else if (v === 'jamais') c.jamais++; });
          return c;
        });
        self.idx = total;
        self.phase = 'resultats';
        self.render();
      }
    });
  };

  JamaisGame.prototype.renderJeu = function() {
    var self = this;
    var rang = this.idx;
    ecranQuestion(this, {
      rang: rang, total: this.limite,
      texte: this.questions[rang].texte,
      duo: this.joueurs, cache: true, forme: 'duel',
      ordre: rang % 2 ? [1, 0] : [0, 1],
      options: [
        { id: 'jai', texte: '🙋 ' + this.jtg('btnJai', 'J\'ai déjà') },
        { id: 'jamais', texte: '😇 ' + this.jtg('btnJamais', 'Je n\'ai jamais') }
      ],
      mots: { pareil: tg('jm.pareil', 'Vous deux, pareil !'), different: tg('jm.different', 'Ah, ça se raconte !') },
      choisi: this.reps[rang],
      surReponse: function (a, b) {
        self.reps[rang] = [a, b];
        questionSuivante(self, rang, self.limite,
          function () { self.idx = rang + 1; self.render(); },
          function () { self.compteTout(); self.idx = self.limite; self.phase = 'resultats'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.idx = rang - 1; self.render(); } : null
    });
  };
  JamaisGame.prototype.compteTout = function() {
    var self = this;
    this.compte = [0, 1].map(function (j) {
      var c = { jai: 0, jamais: 0 };
      self.reps.forEach(function (r) { c[r[j]]++; });
      return c;
    });
  };
  JamaisGame.prototype.arrete = function(n) { this.limite = n; this.reps.length = n; };
  JamaisGame.prototype.apercu = function() {
    this.compteTout();
    var a = this.compte[0].jai, b = this.compte[1].jai;
    return { titre: a === b ? tg('kq.egalite', 'Égalité, {{n}} partout !').replace('{{n}}', a)
      : tg('jm.avoue', '{{nom}} a avoué {{x}} fois, {{autre}} {{y}} fois').replace('{{nom}}', this.joueur(a > b ? 0 : 1)).replace('{{autre}}', this.joueur(a > b ? 1 : 0)).replace('{{x}}', Math.max(a, b)).replace('{{y}}', Math.min(a, b)) };
  };

  // Un camembert par joueur. Tout est dessiné en SVG : l'anneau de fond porte
  // la couleur « je n'ai jamais », l'arc par-dessus la part des « j'ai déjà »,
  // et le centre le compte exact. Les libellés vivent sous le disque, jamais
  // dedans : rien ne peut déborder ni passer à la ligne au mauvais endroit.
  JamaisGame.prototype.camembert = function(j, total) {
    var c = this.compte[j];
    var frac = total ? c.jai / total : 0;
    var circ = 2 * Math.PI * 46;
    var carte = el('div', 'jnj-resultat');
    carte.innerHTML =
      '<span class="jnj-resultat-nom">' + esc(this.joueur(j)) + '</span>' +
      '<div class="jnj-camembert">' +
        '<svg viewBox="0 0 120 120" role="img" aria-label="' + esc(this.joueur(j) + deuxPoints() + c.jai + ' / ' + total) + '">' +
          '<circle class="jnj-camembert-fond" cx="60" cy="60" r="46"></circle>' +
          '<circle class="jnj-camembert-part" cx="60" cy="60" r="46" ' +
            'stroke-dasharray="' + (frac * circ).toFixed(2) + ' ' + circ.toFixed(2) + '"></circle>' +
        '</svg>' +
        '<span class="jnj-camembert-valeur">' + c.jai + '<small>/' + total + '</small></span>' +
      '</div>' +
      '<ul class="jnj-legende">' +
        '<li><i class="jnj-puce jnj-puce--jai" aria-hidden="true"></i>' +
          '<span class="jnj-legende-mot">' + esc(this.jtg('legJai', 'J\'ai déjà')) + '</span>' +
          '<b>' + c.jai + '</b></li>' +
        '<li><i class="jnj-puce jnj-puce--jamais" aria-hidden="true"></i>' +
          '<span class="jnj-legende-mot">' + esc(this.jtg('legJamais', 'Je n\'ai jamais')) + '</span>' +
          '<b>' + c.jamais + '</b></li>' +
      '</ul>';
    return carte;
  };

  JamaisGame.prototype.renderResultats = function() {
    var self = this;
    // Le total réellement joué : celui qui s'arrête au palier ne doit pas
    // voir un camembert calculé sur une partie qu'il n'a pas faite.
    var total = this.compte[0].jai + this.compte[0].jamais;

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', '🙊'));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', this.jtg('resultatsTitre', 'Qui a le plus de choses à avouer ?')));
    wrap.appendChild(el('p', 'text-muted-foreground mb-6',
      this.jtg('resultatsSous', 'Sur les {{total}} questions posées à chacun.').replace('{{total}}', total)));

    var duo = el('div', 'jnj-resultats');
    duo.appendChild(this.camembert(0, total));
    duo.appendChild(this.camembert(1, total));
    wrap.appendChild(duo);

    var verdict = el('div', 'jnj-verdict');
    if (this.compte[0].jai === this.compte[1].jai) {
      verdict.innerHTML = '<p>' + esc(this.jtg('phraseEgalite', '')) + '</p>';
    } else {
      var devant = this.compte[0].jai > this.compte[1].jai ? 0 : 1;
      verdict.innerHTML =
        '<p>' + esc(this.jtg('phrasePlus', '').replace('{{nom}}', this.joueur(devant))) + '</p>' +
        '<p>' + esc(this.jtg('phraseAnge', '').replace('{{nom}}', this.joueur(1 - devant))) + '</p>';
    }
    wrap.appendChild(verdict);

    var rejouer = el('button', 'btn btn-cta btn-lg mt-6 mb-2', this.jtg('recommencer', 'Recommencer avec d\'autres questions'));
    rejouer.type = 'button';
    rejouer.addEventListener('click', function() {
      // Une partie a distance est finie pour de bon : on repart de la page.
      if (self.aDistance) { location.reload(); return; }
      // Les cartes qui viennent d'être posées sortent du chapeau : la
      // partie suivante pioche dans ce qui n'a pas encore servi.
      for (var i = 0; i < self.idx; i++) self.dejaVues[self.questions[i].id] = true;
      self.nouvelle();
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'fun' },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ── Qui pourrait, version couple ───────────────────────────
  // Deux joueurs, une question « qui pourrait… » et trois réponses : lui,
  // elle, ou personne. Pas de tours : les deux regardent le même écran et
  // se mettent d'accord (ou pas) avant de taper. Le résultat compte qui a
  // été désigné le plus souvent.
  //
  function QuiPourraitGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'quiPourrait';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];
    this.phase = 'setup';
    this.noms = ['', ''];
    this.limite = Math.min(60, this.pool.length);
    this.etapeA = 10;
    this.questions = [];
    this.idx = 0;
    this.votes = [];              // 0, 1 ou 2 (personne), par question
    this.compte = [0, 0, 0];      // joueur 1, joueur 2, personne
    this.dejaVues = {};
    this.quizType = config.quizType || '';
    this.distance = !!config.distance;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  // Comme le je n'ai jamais : les libellés vivent dans gd.json avec les
  // questions, c'est tgd qui les lit, pas tg.
  QuiPourraitGame.prototype.qtg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  QuiPourraitGame.prototype.joueur = function(i) {
    return this.noms[i] || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1));
  };

  QuiPourraitGame.prototype.tirer = function() {
    var self = this;
    var fraiches = this.pool.filter(function(q) { return !self.dejaVues[q.id]; });
    var revues = this.pool.filter(function(q) { return self.dejaVues[q.id]; });
    this.questions = shuffleArray(fraiches).concat(shuffleArray(revues));
  };

  QuiPourraitGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'resultats') this.renderResultats();
    else this.renderJeu();
  };

  QuiPourraitGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('qp-nom', { genre: true });
    var ecran = ecranDepart({
      titre: this.qtg('setupTitre', 'Qui pourrait ?'),
      meta: pastilleMeta(this.limite, null, dureeEstimee(this.limite, 7), this),
      corps: [grille],
      bouton: this.qtg('commencer', 'On commence !'),
      onStart: function() {
        self.joueurs = grille.lireJoueurs();
        self.noms = [self.joueurs[0].name, self.joueurs[1].name];
        self.nouvelle();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta }));
    this.container.appendChild(ecran.wrap);
  };
  QuiPourraitGame.prototype.nouvelle = function() {
    this.tirer();
    this.limite = Math.min(60, this.questions.length);
    this.idx = 0; this.votes = []; this.compte = [0, 0, 0];
    nouvellePartie(this);
    this.phase = 'jeu';
    this.render();
    smoothScroll(this.container, 'start');
  };

  // A distance chacun designe de son cote : les deux designations comptent,
  // et le total affiche reste le nombre de questions.
  QuiPourraitGame.prototype.idsDepart = function () {
    this.limite = 20;
    this.tirer();
    return this.questions.slice(0, this.limite).map(function (q) { return q.id; });
  };
  QuiPourraitGame.prototype.appliquerTirage = function (ids) {
    if (!remettreDansLOrdre(this, ids)) return false;
    this.limite = this.questions.length;
    return true;
  };
  QuiPourraitGame.prototype.demarrerADistance = function (salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    var joueurs = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.noms = [joueurs[0].name, joueurs[1].name];
    this.aDistance = true;
    this.phase = 'jeu';
    var total = Math.min(this.limite, this.questions.length);
    new TourParTour({
      moteur: this, salon: salon, moi: moi, noms: this.noms.slice(),
      total: total,
      question: function (idx) {
        return {
          sur: self.qtg('grandTitre', 'Qui pourrait'),
          texte: self.questions[idx].texte,
          options: [
            { id: 0, texte: self.joueur(0) },
            { id: 1, texte: self.joueur(1) },
            { id: 2, texte: self.qtg('personne', 'Personne') }
          ]
        };
      },
      progression: function (idx) {
        return self.qtg('questionSur', 'Question {{n}} / {{total}}').replace('{{n}}', idx + 1).replace('{{total}}', total);
      },
      surFin: function (a, b) {
        self.compte = [0, 0, 0];
        [a, b].forEach(function (serie) {
          serie.forEach(function (v) { var k = Number(v); if (k >= 0 && k <= 2) self.compte[k]++; });
        });
        self.votesParQuestion = 2;
        self.idx = total;
        self.phase = 'resultats';
        self.render();
      }
    });
  };

  QuiPourraitGame.prototype.renderJeu = function() {
    var self = this;
    var rang = this.idx;
    var persos = persosDe(this.joueurs || null);
    ecranQuestion(this, {
      rang: rang, total: this.limite,
      sur: this.qtg('grandTitre', 'Qui pourrait'),
      texte: this.questions[rang].texte,
      forme: 'joueurs',
      options: [0, 1].map(function (j) { return { id: j, texte: self.joueur(j), dessin: mascotteSvg(persos[j], j ? 'mignon' : 'salut', 46) }; })
        .concat([{ id: 2, signe: '🤷', texte: this.qtg('personne', 'Personne') }]),
      choisi: this.votes[rang],
      signes: ['🏆', '✨', '🎉'],
      surReponse: function (v) {
        self.votes[rang] = v;
        questionSuivante(self, rang, self.limite,
          function () { self.idx = rang + 1; self.render(); },
          function () { self.compteTout(); self.idx = self.limite; self.phase = 'resultats'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.idx = rang - 1; self.render(); } : null
    });
  };
  QuiPourraitGame.prototype.compteTout = function() {
    var c = [0, 0, 0];
    this.votes.forEach(function (v) { c[v]++; });
    this.compte = c;
  };
  QuiPourraitGame.prototype.arrete = function(n) { this.limite = n; this.votes.length = n; };
  QuiPourraitGame.prototype.apercu = function() {
    this.compteTout();
    return { titre: quiMene([this.joueur(0), this.joueur(1)], this.compte) };
  };

  QuiPourraitGame.prototype.renderResultats = function() {
    var self = this;
    // A distance chaque question recoit deux designations : le total affiche
    // reste le nombre de questions posees.
    var total = Math.round((this.compte[0] + this.compte[1] + this.compte[2]) / (this.votesParQuestion || 1));

    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', '🏆'));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', this.qtg('resultatsTitre', 'Le verdict')));
    wrap.appendChild(el('p', 'text-muted-foreground mb-6',
      this.qtg('resultatsSous', 'Sur {{total}} questions.').replace('{{total}}', total)));

    var duo = el('div', 'qp-resultats');
    [0, 1].forEach(function(j) {
      var carte = el('div', 'qp-resultat qp-resultat--' + (j === 0 ? 'vert' : 'jaune'));
      carte.innerHTML =
        '<span class="qp-resultat-nom">' + esc(self.joueur(j)) + '</span>' +
        '<span class="qp-resultat-nb">' + self.compte[j] + '</span>' +
        '<span class="qp-resultat-mot">' + esc(self.qtg('resultatFois', 'fois')) + '</span>';
      duo.appendChild(carte);
    });
    wrap.appendChild(duo);
    if (this.compte[2] > 0) {
      wrap.appendChild(el('p', 'qp-resultat-personne',
        this.qtg('resultatPersonne', 'Et {{n}} fois, personne.').replace('{{n}}', this.compte[2])));
    }

    var verdict = el('div', 'jnj-verdict');
    if (this.compte[0] === this.compte[1]) {
      verdict.innerHTML = '<p>' + esc(this.qtg('phraseEgalite', '')) + '</p>';
    } else {
      var devant = this.compte[0] > this.compte[1] ? 0 : 1;
      verdict.innerHTML =
        '<p>' + esc(this.qtg('phrasePlus', '').replace('{{nom}}', this.joueur(devant))) + '</p>' +
        '<p>' + esc(this.qtg('phraseAutre', '').replace('{{nom}}', this.joueur(1 - devant))) + '</p>';
    }
    wrap.appendChild(verdict);

    var rejouer = el('button', 'btn btn-cta btn-lg mt-6 mb-2', this.qtg('recommencer', 'Recommencer avec d\'autres questions'));
    rejouer.type = 'button';
    rejouer.addEventListener('click', function() {
      if (self.aDistance) { location.reload(); return; }
      for (var i = 0; i < self.idx; i++) self.dejaVues[self.questions[i].id] = true;
      self.nouvelle();
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'fun' },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ─── Questions rapides : 3, 2, 1, répondez ! ────────────────
  // L'idée de Thomas (6 novembre 2026) : la question s'affiche avec un compte
  // à rebours, 3, 2, 1, « Répondez ! », chacun crie sa réponse, et deux
  // secondes plus tard l'écran demande qui a gagné : l'un, l'autre, égalité
  // (un point chacun) ou personne (aucun point). Un seul téléphone posé entre
  // les deux, sans mode à distance : la vitesse se joue en face.
  //
  // Comme le qui pourrait, l'écran de jeu est monté une seule fois. Le compte
  // à rebours et le panneau du gagnant occupent la même case (.rq-zone) et ne
  // font que s'échanger la visibilité : la carte ne change jamais de hauteur
  // et les boutons tombent toujours au même endroit sous le pouce. Chaque
  // question porte un jeton : un minuteur resté d'une question passée
  // (rejouer, retour au départ) ne touche jamais l'écran suivant.
  function RapiditeGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'questionsRapides';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];   // { id, texte, cat }
    this.phase = 'setup';
    this.noms = ['', ''];
    this.limite = 30;                     // un résultat toutes les dix questions
    this.etapeA = 10;
    this.questions = [];
    this.idx = 0;
    this.points = [0, 0];
    this.egalites = 0;
    this.personne = 0;
    this.dejaVues = {};
    this.ui = null;
    this.jeton = 0;
    // Le temps de lire la question pendant le décompte, celui de crier sa
    // réponse, puis l'écran demande qui a gagné.
    this.tempo = { chiffre: 800, reponse: 1000 };
    this.quizType = config.quizType || '';
    this.render();
  }

  RapiditeGame.prototype.qtg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  RapiditeGame.prototype.joueur = function(i) {
    return this.noms[i] || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1));
  };

  RapiditeGame.prototype.calme = function() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  // Le tirage : une file par catégorie, les questions pas encore vues en
  // premier, puis les files entrelacées dans un ordre tiré à chaque tour.
  // Une partie de dix questions mélange donc souvenirs, questions sur l'autre
  // et réflexes, et une catégorie ne revient pas deux fois de suite tant que
  // les autres ont encore des questions.
  RapiditeGame.prototype.tirer = function() {
    var self = this;
    var files = {}, cats = [];
    this.pool.forEach(function(q) {
      if (!files[q.cat]) { files[q.cat] = { neuves: [], vues: [] }; cats.push(q.cat); }
      files[q.cat][self.dejaVues[q.id] ? 'vues' : 'neuves'].push(q);
    });
    var listes = cats.map(function(c) { return shuffleArray(files[c].neuves).concat(shuffleArray(files[c].vues)); });
    var tirage = [], derniere = -1;
    for (;;) {
      var tour = [];
      for (var i = 0; i < listes.length; i++) if (listes[i].length) tour.push(i);
      if (!tour.length) break;
      tour = shuffleArray(tour);
      if (tour.length > 1 && tour[0] === derniere) { var t = tour[0]; tour[0] = tour[1]; tour[1] = t; }
      for (var k = 0; k < tour.length; k++) tirage.push(listes[tour[k]].shift());
      derniere = tour[tour.length - 1];
    }
    this.questions = tirage;
  };

  RapiditeGame.prototype.render = function() {
    this.jeton++;                         // tout minuteur en cours devient caduc
    this.container.innerHTML = '';
    this.ui = null;
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'resultats') this.renderResultats();
    else this.renderJeu();
  };

  RapiditeGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('rq-nom');
    this.container.appendChild(ecranDepart({
      titre: this.qtg('setupTitre', 'Questions rapides'),
      meta: pastilleMeta(this.limite, null, dureeEstimee(this.limite, 9), this),
      corps: [grille],
      bouton: this.qtg('commencer', 'C\'est parti !'),
      onStart: function() {
        var j = grille.lireJoueurs();
        self.noms = [j[0].name, j[1].name];
        self.tirer();
        self.nouvellePartie();
        smoothScroll(self.container, 'start');
      }
    }).wrap);
  };

  RapiditeGame.prototype.nouvellePartie = function() {
    this.limite = Math.min(30, this.questions.length);
    nouvellePartie(this);
    this.idx = 0;
    this.points = [0, 0];
    this.egalites = 0;
    this.personne = 0;
    this.phase = 'jeu';
    this.render();
  };

  RapiditeGame.prototype.renderJeu = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine rq-jeu quiz-question-enter');

    var barre = el('div', 'quiz-progress-wrapper');
    barre.innerHTML =
      '<div class="quiz-progress-header">' +
        '<span class="quiz-progress-label"></span>' +
        '<span class="quiz-progress-pct"></span>' +
      '</div>' +
      '<div class="quiz-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100">' +
        '<div class="quiz-progress-fill"></div>' +
      '</div>';
    wrap.appendChild(barre);

    // Le score en direct, aux couleurs des deux personnages.
    var scores = el('div', 'rq-scores');
    scores.innerHTML = [0, 1].map(function(j) {
      return '<span class="rq-score rq-score--' + (j ? 'b' : 'a') + '">' +
        '<span class="rq-score-nom">' + esc(self.joueur(j)) + '</span>' +
        '<span class="rq-score-nb">' + self.points[j] + '</span></span>';
    }).join('');
    wrap.appendChild(scores);

    var carte = el('div', 'rq-carte');
    carte.innerHTML =
      '<p class="rq-cat"></p>' +
      '<p class="rq-question"></p>' +
      '<div class="rq-zone" data-etat="compte">' +
        '<div class="rq-compte" data-vue="chiffre" aria-live="assertive"><span class="rq-signal"></span></div>' +
        '<div class="rq-panneau">' +
          '<p class="rq-panneau-titre" aria-live="polite"></p>' +
          '<div class="rq-choix">' +
            '<button type="button" class="rq-btn rq-btn--a"><span class="rq-btn-nom">' + esc(this.joueur(0)) + '</span></button>' +
            '<button type="button" class="rq-btn rq-btn--b"><span class="rq-btn-nom">' + esc(this.joueur(1)) + '</span></button>' +
          '</div>' +
          '<div class="rq-autres">' +
            '<button type="button" class="rq-autre rq-egal"><span class="rq-autre-mot">' + esc(this.qtg('egalite', 'Égalité')) + '</span>' +
              '<span class="rq-autre-aide">' + esc(this.qtg('egaliteAide', '+1 chacun')) + '</span></button>' +
            '<button type="button" class="rq-autre rq-personne"><span class="rq-autre-mot">' + esc(this.qtg('personne', 'Personne')) + '</span>' +
              '<span class="rq-autre-aide">' + esc(this.qtg('personneAide', 'aucun point')) + '</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    wrap.appendChild(carte);

    var boutons = [
      carte.querySelector('.rq-btn--a'), carte.querySelector('.rq-btn--b'),
      carte.querySelector('.rq-egal'), carte.querySelector('.rq-personne')
    ];
    this.ui = {
      label: barre.querySelector('.quiz-progress-label'),
      pct: barre.querySelector('.quiz-progress-pct'),
      barreRole: barre.querySelector('.quiz-progress-bar'),
      fill: barre.querySelector('.quiz-progress-fill'),
      puces: scores.querySelectorAll('.rq-score'),
      nombres: scores.querySelectorAll('.rq-score-nb'),
      cat: carte.querySelector('.rq-cat'),
      question: carte.querySelector('.rq-question'),
      zone: carte.querySelector('.rq-zone'),
      compte: carte.querySelector('.rq-compte'),
      signal: carte.querySelector('.rq-signal'),
      titre: carte.querySelector('.rq-panneau-titre'),
      boutons: boutons
    };
    // Le compte à rebours et le titre du panneau ne changent que la valeur
    // de leur nœud de texte, jamais la liste des éléments : la bannière
    // publicitaire posée au-dessus du moteur (bandeauDuTest, pub.js) se
    // réajuste à chaque ajout ou retrait d'élément dans le moteur, et un
    // chiffre remplacé chaque seconde l'aurait fait grandir juste avant
    // l'apparition des boutons, sous le pouce.
    this.ui.signalTexte = this.ui.signal.appendChild(document.createTextNode(''));
    this.ui.titreTexte = this.ui.titre.appendChild(document.createTextNode(''));
    boutons.forEach(function(b, k) {
      b.addEventListener('click', function() { self.repondre(k, b); });
    });

    this.container.appendChild(wrap);
    this.majQuestion(false);
    this.lancer();
  };

  // Ce qui change d'une question à l'autre : la barre, la catégorie et la
  // question, qui entre avec un petit fondu.
  RapiditeGame.prototype.majQuestion = function(anime) {
    var q = this.questions[this.idx];
    var p = progresQuestion(this, { rang: this.idx, total: this.limite });
    var pct = Math.round((p.fait / p.sur) * 100);
    this.ui.label.textContent = p.label;
    this.ui.pct.textContent = p.droite;
    this.ui.fill.style.width = Math.max(4, pct) + '%';
    this.ui.barreRole.setAttribute('aria-valuenow', String(pct));
    var icones = { souvenir: '📍', autre: '👀', reflexe: '⚡' };
    var cat = this.qtg('cat_' + q.cat, '');
    this.ui.cat.textContent = cat ? (icones[q.cat] || '⚡') + ' ' + cat : '';
    this.ui.question.textContent = insecables(q.texte);
    if (anime && !this.calme() && this.ui.question.animate) {
      this.ui.question.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
      this.ui.cat.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
    }
  };

  // Le compte à rebours d'une question : 3, 2, 1, « Répondez ! », puis le
  // panneau du gagnant deux secondes plus tard. Un seul élément affiche les
  // chiffres puis « Répondez ! » : sa forme suit l'attribut data-vue, son
  // texte change dans son nœud, et l'entrée de chaque étape est animée sans
  // toucher au DOM. Les boutons restent sourds tant que le panneau est caché.
  RapiditeGame.prototype.lancer = function() {
    var self = this;
    var jeton = ++this.jeton;
    var ui = this.ui;
    ui.zone.setAttribute('data-etat', 'compte');
    ui.titreTexte.data = '';
    ui.boutons.forEach(function(b) { b.disabled = true; });
    var etapes = ['3', '2', '1'];
    var i = 0;
    function montrer(texte, go) {
      ui.compte.setAttribute('data-vue', go ? 'go' : 'chiffre');
      ui.signalTexte.data = texte;
      if (self.calme() || !ui.signal.animate) return;
      if (self._anim) { try { self._anim.cancel(); } catch (e) {} }
      self._anim = go
        ? ui.signal.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }],
            { duration: 450, easing: 'cubic-bezier(.3, 1.4, .6, 1)' })
        : ui.signal.animate([
            { opacity: 0, transform: 'scale(1.5)' },
            { opacity: 1, transform: 'scale(1)', offset: .2 },
            { opacity: 1, transform: 'scale(1)', offset: .8 },
            { opacity: .25, transform: 'scale(.86)' }
          ], { duration: 900, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' });
    }
    function suivant() {
      if (jeton !== self.jeton) return;
      if (i < etapes.length) {
        montrer(etapes[i++], false);
        setTimeout(suivant, self.tempo.chiffre);
        return;
      }
      montrer(insecables(self.qtg('repondez', 'Répondez !')), true);
      setTimeout(function() {
        if (jeton !== self.jeton) return;
        ui.zone.setAttribute('data-etat', 'panneau');
        ui.titreTexte.data = insecables(self.qtg('quiGagne', 'Qui a gagné ?'));
        ui.boutons.forEach(function(b) { b.disabled = false; });
      }, self.tempo.reponse);
    }
    suivant();
  };

  RapiditeGame.prototype.sautille = function(noeud) {
    if (!noeud || !noeud.animate || this.calme()) return;
    noeud.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
  };

  // 0 : le premier joueur, 1 : le second, 2 : égalité, 3 : personne.
  RapiditeGame.prototype.repondre = function(cible, bouton) {
    var self = this;
    if (this.ui.zone.getAttribute('data-etat') !== 'panneau') return;
    if (!answerLock(this, 600)) return;
    var gagnants = cible === 2 ? [0, 1] : (cible < 2 ? [cible] : []);
    gagnants.forEach(function(j) {
      self.points[j]++;
      self.ui.nombres[j].textContent = self.points[j];
      self.sautille(self.ui.puces[j]);
    });
    if (cible === 2) this.egalites++;
    if (cible === 3) this.personne++;
    bouton.classList.add('rq-btn--pris');
    var jeton = this.jeton;
    setTimeout(function() {
      if (jeton !== self.jeton) return;
      bouton.classList.remove('rq-btn--pris');
      var etape = false;
      questionSuivante(self, self.idx, self.limite, function() {
        self.idx++;
        if (etape) { self.render(); return; }
        self.majQuestion(true);
        self.lancer();
      }, function() {
        self.idx++;
        self.phase = 'resultats';
        self.render();
      });
      etape = true;
    }, 450);
  };

  RapiditeGame.prototype.scoreTexte = function(cle, repli) {
    return this.qtg(cle, repli)
      .replace('{{a}}', this.joueur(0)).replace('{{pa}}', this.points[0])
      .replace('{{b}}', this.joueur(1)).replace('{{pb}}', this.points[1]);
  };

  RapiditeGame.prototype.arrete = function(n) { this.limite = n; };
  RapiditeGame.prototype.apercu = function() { return { titre: quiMene([this.joueur(0), this.joueur(1)], this.points) }; };

  RapiditeGame.prototype.renderResultats = function() {
    var self = this;
    var a = this.points[0], b = this.points[1];
    var g = a === b ? -1 : (a > b ? 0 : 1);
    var wrap = el('div', 'quiz-engine quiz-result-card text-center rq-fin');

    // Le podium : chaque personnage au-dessus de son score, celui qui gagne
    // saute de joie et l'autre boude ; à égalité, les deux rient.
    var poses = g === -1 ? ['rire', 'rire'] : (g === 0 ? ['joie', 'boude'] : ['boude', 'joie']);
    var podium = el('div', 'rq-podium');
    podium.innerHTML = [0, 1].map(function(j) {
      var nom = j ? 'violet' : 'rose';
      var etat = g === -1 ? ' rq-podium-joueur--egal' : (g === j ? ' rq-podium-joueur--gagne' : '');
      return '<div class="rq-podium-joueur rq-podium-joueur--' + (j ? 'b' : 'a') + etat + '">' +
        (g === j ? '<span class="rq-couronne" aria-hidden="true">👑</span>' : '') +
        '<span class="rq-podium-perso">' + mascotteSvg(nom, poses[j], j ? 82 : 76) + '</span>' +
        '<span class="rq-podium-nom">' + esc(self.joueur(j)) + '</span>' +
        '<span class="rq-podium-nb">' + self.points[j] + '</span>' +
        '<span class="rq-podium-mot">' + esc(self.qtg(self.points[j] === 1 ? 'point1' : 'points', 'points')) + '</span>' +
      '</div>';
    }).join('');

    var titre = g === -1
      ? this.qtg('egaliteTitre', 'Égalité parfaite !')
      : this.qtg('gagneTitre', '{{nom}} gagne la partie !').replace('{{nom}}', this.joueur(g));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2 rq-fin-titre', esc(insecables(titre))));
    wrap.appendChild(el('p', 'text-muted-foreground mb-5',
      esc(this.qtg('resultatsSous', 'Sur {{total}} questions.').replace('{{total}}', this.idx))));
    wrap.appendChild(podium);

    // La phrase dépend de l'écart, pas seulement du gagnant.
    var ecart = Math.abs(a - b), cle;
    if (g === -1) cle = 'phraseEgalite';
    else if (ecart <= 2) cle = 'phraseSerree';
    else if (ecart <= 4) cle = 'phraseClaire';
    else cle = 'phraseNette';
    var phrase = this.qtg(cle, '');
    if (g !== -1) phrase = phrase.replace('{{nom}}', this.joueur(g)).replace('{{autre}}', this.joueur(1 - g));
    var verdict = el('div', 'jnj-verdict');
    var html = '<p>' + esc(insecables(phrase)) + '</p>';
    if (this.egalites > 0) {
      html += '<p>' + esc(insecables(this.qtg(this.egalites === 1 ? 'resultatEgalite1' : 'resultatEgalites', '')
        .replace('{{n}}', this.egalites))) + '</p>';
    }
    if (this.personne > 0) {
      html += '<p>' + esc(insecables(this.qtg(this.personne === 1 ? 'resultatPersonne1' : 'resultatPersonne', '')
        .replace('{{n}}', this.personne))) + '</p>';
    }
    verdict.innerHTML = html;
    wrap.appendChild(verdict);

    var rejouer = el('button', 'btn btn-cta btn-lg mt-6 mb-2', esc(insecables(this.qtg('recommencer', 'La revanche !'))));
    rejouer.type = 'button';
    rejouer.addEventListener('click', function() {
      for (var i = 0; i < self.idx; i++) self.dejaVues[self.questions[i].id] = true;
      self.tirer();
      self.nouvellePartie();
      smoothScroll(self.container, 'start');
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'fun' },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ─── Le bilan de l'année à deux : le jeu du Nouvel An ─────
  // Sur la liste d'idées validée par Thomas (7 novembre 2026). Un jeu à faire
  // le soir du 31 décembre ou dans les premiers jours de janvier, sur un seul
  // téléphone posé entre les deux. Quatre manches, toujours dans cet ordre :
  // les souvenirs de l'année, les trophées de l'année (on décide ensemble qui
  // le mérite et on touche son prénom), ce qu'on en retient, et l'année
  // prochaine. Une carte de discussion dit qui répond le premier, chacun son
  // tour. À la fin, une résolution de couple facultative, puis le bilan : les
  // trophées de chacun et la résolution, que le bouton de partage envoie ou
  // copie. Le dernier bilan reste sur ce téléphone (localStorage, NAN_CLE) :
  // l'année suivante, l'écran de départ rappelle la résolution prise.
  // L'année se lit sur l'horloge : de juillet à décembre on fait le bilan de
  // l'année en cours, de janvier à juin celui de l'année d'avant.
  var NAN_CLE = 'qc-nouvel-an';
  function NouvelAnGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'nouvelAn';
    this.lang = config.lang || 'fr';
    // { id, emoji, trophees, questions: [{ id, texte, question, emoji }] }
    this.manches = config.manches || [];
    this.parId = {};
    var self = this;
    this.manches.forEach(function(m) {
      m.questions.forEach(function(q) { self.parId[q.id] = q; });
    });
    this.phase = 'setup';
    this.noms = ['', ''];
    this.genres = [null, null];
    this.parManche = 3;                    // partie courte ; la complète en pose 6
    this.cartes = [];                      // { manche, rang, q, debut }
    this.idx = 0;
    this.trophees = {};                    // id du trophée → 0, 1, ou 2 pour les deux
    this.resolution = '';
    this.bilan = null;
    this.dejaVues = {};
    this.jeton = 0;
    var d = new Date();
    this.annee = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
    this.render();
  }

  NouvelAnGame.prototype.qtg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  NouvelAnGame.prototype.joueur = function(i, noms) {
    var n = (noms || this.noms)[i];
    return n || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1));
  };

  // Le personnage de chacun : son genre s'il l'a donné, sinon son rang.
  NouvelAnGame.prototype.perso = function(i, genres) {
    return mascotteDe({ genre: (genres || this.genres)[i] }, i);
  };

  NouvelAnGame.prototype.calme = function() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  // {{annee}} : l'année du bilan ; {{suivante}} : celle des résolutions.
  NouvelAnGame.prototype.avecAnnee = function(texte, annee) {
    var a = annee || this.annee;
    return String(texte || '').replace(/\{\{annee\}\}/g, a).replace(/\{\{suivante\}\}/g, a + 1);
  };

  // Le bilan gardé sur ce téléphone, relu champ par champ : il vient d'un
  // stockage que n'importe quel script de la page peut écrire.
  NouvelAnGame.prototype.lireBilan = function() {
    var b;
    try { b = JSON.parse(localStorage.getItem(NAN_CLE) || 'null'); } catch (e) { return null; }
    if (!b || typeof b !== 'object' || typeof b.annee !== 'number' || b.annee < 2000 || b.annee > 2200) return null;
    var self = this, propre = { annee: b.annee, noms: ['', ''], genres: [null, null], trophees: {}, resolution: '' };
    [0, 1].forEach(function(i) {
      if (b.noms && typeof b.noms[i] === 'string') propre.noms[i] = b.noms[i].slice(0, 40);
      if (b.genres && (b.genres[i] === 'homme' || b.genres[i] === 'femme')) propre.genres[i] = b.genres[i];
    });
    if (b.trophees && typeof b.trophees === 'object') {
      Object.keys(b.trophees).forEach(function(id) {
        var k = b.trophees[id];
        if (self.parId[id] && (k === 0 || k === 1 || k === 2)) propre.trophees[id] = k;
      });
    }
    if (typeof b.resolution === 'string') propre.resolution = b.resolution.slice(0, 160);
    return propre;
  };

  NouvelAnGame.prototype.garderBilan = function(b) {
    try { localStorage.setItem(NAN_CLE, JSON.stringify(b)); } catch (e) {}
  };

  // Le tirage : dans chaque manche, les questions pas encore posées depuis
  // l'arrivée sur la page d'abord, puis les autres ; les manches gardent
  // leur ordre. Celui qui répond le premier change à chaque carte de
  // discussion, en partant d'un des deux au hasard.
  NouvelAnGame.prototype.tirer = function() {
    var self = this, cartes = [];
    var tour = Math.random() < 0.5 ? 0 : 1;
    this.manches.forEach(function(m, rang) {
      var neuves = [], vues = [];
      m.questions.forEach(function(q) { (self.dejaVues[q.id] ? vues : neuves).push(q); });
      shuffleArray(neuves).concat(shuffleArray(vues)).slice(0, self.parManche).forEach(function(q) {
        cartes.push({ manche: m, rang: rang, q: q, debut: m.trophees ? -1 : (tour++) % 2 });
      });
    });
    this.cartes = cartes;
    this.idx = 0;
    this.trophees = {};
    this.resolution = '';
  };

  NouvelAnGame.prototype.render = function() {
    this.jeton++;                         // tout minuteur en cours devient caduc
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'manche') this.renderManche();
    else if (this.phase === 'resolution') this.renderResolution();
    else if (this.phase === 'bilan') this.renderBilan();
    else this.renderCarte();
  };

  // Le bilan d'une année précédente, gardé sur ce téléphone : sa résolution
  // revient, et on peut le revoir. Celui de l'année en cours aussi.
  NouvelAnGame.prototype.carteSouvenir = function(ancien) {
    var self = this;
    var meme = ancien.annee === this.annee;
    var carte = el('div', 'nan-capsule');
    carte.appendChild(el('p', 'nan-capsule-titre', esc(insecables(this.avecAnnee(
      this.qtg(meme ? 'dejaTitre' : 'capsuleTitre', 'Votre bilan {{annee}}'), ancien.annee)))));
    if (!meme && ancien.resolution) {
      carte.appendChild(el('p', 'nan-capsule-texte', esc(insecables(this.avecAnnee(this.qtg('capsuleTexte', ''), ancien.annee)))));
      carte.appendChild(el('blockquote', 'nan-capsule-citation', esc(ancien.resolution)));
      carte.appendChild(el('p', 'nan-capsule-texte', esc(insecables(this.qtg('capsuleQuestion', '')))));
    } else if (meme) {
      carte.appendChild(el('p', 'nan-capsule-texte', esc(insecables(this.qtg('dejaTexte', '')))));
    }
    var revoir = el('button', 'btn btn-outline btn-sm nan-capsule-btn', esc(this.qtg('revoir', 'Revoir ce bilan')));
    revoir.type = 'button';
    revoir.addEventListener('click', function() {
      self.bilan = ancien;
      self.phase = 'bilan';
      self.render();
    });
    carte.appendChild(revoir);
    return carte;
  };

  NouvelAnGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('nan-nom', { genre: true });

    var ecran;
    function meta() {
      var n = self.parManche * self.manches.length;
      return pastilleMeta(n, self.qtg('longueurMot', 'cartes'), dureeEstimee(n, 75));
    }
    var choixWrap = choixLongueur([3, 6].map(function (n) { return { n: n, montre: n * self.manches.length, unite: self.qtg('longueurMot', 'cartes') }; }),
      this.parManche, function (n) { self.parManche = n; ecran.meta.innerHTML = meta(); });

    var corps = [];
    var ancien = this.lireBilan();
    if (ancien) corps.push(this.carteSouvenir(ancien));
    corps.push(grille, choixWrap);

    ecran = ecranDepart({
      poses: ['joie', 'amoureux'],
      titre: this.avecAnnee(this.qtg('setupTitre', 'Le bilan de l\'année à deux')),
      meta: meta(),
      corps: corps,
      bouton: this.qtg('commencer', 'On commence !'),
      onStart: function() {
        self.noms = [
          grille.querySelector('#nan-nom1').value.trim().slice(0, 40),
          grille.querySelector('#nan-nom2').value.trim().slice(0, 40)
        ];
        self.genres = grille.lireGenres();
        self.tirer();
        self.phase = 'manche';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(ecran.wrap);
  };

  // L'annonce d'une manche, avant sa première carte.
  NouvelAnGame.prototype.renderManche = function() {
    var self = this;
    var c = this.cartes[this.idx];
    var m = c.manche;
    var wrap = el('div', 'quiz-engine funny-palier nan-palier nan-palier--' + m.id + ' animate-fade-in');
    wrap.appendChild(el('div', 'funny-palier-emoji', m.emoji));
    wrap.appendChild(el('div', 'funny-palier-rang', esc(this.qtg('mancheRang', 'Manche {{n}} sur {{total}}')
      .replace('{{n}}', c.rang + 1).replace('{{total}}', this.manches.length))));
    wrap.appendChild(el('h2', 'funny-palier-titre', esc(insecables(this.avecAnnee(this.qtg('manche_' + m.id, ''))))));
    var desc = this.qtg('mancheDesc_' + m.id, '');
    if (desc) wrap.appendChild(el('p', 'funny-palier-desc', esc(insecables(this.avecAnnee(desc)))));
    var btn = el('button', 'btn btn-cta btn-gradient funny-palier-btn', esc(this.qtg('mancheBouton', 'C\'est parti')));
    btn.type = 'button';
    btn.addEventListener('click', function() { self.phase = 'carte'; self.render(); });
    wrap.appendChild(btn);
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  NouvelAnGame.prototype.renderCarte = function() {
    var self = this;
    var c = this.cartes[this.idx];
    var m = c.manche, q = c.q;
    var total = this.cartes.length;
    var wrap = el('div', 'quiz-engine nan-jeu quiz-question-enter');
    var qui = c.debut >= 0 ? c.debut : 0;
    renderProgressBar(wrap, this.idx, total,
      this.qtg('progression', 'Carte {{n}}/{{total}}').replace('{{n}}', this.idx + 1).replace('{{total}}', total),
      { marche: this.perso(qui), attend: this.perso(1 - qui) });

    var carte = el('div', 'funny-carte nan-carte funny-carte--nan-' + m.id);
    var etiquette = el('div', 'funny-carte-etiquette');
    etiquette.innerHTML = '<span aria-hidden="true">' + m.emoji + '</span>' +
      '<span>' + esc(this.avecAnnee(this.qtg('manche_' + m.id, ''))) + '</span>';
    carte.appendChild(etiquette);

    if (m.trophees) {
      carte.appendChild(el('div', 'nan-trophee-emoji', '<span aria-hidden="true">' + (q.emoji || '🏆') + '</span>'));
      carte.appendChild(el('h3', 'funny-carte-question nan-trophee-nom', esc(insecables(q.texte))));
      if (q.question) carte.appendChild(el('p', 'nan-trophee-question', esc(insecables(this.avecAnnee(q.question)))));
      var choix = el('div', 'nan-choix');
      [0, 1, 2].forEach(function(k) {
        var pris = self.trophees[q.id] === k;
        var b = el('button', 'nan-choix-btn nan-choix-btn--' + (k === 2 ? 'deux' : self.perso(k)) + (pris ? ' is-choisi' : ''));
        b.type = 'button';
        b.setAttribute('aria-pressed', pris ? 'true' : 'false');
        b.innerHTML = '<span class="nan-choix-nom">' + esc(k === 2 ? self.qtg('lesDeux', 'Les deux') : self.joueur(k)) + '</span>';
        b.addEventListener('click', function() { self.donnerTrophee(q.id, k, b, choix); });
        choix.appendChild(b);
      });
      carte.appendChild(choix);
      carte.appendChild(el('p', 'funny-carte-consigne', esc(insecables(this.qtg('tropheeConsigne', '')))));
    } else {
      carte.appendChild(el('h3', 'funny-carte-question', esc(insecables(this.avecAnnee(q.texte)))));
      var tour = el('div', 'nan-tour');
      tour.innerHTML = badgeDeTour(this.joueur(c.debut),
        insecables(this.qtg('commence', '{{nom}} commence').replace('{{nom}}', this.joueur(c.debut))),
        this.perso(c.debut) === 'violet' ? 1 : 0);
      carte.appendChild(tour);
      carte.appendChild(el('p', 'funny-carte-consigne', esc(insecables(this.qtg('consigne', '')))));
    }
    wrap.appendChild(carte);

    var nav = el('div', 'funny-nav');
    if (this.idx > 0) {
      var retour = el('button', 'btn btn-ghost funny-nav-retour');
      retour.type = 'button';
      retour.innerHTML = '&larr; ' + esc(this.qtg('precedente', tg('question.previousQuestion', 'Précédent')));
      retour.addEventListener('click', function() { self.idx--; self.phase = 'carte'; self.render(); });
      nav.appendChild(retour);
    } else {
      nav.appendChild(el('div'));
    }
    // Une carte de trophée avance quand on touche un prénom ; revenue par
    // « Précédent », elle garde le choix fait et propose de passer.
    if (!m.trophees || this.trophees[q.id] !== undefined) {
      var suite = el('button', 'btn btn-cta funny-nav-suivante');
      suite.type = 'button';
      suite.innerHTML = esc(this.qtg(this.idx === total - 1 ? 'derniere' : 'suivante', 'Suivant')) + ' &rarr;';
      suite.addEventListener('click', function() { self.avancer(); });
      nav.appendChild(suite);
    }
    wrap.appendChild(nav);
    this.container.appendChild(wrap);
  };

  NouvelAnGame.prototype.donnerTrophee = function(id, k, bouton, choix) {
    var self = this, jeton = this.jeton;
    if (this.verrou === jeton) return;
    this.verrou = jeton;
    this.trophees[id] = k;
    choix.querySelectorAll('.nan-choix-btn').forEach(function(b) {
      b.classList.remove('is-choisi'); b.setAttribute('aria-pressed', 'false');
    });
    bouton.classList.add('is-choisi');
    bouton.setAttribute('aria-pressed', 'true');
    setTimeout(function() { if (self.jeton === jeton) self.avancer(); }, this.calme() ? 0 : 420);
  };

  NouvelAnGame.prototype.avancer = function() {
    var c = this.cartes[this.idx];
    if (c) this.dejaVues[c.q.id] = true;
    if (this.idx >= this.cartes.length - 1) {
      this.phase = 'resolution';
      this.render();
      smoothScroll(this.container, 'start');
      return;
    }
    this.idx++;
    // Le passage à une nouvelle manche s'annonce.
    this.phase = this.cartes[this.idx].rang !== c.rang ? 'manche' : 'carte';
    this.render();
  };

  NouvelAnGame.prototype.renderResolution = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine nan-resolution animate-fade-in');
    wrap.appendChild(el('div', 'funny-palier-emoji', '<span aria-hidden="true">✨</span>'));
    var titre = this.avecAnnee(this.qtg('resolutionTitre', 'Votre résolution de couple pour {{suivante}}'));
    wrap.appendChild(el('h2', 'nan-resolution-titre', esc(insecables(titre))));
    wrap.appendChild(el('p', 'nan-resolution-texte', esc(insecables(this.qtg('resolutionTexte', '')))));
    var champ = document.createElement('textarea');
    champ.id = 'nan-resolution';
    champ.className = 'nan-champ';
    champ.maxLength = 160;
    champ.rows = 3;
    champ.placeholder = this.qtg('resolutionExemple', '');
    champ.setAttribute('aria-label', titre);
    champ.value = this.resolution;
    wrap.appendChild(champ);

    var actions = el('div', 'nan-resolution-actions');
    var voir = el('button', 'btn btn-cta btn-gradient btn-lg', esc(this.qtg('resolutionBouton', 'Voir notre bilan')));
    voir.type = 'button';
    voir.addEventListener('click', function() { self.finir(champ.value); });
    var passer = el('button', 'btn btn-ghost', esc(this.qtg('resolutionPasser', 'Passer cette étape')));
    passer.type = 'button';
    passer.addEventListener('click', function() { self.finir(''); });
    actions.appendChild(voir);
    actions.appendChild(passer);
    wrap.appendChild(actions);

    var retour = el('button', 'btn btn-ghost nan-resolution-retour');
    retour.type = 'button';
    retour.innerHTML = '&larr; ' + esc(this.qtg('precedente', tg('question.previousQuestion', 'Précédent')));
    retour.addEventListener('click', function() {
      self.resolution = champ.value;
      self.idx = self.cartes.length - 1;
      self.phase = 'carte';
      self.render();
    });
    wrap.appendChild(retour);
    this.container.appendChild(wrap);
  };

  NouvelAnGame.prototype.finir = function(resolution) {
    this.resolution = String(resolution || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    var trophees = {};
    var self = this;
    // L'ordre des trophées est celui de la partie.
    this.cartes.forEach(function(c) {
      if (c.manche.trophees && self.trophees[c.q.id] !== undefined) trophees[c.q.id] = self.trophees[c.q.id];
    });
    this.bilan = {
      annee: this.annee, noms: this.noms.slice(), genres: this.genres.slice(),
      trophees: trophees, resolution: this.resolution
    };
    this.garderBilan(this.bilan);
    this.phase = 'bilan';
    this.render();
  };

  // Le texte du bilan, pour le bouton de partage (qui l'envoie, ou le copie
  // sur un ordinateur, avec l'adresse de la page au bout).
  NouvelAnGame.prototype.texteBilan = function(b, listes) {
    var self = this, lignes = [];
    var noms = this.qtg('finNoms', '{{a}} et {{b}}').replace('{{a}}', this.joueur(0, b.noms)).replace('{{b}}', this.joueur(1, b.noms));
    lignes.push('🥂 ' + this.avecAnnee(this.qtg('finTitre', 'Notre bilan {{annee}}'), b.annee) + ' · ' + noms);
    [0, 1, 2].forEach(function(k) {
      if (!listes[k].length) return;
      var qui = k === 2 ? self.qtg('pourLesDeux', 'Pour vous deux') : self.joueur(k, b.noms);
      lignes.push('🏆 ' + qui + deuxPoints() + listes[k].map(function(t) { return t.emoji + ' ' + t.texte; }).join(virguleListe()));
    });
    if (b.resolution) {
      lignes.push('✨ ' + this.avecAnnee(this.qtg('resolutionFin', 'Notre résolution pour {{suivante}}'), b.annee) + deuxPoints() +
        this.qtg('guillemets', '« {{t}} »').replace('{{t}}', b.resolution));
    }
    return lignes.join('\n');
  };

  NouvelAnGame.prototype.renderBilan = function() {
    var self = this;
    var b = this.bilan;
    if (!b) { this.phase = 'setup'; this.render(); return; }
    var listes = [[], [], []];
    Object.keys(b.trophees).forEach(function(id) {
      var t = self.parId[id], k = b.trophees[id];
      if (t && listes[k]) listes[k].push(t);
    });
    var persos = [this.perso(0, b.genres), this.perso(1, b.genres)];
    var wrap = el('div', 'quiz-engine quiz-result-card text-center nan-fin');

    // Les deux personnages amoureux, l'année entre eux.
    var duo = el('div', 'nan-fin-duo');
    duo.setAttribute('aria-hidden', 'true');
    duo.innerHTML = mascotteSvg(persos[0], 'amoureux', 84, null, 'nan-fin-perso') +
      '<span class="nan-fin-annee">' + b.annee + '</span>' +
      mascotteSvg(persos[1], 'amoureux', 92, null, 'nan-fin-perso');
    wrap.appendChild(duo);
    wrap.appendChild(el('h2', 'nan-fin-titre', esc(insecables(this.avecAnnee(this.qtg('finTitre', 'Notre bilan {{annee}}'), b.annee)))));
    wrap.appendChild(el('p', 'nan-fin-noms', esc(this.qtg('finNoms', '{{a}} et {{b}}')
      .replace('{{a}}', this.joueur(0, b.noms)).replace('{{b}}', this.joueur(1, b.noms)))));

    if (listes[0].length || listes[1].length || listes[2].length) {
      wrap.appendChild(el('h3', 'nan-fin-soustitre', esc(insecables(this.avecAnnee(this.qtg('tropheesTitre', 'Les trophées de l\'année'), b.annee)))));
      var liste = function(ts) {
        return '<ul class="nan-fin-liste">' + ts.map(function(t) {
          return '<li><span class="nan-fin-liste-emoji" aria-hidden="true">' + t.emoji + '</span><span>' + esc(t.texte) + '</span></li>';
        }).join('') + '</ul>';
      };
      var colonnes = el('div', 'nan-fin-colonnes');
      [0, 1].forEach(function(j) {
        var n = listes[j].length;
        var col = el('div', 'nan-fin-col nan-fin-col--' + persos[j]);
        col.innerHTML = '<p class="nan-fin-col-nom">' + esc(self.joueur(j, b.noms)) + '</p>' +
          '<p class="nan-fin-col-nb">' + esc(self.qtg(n === 0 ? 'trophee0' : (n === 1 ? 'trophee1' : 'tropheesN'), '{{n}}').replace('{{n}}', n)) + '</p>' +
          (n ? liste(listes[j]) : '<p class="nan-fin-vide">' + esc(insecables(self.qtg('aucunTrophee', ''))) + '</p>');
        colonnes.appendChild(col);
      });
      wrap.appendChild(colonnes);
      if (listes[2].length) {
        var deux = el('div', 'nan-fin-deux');
        deux.innerHTML = '<p class="nan-fin-col-nom">' + esc(this.qtg('pourLesDeux', 'Pour vous deux')) + '</p>' + liste(listes[2]);
        wrap.appendChild(deux);
      }
    }

    if (b.resolution) {
      var res = el('div', 'nan-fin-resolution');
      res.appendChild(el('p', 'nan-fin-soustitre', esc(insecables('✨ ' + this.avecAnnee(this.qtg('resolutionFin', 'Notre résolution pour {{suivante}}'), b.annee)))));
      res.appendChild(el('blockquote', 'nan-fin-citation', esc(b.resolution)));
      wrap.appendChild(res);
    }
    wrap.appendChild(el('p', 'nan-fin-voeux', esc(insecables(this.qtg('finVoeux', 'Bonne année à vous deux !')))));
    var garde = this.qtg('finGarde', '');
    if (garde) wrap.appendChild(el('p', 'nan-fin-garde', esc(insecables(this.avecAnnee(garde, b.annee)))));

    var rejouer = el('button', 'btn btn-outline mt-5 mb-2', esc(this.qtg('rejouer', 'Une autre partie')));
    rejouer.type = 'button';
    rejouer.addEventListener('click', function() {
      self.noms = b.noms.slice();
      self.genres = b.genres.slice();
      self.tirer();
      self.phase = 'manche';
      self.render();
      smoothScroll(self.container, 'start');
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: this.texteBilan(b, listes),
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ─── Jeu « Oui ou non » spécial couple ────────────────────
  // Des situations, un OUI, un NON, et après chaque vote les chiffres de
  // tous les visiteurs, comme sur les dilemmes. Pas de score et pas de fin
  // de partie : on s'arrête quand on veut. C'est voulu que ce moteur ne
  // montre jamais de carte de résultat ni de data-quiz-done : la page ne
  // déclare aucune partie terminée, et l'admin la range dans SANS_RATIO
  // pour ne pas lui calculer un taux de finition qui ne mesurerait rien.
  //
  // Même rendu sans reconstruction que le qui pourrait : l'écran est monté
  // une seule fois, la situation change au fondu, et le bloc des deux camps
  // se remplit sur place après le vote.
  var ON_CLE_VOTES = 'oui-non-votes';
  function OuiNonGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'ouiNon';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];
    this.dejaVotes = lireVotesLocaux(ON_CLE_VOTES);
    // Les situations déjà tranchées depuis ce navigateur partent en fin de
    // file : on sert d'abord du neuf, et une situation déjà votée montre
    // directement ses chiffres au lieu de laisser voter une deuxième fois.
    var self = this;
    var fraiches = this.pool.filter(function (q) { return !self.dejaVotes[q.id]; });
    var vues = this.pool.filter(function (q) { return self.dejaVotes[q.id]; });
    this.questions = shuffleArray(fraiches).concat(shuffleArray(vues));
    this.idx = 0;
    this.choix = null;
    this.totaux = null;
    this.envoiEnCours = false;
    this.phase = 'intro';
    this.ui = null;
    this.render();
  }

  // Les libellés vivent dans gd.json avec les situations : tgd, pas tg.
  OuiNonGame.prototype.qtg = function (cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  OuiNonGame.prototype.render = function () {
    this.container.innerHTML = '';
    this.ui = null;
    if (this.phase === 'intro') this.renderIntro();
    else if (this.phase === 'fin') this.renderFin();
    else this.renderJeu();
  };

  OuiNonGame.prototype.renderIntro = function () {
    var self = this;
    var ecran = ecranDepart({
      icone: '✅',
      titre: this.qtg('introTitre', 'Oui ou non ?'),
      meta: pastilleLibre(this.pool.length, this.qtg('metaQuestions', 'situations')),
      bouton: this.qtg('commencer', 'Première situation'),
      onStart: function () { self.phase = 'jeu'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(ecran.wrap);
    // Un seul aller-retour pendant que l'écran d'intro est là : les deux
    // camps de toutes les situations, prêts avant le premier vote. La bulle
    // de compteur du hero est remplie par quiz-extras.js, qui somme la même
    // réponse, comme sur les dilemmes et le pour ou contre.
    this.chargerTotaux();
  };

  OuiNonGame.prototype.chargerTotaux = function () {
    var self = this;
    if (this._chargement) return this._chargement;
    this._chargement = fetch(SUPABASE_URL + '/rest/v1/rpc/get_oui_non_counts', {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: '{}'
    })
      .then(function (r) { return r.json(); })
      .then(function (lignes) {
        var t = {};
        if (Array.isArray(lignes)) {
          lignes.forEach(function (l) {
            t[l.question_id] = { oui: +l.oui || 0, non: +l.non || 0 };
          });
        } else if (lignes) {
          // Une erreur PostgREST arrive ici en objet : la page reste jouable,
          // mais le problème doit se voir dans la console au lieu de passer
          // pour « aucun vote ».
          try { console.warn('[oui-non] totaux indisponibles :', lignes); } catch (e) {}
        }
        self.totaux = t;
      })
      .catch(function (e) {
        self.totaux = {};
        try { console.warn('[oui-non] totaux injoignables :', e); } catch (err) {}
      });
    return this._chargement;
  };

  // L'écran de jeu, monté une seule fois. La carte et les deux boutons ne
  // bougent jamais ; le texte de la situation et le bloc des camps sont mis
  // à jour sur place.
  OuiNonGame.prototype.renderJeu = function () {
    var self = this;
    var wrap = el('div', 'quiz-engine onn-jeu quiz-question-enter');

    var carte = el('div', 'onn-carte');
    carte.innerHTML =
      '<span class="onn-amorce">' + esc(this.qtg('amorce', 'Oui ou non')) + '</span>' +
      '<p class="onn-texte" aria-live="polite"></p>';
    wrap.appendChild(carte);

    var consigne = el('p', 'onn-consigne', esc(this.qtg('consigne', '')));
    wrap.appendChild(consigne);

    var choix = el('div', 'onn-choix');
    var bOui = el('button', 'onn-btn onn-btn--oui');
    bOui.type = 'button';
    bOui.innerHTML = '<span class="onn-btn-emoji">✅</span><span class="onn-btn-txt">' + esc(this.qtg('oui', 'OUI')) + '</span>';
    var bNon = el('button', 'onn-btn onn-btn--non');
    bNon.type = 'button';
    bNon.innerHTML = '<span class="onn-btn-emoji">❌</span><span class="onn-btn-txt">' + esc(this.qtg('non', 'NON')) + '</span>';
    choix.appendChild(bOui);
    choix.appendChild(bNon);
    wrap.appendChild(choix);

    // La zone du verdict, vide tant qu'on n'a pas voté. Elle se remplit sur
    // place, l'écran ne bouge pas.
    var resultat = el('div', 'onn-resultat');
    resultat.hidden = true;
    resultat.innerHTML =
      '<p class="onn-votre-choix"></p>' +
      '<div class="onn-camps-hote"></div>' +
      '<p class="onn-total"></p>';
    wrap.appendChild(resultat);

    var suivant = el('button', 'btn btn-cta onn-suivant', esc(this.qtg('suivant', 'Situation suivante')));
    suivant.type = 'button';
    suivant.hidden = true;
    suivant.addEventListener('click', function () { self.suivant(); });
    wrap.appendChild(suivant);

    var passer = el('button', 'onn-passer', esc(this.qtg('passer', 'Passer cette situation')));
    passer.type = 'button';
    passer.addEventListener('click', function () { self.suivant(); });
    wrap.appendChild(passer);

    this.ui = {
      texte: carte.querySelector('.onn-texte'),
      consigne: consigne,
      boutons: [bOui, bNon],
      resultat: resultat,
      votreChoix: resultat.querySelector('.onn-votre-choix'),
      campsHote: resultat.querySelector('.onn-camps-hote'),
      total: resultat.querySelector('.onn-total'),
      suivant: suivant,
      passer: passer
    };

    bOui.addEventListener('click', function () { self.voter('oui', bOui); });
    bNon.addEventListener('click', function () { self.voter('non', bNon); });

    this.majSituation(false);
    this.container.appendChild(wrap);
  };

  // Passe l'écran en état « vote » ou « verdict » sans rien reconstruire.
  OuiNonGame.prototype.etatVote = function (ouvert) {
    var ui = this.ui;
    ui.resultat.hidden = ouvert;
    ui.suivant.hidden = ouvert;
    ui.passer.hidden = !ouvert;
    ui.consigne.hidden = !ouvert;
    ui.boutons.forEach(function (b) {
      b.disabled = !ouvert;
      if (ouvert) b.classList.remove('est-choisi');
    });
  };

  OuiNonGame.prototype.majSituation = function (anime) {
    var self = this;
    var q = this.questions[this.idx];
    var deja = this.dejaVotes[q.id];

    function poser() {
      // Deux clics rapprochés sur « suivant » peuvent mener à l'écran de fin
      // pendant que ce fondu est en vol : l'écran de jeu n'existe plus.
      if (!self.ui) return;
      self.ui.texte.textContent = q.texte;
      if (deja) {
        // Déjà tranchée depuis ce navigateur : les chiffres, pas un revote.
        self.choix = deja;
        self.ui.boutons[deja === 'oui' ? 0 : 1].classList.add('est-choisi');
        self.etatVote(false);
        self.remplirVerdict(q, deja);
      } else {
        self.choix = null;
        self.etatVote(true);
      }
    }

    if (!anime) { poser(); return; }
    this.ui.texte.classList.add('onn-texte--sortie');
    setTimeout(function () {
      if (!self.ui) return;
      poser();
      self.ui.texte.classList.remove('onn-texte--sortie');
      self.ui.texte.classList.add('onn-texte--entree');
      setTimeout(function () { if (self.ui) self.ui.texte.classList.remove('onn-texte--entree'); }, 220);
    }, 160);
  };

  OuiNonGame.prototype.voter = function (choix, bouton) {
    var self = this;
    if (this.envoiEnCours || this.choix) return;
    this.envoiEnCours = true;
    var q = this.questions[this.idx];
    this.choix = choix;
    bouton.classList.add('est-choisi');
    ecrireVoteLocal(ON_CLE_VOTES, q.id, choix);
    this.dejaVotes[q.id] = choix;

    // Le vote compte localement tout de suite : le verdict ne doit pas
    // attendre le réseau, et un envoi qui échoue ne bloque pas le jeu.
    if (!this.totaux) this.totaux = {};
    if (!this.totaux[q.id]) this.totaux[q.id] = { oui: 0, non: 0 };
    this.totaux[q.id][choix]++;

    identifiantVotant('oui-non-votant', 'quiz-couple-oui-non:').then(function (votant) {
      return fetch(SUPABASE_URL + '/rest/v1/oui_non_votes', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json', 'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ question_id: q.id, choix: choix, lang: self.lang, votant: votant })
      });
    }).catch(function () {});

    setTimeout(function () {
      self.envoiEnCours = false;
      self.etatVote(false);
      self.remplirVerdict(q, choix);
    }, 260);
  };

  OuiNonGame.prototype.remplirVerdict = function (q, choix) {
    var ui = this.ui;
    var c = (this.totaux && this.totaux[q.id]) || { oui: 0, non: 0 };
    var total = c.oui + c.non;
    // Sans aucun vote connu, le sien compte quand même : la barre ne doit
    // jamais s'afficher vide sous les yeux de celui qui vient de voter.
    if (total === 0) { c = { oui: choix === 'oui' ? 1 : 0, non: choix === 'non' ? 1 : 0 }; total = 1; }
    var pctOui = Math.round((c.oui / total) * 100);
    var pctNon = 100 - pctOui;

    ui.votreChoix.innerHTML = esc(this.qtg('votreReponse', 'Votre réponse : {{r}}'))
      .replace('{{r}}', '<strong>' + esc(choix === 'oui' ? this.qtg('oui', 'OUI') : this.qtg('non', 'NON')) + '</strong>');

    var duo = blocDeuxCamps({
      prefixe: 'onn', lang: this.lang,
      voix: this.qtg('votes', 'votes'), voix1: this.qtg('vote', 'vote'),
      a: { suffixe: 'oui', emoji: '✅', libelle: this.qtg('oui', 'OUI'),
           pct: pctOui, voix: c.oui, sien: choix === 'oui' },
      b: { suffixe: 'non', emoji: '❌', libelle: this.qtg('non', 'NON'),
           pct: pctNon, voix: c.non, sien: choix === 'non' }
    });
    ui.campsHote.innerHTML = '';
    ui.campsHote.appendChild(duo.camps);
    ui.campsHote.appendChild(duo.barre);

    ui.total.textContent = total === 1
      ? this.qtg('surTotal1', 'Vous êtes les premiers à voter sur cette situation')
      : this.qtg('surTotal', '{{n}} personnes ont voté sur cette situation').replace('{{n}}', fmtNombre(total, this.lang));
  };

  OuiNonGame.prototype.suivant = function () {
    if (this.idx + 1 >= this.questions.length) { this.phase = 'fin'; this.render(); return; }
    // Toutes les dix situations, la pause (ecranPause, dans le socle) ; elle
    // remplace l'ecran de jeu, que la reprise reconstruit.
    var self = this;
    if (pauseDue(this, this.idx + 1)) {
      ecranPause(this, this.idx + 1, 'situations', function () { self.idx++; self.render(); });
      return;
    }
    this.idx++;
    this.majSituation(true);
  };

  // La fin n'existe que quand les 120 situations sont épuisées. Pas de carte
  // de résultat, pas de score : juste le mot de la fin et une porte de
  // sortie vers un jeu voisin.
  OuiNonGame.prototype.renderFin = function () {
    var wrap = el('div', 'quiz-engine onn-fin animate-fade-in text-center');
    wrap.appendChild(el('div', 'text-5xl mb-3', '🎉'));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', this.qtg('finTitre', 'Vous avez tout vu !')));
    wrap.appendChild(el('p', 'text-muted-foreground mb-6', this.qtg('finTexte', '')));
    var urlSuite = getRelatedQuizUrl('jeuDilemmes', this.lang);
    if (urlSuite && urlSuite !== '/') {
      var lien = el('a', 'btn btn-cta', esc(this.qtg('finSuite', 'Enchaînez sur les dilemmes')));
      lien.href = urlSuite;
      wrap.appendChild(lien);
    }
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ── Phrases à compléter, version couple ────────────────────
  // Vingt phrases laissées en suspens, que les deux personnes finissent à
  // voix haute. Deux façons de jouer, choisies avant de commencer :
  //
  //   lecture — la phrase s'affiche, on la complète, on discute, on passe.
  //             Aucun décompte, aucun point : c'est le jeu tel qu'il se
  //             joue sur un canapé, le téléphone posé entre les deux.
  //   chrono  — la même phrase, mais un décompte de trois secondes, et au
  //             « GO » les deux répondent en même temps. Ils disent ensuite
  //             si c'était pareil, et le jeu compte les réponses communes.
  //
  // La phrase ne bouge jamais tant qu'on n'a pas demandé la suivante : le
  // décompte et les boutons vivent dans une zone à part, sous la carte. Le
  // bouton « suivant » reste disponible pendant tout le tour, y compris à
  // côté du chrono : personne ne doit rester coincé sur une phrase qui ne
  // lui parle pas.
  function PhrasesGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'phrases';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];
    this.mode = 'lecture';
    this.phase = 'mode';
    this.questions = [];
    this.idx = 0;
    this.pareil = 0;
    this.jouees = 0;      // phrases réellement passées au chrono
    this.minuteurs = [];
    this.zone = null;
    this.etape = null;
    this.render();
  }

  // Les libellés vivent dans gd.json à côté des phrases, comme pour les
  // autres jeux : c'est tgd qui les lit, tg servirait le repli français
  // dans les cinq langues.
  PhrasesGame.prototype.ptg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  PhrasesGame.prototype.total = function() {
    return this.questions.length || this.pool.length;
  };

  // Un décompte en cours ne doit jamais survivre à l'écran qui l'a lancé :
  // sans ça, un « suivant » cliqué sur « 2 » ferait apparaître le « GO »
  // par-dessus la phrase suivante.
  PhrasesGame.prototype.stopMinuteurs = function() {
    this.minuteurs.forEach(clearTimeout);
    this.minuteurs = [];
  };

  PhrasesGame.prototype.plusTard = function(ms, fn) {
    this.minuteurs.push(setTimeout(fn, ms));
  };

  PhrasesGame.prototype.tirer = function() {
    this.questions = shuffleArray(this.pool.slice());
  };

  PhrasesGame.prototype.render = function() {
    this.stopMinuteurs();
    this.container.innerHTML = '';
    this.zone = null;
    this.etape = null;
    if (this.phase === 'mode') this.renderMode();
    else if (this.phase === 'fin') this.renderFin();
    else this.renderJeu();
  };

  PhrasesGame.prototype.nouvellePartie = function(mode) {
    this.mode = mode;
    this.tirer();
    this.serie = this.questions;
    nouvellePartie(this);
    this.idx = 0;
    this.pareil = 0;
    this.jouees = 0;
    this.phase = 'jeu';
    this.render();
    smoothScroll(this.container, 'start');
  };

  PhrasesGame.prototype.renderMode = function() {
    var self = this;
    this.container.appendChild(ecranModes({
      titre: this.ptg('modeTitre', 'Vous jouez comment ?'),
      modes: [
        { id: 'lecture', emoji: '💬' },
        { id: 'chrono', emoji: '⏱️' }
      ],
      onChoix: function(id) { self.nouvellePartie(id); }
    }));
    smoothScroll(this.container, 'start');
  };

  PhrasesGame.prototype.renderJeu = function() {
    var q = this.questions[this.idx];
    var wrap = el('div', 'quiz-engine phr-jeu quiz-question-enter');
    var p = progresQuestion(this, { rang: this.idx, total: this.total() });
    renderProgressBar(wrap, p.fait, p.sur, p.label, null, p.droite);

    var carte = el('div', 'phr-carte');
    carte.innerHTML = '<p class="phr-enonce">' + esc(q.texte) + '</p>';
    wrap.appendChild(carte);

    // Tout ce qui change pendant le tour tient dans l'étape : les boutons,
    // puis le décompte, puis la question « vous avez dit pareil ? ». La carte
    // au-dessus n'est jamais reconstruite.
    this.zone = el('div', 'phr-zone');
    this.etape = el('div', 'phr-etape');
    this.zone.appendChild(this.etape);
    // Le « suivant » du mode chrono vit en dehors de l'étape : il doit rester
    // sous la main pendant le décompte et pendant la question qui suit, sinon
    // une phrase qui ne plaît pas retient les joueurs le temps d'un tour.
    if (this.mode === 'chrono') {
      var pied = el('div', 'phr-actions phr-actions--pied');
      pied.appendChild(this.boutonSuivant('btn btn-outline phr-btn-suivant'));
      this.zone.appendChild(pied);
    }
    wrap.appendChild(this.zone);
    this.renderActions();

    this.container.appendChild(wrap);
  };

  PhrasesGame.prototype.boutonSuivant = function(classe) {
    var self = this;
    var b = el('button', classe, esc(this.ptg('btnSuivant', 'Suivant')));
    b.type = 'button';
    b.addEventListener('click', function() { self.suivant(); });
    return b;
  };

  PhrasesGame.prototype.renderActions = function() {
    var self = this;
    this.etape.innerHTML = '';
    if (this.mode !== 'chrono') { this.demanderPareil(); return; }
    // Le chrono se lance d'un geste la première fois, tout seul ensuite.
    if (this.idx > 0) { this.lancerChrono(); return; }
    var barre = el('div', 'phr-actions');
    var chrono = el('button', 'btn btn-cta btn-gradient phr-btn-chrono', esc(this.ptg('btnChrono', 'Lancer le chrono')));
    chrono.type = 'button';
    chrono.addEventListener('click', function() { self.lancerChrono(); });
    barre.appendChild(chrono);
    this.etape.appendChild(barre);
  };

  // Trois, deux, un, GO. Le compte à rebours remplace les boutons et garde
  // la phrase au-dessus, pour qu'on puisse la relire jusqu'au dernier
  // moment. Il s'annonce à voix haute pour les lecteurs d'écran.
  PhrasesGame.prototype.lancerChrono = function() {
    var self = this;
    this.stopMinuteurs();
    this.etape.innerHTML = '';

    var bloc = el('div', 'phr-chrono');
    var pastille = el('div', 'phr-chrono-nombre');
    pastille.setAttribute('aria-live', 'assertive');
    bloc.appendChild(pastille);
    bloc.appendChild(el('p', 'phr-chrono-aide', esc(this.ptg('chronoAide', ''))));
    this.etape.appendChild(bloc);

    function poser(texte, go) {
      pastille.textContent = texte;
      pastille.className = 'phr-chrono-nombre' + (go ? ' phr-chrono-nombre--go' : '');
      // La classe est retirée puis remise pour que l'animation reparte à
      // chaque chiffre : sans ça, seul le « 3 » serait animé.
      void pastille.offsetWidth;
      pastille.classList.add('phr-chrono-bat');
    }

    poser('3', false);
    this.plusTard(1000, function() { poser('2', false); });
    this.plusTard(2000, function() { poser('1', false); });
    this.plusTard(3000, function() { poser(self.ptg('chronoGo', 'GO !'), true); });
    this.plusTard(3900, function() { self.demanderPareil(); });
  };

  PhrasesGame.prototype.demanderPareil = function() {
    var self = this;
    this.etape.innerHTML = '';
    var bloc = el('div', 'phr-verdict animate-fade-in');
    bloc.appendChild(el('p', 'phr-verdict-titre', esc(this.ptg('pareilTitre', ''))));

    var choix = el('div', 'phr-choix');
    [['pareil', this.ptg('btnPareil', 'Oui, pareil'), '🎯'],
     ['different', this.ptg('btnDifferent', 'Non, pas du tout'), '🙃']].forEach(function(o) {
      var b = el('button', 'phr-btn phr-btn--' + o[0]);
      b.type = 'button';
      b.innerHTML = '<span class="phr-btn-emoji" aria-hidden="true">' + o[2] + '</span>' +
        '<span class="phr-btn-texte">' + esc(o[1]) + '</span>';
      b.addEventListener('click', function() {
        if (!answerLock(self, 400)) return;
        self.jouees++;
        if (o[0] === 'pareil') { self.pareil++; eclats(b, ['💞', '✨', '💜'], 8); }
        b.classList.add('phr-btn--pris');
        choix.classList.add('phr-choix--verrouille');
        self.plusTard(320, function() { self.suivant(); });
      });
      choix.appendChild(b);
    });
    bloc.appendChild(choix);
    this.etape.appendChild(bloc);
  };

  PhrasesGame.prototype.suivant = function() {
    var self = this;
    this.stopMinuteurs();
    questionSuivante(this, this.idx, this.total(), function() {
      self.idx++;
      self.render();
      smoothScroll(self.container, 'start');
    }, function() {
      self.phase = 'fin';
      self.render();
    });
  };
  PhrasesGame.prototype.arrete = function(n) { this.questions = this.questions.slice(0, n); };
  PhrasesGame.prototype.apercu = function() {
    return { pct: this.jouees ? Math.round(this.pareil / this.jouees * 100) : 0, titre: this.titreFin(), persos: ['rose', 'violet'] };
  };
  PhrasesGame.prototype.titreFin = function() {
    // Une seule réponse en commun a sa propre phrase : « 1 réponses », c'est
    // la faute d'accord qu'on lit en premier sur un écran de résultat.
    return this.ptg(this.pareil === 1 ? 'finTitreChronoUn' : 'finTitreChrono', '{{n}} / {{total}}')
      .replace('{{n}}', this.pareil).replace('{{total}}', this.jouees);
  };

  // Quatre paliers réguliers sur les phrases réellement passées au chrono :
  // celui qui saute la moitié des phrases n'est pas jugé sur vingt.
  PhrasesGame.prototype.verdict = function() {
    var part = this.jouees ? this.pareil / this.jouees : 0;
    var rang = part <= 0.25 ? 1 : part <= 0.5 ? 2 : part <= 0.75 ? 3 : 4;
    return this.ptg('verdict' + rang, '');
  };

  PhrasesGame.prototype.renderFin = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    if (this.jouees > 0) {
      var anneau = el('div'), pct = Math.round(this.pareil / this.jouees * 100);
      anneau.innerHTML = renderScoreRing(pct, null, pct >= 50, ['rose', 'violet']);
      wrap.appendChild(anneau);
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', esc(insecables(this.titreFin()))));
      wrap.appendChild(el('p', 'phr-fin-verdict', esc(insecables(this.verdict()))));
    } else {
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-2',
        esc(this.ptg('finTitreLecture', '').replace('{{total}}', this.total()))));
    }

    var rejouer = el('button', 'btn btn-cta btn-lg mt-2 mb-2', esc(this.ptg('recommencer', 'Rejouer')));
    rejouer.type = 'button';
    rejouer.addEventListener('click', function() { self.nouvellePartie(self.mode); });
    wrap.appendChild(rejouer);

    var changer = el('button', 'btn btn-outline phr-changer', esc(this.ptg('changerMode', '')));
    changer.type = 'button';
    changer.addEventListener('click', function() {
      self.phase = 'mode';
      self.render();
    });
    wrap.appendChild(changer);

    renderActionButtons(wrap, {
      share: { type: 'fun' },
      restart: function() { self.phase = 'mode'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // TU PRÉFÈRES (24 décembre 2026 : le jeu vivait dans son gabarit, avec son
  // propre habillage). Deux cartes face à face, sans répéter la question que
  // les deux réponses disent déjà. À deux, chacun choisit sans voir l'autre ;
  // seul(e), on choisit pour soi, et on défie l'autre à la fin.
  // ═══════════════════════════════════════════════════════════
  function PreferesGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'wyr';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];
    this.phase = 'modes';
    this.mode = 'duo';
    this.joueurs = null;
    this.limite = Math.min(30, this.pool.length);
    this.etapeA = 10;
    this.questions = [];
    this.idx = 0;
    this.reps = [];
    this.vues = {};
    this.render();
  }
  PreferesGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'modes') this.renderModes();
    else if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'jeu') this.renderJeu();
    else this.renderResultats();
  };
  PreferesGame.prototype.renderModes = function() {
    var self = this;
    this.container.appendChild(ecranModes({
      titre: tg('pf.amorce', 'Tu préfères…'),
      modes: [{ id: 'duo', nb: this.limite, etape: 10 }, { id: 'solo', nb: this.limite, etape: 10 }],
      onChoix: function (id) {
        self.mode = id;
        if (id === 'solo') { self.joueurs = null; self.nouvelle(); return; }
        self.phase = 'setup'; self.render();
      }
    }));
  };
  PreferesGame.prototype.renderSetup = function() {
    var self = this;
    var form = cartesDeuxJoueurs('pf-nom', { genre: true, depart: 0 });
    this.container.appendChild(ecranDepart({
      titre: tg('pf.amorce', 'Tu préfères…'),
      meta: pastilleMeta(this.limite, null, dureeEstimee(this.limite, 10), this),
      corps: [form],
      bouton: tg('playerSetup.startQuiz', 'Commencer'),
      onStart: function() { self.joueurs = form.lireJoueurs(); self.nouvelle(); }
    }).wrap);
  };
  // Les dilemmes pas encore vus d'abord : une revanche en pose d'autres.
  PreferesGame.prototype.nouvelle = function() {
    var self = this;
    var neufs = this.pool.filter(function (q) { return !self.vues[q.id]; });
    var vus = this.pool.filter(function (q) { return self.vues[q.id]; });
    this.limite = Math.min(30, this.pool.length);
    this.questions = shuffleArray(neufs).concat(shuffleArray(vus)).slice(0, this.limite);
    this.idx = 0; this.reps = [];
    nouvellePartie(this);
    this.phase = 'jeu';
    this.render();
    smoothScroll(this.container, 'start');
  };
  PreferesGame.prototype.texteDe = function(q, id) {
    return tgd(this.prefix + '.q' + q.id + id, '');
  };
  PreferesGame.prototype.renderJeu = function() {
    var self = this;
    var rang = this.idx, q = this.questions[rang];
    function garde(v) {
      self.reps[rang] = v;
      self.vues[q.id] = true;
      questionSuivante(self, rang, self.limite,
        function () { self.idx = rang + 1; self.render(); },
        function () { self.phase = 'resultats'; self.render(); });
    }
    var duo = this.mode === 'duo';
    ecranQuestion(this, {
      rang: rang, total: this.limite,
      texte: tg('pf.amorce', 'Tu préfères…'),
      forme: 'duel',
      options: ['a', 'b'].map(function (id) { return { id: id, texte: self.texteDe(q, id) }; }),
      duo: duo ? this.joueurs : null,
      cache: duo, ordre: rang % 2 ? [1, 0] : [0, 1],
      choisi: this.reps[rang],
      surReponse: duo ? function (a, b) { garde([a, b]); } : garde,
      surPrecedent: rang > 0 ? function () { self.idx = rang - 1; self.render(); } : null
    }).classList.add('qz--preferes');
  };
  PreferesGame.prototype.arrete = function(n) { this.limite = n; this.reps.length = n; this.questions = this.questions.slice(0, n); };
  PreferesGame.prototype.accord = function() {
    var n = this.reps.filter(function (r) { return r[0] === r[1]; }).length;
    return { n: n, pct: Math.round(n / (this.reps.length || 1) * 100) };
  };
  PreferesGame.prototype.verdict = function(pct) {
    var r = pct >= 75 ? 4 : pct >= 55 ? 3 : pct >= 35 ? 2 : 1;
    return { titre: tg('pf.r' + r + '_t', ''), texte: tg('pf.r' + r + '_d', '') };
  };
  PreferesGame.prototype.apercu = function(n) {
    if (this.mode === 'solo') return { titre: tg('pf.soloEtape', 'Et votre moitié, elle aurait choisi quoi ?') };
    var a = this.accord();
    return { pct: a.pct, titre: this.verdict(a.pct).titre, persos: persosDe(this.joueurs) };
  };
  PreferesGame.prototype.renderResultats = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var wrap = el('div', 'quiz-engine quiz-result-card text-center');
    var titre;
    function liste(t, questions, ligne) {
      if (!questions.length) return;
      var bloc = el('div', 'pf-liste');
      bloc.appendChild(el('h3', 'kq-demander-titre', esc(insecables(t))));
      questions.forEach(function (x) { bloc.appendChild(ligne(x)); });
      wrap.appendChild(bloc);
    }
    var tout = this.questions.map(function (q, i) { return { q: q, r: self.reps[i] }; });
    if (duo) {
      var a = this.accord(), v = this.verdict(a.pct);
      titre = v.titre;
      var anneau = el('div');
      anneau.innerHTML = renderScoreRing(a.pct, null, a.pct >= 60, persosDe(this.joueurs));
      wrap.appendChild(anneau);
      wrap.appendChild(el('p', 'qz-legende', esc(tg('pf.communs', '{{n}} choix en commun sur {{total}}').replace('{{n}}', a.n).replace('{{total}}', this.reps.length))));
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(v.titre))));
      wrap.appendChild(el('p', 'text-muted-foreground mb-4 max-w-lg mx-auto', esc(insecables(v.texte))));
      var persos = persosDe(this.joueurs);
      liste(tg('pf.desaccords', 'Là où vous n\'avez pas choisi pareil'), tout.filter(function (x) { return x.r[0] !== x.r[1]; }).slice(0, 6), function (x) {
        var l = el('div', 'pf-duel');
        l.innerHTML = [0, 1].map(function (j) {
          return '<div class="pf-cote qz-t--' + persos[j] + (j && persos[0] === persos[1] ? ' est-fonce' : '') + '"><b>' + esc(self.joueurs[j].name) + '</b>' +
            esc(insecables(self.texteDe(x.q, x.r[j]))) + '</div>';
        }).join('');
        return l;
      });
    } else {
      titre = tg('pf.soloTitre', 'À votre moitié maintenant : saura-t-elle deviner vos choix ?');
      var persosSolo = el('div');
      persosSolo.appendChild(duoDepart(['joie', 'mignon'], 'mx-auto'));
      wrap.appendChild(persosSolo);
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(titre))));
      var b = el('button', 'btn btn-cta btn-gradient quiz-setup-start-btn', esc(insecables(tg('pf.aDeux', 'Jouer à deux'))));
      b.type = 'button';
      b.addEventListener('click', function () { self.mode = 'duo'; self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); });
      wrap.appendChild(b);
      liste(tg('pf.vosChoix', 'Vos choix'), tout, function (x) { return el('p', 'pf-choix', esc(insecables(self.texteDe(x.q, x.r)))); });
    }
    renderActionButtons(wrap, {
      share: { noms: duo ? [this.joueurs[0].name, this.joueurs[1].name] : null, type: 'duo', pct: duo ? this.accord().pct : undefined, verdict: titre },
      restart: function() { self.phase = 'modes'; self.render(); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // LE QUIZ DE LA SAINT-VALENTIN (30 décembre 2026, Thomas : « un questionnaire
  // de 10 questions très rapide [...] le but est ensuite de les rediriger vers
  // les autres pages plus complètes »)
  // On y répond ensemble, sans prénom ni réglage. Chaque réponse dit une façon
  // d'aimer : a les romantiques, b ceux qui rient, c les coquins, d les
  // tranquilles. Une réponse vaut un point, deux pour la soirée idéale (2) et
  // la plus grande force du couple (9), qui départagent aussi les égalités. Le
  // résultat est toujours une bonne nouvelle : le couple, son cocktail en
  // quatre parts, une idée pour le 14 février, puis la page qui va avec
  // (QCSuite(null, profil), _UNE de related-tests.ejs).
  // ═══════════════════════════════════════════════════════════
  var VALENTIN_COUPLES = [
    { id: 'romantique', l: 'a', signe: '🌹', poses: ['amoureux', 'amoureux'] },
    { id: 'drole', l: 'b', signe: '😂', poses: ['rire', 'joie'] },
    { id: 'coquin', l: 'c', signe: '🔥', poses: ['amoureux', 'gene'] },
    { id: 'tranquille', l: 'd', signe: '🛋️', poses: ['mignon', 'dort'] }
  ];
  var VALENTIN_DOUBLES = { 2: 2, 9: 2 };
  function ValentinQuiz(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'valentin';
    this.lang = config.lang || 'fr';
    this.questions = config.questions || [];
    this.signes = config.signes || {};
    this.phase = 'depart';
    this.rang = 0;
    this.choix = [];
    nouvellePartie(this);
    this.render();
    var self = this, bouton = document.querySelector('[data-imprimer]');
    if (bouton) bouton.addEventListener('click', function() { self.imprime(); });
  }
  ValentinQuiz.prototype.t = function(cle) { return tgd(this.prefix + '.' + cle, ''); };
  ValentinQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'depart') this.renderDepart();
    else if (this.phase === 'jeu') this.renderQuestion();
    else this.renderResults();
  };
  ValentinQuiz.prototype.renderDepart = function() {
    var self = this;
    this.container.appendChild(ecranDepart({
      icone: '💘', titre: this.t('titre'), poses: ['amoureux', 'mignon'],
      meta: pastilleMeta(this.questions.length, null, null, this),
      bouton: this.t('bouton') || tg('playerSetup.startTest', 'Commencer le test'),
      onStart: function() { self.phase = 'jeu'; self.rang = 0; self.choix = []; nouvellePartie(self); self.render(); }
    }).wrap);
  };
  ValentinQuiz.prototype.renderQuestion = function() {
    var self = this, rang = this.rang, q = this.questions[rang], signes = this.signes[q.id];
    ecranQuestion(this, {
      rang: rang, total: this.questions.length, texte: this.t('q' + q.id), signes: ['💘', '🌹', '✨'], choisi: this.choix[rang],
      options: reponsesMelangees(this, q).map(function(o) { return { id: o.id, texte: self.t('q' + q.id + o.id), signe: signes ? signes['abcd'.indexOf(o.id)] : '' }; }),
      surReponse: function(id) {
        self.choix[rang] = id;
        questionSuivante(self, rang, self.questions.length,
          function() { self.rang = rang + 1; self.render(); },
          function() { self.phase = 'fin'; self.render(); });
      },
      surPrecedent: rang > 0 ? function() { self.rang = rang - 1; self.render(); } : null
    });
  };
  // Les quatre couples, du plus au moins choisi, avec leur part du cocktail en
  // pourcentage (les quatre parts font cent, au plus fort reste).
  ValentinQuiz.prototype.classement = function() {
    var self = this, total = 0, dit = {};
    var l = VALENTIN_COUPLES.map(function(c, i) { return { couple: c, rang: i, pts: 0 }; });
    this.questions.forEach(function(q, i) {
      var p = VALENTIN_DOUBLES[q.id] || 1;
      dit[q.id] = self.choix[i]; total += p;
      l.forEach(function(x) { if (x.couple.l === self.choix[i]) x.pts += p; });
    });
    function departage(x) { return (dit[9] === x.couple.l ? 2 : 0) + (dit[2] === x.couple.l ? 1 : 0); }
    l.sort(function(x, y) { return y.pts - x.pts || departage(y) - departage(x) || x.rang - y.rang; });
    var reste = 100;
    l.forEach(function(x) { var v = x.pts / total * 100; x.part = Math.floor(v); x.bout = v - x.part; reste -= x.part; });
    l.slice().sort(function(x, y) { return y.bout - x.bout; }).slice(0, reste).forEach(function(x) { x.part += 1; });
    return l;
  };
  ValentinQuiz.prototype.renderResults = function() {
    var self = this, rangs = this.classement(), c = rangs[0].couple, lang = langueDuMoteur();
    enregistreProfilResultat(this, c.id);
    var wrap = el('div', 'quiz-engine quiz-result-card text-center sv-resultat');
    var titre = this.t(c.id + '_t');
    var coeurs = ['💗', '💜', '💗', c.signe, '💜', '💗'].map(function(s) { return '<span>' + s + '</span>'; }).join('');
    wrap.appendChild(el('div', 'sv-scene sv-scene--' + c.id, '<span class="sv-coeurs" aria-hidden="true">' + coeurs + '</span>' +
      '<span class="sv-masc sv-masc--g" aria-hidden="true">' + mascotteSvg('rose', c.poses[0], 88) + '</span>' +
      '<span class="sv-signe" aria-hidden="true">' + c.signe + '</span>' +
      '<span class="sv-masc sv-masc--d" aria-hidden="true">' + mascotteSvg('violet', c.poses[1], 94) + '</span>'));
    wrap.appendChild(el('p', 'sv-sur', esc(this.t('sur'))));
    wrap.appendChild(el('h2', 'sv-titre quiz-reveal-enter', esc(insecables(titre))));
    wrap.appendChild(el('p', 'sv-texte', esc(insecables(this.t(c.id + '_d')))));
    var parts = rangs.filter(function(x) { return x.part > 0; });
    var cocktail = el('div', 'sv-cocktail');
    cocktail.innerHTML = '<h3 class="sv-cocktail-titre">' + esc(insecables(this.t('cocktail'))) + '</h3>' +
      '<div class="sv-verre" aria-hidden="true">' + parts.map(function(x) { return '<span class="sv-part sv-part--' + x.couple.id + '" style="flex-grow:' + x.part + '"></span>'; }).join('') + '</div>' +
      '<ul class="sv-parts">' + parts.map(function(x) {
        return '<li><span class="sv-puce sv-part--' + x.couple.id + '" aria-hidden="true"></span><strong>' + esc(pctTexte(lang, x.part)) + '</strong> ' + esc(self.t(x.couple.id + '_p')) + '</li>';
      }).join('') + '</ul>';
    // Le cocktail et l'idée de soirée passent sous « Et maintenant ? » : posés
    // dans la carte, ils repoussaient la page conseillée à 900 px, plus d'un
    // écran de téléphone, alors que cette page est faite pour y mener.
    var bas = el('div', 'sv-bas');
    bas.appendChild(cocktail);
    bas.appendChild(el('div', 'sv-idee', '<strong>' + esc(insecables(this.t('idee'))) + '</strong><p>' + esc(insecables(this.t(c.id + '_a'))) + '</p>'));
    renderActionButtons(wrap, {
      profil: c.id,
      share: { type: 'profil', verdict: titre },
      restart: function() { self.phase = 'depart'; self.render(); }
    });
    var carte = wrap.querySelector('.qr-zone--resultat');
    if (carte) carte.parentNode.insertBefore(bas, carte.nextSibling); else wrap.appendChild(bas);
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };
  // La version papier : une feuille A4, deux cases par réponse (une chacun),
  // les réponses toujours dans le même ordre pour que la clé du bas se lise
  // « une majorité de A ». Seule la feuille s'imprime (#sv-feuille, styles.css).
  ValentinQuiz.prototype.imprime = function() {
    var self = this, f = document.getElementById('sv-feuille') || document.body.appendChild(el('div'));
    f.id = 'sv-feuille';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<h1>' + esc(insecables(this.t('papierTitre'))) + '</h1><p class="sv-f-aide">' + esc(insecables(this.t('papierAide'))) + '</p>' +
      '<p class="sv-f-noms"><span>1.</span><span>2.</span></p><div class="sv-f-questions">' +
      this.questions.map(function(q, i) {
        return '<div class="sv-f-q"><strong>' + (i + 1) + '. ' + esc(insecables(self.t('q' + q.id))) + '</strong>' + ['a', 'b', 'c', 'd'].map(function(l) {
          return '<div class="sv-f-o"><i></i><i></i><b>' + l.toUpperCase() + '</b><span>' + esc(insecables(self.t('q' + q.id + l))) + '</span></div>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="sv-f-cle"><p><strong>' + esc(insecables(this.t('papierCle'))) + '</strong></p>' +
      VALENTIN_COUPLES.map(function(c) { return '<p><b>' + c.l.toUpperCase() + '</b> ' + c.signe + ' <b>' + esc(insecables(self.t(c.id + '_t'))) + '.</b> ' + esc(insecables(self.t(c.id + '_a'))) + '</p>'; }).join('') +
      '</div><p class="sv-f-site">quiz-couple.com</p>';
    try { if (window.gtag) window.gtag('event', 'valentin_imprime'); } catch (e) {}
    window.print();
  };

  // ═══════════════════════════════════════════════════════════
  // ME CONNAIS-TU VRAIMENT ? (25 décembre 2026) : le quiz à envoyer par lien.
  // On répond à dix questions sur soi, on reçoit un lien, l'autre devine sur son
  // téléphone, voit son score et peut renvoyer ses réponses, ou créer le sien.
  // Rien ne part au serveur : les dix réponses et le prénom sont dans le
  // fragment de l'adresse (#defi=, #score=), que le navigateur garde pour lui et
  // que la page retire dès qu'elle l'a lu.
  //   defi  : r|v (le personnage), dix fois deux signes (question et réponse),
  //           un point, le prénom
  //   score : le même, un tilde, puis les dix réponses devinées (a à d)
  // ═══════════════════════════════════════════════════════════
  function DefiGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'meConnais';
    this.lang = config.lang || 'fr';
    this.pool = config.questions || [];
    this.total = 10;
    this.moi = { nom: '', genre: null };
    this.quiz = null;
    this.reps = [];
    this.rang = 0;
    var recu = this.lireAdresse();
    if (recu) { this.quiz = recu.quiz; this.reps = recu.reps || []; }
    this.phase = recu ? (recu.reps ? 'retour' : 'accueil') : 'depart';
    if (recu && window.gtag) try { window.gtag('event', recu.reps ? 'defi_score_ouvert' : 'defi_ouvert'); } catch (e) {}
    nouvellePartie(this);
    this.render();
  }
  DefiGame.prototype.t = function(cle, defaut, vars) {
    var s = tg('mc.' + cle, defaut);
    var v = vars || {};
    Object.keys(v).forEach(function (k) { s = s.split('{{' + k + '}}').join(v[k]); });
    return s;
  };
  DefiGame.prototype.ga = function(nom, infos) { try { if (window.gtag) window.gtag('event', nom, infos || {}); } catch (e) {} };

  // ── L'adresse ──
  DefiGame.prototype.nomSur = function(brut) {
    return String(brut || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  };
  DefiGame.prototype.code = function(quiz) {
    var corps = quiz.q.map(function (id, i) {
      var n = (id - 1) * 4 + 'abcd'.indexOf(quiz.r[i]);
      return ('0' + n.toString(36)).slice(-2);
    }).join('');
    return (quiz.perso === 'violet' ? 'v' : 'r') + corps + '.' +
      encodeURIComponent(quiz.nom).replace(/~/g, '%7E').replace(/\./g, '%2E').replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
  };
  DefiGame.prototype.lien = function(quiz, reps) {
    return location.origin + location.pathname + '#' + (reps ? 'score=' + this.code(quiz) + '~' + reps.join('') : 'defi=' + this.code(quiz));
  };
  DefiGame.prototype.decode = function(brut) {
    var m = /^(defi|score)=([rv])([0-9a-z]{20})\.([^~]*)(?:~([a-d]{10}))?$/.exec(brut);
    if (!m || (m[1] === 'score') !== !!m[5]) return null;
    var connues = {}, vues = {}, q = [], r = [];
    this.pool.forEach(function (x) { connues[x.id] = true; });
    for (var i = 0; i < 20; i += 2) {
      var n = parseInt(m[3].slice(i, i + 2), 36), id = Math.floor(n / 4) + 1;
      if (!connues[id] || vues[id]) return null;
      vues[id] = true; q.push(id); r.push('abcd'.charAt(n % 4));
    }
    var nom = '';
    try { nom = this.nomSur(decodeURIComponent(m[4])); } catch (e) { return null; }
    if (!nom) return null;
    return { quiz: { nom: nom, perso: m[2] === 'v' ? 'violet' : 'rose', q: q, r: r }, reps: m[5] ? m[5].split('') : null };
  };
  DefiGame.prototype.lireAdresse = function() {
    var brut = String(location.hash || '').replace(/^#/, '');
    var garde = null;
    try { garde = sessionStorage.getItem('qc-defi'); } catch (e) {}
    if (/^(defi|score)=/.test(brut)) {
      // Une application de messagerie encode parfois le tilde ou le point.
      brut = brut.replace(/%7E(?=[a-d]{10}$)/i, '~');
      try { sessionStorage.setItem('qc-defi', brut); history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    } else if (garde) brut = garde;
    else return null;
    var lu = this.decode(brut);
    if (!lu) { this.casse = true; this.oublier(); }
    return lu;
  };
  DefiGame.prototype.oublier = function() { try { sessionStorage.removeItem('qc-defi'); } catch (e) {} };

  // ── Les textes d'une question ──
  DefiGame.prototype.sujet = function(id) { return tgd(this.prefix + '.q' + id, ''); };
  DefiGame.prototype.reponse = function(id, l) { return tgd(this.prefix + '.q' + id + l, ''); };
  DefiGame.prototype.options = function(id) {
    var self = this;
    var signes = {};
    this.pool.forEach(function (x) { if (x.id === id) signes = x.signes; });
    return ['a', 'b', 'c', 'd'].map(function (l, i) { return { id: l, texte: self.reponse(id, l), signe: signes[i] || '' }; });
  };

  DefiGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'depart') this.renderDepart();
    else if (this.phase === 'creer') this.renderCreer();
    else if (this.phase === 'pret') this.renderPret();
    else if (this.phase === 'accueil') this.renderAccueil();
    else if (this.phase === 'deviner') this.renderDeviner();
    else if (this.phase === 'score') this.renderScore();
    else this.renderRetour();
  };
  DefiGame.prototype.va = function(phase) { this.phase = phase; this.render(); smoothScroll(this.container, 'start'); };

  // ── Créer son quiz ──
  DefiGame.prototype.renderDepart = function() {
    var self = this;
    var carte = carteMoi(true, this.moi);
    var grille = el('div', 'quiz-setup-grid quiz-setup-grid--seul mc-prenom');
    grille.appendChild(carte.el);
    var ecran = ecranDepart({
      titre: this.t('titre', 'Répondez à 10 questions sur vous, puis envoyez le lien'),
      meta: pastilleMeta(this.total, null, 1, this),
      corps: [grille],
      bouton: this.t('creer', 'Créer mon quiz'),
      note: this.casse ? this.t('casse', 'Ce lien est incomplet. Redemandez-le, ou créez votre quiz.') : '',
      onStart: function () {
        var m = carte.lire();
        var nom = self.nomSur(m.nom);
        if (!nom) { carte.champ.focus(); carte.champ.setAttribute('aria-invalid', 'true'); return; }
        self.moi = { nom: nom, genre: m.genre };
        self.nouveau();
      }
    });
    this.container.appendChild(ecran.wrap);
  };
  DefiGame.prototype.nouveau = function() {
    this.oublier();
    this.reserve = shuffleArray(this.pool.map(function (x) { return x.id; }));
    this.quiz = { nom: this.moi.nom, perso: this.moi.genre === 'homme' ? 'violet' : 'rose', q: this.reserve.splice(0, this.total), r: [] };
    this.reps = [];
    this.rang = 0;
    nouvellePartie(this);
    this.va('creer');
  };
  DefiGame.prototype.renderCreer = function() {
    var self = this, rang = this.rang, id = this.quiz.q[rang];
    var wrap = ecranQuestion(this, {
      rang: rang, total: this.total, sansResultat: true,
      sur: this.t('vous', 'Pour vous, c\'est plutôt…'),
      texte: this.sujet(id), forme: 'cartes', options: this.options(id),
      choisi: this.quiz.r[rang],
      persos: [this.quiz.perso, this.quiz.perso === 'rose' ? 'violet' : 'rose'],
      surReponse: function (l) {
        self.quiz.r[rang] = l;
        if (rang + 1 < self.total) { self.rang = rang + 1; self.render(); return; }
        self.ga('defi_cree');
        self.va('pret');
      },
      surPrecedent: rang > 0 ? function () { self.rang = rang - 1; self.render(); } : null
    });
    // Une question qui ne parle pas se change, tant qu'il en reste.
    if (this.reserve.length) {
      var nav = wrap.querySelector('.qz-nav');
      if (!nav) { nav = el('div', 'qz-nav'); nav.appendChild(el('span')); wrap.appendChild(nav); }
      var autre = el('button', 'qz-nav-btn', '<span aria-hidden="true">🔀</span> ' + esc(this.t('autre', 'Une autre question')));
      autre.type = 'button';
      autre.addEventListener('click', function () { self.quiz.q[rang] = self.reserve.shift(); self.quiz.r[rang] = undefined; self.render(); });
      nav.appendChild(autre);
    }
  };

  // Les boutons d'envoi : la messagerie du pays, copier, et le partage du téléphone.
  DefiGame.prototype.envois = function(texte, lien, ev) {
    var self = this;
    var ligne = this.lang === 'ja';
    var zone = el('div', 'mc-envois');
    var complet = texte + '\n' + lien;
    var a = el('a', 'btn mc-envoi mc-envoi--' + (ligne ? 'line' : 'wa'), esc(this.t('envoyer', 'Envoyer sur {{app}}', { app: ligne ? 'LINE' : 'WhatsApp' })));
    a.href = (ligne ? 'https://line.me/R/share?text=' : 'https://wa.me/?text=') + encodeURIComponent(complet);
    a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { self.ga(ev, { par: ligne ? 'line' : 'whatsapp' }); });
    zone.appendChild(a);
    var copier = el('button', 'btn btn-outline mc-envoi', esc(this.t('copier', 'Copier le lien')));
    copier.type = 'button';
    copier.addEventListener('click', function () {
      var fait = function () {
        copier.textContent = self.t('copie', 'Lien copié !');
        setTimeout(function () { copier.textContent = self.t('copier', 'Copier le lien'); }, 2400);
      };
      self.ga(ev, { par: 'copie' });
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(complet).then(fait, secours); else secours();
      function secours() {
        try {
          var z = document.createElement('textarea'); z.value = complet; z.style.position = 'fixed'; z.style.opacity = '0';
          document.body.appendChild(z); z.select(); document.execCommand('copy'); document.body.removeChild(z); fait();
        } catch (e) {}
      }
    });
    zone.appendChild(copier);
    if (navigator.share) {
      var p = el('button', 'btn btn-outline mc-envoi', esc(this.t('partager', 'Partager autrement')));
      p.type = 'button';
      p.addEventListener('click', function () { self.ga(ev, { par: 'partage' }); navigator.share({ text: texte, url: lien }).catch(function () {}); });
      zone.appendChild(p);
    }
    return zone;
  };
  DefiGame.prototype.bouton = function(texte, action, classe) {
    var b = el('button', 'btn ' + (classe || 'btn-cta btn-gradient') + ' mc-suite', esc(insecables(texte)));
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  };
  DefiGame.prototype.perso = function(expression) {
    var d = el('div', 'mc-perso', mascotteSvg(this.quiz.perso, expression, 104) || '');
    d.setAttribute('aria-hidden', 'true');
    return d;
  };

  DefiGame.prototype.renderPret = function() {
    var self = this;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center mc');
    wrap.appendChild(this.perso('joie'));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(this.t('pretTitre', '{{nom}}, votre quiz est prêt !', { nom: this.quiz.nom })))));
    wrap.appendChild(el('p', 'text-muted-foreground mb-4 max-w-lg mx-auto', esc(insecables(this.t('pretTexte', 'Envoyez ce lien : on va voir qui vous connaît vraiment.')))));
    wrap.appendChild(this.envois(this.t('message', '10 questions sur moi. Tu me connais vraiment ?'), this.lien(this.quiz), 'defi_envoye'));
    renderActionButtons(wrap, { share: { type: 'fun' }, restart: function () { self.va('depart'); } });
    this.container.appendChild(wrap);
    eclats(wrap.querySelector('.mc-perso'), ['💗', '✨', '💜'], 10);
  };

  // ── Deviner ──
  DefiGame.prototype.renderAccueil = function() {
    var self = this;
    var ecran = ecranDepart({
      titre: this.t('accueilTitre', 'Connaissez-vous vraiment {{nom}} ?', { nom: this.quiz.nom }),
      sansPromesse: true,
      meta: pastilleMeta(this.total, null, 1, this),
      bouton: this.t('commencer', 'Je devine'),
      onStart: function () { self.reps = []; self.rang = 0; nouvellePartie(self); self.va('deviner'); }
    });
    this.container.appendChild(ecran.wrap);
  };
  DefiGame.prototype.justes = function() {
    var self = this;
    return this.reps.filter(function (l, i) { return l === self.quiz.r[i]; }).length;
  };
  DefiGame.prototype.renderDeviner = function() {
    var self = this, rang = this.rang, id = this.quiz.q[rang], vraie = this.quiz.r[rang];
    var opts = this.options(id);
    var autre = this.quiz.perso === 'rose' ? 'violet' : 'rose';
    var wrap = ecranQuestion(this, {
      rang: rang, total: this.total,
      sur: this.t('lui', 'Pour {{nom}}, c\'est plutôt…', { nom: this.quiz.nom }),
      texte: this.sujet(id), forme: 'cartes', options: opts, signes: ['✨'],
      persos: [autre, this.quiz.perso],
      surReponse: function (l) {
        self.reps[rang] = l;
        var bien = l === vraie;
        wrap.querySelectorAll('.qz-reponses .quiz-option').forEach(function (b, i) {
          b.disabled = true;
          b.classList.toggle('est-juste', opts[i].id === vraie);
          b.classList.toggle('est-faux', opts[i].id === l && !bien);
          if (opts[i].id === vraie) eclats(b.querySelector('.quiz-option-letter'), bien ? ['💞', '✨', '💗'] : [], 8);
        });
        var serie = 0;
        for (var k = rang; k >= 0 && self.reps[k] === self.quiz.r[k]; k--) serie++;
        var mot = bien ? (serie >= 3 ? self.t('serie', '{{n}} d\'affilée !', { n: serie }) : self.t('juste', 'Bien vu !')) : self.t('faux', 'Raté !');
        var pied = el('div', 'qz-verdict');
        pied.setAttribute('aria-live', 'polite');
        pied.innerHTML = '<span class="qz-mot-verdict ' + (bien ? 'est-pareil' : 'est-different') + '">' + (bien ? '<span aria-hidden="true">' + (serie >= 3 ? '🔥' : '💞') + '</span> ' : '') + esc(insecables(mot)) + '</span>';
        wrap.appendChild(pied);
        var parti = false;
        function suite() {
          if (parti) return;
          parti = true;
          if (rang + 1 < self.total) { self.rang = rang + 1; self.render(); return; }
          self.ga('defi_fini', { score: self.justes() });
          self.va('score');
        }
        var b = el('button', 'qz-suivante', esc(tg('qz.suivante', 'Suivante')) + ' <span aria-hidden="true">→</span>');
        b.type = 'button';
        b.addEventListener('click', suite);
        pied.appendChild(b);
        setTimeout(suite, bien ? 1200 : 1900);
      }
    });
  };
  // Les questions, la vraie réponse et celle qui a été devinée.
  DefiGame.prototype.liste = function(titre, garde, ligne) {
    var self = this;
    var lignes = this.quiz.q.map(function (id, i) { return { id: id, vraie: self.quiz.r[i], dite: self.reps[i] }; }).filter(garde);
    if (!lignes.length) return null;
    var bloc = el('div', 'pf-liste mc-liste');
    bloc.appendChild(el('h3', 'kq-demander-titre', esc(insecables(titre))));
    lignes.forEach(function (x) {
      var l = el('div', 'mc-ligne' + (x.vraie === x.dite ? ' est-juste' : ''));
      l.innerHTML = '<span class="mc-ligne-sujet">' + esc(insecables(self.sujet(x.id))) + '</span>' + ligne(x);
      bloc.appendChild(l);
    });
    return bloc;
  };
  DefiGame.prototype.anneau = function(wrap, n) {
    var a = el('div');
    var autre = this.quiz.perso === 'rose' ? 'violet' : 'rose';
    a.innerHTML = renderScoreRing(n * 10, null, n >= 6, [this.quiz.perso, autre]);
    wrap.appendChild(a);
    wrap.appendChild(el('p', 'qz-legende', esc(this.t('surTotal', '{{n}} bonnes réponses sur {{total}}', { n: n, total: this.total }))));
  };
  DefiGame.prototype.renderScore = function() {
    var self = this, n = this.justes(), nom = this.quiz.nom;
    var v = n >= 9 ? 4 : n >= 7 ? 3 : n >= 4 ? 2 : 1;
    var wrap = el('div', 'quiz-engine quiz-result-card text-center mc');
    this.anneau(wrap, n);
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(this.t('v' + v + '_t', '', { nom: nom })))));
    wrap.appendChild(el('p', 'text-muted-foreground mb-4 max-w-lg mx-auto', esc(insecables(this.t('v' + v + '_d', '', { nom: nom })))));
    wrap.appendChild(this.bouton(this.t('aMoi', 'À mon tour : créer mon quiz'), function () { self.va('depart'); }));
    var envoi = el('div', 'mc-bloc');
    envoi.appendChild(el('p', 'mc-bloc-titre', esc(insecables(this.t('envoyerScore', 'Envoyez votre score à {{nom}}', { nom: nom })))));
    envoi.appendChild(this.envois(this.t('messageScore', 'J\'ai eu {{n}}/{{total}} à ton quiz ! Regarde mes réponses :', { n: n, total: this.total }), this.lien(this.quiz, this.reps), 'defi_score_envoye'));
    wrap.appendChild(envoi);
    var rates = this.liste(this.t('rates', 'Ce que vous ne saviez pas'), function (x) { return x.vraie !== x.dite; }, function (x) {
      return '<strong class="mc-vraie">' + esc(insecables(self.reponse(x.id, x.vraie))) + '</strong><span class="mc-dite">' + esc(insecables(self.t('vousDisiez', 'Vous disiez : {{r}}', { r: self.reponse(x.id, x.dite) }))) + '</span>';
    });
    if (rates) wrap.appendChild(rates);
    renderActionButtons(wrap, { share: { type: 'fun', pct: n * 10, verdict: this.t('v' + v + '_t', '', { nom: nom }) }, score: n * 10 });
    this.container.appendChild(wrap);
  };

  // ── Le score revenu à celui qui a créé le quiz ──
  DefiGame.prototype.renderRetour = function() {
    var self = this, n = this.justes();
    var wrap = el('div', 'quiz-engine quiz-result-card text-center mc');
    this.anneau(wrap, n);
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', esc(insecables(this.t(n >= 7 ? 'retourHaut' : n >= 4 ? 'retourMoyen' : 'retourBas', 'On vous connaît à {{pct}} %', { nom: this.quiz.nom, pct: n * 10 })))));
    wrap.appendChild(this.bouton(this.t('refaire', 'Créer un autre quiz'), function () { self.moi = { nom: self.quiz.nom, genre: self.quiz.perso === 'violet' ? 'homme' : 'femme' }; self.oublier(); self.va('depart'); }));
    var tout = this.liste(this.t('retourListe', 'Les réponses, une par une'), function () { return true; }, function (x) {
      var bien = x.vraie === x.dite;
      return '<strong class="mc-vraie">' + (bien ? '✅ ' : '❌ ') + esc(insecables(self.reponse(x.id, x.dite))) + '</strong>' +
        (bien ? '' : '<span class="mc-dite">' + esc(insecables(self.t('cEtait', 'C\'était : {{r}}', { r: self.reponse(x.id, x.vraie) }))) + '</span>');
    });
    if (tout) wrap.appendChild(tout);
    renderActionButtons(wrap, { share: { type: 'fun' }, score: n * 10 });
    this.container.appendChild(wrap);
  };

  // ═══════════════════════════════════════════════════════════
  // C'EST UN 10 MAIS... : une personne parfaite, un defaut
  // Chacun redonne une note, de 0 (redhibitoire) a 10 (ca ne change rien),
  // puis on compare. Trois facons de jouer :
  //   secret : chacun note sans voir l'autre, le telephone passe de main en
  //            main, et les deux notes s'affichent ensemble ;
  //   face   : une rangee de notes par joueur, sur le meme ecran ;
  //   a distance : chacun sur son telephone, par le tour par tour commun.
  // Les cartes sont ecrites une seule fois pour les deux genres, la variante
  // entre accolades : « {il|elle} est {jaloux|jalouse} ». Le choix de depart
  // (un homme, une femme, au hasard) fixe la forme de chaque carte au tirage,
  // et le mode a distance la transmet dans l'identifiant (id * 10 + forme).
  // ═══════════════════════════════════════════════════════════
  function DixMaisGame(config) {
    this.container = config.container;
    this.prefix = config.prefix || 'dixMais';
    this.lang = config.lang || 'fr';
    this.pool = config.cartes || [];
    this.quizType = config.quizType || 'dix-mais';
    this.distance = !!config.distance;
    this.phase = 'setup';
    this.noms = ['', ''];
    this.qui = 'hasard';
    this.limite = 30;
    this.etapeA = 10;
    this.questions = [];
    this.idx = 0;
    this.notes = [[], []];
    this.dejaVues = {};
    this.aDistance = false;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  // Les libelles vivent dans gd.json a cote des cartes : tgd les lit dans la
  // langue de la page, tg servirait le repli francais.
  DixMaisGame.prototype.dtg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  DixMaisGame.prototype.joueur = function(i) {
    return this.noms[i] || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1));
  };

  // « {il|elle} met ses pieds froids sur toi » : g vaut 0 pour la premiere
  // forme, 1 pour la seconde.
  DixMaisGame.prototype.forme = function(texte, g) {
    return String(texte || '').replace(/\{([^{}|]*)\|([^{}]*)\}/g, function(_, m, f) { return g ? f : m; });
  };

  DixMaisGame.prototype.accroche = function(g) {
    return g ? this.dtg('accrocheElle', 'C\'est une 10 mais...') : this.dtg('accrocheIl', 'C\'est un 10 mais...');
  };

  DixMaisGame.prototype.total = function() {
    return Math.min(this.limite, this.questions.length);
  };

  // Le tirage : les cartes pas encore vues d'abord. Au hasard, une carte sur
  // deux parle d'un homme et l'autre d'une femme, dans le desordre, et le
  // compte tombe juste sur les cartes jouees (8 et 7 sur 15), pas seulement
  // sur le paquet entier.
  DixMaisGame.prototype.tirer = function() {
    var self = this;
    var fraiches = this.pool.filter(function(q) { return !self.dejaVues[q.id]; });
    var revues = this.pool.filter(function(q) { return self.dejaVues[q.id]; });
    var ordre = shuffleArray(fraiches).concat(shuffleArray(revues));
    var melange = function(k) {
      var depart = Math.random() < 0.5 ? 0 : 1, f = [];
      for (var i = 0; i < k; i++) f.push((i + depart) % 2);
      return shuffleArray(f);
    };
    var jouees = Math.min(this.limite, ordre.length);
    var formes = melange(jouees).concat(melange(ordre.length - jouees));
    this.questions = ordre.map(function(q, i) {
      var g = self.qui === 'il' ? 0 : (self.qui === 'elle' ? 1 : formes[i]);
      return { id: q.id, texte: q.texte, g: g };
    });
  };

  // A distance : le createur tire et n'envoie que les cartes de la longueur
  // choisie, la forme de chacune collee a son numero.
  DixMaisGame.prototype.idsDepart = function() {
    this.tirer();
    return this.questions.slice(0, this.total()).map(function(q) { return q.id * 10 + q.g; });
  };
  DixMaisGame.prototype.appliquerTirage = function(ids) {
    var parId = {};
    this.pool.forEach(function(q) { parId[q.id] = q; });
    var liste = [];
    for (var i = 0; i < ids.length; i++) {
      var n = Number(ids[i]), q = parId[Math.floor(n / 10)], g = n % 10;
      if (!q || (g !== 0 && g !== 1)) return false;
      liste.push({ id: q.id, texte: q.texte, g: g });
    }
    if (!liste.length) return false;
    this.questions = liste;
    this.limite = liste.length;
    return true;
  };

  DixMaisGame.prototype.demarrerADistance = function(salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    var joueurs = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.noms = [joueurs[0].name, joueurs[1].name];
    this.aDistance = true;
    this.phase = 'jeu';
    var total = this.total();
    var notes = [];
    for (var n = 0; n <= 10; n++) notes.push({ id: n, texte: String(n) });
    new TourParTour({
      moteur: this, salon: salon, moi: moi, noms: this.noms.slice(),
      total: total,
      question: function(idx) {
        var q = self.questions[idx];
        return {
          sur: self.accroche(q.g), texte: self.forme(q.texte, q.g), options: notes, grille: true,
          bornes: [self.dtg('borne0', '0 : rédhibitoire'), self.dtg('borne10', '10 : toujours un 10')]
        };
      },
      verdict: function(a, b) { return { texte: self.verdictCarte(a, b), accord: Math.abs(a - b) <= 1 }; },
      progression: function(idx) {
        return self.dtg('carteSur', 'Carte {{n}} / {{total}}').replace('{{n}}', idx + 1).replace('{{total}}', total);
      },
      surFin: function(a, b) {
        self.notes = [a, b];
        self.idx = total;
        self.phase = 'resultats';
        self.render();
      }
    });
  };

  DixMaisGame.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'resultats') this.renderResultats();
    else this.renderJeu();
  };

  // Un choix a boutons de l'ecran de depart : qui est le 10, combien de
  // cartes, comment on joue. La valeur retenue part dans onChange.
  DixMaisGame.prototype.choix = function(id, titre, options, valeur, onChange) {
    var bloc = el('div', 'dixm-choix dixm-choix--' + id);
    var t = el('p', 'dixm-choix-titre', esc(titre));
    t.id = 'dixm-choix-' + id;
    bloc.appendChild(t);
    var rang = el('div', 'dixm-choix-boutons dixm-choix-boutons--' + options.length);
    rang.setAttribute('role', 'group');
    rang.setAttribute('aria-labelledby', t.id);
    options.forEach(function(o) {
      var b = el('button', 'dixm-choix-btn' + (o.valeur === valeur ? ' active' : ''));
      b.type = 'button';
      b.setAttribute('aria-pressed', o.valeur === valeur ? 'true' : 'false');
      b.innerHTML = (o.nb !== undefined ? '<span class="dixm-choix-nb">' + esc(String(o.nb)) + '</span>' : '') +
        (o.emoji ? '<span class="dixm-choix-emoji" aria-hidden="true">' + o.emoji + '</span>' : '') +
        '<span class="dixm-choix-nom">' + esc(o.nom) + '</span>' +
        (o.sous ? '<span class="dixm-choix-sous">' + esc(o.sous) + '</span>' : '');
      b.addEventListener('click', function() {
        rang.querySelectorAll('.dixm-choix-btn').forEach(function(x) {
          x.classList.remove('active'); x.setAttribute('aria-pressed', 'false');
        });
        b.classList.add('active'); b.setAttribute('aria-pressed', 'true');
        onChange(o.valeur);
      });
      rang.appendChild(b);
    });
    bloc.appendChild(rang);
    return bloc;
  };

  DixMaisGame.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('dixm-nom', { genre: true });
    var qui = this.choix('qui', this.dtg('quiTitre', 'Le 10, c\'est...'), [
      { valeur: 'il', nom: this.dtg('quiIl', 'Un homme') },
      { valeur: 'elle', nom: this.dtg('quiElle', 'Une femme') },
      { valeur: 'hasard', nom: this.dtg('quiHasard', 'Au hasard') }
    ], this.qui, function(v) { self.qui = v; });
    var ecran = ecranDepart({
      titre: this.dtg('setupTitre', 'C\'est un 10 mais...'),
      meta: pastilleMeta(this.limite, this.dtg('longueurMot', 'cartes'), dureeEstimee(this.limite, SECONDES_A_DEUX), this),
      corps: [grille, qui],
      bouton: this.dtg('commencer', 'On commence !'),
      onStart: function() {
        self.joueurs = grille.lireJoueurs();
        self.noms = [self.joueurs[0].name, self.joueurs[1].name];
        self.nouvellePartie();
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta }));
    this.container.appendChild(ecran.wrap);
  };

  DixMaisGame.prototype.nouvellePartie = function() {
    this.limite = 30;
    this.tirer();
    this.idx = 0;
    this.notes = [[], []];
    nouvellePartie(this);
    this.phase = 'jeu';
    this.render();
    smoothScroll(this.container, 'start');
  };

  // Chacun fait glisser son personnage de 0 à 10 : sa tête change avec la note.
  // Le curseur est un vrai champ (range), au doigt, à la souris ou au clavier.
  DixMaisGame.prototype.curseur = function(k, valeur, surNote) {
    var self = this;
    var perso = persosDe(this.joueurs || null)[k];
    var fonce = k === 1 && persosDe(this.joueurs || null)[0] === perso;
    var bloc = el('div', 'dixm-curseur qz-t--' + perso + (fonce ? ' est-fonce' : '') + (valeur === undefined ? '' : ' est-note'));
    bloc.innerHTML = '<span class="dixm-curseur-nom">' + esc(this.joueur(k)) + '</span>' +
      '<span class="dixm-curseur-note" aria-hidden="true"></span>' +
      '<span class="dixm-piste"><span class="dixm-piste-plein"></span><span class="dixm-tete" aria-hidden="true"></span></span>';
    var champ = el('input', 'dixm-champ');
    champ.type = 'range'; champ.min = 0; champ.max = 10; champ.step = 1; champ.value = valeur === undefined ? 5 : valeur;
    champ.setAttribute('aria-label', this.dtg('taNote', '{{nom}}, ta note ?').replace('{{nom}}', this.joueur(k)));
    bloc.querySelector('.dixm-piste').appendChild(champ);
    var pose = '';
    function peins(touche) {
      var n = +champ.value;
      bloc.style.setProperty('--n', n);
      var p = touche ? self.poseDeNote(n) : 'salut';
      if (p !== pose) { pose = p; bloc.querySelector('.dixm-tete').innerHTML = mascotteSvg(perso, p, 46); }
      bloc.querySelector('.dixm-curseur-note').textContent = touche ? n : '?';
    }
    peins(valeur !== undefined);
    var note = function () { peins(true); bloc.classList.add('est-note'); surNote(k, +champ.value); };
    champ.addEventListener('input', function () { peins(true); });
    champ.addEventListener('change', note);
    // Un appui sur le 5 de départ ne change pas la valeur : il compte aussi.
    champ.addEventListener('click', note);
    return bloc;
  };

  DixMaisGame.prototype.renderJeu = function() {
    var self = this;
    var rang = this.idx, total = this.total();
    var q = this.questions[rang];
    var wrap = ecranQuestion(this, {
      rang: rang, total: total, persos: persosBarre(this.joueurs || null, rang % 2),
      sur: this.accroche(q.g), texte: this.forme(q.texte, q.g), options: [],
      surPrecedent: rang > 0 ? function () { self.idx = rang - 1; self.render(); } : null
    });
    wrap.classList.add('dixm-jeu');
    var liste = wrap.querySelector('.qz-reponses');
    var zone = el('div', 'dixm-curseurs');
    [0, 1].forEach(function (k) { zone.appendChild(self.curseur(k, self.notes[k][rang], note)); });
    zone.appendChild(this.bornes());
    var pied = el('div', 'qz-verdict');
    zone.appendChild(pied);
    liste.parentNode.replaceChild(zone, liste);
    var fait = false;
    function suivante() {
      if (fait) return;
      fait = true;
      self.dejaVues[q.id] = true;
      questionSuivante(self, rang, total,
        function () { self.idx = rang + 1; self.render(); },
        function () { self.phase = 'resultats'; self.render(); });
    }
    function note(k, n) {
      self.notes[k][rang] = n;
      if (self.notes[0][rang] !== undefined && self.notes[1][rang] !== undefined) dit(k);
    }
    function dit(k) {
      var a = self.notes[0][rang], b = self.notes[1][rang];
      var pres = Math.abs(a - b) <= 1;
      pied.innerHTML = '';
      pied.appendChild(el('strong', 'qz-verdict-mot' + (pres ? ' est-pareil' : ''), esc(insecables(self.verdictCarte(a, b)))));
      var bouton = el('button', 'qz-suivante', esc(tg('qz.suivante', 'Suivante')) + ' <span aria-hidden="true">→</span>');
      bouton.type = 'button';
      bouton.addEventListener('click', suivante);
      pied.appendChild(bouton);
      if (pres && k !== undefined) eclats(zone.children[k].querySelector('.dixm-tete'), ['💞', '✨', '💜'], 8);
    }
    if (this.notes[0][rang] !== undefined && this.notes[1][rang] !== undefined) dit();
    else if (rang === 0) pied.appendChild(el('span', 'qz-aide', esc(insecables(this.dtg('glisse', 'Faites glisser chacun votre personnage jusqu\'à votre note.')))));
  };
  DixMaisGame.prototype.bornes = function() {
    var p = el('p', 'notes-bornes');
    p.innerHTML = '<span>' + esc(this.dtg('borne0', '0 : rédhibitoire')) + '</span>' +
      '<span>' + esc(this.dtg('borne10', '10 : toujours un 10')) + '</span>';
    return p;
  };
  DixMaisGame.prototype.proches = function(n) {
    var ok = 0;
    for (var i = 0; i < n; i++) if (Math.abs(this.notes[0][i] - this.notes[1][i]) <= 1) ok++;
    return Math.round(ok / (n || 1) * 100);
  };
  DixMaisGame.prototype.arrete = function(n) { this.limite = n; this.notes[0].length = n; this.notes[1].length = n; };
  DixMaisGame.prototype.apercu = function(n) {
    var pct = this.proches(n);
    return { pct: pct, titre: this.dtg('res_' + (pct >= 70 ? 'haut' : pct >= 45 ? 'milieu' : 'bas') + '_t', ''), persos: persosDe(this.joueurs || null) };
  };

  // Ce que dit l'ecart entre les deux notes d'une carte.
  DixMaisGame.prototype.verdictCarte = function(a, b) {
    var e = Math.abs(a - b);
    if (a === 10 && b === 10) return this.dtg('deuxDix', 'Toujours un 10 pour vous deux !');
    if (a <= 2 && b <= 2) return this.dtg('deuxRedhib', 'Rédhibitoire pour vous deux.');
    if (e === 0) return this.dtg('ecart0', 'Exactement la même note !');
    if (e <= 2) return this.dtg('ecartPetit', 'Presque d\'accord.');
    if (e <= 4) return this.dtg('ecartMoyen', 'Pas tout à fait d\'accord... On en parle ?');
    return this.dtg('ecartGros', 'Gros désaccord ! Chacun explique sa note.');
  };

  // Une petite mascotte qui reagit a la note : boudeuse en dessous de 3,
  // genee jusqu'a 5, mignonne jusqu'a 8, amoureuse au-dela.
  DixMaisGame.prototype.poseDeNote = function(n) {
    return n <= 2 ? 'boude' : (n <= 5 ? 'gene' : (n <= 8 ? 'mignon' : 'amoureux'));
  };

  // Un nombre a une decimale, ecrit comme dans la langue de la page.
  DixMaisGame.prototype.decimal = function(x) {
    try { return x.toLocaleString(this.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
    catch (e) { return x.toFixed(1); }
  };

  DixMaisGame.prototype.ligneCarte = function(q, a, b) {
    var li = el('li', 'dixm-liste-item');
    li.innerHTML = '<span class="dixm-liste-texte"><span class="dixm-liste-accroche">' + esc(this.accroche(q.g)) + '</span>' + espMots() +
      esc(this.forme(q.texte, q.g)) + '</span>' +
      '<span class="dixm-liste-notes">' +
        '<span class="dixm-pastille dixm-pastille--j1">' + esc(this.joueur(0)) + ' <b>' + a + '</b></span>' +
        '<span class="dixm-pastille dixm-pastille--j2">' + esc(this.joueur(1)) + ' <b>' + b + '</b></span>' +
      '</span>';
    return li;
  };

  DixMaisGame.prototype.renderResultats = function() {
    var self = this;
    var jouees = [];
    for (var i = 0; i < this.questions.length; i++) {
      var a = this.notes[0][i], b = this.notes[1][i];
      if (a == null || b == null) continue;
      jouees.push({ q: this.questions[i], a: a, b: b, e: Math.abs(a - b) });
    }
    var total = jouees.length;
    var proches = jouees.filter(function(x) { return x.e <= 1; }).length;
    var pct = total ? Math.round(proches / total * 100) : 0;
    var moy = [0, 1].map(function(k) {
      return total ? jouees.reduce(function(s, x) { return s + (k ? x.b : x.a); }, 0) / total : 0;
    });

    var niveau = pct >= 70 ? 'haut' : (pct >= 45 ? 'milieu' : 'bas');
    var wrap = el('div', 'quiz-engine quiz-result-card dixm-resultats text-center');
    wrap.appendChild(el('p', 'dixm-res-sur', esc(this.dtg('resSur', 'Sur les {{total}} cartes jouées').replace('{{total}}', total))));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', esc(this.dtg('res_' + niveau + '_t', ''))));
    var anneau = el('div', 'dixm-anneau');
    anneau.innerHTML = renderScoreRing(pct, null, pct >= 70, persosDe(null));
    wrap.appendChild(anneau);
    wrap.appendChild(el('p', 'dixm-anneau-legende', esc(this.dtg('accordLegende', 'de cartes notées à un point près'))));
    wrap.appendChild(el('p', 'text-muted-foreground mb-6', esc(this.dtg('res_' + niveau + '_d', ''))));

    // Les deux moyennes, et qui pardonne le plus.
    var moyennes = el('div', 'dixm-moyennes');
    [0, 1].forEach(function(k) {
      var d = el('div', 'dixm-moyenne dixm-moyenne--j' + (k + 1));
      d.innerHTML = '<span class="dixm-moyenne-nom">' + esc(self.joueur(k)) + '</span>' +
        '<span class="dixm-moyenne-val">' + esc(self.decimal(moy[k])) + '</span>' +
        '<span class="dixm-moyenne-mot">' + esc(self.dtg('moyenneMot', 'de moyenne')) + '</span>';
      moyennes.appendChild(d);
    });
    wrap.appendChild(moyennes);
    var phrase;
    if (Math.abs(moy[0] - moy[1]) < 0.5) phrase = this.dtg('memeExigence', '');
    else {
      var severe = moy[0] < moy[1] ? 0 : 1;
      phrase = this.dtg('plusSevere', '')
        .replace('{{nom}}', this.joueur(severe))
        .replace('{{a}}', this.decimal(moy[severe]))
        .replace('{{b}}', this.decimal(moy[1 - severe]))
        .replace('{{autre}}', this.joueur(1 - severe));
    }
    if (phrase) wrap.appendChild(el('p', 'dixm-phrase', esc(phrase)));

    // Les plus gros ecarts, puis ce qui est redhibitoire pour les deux et ce
    // qui ne derange personne. Une liste vide ne s'affiche pas.
    function liste(titre, items) {
      if (!items.length) return;
      var bloc = el('div', 'dixm-bloc');
      bloc.appendChild(el('h3', 'dixm-bloc-titre', esc(titre)));
      var ul = el('ul', 'dixm-liste');
      items.forEach(function(x) { ul.appendChild(self.ligneCarte(x.q, x.a, x.b)); });
      bloc.appendChild(ul);
      wrap.appendChild(bloc);
    }
    liste(this.dtg('blocDesaccords', 'Vos plus gros désaccords'),
      jouees.filter(function(x) { return x.e >= 3; }).sort(function(x, y) { return y.e - x.e; }).slice(0, 3));
    liste(this.dtg('blocRedhib', 'Rédhibitoire pour vous deux'),
      jouees.filter(function(x) { return x.a <= 2 && x.b <= 2; }).sort(function(x, y) { return (x.a + x.b) - (y.a + y.b); }).slice(0, 5));
    liste(this.dtg('blocPardon', 'Ça ne vous dérange pas du tout'),
      jouees.filter(function(x) { return x.a >= 8 && x.b >= 8; }).sort(function(x, y) { return (y.a + y.b) - (x.a + x.b); }).slice(0, 5));

    var rejouer = el('button', 'btn btn-cta btn-lg mt-6 mb-2', esc(this.dtg('rejouer', 'Rejouer avec d\'autres cartes')));
    rejouer.type = 'button';
    rejouer.addEventListener('click', function() {
      // Une partie a distance est finie pour de bon : on repart de la page.
      if (self.aDistance) { location.reload(); return; }
      self.nouvellePartie();
    });
    wrap.appendChild(rejouer);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: pct, verdict: this.dtg('res_' + niveau + '_t', '') },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // ECHELLE QUIZ : deux joueurs, des reponses rangees sur une echelle
  // (test de compatibilite sexuelle). Chaque question propose des reponses
  // qui vont d'un bout a l'autre d'une echelle (« presque tous les jours »
  // ... « quelques fois par mois »). La compatibilite d'une question vaut
  // 1 - ecart / (nombre de reponses - 1) : la meme reponse vaut tout, une
  // case d'ecart en vaut les deux tiers sur quatre reponses. Une question
  // marquee `miroir` se lit a l'envers chez l'autre (« qui fait le premier
  // pas » : « moi » d'un cote et « l'autre » de l'autre, c'est d'accord).
  // Le score est la moyenne des questions, et chaque dimension (axes) a le
  // sien. Chacun repond a toute la serie de son cote : le telephone ne
  // change de main qu'une fois, et rien ne s'affiche avant la fin.
  // ═══════════════════════════════════════════════════════════
  function EchelleQuiz(config) {
    this.container = config.container;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.questions = config.questions || [];
    this.pool = config.pool || this.questions.slice();
    this.quizType = config.quizType || 'echelle';
    this.axes = config.axes || [];
    this.paliers = config.paliers || [55, 70, 80, 90];
    this.distance = !!config.distance;
    this.phase = 'setup';
    this.serie = this.questions;
    this.players = [{ name: '', gender: null }, { name: '', gender: null }];
    this.joueurCourant = 0;
    this.currentQ = 0;
    this.answers = { p1: [], p2: [] };
    this.aDistance = false;
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  EchelleQuiz.prototype.etg = function(cle, repli) {
    return tgd(this.prefix + '.' + cle, repli);
  };

  EchelleQuiz.prototype.texteQuestion = function(q) {
    return tgd(this.prefix + '.q' + q.id, q.text);
  };
  EchelleQuiz.prototype.texteOption = function(q, opt) {
    return tgd(this.prefix + '.q' + q.id + opt.id, opt.text);
  };

  // La proximite de deux reponses, de 0 a 1 (null si l'une manque).
  EchelleQuiz.prototype.proximite = function(q, a, b) {
    var ids = q.options.map(function(o) { return o.id; });
    var n = ids.length, i = ids.indexOf(a), j = ids.indexOf(b);
    if (n < 2 || i < 0 || j < 0) return null;
    if (q.miroir) j = n - 1 - j;
    return 1 - Math.abs(i - j) / (n - 1);
  };

  EchelleQuiz.prototype.couleur = function(rang) {
    return getPlayerColor(this.players[rang], this.players[1 - rang], rang);
  };

  EchelleQuiz.prototype.render = function() {
    this.container.innerHTML = '';
    if (this.phase === 'setup') this.renderSetup();
    else if (this.phase === 'results') this.renderResults();
    else this.renderQuestion();
  };

  EchelleQuiz.prototype.renderSetup = function() {
    var self = this;
    var grille = cartesDeuxJoueurs('ech-nom', { genre: true });
    var ecran = ecranDepart({
      icone: '🔥',
      poses: ['amoureux', 'amoureux'],
      titre: this.etg('setupTitre', 'Êtes-vous compatibles ?'),
      corps: [grille],
      note: tg('qd.adultes', ''),
      meta: pastilleMeta(this.questions.length, null, dureeEstimee(this.questions.length, SECONDES_A_DEUX), this),
      bouton: this.etg('commencer', 'Commencer le test'),
      onStart: function() {
        var genres = grille.lireGenres();
        self.players = [0, 1].map(function(i) {
          return {
            name: grille.querySelector('#ech-nom' + (i + 1)).value.trim() || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1)),
            gender: genres[i] || null
          };
        });
        var total = self.questions.length;
        self.answers = { p1: new Array(total).fill(null), p2: new Array(total).fill(null) };
        self.joueurCourant = 0;
        if (self.serie) self.questions = self.serie;
        nouvellePartie(self);
        self.currentQ = 0;
        self.phase = 'playing';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    if (this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta, needsGender: true }));
    this.container.appendChild(ecran.wrap);
  };

  EchelleQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    var A = this.answers;
    function choix(k) { var v = A[k][rang]; return v === null || v === undefined ? undefined : v; }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: this.texteQuestion(q),
      options: q.options.map(function (opt) { return { id: opt.id, texte: self.texteOption(q, opt) }; }),
      duo: this.players,
      // La première réponse reste cachée : personne ne s'aligne sur l'autre.
      cache: true,
      choisi: [choix('p1'), choix('p2')],
      passer: true,
      pareil: function (a, b) { return self.proximite(q, a, b) === 1; },
      surReponse: function (a, b) {
        A.p1[rang] = a; A.p2[rang] = b;
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  EchelleQuiz.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.answers.p1.length = this.answers.p2.length = n;
  };
  EchelleQuiz.prototype.apercu = function() {
    var r = this.calcul();
    return { pct: r.pct, titre: this.etg('r' + this.niveau(r.pct) + '_t', ''), persos: persosDe(this.players) };
  };

  // A distance : le tour par tour commun pose chaque question aux deux, et
  // montre les deux reponses avant la suivante.
  EchelleQuiz.prototype.demarrerADistance = function(salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    this.players = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.aDistance = true;
    this.phase = 'playing';
    new TourParTour({
      moteur: this, salon: salon, moi: moi,
      noms: [this.players[0].name, this.players[1].name],
      couleurs: [this.couleur(0), this.couleur(1)],
      total: this.questions.length,
      question: function(idx) {
        var q = self.questions[idx];
        return {
          texte: self.texteQuestion(q),
          options: q.options.map(function(o) { return { id: o.id, texte: self.texteOption(q, o) }; })
        };
      },
      verdict: function(a, b, idx) {
        var q = self.questions[idx];
        return { texte: self.verdictQuestion(q, a, b), accord: self.proximite(q, a, b) === 1 };
      },
      surFin: function(a, b) {
        self.answers = { p1: a, p2: b };
        self.phase = 'results';
        self.render();
      }
    });
  };

  EchelleQuiz.prototype.verdictQuestion = function(q, a, b) {
    var p = this.proximite(q, a, b);
    if (p === null) return '';
    if (p === 1) return q.miroir ? this.etg('verdictMiroir', 'Vous vous complétez !') : this.etg('verdictPareil', 'Même réponse !');
    if (p >= 0.6) return this.etg('verdictProche', 'Presque pareil.');
    return this.etg('verdictLoin', 'Pas pareil... On en parle ?');
  };

  // Le score general et celui de chaque dimension, en pourcentage.
  EchelleQuiz.prototype.calcul = function() {
    var self = this;
    var parAxe = {}, somme = 0, n = 0, details = [];
    this.axes.forEach(function(a) { parAxe[a] = { somme: 0, n: 0 }; });
    this.questions.forEach(function(q, i) {
      var a = self.answers.p1[i], b = self.answers.p2[i];
      var p = self.proximite(q, a, b);
      details.push({ q: q, a: a, b: b, p: p });
      if (p === null) return;
      var w = q.poids || 1;
      somme += p * w; n += w;
      if (parAxe[q.axe]) { parAxe[q.axe].somme += p * w; parAxe[q.axe].n += w; }
    });
    var axes = this.axes.filter(function(a) { return parAxe[a].n; }).map(function(a) {
      return { id: a, pct: Math.round(parAxe[a].somme / parAxe[a].n * 100) };
    });
    return { pct: n ? Math.round(somme / n * 100) : 0, axes: axes, details: details };
  };

  EchelleQuiz.prototype.niveau = function(pct) {
    var r = 1;
    for (var i = 0; i < this.paliers.length; i++) if (pct >= this.paliers[i]) r = i + 2;
    return r;
  };

  EchelleQuiz.prototype.renderResults = function() {
    var self = this;
    var res = this.calcul();
    var r = this.niveau(res.pct);
    var titre = this.etg('r' + r + '_t', '');
    var persos = persosDe(this.players);
    var wrap = el('div', 'quiz-engine quiz-result-card ech-resultat text-center');
    wrap.appendChild(el('p', 'ech-res-noms', esc(this.players[0].name + ' & ' + this.players[1].name)));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', esc(titre)));
    var anneau = el('div', 'ech-anneau');
    anneau.innerHTML = renderScoreRing(res.pct, null, res.pct >= 80, persos);
    wrap.appendChild(anneau);
    wrap.appendChild(el('p', 'ech-anneau-legende', esc(this.etg('scoreLegende', 'de compatibilité'))));
    wrap.appendChild(el('p', 'text-muted-foreground mb-6', escRiche(this.etg('r' + r + '_d', ''))));

    // Une jauge par dimension, de la plus accordee a la moins accordee.
    var triees = res.axes.slice().sort(function(x, y) { return y.pct - x.pct; });
    var bloc = el('div', 'ech-axes');
    bloc.appendChild(el('h3', 'ech-bloc-titre', esc(this.etg('axesTitre', 'Dimension par dimension'))));
    triees.forEach(function(a) {
      var ligne = el('div', 'ech-axe');
      ligne.innerHTML = '<div class="ech-axe-tete"><span class="ech-axe-nom">' + esc(self.etg('axe_' + a.id, a.id)) + '</span>' +
        '<span class="ech-axe-pct">' + pctTexte(langueDuMoteur(), a.pct) + '</span></div>' +
        '<div class="ech-axe-piste" aria-hidden="true"><span class="ech-axe-plein" style="width:' + a.pct + '%"></span></div>';
      bloc.appendChild(ligne);
    });
    wrap.appendChild(bloc);

    // Ce qui vous rapproche le plus, et ce dont il faudrait parler.
    if (triees.length >= 2) {
      var fort = triees[0], faible = triees[triees.length - 1];
      var pistes = el('div', 'ech-pistes');
      var piste = function(classe, titre, axe, texte) {
        return '<div class="ech-piste ech-piste--' + classe + '"><p class="ech-piste-titre">' + esc(titre) + '</p>' +
          '<p class="ech-piste-axe">' + esc(self.etg('axe_' + axe, axe)) + '</p><p>' + escRiche(texte) + '</p></div>';
      };
      pistes.innerHTML = piste('fort', this.etg('fortTitre', 'Là où vous vous rejoignez'), fort.id, this.etg('axe_' + fort.id + '_fort', '')) +
        (faible.pct < 100 ? piste('parler', this.etg('parlerTitre', 'Là où il y a le plus à se dire'), faible.id, this.etg('axe_' + faible.id + '_parler', '')) : '');
      wrap.appendChild(pistes);
    }

    // Les plus grands ecarts, en clair, puis toutes les reponses repliees.
    var ecarts = res.details.filter(function(d) { return d.p !== null && d.p < 0.6; })
      .sort(function(x, y) { return (1 - y.p) * (y.q.poids || 1) - (1 - x.p) * (x.q.poids || 1); }).slice(0, 4);
    if (ecarts.length) {
      var be = el('div', 'ech-ecarts');
      be.appendChild(el('h3', 'ech-bloc-titre', esc(this.etg('ecartsTitre', 'Vos plus grands écarts'))));
      be.appendChild(this.listeReponses(ecarts));
      wrap.appendChild(be);
    }
    var tout = el('details', 'ech-tout');
    tout.appendChild(el('summary', 'ech-tout-titre', esc(this.etg('toutTitre', 'Toutes vos réponses, côte à côte'))));
    tout.appendChild(this.listeReponses(res.details));
    wrap.appendChild(tout);

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'duo', pct: res.pct, verdict: titre },
      restart: function() {
        if (self.aDistance) { location.reload(); return; }
        self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  EchelleQuiz.prototype.listeReponses = function(details) {
    var self = this;
    var ul = el('ul', 'ech-liste');
    details.forEach(function(d) {
      var opt = function(id) {
        for (var i = 0; i < d.q.options.length; i++) if (d.q.options[i].id === id) return self.texteOption(d.q, d.q.options[i]);
        return tg('qz.nsp', 'Je ne sais pas');
      };
      var classe = d.p === null ? '' : (d.p === 1 ? 'pareil' : (d.p >= 0.6 ? 'proche' : 'loin'));
      if (d.a === undefined || d.b === undefined || d.a === null || d.b === null) return;
      var li = el('li', 'ech-liste-item' + (classe ? ' ech-liste-item--' + classe : ''));
      // Le prenom prend la couleur du personnage de chacun : rose ou violet
      // selon le genre donne, comme sur l'anneau et la barre.
      var ligne = function(k, rep) {
        return '<p class="ech-liste-r"><b class="ech-nom--' + mascotteDe(self.players[k], k) + '">' +
          esc(self.players[k].name) + '</b> ' + esc(opt(rep)) + '</p>';
      };
      li.innerHTML = '<p class="ech-liste-q">' + esc(self.texteQuestion(d.q)) + '</p>' + ligne(0, d.a) + ligne(1, d.b);
      ul.appendChild(li);
    });
    return ul;
  };

  // ═══════════════════════════════════════════════════════════
  // QUI AIME QUIZ - « Qui aime le plus l'autre ? » (6 novembre 2026)
  // Vingt questions de tous les jours sur les gestes d'amour (le premier
  // message, les excuses, les surprises, les compromis), avec trois
  // reponses, toujours les memes : « Moi », le prenom de l'autre, « Autant
  // l'un que l'autre ». Chaque question a un poids de 1 a 3 (q{N}_poids dans
  // gd.json) : faire le premier pas apres une dispute pese plus qu'envoyer
  // le premier message du matin. Une reponse donne le poids de la question
  // a la personne qu'elle designe, la moitie a chacun pour « autant ». La
  // part de chacun dit de quel cote penche la balance : a six points de
  // 50 % pres, c'est l'egalite ; jusqu'a seize, « un peu plus » ; au-dela,
  // « le plus » (seuils du chargeur). Seul(e) : une serie, la vue d'une
  // personne sur son couple. A deux : chacun repond a toute la serie de son
  // cote, le telephone change de main une fois, le resultat additionne les
  // deux series, puis dit sur combien de questions les deux sont d'accord,
  // ou chacun pense en faire plus, et ou chacun pense que l'autre en fait
  // plus. Pas de mode a distance : on se passe le telephone.
  // ═══════════════════════════════════════════════════════════
  function QuiAimeQuiz(config) {
    this.container = config.container;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.questions = config.questions || [];
    this.quizType = config.quizType || 'qui-aime';
    this.icone = config.icone || '💞';
    // L'embleme entre les deux personnages de la balance et leurs poses : le
    // coeur et les amoureux pour « qui aime le plus », le jean pour « qui porte
    // la culotte » (quiz-loader.js).
    this.embleme = config.embleme || '💞';
    this.poses = config.poses || {};
    this.seuils = config.seuils || { egal: 6, unPeu: 16 };
    this.modes = { solo: true, duo: true };
    this.mode = null;
    this.phase = 'modes';
    this.serie = this.questions;
    this.players = [{ name: '', gender: null }, { name: '', gender: null }];
    this.joueurCourant = 0;
    this.currentQ = 0;
    this.answers = { p1: [], p2: [] };
    this.render();
  }

  QuiAimeQuiz.prototype.etg = saisonEtg;
  QuiAimeQuiz.prototype.texteQuestion = saisonTexteQuestion;
  QuiAimeQuiz.prototype.couleur = saisonCouleur;
  QuiAimeQuiz.prototype.render = saisonRender;
  QuiAimeQuiz.prototype.renderModes = saisonRenderModes;
  QuiAimeQuiz.prototype.boutonRetourModes = saisonBoutonRetourModes;

  // Un texte du moteur, prenoms remplaces : {{nom}} est celui vers qui la
  // balance penche, {{autre}} l'autre.
  QuiAimeQuiz.prototype.texte = function(cle, nom, autre) {
    return this.etg(cle, '').replace(/\{\{nom\}\}/g, nom || '').replace(/\{\{autre\}\}/g, autre || '');
  };

  QuiAimeQuiz.prototype.renderSetup = function() {
    var self = this;
    var duo = this.mode === 'duo';
    // Seul(e) aussi, les deux prenoms : une reponse dit « Moi » ou le prenom
    // de l'autre, et le resultat met les deux face a face. Le genre, facultatif,
    // choisit le personnage de chacun.
    var genres = [null, null];
    var grille = el('div', 'quiz-setup-grid');
    var libelles = duo ? [null, null] : [this.etg('libelleMoi', 'Votre prénom'), this.etg('libelleAutre', 'Le prénom de votre partenaire')];
    [0, 1].forEach(function(i) {
      grille.appendChild(cartePrenom({
        rang: i, id: 'qa-nom' + (i + 1), genre: true, libelle: libelles[i] || '',
        surGenre: function(g) { genres[i] = g; }
      }).el);
    });
    var corps = [];
    corps.push(grille);
    var ecran = ecranDepart({
      icone: this.icone,
      poses: this.poses.depart || ['amoureux', 'amoureux'],
      titre: duo ? this.etg('setupTitreDuo', '') : this.etg('setupTitreSolo', ''),
      corps: corps,
      meta: pastilleMeta(this.questions.length, null, duo ? dureeEstimee(this.questions.length, SECONDES_A_DEUX) : null, this),
      bouton: this.etg('commencer', 'Commencer le test'),
      onStart: function() {
        var total = self.questions.length;
        self.answers = { p1: new Array(total).fill(null), p2: new Array(total).fill(null) };
        self.joueurCourant = 0;
        if (self.serie) self.questions = self.serie;
        nouvellePartie(self);
        self.currentQ = 0;
        self.players = [0, 1].map(function(i) {
          var v = grille.querySelector('#qa-nom' + (i + 1)).value.trim();
          var repli = duo ? tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1))
            : self.etg(i === 0 ? 'moiDefaut' : 'autreDefaut', i === 0 ? 'Vous' : "L'autre");
          return { name: v || repli, gender: genres[i] || null, saisi: !!v };
        });
        self.phase = 'playing';
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    var retour = this.boutonRetourModes();
    if (retour) ecran.ajoute(retour);
    this.container.appendChild(ecran.wrap);
  };

  // Les trois reponses, dans le meme ordre a chaque question : « Moi », le
  // prenom de l'autre, puis « Autant l'un que l'autre ».
  QuiAimeQuiz.prototype.reponses = function(j) {
    return [
      { id: 'moi', texte: this.etg('optMoi', 'Moi') },
      { id: 'autre', texte: this.players[1 - j].name },
      { id: 'autant', texte: this.etg('optAutant', "Autant l'un que l'autre") }
    ];
  };

  QuiAimeQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    var duo = this.mode === 'duo';
    var A = this.answers;
    // À deux, les réponses sont les mêmes pour les deux : le prénom de l'un, le
    // prénom de l'autre, ou autant. Chacun garde la sienne de son point de vue.
    var noms = ['0', '1'];
    function versCible(rep, j) { var c = self.cible(rep, j); return c === null ? (rep === NSP ? NSP : undefined) : c === -1 ? 'autant' : String(c); }
    function deCible(id, j) { return id === 'autant' || id === NSP ? id : +id === j ? 'moi' : 'autre'; }
    ecranQuestion(this, {
      rang: rang, total: total,
      texte: this.texteQuestion(q),
      options: duo ? noms.map(function (k) { return { id: k, texte: self.players[+k].name }; }).concat([{ id: 'autant', texte: this.etg('optAutant', "Autant l'un que l'autre") }])
        : this.reponses(0),
      duo: duo ? this.players : null,
      persos: duo ? null : persosBarre(this.players, 0),
      choisi: duo ? [versCible(A.p1[rang], 0), versCible(A.p2[rang], 1)] : A.p1[rang],
      passer: true,
      surReponse: function (a, b) {
        A.p1[rang] = duo ? deCible(a, 0) : a;
        if (duo) A.p2[rang] = deCible(b, 1);
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };
  QuiAimeQuiz.prototype.arrete = function(n) {
    this.questions = this.questions.slice(0, n);
    this.answers.p1.length = this.answers.p2.length = n;
  };
  QuiAimeQuiz.prototype.apercu = function() {
    var res = this.calcul();
    return { titre: this.verdict(res).titre };
  };

  // Qui une reponse designe, pour celui qui repond (j) : 0 ou 1, -1 pour
  // « autant », null sans reponse.
  QuiAimeQuiz.prototype.cible = function(rep, j) {
    if (rep === 'moi') return j;
    if (rep === 'autre') return 1 - j;
    if (rep === 'autant') return -1;
    return null;
  };

  QuiAimeQuiz.prototype.calcul = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var pts = [0, 0];
    var accords = 0, n = 0;
    var details = [];
    this.questions.forEach(function(q, i) {
      var w = q.poids || 1;
      var reps = duo ? [self.answers.p1[i], self.answers.p2[i]] : [self.answers.p1[i]];
      var cibles = reps.map(function(r, k) { return self.cible(r, k); });
      cibles.forEach(function(c) {
        if (c === null) return;
        if (c === -1) { pts[0] += w / 2; pts[1] += w / 2; }
        else pts[c] += w;
      });
      var d = { q: q, reps: reps, cibles: cibles };
      if (duo && cibles[0] !== null && cibles[1] !== null) {
        n++;
        d.accord = cibles[0] === cibles[1];
        if (d.accord) accords++;
        d.chacunMoi = cibles[0] === 0 && cibles[1] === 1;
        d.chacunAutre = cibles[0] === 1 && cibles[1] === 0;
      }
      details.push(d);
    });
    var somme = pts[0] + pts[1];
    var part = somme ? Math.round(pts[0] / somme * 100) : 50;
    var ecart = Math.abs(part - 50);
    var cle = ecart <= this.seuils.egal ? 'egal' : (ecart <= this.seuils.unPeu ? 'unPeu' : 'plus');
    return { part: [part, 100 - part], cle: cle, tete: cle === 'egal' ? null : (part > 50 ? 0 : 1), accords: accords, n: n, details: details };
  };

  // Le titre et le texte du verdict. A deux, ou seul(e) quand la balance
  // penche du cote de l'autre, {{nom}} est cette personne ; seul(e), quand
  // elle penche de son propre cote, la personne lit la version « vous ».
  QuiAimeQuiz.prototype.verdict = function(res) {
    var duo = this.mode === 'duo';
    var p = this.players;
    if (res.cle === 'egal') {
      return { titre: this.etg('r_egal_t', ''), texte: this.texte(duo ? 'r_egal_d' : 'r_egal_d_solo', p[0].name, p[1].name) };
    }
    var nom = p[res.tete].name, autre = p[1 - res.tete].name;
    if (!duo && res.tete === 0) {
      return { titre: this.texte('r_' + res.cle + '_t_vous', '', autre), texte: this.texte('r_' + res.cle + '_d_vous', '', autre), vous: true };
    }
    return { titre: this.texte('r_' + res.cle + '_t', nom, autre), texte: this.texte('r_' + res.cle + (duo ? '_d' : '_d_solo'), nom, autre) };
  };

  // La balance : les deux personnages face a face, la part de chacun, et la
  // barre partagee dessous. Deux personnes du meme genre ont le meme
  // personnage : la seconde part prend alors la teinte foncee.
  QuiAimeQuiz.prototype.balance = function(res) {
    var persos = persosDe(this.players);
    var teintes = [persos[0], persos[1] === persos[0] ? persos[1] + '-fonce' : persos[1]];
    var pTete = this.poses.tete || 'amoureux', pAutre = this.poses.autre || 'joie';
    var poses = res.tete === null ? (this.poses.egal || ['amoureux', 'amoureux']) : (res.tete === 0 ? [pTete, pAutre] : [pAutre, pTete]);
    var lang = langueDuMoteur();
    var self = this;
    var noms = [this.mode === 'duo' || this.players[0].saisi ? this.players[0].name : this.etg('moiDefaut', 'Vous'), this.players[1].name];
    var cote = function(k) {
      return '<div class="qa-cote qa-cote--' + teintes[k] + '">' +
        '<span class="qa-masc" aria-hidden="true">' + mascotteSvg(persos[k], poses[k], k === 0 ? 76 : 82) + '</span>' +
        '<span class="qa-nb">' + pctTexte(lang, res.part[k]) + '</span>' +
        '<span class="qa-nom">' + esc(noms[k]) + '</span></div>';
    };
    var bloc = el('div', 'qa-balance-bloc');
    bloc.innerHTML = '<div class="qa-balance">' + cote(0) + '<span class="qa-coeur" aria-hidden="true">' + this.embleme + '</span>' + cote(1) + '</div>' +
      '<div class="qa-barre" role="img" aria-label="' + esc(noms[0] + ' ' + pctTexte(lang, res.part[0]) + ', ' + noms[1] + ' ' + pctTexte(lang, res.part[1])) + '">' +
      '<span class="qa-part qa-part--' + teintes[0] + '" style="width:0%"></span><span class="qa-part qa-part--' + teintes[1] + '" style="width:0%"></span></div>' +
      '<p class="qa-legende">' + esc(this.etg('balanceLegende', '')) + '</p>';
    setTimeout(function() {
      var parts = bloc.querySelectorAll('.qa-part');
      if (parts[0]) parts[0].style.width = res.part[0] + '%';
      if (parts[1]) parts[1].style.width = res.part[1] + '%';
    }, 120);
    return bloc;
  };

  // Une liste de questions, avec la reponse de chacun telle qu'il l'a vue.
  QuiAimeQuiz.prototype.listeReponses = function(details) {
    var self = this;
    var duo = this.mode === 'duo';
    var persos = persosDe(this.players);
    var ul = el('ul', 'ech-liste');
    details.forEach(function(d) {
      var classe = duo ? (d.accord ? 'pareil' : (d.chacunAutre ? 'proche' : 'loin')) : '';
      var li = el('li', 'ech-liste-item' + (classe ? ' ech-liste-item--' + classe : ''));
      var html = '<p class="ech-liste-q">' + esc(self.texteQuestion(d.q)) + '</p>';
      d.reps.forEach(function(rep, k) {
        var opt = null;
        self.reponses(k).forEach(function(o) { if (o.id === rep) opt = o; });
        if (!opt) return;
        var qui = duo ? self.players[k].name : self.etg('reponseSolo', 'Votre réponse');
        html += '<p class="ech-liste-r"><b class="ech-nom--' + persos[k] + '">' + esc(qui) + '</b> ' + esc(opt.texte) + '</p>';
      });
      li.innerHTML = html;
      ul.appendChild(li);
    });
    return ul;
  };

  QuiAimeQuiz.prototype.blocListe = function(titre, note, details) {
    if (!details.length) return null;
    var b = el('div', 'ech-ecarts');
    b.appendChild(el('h3', 'ech-bloc-titre', esc(titre)));
    if (note) b.appendChild(el('p', 'qa-note', esc(note)));
    b.appendChild(this.listeReponses(details));
    return b;
  };

  QuiAimeQuiz.prototype.renderResults = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var res = this.calcul();
    var v = this.verdict(res);
    var p = this.players;
    var wrap = el('div', 'quiz-engine quiz-result-card qa-resultat text-center');
    wrap.appendChild(el('p', 'ech-res-noms', esc(duo || p[0].saisi ? p[0].name + ' & ' + p[1].name : p[1].name)));
    wrap.appendChild(el('h2', 'text-2xl font-bold mb-2', esc(v.titre)));
    wrap.appendChild(this.balance(res));
    if (v.texte) wrap.appendChild(el('p', 'text-muted-foreground mb-6 qa-texte', escRiche(v.texte)));

    if (duo) {
      // Sur combien de questions les deux voient la meme personne.
      var taux = res.n ? res.accords / res.n : 0;
      var accord = el('div', 'qa-accord');
      accord.innerHTML = '<p class="qa-accord-titre">' + esc(this.etg('accordTitre', '')) + '</p>' +
        '<p class="qa-accord-nb">' + esc(this.etg('accordTexte', '').replace('{{n}}', res.accords).replace('{{total}}', res.n)) + '</p>' +
        '<p class="qa-accord-sens">' + esc(this.etg(taux >= 0.7 ? 'accordHaut' : (taux >= 0.4 ? 'accordMoyen' : 'accordBas'), '')) + '</p>';
      wrap.appendChild(accord);
      var moi = this.blocListe(this.etg('chacunMoiTitre', ''), this.etg('chacunMoiNote', ''),
        res.details.filter(function(d) { return d.chacunMoi; }));
      if (moi) wrap.appendChild(moi);
      var autre = this.blocListe(this.etg('chacunAutreTitre', ''), this.etg('chacunAutreNote', ''),
        res.details.filter(function(d) { return d.chacunAutre; }));
      if (autre) wrap.appendChild(autre);
    } else {
      var lui = this.blocListe(this.texte('soloAutreTitre', p[1].name, p[1].name), '',
        res.details.filter(function(d) { return d.cibles[0] === 1; }));
      if (lui) wrap.appendChild(lui);
      var vous = this.blocListe(this.etg('soloVousTitre', ''), '',
        res.details.filter(function(d) { return d.cibles[0] === 0; }));
      if (vous) wrap.appendChild(vous);
      // Seul(e), une seule vue : l'invitation a refaire le test a deux.
      var inv = el('div', 'qa-invitation');
      inv.appendChild(el('p', 'qa-invitation-texte', esc(this.texte('invitationDuo', p[1].name, p[1].name))));
      var bouton = el('button', 'btn btn-outline qa-invitation-btn', esc(this.etg('boutonDuo', 'Refaire le test à deux')));
      bouton.type = 'button';
      bouton.addEventListener('click', function() {
        self.mode = 'duo'; self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start');
      });
      inv.appendChild(bouton);
      wrap.appendChild(inv);
    }

    var tout = el('details', 'ech-tout');
    tout.appendChild(el('summary', 'ech-tout-titre', esc(this.etg(duo ? 'toutTitre' : 'toutTitreSolo', ''))));
    tout.appendChild(this.listeReponses(res.details));
    wrap.appendChild(tout);

    // Le partage dit le verdict avec les prenoms, jamais « vous ».
    var aPartager = '';
    if (duo || (p[0].saisi && p[1].saisi)) {
      aPartager = res.cle === 'egal' ? v.titre : this.texte('r_' + res.cle + '_t', p[res.tete].name, p[1 - res.tete].name);
    }
    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'fun', verdict: aPartager },
      restart: function() { self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start'); }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // PORTRAIT QUIZ - les quiz speciaux d'Halloween a profil (16 octobre 2026)
  // « Avec quel serial killer es-tu compatible ? », « A quel super-vilain
  // ressembles-tu ? », « Quel duo de super-vilains formez-vous ? ».
  // Chaque reponse pese sur un ou plusieurs portraits (gd.json,
  // q{N}{lettre}_axes : « bundy:2,zodiac:1 »), le resultat est le portrait
  // le plus charge. Seul(e) : un portrait. A deux : chacun repond a toute la
  // serie de son cote (le telephone change de main une fois, comme la
  // compatibilite sexuelle), puis les deux portraits cote a cote, ou, quand
  // le quiz porte une table « duos », le duo que forment les deux roles. A
  // distance : le tour par tour commun. Les portraits ont une image
  // (public/quiz/halloween/<quiz>/<id>.webp), dessinee, jamais une photo.
  // ═══════════════════════════════════════════════════════════
  function PortraitQuiz(config) {
    this.container = config.container;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.questions = config.questions || [];
    this.pool = config.pool || this.questions.slice();
    this.quizType = config.quizType || 'portrait';
    this.axes = config.axes || [];
    this.profils = config.profils || {};
    this.duos = config.duos || null;
    this.duoProfils = config.duoProfils || {};
    this.modes = config.modes || { solo: true, duo: true };
    this.icone = config.icone || '🎃';
    this.distance = !!config.distance;
    // Les quiz « pour nous » (11 novembre 2026) : à deux, un seul résultat
    // pour le couple (voir renderResultsCommun), et le mode à deux en tête.
    this.commun = !!config.commun;
    this.duoDabord = !!config.duoDabord;
    // Des réponses rangées d'un bout à l'autre (petit, moyen, grand, énorme)
    // se lisent dans leur ordre : pas de mélange à l'affichage.
    this.sansMelange = !!config.sansMelange;
    // Un frein par résultat (0 à 1) : les plus rares (la péniche, les deux
    // appartements sur le même palier) ne sortent que chez ceux qui les ont
    // cherchés. Il s'applique au classement comme aux pourcentages affichés.
    this.coefs = config.coefs || {};
    // Un résultat « de contraste » (Scrooge et l'esprit de Noël : l'un râle,
    // l'autre adore) : à deux, il sort dès qu'un seul des deux l'obtient de
    // son côté, quel que soit le total des deux séries.
    this.contraste = config.contraste || null;
    this.mode = this.modes.solo && this.modes.duo ? null : (this.modes.duo ? 'duo' : 'solo');
    this.phase = this.mode ? 'setup' : 'modes';
    this.serie = this.questions;
    this.players = [{ name: '', gender: null }, { name: '', gender: null }];
    this.joueurCourant = 0;
    this.currentQ = 0;
    this.answers = { p1: [], p2: [] };
    this.aDistance = false;
    this.maxParAxe = this.calculeMax();
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  PortraitQuiz.prototype.etg = saisonEtg;
  PortraitQuiz.prototype.texteQuestion = saisonTexteQuestion;
  PortraitQuiz.prototype.texteOption = saisonTexteOption;
  PortraitQuiz.prototype.couleur = saisonCouleur;

  // Le maximum que chaque portrait peut recevoir : pour une question, le
  // plus de points qu'une reponse lui donne. Sert aux pourcentages.
  PortraitQuiz.prototype.calculeMax = function() {
    var max = {};
    var axes = this.axes;
    axes.forEach(function(a) { max[a] = 0; });
    this.questions.forEach(function(q) {
      axes.forEach(function(a) {
        var m = 0;
        q.options.forEach(function(o) { var n = (o.axes && o.axes[a]) || 0; if (n > m) m = n; });
        max[a] += m;
      });
    });
    return max;
  };

  PortraitQuiz.prototype.optionDe = saisonOptionDe;

  // Le total par portrait d'une serie de reponses.
  PortraitQuiz.prototype.tally = function(reponses) {
    var self = this;
    var t = {};
    this.axes.forEach(function(a) { t[a] = 0; });
    this.questions.forEach(function(q, i) {
      var opt = self.optionDe(q, reponses[i]);
      if (!opt || !opt.axes) return;
      Object.keys(opt.axes).forEach(function(a) { if (t[a] !== undefined) t[a] += opt.axes[a]; });
    });
    return t;
  };

  // Le portrait d'une serie : le plus charge, dans l'ordre des axes en cas
  // d'egalite (ils sont ranges du plus commun au plus rare dans le chargeur).
  PortraitQuiz.prototype.portraitDe = function(reponses) {
    var t = this.tally(reponses);
    var self = this;
    var meilleur = this.axes[0], score = -1;
    var pcts = {};
    this.axes.forEach(function(a) {
      var pct = self.maxParAxe[a] ? t[a] / self.maxParAxe[a] * (self.coefs[a] || 1) : 0;
      if (pct > score) { score = pct; meilleur = a; }
      pcts[a] = Math.round(pct * 100);
    });
    return { id: meilleur, tally: t, pcts: pcts };
  };

  PortraitQuiz.prototype.cleDuo = function(a, b) {
    return [a, b].sort().join('+');
  };

  PortraitQuiz.prototype.render = saisonRender;
  PortraitQuiz.prototype.renderModes = saisonRenderModes;
  PortraitQuiz.prototype.boutonRetourModes = saisonBoutonRetourModes;

  PortraitQuiz.prototype.renderSetup = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var grille = duo ? cartesDeuxJoueurs('port-nom', { genre: true }) : null;
    var corps = [];
    if (grille) corps.push(grille);
    var ecran = ecranDepart({
      icone: this.icone,
      poses: ['surprise', 'surprise'],
      titre: duo ? this.etg('setupTitreDuo', this.etg('setupTitre', '')) : this.etg('setupTitreSolo', this.etg('setupTitre', '')),
      corps: corps,
      meta: pastilleMeta(this.questions.length, null, duo ? dureeEstimee(this.questions.length, SECONDES_A_DEUX) : null),
      bouton: this.etg('commencer', 'Commencer'),
      onStart: function() {
        var total = self.questions.length;
        self.answers = { p1: new Array(total).fill(null), p2: new Array(total).fill(null) };
        self.joueurCourant = 0;
        if (self.serie) self.questions = self.serie;
        nouvellePartie(self);
        self.currentQ = 0;
        if (duo) {
          var genres = grille.lireGenres();
          self.players = [0, 1].map(function(i) {
            return {
              name: grille.querySelector('#port-nom' + (i + 1)).value.trim() || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1)),
              gender: genres[i] || null
            };
          });
          self.phase = 'playing';
        } else {
          self.players = [{ name: '', gender: null }, { name: '', gender: null }];
          self.phase = 'playing';
        }
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    if (duo && this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta, needsGender: true }));
    var retour = this.boutonRetourModes();
    if (retour) ecran.ajoute(retour);
    this.container.appendChild(ecran.wrap);
  };


  PortraitQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    var duo = this.mode === 'duo';
    var A = this.answers;
    function choix(k) { var v = A[k][rang]; return v === null || v === undefined ? undefined : v; }
    // L'ordre des réponses est mélangé à l'affichage (sauf une échelle) : la
    // lettre ne dit rien du résultat.
    var options = this.sansMelange ? q.options : reponsesMelangees(this, q);
    ecranQuestion(this, {
      rang: rang, total: total,
      sur: this.etg('q' + q.id + '_sur', ''),
      texte: this.texteQuestion(q),
      options: options.map(function (opt) { return { id: opt.id, texte: self.texteOption(q, opt) }; }),
      duo: duo ? this.players : null,
      choisi: duo ? [choix('p1'), choix('p2')] : choix('p1'),
      surReponse: function (a, b) {
        A.p1[rang] = a;
        if (duo) A.p2[rang] = b;
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };

  PortraitQuiz.prototype.demarrerADistance = function(salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    this.players = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.aDistance = true;
    this.mode = 'duo';
    this.phase = 'playing';
    new TourParTour({
      moteur: this, salon: salon, moi: moi,
      noms: [this.players[0].name, this.players[1].name],
      couleurs: [this.couleur(0), this.couleur(1)],
      total: this.questions.length,
      question: function(idx) {
        var q = self.questions[idx];
        return {
          texte: self.texteQuestion(q),
          sur: self.etg('q' + q.id + '_sur', '') || undefined,
          options: q.options.map(function(o) { return { id: o.id, texte: self.texteOption(q, o) }; })
        };
      },
      verdict: function(a, b) {
        return a === b ? { texte: self.etg('verdictPareil', 'Même réponse !'), accord: true }
          : { texte: self.etg('verdictDifferent', 'Pas la même réponse.'), accord: false };
      },
      surFin: function(a, b) {
        self.answers = { p1: a, p2: b };
        self.phase = 'results';
        self.render();
      }
    });
  };

  // La carte d'un portrait : l'image, l'etiquette, le nom, le texte.
  PortraitQuiz.prototype.cartePortrait = function(profil, o) {
    var carte = el('div', 'port-carte' + (o.classe ? ' ' + o.classe : ''));
    if (profil.image) {
      var fig = el('div', 'port-image');
      fig.innerHTML = '<img src="' + esc(profil.image) + '" alt="" width="600" height="600" loading="lazy" decoding="async">';
      carte.appendChild(fig);
    }
    var corps = el('div', 'port-corps');
    // L'etiquette : « Tu es compatible avec », ou « Lea est compatible avec »
    // avec le prenom a la couleur du personnage (escRiche ne laisse passer
    // aucun attribut, le prenom est donc pose ici, pas dans le texte).
    if (o.etiquette || o.nom) {
      var etiquette = el('p', 'port-etiquette');
      etiquette.innerHTML = (o.nom ? '<b class="port-nom--' + esc(o.perso || 'rose') + '">' + esc(o.nom) + '</b>' + espMots() : '') + escRiche(o.etiquette || '');
      corps.appendChild(etiquette);
    }
    corps.appendChild(el('h2', 'port-titre' + (o.petit ? ' port-titre--petit' : ''), esc(profil.title || '')));
    if (profil.description) corps.appendChild(el('p', 'port-desc', escRiche(profil.description)));
    if (o.conseil && profil.advice) {
      var conseil = el('div', 'port-conseil');
      conseil.innerHTML = '<strong>' + esc(this.etg('conseilTitre', tg('result.ourAdvice', 'Notre conseil'))) + '</strong>' + escRiche(profil.advice);
      corps.appendChild(conseil);
    }
    carte.appendChild(corps);
    return carte;
  };

  // Les trois portraits les plus presents, en jauges.
  PortraitQuiz.prototype.jauges = function(pcts, titre) {
    var self = this;
    var tries = this.axes.slice().sort(function(a, b) { return pcts[b] - pcts[a]; }).slice(0, 3);
    var bloc = el('div', 'port-jauges');
    bloc.appendChild(el('h3', 'port-bloc-titre', esc(titre)));
    tries.forEach(function(a) {
      var ligne = el('div', 'port-jauge');
      ligne.innerHTML = '<div class="port-jauge-tete"><span class="port-jauge-nom">' + esc(self.etg('axe_' + a, (self.profils[a] || {}).title || a)) + '</span>' +
        '<span class="port-jauge-pct">' + saisonPct(self.lang, pcts[a]) + '</span></div>' +
        '<div class="port-jauge-piste" aria-hidden="true"><span class="port-jauge-plein" style="width:' + pcts[a] + '%"></span></div>';
      bloc.appendChild(ligne);
    });
    return bloc;
  };

  PortraitQuiz.prototype.memesReponses = function() {
    var n = 0;
    for (var i = 0; i < this.questions.length; i++) {
      if (this.answers.p1[i] !== null && this.answers.p1[i] !== undefined && this.answers.p1[i] === this.answers.p2[i]) n++;
    }
    return n;
  };

  // ── Le résultat « pour vous deux » (11 novembre 2026) ───────────────
  // Les quiz fun du type « quel chien est fait pour nous ? » (Thomas : « tous
  // ces types de tests doivent être "nous" »). A deux, les deux séries
  // s'additionnent et le couple reçoit UN résultat, avec son image ; dessous,
  // ce que chacun aurait eu de son côté, le nombre de réponses identiques,
  // les questions où les deux ne sont pas d'accord, puis toutes les réponses
  // repliées. Seul(e), la personne répond pour le couple : un résultat, et
  // l'invitation à refaire le quiz à deux.
  PortraitQuiz.prototype.portraitCommun = function() {
    var self = this;
    var tA = this.tally(this.answers.p1), tB = this.tally(this.answers.p2);
    var pcts = {}, meilleur = this.axes[0], score = -1;
    this.axes.forEach(function(a) {
      var max = self.maxParAxe[a] * 2;
      var v = max ? (tA[a] + tB[a]) / max * (self.coefs[a] || 1) : 0;
      pcts[a] = Math.round(v * 100);
      if (v > score) { score = v; meilleur = a; }
    });
    var r = { id: meilleur, pcts: pcts };
    if (this.contraste) {
      var seulA = this.portraitDe(this.answers.p1).id, seulB = this.portraitDe(this.answers.p2).id;
      if ((seulA === this.contraste) !== (seulB === this.contraste)) {
        r.id = this.contraste;
        r.contraste = seulA === this.contraste ? 0 : 1;
      }
    }
    return r;
  };

  // Les deux réponses de chaque question, et à quel point elles s'écartent :
  // 0 pour la même réponse, sinon 1 plus la différence de ce que les deux
  // réponses donnent à chaque résultat (les plus éloignées passent en tête).
  PortraitQuiz.prototype.reponsesDeux = function() {
    var self = this, liste = [];
    this.questions.forEach(function(q, i) {
      var a = self.optionDe(q, self.answers.p1[i]), b = self.optionDe(q, self.answers.p2[i]);
      if (!a || !b) return;
      var d = 0;
      if (a.id !== b.id) {
        d = 1;
        self.axes.forEach(function(x) { d += Math.abs(((a.axes || {})[x] || 0) - ((b.axes || {})[x] || 0)); });
      }
      liste.push({ q: q, a: a, b: b, d: d });
    });
    return liste;
  };

  PortraitQuiz.prototype.listeDeux = function(liste, persos) {
    var self = this;
    var ul = el('ul', 'ech-liste');
    liste.forEach(function(e) {
      var li = el('li', 'ech-liste-item ech-liste-item--' + (e.d === 0 ? 'pareil' : 'loin'));
      li.innerHTML = '<p class="ech-liste-q">' + esc(self.texteQuestion(e.q)) + '</p>' +
        '<p class="ech-liste-r"><b class="ech-nom--' + persos[0] + '">' + esc(self.players[0].name) + '</b> ' + esc(self.texteOption(e.q, e.a)) + '</p>' +
        '<p class="ech-liste-r"><b class="ech-nom--' + persos[1] + '">' + esc(self.players[1].name) + '</b> ' + esc(self.texteOption(e.q, e.b)) + '</p>';
      ul.appendChild(li);
    });
    return ul;
  };

  PortraitQuiz.prototype.renderResultsCommun = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var wrap = el('div', 'quiz-engine quiz-result-card port-resultat port-resultat--commun text-center');
    var r = duo ? this.portraitCommun() : this.portraitDe(this.answers.p1);
    var profil = this.profils[r.id] || {};
    enregistreProfilResultat(this, r.id);
    if (duo) wrap.appendChild(el('p', 'port-noms', esc(this.players[0].name + ' & ' + this.players[1].name)));
    wrap.appendChild(this.cartePortrait(profil, { etiquette: this.etg(duo ? 'resLibelleDuo' : 'resLibelleSolo', ''), conseil: true, classe: 'port-carte--seul' }));

    if (duo) {
      var persos = persosDe(this.players);
      var seuls = [this.portraitDe(this.answers.p1), this.portraitDe(this.answers.p2)];
      // Ce que chacun aurait eu de son côté, avec sa petite image.
      var chacun = el('div', 'port-chacun');
      chacun.appendChild(el('h3', 'port-bloc-titre', esc(this.etg('chacunTitre', 'Chacun de son côté'))));
      var rangee = el('div', 'port-chacun-rangee');
      seuls.forEach(function(x, k) {
        var p = self.profils[x.id] || {};
        var ligne = el('div', 'port-chacun-ligne port-chacun-ligne--' + persos[k]);
        var src = p.vignette || p.image;
        ligne.innerHTML = (src ? '<img class="port-chacun-img" src="' + esc(src) + '" alt="" width="120" height="120" loading="lazy" decoding="async">' : '') +
          '<p class="port-chacun-texte"><b class="port-nom--' + persos[k] + '">' + esc(self.players[k].name) + '</b>' +
          '<span class="port-chacun-nom">' + esc(self.etg('axe_' + x.id, p.title || x.id)) + '</span></p>';
        rangee.appendChild(ligne);
      });
      chacun.appendChild(rangee);
      // Le même des deux côtés, celui de l'un des deux, ou un compromis.
      var cleChacun = 'chacunCompromis', gagnant = -1;
      if (seuls[0].id === seuls[1].id) cleChacun = 'chacunMeme';
      else if (seuls[0].id === r.id) { cleChacun = 'chacunGagne'; gagnant = 0; }
      else if (seuls[1].id === r.id) { cleChacun = 'chacunGagne'; gagnant = 1; }
      // Le résultat de contraste : {{nom}} est celui des deux qui l'a obtenu seul.
      if (r.contraste !== undefined && this.etg('chacunContraste', '')) { cleChacun = 'chacunContraste'; gagnant = r.contraste; }
      var phraseChacun = this.etg(cleChacun, '');
      if (gagnant >= 0) phraseChacun = phraseChacun.replace(/\{\{nom\}\}/g, this.players[gagnant].name).replace(/\{\{autre\}\}/g, this.players[1 - gagnant].name);
      if (phraseChacun) chacun.appendChild(el('p', 'port-chacun-note', escRiche(phraseChacun)));
      wrap.appendChild(chacun);

      var deux = this.reponsesDeux();
      var n = deux.filter(function(d) { return d.d === 0; }).length;
      var taux = deux.length ? n / deux.length : 0;
      var phrase = this.etg(taux >= 0.7 ? 'accordHaut' : (taux >= 0.4 ? 'accordMoyen' : 'accordBas'), '');
      // Zéro et une seule réponse identique ont leur phrase (« Aucune réponse identique », « 1 réponse identique »).
      var modeleMemes = this.etg(n === 0 ? 'memesReponsesZero' : (n === 1 ? 'memesReponsesUne' : 'memesReponses'), '') || this.etg('memesReponses', '{{n}} réponses identiques sur {{total}}');
      wrap.appendChild(el('p', 'port-bilan', '<strong>' + esc(modeleMemes.replace('{{n}}', n).replace('{{total}}', deux.length)) + '</strong>' + (phrase ? ' ' + escRiche(phrase) : '')));

      var ecarts = deux.filter(function(d) { return d.d > 0; }).sort(function(x, y) { return y.d - x.d; });
      if (ecarts.length) {
        var be = el('div', 'ech-ecarts');
        be.appendChild(el('h3', 'port-bloc-titre', esc(this.etg('ecartsTitre', 'Là où vous n\'êtes pas d\'accord'))));
        be.appendChild(this.listeDeux(ecarts.slice(0, 3), persos));
        wrap.appendChild(be);
      }
      // Les jauges classent les résultats aux points : sous un résultat de
      // contraste, qui ne vient pas des points, elles diraient autre chose.
      if (r.contraste === undefined) wrap.appendChild(this.jauges(r.pcts, this.etg('jaugesTitre', '')));
      var tout = el('details', 'ech-tout');
      tout.appendChild(el('summary', 'ech-tout-titre', esc(this.etg('toutTitre', 'Toutes vos réponses'))));
      tout.appendChild(this.listeDeux(deux, persos));
      wrap.appendChild(tout);
    } else {
      wrap.appendChild(this.jauges(r.pcts, this.etg('jaugesTitre', '')));
      if (this.modes.duo) {
        // Seul(e), une seule voix : l'invitation à refaire le quiz à deux.
        var inv = el('div', 'qa-invitation');
        inv.appendChild(el('p', 'qa-invitation-texte', esc(this.etg('invitationDuo', ''))));
        var bouton = el('button', 'btn btn-outline qa-invitation-btn', esc(this.etg('boutonDuo', 'Refaire à deux')));
        bouton.type = 'button';
        bouton.addEventListener('click', function() {
          self.mode = 'duo'; self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start');
        });
        inv.appendChild(bouton);
        wrap.appendChild(inv);
      }
    }
    var note = this.etg('noteFin', '');
    if (note) wrap.appendChild(el('p', 'port-note', escRiche(note)));

    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: profil.title || '' },
      restart: function() {
        self.phase = (self.modes.solo && self.modes.duo) ? 'modes' : 'setup';
        if (self.phase === 'modes') self.mode = null;
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  PortraitQuiz.prototype.renderResults = function() {
    if (this.commun) return this.renderResultsCommun();
    var self = this;
    var duo = this.mode === 'duo';
    var wrap = el('div', 'quiz-engine quiz-result-card port-resultat text-center');
    var partage;

    if (!duo) {
      var r = this.portraitDe(this.answers.p1);
      var profil = this.profils[r.id] || {};
      enregistreProfilResultat(this, r.id);
      wrap.appendChild(this.cartePortrait(profil, { etiquette: this.etg('resLibelleSolo', ''), conseil: true, classe: 'port-carte--seul' }));
      wrap.appendChild(this.jauges(r.pcts, this.etg('jaugesTitre', 'Ce qui ressort de tes réponses')));
      partage = { noms: nomsPartage(this), type: 'profil', verdict: profil.title || '' };
    } else {
      var rA = this.portraitDe(this.answers.p1), rB = this.portraitDe(this.answers.p2);
      var persos = persosDe(this.players);
      var noms = el('p', 'port-noms', esc(this.players[0].name + ' & ' + this.players[1].name));
      wrap.appendChild(noms);
      if (this.duos) {
        // Le duo que forment les deux roles : la table du chargeur.
        var cle = this.cleDuo(rA.id, rB.id);
        var idDuo = this.duos[cle] || this.duos[rA.id + '+' + rB.id] || this.duos[rB.id + '+' + rA.id];
        var duoProfil = (idDuo && this.duoProfils[idDuo]) || {};
        enregistreProfilResultat(this, idDuo || cle);
        wrap.appendChild(this.cartePortrait(duoProfil, { etiquette: this.etg('resLibelleDuo', ''), conseil: true, classe: 'port-carte--seul' }));
        var roles = el('div', 'port-roles');
        [[0, rA], [1, rB]].forEach(function(x) {
          var k = x[0], r = x[1];
          var role = el('div', 'port-role port-role--' + persos[k]);
          role.innerHTML = '<p class="port-role-nom"><b class="port-nom--' + persos[k] + '">' + esc(self.players[k].name) + '</b>' + espMots() + esc(self.etg('roleLibelle', '')) + '</p>' +
            '<p class="port-role-titre">' + esc(self.etg('axe_' + r.id, (self.profils[r.id] || {}).title || r.id)) + '</p>' +
            '<p class="port-role-desc">' + escRiche((self.profils[r.id] || {}).description || '') + '</p>';
          roles.appendChild(role);
        });
        wrap.appendChild(roles);
        partage = { noms: nomsPartage(this), type: 'profil', verdict: duoProfil.title || '' };
      } else {
        var deux = el('div', 'port-deux');
        [[0, rA], [1, rB]].forEach(function(x) {
          var k = x[0], r = x[1];
          var profil = self.profils[r.id] || {};
          var carte = self.cartePortrait(profil, { nom: self.players[k].name, perso: persos[k], etiquette: self.etg('resLibelleDuo', ''), petit: true, classe: 'port-carte--' + persos[k] });
          deux.appendChild(carte);
        });
        wrap.appendChild(deux);
        var n = this.memesReponses();
        var phrase = rA.id === rB.id ? this.etg('memePortrait', '') : this.etg('portraitsDifferents', '');
        var bilan = el('p', 'port-bilan', esc(this.etg('memesReponses', '{{n}} réponses identiques sur {{total}}').replace('{{n}}', n).replace('{{total}}', this.questions.length)) + (phrase ? espMots() + escRiche(phrase) : ''));
        wrap.appendChild(bilan);
        enregistreProfilResultat(this, rA.id);
        partage = { noms: nomsPartage(this), type: 'profil', verdict: (self.profils[rA.id] || {}).title + ' & ' + (self.profils[rB.id] || {}).title };
      }
    }
    var note = this.etg('noteFin', '');
    if (note) wrap.appendChild(el('p', 'port-note', escRiche(note)));

    renderActionButtons(wrap, {
      share: partage,
      restart: function() {
        if (self.aDistance) { location.reload(); return; }
        self.phase = (self.modes.solo && self.modes.duo) ? 'modes' : 'setup';
        if (self.phase === 'modes') self.mode = null;
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ═══════════════════════════════════════════════════════════
  // SURVIE QUIZ - « Qui de nous deux meurt en premier dans un film
  // d'horreur ? » et « Qui de nous deux pourrait se faire posseder ? »
  // (16 octobre 2026). Chaque reponse vaut des points (gd.json,
  // q{N}{lettre}_pts) ; la somme devient une valeur sur une echelle : des
  // minutes de survie (de 5 a 150, un film fait au plus 2 h 30 ; a 150 on
  // tient jusqu'au generique) ou un pourcentage (le risque de possession).
  // Seul(e) : sa valeur, son verdict (paliers), ce qui a joue pour et contre.
  // A deux : chacun repond a toute la serie de son cote, le telephone change
  // de main une fois, puis les deux valeurs sur la meme ligne du temps et
  // qui meurt (ou se fait posseder) en premier. A distance : le tour par
  // tour commun.
  // ═══════════════════════════════════════════════════════════
  function SurvieQuiz(config) {
    this.container = config.container;
    this.prefix = config.prefix;
    this.lang = config.lang || 'fr';
    this.questions = config.questions || [];
    this.pool = config.pool || this.questions.slice();
    this.quizType = config.quizType || 'survie';
    this.echelle = config.mode === 'pourcent' ? 'pourcent' : 'minutes';
    this.min = config.min !== undefined ? config.min : (this.echelle === 'minutes' ? 5 : 0);
    this.max = config.max || (this.echelle === 'minutes' ? 150 : 100);
    this.paliers = config.paliers || (this.echelle === 'minutes' ? [25, 55, 90, 130] : [20, 40, 60, 80]);
    // Pour la possession, plus de points = plus de risque ; pour le film,
    // plus de points = plus de minutes. Le sens de « qui perd » suit.
    this.perdLe = this.echelle === 'minutes' ? 'min' : 'max';
    // `sens: 'haut'` : la valeur haute est la bonne (un taux de sagesse), celui
    // qui en a le moins « perd », à l'inverse du risque de possession.
    if (config.sens === 'haut') this.perdLe = 'min';
    this.modes = config.modes || { solo: true, duo: true };
    this.icone = config.icone || '🎃';
    this.distance = !!config.distance;
    // Les quiz fun « pour nous » (novembre 2026, « sages ou pas sages ? ») : à
    // deux, un seul résultat pour le couple, la moyenne des deux valeurs, avec
    // l'image de son palier (voir renderResultsCommun), et le mode à deux en
    // tête de l'écran des modes.
    this.commun = !!config.commun;
    this.duoDabord = !!config.duoDabord;
    this.imagesPaliers = config.imagesPaliers || {};
    this.mode = this.modes.solo && this.modes.duo ? null : (this.modes.duo ? 'duo' : 'solo');
    this.phase = this.mode ? 'setup' : 'modes';
    this.serie = this.questions;
    this.players = [{ name: '', gender: null }, { name: '', gender: null }];
    this.joueurCourant = 0;
    this.currentQ = 0;
    this.answers = { p1: [], p2: [] };
    this.aDistance = false;
    this.maxPoints = this.questions.reduce(function(s, q) {
      var m = 0; q.options.forEach(function(o) { if ((o.points || 0) > m) m = o.points || 0; }); return s + m;
    }, 0);
    if (reprendrePartieRejointe(this, config)) return;
    this.render();
  }

  SurvieQuiz.prototype.etg = saisonEtg;
  SurvieQuiz.prototype.texteQuestion = saisonTexteQuestion;
  SurvieQuiz.prototype.texteOption = saisonTexteOption;
  SurvieQuiz.prototype.couleur = saisonCouleur;
  SurvieQuiz.prototype.optionDe = saisonOptionDe;
  SurvieQuiz.prototype.render = saisonRender;
  SurvieQuiz.prototype.renderModes = saisonRenderModes;
  SurvieQuiz.prototype.boutonRetourModes = saisonBoutonRetourModes;

  SurvieQuiz.prototype.renderSetup = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var grille = duo ? cartesDeuxJoueurs('surv-nom', { genre: true }) : null;
    var corps = [];
    if (grille) corps.push(grille);
    var ecran = ecranDepart({
      icone: this.icone,
      poses: ['surprise', 'surprise'],
      titre: duo ? this.etg('setupTitreDuo', this.etg('setupTitre', '')) : this.etg('setupTitreSolo', this.etg('setupTitre', '')),
      corps: corps,
      meta: pastilleMeta(this.questions.length, this.etg('questionsMot', null), duo ? dureeEstimee(this.questions.length, SECONDES_A_DEUX) : null),
      bouton: this.etg('commencer', 'Commencer'),
      onStart: function() {
        var total = self.questions.length;
        self.answers = { p1: new Array(total).fill(null), p2: new Array(total).fill(null) };
        self.joueurCourant = 0;
        if (self.serie) self.questions = self.serie;
        nouvellePartie(self);
        self.currentQ = 0;
        if (duo) {
          var genres = grille.lireGenres();
          self.players = [0, 1].map(function(i) {
            return {
              name: grille.querySelector('#surv-nom' + (i + 1)).value.trim() || tg('playerSetup.player' + (i + 1), 'Joueur ' + (i + 1)),
              gender: genres[i] || null
            };
          });
          self.phase = 'playing';
        } else {
          self.players = [{ name: '', gender: null }, { name: '', gender: null }];
          self.phase = 'playing';
        }
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    if (duo && this.distance) ecran.ajoute(zoneDistancePour(this, { formulaire: grille, bouton: ecran.bouton, meta: ecran.meta, needsGender: true }));
    var retour = this.boutonRetourModes();
    if (retour) ecran.ajoute(retour);
    this.container.appendChild(ecran.wrap);
  };

  SurvieQuiz.prototype.renderQuestion = function() {
    var self = this;
    var rang = this.currentQ;
    var q = this.questions[rang];
    var total = this.questions.length;
    var duo = this.mode === 'duo';
    var A = this.answers;
    function choix(k) { var v = A[k][rang]; return v === null || v === undefined ? undefined : v; }
    // L'ordre des réponses est mélangé à l'affichage (sauf une échelle) : la
    // lettre ne dit rien du résultat.
    var options = reponsesMelangees(this, q);
    ecranQuestion(this, {
      rang: rang, total: total,
      sur: this.etg('q' + q.id + '_sur', ''),
      texte: this.texteQuestion(q),
      options: options.map(function (opt) { return { id: opt.id, texte: self.texteOption(q, opt) }; }),
      duo: duo ? this.players : null,
      choisi: duo ? [choix('p1'), choix('p2')] : choix('p1'),
      surReponse: function (a, b) {
        A.p1[rang] = a;
        if (duo) A.p2[rang] = b;
        questionSuivante(self, rang, total,
          function () { self.currentQ = rang + 1; self.render(); },
          function () { self.phase = 'results'; self.render(); });
      },
      surPrecedent: rang > 0 ? function () { self.currentQ = rang - 1; self.render(); } : null
    });
  };

  SurvieQuiz.prototype.demarrerADistance = function(salon, moi, moiInfo, partenaireInfo) {
    var self = this;
    this.players = joueursDuSalon(moi, moiInfo, partenaireInfo);
    this.aDistance = true;
    this.mode = 'duo';
    this.phase = 'playing';
    new TourParTour({
      moteur: this, salon: salon, moi: moi,
      noms: [this.players[0].name, this.players[1].name],
      couleurs: [this.couleur(0), this.couleur(1)],
      total: this.questions.length,
      question: function(idx) {
        var q = self.questions[idx];
        return {
          texte: self.texteQuestion(q),
          sur: self.etg('q' + q.id + '_sur', '') || undefined,
          options: q.options.map(function(o) { return { id: o.id, texte: self.texteOption(q, o) }; })
        };
      },
      verdict: function(a, b, idx) {
        var q = self.questions[idx];
        var pa = (self.optionDe(q, a) || {}).points || 0, pb = (self.optionDe(q, b) || {}).points || 0;
        if (a === b) return { texte: self.etg('verdictPareil', 'Même réponse !'), accord: true };
        if (pa === pb) return { texte: self.etg('verdictEquivalent', 'Deux réponses différentes, le même sort.'), accord: false };
        // celui qui s'en sort le moins bien : le moins de points quand les
        // points sont des minutes de survie, le plus quand ils sont un risque
        var perdant = self.perdLe === 'min' ? (pa < pb ? 0 : 1) : (pa > pb ? 0 : 1);
        return { texte: self.etg('verdictDifferent', '{{nom}} s\'en sort moins bien sur ce coup.').replace('{{nom}}', self.players[perdant].name), accord: false };
      },
      surFin: function(a, b) {
        self.answers = { p1: a, p2: b };
        self.phase = 'results';
        self.render();
      }
    });
  };

  // Les points d'une serie, et la valeur sur l'echelle.
  SurvieQuiz.prototype.points = function(reponses) {
    var self = this;
    var s = 0;
    this.questions.forEach(function(q, i) { var o = self.optionDe(q, reponses[i]); if (o) s += o.points || 0; });
    return s;
  };
  SurvieQuiz.prototype.valeur = function(reponses) {
    var ratio = this.maxPoints ? this.points(reponses) / this.maxPoints : 0;
    if (this.echelle === 'pourcent') return Math.round(ratio * 100);
    return Math.round(this.min + ratio * (this.max - this.min));
  };
  SurvieQuiz.prototype.rang = function(v) {
    var r = 1;
    for (var i = 0; i < this.paliers.length; i++) if (v >= this.paliers[i]) r = i + 2;
    return r;
  };
  // « 46 min », « 1 h 32 », et a la valeur maximale « jusqu'au generique ».
  SurvieQuiz.prototype.formate = function(v) {
    if (this.echelle === 'pourcent') return saisonPct(this.lang, v);
    if (v >= this.max) return this.etg('generique', 'jusqu\'au générique');
    var h = Math.floor(v / 60), m = v % 60;
    if (h === 0) return this.etg('minutes', '{{n}} min').replace('{{n}}', m);
    // « 1 h 05 » partout, « 1時間5分 » en japonais, qui n'écrit pas le zéro.
    return this.etg('heures', '{{h}} h {{m}}').replace('{{h}}', h).replace('{{m}}', m < 10 && espMots() ? '0' + m : m);
  };
  // La ligne du temps du film (ou la jauge du risque), avec un repere par
  // joueur : la mascotte quand on sait qui joue, un point sinon.
  SurvieQuiz.prototype.ligne = function(reperes) {
    var self = this;
    // Sur une échelle où la valeur haute est la bonne (`sens: 'haut'`), la ligne
    // se colore dans l'autre sens : surv-ligne--haut.
    var bloc = el('div', 'surv-ligne' + (this.echelle === 'pourcent' ? ' surv-ligne--pourcent' + (this.perdLe === 'min' ? ' surv-ligne--haut' : '') : ''));
    var piste = el('div', 'surv-piste');
    piste.setAttribute('aria-hidden', 'true');
    var pas = this.echelle === 'pourcent' ? [0, 25, 50, 75, 100] : [0, 30, 60, 90, 120, 150];
    pas.forEach(function(p) {
      var g = el('span', 'surv-graduation');
      g.style.left = (p / self.max * 100) + '%';
      g.innerHTML = '<i></i><b>' + (self.echelle === 'pourcent' ? saisonPct(self.lang, p) : (p === 0 ? '0' : (p % 60 === 0 ? (p / 60) + (espMots() ? ' h' : '時間') : p))) + '</b>';
      piste.appendChild(g);
    });
    reperes.forEach(function(r, k) {
      var pt = el('span', 'surv-repere surv-repere--' + (r.perso || 'rose') + (reperes.length > 1 && k === 1 ? ' surv-repere--bas' : ''));
      pt.setAttribute('aria-hidden', 'true');
      pt.style.left = Math.min(100, Math.max(0, r.valeur / self.max * 100)) + '%';
      pt.innerHTML = (mascottesDispo() ? mascotteSvg(r.perso || 'rose', r.pose || 'surprise', 44) : '<i></i>') + (r.nom ? '<em>' + esc(r.nom) + '</em>' : '');
      piste.appendChild(pt);
    });
    bloc.appendChild(piste);
    return bloc;
  };

  // Les reponses qui ont le plus joue, dans un sens et dans l'autre.
  SurvieQuiz.prototype.pesees = function(reponses) {
    var self = this;
    var liste = [];
    this.questions.forEach(function(q, i) {
      var o = self.optionDe(q, reponses[i]);
      if (!o) return;
      var max = 0; q.options.forEach(function(x) { if ((x.points || 0) > max) max = x.points || 0; });
      liste.push({ q: q, o: o, pts: o.points || 0, max: max });
    });
    var bonnes = liste.filter(function(x) { return x.pts === x.max && x.max > 0; }).slice(0, 3);
    var mauvaises = liste.filter(function(x) { return x.pts === 0 && x.max > 0; }).slice(0, 3);
    return { bonnes: bonnes, mauvaises: mauvaises };
  };
  SurvieQuiz.prototype.listeFaits = function(items) {
    var self = this;
    var ul = el('ul', 'surv-faits');
    items.forEach(function(x) {
      var li = el('li', '');
      li.innerHTML = '<span class="surv-fait-q">' + esc(self.texteQuestion(x.q)) + '</span><span class="surv-fait-r">' + esc(self.texteOption(x.q, x.o)) + '</span>';
      ul.appendChild(li);
    });
    return ul;
  };
  SurvieQuiz.prototype.blocFaits = function(reponses) {
    var p = this.pesees(reponses);
    var bloc = el('div', 'surv-pistes');
    var titrePour = this.etg(this.echelle === 'minutes' ? 'sauveTitre' : 'protegeTitre', '');
    var titreContre = this.etg(this.echelle === 'minutes' ? 'perduTitre' : 'exposeTitre', '');
    if (p.bonnes.length && titrePour) {
      var a = el('div', 'surv-piste-bloc surv-piste-bloc--pour');
      a.appendChild(el('h3', 'port-bloc-titre', esc(titrePour)));
      a.appendChild(this.listeFaits(p.bonnes));
      bloc.appendChild(a);
    }
    if (p.mauvaises.length && titreContre) {
      var b = el('div', 'surv-piste-bloc surv-piste-bloc--contre');
      b.appendChild(el('h3', 'port-bloc-titre', esc(titreContre)));
      b.appendChild(this.listeFaits(p.mauvaises));
      bloc.appendChild(b);
    }
    return bloc;
  };

  // ── Le résultat « pour vous deux » (novembre 2026) ──────────────────
  // « Sages ou pas sages ? » : à deux, la place du couple sur l'échelle est la
  // moyenne des deux valeurs, avec l'image de son palier, son verdict et son
  // conseil ; dessous, qui des deux a la valeur la plus haute, les deux
  // personnages sur la même ligne, les questions où l'un a fait bien mieux
  // que l'autre, ce qui a joué pour et contre avec le prénom de chacun, puis
  // toutes les réponses repliées. Seul(e), la personne répond pour le couple :
  // un résultat, ce qui a joué, et l'invitation à refaire le quiz à deux.
  SurvieQuiz.prototype.cartePalier = function(v, duo) {
    var r = this.rang(v);
    var img = this.imagesPaliers[r] || null;
    var carte = el('div', 'port-carte port-carte--seul surv-carte-palier');
    if (img && img.image) {
      var fig = el('div', 'port-image');
      fig.innerHTML = '<img src="' + esc(img.image) + '" alt="" width="600" height="600" loading="lazy" decoding="async">';
      carte.appendChild(fig);
    }
    var corps = el('div', 'port-corps');
    var libelle = this.etg(duo ? 'resLibelleDuo' : 'resLibelleSolo', '');
    if (libelle) corps.appendChild(el('p', 'port-etiquette', escRiche(libelle)));
    corps.appendChild(el('p', 'surv-valeur surv-valeur--palier', esc(this.formate(v))));
    corps.appendChild(el('h2', 'port-titre', esc(this.etg('r' + r + '_t', ''))));
    var desc = this.etg('r' + r + '_d', '');
    if (desc) corps.appendChild(el('p', 'port-desc', escRiche(desc)));
    var conseil = this.etg('r' + r + '_a', '');
    if (conseil) {
      var c = el('div', 'port-conseil');
      c.innerHTML = '<strong>' + esc(this.etg('conseilTitre', tg('result.ourAdvice', 'Notre conseil'))) + '</strong>' + escRiche(conseil);
      corps.appendChild(c);
    }
    carte.appendChild(corps);
    return carte;
  };

  // Ce qui a joué pour et contre, à deux : les réponses au maximum et à zéro
  // de chacun, la même réponse des deux côtés écrite une fois, sous les deux
  // prénoms. Trois lignes au plus par bloc, en alternant les joueurs.
  SurvieQuiz.prototype.blocFaitsDeux = function(persos) {
    var self = this;
    var p = [this.pesees(this.answers.p1), this.pesees(this.answers.p2)];
    var fusion = function(cle) {
      var liste = [], vus = {};
      for (var rang = 0; rang < 3; rang++) {
        [0, 1].forEach(function(k) {
          var x = p[k][cle][rang];
          if (!x) return;
          var id = x.q.id + '|' + x.o.id;
          if (vus[id]) { if (vus[id].joueurs.indexOf(k) < 0) vus[id].joueurs.push(k); return; }
          vus[id] = { q: x.q, o: x.o, joueurs: [k] };
          liste.push(vus[id]);
        });
      }
      return liste.slice(0, 3);
    };
    var ul = function(items) {
      var liste = el('ul', 'surv-faits');
      items.forEach(function(x) {
        var noms = x.joueurs.slice().sort().map(function(k) {
          return '<b class="ech-nom--' + persos[k] + '">' + esc(self.players[k].name) + '</b>';
        }).join(' &amp; ');
        var li = el('li', '');
        li.innerHTML = '<span class="surv-fait-q">' + esc(self.texteQuestion(x.q)) + '</span>' +
          '<span class="surv-fait-r">' + noms + ' ' + esc(self.texteOption(x.q, x.o)) + '</span>';
        liste.appendChild(li);
      });
      return liste;
    };
    var bloc = el('div', 'surv-pistes');
    var pour = fusion('bonnes'), contre = fusion('mauvaises');
    var titrePour = this.etg(this.echelle === 'minutes' ? 'sauveTitre' : 'protegeTitre', '');
    var titreContre = this.etg(this.echelle === 'minutes' ? 'perduTitre' : 'exposeTitre', '');
    if (pour.length && titrePour) {
      var a = el('div', 'surv-piste-bloc surv-piste-bloc--pour');
      a.appendChild(el('h3', 'port-bloc-titre', esc(titrePour)));
      a.appendChild(ul(pour));
      bloc.appendChild(a);
    }
    if (contre.length && titreContre) {
      var b = el('div', 'surv-piste-bloc surv-piste-bloc--contre');
      b.appendChild(el('h3', 'port-bloc-titre', esc(titreContre)));
      b.appendChild(ul(contre));
      bloc.appendChild(b);
    }
    return bloc;
  };

  SurvieQuiz.prototype.renderResultsCommun = function() {
    var self = this;
    var duo = this.mode === 'duo';
    var wrap = el('div', 'quiz-engine quiz-result-card surv-resultat surv-resultat--commun text-center');
    var vA = this.valeur(this.answers.p1);
    var vB = duo ? this.valeur(this.answers.p2) : vA;
    var v = duo ? Math.round((vA + vB) / 2) : vA;
    var r = this.rang(v);
    var titre = this.etg('r' + r + '_t', '');
    enregistreProfilResultat(this, 'r' + r);
    if (duo) wrap.appendChild(el('p', 'port-noms', esc(this.players[0].name + ' & ' + this.players[1].name)));
    wrap.appendChild(this.cartePalier(v, duo));

    if (duo) {
      var persos = persosDe(this.players);
      var egal = vA === vB;
      var pire = this.perdLe === 'min' ? (vA <= vB ? 0 : 1) : (vA >= vB ? 0 : 1);
      // Qui des deux : la phrase, les deux personnages sur la même ligne, et
      // la valeur de chacun avec son palier en deux mots.
      var qui = el('div', 'surv-qui');
      var quiTitre = this.etg('quiTitre', '');
      if (quiTitre) qui.appendChild(el('h3', 'port-bloc-titre', esc(quiTitre)));
      var phrase = (egal ? this.etg('duoEgal', '') : this.etg('duoPerd', ''))
        .replace(/\{\{nom\}\}/g, this.players[pire].name).replace(/\{\{autre\}\}/g, this.players[1 - pire].name)
        .replace(/\{\{valeur\}\}/g, this.formate(vA))
        .replace(/\{\{vp\}\}/g, this.formate(pire === 0 ? vA : vB)).replace(/\{\{va\}\}/g, this.formate(pire === 0 ? vB : vA));
      if (phrase) qui.appendChild(el('p', 'surv-qui-phrase', escRiche(phrase)));
      qui.appendChild(this.ligne([
        { valeur: vA, perso: persos[0], nom: this.players[0].name, pose: (pire === 0 && !egal) ? 'surprise' : 'joie' },
        { valeur: vB, perso: persos[1], nom: this.players[1].name, pose: (pire === 1 && !egal) ? 'surprise' : 'joie' }
      ]));
      var deux = el('div', 'surv-deux');
      [[0, vA], [1, vB]].forEach(function(x) {
        var k = x[0], val = x[1], rk = self.rang(val);
        var carte = el('div', 'surv-carte surv-carte--' + persos[k]);
        carte.innerHTML = '<p class="surv-carte-nom"><b class="port-nom--' + persos[k] + '">' + esc(self.players[k].name) + '</b></p>' +
          '<p class="surv-carte-valeur">' + esc(self.formate(val)) + '</p>' +
          '<p class="surv-carte-titre">' + esc(self.etg('r' + rk + '_court', self.etg('r' + rk + '_t', ''))) + '</p>';
        deux.appendChild(carte);
      });
      qui.appendChild(deux);
      wrap.appendChild(qui);

      // Les deux réponses de chaque question, et l'écart de points entre elles.
      var paires = [];
      this.questions.forEach(function(q, i) {
        var a = self.optionDe(q, self.answers.p1[i]), b = self.optionDe(q, self.answers.p2[i]);
        if (!a || !b) return;
        paires.push({ q: q, a: a, b: b, d: Math.abs((a.points || 0) - (b.points || 0)) });
      });
      var ligneDeux = function(e) {
        var li = el('li', 'ech-liste-item ech-liste-item--' + (e.a.id === e.b.id ? 'pareil' : 'loin'));
        li.innerHTML = '<p class="ech-liste-q">' + esc(self.texteQuestion(e.q)) + '</p>' +
          '<p class="ech-liste-r"><b class="ech-nom--' + persos[0] + '">' + esc(self.players[0].name) + '</b> ' + esc(self.texteOption(e.q, e.a)) + '</p>' +
          '<p class="ech-liste-r"><b class="ech-nom--' + persos[1] + '">' + esc(self.players[1].name) + '</b> ' + esc(self.texteOption(e.q, e.b)) + '</p>';
        return li;
      };
      var ecarts = paires.filter(function(e) { return e.d >= 2; }).sort(function(x, y) { return y.d - x.d; });
      if (ecarts.length) {
        var be = el('div', 'surv-ecarts');
        be.appendChild(el('h3', 'port-bloc-titre', esc(this.etg('ecartsTitre', 'Là où vous n\'avez pas réagi pareil'))));
        var ulE = el('ul', 'ech-liste');
        ecarts.slice(0, 3).forEach(function(e) { ulE.appendChild(ligneDeux(e)); });
        be.appendChild(ulE);
        wrap.appendChild(be);
      }
      wrap.appendChild(this.blocFaitsDeux(persos));
      var tout = el('details', 'ech-tout');
      tout.appendChild(el('summary', 'ech-tout-titre', esc(this.etg('toutTitre', 'Toutes vos réponses'))));
      var ulT = el('ul', 'ech-liste');
      paires.forEach(function(e) { ulT.appendChild(ligneDeux(e)); });
      tout.appendChild(ulT);
      wrap.appendChild(tout);
    } else {
      wrap.appendChild(this.blocFaits(this.answers.p1));
      if (this.modes.duo) {
        // Seul(e), une seule voix : l'invitation à refaire le quiz à deux.
        var inv = el('div', 'qa-invitation');
        inv.appendChild(el('p', 'qa-invitation-texte', esc(this.etg('invitationDuo', ''))));
        var bouton = el('button', 'btn btn-outline qa-invitation-btn', esc(this.etg('boutonDuo', 'Refaire à deux')));
        bouton.type = 'button';
        bouton.addEventListener('click', function() {
          self.mode = 'duo'; self.phase = 'setup'; self.render(); smoothScroll(self.container, 'start');
        });
        inv.appendChild(bouton);
        wrap.appendChild(inv);
      }
    }
    var note = this.etg('noteFin', '');
    if (note) wrap.appendChild(el('p', 'port-note', escRiche(note)));
    renderActionButtons(wrap, {
      share: { noms: nomsPartage(this), type: 'profil', verdict: this.formate(v) + deuxPoints() + titre },
      restart: function() {
        self.phase = (self.modes.solo && self.modes.duo) ? 'modes' : 'setup';
        if (self.phase === 'modes') self.mode = null;
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  SurvieQuiz.prototype.renderResults = function() {
    if (this.commun) return this.renderResultsCommun();
    var self = this;
    var duo = this.mode === 'duo';
    var wrap = el('div', 'quiz-engine quiz-result-card surv-resultat text-center');
    var partage;
    if (!duo) {
      var v = this.valeur(this.answers.p1);
      var r = this.rang(v);
      var titre = this.etg('r' + r + '_t', '');
      wrap.appendChild(el('p', 'surv-libelle', esc(this.etg('resLibelleSolo', ''))));
      var grand = el('div', 'surv-grand');
      grand.innerHTML = '<span class="surv-valeur">' + esc(this.formate(v)) + '</span>';
      wrap.appendChild(grand);
      wrap.appendChild(this.ligne([{ valeur: v, perso: 'rose', pose: this.echelle === 'minutes' && v >= this.max ? 'joie' : 'surprise' }]));
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-2 mt-4', esc(titre)));
      wrap.appendChild(el('p', 'text-muted-foreground mb-4', escRiche(this.etg('r' + r + '_d', ''))));
      var conseil = this.etg('r' + r + '_a', '');
      if (conseil) {
        var c = el('div', 'port-conseil');
        c.innerHTML = '<strong>' + esc(this.etg('conseilTitre', tg('result.ourAdvice', 'Notre conseil'))) + '</strong>' + escRiche(conseil);
        wrap.appendChild(c);
      }
      wrap.appendChild(this.blocFaits(this.answers.p1));
      partage = this.echelle === 'pourcent'
        ? { noms: nomsPartage(this), type: 'solo', pct: v, verdict: titre }
        : { noms: nomsPartage(this), type: 'profil', verdict: this.formate(v) + deuxPoints() + titre };
    } else {
      var vA = this.valeur(this.answers.p1), vB = this.valeur(this.answers.p2);
      var persos = persosDe(this.players);
      var pire = this.perdLe === 'min' ? (vA <= vB ? 0 : 1) : (vA >= vB ? 0 : 1);
      var egal = vA === vB;
      wrap.appendChild(el('p', 'port-noms', esc(this.players[0].name + ' & ' + this.players[1].name)));
      // A egalite au bout du film, personne ne meurt : « au bout de jusqu'au
      // generique » ne veut rien dire, d'ou la phrase duoSurvie.
      var tousSauves = egal && this.echelle === 'minutes' && vA >= this.max;
      var phrase = tousSauves ? (this.etg('duoSurvie', '') || this.etg('duoEgal', ''))
        : (egal ? this.etg('duoEgal', '') : this.etg('duoPerd', ''));
      phrase = phrase.replace('{{nom}}', this.players[pire].name).replace('{{autre}}', this.players[1 - pire].name)
        .replace('{{valeur}}', this.formate(vA)).replace('{{v1}}', this.formate(vA)).replace('{{v2}}', this.formate(vB))
        .replace('{{vp}}', this.formate(pire === 0 ? vA : vB)).replace('{{va}}', this.formate(pire === 0 ? vB : vA));
      wrap.appendChild(el('h2', 'text-2xl font-bold mb-3', escRiche(phrase)));
      var posePour = function(v, perdant) {
        if (self.echelle === 'minutes') return v >= self.max ? 'joie' : (perdant ? 'triste' : 'surprise');
        return perdant ? 'surprise' : 'joie';
      };
      wrap.appendChild(this.ligne([
        { valeur: vA, perso: persos[0], nom: this.players[0].name, pose: posePour(vA, pire === 0 && !egal) },
        { valeur: vB, perso: persos[1], nom: this.players[1].name, pose: posePour(vB, pire === 1 && !egal) }
      ]));
      var deux = el('div', 'surv-deux');
      [[0, vA], [1, vB]].forEach(function(x) {
        var k = x[0], v = x[1], r = self.rang(v);
        var carte = el('div', 'surv-carte surv-carte--' + persos[k]);
        carte.innerHTML = '<p class="surv-carte-nom"><b class="port-nom--' + persos[k] + '">' + esc(self.players[k].name) + '</b></p>' +
          '<p class="surv-carte-valeur">' + esc(self.formate(v)) + '</p>' +
          '<p class="surv-carte-titre">' + esc(self.etg('r' + r + '_t', '')) + '</p>' +
          '<p class="surv-carte-desc">' + escRiche(self.etg('r' + r + '_d', '')) + '</p>';
        deux.appendChild(carte);
      });
      wrap.appendChild(deux);
      // Les questions ou l'un a fait bien mieux que l'autre.
      var ecarts = [];
      this.questions.forEach(function(q, i) {
        var a = self.optionDe(q, self.answers.p1[i]), b = self.optionDe(q, self.answers.p2[i]);
        if (!a || !b) return;
        var d = Math.abs((a.points || 0) - (b.points || 0));
        if (d >= 2) ecarts.push({ q: q, a: a, b: b, d: d });
      });
      ecarts.sort(function(x, y) { return y.d - x.d; });
      if (ecarts.length) {
        var be = el('div', 'surv-ecarts');
        be.appendChild(el('h3', 'port-bloc-titre', esc(this.etg('ecartsTitre', 'Là où vous n\'avez pas réagi pareil'))));
        var ul = el('ul', 'ech-liste');
        ecarts.slice(0, 4).forEach(function(e) {
          var li = el('li', 'ech-liste-item ech-liste-item--loin');
          li.innerHTML = '<p class="ech-liste-q">' + esc(self.texteQuestion(e.q)) + '</p>' +
            '<p class="ech-liste-r"><b class="ech-nom--' + persos[0] + '">' + esc(self.players[0].name) + '</b> ' + esc(self.texteOption(e.q, e.a)) + '</p>' +
            '<p class="ech-liste-r"><b class="ech-nom--' + persos[1] + '">' + esc(self.players[1].name) + '</b> ' + esc(self.texteOption(e.q, e.b)) + '</p>';
          ul.appendChild(li);
        });
        be.appendChild(ul);
        wrap.appendChild(be);
      }
      partage = { noms: nomsPartage(this), type: 'profil', verdict: this.players[0].name + (espMots() || deuxPoints()) + this.formate(vA) + virguleListe() + this.players[1].name + (espMots() || deuxPoints()) + this.formate(vB) };
    }
    var note = this.etg('noteFin', '');
    if (note) wrap.appendChild(el('p', 'port-note', escRiche(note)));
    renderActionButtons(wrap, {
      share: partage,
      restart: function() {
        if (self.aDistance) { location.reload(); return; }
        self.phase = (self.modes.solo && self.modes.duo) ? 'modes' : 'setup';
        if (self.phase === 'modes') self.mode = null;
        self.render();
        smoothScroll(self.container, 'start');
      }
    });
    this.container.appendChild(wrap);
    smoothScroll(wrap, 'center');
  };

  // ─── Public API ───────────────────────────────────────────
  return {
    loadTranslations: loadTranslations,
    loadAllTranslations: loadAllTranslations,
    tgd: tgd,
    tg: tg,
    SoloTest: SoloTest,
    DuoMatchQuiz: DuoMatchQuiz,
    CoquinQuiz: CoquinQuiz,
    KnowledgeQuiz: KnowledgeQuiz,
    FunnyQuiz: FunnyQuiz,
    MostQuiz: MostQuiz,
    HealthyQuiz: HealthyQuiz,
    ParentaliteQuiz: ParentaliteQuiz,
    TruefalseQuiz: TruefalseQuiz,
    ProfileQuiz: ProfileQuiz,
    DiagnosticQuiz: DiagnosticQuiz,
    BalanceQuiz: BalanceQuiz,
    DureeQuiz: DureeQuiz,
    AxesQuiz: AxesQuiz,
    PiliersQuiz: PiliersQuiz,
    ChargeMentaleQuiz: ChargeMentaleQuiz,
    ZamoursQuiz: ZamoursQuiz,
    TentationQuiz: TentationQuiz,
    PartyGame: PartyGame,
    WheelGame: WheelGame,
    BoardGame: BoardGame,
    DuoVoteGame: DuoVoteGame,
    DilemmeGame: DilemmeGame,
    PourContreGame: PourContreGame,
    JamaisGame: JamaisGame,
    QuiPourraitGame: QuiPourraitGame,
    RapiditeGame: RapiditeGame,
    NouvelAnGame: NouvelAnGame,
    OuiNonGame: OuiNonGame,
    PhrasesGame: PhrasesGame,
    PreferesGame: PreferesGame,
    DefiGame: DefiGame,
    ValentinQuiz: ValentinQuiz,
    DixMaisGame: DixMaisGame,
    EchelleQuiz: EchelleQuiz,
    QuiAimeQuiz: QuiAimeQuiz,
    PortraitQuiz: PortraitQuiz,
    SurvieQuiz: SurvieQuiz,
    el: el,
    esc: esc,
    shuffleArray: shuffleArray,
    tirageStratifieSain: tirageStratifieSain,
    tirageStratifieTester: tirageStratifieTester,
    // Expose pour les tests solo qui piochent dans un pool plus grand que ce
    // qu'ils posent : sans stratification, deux personnes ne repondent pas aux
    // memes dimensions et ne mesurent donc pas la meme chose.
    tirageStratifie: tirageStratifie,
    // Exposé pour les moteurs écrits directement dans un gabarit de page,
    // qui doivent partager le même bouton et le même message que les autres.
    renderShareButton: renderShareButton,
    // Exposé pour le chargeur, qui pose l'écran de choix avant de savoir quel
    // moteur il va instancier.
    ecranModes: ecranModes,
    // Le mode a distance : le module reseau se charge a la demande, la carte
    // « moi » est partagee avec lui.
    chargerSalon: chargerSalon,
    carteMoi: carteMoi,
    // Exposé pour les moteurs écrits dans un gabarit de page, qui doivent
    // dire à qui c'est le tour exactement comme les autres.
    bandeauTour: bandeauTour,
    // Les prenoms gardes d'un test a l'autre, pour les ecrans de depart
    // ecrits dans un gabarit (le tu preferes).
    prenomsGardes: prenomsGardes,
    garderPrenom: garderPrenom,
    // La carte du livre de « Et maintenant ? », pour le résultat du tu
    // préfères, écrit dans son gabarit.
    livreSelonResultat: livreSelonResultat,
    SUPABASE_URL: SUPABASE_URL,
    SUPABASE_KEY: SUPABASE_KEY,
  };
})();
