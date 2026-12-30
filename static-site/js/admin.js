/**
 * Admin Dashboard - mesure (trafic, parties, à distance), avis, leads, messagerie, réseaux
 */
(function () {
  'use strict';

  var SUPABASE_URL, SUPABASE_KEY;
  var adminToken = null;
  var allReviews = [];
  var currentFilter = 'all';

  var currentTab = 'trafic';
  var allLeads = [];
  var allMessages = [];
  var currentMessageFilter = 'all';

  function esc(s) { return s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : ''; }

  function starsHtml(rating) {
    var html = '';
    for (var i = 1; i <= 5; i++) {
      html += '<svg viewBox="0 0 24 24" class="adm-etoile' + (i <= rating ? ' est-pleine' : '') + '" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }
    return html;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    var d = new Date(dateStr);
    var months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear() + ' à ' + d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  }

  // ── Auth ──
  function checkAuth() {
    var token = sessionStorage.getItem('admin-token');
    var expiry = sessionStorage.getItem('admin-token-expiry');
    if (token && expiry && Date.now() < parseInt(expiry)) {
      adminToken = token;
      showDashboard();
    }
  }

  function login() {
    var pw = document.getElementById('admin-password').value;
    var errorEl = document.getElementById('admin-login-error');
    var btn = document.getElementById('admin-login-btn');
    if (!pw) return;

    btn.disabled = true;
    btn.textContent = 'Connexion...';
    errorEl.classList.add('hidden');

    fetch(SUPABASE_URL + '/functions/v1/verify-admin', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw })
    })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (data.success && data.token) {
        adminToken = data.token;
        var expiry = Date.now() + 2 * 60 * 60 * 1000; // 2h
        sessionStorage.setItem('admin-token', data.token);
        sessionStorage.setItem('admin-token-expiry', expiry.toString());
        showDashboard();
      } else {
        errorEl.textContent = data.error || 'Mot de passe incorrect';
        errorEl.classList.remove('hidden');
        btn.disabled = false;
        btn.textContent = 'Se connecter';
      }
    })
    .catch(function () {
      errorEl.textContent = 'Erreur de connexion';
      errorEl.classList.remove('hidden');
      btn.disabled = false;
      btn.textContent = 'Se connecter';
    });
  }

  function logout() {
    sessionStorage.removeItem('admin-token');
    sessionStorage.removeItem('admin-token-expiry');
    adminToken = null;
    document.getElementById('admin-login').classList.remove('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
  }

  // ── Pastilles d'alerte sur les onglets ──
  // Un avis en attente de moderation, un message jamais ouvert, un lead arrive
  // depuis la derniere fois qu'on a regarde l'onglet. Les leads n'ont pas de
  // drapeau « lu » cote base : on retient donc la date de derniere consultation
  // dans le navigateur, ce qui suffit pour signaler ce qui est nouveau.
  function derniereVue(onglet) {
    return Number(localStorage.getItem('admin-vu-' + onglet) || 0);
  }
  function marqueVu(onglet) {
    localStorage.setItem('admin-vu-' + onglet, String(Date.now()));
  }
  function poseePastille(onglet, nombre, intitule) {
    var el = document.querySelector('.admin-pastille[data-notif="' + onglet + '"]');
    if (!el) return;
    if (nombre > 0) {
      el.textContent = nombre > 99 ? '99+' : String(nombre);
      el.title = nombre + ' ' + intitule;
      el.setAttribute('aria-label', nombre + ' ' + intitule);
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
      el.removeAttribute('title');
      el.removeAttribute('aria-label');
    }
  }
  // Tant qu'un onglet n'a pas été ouvert, sa pastille vient des trois
  // nombres de get_admin_pastilles (une lecture à l'arrivée, gardée dix
  // minutes) ; une fois sa liste lue, de la liste elle-même, qui suit les
  // actions faites dans l'onglet.
  var pastilles = null;
  var avisCharges = false, leadsCharges = false, messagesCharges = false;
  function majPastilles() {
    var p = pastilles || {};
    poseePastille('reviews',
      avisResume ? Number(avisResume.attente) || 0 : Number(p.avis_attente) || 0,
      'avis en attente de moderation');
    poseePastille('messages',
      messagesCharges ? allMessages.filter(function (m) { return m.status === 'new'; }).length : Number(p.messages_nouveaux) || 0,
      'message(s) non lu(s)');
    var vu = derniereVue('leads');
    poseePastille('leads',
      leadsCharges ? allLeads.filter(function (l) { return new Date(l.created_at).getTime() > vu; }).length : Number(p.leads_nouveaux) || 0,
      'nouveau(x) lead(s)');
  }
  function chargePastilles() {
    var depuis = new Date(derniereVue('leads') || 0).toISOString();
    memoire('pastilles:' + depuis, function () { return statsRpcReseau('get_admin_pastilles', { p_leads_depuis: depuis }); })
      .then(function (r) {
        if (r && typeof r === 'object' && !Array.isArray(r) && !r.code) { pastilles = r; majPastilles(); }
      }).catch(function () {});
  }

  function showDashboard() {
    document.getElementById('admin-login').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.remove('hidden');
    // Quiconque arrive ici est le proprietaire du site : ses propres passages
    // n'ont rien a faire dans la mesure d'audience. Le drapeau vit dans le
    // navigateur, il se pose donc une fois par appareil, a la connexion.
    try { localStorage.setItem('qc-no-track', '1'); } catch (e) {}
    oublieAncienneMemoire();
    // Les pastilles : trois nombres en une lecture, au lieu des listes des
    // trois onglets.
    chargePastilles();
    // L'onglet ouvert à l'arrivée est celui de l'adresse (#revenus...), le
    // trafic sinon : c'est le chiffre qu'on vient regarder en premier le
    // matin. Recharger la page relit cet onglet-là, et lui seul.
    var demande = (location.hash || '').slice(1);
    if (/^adsense-[a-z_]{1,30}$/.test(demande)) { adsenseRetour = demande.slice(8); demande = 'adsense'; }
    if (TITRES_ONGLETS[demande] && document.querySelector('.admin-tab[data-tab="' + demande + '"]')) currentTab = demande;
    fraisDepuis[currentTab] = Date.now();
    switchTab(currentTab);
    majFraicheur();
    var elDate = document.getElementById('adm-date');
    if (elDate) elDate.textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  // ── Noms lisibles des quiz ──
  // La base stocke le slug technique pose sur #quiz-engine (data-quiz). Ca se
  // lit tres mal dans un tableau : « knowledge », « jalousie1 », « sain ».
  // On traduit a l'affichage seulement, jamais en base, sinon les anciennes
  // lignes ne correspondraient plus.
  var NOMS_QUIZ = {
    'action-ou-verite': 'Action ou vérité',
    'action-ou-verite-coquin': 'Action ou vérité hot',
    'ado': 'Couple ado',
    'ame-soeur': 'Test âme sœur',
    'amour-amitie': 'Amour ou amitié',
    'amour-habitude': 'Amour ou habitude',
    'amoureux': 'Quiz amoureux',
    'attachement': "Style d'attachement",
    'charge-mentale': 'Charge mentale',
    'common-points': 'Points communs',
    'compatibilite': 'Compatibilité',
    'confiance': 'Confiance',
    'dependance': 'Dépendance affective',
    'coquin': 'Quiz coquin',
    'couche': "A-t-il/elle couché ailleurs",
    'dilemmes': 'Dilemmes',
    'distance': 'Couple à distance',
    'distance-aime': "M'aime-t-il/elle à distance",
    'divorce': 'Risque de divorce',
    'emmenager': 'Emménager ensemble',
    'ex': 'Mon ex pense-t-il/elle à moi',
    'encore-amoureux-ex': 'Encore amoureux(se) de mon ex',
    'oublier-ex': 'Combien de temps pour oublier son ex',
    'ex-revenir': 'Mon ex va-t-il revenir',
    'remettre-ex': 'Dois-je me remettre avec mon ex',
    'oublie-son-ex': 'A-t-il oublié son ex',
    'pourquoi-quitte': 'Pourquoi mon ex m\'a quitté(e)',
    'fin-couple': 'Fin de couple',
    'gage-couple': 'Jeu des gages',
    'genant': 'Questions gênantes',
    'infidelite': 'Infidélité',
    'jalousie1': 'Jalousie (ma jalousie)',
    'jalousie2': 'Jalousie (sa jalousie)',
    'karmique': 'Relation karmique',
    'knowledge': 'Qui connaît le mieux',
    'langage-amour': "Langage de l'amour",
    'mariage': 'Prêts pour le mariage',
    'marrant': 'Quiz marrant',
    'most': 'Qui est le plus',
    'parentalite': 'Parentalité',
    'pervers': 'Pervers narcissique',
    'plateau-couple': 'Jeu de plateau',
    'pour-contre': 'Pour ou contre',
    'jamais': "Je n'ai jamais",
    'purete': 'Test de pureté',
    'qui-de-nous-deux': 'Qui de nous deux',
    'rencontre': 'Questions de premier rendez-vous',
    'sain': 'Couple sain',
    'secret': "M'aime-t-il/elle en secret",
    'suis-je-amoureux': 'Suis-je amoureux',
    'tentation': 'Tentation',
    'tester-couple': 'Test de couple',
    'toxic': 'Couple toxique',
    'tu-preferes': 'Tu préfères',
    'vrai-faux': 'Vrai ou faux',
    'zamours': "Les Z'Amours",

    // Les avis n'utilisent pas le meme identifiant que les completions : ils
    // enregistrent la cle de route (#pq-reviews data-quiz-slug), pas le
    // data-quiz du moteur. Les deux jeux de cles cohabitent donc ici.
    testCouple: 'Test de couple',
    testCommonPoints: 'Points communs',
    testCompatibilite: 'Compatibilité',
    testDistance: 'Couple à distance',
    testToxic: 'Couple toxique',
    testFinCouple: 'Fin de couple',
    testAmourAmitie: 'Amour ou amitié',
    testPervers: 'Pervers narcissique',
    testAmourHabitude: 'Amour ou habitude',
    testCoupleSain: 'Couple sain',
    testMariage: 'Prêts pour le mariage',
    testDivorce: 'Risque de divorce',
    quizAmoureux: 'Quiz amoureux',
    quizCoquin: 'Quiz coquin',
    quizMarrant: 'Quiz marrant',
    quizKnowledge: 'Qui connaît le mieux',
    quizMost: 'Qui est le plus',
    quizAdo: 'Couple ado',
    testParentalite: 'Parentalité',
    testEmmenager: 'Emménager ensemble',
    testAstroPrenoms: 'Compatibilité des prénoms',
    testDateNaissance: 'Compatibilité par date de naissance',
    testSignesChinois: 'Compatibilité signes chinois',
    calculatriceAmour: "Calculatrice de l'amour",
    compteurCouple: 'Compteur de durée en couple',
    bonsAmour: 'Bons pour amoureux',
    nocesMariage: 'Noces de mariage',
    differenceAge: "Différence d'âge en couple",
    testJalousie: 'Jalousie',
    testKarmique: 'Relation karmique',
    testSuisJeAmoureux: 'Suis-je amoureux',
    jeuGages: 'Jeu des gages',
    jeuPlateau: 'Jeu de plateau',
    jeuQuiDeNous: 'Qui de nous deux',
    jeuActionVerite: 'Action ou vérité',
    jeuActionVeriteHot: 'Action ou vérité hot',
    quizGenant: 'Questions gênantes',
    testLangageAmour: "Langage de l'amour",
    quizTuPreferes: 'Tu préfères',
    quizVraiFaux: 'Vrai ou faux',
    // Les quiz d'Halloween (octobre 2026) : sans nom ici, la liste de
    // l'onglet A distance les affichait par leur cle de route.
    quizSerialKiller: 'Serial killer compatible',
    quizMortFilmHorreur: 'Qui meurt en premier (film d\'horreur)',
    quizPossession: 'Qui pourrait se faire posséder',
    quizSuperVilain: 'Quel super-vilain',
    quizDuoVilains: 'Duo de super-vilains',
    // Les quiz fun « pour nous » (novembre 2026)
    quizChienNous: 'Quel chien pour nous',
    quizMaisonNous: 'Quelle maison pour nous',
    quizOuVivre: 'Où vivre dans 10 ans',
    quizMariageNous: 'Quel mariage pour nous',
    // Les deux quiz de Noël (novembre 2026)
    quizListeNoel: 'Sages ou pas sages (liste du Père Noël)',
    quizDuoNoel: 'Personnages de Noël',
    quizSaintValentin: 'Quiz de la Saint-Valentin',
    quizMeConnais: 'Me connais-tu vraiment (par lien)',
    quizPorteCulotte: 'Qui porte la culotte',
    quizCoupleLegende: 'Quel couple de légende',
    quizEnfantsNous: "Combien d'enfants",
    quizPartenairesNous: 'Quel genre de partenaires',
    quizAnimauxNous: "Quel couple d'animaux",
    testAttachement: "Style d'attachement",
    testConfiance: 'Confiance',
    testInfidelite: 'Infidélité',
    testCouche: 'A-t-il/elle couché ailleurs',
    testSecret: "M'aime-t-il/elle en secret",
    testDistanceAime: "M'aime-t-il/elle à distance",
    testAimeEncore: "M'aime-t-il/elle encore",
    testEmprise: 'Emprise psychologique',
    testTrouverAmour: "Pourquoi je ne trouve pas l'amour",
    testCelibataire: 'Pourquoi je suis encore célibataire',
    testCoupleOuCelibat: 'Couple ou célibat',
    testPretRelation: 'Prêt(e) pour une nouvelle relation',
    testDureeCelibat: 'Combien de temps je vais rester célibataire',
    testEstCeLeBon: 'Est-ce le bon / la bonne',
    testRedFlag: 'Test red flag',
    testLoveBombing: 'Test love bombing',
    testTherapieCouple: 'Test thérapie de couple',
    testCavaliers: 'Test des 4 cavaliers',
    testGaslighting: 'Test gaslighting',
    testSituationship: 'Test situationship',
    testCompatSexuelle: 'Compatibilité sexuelle',
    testQuiAime: 'Qui aime le plus l\'autre',
    testVeuxEnfant: 'Est-ce que je veux un enfant',
    quizTypeCouple: 'Quel type de couple êtes-vous',
    testAmourAttachement: 'Amour ou attachement',
    testJeLaimeEncore: "Je l'aime encore ?",
    testPersonnalite: 'Personnalité amoureuse',
    // Page retiree du site : ses parties restent en base et doivent garder
    // un nom lisible, sinon la ligne s'affiche sous sa cle technique.
    testBebe: 'Prêts pour un bébé (page retirée)',
    // 'zamours' est deja plus haut : c'est le seul identifiant identique dans
    // les deux nommages, une seule entree suffit.
    jeuDilemmes: 'Dilemmes',
    pourContre: 'Pour ou contre',
    jeuJamais: "Je n'ai jamais",
    jeuQuiPourrait: 'Qui pourrait',
    jeuQuestionsRapides: 'Questions rapides',
    jeuxParMessage: 'Jeux par message',
    jeuMarguerite: 'Effeuiller la marguerite',
    jeuNouvelAn: "Le bilan de l'année à deux",
    jeuOuiNon: 'Oui ou non',
    jeuPhrases: 'Phrases à compléter',
    jeuDixMais: "C'est un 10 mais",
    jeuSoireeCouples: 'Jeu de soirée couples',
    testCrush: 'Amour ou crush',
    testAmourAmi: 'Amoureux de mon meilleur ami',
    quizTentation: 'Tentation',
    testPurete: 'Test de pureté',
    testAmeSoeur: 'Test âme sœur',
    testEx: 'Mon ex pense-t-il/elle à moi',
    testEncoreAmoureuxEx: 'Encore amoureux(se) de mon ex',
    testOublierEx: 'Combien de temps pour oublier son ex',
    testExRevenir: 'Mon ex va-t-il revenir',
    testRemettreEx: 'Dois-je me remettre avec mon ex',
    testOublieSonEx: 'A-t-il oublié son ex',
    testPourquoiQuitte: 'Pourquoi mon ex m\'a quitté(e)',
    testChargeMentale: 'Charge mentale',
    quizRencontre: 'Questions de premier rendez-vous',
    testDependance: 'Dépendance affective',
    // Page retirée le 9 novembre 2026 : le nom reste pour les parties d'avant.
    testVacances: 'Test où partir en vacances'
  };
  // Un slug inconnu (nouveau quiz pas encore reference ici) reste affiche tel
  // quel plutot que de disparaitre : la ligne existe en base, elle doit se voir.
  function nomQuiz(slug) {
    if (!slug) return '';
    return NOMS_QUIZ[slug] || slug;
  }

  // ── Un test, un identifiant ──
  // La base connait la plupart des pages sous DEUX identifiants : le data-quiz
  // du moteur, utilise a l'origine (« toxic », « sain », « purete »), et la
  // cle de route posee depuis (« testToxic », « testCoupleSain »...). Les
  // deux cohabitent dans quiz_completions, si bien que le meme test occupait
  // deux lignes du tableau de bord, sous le meme nom, avec ses parties
  // coupees en deux. Un test paraissait donc moins joue qu'il ne l'est, et
  // son taux de finition se calculait sur la moitie de son histoire.
  //
  // On replie l'ancien identifiant sur le nouveau a la lecture, jamais en
  // base : reecrire les lignes existantes ferait perdre la trace de ce qui a
  // ete enregistre, pour un affichage qu'un repli suffit a corriger.
  var SLUG_CANON = {
    'action-ou-verite': 'jeuActionVerite',
    'action-ou-verite-coquin': 'jeuActionVeriteHot',
    'ado': 'quizAdo',
    'ame-soeur': 'testAmeSoeur',
    'amour-amitie': 'testAmourAmitie',
    'amour-habitude': 'testAmourHabitude',
    'amoureux': 'quizAmoureux',
    'attachement': 'testAttachement',
    'charge-mentale': 'testChargeMentale',
    'common-points': 'testCommonPoints',
    'compatibilite': 'testCompatibilite',
    'confiance': 'testConfiance',
    'coquin': 'quizCoquin',
    'couche': 'testCouche',
    'crush': 'testCrush',
    'amour-ami': 'testAmourAmi',
    'dependance': 'testDependance',
    'dilemmes': 'jeuDilemmes',
    'distance': 'testDistance',
    'distance-aime': 'testDistanceAime',
    'divorce': 'testDivorce',
    'emmenager': 'testEmmenager',
    'ex': 'testEx',
    'encore-amoureux-ex': 'testEncoreAmoureuxEx',
    'oublier-ex': 'testOublierEx',
    'ex-revenir': 'testExRevenir',
    'remettre-ex': 'testRemettreEx',
    'oublie-son-ex': 'testOublieSonEx',
    'pourquoi-quitte': 'testPourquoiQuitte',
    'fin-couple': 'testFinCouple',
    'gage-couple': 'jeuGages',
    'genant': 'quizGenant',
    'infidelite': 'testInfidelite',
    'jalousie1': 'testJalousie',
    'jalousie2': 'testJalousie',
    'karmique': 'testKarmique',
    'knowledge': 'quizKnowledge',
    'langage-amour': 'testLangageAmour',
    'mariage': 'testMariage',
    'marrant': 'quizMarrant',
    'most': 'quizMost',
    'oui-non': 'jeuOuiNon',
    'phrases': 'jeuPhrases',
    'dix-mais': 'jeuDixMais',
    'soiree': 'jeuSoireeCouples',
    'parentalite': 'testParentalite',
    'pervers': 'testPervers',
    'plateau-couple': 'jeuPlateau',
    'pour-contre': 'pourContre',
    'jamais': 'jeuJamais',
    'purete': 'testPurete',
    'qui-de-nous-deux': 'jeuQuiDeNous',
    'qui-pourrait': 'jeuQuiPourrait',
    'questions-rapides': 'jeuQuestionsRapides',
    'nouvel-an': 'jeuNouvelAn',
    'rencontre': 'quizRencontre',
    'sain': 'testCoupleSain',
    'secret': 'testSecret',
    'aime-encore': 'testAimeEncore',
    'emprise': 'testEmprise',
    'trouver-amour': 'testTrouverAmour',
    'celibataire': 'testCelibataire',
    'couple-ou-celibat': 'testCoupleOuCelibat',
    'pret-nouvelle-relation': 'testPretRelation',
    'duree-celibat': 'testDureeCelibat',
    'est-ce-le-bon': 'testEstCeLeBon',
    'red-flag': 'testRedFlag',
    'love-bombing': 'testLoveBombing',
    'therapie-couple': 'testTherapieCouple',
    'cavaliers': 'testCavaliers',
    'gaslighting': 'testGaslighting',
    'situationship': 'testSituationship',
    'compatibilite-sexuelle': 'testCompatSexuelle',
    'qui-aime': 'testQuiAime',
    'veux-enfant': 'testVeuxEnfant',
    'serial-killer': 'quizSerialKiller',
    'film-horreur': 'quizMortFilmHorreur',
    'possession': 'quizPossession',
    'super-vilain': 'quizSuperVilain',
    'duo-vilains': 'quizDuoVilains',
    'chien-nous': 'quizChienNous',
    'maison-nous': 'quizMaisonNous',
    'ou-vivre': 'quizOuVivre',
    'mariage-nous': 'quizMariageNous',
    'liste-noel': 'quizListeNoel',
    'duo-noel': 'quizDuoNoel',
    'saint-valentin': 'quizSaintValentin',
    'me-connais': 'quizMeConnais',
    'porte-culotte': 'quizPorteCulotte',
    'couple-legende': 'quizCoupleLegende',
    'enfants-nous': 'quizEnfantsNous',
    'partenaires-nous': 'quizPartenairesNous',
    'animaux-nous': 'quizAnimauxNous',
    'type-couple': 'quizTypeCouple',
    'amour-ou-attachement': 'testAmourAttachement',
    'je-l-aime-encore': 'testJeLaimeEncore',
    'suis-je-amoureux': 'testSuisJeAmoureux',
    'tentation': 'quizTentation',
    'tester-couple': 'testCouple',
    'toxic': 'testToxic',
    'tu-preferes': 'quizTuPreferes',
    'vrai-faux': 'quizVraiFaux',
  };
  function canon(slug) { return SLUG_CANON[slug] || slug; }

  // Somme les lignes qui pointent vers le meme test apres repli.
  function fusionneComptes(rows) {
    var par = {};
    (rows || []).forEach(function (r) {
      var c = canon(r.quiz_slug);
      par[c] = (par[c] || 0) + (Number(r.total) || 0);
    });
    return Object.keys(par).map(function (k) { return { quiz_slug: k, total: par[k] }; });
  }

  // ── Famille d'une page : test, quiz ou jeu ──
  // Meme regle que genrePageJouable() cote build, pour que le tableau de bord
  // range les pages comme le site les presente. Deux nommages coexistent en
  // base (cle de route et data-quiz du moteur), les deux sont couverts.
  var FAMILLES = {
    jeu: ['jeuActionVerite', 'jeuActionVeriteHot', 'jeuGages', 'jeuPlateau', 'jeuQuiDeNous',
          'jeuDilemmes', 'pourContre', 'quizTuPreferes', 'jeuJamais',
          'action-ou-verite', 'action-ou-verite-coquin', 'gage-couple', 'plateau-couple',
          'qui-de-nous-deux', 'dilemmes', 'pour-contre', 'tu-preferes', 'jamais',
          'jeuPhrases', 'phrases', 'jeuDixMais', 'dix-mais', 'jeuSoireeCouples', 'soiree'],
    quiz: ['zamours', 'amoureux', 'coquin', 'genant', 'knowledge', 'marrant', 'most',
           'vrai-faux', 'ado', 'tentation', 'rencontre',
           // les quiz spéciaux d'Halloween (16 octobre 2026)
           'quizSerialKiller', 'serial-killer', 'quizMortFilmHorreur', 'film-horreur', 'quizPossession', 'possession',
           'quizSuperVilain', 'super-vilain', 'quizDuoVilains', 'duo-vilains',
           // les quiz fun « pour nous » (11 novembre 2026)
           'quizChienNous', 'chien-nous', 'quizMaisonNous', 'maison-nous',
           'quizOuVivre', 'ou-vivre', 'quizMariageNous', 'mariage-nous',
           // les deux quiz de Noël (novembre 2026)
           'quizListeNoel', 'liste-noel', 'quizDuoNoel', 'duo-noel',
           // qui porte la culotte (11 novembre 2026)
           'quizSaintValentin', 'saint-valentin',
           'quizMeConnais', 'me-connais',
           'quizPorteCulotte', 'porte-culotte',
           'quizCoupleLegende', 'couple-legende',
           'quizEnfantsNous', 'enfants-nous',
           'quizPartenairesNous', 'partenaires-nous',
           'quizAnimauxNous', 'animaux-nous']
  };
  var LIBELLE_FAMILLE = { test: 'Tests', quiz: 'Quiz', jeu: 'Jeux' };

  // ── Pages sans taux de finition, avec le motif affiche ──
  // Les deux premieres rendent leur resultat immediatement, a partir de deux
  // prenoms ou de deux dates : pas de questionnaire a abandonner en route,
  // donc pas d'ecart possible entre lance et fini. Le oui ou non, lui, n'a
  // pas de fin de partie du tout : on s'arrete quand on veut, il n'envoie
  // jamais de completion. Dans les deux cas le taux ne mesure rien et, mele
  // aux autres, il tirerait la moyenne d'ensemble.
  // Ces pages restent comptees dans les lances (et les termines pour celles
  // qui en ont).
  // Les deux premieres rendent leur resultat immediatement, a partir de deux
  // prenoms ou de deux dates : pas de questionnaire a abandonner en route.
  //
  // Les dix jeux qui suivent n'ont pas de fin a atteindre. On y tire des
  // cartes, des gages ou des dilemmes tant qu'on veut, et l'ecran de fin
  // n'arrive que si quelqu'un appuie sur « Terminer la partie » plutot que
  // de fermer l'onglet. Leur « taux de finition » mesure donc l'usage de ce
  // bouton, rien d'autre, et il part dans tous les sens : 90 % pour la roue
  // des gages, 12 % pour les dilemmes, 0 % pour le oui ou non, qui n'a meme
  // pas ce bouton. Melees aux tests, ces pages tiraient la moyenne du site
  // vers le bas sans rien dire de personne.
  //
  // Le criterion n'est pas un avis : ce sont exactement les pages declarees
  // « totalQ: 0 » dans quiz-loader.js, celles dont le moteur ne connait pas
  // de nombre de tours.
  var SANS_RATIO = {
    testAstroPrenoms: 'résultat immédiat',
    testDateNaissance: 'résultat immédiat',
    testSignesChinois: 'résultat immédiat',
    calculatriceAmour: 'résultat immédiat',
    compteurCouple: 'résultat immédiat',
    bonsAmour: 'résultat immédiat',
    nocesMariage: 'résultat immédiat',
    differenceAge: 'résultat immédiat',
    jeuOuiNon: 'jeu sans fin de partie',
    jeuPhrases: 'jeu sans fin de partie',
    jeuActionVerite: 'jeu sans fin de partie',
    jeuActionVeriteHot: 'jeu sans fin de partie',
    jeuGages: 'jeu sans fin de partie',
    jeuPlateau: 'jeu sans fin de partie',
    jeuQuiDeNous: 'jeu sans fin de partie',
    jeuDilemmes: 'jeu sans fin de partie',
    jeuJamais: 'jeu sans fin de partie',
    pourContre: 'jeu sans fin de partie',
    jeuQuiPourrait: 'jeu sans fin de partie'
  };
  function sansRatio(slug) { return Object.prototype.hasOwnProperty.call(SANS_RATIO, canon(slug)); }

  // ── Pages retirees de la moyenne, mais qui gardent leur propre taux ──
  // Le vrai ou faux a bien un parcours : trente affirmations tirees parmi
  // cent, puis un ecran de resultat. Son taux a donc un sens pour lui-meme,
  // et il est bas (15 %). Mais la page s'annonce partout comme « 100
  // questions », et son abandon ne se compare pas a celui d'un test de vingt
  // questions : dans la moyenne du site, il tire vers le bas une mesure qui
  // sert a comparer les tests entre eux. Il en sort, sa ligne garde son
  // chiffre.
  var HORS_MOYENNE = { quizVraiFaux: true };
  // Ce qui compte dans la moyenne du site : ni les pages sans taux, ni
  // celles mises de cote ci-dessus.
  function dansMoyenne(slug) {
    var c = canon(slug);
    return !sansRatio(c) && !Object.prototype.hasOwnProperty.call(HORS_MOYENNE, c);
  }
  function familleQuiz(slug) {
    if (!slug) return 'test';
    if (FAMILLES.jeu.indexOf(slug) !== -1) return 'jeu';
    if (FAMILLES.quiz.indexOf(slug) !== -1) return 'quiz';
    // Les cles de route non listees suivent le prefixe : quizXxx est un quiz,
    // tout le reste est un test.
    if (/^quiz/.test(slug)) return 'quiz';
    if (/^jeu/.test(slug)) return 'jeu';
    return 'test';
  }

  // ── Stats : completions de quiz (RPC publiques, cle anon) ──
  var statsCounts = [];
  // Lancements par page : { slug: n }. Vide tant que la table quiz_starts
  // n'existe pas ou n'a rien enregistre, auquel cas la bascule reste sur
  // « terminés » et le dit franchement plutot que d'afficher des zeros.
  var statsLances = null;
  // Serie quotidienne des lancements, meme forme que statsParJour. Elle sert
  // a borner le taux de finition : les completions sont enregistrees depuis
  // des mois, les lancements depuis la mise en service de quiz_starts.
  // Rapporter les unes aux autres sur toute leur histoire donne des taux a
  // quatre chiffres, qui ne veulent rien dire.
  var statsLancesParJour = null;
  // Colonne de tri et sens. -1 = decroissant, le classement le plus utile
  // par defaut : ce qui est le plus joue en haut.
  var statsTri = { col: 'finis', sens: -1 };
  // 0 = depuis toujours, sinon un nombre de jours. Les totaux « depuis
  // toujours » viennent des RPC de comptage ; les periodes se somment sur les
  // series quotidiennes, qu'il faut donc avoir chargees assez loin.
  var statsPeriode = 0;
  var joursCharges = 62;
  var statsRange = 30;
  var statsSelectedSlug = null;
  var _lastTotalSeries = null, _lastQuizSeries = null, _lastQuizOpts = {}, _lastTotalCouches = null;
  // Series quotidienne de chaque quiz : { slug: { 'AAAA-MM-JJ': n } }.
  // Alimente le compteur vert du jour et le comparatif tops / flops.
  var statsParJour = null;
  var statsParJourUTC = false;
  var statsComp = 1;
  // PostgREST plafonne toute reponse a mille lignes, et le plafond ne
  // s'annonce pas : la fonction rend ses mille premieres lignes, statut 200,
  // sans rien dire du reste. Les deux series quotidiennes par page ont
  // depasse ce plafond (1 406 lignes pour les completions), et comme elles
  // sont triees par identifiant de page, la coupure tombait en plein milieu
  // de l'alphabet : dix-sept pages, de testEmprise a zamours, disparaissaient
  // entierement de la serie. Leurs parties terminees ne comptaient plus nulle
  // part, alors que leurs lancements, eux, tenaient encore sous le plafond.
  // Le taux de finition du site comparait donc des lancements complets a des
  // fins de partie amputees : 32 % affiches pour 41 % reels.
  //
  // On demande donc les pages une par une, jusqu'a ce qu'une reponse revienne
  // plus courte que le lot demande. Une seule requete de plus dans le cas
  // courant, et la mesure ne peut plus etre coupee en silence.
  var LOT_RPC = 1000;
  function statsRpcPages(fn, body) {
    return memoire('pages:' + cleCache(fn, body), function () { return statsRpcPagesReseau(fn, body); });
  }
  // ── Lecture d'une fonction de statistiques ──────────────────────────
  // Depuis le 11 octobre 2026, les statistiques passent par la fonction
  // serveur admin-stats : elle verifie le jeton admin, appelle la fonction
  // SQL avec la cle de service et rend sa reponse telle quelle (corps, code,
  // Content-Range). La migration 20261011130000 retire ces fonctions a la cle
  // publique, qui laissait n'importe qui lire le trafic du site. Tant que
  // admin-stats n'est pas deployee ou ne repond pas, l'appel direct d'avant
  // prend le relais : une reponse sans l'en-tete x-admin-stats vient de la
  // passerelle de Supabase, pas d'elle. Un jeton refuse (401) y retombe
  // aussi. Ce repli marche jusqu'a ce que la migration passe, et
  // securite-base.yml ne l'applique qu'une fois la fonction en etat de
  // marche (jeton fabrique et verifie, puis un vrai appel relaye).
  function appelStats(fn, body, page) {
    var corps = JSON.stringify(body || {});
    var suite = page ? 'limit=' + page.limit + '&offset=' + page.offset : '';
    var entetes = { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' };
    // Sans ce prefixe, l'en-tete Content-Range se termine par une etoile : le
    // serveur rend le lot sans dire combien de lignes existent, et il n'y a
    // plus aucun moyen de savoir qu'il en reste.
    if (page) entetes['Prefer'] = 'count=exact';
    function direct() {
      return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn + (suite ? '?' + suite : ''), { method: 'POST', headers: entetes, body: corps });
    }
    if (!adminToken) return direct();
    return fetch(SUPABASE_URL + '/functions/v1/admin-stats?fn=' + encodeURIComponent(fn) + (suite ? '&' + suite : ''), {
      method: 'POST',
      headers: Object.assign({ 'x-admin-token': adminToken }, entetes),
      body: corps
    }).then(function (r) { return r.headers.get('x-admin-stats') && r.status !== 401 ? r : direct(); }, direct);
  }

  function statsRpcPagesReseau(fn, body) {
    var tout = [];
    function lot(depart) {
      return appelStats(fn, body, { limit: LOT_RPC, offset: depart }).then(function (r) {
        var plage = r.headers.get('content-range') || '';
        var m = /\/(\d+)$/.exec(plage);
        var total = m ? parseInt(m[1], 10) : null;
        return r.json().then(function (rows) { return { rows: rows, total: total }; });
      }).then(function (rep) {
        var rows = rep.rows;
        // Une erreur PostgREST est un objet, pas un tableau : on la rend
        // telle quelle pour que l'appelant garde son repli habituel.
        if (!Array.isArray(rows)) return depart === 0 ? rows : tout;
        tout = tout.concat(rows);
        // Le serveur peut rendre moins que le lot demande : c'est son propre
        // plafond qui s'applique, pas la fin des donnees. On se fie donc au
        // nombre total annonce, et on ne retombe sur la longueur du lot que
        // si l'en-tete manque. Un lot vide arrete la boucle dans tous les cas.
        var reste = rep.total !== null ? (tout.length < rep.total) : (rows.length >= LOT_RPC);
        if (!rows.length || !reste || depart >= LOT_RPC * 50) return tout;
        return lot(tout.length);
      });
    }
    return lot(0);
  }
  // ── Mémoire des lectures (refaite le 29 novembre 2026) ───────────────
  // Thomas : « vérifie que quand je vais sur une slide de mon admin ça ne
  // charge que cette dernière et si je refresh que ça refresh pas toutes les
  // données ». Chaque réponse est gardée dans ce navigateur (mémoire de
  // session) avec l'heure de sa lecture, dix minutes au plus : revenir sur un
  // onglet dans les dix minutes ne relit rien, au-delà il se relit à son
  // ouverture. « Actualiser » et le rechargement de la page ne relisent que
  // l'onglet ouvert : une réponse lue avant le geste ne sert plus à cet
  // onglet (fraisDepuis), les autres gardent la leur. Jusque-là,
  // « Actualiser » vidait la mémoire de tous les onglets, et chaque ouverture
  // de l'admin lisait aussi les avis, les demandes, les messages, les abonnés
  // et les e-mails, rien que pour les pastilles du menu.
  var MEMO_PREFIXE = 'admin-memo:';
  var MEMO_MS = 10 * 60000;
  var memo = {};
  var fraisDepuis = {};
  // L'heure de la plus ancienne donnée affichée par chaque onglet, pour la
  // puce « Données de 14 h 05 » de l'en-tête.
  var lueA = {};
  function memoLis(cle, onglet) {
    var e = memo[cle];
    if (!e) {
      try {
        var v = sessionStorage.getItem(MEMO_PREFIXE + cle);
        if (v !== null) { e = JSON.parse(v); memo[cle] = e; }
      } catch (x) { e = null; }
    }
    if (!e || typeof e.t !== 'number' || !('d' in e)) return null;
    if (Date.now() - e.t > MEMO_MS) return null;
    if (fraisDepuis[onglet] && e.t < fraisDepuis[onglet]) return null;
    return e;
  }
  function memoEcris(cle, valeur) {
    var t = Date.now();
    // Une erreur PostgREST est un objet porteur d'un code : on ne la garde
    // pas, sinon une migration appliquée plus tard resterait invisible.
    if (valeur && typeof valeur === 'object' && !Array.isArray(valeur) && (valeur.code || valeur.message)) return t;
    memo[cle] = { t: t, d: valeur };
    try { sessionStorage.setItem(MEMO_PREFIXE + cle, JSON.stringify(memo[cle])); } catch (e) {}
    return t;
  }
  // Les clés de la mémoire d'avant ce jour-là (sans heure de lecture) : on
  // les retire une fois, sauf celles du module des réseaux, qui a la sienne.
  function oublieAncienneMemoire() {
    try {
      Object.keys(sessionStorage).forEach(function (k) {
        if ((k.indexOf('admin-cache:') === 0 && k.indexOf('admin-cache:rsx:') !== 0) || k === 'admin-cache-depuis') sessionStorage.removeItem(k);
      });
    } catch (e) {}
  }
  function noteLecture(onglet, t) {
    if (!onglet) return;
    if (!lueA[onglet] || t < lueA[onglet]) lueA[onglet] = t;
    if (onglet === currentTab) majFraicheur();
  }
  // Une lecture pour l'onglet ouvert : de la mémoire si elle est fraîche,
  // sinon du réseau. L'onglet est celui du moment de l'appel : une lecture
  // lancée par un onglet et rendue après un changement d'onglet reste la
  // sienne.
  function memoire(cle, lire) {
    var onglet = currentTab;
    var e = memoLis(cle, onglet);
    if (e) { noteLecture(onglet, e.t); return Promise.resolve(e.d); }
    return lire().then(function (r) { noteLecture(onglet, memoEcris(cle, r)); return r; });
  }
  function majFraicheur() {
    var el = document.getElementById('adm-fraicheur');
    if (!el) return;
    var t = lueA[currentTab];
    el.textContent = t ? 'Données de ' + new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
    el.hidden = !t;
  }
  function cleCache(fn, body) { return fn + ':' + JSON.stringify(body || {}); }

  function statsRpc(fn, body) {
    return memoire(cleCache(fn, body), function () { return statsRpcReseau(fn, body); });
  }
  function statsRpcReseau(fn, body) {
    return appelStats(fn, body).then(function (r) { return r.json(); });
  }

  // ── Export (Thomas, 7 octobre 2026) ──────────────────────────────────────
  // Un fichier JSON avec tout ce que l'admin sait sur trente jours : parties
  // lancées et finies par test, trafic par jour, par page et par source,
  // blog, mode à distance, clics vers Instagram. Il sert à analyser ailleurs
  // (et à décider ce que l'admin doit garder). Les lectures passent par la
  // même mémoire de session que les onglets : un export après une visite
  // des onglets n'ajoute presque aucun appel à la base. Une fonction absente
  // (migration pas passée) laisse son erreur dans le fichier, telle quelle.
  function exporterTout() {
    var btn = document.getElementById('admin-export');
    var texteBouton = btn ? btn.innerHTML : '';
    var tz = fuseau();
    var n = 30;
    if (btn) { btn.disabled = true; btn.querySelector('span').textContent = 'Export...'; }
    var lots = {
      parties_finies_total: statsRpc('get_quiz_total'),
      parties_finies_par_test: statsRpc('get_quiz_counts'),
      lancements_total: statsRpc('get_quiz_starts_total'),
      lancements_par_test: statsRpc('get_quiz_starts_counts'),
      parties_finies_par_jour: statsRpc('get_quiz_daily_total', { p_days: n, p_tz: tz }),
      trafic_resume: statsRpc('get_trafic_resume', { p_days: n, p_tz: tz }),
      trafic_par_jour: statsRpc('get_trafic_daily', { p_days: n, p_tz: tz }),
      trafic_sources: statsRpc('get_trafic_sources', { p_days: n, p_tz: tz }),
      sources_google_clics: statsRpc('get_source_pref_clics', { p_days: n, p_tz: tz }),
      distance_par_test: chargeSalonParPage(),
      instagram_clics: statsRpc('get_instagram_clics'),
      bilan: statsRpc('get_bilan_tableau', { p_jours: n }),
      bilan_celibataires: statsRpc('get_bilan_celib', { p_jours: n }),
      bilan_point: statsRpc('get_bilan_point', { p_jours: n }),
      bilan_offres: statsRpc('get_bilan_offres', { p_jours: n }),
      livre: statsRpc('get_livre_stats', { p_jours: n }),
      theme_astral: statsRpc('get_astro_tableau', { p_jours: n }),
      bilan_celibataire: statsRpc('get_bilan_celibataire', { p_jours: n }),
      revenus: statsRpc('get_revenus_globaux')
    };
    var cles = Object.keys(lots);
    Promise.all(cles.map(function (k) {
      return Promise.resolve(lots[k]).catch(function (e) { return { erreur: String((e && e.message) || e) }; });
    })).then(function (valeurs) {
      var donnees = {};
      cles.forEach(function (k, i) { donnees[k] = valeurs[i]; });
      var fichier = {
        exporte_le: new Date().toISOString(),
        periode_jours: n,
        fuseau: tz,
        lecture: 'Export de l\'admin de quiz-couple.com. parties_* : parties terminées (depuis toujours par test, par jour sur la période) ; lancements_* : parties commencées, depuis le 21 août 2026 ; le taux de finition d\'un test = finies / lancées. trafic_* : visites et pages vues par jour, sources des visites, sur la période. distance_par_test : parties à distance arrivées au résultat, par test, depuis le 7 septembre 2026 (fins = téléphones arrivés au résultat, deux par partie ; departs n\'est plus alimenté depuis le 20 octobre 2026). instagram_clics : clics vers Instagram depuis le site. bilan : l\'évaluation de couple payante (visites de sa page, entonnoir, ventes en centimes, sources, domaines). bilan_celibataires : au départ seul(e), les réponses à « Où en êtes-vous ? » (statuts, comptées une fois par visite) et ce que les célibataires voudraient dans une évaluation pour eux (interets, autres, et depuis le 4 novembre 2026 sources et situations : d\'où vient la réponse, l\'évaluation ou la carte d\'un test célibataire), depuis le 25 octobre 2026, sans aucune adresse. bilan_point : « Le point sur ma relation », le seul(e) depuis le 4 novembre 2026 (serie : formulaires ouverts, créés, commencés, écrans de l\'adresse, finis, écrans « prêt », clics sans la case, pages Stripe ouvertes, payés, revenu en centimes ; cles : les réponses du départ (point_motif, point_priorite, point_duree), ce que dit le rapport (point_etat, point_attachement, point_engagement, point_securite), les parties entrées et finies, les erreurs du départ, et les vues et clics de la carte des tests célibataires ; carte_celib : la carte page par page, avec les réponses et les adresses venues d\'elle). bilan_offres : l\'offre personnelle de l\'évaluation, depuis le 30 novembre 2026 (une réduction pendant 48 heures, six heures après que le rapport est prêt, s\'il n\'est pas payé : 15 % par e-mail à qui avait coché la case des offres jusqu\'au 4 décembre 2026, puis 25 %, ouverte sur la page au premier retour) : lignes par événement et par formule (cle : duo, solo, point), n et montant en centimes sur la période, n_total et montant_total depuis le début ; offre_accord (cases cochées, jusqu\'au 4 décembre 2026), offre_envoyee (évaluations qui ont reçu l\'offre par e-mail), offre_mail (e-mails partis), offre_ouverte (évaluations dont l\'offre s\'est ouverte sur la page au retour, depuis le 4 décembre 2026), offre_perso_vue (écran « prêt » vu pendant l\'offre, une fois par visite ; _solo et _point en plus), offre_payee (ventes au prix de l\'offre). livre : la page du livre « 100 aventures à deux », depuis le 14 novembre 2026 (totaux : visites, pages vues, clics vers Amazon et visites qui ont cliqué ; serie : par jour ; emplacements : les clics par bouton, hero, cadeau, fin, barre ; sources : d\'où arrive chaque visite, menu, menu-mobile, pied, bandeau (la barre collée sous le menu du téléphone, depuis le 15 novembre 2026), encart-* (les encarts de l\'évaluation), suite-* (la carte du livre dans « Et maintenant ? » à l\'écran de résultat, depuis le 19 novembre 2026 : suite-score après un bon score, suite-jeu après un jeu ou un quiz à deux, suite-compteur, suite-noces, suite-pause sur la pause des jeux sans fin), email-e1 (le PS du premier e-mail du parcours, depuis le 22 novembre 2026), page:<chemin> pour une autre page du site, un moteur, un réseau ou direct ; gestes : les parties de la page vues (section), les pages du livre ouvertes en grand (page), les questions ouvertes (faq), la page avant/après glissée (avap), le livre qui se tourne (carrousel : sans détail, feuilleté à la main ; fin, jusqu\'au dos à la main ; auto, la lecture automatique allée jusqu\'au bout ; avant le 14 novembre 2026 au soir, l\'ancien carrousel d\'images), la liste des 100 aventures, le lien « Feuilleter » et la barre collée apparue, avec fois et visites). theme_astral : le thème astral de couple, depuis le 24 novembre 2026 (totaux : les étapes comptées une fois par page chargée, page_vue et page_vue_test (arrivée avec les prénoms du test des signes), ciel_vu, paiement_clic, rapport_vu, carte_vue et carte_clic (la carte sous le test des signes), et depuis le 24 novembre 2026 au soir page_vue_<entrée>, carte_vue_<entrée> et carte_clic_<entrée> pour la date de naissance (date), les signes chinois (chinois) et les articles d\'astrologie (article), page_vue_test comptant alors les arrivées par la carte du test, paye et rembourse ; ventes : n, montant et montant_rembourse en centimes, rembourses, depuis_test, latam, comptés par la base au paiement, les mêmes que dans revenus, une vente restant comptée quand l\'acheteur supprime son rapport ; commandes : commandes créées ; par_source : commandes, ventes et montant en centimes par entrée (test, date, chinois, article, direct, et inconnue pour une vente d\'avant le 30 novembre 2026 dont le rapport a été supprimé) ; par_langue : la même chose par langue de la page, depuis le 24 novembre 2026 au soir ; serie : par jour). revenus : depuis la première vente, les jours qui ont une vente ou un remboursement (duo : l\'évaluation à deux, solo : seul(e), le point sur ma relation compris, astro : le thème astral ; nombres de ventes et montants en centimes ; les remboursements à part, ceux de l\'évaluation sans leur façon de faire), premiere_vente : le premier jour d\'une vente de l\'évaluation. Une entrée { erreur } ou { code, message } = fonction absente ou refusée.',
        donnees: donnees
      };
      var blob = new Blob([JSON.stringify(fichier, null, 2)], { type: 'application/json' });
      var lien = document.createElement('a');
      var adresse = window.URL.createObjectURL(blob);
      lien.href = adresse;
      lien.download = 'quiz-couple-admin-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      setTimeout(function () { window.URL.revokeObjectURL(adresse); }, 2000);
    }).catch(function (e) {
      alert('Export impossible : ' + ((e && e.message) || e));
    }).then(function () {
      if (btn) { btn.disabled = false; btn.innerHTML = texteBouton; }
    });
  }

  // Detect the date field of an RPC row and return a YYYY-MM-DD key.
  function rowDateKey(row) {
    var keys = ['day', 'd', 'date', 'created_at', 'created_day', 'jour'];
    for (var i = 0; i < keys.length; i++) {
      if (row[keys[i]] != null) return String(row[keys[i]]).slice(0, 10);
    }
    return null;
  }
  function rowTotal(row) {
    if (typeof row === 'number') return row;
    var keys = ['total', 'count', 'n', 'c'];
    for (var i = 0; i < keys.length; i++) if (row[keys[i]] != null) return Number(row[keys[i]]) || 0;
    return 0;
  }
  // Build a continuous series of the last `days` days: [{date:Date, label, total}]
  // `enUTC` sert quand la base a groupe en UTC faute de connaitre le fuseau :
  // les colonnes sont alors construites en UTC elles aussi, pour que les deux
  // cotes parlent des memes journees. Mieux vaut un decalage assume qu'une
  // colonne du jour vide alors que des parties ont bien ete jouees.
  function buildSeries(rows, days, enUTC) {
    var map = {};
    (rows || []).forEach(function (r) {
      var k = rowDateKey(r);
      if (k) map[k] = (map[k] || 0) + rowTotal(r);
    });
    var out = [], today = new Date();
    if (enUTC) today.setUTCHours(0, 0, 0, 0); else today.setHours(0, 0, 0, 0);
    for (var i = days - 1; i >= 0; i--) {
      var dt = new Date(today.getTime() - i * 86400000);
      var an = enUTC ? dt.getUTCFullYear() : dt.getFullYear();
      var mo = (enUTC ? dt.getUTCMonth() : dt.getMonth()) + 1;
      var jo = enUTC ? dt.getUTCDate() : dt.getDate();
      var iso = an + '-' + String(mo).padStart(2, '0') + '-' + String(jo).padStart(2, '0');
      out.push({ date: dt, label: String(jo).padStart(2, '0') + '/' + String(mo).padStart(2, '0'), total: map[iso] || 0 });
    }
    return out;
  }

  function loadStats() {
    var totalEl = document.getElementById('admin-finis-total');
    var listEl = document.getElementById('admin-stats-list');
    if (listEl) listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>';
    statsRpc('get_quiz_total').then(function (v) {
      var n = Array.isArray(v) ? (v[0] && (v[0].get_quiz_total != null ? v[0].get_quiz_total : v[0])) : v;
      if (totalEl) totalEl.textContent = (n != null ? Number(n).toLocaleString('fr-FR') : 0);
    }).catch(function () { if (totalEl) totalEl.textContent = '?'; });
    chargeLancements();
    statsRpc('get_quiz_counts').then(function (rows) {
      if (!Array.isArray(rows)) { if (listEl) listEl.innerHTML = '<p class="text-center text-destructive py-6">Erreur de chargement.</p>'; return; }
      statsCounts = fusionneComptes(rows).sort(function (a, b) { return b.total - a.total; });
      renderStatsList();
      // Les slugs sont connus : on peut charger les series quotidiennes
      // (le repli sans RPC groupee en a besoin pour boucler sur les quiz).
      chargeParJour();
    }).catch(function () { if (listEl) listEl.innerHTML = '<p class="text-center text-destructive py-6">Erreur reseau.</p>'; });
    loadTotalDaily(statsRange);
  }

  // ── Parties a distance ──
  // Depuis le 20 octobre 2026, l'onglet ne compte plus que les parties jouees
  // chacun sur son telephone et arrivees au resultat, en tout et par test
  // (Thomas : « on sait que ça fonctionne maintenant », il ne veut plus que
  // ce total et sur quels tests). Le site n'envoie plus que la fin d'une
  // partie a salon_parties (watchSalon, quiz-extras.js), une ligne par
  // telephone, deux par partie quand les deux arrivent au resultat : le
  // nombre de parties affiche est le nombre de telephones divise par deux,
  // arrondi au-dessus (un seul telephone arrive, c'est quand meme une
  // partie). La courbe quotidienne, la part des lancements joues a distance
  // et la ligne sous les lances de l'onglet Parties ont ete retirees ce
  // jour-la ; get_salon_daily reste en base, plus rien ne la lit.
  // Le mode n'existe que depuis le 7 septembre 2026 : la lecture part de
  // cette date. La table salon_parties n'existe qu'une fois sa migration
  // passee ; sans elle, l'onglet le dit.
  var PAGES_DISTANCE = ['testCouple', 'testCommonPoints', 'testCompatibilite', 'quizAmoureux',
    'testCoupleSain', 'testParentalite', 'testEmmenager', 'testAmeSoeur', 'testChargeMentale',
    'jeuJamais', 'jeuQuiDeNous', 'jeuQuiPourrait', 'jeuDixMais', 'testCompatSexuelle', 'testDistance',
    'quizSerialKiller', 'quizMortFilmHorreur', 'quizPossession', 'quizSuperVilain', 'quizDuoVilains'];
  var DEBUT_DISTANCE = (typeof window !== 'undefined' && window.__ADM_DEBUT_DISTANCE) || '2026-09-07';

  // Nombre de jours ecoules depuis la mise en service, aujourd'hui compris.
  // Zero tant que la date n'est pas atteinte.
  function joursDepuisDebutDistance() {
    var d0 = new Date(DEBUT_DISTANCE + 'T12:00:00');
    var auj = new Date(); auj.setHours(12, 0, 0, 0);
    var n = Math.floor((auj.getTime() - d0.getTime()) / 86400000) + 1;
    return Math.max(0, Math.min(365, n));
  }
  function dateDebutDistanceLisible() {
    return new Date(DEBUT_DISTANCE + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  }
  function partiesDistance(telephones) { return Math.ceil((Number(telephones) || 0) / 2); }
  // Les fins a distance par page depuis la mise en service (la colonne
  // departs n'est plus alimentee depuis le 20 octobre 2026). La fonction
  // bornee a la date a depasse le delai de trois secondes de Supabase le
  // 7 octobre 2026 (erreur 57014) et l'onglet restait vide : si elle ne
  // repond pas, on relit les totaux par page sans borne (get_salon_counts).
  // La table n'existe que depuis la mise en service du mode, les deux
  // comptes ne different donc que de quelques heures autour du premier
  // jour. La migration 20261008160000 rend la fonction bornee rapide ; le
  // repli reste, pour que l'onglet ne soit plus jamais vide.
  function chargeSalonParPage() {
    return statsRpc('get_salon_counts_depuis', { p_depuis: DEBUT_DISTANCE, p_tz: fuseau() }).then(function (r) {
      return Array.isArray(r) ? r : statsRpc('get_salon_counts');
    });
  }

  // ── Bilan de couple ─────────────────────────────────────────────────────
  // Tout vient d'une seule lecture, get_bilan_tableau (migration
  // 20261018120000) : la série jour par jour (visites de la page, clics sur
  // « Commencer », bilans créés, rejoints, finis, paiements), les sources
  // (data-bilan-src des liens du site), les domaines entrés et finis, les arrêts, les
  // délais, l'état des rapports PDF et les payés en attente du partenaire.
  // Les compteurs sont tenus par la fonction bilan et par un déclencheur sur
  // la table bilans : un bilan supprimé reste compté.
  var bilanJours = 30;
  var bilanCouchesVues = { payes: true, crees: false, vues: false };
  var _bilanCouches = null;
  // Dans l'ordre de passage du questionnaire (C.ORDRE de coeur.mjs) : le
  // temps à deux ouvre l'évaluation depuis le 25 octobre 2026.
  var BILAN_DOMAINES = [
    ['temps', 'Le temps à deux et pour soi'], ['quotidien', 'Le quotidien à la maison'],
    ['entourage', 'Famille et amis'], ['travail', 'Le travail et les ambitions'], ['argent', 'L\'argent'],
    ['logement', 'Où et comment vivre'], ['enfants', 'Les enfants'], ['valeurs', 'Les valeurs'],
    ['disputes', 'La communication et les disputes'], ['confiance', 'La confiance et la fidélité'],
    ['intimite', 'L\'intimité et la tendresse'], ['meteo', 'Comment vous allez']
  ];
  // Le détail des étapes, seul(e) et à deux, n'est compté que depuis le
  // nouveau départ du 21 octobre 2026 (un écran, la situation en premières
  // questions, l'adresse à la fin) : l'entonnoir ne lit que ces jours-là.
  var DEBUT_ETAPES_BILAN = '2026-10-21';
  var CLES_ETAPES_BILAN = ['ctas', 'ctas_solo', 'departs', 'departs_solo', 'departs_erreurs', 'departs_erreurs_solo',
    'crees', 'crees_solo', 'situations_vues', 'situations_vues_solo', 'situations', 'situations_solo',
    'commences_a', 'commences_a_solo', 'emails_vus', 'emails_vus_solo', 'emails_vus_b', 'finis_a', 'finis_a_solo',
    'invitations_vues', 'rejoints', 'commences_b', 'finis_b', 'deux_finis', 'attentes_vues', 'offres_vues', 'offres_vues_solo',
    'cases_manquantes', 'cases_manquantes_solo', 'paiements_ouverts', 'paiements_ouverts_solo', 'payes', 'payes_solo'];
  // Les étapes d'une personne arrêtée qui ne sont pas des domaines.
  var ARRETS_HORS_DOMAINES = { situation: 'à la situation, avant la première question', email: 'à l\'écran de l\'adresse, tout répondu', invitation: 'invitation pas acceptée' };
  var CAUSES_DEPART_BILAN = { prenoms: 'prénoms manquants', email: 'adresse e-mail vide', email_faux: 'adresse e-mail mal écrite', majeur: 'case des 18 ans pas cochée', consentement: 'case du consentement pas cochée', accord: 'case de l\'accord pas cochée', tel: 'façon de répondre pas choisie (un ou deux téléphones)', autre: 'autre' };
  // Une colonne de l'entonnoir : chaque barre en part de la première étape,
  // le pourcentage de droite en part de l'étape d'avant, ou de celle que
  // l'étape nomme (e[3]) quand elle ouvre une autre suite (le partenaire).
  function colonneEtapesBilan(titre, etapes, couleurs) {
    var base = etapes[0][2];
    return '<div class="bil-colonne"><h3 class="bil-colonne-titre">' + esc(titre) + '</h3>' +
      (base ? etapes.map(function (e, i) {
        var avant = !i ? null : e[3] !== undefined ? etapes[e[3]][2] : etapes[i - 1][2];
        return ligneEtapeBilan(e[0], e[1], e[2], base, avant, couleurs[i] || 'var(--adm-s-finis)');
      }).join('')
        : '<p class="bil-vide">Personne n\'a encore commencé de cette façon.</p>') + '</div>';
  }
  var BILAN_SOURCES = { direct: 'Direct', menu: 'Menu', 'menu-mobile': 'Menu mobile', 'bandeau-promo': 'Barre de la réduction (mobile)', accueil: 'Accueil', 'accueil-hero': 'Accueil · haut de page', 'accueil-point': 'Accueil · le point seul(e)', pied: 'Pied de page', 'bas-article': 'Bas des articles', 'bas-questions-couple': 'Questions de couple', 'email-e1': 'E-mail 1 · maquette', 'email-e1-sobre': 'E-mail 1 · sobre', 'email-e2': 'E-mail 2 · maquette', 'email-e2-sobre': 'E-mail 2 · sobre' };
  function libelleSourceBilan(src) {
    src = String(src || 'direct');
    if (BILAN_SOURCES[src]) return BILAN_SOURCES[src];
    var m = /^(resultat|bas|moteur|score)-(.+)$/.exec(src);
    if (m) return (m[1] === 'resultat' ? 'Résultat · ' : m[1] === 'moteur' ? 'Sous le moteur · ' : m[1] === 'score' ? 'Sous le score · ' : 'Bas de page · ') + m[2];
    m = /^article-(.+)$/.exec(src);
    if (m) return 'Dans un article · ' + m[1];
    return src;
  }
  // ── La page de paiement de Stripe, sans faire le test ──────────────────
  // Action apercu_paiement de la fonction bilan (jeton admin) : la même
  // session qu'un client, réduction comprise, sans évaluation derrière, donc
  // rien dans les compteurs de l'onglet. L'onglet est ouvert dans le geste
  // (sinon le navigateur bloque la fenêtre), puis envoyé sur Stripe quand
  // l'adresse arrive.
  var MESSAGES_APERCU = {
    403: 'Jeton refusé : reconnecte-toi à l\'admin.',
    503: 'Paiement fermé : la fonction n\'a pas de clé Stripe.',
    400: 'La fonction bilan n\'a pas encore cette action : attends la fin du déploiement.'
  };
  function apercuStripe() {
    var bouton = document.getElementById('apercu-stripe');
    var msg = document.getElementById('apercu-stripe-msg');
    var montre = function (texte, classe) { msg.textContent = texte; msg.className = 'adm-apercu-msg' + (classe ? ' adm-apercu-msg--' + classe : ''); };
    var onglet = window.open('', '_blank');
    bouton.disabled = true;
    montre('Ouverture de la page Stripe…');
    fetch(SUPABASE_URL + '/functions/v1/bilan', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body: JSON.stringify({
        action: 'apercu_paiement',
        lang: document.getElementById('apercu-stripe-lang').value,
        // « point » : le seul(e) depuis le 4 novembre 2026 (formule point).
        mode: document.getElementById('apercu-stripe-mode').value === 'duo' ? 'duo' : 'solo',
        // « celib » : le bilan célibataire (24 décembre 2026).
        formule: /^(point|celib)$/.test(document.getElementById('apercu-stripe-mode').value) ? document.getElementById('apercu-stripe-mode').value : undefined,
        // Une fonction d'avant le 27 octobre 2026 l'ignore : prix habituel.
        zone: (document.getElementById('apercu-stripe-zone') || {}).value || undefined
      })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { statut: r.status, json: j || {} }; });
    }).then(function (r) {
      if (r.statut !== 200 || !r.json.url) {
        var e = new Error(MESSAGES_APERCU[r.statut] || ('Stripe a refusé la page (' + r.statut + ') ' + (r.json.detail || r.json.erreur || '')));
        throw e;
      }
      if (onglet && !onglet.closed) { onglet.opener = null; onglet.location.href = r.json.url; }
      else window.location.href = r.json.url;
      var total = r.json.total;
      montre(total == null
        ? 'Page Stripe ouverte dans un nouvel onglet.'
        : 'Page Stripe ouverte : elle demande ' + eurosBilan(total) + (r.json.region
          ? ', le prix de l\'Amérique latine.'
          : r.json.promo
          ? ' au lieu de ' + eurosBilan(r.json.prixBase) + ' (code ' + r.json.code + ' appliqué).'
          : ', sans réduction.'), 'ok');
    }).catch(function (e) {
      if (onglet && !onglet.closed) onglet.close();
      montre(e && e.message ? e.message : 'Erreur réseau.', 'erreur');
    }).then(function () { bouton.disabled = false; });
  }

  // ── Dépanner une évaluation (13 décembre 2026) ────────────────────────────
  // Un client avait payé pendant que sa partenaire répondait dans une autre
  // évaluation, créée par erreur. On colle son lien : l'état de chacun (des
  // comptes, des dates, jamais un prénom ni une réponse), les évaluations du
  // même couple à trois jours près, et les gestes : rattacher les réponses
  // d'une jumelle, un lien neuf, refaire le rapport (actions depanner_* de la
  // fonction bilan, avec le jeton de l'admin). Chaque geste se confirme par
  // un second clic sur le même bouton.
  var ERREURS_DEPANNAGE = {
    id: 'Lien ou identifiant illisible : collez le lien complet du client, ou l\'identifiant qui suit b=.',
    introuvable: 'Aucune évaluation à cet identifiant (supprimée, ou effacée 60 jours après la dernière réponse).',
    admin: 'Jeton refusé : reconnecte-toi à l\'admin.',
    action: 'La fonction bilan n\'a pas encore cette action : attends la fin du déploiement.',
    prenoms: 'Les prénoms ne vont pas ensemble : ce n\'est pas le même couple.',
    deja_fini: 'Cette personne a déjà fini ici : ses réponses ne changent pas.',
    consentement: 'Cette personne n\'a pas encore accepté l\'invitation dans cette évaluation.',
    source_vide: 'L\'autre évaluation n\'a aucune réponse pour cette personne.',
    mode: 'Seulement pour les évaluations à deux.',
    langue: 'Les deux évaluations ne sont pas dans la même langue.',
    non_paye: 'Pas encore payée : il n\'y a pas de rapport à refaire.',
    pas_fini: 'Les deux n\'ont pas encore fini : le rapport partira tout seul quand ce sera le cas.',
    email: 'Aucune adresse connue pour cette personne.',
    courriel: 'L\'e-mail n\'est pas parti (Resend ne répond pas) : réessaie dans un moment.',
    role: 'Rôle inconnu.'
  };
  var depannageCourant = null;
  function appelDepannage(corps) {
    return fetch(SUPABASE_URL + '/functions/v1/bilan', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body: JSON.stringify(corps)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { statut: r.status, json: j || {} }; });
    });
  }
  function msgDepannage(texte, classe) {
    var msg = document.getElementById('depannage-msg');
    if (!msg) return;
    msg.textContent = texte || '';
    msg.className = 'adm-apercu-msg' + (classe ? ' adm-apercu-msg--' + classe : '');
  }
  function erreurDepannage(r) {
    var e = r && r.json && r.json.erreur;
    if (r && r.statut === 403) return ERREURS_DEPANNAGE.admin;
    return ERREURS_DEPANNAGE[e] || ('Erreur ' + (r ? r.statut : '') + (e ? ' (' + e + ')' : ''));
  }
  function quandDepannage(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  var NOMS_RAPPORT = { a_faire: 'à faire', en_cours: 'en cours', pret: 'prêt', envoye: 'envoyé', erreur: 'en erreur' };
  function roleDepannage(nom, r) {
    if (!r) return '';
    var etat = !r.rejoint ? '<span class="adm-badge adm-badge--warn">pas venu</span>'
      : r.fini ? '<span class="adm-badge adm-badge--ok">fini · ' + esc(quandDepannage(r.fini)) + '</span>'
      : '<span class="adm-badge adm-badge--info">en cours</span>';
    return '<li class="adm-dep-role"><strong>' + nom + '</strong> ' + etat +
      ' <span class="adm-dep-compte">' + Number(r.repondu || 0) + ' / ' + Number(r.total || 0) + ' réponses</span>' +
      ' <span class="adm-dep-mail">' + (r.email ? 'adresse connue' : 'pas d\'adresse') + '</span></li>';
  }
  function boutonDepannage(libelle, attrs, classe) {
    return '<button type="button" class="btn btn-sm ' + (classe || 'adm-btn--discret') + '" data-dep-libelle="' + esc(libelle) + '" ' + attrs + '>' + esc(libelle) + '</button>';
  }
  function carteDepannage(e, jumelle, principale) {
    var paye = e.payeLe ? '<span class="adm-badge adm-badge--ok">payée ' + esc(quandDepannage(e.payeLe)) + (e.payePar ? ' par ' + esc(e.payePar.toUpperCase()) : '') + '</span>' : '<span class="adm-badge">pas payée</span>';
    var rp = e.rapport || {};
    var rapport = rp.statut ? '<span class="adm-badge ' + (rp.statut === 'erreur' ? 'adm-badge--bad' : rp.envoye ? 'adm-badge--ok' : 'adm-badge--info') + '">rapport ' + esc(NOMS_RAPPORT[rp.statut] || rp.statut) + (rp.envoye ? ', e-mail parti' : '') + '</span>' : '';
    var tete = '<div class="adm-dep-tete"><code>' + esc(e.id.slice(0, 8)) + '</code> <span class="adm-dep-quand">créée ' + esc(quandDepannage(e.creeLe)) + ' · ' + esc((e.lang || '').toUpperCase()) + '</span> ' + paye + ' ' + rapport + '</div>';
    var roles = '<ul class="adm-dep-roles">' + roleDepannage('A (créateur)', e.a) + roleDepannage('B (invité)', e.b) + '</ul>';
    var plus = '';
    if (jumelle) {
      var traits = [];
      traits.push(jumelle.prenoms === 'memes' ? 'mêmes prénoms' : jumelle.prenoms === 'inverses' ? 'prénoms échangés' : 'autres prénoms');
      if (jumelle.memeConnexion) traits.push('même connexion');
      if ((jumelle.situationDifferente || []).length) traits.push('situation différente : ' + jumelle.situationDifferente.join(', '));
      plus += '<p class="adm-dep-traits">' + esc(traits.join(' · ')) + '</p>';
      // Rattacher : les réponses d'un rôle d'ici vont au rôle de la même
      // personne dans l'évaluation dépannée.
      var dest = principale;
      var boutons = [];
      if (dest && jumelle.prenoms !== 'autres') {
        ['a', 'b'].forEach(function (rs) {
          var src = jumelle[rs];
          if (!src || !src.repondu) return;
          var rd = jumelle.prenoms === 'memes' ? rs : (rs === 'a' ? 'b' : 'a');
          var cible = dest[rd];
          if (!cible || !cible.rejoint || cible.fini) return;
          boutons.push(boutonDepannage('Rattacher les ' + src.repondu + ' réponses de ' + rs.toUpperCase() + ' à ' + rd.toUpperCase(), 'data-dep="rattacher" data-source="' + esc(jumelle.id) + '" data-role="' + rd + '" data-role-source="' + rs + '"', 'adm-btn--warn'));
        });
      }
      if (boutons.length) plus += '<div class="adm-dep-actions">' + boutons.join('') + '</div>';
    } else {
      var b = [];
      if (e.a && e.a.rejoint) b.push(boutonDepannage('Lien neuf à A', 'data-dep="lien" data-role="a"'));
      if (e.b && e.b.rejoint) b.push(boutonDepannage('Lien neuf à B', 'data-dep="lien" data-role="b"'));
      if (e.payeLe && e.a && e.a.fini && (!e.b || e.b.fini)) b.push(boutonDepannage('Refaire le rapport', 'data-dep="rapport"', 'adm-btn--warn'));
      if (b.length) plus += '<div class="adm-dep-actions">' + b.join('') + '</div>';
      if (rp.erreur) plus += '<p class="adm-dep-traits">Dernière erreur du rapport : ' + esc(rp.erreur) + '</p>';
    }
    return '<div class="adm-carte adm-dep-carte' + (jumelle ? ' adm-dep-carte--jumelle' : '') + '">' + tete + roles + plus + '</div>';
  }
  function dessineDepannage(json) {
    var zone = document.getElementById('depannage-resultat');
    if (!zone) return;
    depannageCourant = json;
    var e = json.evaluation;
    var j = json.jumelles || [];
    zone.innerHTML = carteDepannage(e, null, e) +
      '<h3 class="adm-dep-sous">' + (j.length ? 'Autres évaluations du même couple (' + j.length + ')' : 'Aucune autre évaluation du même couple à trois jours près') + '</h3>' +
      j.map(function (x) { return carteDepannage(x, x, e); }).join('');
  }
  function voirDepannage(ev) {
    if (ev) ev.preventDefault();
    var champ = document.getElementById('depannage-lien');
    var brut = (champ && champ.value || '').trim();
    if (!brut) { msgDepannage('Collez le lien du client, ou l\'identifiant qui suit b=.', 'erreur'); return; }
    var corps = /^[0-9a-f-]{36}$/i.test(brut) ? { action: 'depanner_etat', id: brut } : { action: 'depanner_etat', lien: brut };
    msgDepannage('Lecture…');
    appelDepannage(corps).then(function (r) {
      if (r.statut !== 200) throw new Error(erreurDepannage(r));
      msgDepannage('');
      dessineDepannage(r.json);
    }).catch(function (e) {
      msgDepannage(e && e.message ? e.message : 'Erreur réseau.', 'erreur');
    });
  }
  function agirDepannage(btn) {
    if (!depannageCourant) return;
    if (!suppressionConfirmeeDep(btn)) return;
    var id = depannageCourant.evaluation.id;
    var quoi = btn.getAttribute('data-dep');
    var corps = quoi === 'rattacher'
      ? { action: 'depanner_rattacher', id: id, source: btn.getAttribute('data-source'), role: btn.getAttribute('data-role'), roleSource: btn.getAttribute('data-role-source'), envoyerLien: true }
      : quoi === 'lien' ? { action: 'depanner_lien', id: id, role: btn.getAttribute('data-role') }
      : { action: 'depanner_rapport', id: id };
    btn.disabled = true;
    msgDepannage('En cours…');
    appelDepannage(corps).then(function (r) {
      if (r.statut !== 200) throw new Error(erreurDepannage(r));
      var t = quoi === 'rattacher'
        ? r.json.copiees + ' réponses reprises. ' + (r.json.fini ? 'Fini : ' + (depannageCourant.evaluation.payeLe ? 'le rapport part dans les dix minutes.' : 'l\'écran « rapport prêt » attend le paiement.') : 'Il reste ' + r.json.manque + ' question(s) : ' + (r.json.lienEnvoye ? 'un lien neuf est parti par e-mail.' : 'aucune adresse, envoie-lui un lien.'))
        : quoi === 'lien' ? 'Lien neuf envoyé par e-mail. L\'ancien ne marche plus.'
        : 'Le rapport repart : PDF et e-mail dans les dix minutes.';
      return appelDepannage({ action: 'depanner_etat', id: id }).then(function (e) {
        if (e.statut === 200) dessineDepannage(e.json);
        msgDepannage(t, 'ok');
      });
    }).catch(function (e) {
      btn.disabled = false;
      desarmerDep(btn);
      msgDepannage(e && e.message ? e.message : 'Erreur réseau.', 'erreur');
    });
  }
  function suppressionConfirmeeDep(btn) {
    var arme = Number(btn.getAttribute('data-arme') || 0);
    if (arme) return Date.now() - arme > 400;
    btn.setAttribute('data-arme', String(Date.now()));
    btn.classList.add('est-arme');
    btn.textContent = 'Confirmer : ' + btn.getAttribute('data-dep-libelle');
    clearTimeout(btn._desarme);
    btn._desarme = setTimeout(function () { desarmerDep(btn); }, 5000);
    return false;
  }
  function desarmerDep(btn) {
    clearTimeout(btn._desarme);
    btn.removeAttribute('data-arme');
    btn.classList.remove('est-arme');
    btn.textContent = btn.getAttribute('data-dep-libelle');
  }

  function eurosBilan(centimes) {
    return ((Number(centimes) || 0) / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  }
  function nombreBilan(n) { return (Number(n) || 0).toLocaleString('fr-FR'); }
  // Une part en pour cent, avec une décimale sous 10 % (une conversion de
  // 1,4 % ne doit pas s'afficher 1 %).
  function partBilan(a, b) {
    if (!b) return '—';
    var p = (a / b) * 100;
    return (p < 10 ? (Math.round(p * 10) / 10).toLocaleString('fr-FR') : String(Math.round(p))) + ' %';
  }
  function dureeBilan(minutes) {
    if (minutes === null || minutes === undefined || isNaN(minutes)) return '—';
    var m = Math.round(Number(minutes));
    if (m < 60) return m + ' min';
    var h = m / 60;
    if (h < 48) return (Math.round(h * 10) / 10).toLocaleString('fr-FR') + ' h';
    return (Math.round((h / 24) * 10) / 10).toLocaleString('fr-FR') + ' j';
  }
  function dateBilan(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return isNaN(d) ? '—' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  function ligneEtapeBilan(nom, aide, n, base, avant, couleur) {
    var part = base ? Math.min(100, (n / base) * 100) : 0;
    return '<div class="bil-etape"><span class="bil-etape-nom">' + esc(nom) + (aide ? '<small>' + esc(aide) + '</small>' : '') + '</span>' +
      '<span class="bil-barre" style="--part:' + part.toFixed(1) + '%;--barre:' + couleur + '"><span></span></span>' +
      '<span class="bil-etape-n">' + nombreBilan(n) + '</span>' +
      '<span class="bil-etape-pct">' + (avant === null ? '' : partBilan(n, avant)) + '</span></div>';
  }
  function renderBilanLegende(couches) {
    var el = document.getElementById('admin-bilan-legende');
    if (!el) return;
    el.innerHTML = couches.map(function (c) {
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
        + ' style="--leg:' + c.couleur + '" data-bilan-courbe="' + c.cle + '"'
        + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
        + '<span class="stats-leg-val">' + esc(c.legende) + '</span>'
        + '</button>';
    }).join('');
  }
  function dessineBilan() {
    if (!_bilanCouches) return;
    _bilanCouches.forEach(function (c) {
      c.visible = bilanCouchesVues[c.cle];
      c.couleur = teinte(c.teinte, c.couleur);
    });
    renderBilanLegende(_bilanCouches);
    drawChart(document.getElementById('admin-bilan-chart'), _bilanCouches, {});
  }
  // « Où en êtes-vous ? » au départ seul(e), et ce que les célibataires
  // voudraient dans une évaluation pour eux (25 octobre 2026, migration
  // 20261025140000, get_bilan_celib par admin-stats). Sa propre lecture : si
  // la migration manque, le reste de l'onglet s'affiche quand même.
  var SUJETS_CELIB_ADMIN = {
    point: 'Savoir où j\'en suis dans ma vie amoureuse',
    schemas: 'Comprendre ce qui se répète dans mes histoires',
    profil: 'Savoir quel genre de personne me correspond',
    blocages: 'Comprendre ce qui me bloque pour rencontrer quelqu\'un',
    rencontres: 'Mieux m\'y prendre pour faire des rencontres',
    rupture: 'Tourner la page après une rupture',
    envie: 'Savoir ce que je veux vraiment : une histoire sérieuse ou pas',
    confiance: 'Reprendre confiance en moi en amour'
  };
  function loadBilanCelib() {
    var el = document.getElementById('admin-bilan-celib');
    if (!el) return;
    el.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>';
    statsRpc('get_bilan_celib', { p_jours: bilanJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !d.statuts) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      var st = d.statuts || {};
      var couple = Number(st.couple) || 0, complique = Number(st.complique) || 0, celib = Number(st.celib) || 0;
      var tous = couple + complique + celib;
      var tuiles = [[couple, 'En couple'], [complique, 'C\'est compliqué'], [celib, 'Célibataire']];
      var html = tous
        ? '<div class="bil-faits">' + tuiles.map(function (t) {
          return '<div class="bil-fait"><div class="bil-fait-n">' + nombreBilan(t[0]) + ' <small>' + partBilan(t[0], tous) + '</small></div><div class="bil-fait-l">' + esc(t[1]) + '</div></div>';
        }).join('') + '</div>'
        : '<p class="bil-vide">Personne n\'a encore répondu à «\u00a0Où en êtes-vous\u00a0?\u00a0» sur la période.</p>';
      var reponses = Number(d.reponses) || 0;
      html += '<p class="bil-fait-l">Ce qui intéresserait les célibataires : ' + nombreBilan(reponses) + ' réponse' + (reponses > 1 ? 's' : '') +
        ' sur la période, ' + nombreBilan(d.avec_email) + ' avec une adresse · ' + nombreBilan(d.liste_attente) + ' adresse' + (Number(d.liste_attente) > 1 ? 's' : '') + ' en liste d\'attente, toutes périodes</p>';
      // D'où viennent les réponses (4 novembre 2026) : le départ seul(e) de
      // l'évaluation, ou la carte d'un test célibataire ; et la situation
      // choisie sur la carte.
      var sources = d.sources || {};
      var deLaCarte = Object.keys(sources).filter(function (k) { return k !== 'evaluation'; }).reduce(function (a, k) { return a + (Number(sources[k]) || 0); }, 0);
      if (reponses) {
        html += '<p class="bil-note-etapes">' + nombreBilan(sources.evaluation) + ' venue' + (Number(sources.evaluation) > 1 ? 's' : '') + ' du départ seul(e) de l\'évaluation, ' +
          nombreBilan(deLaCarte) + ' de la carte des tests célibataires (détail par test plus bas).</p>';
      }
      var situations = d.situations || {};
      var SITUATIONS_ADMIN = [['jamais', 'Jamais été en couple'], ['rupture', 'Rupture il y a moins d\'un an'], ['repete', 'Des histoires qui se répètent'], ['autre', 'Aucune de ces situations']];
      var totSit = SITUATIONS_ADMIN.reduce(function (a, s) { return a + (Number(situations[s[0]]) || 0); }, 0);
      if (totSit) {
        html += '<p class="bil-fait-l">Leur situation (carte des tests célibataires)</p>' + SITUATIONS_ADMIN.map(function (s) {
          return ligneEtapeBilan(s[1], '', Number(situations[s[0]]) || 0, totSit, totSit, 'var(--adm-s-vues)');
        }).join('');
        html += '<p class="bil-fait-l">Ce qui les intéresserait</p>';
      }
      var interets = d.interets || [];
      html += reponses && interets.length
        ? interets.map(function (i) {
          return ligneEtapeBilan(SUJETS_CELIB_ADMIN[i.id] || i.id, '', Number(i.n) || 0, reponses, reponses, 'var(--adm-s-lances)');
        }).join('')
        : '<p class="bil-vide">Aucune réponse de célibataire sur la période.</p>';
      var autres = d.autres || [];
      if (autres.length) {
        html += '<p class="bil-fait-l">Leurs autres idées</p><div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Idée</th><th>Langue</th><th>Le</th></tr></thead><tbody>' +
          autres.map(function (a) { return '<tr><td class="bil-gauche adm-texte">' + esc(a.texte || '') + '</td><td>' + esc(a.lang || '') + '</td><td>' + esc(dateBilan(a.le)) + '</td></tr>'; }).join('') +
          '</tbody></table></div>';
      }
      el.innerHTML = html;
    }).catch(function (e) {
      el.innerHTML = '<p class="text-center text-muted-foreground py-6">Ces chiffres ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261025140000 est-elle appliquée, et admin-stats déployée avec get_bilan_celib ?</p>';
    });
  }
  // « Le point sur ma relation », le seul(e) depuis le 4 novembre 2026
  // (get_bilan_point par admin-stats, migration 20261104120000) : son
  // entonnoir, les parties où l'on s'arrête, les trois réponses du départ et
  // ce que dit le rapport, comptés une fois par évaluation ; et la carte
  // « bilan célibataire » des tests célibataires, page par page. Sa propre
  // lecture : si la fonction manque, le reste de l'onglet s'affiche quand même.
  var POINT_PARTIES_ADMIN = [
    ['depart', 'Pour commencer'], ['climat', 'Comment vous allez'], ['besoins', 'Ce dont vous avez besoin'],
    ['disputes', 'Vos disputes'], ['securite', 'Vous sentir en sécurité'], ['equilibre', 'Qui fait quoi'],
    ['attachement', 'Votre façon d\'aimer'], ['avenir', 'Ce qui vous retient'], ['parler', 'Pour en parler']
  ];
  var POINT_LIBELLES = {
    point_motif: { titre: 'Pourquoi seul(e) (première question)', cles: { refuse: 'Son ou sa partenaire ne veut pas', nose: 'N\'ose pas le lui proposer', clair: 'Y voir clair pour soi d\'abord', partir: 'Se demande s\'il faut rester', parler: 'Préparer une conversation importante', curieux: 'Par curiosité' } },
    point_priorite: { titre: 'Ce qu\'ils cherchent', cles: { etat: 'Où j\'en suis', probleme: 'Ce qui ne va pas, et pourquoi', decision: 'Rester ou partir', parler: 'Comment en parler' } },
    point_duree: { titre: 'Ensemble depuis', cles: { moins1: 'Moins d\'un an', un3: 'Un à trois ans', trois10: 'Trois à dix ans', plus10: 'Plus de dix ans' } },
    point_etat: { titre: 'État de la relation (rapport)', cles: { epanouie: 'Épanouie', solide: 'Solide', fragile: 'Fragile', securite: 'Sécurité d\'abord' } },
    point_attachement: { titre: 'Attachement (rapport)', cles: { secure: 'Sécure', anxieux: 'Anxieux', evitant: 'Évitant', craintif: 'Craintif' } },
    point_engagement: { titre: 'Engagement (rapport)', cles: { epanoui: 'Engagé(e), et bien', attache: 'Retenu(e) par ce qui est construit', hesitant: 'Partagé(e)', eloigne: 'Prend de la distance' } },
    point_securite: { titre: 'Sécurité (rapport)', cles: { aucune: 'Rien de signalé', vigilance: 'Vigilance', alerte: 'Alerte : les numéros d\'aide ouvrent le rapport' } }
  };
  var CELIB_PAGES_ADMIN = (typeof window !== 'undefined' && Array.isArray(window.__QC_CELIB_PAGES)) ? window.__QC_CELIB_PAGES : [];
  function nomPageCelib(cle) {
    for (var i = 0; i < CELIB_PAGES_ADMIN.length; i++) if (CELIB_PAGES_ADMIN[i].cle === cle || CELIB_PAGES_ADMIN[i].id === cle) return CELIB_PAGES_ADMIN[i].nom;
    return cle;
  }
  // Une répartition (les clés d'un événement du point) : chaque barre en part
  // du total de l'événement.
  function repartitionPoint(cles, ev) {
    var lib = POINT_LIBELLES[ev];
    var parCle = (cles && cles[ev]) || {};
    var total = Object.keys(lib.cles).reduce(function (a, k) { return a + (Number(parCle[k]) || 0); }, 0);
    var html = '<div class="bil-colonne"><h3 class="bil-colonne-titre">' + esc(lib.titre) + '</h3>';
    if (!total) return html + '<p class="bil-vide">Rien sur la période.</p></div>';
    html += Object.keys(lib.cles).map(function (k) {
      return ligneEtapeBilan(lib.cles[k], '', Number(parCle[k]) || 0, total, total, k === 'alerte' || k === 'securite' ? 'var(--adm-bad, #c43d3f)' : 'var(--adm-s-lances)');
    }).join('');
    if (ev === 'point_securite' && Number(parCle.refus)) {
      html += '<p class="bil-note-etapes">Dont ' + nombreBilan(parCle.refus) + ' qui ont préféré ne pas répondre à une question de cette partie.</p>';
    }
    return html + '</div>';
  }
  function loadBilanPoint() {
    var el = document.getElementById('admin-bilan-point');
    var carte = document.getElementById('admin-bilan-carte-celib');
    if (!el && !carte) return;
    [el, carte].forEach(function (x) { if (x) x.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>'; });
    statsRpc('get_bilan_point', { p_jours: bilanJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.serie)) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      var t = {};
      ['departs', 'crees', 'commences', 'emails_vus', 'finis', 'offres_vues', 'cases_manquantes', 'paiements_ouverts', 'payes', 'revenu']
        .forEach(function (k) { t[k] = d.serie.reduce(function (a, j) { return a + (Number(j[k]) || 0); }, 0); });
      var cles = d.cles || {};
      if (el) {
        var faits = [
          [t.crees, 'évaluation' + (t.crees > 1 ? 's' : '') + ' créée' + (t.crees > 1 ? 's' : ''), partBilan(t.crees, t.departs) + ' des formulaires'],
          [t.finis, 'au bout de leurs réponses', partBilan(t.finis, t.crees) + ' des créées'],
          [t.payes, 'vente' + (t.payes > 1 ? 's' : '') + ' · ' + eurosBilan(t.revenu), partBilan(t.payes, t.finis) + ' des finies'],
          [t.paiements_ouverts, 'page' + (t.paiements_ouverts > 1 ? 's' : '') + ' Stripe ouverte' + (t.paiements_ouverts > 1 ? 's' : ''), partBilan(t.paiements_ouverts, t.offres_vues) + ' des écrans « prêt »']
        ];
        var html = '<div class="bil-faits">' + faits.map(function (f) {
          return '<div class="bil-fait"><div class="bil-fait-n">' + nombreBilan(f[0]) + ' <small>' + esc(f[2]) + '</small></div><div class="bil-fait-l">' + esc(f[1]) + '</div></div>';
        }).join('') + '</div>';
        var couleurs = ['var(--adm-s-vues)', 'var(--adm-s-lances)', 'var(--adm-s-finis)', 'var(--adm-s-lances)', 'var(--adm-s-finis)', 'var(--adm-s-taux)', 'var(--adm-s-taux)', 'var(--adm-s-ventes)'];
        var etapes = [
          ['Formulaire ouvert', '', t.departs],
          ['Évaluation créée', '', t.crees],
          ['A commencé', '', t.commences],
          ['Écran de l\'adresse', '', t.emails_vus],
          ['A fini', '', t.finis],
          ['Écran « prêt » vu', '', t.offres_vues],
          ['Page Stripe ouverte', '', t.paiements_ouverts],
          ['Rapport payé', '', t.payes]
        ];
        // Les parties, dans l'ordre des questions : entrées (au moins une
        // réponse) et finies (toutes).
        var entrees = cles.point_partie_entree || {}, finies = cles.point_partie_finie || {};
        var lignesParties = POINT_PARTIES_ADMIN.map(function (p) {
          var e = Number(entrees[p[0]]) || 0, f = Number(finies[p[0]]) || 0;
          var perte = e ? Math.round(((e - f) / e) * 100) : 0;
          return '<tr><td class="bil-gauche">' + esc(p[1]) + '</td><td>' + nombreBilan(e) + '</td><td>' + nombreBilan(f) + '</td>' +
            '<td class="' + (perte >= 20 ? 'bil-alerte' : '') + '">' + (e ? perte + ' %' : '—') + '</td></tr>';
        }).join('');
        var erreurs = cles.depart_erreur_point || {};
        var listeErreurs = Object.keys(erreurs).filter(function (k) { return Number(erreurs[k]); });
        var notes = ['Depuis l\'ouverture : ' + nombreBilan(d.total_payes) + ' · ' + eurosBilan(d.total_revenu)];
        if (listeErreurs.length) notes.push('Erreurs au départ : ' + listeErreurs.map(function (k) { return nombreBilan(erreurs[k]) + ' ' + (CAUSES_DEPART_BILAN[k] || k); }).join(', '));
        if (t.cases_manquantes) notes.push('« Débloquer » sans la case : ' + nombreBilan(t.cases_manquantes));
        // D'où viennent les points (4 novembre 2026 au soir) : l'encart sous
        // le verdict (resultat-<id>), la bannière du bas (bas-<id>), l'accueil,
        // un article ou la page de vente elle-même (direct, menu...), avec les
        // clics « seul(e) » et ce qui en sort.
        var sources = (Array.isArray(d.sources) ? d.sources : []).filter(function (x) { return Number(x.crees) || Number(x.ctas); });
        var tableSources = sources.length
          ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Source</th><th>Clics seul(e)</th><th>Créés</th><th>Finis</th><th>Payés</th><th>Revenu</th></tr></thead><tbody>' +
            sources.map(function (x) {
              return '<tr><td class="bil-gauche">' + esc(libelleSourceBilan(x.src)) + '</td><td>' + nombreBilan(x.ctas) + '</td><td>' + nombreBilan(x.crees) + '</td><td>' +
                nombreBilan(x.finis) + '</td><td>' + nombreBilan(x.payes) + '</td><td>' + eurosBilan(x.revenu) + '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : '<p class="bil-vide">Aucun point créé ni clic « seul(e) » pendant la période.</p>';
        html += '<div class="bil-colonnes">' + colonneEtapesBilan('L\'entonnoir', etapes, couleurs) +
          '<div class="bil-colonne"><h3 class="bil-colonne-titre">Où ils s\'arrêtent</h3>' +
          '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Partie</th><th>Entrés</th><th>Finis</th><th>Perte</th></tr></thead><tbody>' + lignesParties + '</tbody></table></div></div></div>' +
          '<ul class="bil-faits-etapes">' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
          '<p class="bil-fait-l">D\'où ils viennent</p>' + tableSources +
          '<details class="bil-replie"><summary>Réponses du départ et profils des rapports</summary>' +
          '<div class="bil-colonnes">' + ['point_motif', 'point_priorite', 'point_duree', 'point_etat', 'point_attachement', 'point_engagement', 'point_securite']
            .map(function (ev) { return repartitionPoint(cles, ev); }).join('') + '</div></details>';
        el.innerHTML = html;
      }
      if (carte) {
        var parPage = {};
        (d.carte_celib || []).forEach(function (x) { parPage[x.page] = x; });
        var pages = CELIB_PAGES_ADMIN.map(function (p) { return p.cle; });
        Object.keys(parPage).forEach(function (k) { if (pages.indexOf(k) < 0) pages.push(k); });
        var lignes = pages.map(function (k) {
          var x = parPage[k] || {};
          return { cle: k, vues: Number(x.vues) || 0, clics: Number(x.clics) || 0, reponses: Number(x.reponses) || 0, emails: Number(x.emails) || 0 };
        }).sort(function (a, b) { return b.vues - a.vues || b.reponses - a.reponses || String(nomPageCelib(a.cle)).localeCompare(String(nomPageCelib(b.cle)), 'fr'); });
        var tot = lignes.reduce(function (a, l) { a.vues += l.vues; a.clics += l.clics; a.reponses += l.reponses; a.emails += l.emails; return a; }, { vues: 0, clics: 0, reponses: 0, emails: 0 });
        var ligne = function (nom, l, classe) {
          return '<tr' + (classe ? ' class="' + classe + '"' : '') + '><td class="bil-gauche">' + esc(nom) + '</td><td>' + nombreBilan(l.vues) + '</td><td>' + nombreBilan(l.clics) + '</td><td class="adm-petit">' + partBilan(l.clics, l.vues) + '</td>' +
            '<td>' + nombreBilan(l.reponses) + '</td><td class="adm-petit">' + partBilan(l.reponses, l.vues) + '</td><td>' + nombreBilan(l.emails) + '</td></tr>';
        };
        carte.innerHTML = tot.vues || tot.reponses
          ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Test</th><th>Vues</th><th>Clics</th><th>% vues</th><th>Réponses</th><th>% vues</th><th>Adresses</th></tr></thead><tbody>' +
            lignes.map(function (l) { return ligne(nomPageCelib(l.cle), l); }).join('') + ligne('Total', tot, 'adm-table-total') + '</tbody></table></div>'
          : '<p class="bil-vide">La carte n\'a encore été vue sur aucun test célibataire pendant la période.</p>';
      }
    }).catch(function (e) {
      var msg = '<p class="text-center text-muted-foreground py-6">Ces chiffres ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261104120000 est-elle appliquée, et admin-stats déployée avec get_bilan_point ?</p>';
      [el, carte].forEach(function (x) { if (x) x.innerHTML = msg; });
    });
  }
  // L'offre personnelle (30 novembre 2026 : get_bilan_offres par
  // admin-stats, migration 20261130120000) : sa propre lecture, comme le
  // point ; sans la fonction, le reste de l'onglet s'affiche quand même.
  var OFFRE_FORMULES_ADMIN = [['duo', 'À deux'], ['point', 'Le point'], ['solo', 'Seul(e), avant le point']];
  function loadBilanOffre() {
    var el = document.getElementById('admin-bilan-offre');
    if (!el) return;
    el.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>';
    statsRpc('get_bilan_offres', { p_jours: bilanJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.lignes)) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      var ev = {};
      d.lignes.forEach(function (l) {
        var e = ev[l.evenement] || (ev[l.evenement] = { n: 0, montant: 0, nTotal: 0, montantTotal: 0, cles: {} });
        e.n += Number(l.n) || 0;
        e.montant += Number(l.montant) || 0;
        e.nTotal += Number(l.n_total) || 0;
        e.montantTotal += Number(l.montant_total) || 0;
        e.cles[l.cle] = { n: Number(l.n) || 0, montant: Number(l.montant) || 0 };
      });
      var v = function (nom) { return ev[nom] || { n: 0, montant: 0, nTotal: 0, montantTotal: 0, cles: {} }; };
      // Depuis le 4 décembre 2026, l'offre s'ouvre sur la page au retour
      // (offre_ouverte) ; l'e-mail (offre_envoyee) ne part plus qu'aux cases
      // cochées avant ce jour-là.
      var accords = v('offre_accord'), ouvertes = v('offre_ouverte'), offres = v('offre_envoyee'), payees = v('offre_payee');
      var vues = v('offre_perso_vue').n;
      var toutes = ouvertes.n + offres.n;
      if (!accords.nTotal && !ouvertes.nTotal && !offres.nTotal && !payees.nTotal) {
        el.innerHTML = '<p class="bil-vide">Aucune offre pour l\'instant.</p>';
        return;
      }
      var faits = [
        [toutes, 'offre' + (toutes > 1 ? 's' : '') + ' ouverte' + (toutes > 1 ? 's' : ''), offres.n ? 'dont ' + nombreBilan(offres.n) + ' par e-mail' : ''],
        [vues, 'écran' + (vues > 1 ? 's' : '') + ' « prêt » vu' + (vues > 1 ? 's' : '') + ' pendant l\'offre', ''],
        [payees.n, 'vente' + (payees.n > 1 ? 's' : '') + ' · ' + eurosBilan(payees.montant), toutes ? partBilan(payees.n, toutes) + ' des offres' : '']
      ];
      var html = '<div class="bil-faits">' + faits.map(function (f) {
        return '<div class="bil-fait"><div class="bil-fait-n">' + nombreBilan(f[0]) + (f[2] ? ' <small>' + esc(f[2]) + '</small>' : '') + '</div><div class="bil-fait-l">' + esc(f[1]) + '</div></div>';
      }).join('') + '</div>';
      var lignes = OFFRE_FORMULES_ADMIN.filter(function (f) {
        return ouvertes.cles[f[0]] || offres.cles[f[0]] || payees.cles[f[0]];
      }).map(function (f) {
        var c = function (e) { return (e.cles[f[0]] || { n: 0, montant: 0 }); };
        return '<tr><td class="bil-gauche">' + esc(f[1]) + '</td><td>' + nombreBilan(c(ouvertes).n) + '</td><td>' + nombreBilan(c(offres).n) + '</td><td>' +
          nombreBilan(c(payees).n) + '</td><td>' + eurosBilan(c(payees).montant) + '</td></tr>';
      }).join('');
      if (lignes) {
        html += '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Formule</th><th>Au retour</th><th>Par e-mail</th><th>Ventes</th><th>Revenu</th></tr></thead><tbody>' + lignes + '</tbody></table></div>';
      }
      var toutesTotal = ouvertes.nTotal + offres.nTotal;
      html += '<ul class="bil-faits-etapes"><li>' + esc('Depuis le début : ' + nombreBilan(toutesTotal) + ' offre' + (toutesTotal > 1 ? 's' : '') + ', ' +
        nombreBilan(payees.nTotal) + ' vente' + (payees.nTotal > 1 ? 's' : '') + ' · ' + eurosBilan(payees.montantTotal) +
        (accords.nTotal ? ' · ' + nombreBilan(accords.nTotal) + ' case' + (accords.nTotal > 1 ? 's' : '') + ' cochée' + (accords.nTotal > 1 ? 's' : '') + ' jusqu\'au 4 décembre' : '')) + '</li></ul>';
      el.innerHTML = html;
    }).catch(function (e) {
      el.innerHTML = '<p class="text-center text-muted-foreground py-6">Ces chiffres ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261130120000 est-elle appliquée, et admin-stats déployée avec get_bilan_offres ?</p>';
    });
  }
  function loadBilan() {
    var ids = ['admin-bilan-entonnoir', 'admin-bilan-domaines', 'admin-bilan-sources', 'admin-bilan-delais', 'admin-bilan-attente', 'admin-bilan-list'];
    ids.forEach(function (id) { var e = document.getElementById(id); if (e) e.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>'; });
    var ecrit = function (id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; };
    var place = function (id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; };
    document.querySelectorAll('#admin-bilan-periode [data-bilan-jours]').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.bilanJours) === bilanJours);
    });
    drawChart(document.getElementById('admin-bilan-chart'), [], { loading: true });
    var celib = document.getElementById('admin-bilan-celib-details');
    if (celib && celib.open) loadBilanCelib();
    loadBilanPoint();
    loadBilanOffre();
    statsRpc('get_bilan_tableau', { p_jours: bilanJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.serie)) {
        throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      }
      var serie = d.serie;
      var tot = {};
      ['vues', 'ctas', 'crees', 'crees_solo', 'rejoints', 'finis_a', 'finis_b', 'deux_finis', 'paiements_ouverts', 'payes', 'payes_solo', 'revenu']
        .forEach(function (k) { tot[k] = serie.reduce(function (a, j) { return a + (Number(j[k]) || 0); }, 0); });

      // Les quatre tuiles.
      ecrit('admin-bilan-vues', nombreBilan(tot.vues));
      ecrit('admin-bilan-vues-sub', nombreBilan(tot.ctas) + ' clics sur «\u00a0Commencer\u00a0»');
      ecrit('admin-bilan-crees', nombreBilan(tot.crees));
      // Depuis le 19 octobre 2026, une évaluation peut se faire seul(e) :
      // crees_solo et payes_solo sont dans la série, modes compte les deux
      // façons depuis l'ouverture.
      ecrit('admin-bilan-crees-sub', nombreBilan(tot.crees_solo) + ' seul(e)');
      ecrit('admin-bilan-payes', nombreBilan(tot.payes));
      // Ce qui a été payé, sans ligne de remboursement (29 novembre 2026,
      // Thomas : « Je rembourse rien les gens mettent fin à leur droit de
      // rétractation ! »), comme l'onglet « Revenus globaux ».
      ecrit('admin-bilan-ca', eurosBilan(tot.revenu));
      ecrit('admin-bilan-total', 'Depuis l\'ouverture : ' + nombreBilan(d.total_payes) + ' · ' + eurosBilan(d.total_revenu));
      ecrit('admin-bilan-conversion', partBilan(tot.payes, tot.vues));
      ecrit('admin-bilan-conversion-sub', partBilan(tot.payes, tot.crees) + ' des évaluations démarrées');

      // La courbe des ventes.
      // Trois courbes sur le même axe : les ventes seules par défaut, les
      // démarrés et les visites d'un clic sur leur vignette (ils écraseraient
      // sinon la courbe des ventes).
      var points = { payes: [], crees: [], vues: [] };
      serie.forEach(function (j) {
        var dt = new Date(String(j.jour) + 'T12:00:00');
        var label = dt.getDate() + '/' + (dt.getMonth() + 1);
        points.payes.push({ date: dt, label: label, total: Number(j.payes) || 0 });
        points.crees.push({ date: dt, label: label, total: Number(j.crees) || 0 });
        points.vues.push({ date: dt, label: label, total: Number(j.vues) || 0 });
      });
      _bilanCouches = [
        { cle: 'payes', teinte: 'ventes', nom: 'Ventes', couleur: '#16A34A', axe: 'gauche', unite: '', legende: nombreBilan(tot.payes) + ' · ' + eurosBilan(tot.revenu) },
        { cle: 'crees', teinte: 'lances', nom: 'Évaluations démarrées', couleur: '#3B82F6', axe: 'gauche', unite: '', legende: nombreBilan(tot.crees) },
        { cle: 'vues', teinte: 'vues', nom: 'Visites de la page', couleur: '#0EA5E9', axe: 'gauche', unite: '', legende: nombreBilan(tot.vues) }
      ].map(function (c) { c.points = points[c.cle]; c.total = null; return c; });
      dessineBilan();

      // L'entonnoir, à deux et seul(e), depuis le nouveau départ.
      var serieEtapes = serie.filter(function (j) { return String(j.jour) >= DEBUT_ETAPES_BILAN; });
      var et = {};
      CLES_ETAPES_BILAN.concat(['vues']).forEach(function (k) { et[k] = serieEtapes.reduce(function (a, j) { return a + (Number(j[k]) || 0); }, 0); });
      // Un compte `_solo` s'ajoute toujours à son compte de base : à deux = base - seul(e).
      var aDeux = function (k) { return Math.max(0, et[k] - (et[k + '_solo'] || 0)); };
      // Depuis le 25 octobre 2026, la situation se donne au fil des domaines :
      // la première clé arrive après le premier domaine (« Le temps à deux »),
      // donc après la première réponse.
      var cDeux = ['var(--adm-s-vues)', 'var(--adm-s-vues)', 'var(--adm-s-lances)', 'var(--adm-s-finis)', 'var(--adm-s-lances)', 'var(--adm-s-lances)', 'var(--adm-s-finis)',
        'var(--adm-s-lances)', 'var(--adm-s-lances)', 'var(--adm-s-finis)', 'var(--adm-s-finis)', 'var(--adm-s-taux)', 'var(--adm-s-taux)', 'var(--adm-s-ventes)'];
      // Depuis le 25 octobre 2026, l'adresse se donne au départ : l'écran de
      // l'adresse à la fin ne concerne plus que les évaluations créées sans
      // elle, son compte est sous l'entonnoir.
      var duo = [
        ['Clic sur «\u00a0Commencer\u00a0»', '', aDeux('ctas')],
        ['Écran de départ vu', '', aDeux('departs')],
        ['Évaluation créée', '', aDeux('crees')],
        ['Le créateur a commencé', '', aDeux('commences_a')],
        ['Situation ouverte', '', aDeux('situations_vues')],
        ['Situation commencée', '', aDeux('situations')],
        ['Le créateur a fini', '', aDeux('finis_a')],
        ['Invitation ouverte', '', et.invitations_vues, 2],
        ['Le partenaire a rejoint', '', et.rejoints],
        ['Le partenaire a commencé', '', et.commences_b],
        ['Le partenaire a fini', '', et.finis_b],
        ['Offre vue', '', aDeux('offres_vues')],
        ['Paiement ouvert', '', aDeux('paiements_ouverts')],
        ['Rapport payé', '', aDeux('payes')]
      ];
      var cSolo = ['var(--adm-s-vues)', 'var(--adm-s-vues)', 'var(--adm-s-lances)', 'var(--adm-s-finis)', 'var(--adm-s-lances)', 'var(--adm-s-lances)', 'var(--adm-s-finis)', 'var(--adm-s-taux)', 'var(--adm-s-taux)', 'var(--adm-s-ventes)'];
      var solo = [
        ['Clic sur «\u00a0Commencer\u00a0»', '', et.ctas_solo],
        ['Écran de départ vu', '', et.departs_solo],
        ['Évaluation créée', '', et.crees_solo],
        ['A commencé', '', et.commences_a_solo],
        ['Situation ouverte', '', et.situations_vues_solo],
        ['Situation commencée', '', et.situations_solo],
        ['A fini', '', et.finis_a_solo],
        ['Offre vue', '', et.offres_vues_solo],
        ['Paiement ouvert', '', et.paiements_ouverts_solo],
        ['Rapport payé', '', et.payes_solo]
      ];
      var erreursDepart = (d.erreurs_depart || []).filter(function (x) { return Number(x.n); });
      // Deux faits sous les colonnes, seulement quand il y a quelque chose.
      var faitsEtapes = [];
      if (erreursDepart.length) faitsEtapes.push('Erreurs au départ : ' + erreursDepart.map(function (x) { return nombreBilan(x.n) + ' ' + (CAUSES_DEPART_BILAN[x.cause] || x.cause); }).join(', '));
      var sansCase = aDeux('cases_manquantes') + (et.cases_manquantes_solo || 0);
      if (sansCase) faitsEtapes.push('« Débloquer » sans la case : ' + nombreBilan(sansCase));
      place('admin-bilan-entonnoir', serieEtapes.length
        ? '<div class="bil-colonnes">' + colonneEtapesBilan('À deux', duo, cDeux) + colonneEtapesBilan('Seul(e)', solo, cSolo) + '</div>' +
          (faitsEtapes.length ? '<ul class="bil-faits-etapes">' + faitsEtapes.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '')
        : '<p class="bil-vide">Rien sur la période.</p>');

      // Les domaines, dans l'ordre des questions.
      var parDom = {};
      (d.domaines || []).forEach(function (x) { parDom[x.domaine] = x; });
      var arrets = {}, arretsSolo = {};
      (d.arrets || []).forEach(function (x) { arrets[x.etape] = Number(x.n) || 0; arretsSolo[x.etape] = Number(x.solo) || 0; });
      var maxEntres = 0;
      BILAN_DOMAINES.forEach(function (dm) { var x = parDom[dm[0]]; if (x && Number(x.entres) > maxEntres) maxEntres = Number(x.entres); });
      var lignesDom = BILAN_DOMAINES.map(function (dm) {
        var x = parDom[dm[0]] || { entres: 0, finis: 0 };
        var e = Number(x.entres) || 0, f = Number(x.finis) || 0, a = arrets[dm[0]] || 0;
        var perte = e ? Math.round(((e - f) / e) * 100) : 0;
        return '<tr><td class="bil-gauche">' + esc(dm[1]) + '</td><td>' + nombreBilan(e) + '</td><td>' + nombreBilan(f) + '</td>' +
          '<td class="' + (perte >= 20 ? 'bil-alerte' : '') + '">' + (e ? perte + ' %' : '—') + '</td><td class="' + (a ? 'bil-alerte' : '') + '">' + (a || '') + '</td></tr>';
      }).join('');
      var autresArrets = Object.keys(arrets).filter(function (k) { return !BILAN_DOMAINES.some(function (dm) { return dm[0] === k; }); });
      place('admin-bilan-domaines', maxEntres || autresArrets.length
        ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Domaine</th><th>Entrés</th><th>Finis</th><th>Laissés en cours</th><th>Bloqués</th></tr></thead><tbody>' + lignesDom + '</tbody></table></div>' +
          (autresArrets.length ? '<p class="bil-vide">Autres arrêts : ' + autresArrets.map(function (k) {
            return esc(ARRETS_HORS_DOMAINES[k] || k) + ' (' + arrets[k] + (arretsSolo[k] ? ', dont ' + arretsSolo[k] + ' seul(e)' : '') + ')';
          }).join(', ') + '</p>' : '')
        : '<p class="bil-vide">Personne n\'a encore répondu sur la période.</p>');

      // Les sources.
      var sources = (d.sources || []).slice();
      place('admin-bilan-sources', sources.length
        ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Source</th><th>Visites</th><th>Commencer</th><th>Créés</th><th>Finis à deux</th><th>Ventes</th><th>CA</th><th>Conversion</th></tr></thead><tbody>' +
          sources.map(function (x) {
            return '<tr><td class="bil-gauche">' + esc(libelleSourceBilan(x.src)) + '</td><td>' + nombreBilan(x.vues) + '</td><td>' + nombreBilan(x.ctas) + '</td><td>' + nombreBilan(x.crees) + '</td><td>' +
              nombreBilan(x.deux_finis) + '</td><td>' + nombreBilan(x.payes) + '</td><td>' + (Number(x.revenu) ? eurosBilan(x.revenu) : '') + '</td><td>' + partBilan(Number(x.payes) || 0, Number(x.vues) || 0) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="bil-vide">Aucune visite sur la période.</p>');

      // Délais et rapports.
      var dl = d.delais || {};
      var rp = d.rapports || {};
      var faits = [
        [dureeBilan(dl.minutes_a), 'pour répondre à tout (premier)'],
        [dureeBilan(dl.minutes_b), 'pour répondre à tout (partenaire)'],
        [dureeBilan(dl.heures_rejoint === null || dl.heures_rejoint === undefined ? null : dl.heures_rejoint * 60), 'avant que le partenaire rejoigne'],
        [dureeBilan(dl.heures_deux_finis === null || dl.heures_deux_finis === undefined ? null : dl.heures_deux_finis * 60), 'de la création aux deux séries finies'],
        [nombreBilan(dl.payes_avant_fin) + ' / ' + nombreBilan(dl.payes), 'payés avant que les deux aient fini'],
        [nombreBilan(d.en_cours), 'évaluations en cours, toutes périodes'],
        [nombreBilan(tot.crees_solo) + ' / ' + nombreBilan(tot.crees), 'créées seul(e), sur la période']
      ];
      var etats = [['pret', 'PDF envoyés'], ['a_faire', 'À fabriquer'], ['en_cours', 'En fabrication'], ['erreur', 'En erreur']];
      var html = '<div class="bil-faits">' + faits.map(function (f) { return '<div class="bil-fait"><div class="bil-fait-n">' + esc(f[0]) + '</div><div class="bil-fait-l">' + esc(f[1]) + '</div></div>'; }).join('') + '</div>' +
        '<div class="bil-faits">' + etats.map(function (e) { return '<div class="bil-fait' + (e[0] === 'erreur' && rp.erreur ? ' bil-fait--alerte' : '') + '"><div class="bil-fait-n">' + nombreBilan(rp[e[0]]) + '</div><div class="bil-fait-l">' + esc(e[1]) + '</div></div>'; }).join('') + '</div>';
      // Les e-mails sur l'évaluation et ce qui a suivi (24 octobre 2026) : le
      // premier chiffre compte les envois, le second ce que la personne a
      // fait ensuite. Rien ne vient d'un pistage : seulement les dates de la
      // base (envoi, paiement, réponses finies).
      // Le rappel et les reprises sont arrêtés depuis le 22 novembre 2026 :
      // il ne reste que l'e-mail « rapport prêt ».
      var rl = d.rappels;
      if (rl) {
        html += '<div class="bil-faits"><div class="bil-fait"><div class="bil-fait-n">' + esc(nombreBilan(rl.prets) + ' → ' + nombreBilan(rl.prets_payes)) +
          '</div><div class="bil-fait-l">e-mails « rapport prêt » → payés ensuite</div></div></div>';
      }
      if ((d.erreurs || []).length) {
        html += '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Bilan</th><th>Essais</th><th>Le</th><th class="bil-gauche">Erreur</th></tr></thead><tbody>' +
          d.erreurs.map(function (x) { return '<tr><td class="bil-gauche">' + esc(x.id) + '</td><td>' + nombreBilan(x.essais) + '</td><td>' + esc(dateBilan(x.le)) + '</td><td class="bil-gauche bil-erreur adm-texte">' + esc(x.erreur || '') + '</td></tr>'; }).join('') +
          '</tbody></table></div>';
      }
      place('admin-bilan-delais', html);

      // Payés en attente.
      var etapeLisible = function (e) {
        if (!e) return '—';
        if (e === 'fini') return 'fini';
        if (e === 'invitation') return 'invitation pas ouverte';
        var dm = BILAN_DOMAINES.filter(function (x) { return x[0] === e; })[0];
        return dm ? dm[1] : e;
      };
      place('admin-bilan-attente', (d.attente || []).length
        ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Bilan</th><th>Payé le</th><th class="bil-gauche">E-mail</th><th>Langue</th><th class="bil-gauche">Premier</th><th class="bil-gauche">Partenaire</th><th>Dernière activité</th></tr></thead><tbody>' +
          d.attente.map(function (x) {
            return '<tr><td class="bil-gauche">' + esc(x.id) + '</td><td>' + esc(dateBilan(x.paye_le)) + '</td><td class="bil-gauche">' + esc(x.email || '') + '</td><td>' + esc(x.lang || '') + '</td><td class="bil-gauche">' +
              esc(etapeLisible(x.etape_a)) + '</td><td class="bil-gauche">' + esc(etapeLisible(x.etape_b)) + '</td><td>' + esc(dateBilan(x.maj_le)) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="bil-vide">Aucun rapport payé en attente.</p>');

      // Jour par jour.
      var cols = [['vues', 'Visites'], ['ctas', 'Commencer'], ['crees', 'Créés'], ['crees_solo', 'dont seul(e)'], ['rejoints', 'Rejoints'], ['finis_a', 'Premier fini'], ['finis_b', 'Partenaire fini'], ['deux_finis', 'Finis à deux'], ['paiements_ouverts', 'Paiements ouverts'], ['payes', 'Payés'], ['payes_solo', 'dont seul(e)']];
      var t = '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th>Jour</th>' + cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '<th>CA</th></tr></thead><tbody>';
      serie.slice().reverse().forEach(function (j) {
        t += '<tr><td>' + esc(String(j.jour)) + '</td>' + cols.map(function (c) { return '<td>' + (Number(j[c[0]]) || '') + '</td>'; }).join('') +
          '<td>' + (Number(j.revenu) ? eurosBilan(j.revenu) : '') + '</td></tr>';
      });
      t += '<tr class="adm-table-total"><td>Total</td>' + cols.map(function (c) { return '<td>' + tot[c[0]] + '</td>'; }).join('') + '<td>' + eurosBilan(tot.revenu) + '</td></tr></tbody></table></div>';
      place('admin-bilan-list', t);
    }).catch(function (e) {
      var msg = '<p class="text-center text-muted-foreground py-6">Les chiffres du bilan ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261018120000 est-elle appliquée, et admin-stats déployée avec get_bilan_tableau ?</p>';
      ids.forEach(function (id) { place(id, msg); });
      _bilanCouches = null;
      drawChart(document.getElementById('admin-bilan-chart'), [], {});
    });
  }

  // ── Livre (14 novembre 2026) ─────────────────────────────────────────────
  // La page du livre « 100 aventures à deux » (Thomas : « rajoute du tracking
  // sur la page du livre. Nombre de clics sur la page, sur le bouton Amazon
  // et d'autres trucs que tu trouves pertinents ») : get_livre_stats par
  // admin-stats (migration 20261114150000, table livre_evenements écrite par
  // js/livre.js). Les ventes ne sont pas ici : Amazon ne les dit qu'à son
  // tableau de bord du Partenariat.
  var livreJours = 30;
  var livreCouchesVues = { visites: true, clics: true };
  var _livreCouches = null;
  var LIVRE_BOUTONS = [
    ['hero', 'Bouton du haut', ''],
    ['cadeau', 'Bloc « cadeau »', ''],
    ['fin', 'Dernier appel', ''],
    ['barre', 'Barre collée', '']
  ];
  var LIVRE_SECTIONS = [
    ['principe', 'Le principe', ''],
    ['dix-ans', 'Le livre dans dix ans', ''],
    ['feuilleter', 'Feuilletez le livre', ''],
    ['budget', 'Les prix des aventures', ''],
    ['cadeau', 'Le cadeau', ''],
    ['questions', 'Les questions', ''],
    ['fin', 'Le dernier appel', '']
  ];
  // Le quatrième élément, quand il y est, ne compte que ce détail-là :
  // « carrousel » est, depuis le 14 novembre 2026 au soir, le livre qui se
  // tourne (sans détail : feuilleté à la main ; fin : jusqu'au dos à la
  // main ; auto : la lecture automatique allée jusqu'au bout).
  var LIVRE_GESTES = [
    ['carrousel', 'Livre feuilleté à la main', '', ''],
    ['carrousel', 'Feuilleté jusqu\'au dos', '', 'fin'],
    ['carrousel', 'Lecture automatique vue jusqu\'au bout', '', 'auto'],
    ['avap', 'Page avant / après glissée', ''],
    ['feuilleter', '« Feuilleter le livre » touché', ''],
    ['liste', 'Liste des 100 aventures ouverte', '']
  ];
  // Les pages ouvertes en grand (« Voir en grand » sous le livre), par le
  // nom de leur image ; escape-game vient de l'ancien carrousel.
  var LIVRE_PAGES = {
    couverture: 'La couverture',
    'a-nous-remplie': '« Ce livre est à nous », rempli',
    'comment-ca-marche': 'Comment ça marche',
    'six-familles': 'Les six familles d\'aventures',
    'liste-1': 'Les aventures 1 à 50',
    'liste-2': 'Les aventures 51 à 100',
    'nous-deux-debut': 'Nous deux, au début du livre',
    'pique-nique-remplie': 'L\'aventure 01, remplie',
    raclette: 'L\'aventure 02 (raclette)',
    bowling: 'L\'aventure 03 (bowling)',
    'aventure-100': 'L\'aventure 100',
    'escape-game': 'Une page d\'aventure (l\'escape game)',
    'aventure-libre': 'Une aventure à inventer',
    voyage: 'Le voyage 01',
    'voyage-2': 'Le voyage 02',
    'tests-quiz-couple': 'Les tests Quiz Couple',
    'tests-quiz-couple-2': 'Les tests Quiz Couple, la suite',
    palmares: 'Le palmarès',
    trophees: 'Les trophées',
    'nous-deux-fin': 'Nous deux, à la fin du livre',
    'cent-plus-tard': '« Cent aventures plus tard... »',
    'photos-en-plus': 'Les photos en plus',
    dos: 'La quatrième de couverture'
  };
  // Des libellés courts : le tableau tient dans une demi-largeur, et la
  // bulle d'aide du panneau dit ce que chacun recouvre.
  // Les langues des pages du livre (la langue de la page vue).
  var LIVRE_LANGUES = { fr: 'Français', en: 'Anglais', es: 'Espagnol', de: 'Allemand', it: 'Italien', nl: 'Néerlandais', ja: 'Japonais' };
  var LIVRE_SOURCES = {
    menu: 'Menu (ordinateur)',
    'menu-mobile': 'Menu (téléphone)',
    pied: 'Pied de page',
    // La barre collée sous le menu du téléphone (15 novembre 2026).
    bandeau: 'Barre sous le menu',
    // Les encarts de l'évaluation coupés en deux avec le livre (14 novembre 2026).
    'encart-bas': 'Encart · bas des tests', 'encart-article': 'Encart · bas des articles', 'encart-questions': 'Encart · questions de couple',
    'encart-moteur': 'Encart · sous le test', 'encart-resultat': 'Encart · sous le résultat', 'encart-score': 'Encart · sous le score', 'encart-accueil': 'Encart · accueil',
    // La carte du livre dans « Et maintenant ? » à l'écran de résultat, et
    // sur la pause des jeux sans fin (19 novembre 2026).
    'suite-score': 'Et maintenant ? · bon score', 'suite-jeu': 'Et maintenant ? · jeux et quiz',
    'suite-compteur': 'Et maintenant ? · compteur', 'suite-noces': 'Et maintenant ? · noces', 'suite-pause': 'Pause des jeux',
    // Le PS du premier e-mail du parcours, après la porte des résultats (22 novembre 2026).
    'email-e1': 'E-mail de bienvenue',
    google: 'Google', bing: 'Bing', instagram: 'Instagram', facebook: 'Facebook', pinterest: 'Pinterest', amazon: 'Amazon',
    direct: 'Direct'
  };
  function libelleSourceLivre(s) {
    s = String(s || '');
    if (LIVRE_SOURCES[s]) return LIVRE_SOURCES[s];
    if (s.indexOf('page:') === 0) return s === 'page:/' ? 'Accueil' : s.slice(5);
    return s || LIVRE_SOURCES.direct;
  }
  function renderLivreLegende(couches) {
    var el = document.getElementById('admin-livre-legende');
    if (!el) return;
    el.innerHTML = couches.map(function (c) {
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
        + ' style="--leg:' + c.couleur + '" data-livre-courbe="' + c.cle + '"'
        + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
        + '<span class="stats-leg-val">' + esc(c.legende) + '</span>'
        + '</button>';
    }).join('');
  }
  function dessineLivre() {
    if (!_livreCouches) return;
    _livreCouches.forEach(function (c) {
      c.visible = livreCouchesVues[c.cle];
      c.couleur = teinte(c.teinte, c.couleur);
    });
    renderLivreLegende(_livreCouches);
    drawChart(document.getElementById('admin-livre-chart'), _livreCouches, {});
  }
  function loadLivre() {
    var ids = ['admin-livre-boutons', 'admin-livre-sources', 'admin-livre-sections', 'admin-livre-gestes'];
    ids.forEach(function (id) { var e = document.getElementById(id); if (e) e.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>'; });
    var ecrit = function (id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; };
    var place = function (id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; };
    document.querySelectorAll('#admin-livre-periode [data-livre-jours]').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.livreJours) === livreJours);
    });
    ecrit('admin-livre-note', '');
    drawChart(document.getElementById('admin-livre-chart'), [], { loading: true });
    statsRpc('get_livre_stats', { p_jours: livreJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !d.totaux || !Array.isArray(d.serie)) {
        throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      }
      var t = d.totaux;
      var visites = Number(t.visites) || 0;
      var clics = Number(t.clics) || 0;
      var visitesClic = Number(t.visites_clic) || 0;
      var clicsJour = Number(t.clics_jour) || 0;

      // Les quatre tuiles.
      ecrit('admin-livre-visites', nombreBilan(visites));
      ecrit('admin-livre-visites-sub', nombreBilan(t.vues) + ' page' + (Number(t.vues) > 1 ? 's' : '') + ' vue' + (Number(t.vues) > 1 ? 's' : ''));
      ecrit('admin-livre-clics', nombreBilan(clics));
      ecrit('admin-livre-clics-sub', visitesClic === 0 ? 'aucune visite n\'a cliqué' : visitesClic === 1 ? '1 visite a cliqué' : nombreBilan(visitesClic) + ' visites ont cliqué');
      ecrit('admin-livre-taux', partBilan(visitesClic, visites));
      ecrit('admin-livre-jour', nombreBilan(t.visites_jour));
      ecrit('admin-livre-jour-sub', 'visite' + (Number(t.visites_jour) > 1 ? 's' : '') + ' · ' + nombreBilan(clicsJour) + ' clic' + (clicsJour > 1 ? 's' : '') + ' vers Amazon');

      // La courbe : visites et clics sur le même axe.
      // La courbe commence au premier jour mesuré, sept jours au moins : des
      // zéros avant la mise en ligne de la mesure se liraient comme des
      // journées sans visite.
      var serieL = d.serie;
      if (d.premiere) {
        var jour0 = new Date(d.premiere).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
        var debutCourbe = serieL.findIndex(function (j) { return String(j.jour) >= jour0; });
        if (debutCourbe > 0) serieL = serieL.slice(Math.min(debutCourbe, Math.max(0, serieL.length - 7)));
      }
      var points = { visites: [], clics: [] };
      serieL.forEach(function (j) {
        var dt = new Date(String(j.jour) + 'T12:00:00');
        var label = dt.getDate() + '/' + (dt.getMonth() + 1);
        points.visites.push({ date: dt, label: label, total: Number(j.visites) || 0 });
        points.clics.push({ date: dt, label: label, total: Number(j.clics) || 0 });
      });
      _livreCouches = [
        { cle: 'visites', teinte: 'visites', nom: 'Visites de la page', couleur: '#2563EB', axe: 'gauche', unite: '', legende: nombreBilan(visites) },
        { cle: 'clics', teinte: 'ventes', nom: 'Clics vers Amazon', couleur: '#18181B', axe: 'gauche', unite: '', legende: nombreBilan(clics) }
      ].map(function (c) { c.points = points[c.cle]; c.total = null; return c; });
      dessineLivre();

      var vide = '<p class="bil-vide">Aucune visite sur la période.</p>';
      var gestes = Array.isArray(d.gestes) ? d.gestes : [];
      var visitesDe = function (evenement, detail) {
        return gestes.reduce(function (a, g) {
          return a + ((g.evenement === evenement && (detail === undefined || g.detail === detail)) ? (Number(g.visites) || 0) : 0);
        }, 0);
      };

      // Les boutons « Voir sur Amazon », dans l'ordre de la page.
      var parBouton = {};
      (d.emplacements || []).forEach(function (x) { parBouton[x.emplacement || ''] = Number(x.clics) || 0; });
      var maxBouton = Math.max.apply(null, [1].concat(Object.keys(parBouton).map(function (k) { return parBouton[k]; })));
      var connus = LIVRE_BOUTONS.map(function (b) { return b[0]; });
      var lignesBoutons = LIVRE_BOUTONS.map(function (b) {
        var aideB = b[0] === 'barre' ? 'apparue dans ' + nombreBilan(visitesDe('barre')) + ' visite' + (visitesDe('barre') > 1 ? 's' : '') : '';
        return ligneEtapeBilan(b[1], aideB, parBouton[b[0]] || 0, maxBouton, clics, 'var(--adm-s-ventes)');
      }).concat(Object.keys(parBouton).filter(function (k) { return connus.indexOf(k) === -1; }).map(function (k) {
        return ligneEtapeBilan(k || 'Autre', '', parBouton[k], maxBouton, clics, 'var(--adm-s-ventes)');
      }));
      place('admin-livre-boutons', clics ? '<div class="bil-colonne">' + lignesBoutons.join('') + '</div>' : '<p class="bil-vide">Aucun clic vers Amazon sur la période.</p>');

      // D'où viennent les visites : les vingt premières sources, le reste
      // en une ligne.
      var sources = Array.isArray(d.sources) ? d.sources.slice() : [];
      var autres = sources.slice(20);
      sources = sources.slice(0, 20);
      var ligneSource = function (nom, v, vc, classe) {
        return '<tr' + (classe ? ' class="' + classe + '"' : '') + '><td class="bil-gauche adm-coupe">' + esc(nom) + '</td><td>' + nombreBilan(v) + '</td><td>' + nombreBilan(vc) + '</td><td>' + partBilan(vc, v) + '</td></tr>';
      };
      var lignesSources = sources.map(function (x) { return ligneSource(libelleSourceLivre(x.source), Number(x.visites) || 0, Number(x.visites_clic) || 0); });
      if (autres.length) {
        lignesSources.push(ligneSource('Autres (' + autres.length + ' sources)',
          autres.reduce(function (a, x) { return a + (Number(x.visites) || 0); }, 0),
          autres.reduce(function (a, x) { return a + (Number(x.visites_clic) || 0); }, 0)));
      }
      // Par langue (16 novembre 2026, la page anglaise du livre) : les visites
      // et les clics de chaque édition, dès qu'il y en a plus d'une sur la
      // période (get_livre_stats.langues, la langue de la page vue).
      var langues = Array.isArray(d.langues) ? d.langues : [];
      var htmlLangues = langues.length > 1
        ? '<div class="bil-colonne--suite"><p class="bil-colonne-titre">Par langue de la page</p><div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Langue</th><th>Visites</th><th>Ont cliqué</th><th>Taux</th></tr></thead><tbody>' +
          langues.map(function (x) {
            return ligneSource(LIVRE_LANGUES[x.lang] || x.lang || '?', Number(x.visites) || 0, Number(x.visites_clic) || 0);
          }).join('') + '</tbody></table></div></div>'
        : '';
      place('admin-livre-sources', (sources.length
        ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Source</th><th>Visites</th><th>Ont cliqué</th><th>Taux</th></tr></thead><tbody>' + lignesSources.join('') + '</tbody></table></div>'
        : vide) + htmlLangues);

      // Jusqu'où ils descendent : la part des visites qui voient chaque
      // partie arriver à l'écran, dans l'ordre de la page.
      place('admin-livre-sections', visites
        ? '<div class="bil-colonne">' + ligneEtapeBilan('Le haut de la page', '', visites, visites, visites, 'var(--adm-s-visites)') +
          LIVRE_SECTIONS.map(function (s) {
            return ligneEtapeBilan(s[1], s[2], visitesDe('section', s[0]), visites, visites, 'var(--adm-s-visites)');
          }).join('') + '</div>'
        : vide);

      // Ce qu'ils regardent : les gestes, puis les pages ouvertes en grand
      // et les questions ouvertes, les plus vues d'abord.
      var parVisites = function (a, b) { return (Number(b.visites) || 0) - (Number(a.visites) || 0); };
      var pages = gestes.filter(function (g) { return g.evenement === 'page'; }).sort(parVisites);
      var questions = gestes.filter(function (g) { return g.evenement === 'faq'; }).sort(parVisites);
      var htmlGestes = '<div class="bil-colonne">' + LIVRE_GESTES.map(function (g) {
        return ligneEtapeBilan(g[1], g[2], visitesDe(g[0], g[3]), visites, visites, 'var(--adm-s-lances)');
      }).join('') + '</div>';
      if (pages.length) {
        htmlGestes += '<div class="bil-colonne bil-colonne--suite"><p class="bil-colonne-titre">Pages du livre ouvertes en grand</p>' + pages.map(function (g) {
          return ligneEtapeBilan(LIVRE_PAGES[g.detail] || g.detail || '?', '', Number(g.visites) || 0, visites, visites, 'var(--adm-s-lances)');
        }).join('') + '</div>';
      }
      if (questions.length) {
        htmlGestes += '<div class="bil-colonne bil-colonne--suite"><p class="bil-colonne-titre">Questions ouvertes</p>' + questions.map(function (g) {
          return ligneEtapeBilan(g.detail || '?', '', Number(g.visites) || 0, visites, visites, 'var(--adm-s-lances)');
        }).join('') + '</div>';
      }
      place('admin-livre-gestes', visites ? htmlGestes : vide);

      if (!d.premiere) ecrit('admin-livre-note', 'Rien d\'enregistré pour l\'instant.');
    }).catch(function (e) {
      var msg = '<p class="text-center text-muted-foreground py-6">Les chiffres du livre ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261114150000 est-elle appliquée (workflow « Livre · mesure de la page »), et admin-stats déployée avec get_livre_stats ?</p>';
      ids.forEach(function (id) { place(id, msg); });
      _livreCouches = null;
      drawChart(document.getElementById('admin-livre-chart'), [], {});
    });
  }

  // Le bilan célibataire (24 décembre 2026) : get_bilan_celibataire par
  // admin-stats (migration 20261224120000, bilan-base.yml). Que des comptes.
  var celibJours = 30;
  var celibCouchesVues = { vues: true, crees: true, finis: true, payes: true };
  var _celibCouches = null;
  function dessineCelib() {
    if (!_celibCouches) return;
    _celibCouches.forEach(function (c) { c.visible = celibCouchesVues[c.cle]; c.couleur = teinte(c.teinte, c.couleur); });
    var el = document.getElementById('admin-celib-legende');
    if (el) el.innerHTML = _celibCouches.map(function (c) {
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '" style="--leg:' + c.couleur + '" data-celib-courbe="' + c.cle + '" aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span><span class="stats-leg-val">' + esc(c.legende) + '</span></button>';
    }).join('');
    drawChart(document.getElementById('admin-celib-chart'), _celibCouches, { marqueurs: false });
  }
  // Les noms des réponses comptées : les mêmes clés que coeur.mjs.
  var CELIB_NOMS = {
    celib_age: ['Âge', { a18: '18 à 24 ans', a25: '25 à 34 ans', a35: '35 à 49 ans', a50: '50 ans ou plus' }],
    celib_situation: ['Situation', { jamais: 'Jamais en couple', rupture: 'Rupture de moins d\'un an', repete: 'Histoires qui se répètent', bien: 'Célibataire et bien', pese: 'Célibataire, et ça pèse' }],
    celib_priorite: ['Ce qu\'on veut savoir en premier', { profil: 'Le genre de personne', blocages: 'Ce qui bloque', rencontres: 'Comment rencontrer', point: 'Où j\'en suis' }],
    celib_profil: ['Profil obtenu', { ailleurs: 'Un cœur encore ailleurs', serein: 'Bien comme ça', prudent: 'Un cœur prudent', discret: 'Un cœur discret', entier: 'Un cœur entier', exigeant: 'Un cœur exigeant', occasions: 'Prêt, sans occasions', pret: 'Prêt à aimer' }],
    celib_frein: ['Le frein le plus lourd', { aucun: 'Aucun vrai frein', occasions: 'Pas assez d\'occasions', timidite: 'Timidité', signaux: 'Signaux ratés', exigence: 'Exigence', passe: 'Le passé', engagement: 'Peur de s\'engager', choix: 'Mauvais choix', disponibilite: 'Manque de temps', applis: 'Fatigue des applis', confiance: 'Manque de confiance', solitude: 'Peur d\'être seul(e)' }]
  };
  var CELIB_PARTIES = [['depart', 'Pour commencer'], ['envies', 'Ce que vous voulez'], ['caractere', 'Votre caractère'], ['attachement', 'Votre façon d\'aimer'], ['freins', 'Ce qui vous freine'], ['confiance', 'La confiance en vous'], ['rencontres', 'Vos rencontres']];
  function nomSourceCelib(src) {
    var fixes = { menu: 'Menu', 'menu-mobile': 'Menu du téléphone', accueil: 'Accueil', pied: 'Pied de page', direct: 'Ailleurs', '': 'Ailleurs', 'evaluation-seul': 'Évaluation de couple (« célibataire »)', 'email-sortie': 'E-mail de la sortie', suite: 'Et maintenant ?' };
    if (Object.prototype.hasOwnProperty.call(fixes, src || '')) return fixes[src || ''];
    var m = /^(resultat|bas|article)-(.+)$/.exec(src);
    if (!m) return src;
    if (m[1] === 'bas' && m[2] === 'article') return 'Bas des articles';
    return (m[1] === 'resultat' ? 'Résultat · ' : m[1] === 'bas' ? 'Bas de page · ' : 'Article · ') + nomPageCelib(m[2]);
  }
  function loadCelib() {
    var ids = ['admin-celib-entonnoir', 'admin-celib-sources', 'admin-celib-reponses', 'admin-celib-arrets', 'admin-celib-langues'];
    var ecrit = function (id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; };
    var place = function (id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; };
    ids.forEach(function (id) { place(id, '<p class="text-center text-muted-foreground py-6">Chargement...</p>'); });
    document.querySelectorAll('#admin-celib-periode [data-celib-jours]').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.celibJours) === celibJours);
    });
    ecrit('admin-celib-note', '');
    drawChart(document.getElementById('admin-celib-chart'), [], { loading: true });
    statsRpc('get_bilan_celibataire', { p_jours: celibJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.serie)) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      var t = {};
      ['vues', 'ctas', 'crees', 'commences', 'emails_vus', 'finis', 'offres_vues', 'paiements_ouverts', 'payes', 'revenu'].forEach(function (k) {
        t[k] = d.serie.reduce(function (s, j) { return s + (Number(j[k]) || 0); }, 0);
      });
      var vide = '<p class="bil-vide">Rien sur la période.</p>';
      ecrit('admin-celib-visites', nombreBilan(t.vues));
      ecrit('admin-celib-visites-sub', t.vues ? partBilan(t.ctas, t.vues) + ' touchent «\u00a0Commencer\u00a0»' : '\u00a0');
      ecrit('admin-celib-crees', nombreBilan(t.crees));
      ecrit('admin-celib-crees-sub', t.vues ? partBilan(t.crees, t.vues) + ' des visites' : '\u00a0');
      ecrit('admin-celib-finis', nombreBilan(t.finis));
      ecrit('admin-celib-finis-sub', t.crees ? partBilan(t.finis, t.crees) + ' des commencés' : '\u00a0');
      ecrit('admin-celib-ventes', nombreBilan(t.payes));
      ecrit('admin-celib-ventes-sub', t.finis ? partBilan(t.payes, t.finis) + ' de ceux au bout' : '\u00a0');
      ecrit('admin-celib-revenu', eurosBilan(t.revenu));
      ecrit('admin-celib-revenu-sub', nombreBilan(d.total_payes) + ' vente' + (Number(d.total_payes) > 1 ? 's' : '') + ' en tout');

      // La courbe commence au premier jour mesuré, sept jours au moins.
      var serie = d.serie;
      var premier = serie.findIndex(function (j) { return (Number(j.vues) || 0) + (Number(j.crees) || 0) > 0; });
      if (premier > 0) serie = serie.slice(Math.min(premier, Math.max(0, serie.length - 7)));
      _celibCouches = [
        { cle: 'vues', teinte: 'visites', nom: 'Visites de la page', couleur: '#2563EB' },
        { cle: 'crees', teinte: 'vues', nom: 'Commencés', couleur: '#71717A' },
        { cle: 'finis', teinte: 'taux', nom: 'Allés au bout', couleur: '#D97706' },
        { cle: 'payes', teinte: 'ventes', nom: 'Ventes', couleur: '#18181B' }
      ].map(function (c) {
        c.legende = nombreBilan(t[c.cle]); c.axe = 'gauche'; c.unite = ''; c.total = null;
        c.points = serie.map(function (j) {
          var dt = new Date(String(j.jour).slice(0, 10) + 'T12:00:00');
          return { date: dt, label: dt.getDate() + '/' + (dt.getMonth() + 1), total: Number(j[c.cle]) || 0 };
        });
        return c;
      });
      dessineCelib();

      var etapes = [
        ['Visites de la page', t.vues], ['« Commencer » touché', t.ctas], ['Bilans commencés', t.crees], ['Première réponse', t.commences],
        ['Écran de l\'adresse', t.emails_vus], ['Allés au bout', t.finis], ['Écran « prêt » vu', t.offres_vues], ['Pages Stripe ouvertes', t.paiements_ouverts], ['Ventes', t.payes]
      ];
      var base = Math.max(1, t.vues);
      place('admin-celib-entonnoir', t.vues || t.crees
        ? '<div class="bil-colonne">' + etapes.map(function (e, i) { return ligneEtapeBilan(e[0], '', e[1], base, i ? etapes[i - 1][1] : null, 'var(--adm-s-celib)'); }).join('') + '</div>'
        : vide);

      var sources = d.sources || [];
      place('admin-celib-sources', sources.length
        ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Entrée</th><th>Visites</th><th>Commencés</th><th>Au bout</th><th>Page Stripe</th><th>Ventes</th><th>Encaissé</th></tr></thead><tbody>' +
          sources.map(function (x) {
            return '<tr><td class="bil-gauche">' + esc(nomSourceCelib(x.src)) + '</td><td>' + nombreBilan(x.vues) + '</td><td>' + nombreBilan(x.crees) + '</td><td>' + nombreBilan(x.finis) + '</td><td>' + nombreBilan(x.paiements_ouverts) + '</td><td>' + nombreBilan(x.payes) + '</td><td>' + (Number(x.revenu) ? eurosBilan(x.revenu) : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : vide);

      var cles = d.cles || {};
      var listeCles = function (o, noms) {
        var ks = Object.keys(o || {}).sort(function (a, b) { return (Number(o[b]) || 0) - (Number(o[a]) || 0); });
        var max = ks.length ? Number(o[ks[0]]) || 1 : 1;
        var somme = ks.reduce(function (s, k) { return s + (Number(o[k]) || 0); }, 0);
        return ks.map(function (k) { return ligneEtapeBilan((noms && noms[k]) || k, '', Number(o[k]) || 0, max, somme, 'var(--adm-s-celib)'); }).join('');
      };
      var blocs = Object.keys(CELIB_NOMS).filter(function (k) { return cles[k] && Object.keys(cles[k]).length; }).map(function (k, i) {
        return '<div class="bil-colonne' + (i ? ' bil-colonne--suite' : '') + '"><p class="bil-colonne-titre">' + esc(CELIB_NOMS[k][0]) + '</p>' + listeCles(cles[k], CELIB_NOMS[k][1]) + '</div>';
      });
      place('admin-celib-reponses', blocs.length ? blocs.join('') : vide);

      var ent = cles.celib_partie_entree || {}, fin = cles.celib_partie_finie || {};
      place('admin-celib-arrets', Object.keys(ent).length
        ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Partie</th><th>Ouverte</th><th>Finie</th><th>Arrêts</th></tr></thead><tbody>' +
          CELIB_PARTIES.map(function (p) {
            var e = Number(ent[p[0]]) || 0, f = Number(fin[p[0]]) || 0;
            return '<tr><td class="bil-gauche">' + esc(p[1]) + '</td><td>' + nombreBilan(e) + '</td><td>' + nombreBilan(f) + '</td><td>' + (e ? nombreBilan(Math.max(0, e - f)) + ' · ' + partBilan(Math.max(0, e - f), e) : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : vide);

      var NOMS = { fr: 'Français', en: 'Anglais', es: 'Espagnol', de: 'Allemand', it: 'Italien', nl: 'Néerlandais', ja: 'Japonais' };
      place('admin-celib-langues', Object.keys(d.langues || {}).length ? '<div class="bil-colonne">' + listeCles(d.langues, NOMS) + '</div>' : vide);
      ecrit('admin-celib-note', nombreBilan(d.prevenus) + ' personne' + (Number(d.prevenus) > 1 ? 's' : '') + ' prévenue' + (Number(d.prevenus) > 1 ? 's' : '') + ' de la sortie par e-mail, ' + nombreBilan(d.attente) + ' en attente.');
    }).catch(function (e) {
      var msg = '<p class="text-center text-muted-foreground py-6">Ces chiffres ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261224120000 est-elle appliquée (bilan-base.yml), et admin-stats déployée ?</p>';
      ids.forEach(function (id) { place(id, msg); });
      _celibCouches = null;
      drawChart(document.getElementById('admin-celib-chart'), [], {});
    });
  }

  // Le thème astral de couple (24 novembre 2026, Thomas : « une LP ultra
  // design, avec de la 3D, les constellations et tout ») : get_astro_tableau
  // par admin-stats (migration 20261124120000, appliquée par astro-base.yml ;
  // tables astro_compteurs, écrite par la fonction astro à chaque étape, et
  // astro_rapports, les commandes). Une étape compte une fois par page chargée.
  var astroJours = 30;
  var astroCouchesVues = { vues: true, ciel: true, clics: true, ventes: true };
  var _astroCouches = null;
  function renderAstroLegende(couches) {
    var el = document.getElementById('admin-astro-legende');
    if (!el) return;
    el.innerHTML = couches.map(function (c) {
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
        + ' style="--leg:' + c.couleur + '" data-astro-courbe="' + c.cle + '"'
        + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
        + '<span class="stats-leg-val">' + esc(c.legende) + '</span>'
        + '</button>';
    }).join('');
  }
  function dessineAstro() {
    if (!_astroCouches) return;
    _astroCouches.forEach(function (c) {
      c.visible = astroCouchesVues[c.cle];
      c.couleur = teinte(c.teinte, c.couleur);
    });
    renderAstroLegende(_astroCouches);
    drawChart(document.getElementById('admin-astro-chart'), _astroCouches, {});
  }
  function loadAstro() {
    var ids = ['admin-astro-entonnoir', 'admin-astro-carte'];
    ids.forEach(function (id) { var e = document.getElementById(id); if (e) e.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>'; });
    var ecrit = function (id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; };
    var place = function (id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; };
    document.querySelectorAll('#admin-astro-periode [data-astro-jours]').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.astroJours) === astroJours);
    });
    ecrit('admin-astro-note', '');
    drawChart(document.getElementById('admin-astro-chart'), [], { loading: true });
    statsRpc('get_astro_tableau', { p_jours: astroJours }).then(function (d) {
      if (!d || typeof d !== 'object' || !d.totaux || !Array.isArray(d.serie)) {
        throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      }
      var t = d.totaux;
      var v = d.ventes || {};
      var n = function (k) { return Number(t[k]) || 0; };
      var pluriel = function (x, un, plusieurs) { return nombreBilan(x) + ' ' + (x > 1 ? plusieurs : un); };
      // Les visites de la page : page_vue (venues d'ailleurs) et
      // page_vue_<entrée> (par la carte d'un test, d'un outil ou d'un article).
      var visites = Object.keys(t).reduce(function (s, k) { return k === 'page_vue' || k.indexOf('page_vue_') === 0 ? s + n(k) : s; }, 0);
      var ciel = n('ciel_vu');
      var clics = n('paiement_clic');
      var commandes = Number(d.commandes) || 0;
      var ventes = Number(v.n) || 0;
      // Ce qui a été payé, sans ligne de remboursement, comme l'onglet
      // « Revenus globaux » (29 novembre 2026).
      var montant = Number(v.montant) || 0;
      var latam = Number(v.latam) || 0;

      // Les cinq tuiles.
      ecrit('admin-astro-visites', nombreBilan(visites));
      ecrit('admin-astro-visites-sub', nombreBilan(visites - n('page_vue')) + ' par les cartes');
      ecrit('admin-astro-ciel', nombreBilan(ciel));
      ecrit('admin-astro-ciel-sub', visites ? partBilan(ciel, visites) + ' des visites' : 'les deux dates données');
      ecrit('admin-astro-clics', nombreBilan(clics));
      ecrit('admin-astro-clics-sub', pluriel(commandes, 'commande créée', 'commandes créées'));
      ecrit('admin-astro-ventes', nombreBilan(ventes));
      ecrit('admin-astro-ventes-sub', ventes
        ? partBilan(ventes, visites) + ' des visites'
        : 'aucune vente sur la période');
      ecrit('admin-astro-revenu', eurosBilan(montant));
      ecrit('admin-astro-revenu-sub', latam ? pluriel(latam, 'vente', 'ventes') + ' au prix latino-américain' : '\u00a0');

      // La courbe : visites, ciels, clics et ventes sur le même axe. Elle
      // commence au premier jour mesuré, sept jours au moins : des zéros
      // avant la mise en ligne se liraient comme des journées sans visite.
      var serieA = d.serie;
      var premier = serieA.findIndex(function (j) { return (Number(j.vues) || 0) + (Number(j.ciel) || 0) + (Number(j.clics) || 0) + (Number(j.ventes) || 0) > 0; });
      if (premier > 0) serieA = serieA.slice(Math.min(premier, Math.max(0, serieA.length - 7)));
      var points = { vues: [], ciel: [], clics: [], ventes: [] };
      serieA.forEach(function (j) {
        var dt = new Date(String(j.jour) + 'T12:00:00');
        var label = dt.getDate() + '/' + (dt.getMonth() + 1);
        Object.keys(points).forEach(function (k) { points[k].push({ date: dt, label: label, total: Number(j[k]) || 0 }); });
      });
      _astroCouches = [
        { cle: 'vues', teinte: 'visites', nom: 'Visites de la page', couleur: '#2563EB', legende: nombreBilan(visites) },
        { cle: 'ciel', teinte: 'vues', nom: 'Ciel dessiné', couleur: '#71717A', legende: nombreBilan(ciel) },
        { cle: 'clics', teinte: 'taux', nom: 'Clics sur « Payer »', couleur: '#D97706', legende: nombreBilan(clics) },
        { cle: 'ventes', teinte: 'ventes', nom: 'Ventes', couleur: '#18181B', legende: nombreBilan(ventes) }
      ].map(function (c) { c.points = points[c.cle]; c.total = null; c.axe = 'gauche'; c.unite = ''; return c; });
      dessineAstro();

      // Le parcours, de la page ouverte au rapport lu : la barre se lit sur
      // les visites, le pourcentage sur la ligne du dessus.
      var etapes = [
        ['Visites de la page', '', visites],
        ['Ciel dessiné', '', ciel],
        ['Clics sur « Payer »', '', clics],
        ['Commandes créées', '', commandes],
        ['Ventes', '', ventes],
        ['Rapports ouverts', '', n('rapport_vu')]
      ];
      var base = Math.max(1, visites);
      place('admin-astro-entonnoir', visites || ventes
        ? '<div class="bil-colonne">' + etapes.map(function (e, i) {
            return ligneEtapeBilan(e[0], e[1], e[2], base, i ? etapes[i - 1][2] : null, 'var(--adm-s-visites)');
          }).join('') + '</div>'
        : '<p class="bil-vide">Aucune visite sur la période.</p>');

      // Les entrées : la carte du test des signes, de la date de naissance,
      // des signes chinois et des articles d'astrologie (js/astro-carte.js),
      // les visites qu'elle amène, puis les commandes et les ventes de chaque
      // source (par_source). « Sans carte » : les visites venues d'ailleurs.
      var ps = d.par_source || {};
      var ENTREES = [
        ['test', 'Test des signes', 'carte_vue', 'carte_clic'],
        ['date', 'Date de naissance', 'carte_vue_date', 'carte_clic_date'],
        ['chinois', 'Signes chinois', 'carte_vue_chinois', 'carte_clic_chinois'],
        ['article', 'Articles d\'astrologie', 'carte_vue_article', 'carte_clic_article'],
        ['direct', 'Sans carte', null, null]
      ];
      // Les ventes dont on ne sait plus l'entrée (« inconnue ») : un rapport
      // supprimé par son acheteur avant le 30 novembre 2026, quand la base ne
      // gardait pas encore l'entrée de chaque vente.
      if (ps.inconnue && Number(ps.inconnue.ventes)) ENTREES.push(['inconnue', 'Rapport supprimé', null, null]);
      var lignesEntrees = ENTREES.map(function (e) {
        var x = ps[e[0]] || {};
        return {
          nom: e[1], vues: e[2] ? n(e[2]) : null, clics: e[3] ? n(e[3]) : null,
          arrivees: e[0] === 'inconnue' ? null : (e[0] === 'direct' ? n('page_vue') : n('page_vue_' + e[0])),
          commandes: Number(x.commandes) || 0, ventes: Number(x.ventes) || 0, montant: Number(x.montant) || 0
        };
      });
      var entreesVides = lignesEntrees.every(function (l) { return !((l.vues || 0) + (l.clics || 0) + (l.arrivees || 0) + l.commandes + l.ventes); });
      place('admin-astro-carte', entreesVides
        ? '<p class="bil-vide">Aucune carte vue ni visite sur la période.</p>'
        : '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Entrée</th><th>Carte vue</th><th>Touchée</th><th>Taux</th><th>Visites</th><th>Commandes</th><th>Ventes</th><th>Encaissé</th></tr></thead><tbody>' +
          lignesEntrees.map(function (l) {
            return '<tr><td class="bil-gauche">' + esc(l.nom) + '</td><td>' + (l.vues == null ? '' : nombreBilan(l.vues)) + '</td><td>' + (l.clics == null ? '' : nombreBilan(l.clics)) + '</td><td>' +
              (l.vues ? partBilan(l.clics, l.vues) : '') + '</td><td>' + (l.arrivees == null ? '' : nombreBilan(l.arrivees)) + '</td><td>' + nombreBilan(l.commandes) + '</td><td>' + nombreBilan(l.ventes) + '</td><td>' +
              (l.montant ? eurosBilan(l.montant) : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>');

      // Les commandes et les ventes par langue de la page (par_langue, depuis
      // le 24 novembre 2026 au soir : la page existe dans plusieurs langues).
      var pl = d.par_langue || {};
      var NOMS_LANGUES = { fr: 'Français', en: 'Anglais', es: 'Espagnol', de: 'Allemand', it: 'Italien', nl: 'Néerlandais', ja: 'Japonais', inconnue: 'Rapport supprimé' };
      var langues = Object.keys(pl).sort(function (a, b) {
        if ((a === 'inconnue') !== (b === 'inconnue')) return a === 'inconnue' ? 1 : -1;
        return (Number(pl[b].commandes) || 0) - (Number(pl[a].commandes) || 0);
      });
      var boiteLangues = document.getElementById('admin-astro-langues');
      if (boiteLangues) {
        boiteLangues.innerHTML = langues.length
          ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Langue de la page</th><th>Commandes</th><th>Ventes</th><th>Encaissé</th></tr></thead><tbody>' +
            langues.map(function (l) {
              var x = pl[l] || {};
              return '<tr><td class="bil-gauche">' + esc(NOMS_LANGUES[l] || l) + '</td><td>' + nombreBilan(Number(x.commandes) || 0) + '</td><td>' + nombreBilan(Number(x.ventes) || 0) + '</td><td>' +
                (Number(x.montant) ? eurosBilan(Number(x.montant)) : '') + '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : '<p class="bil-vide">Aucune commande sur la période.</p>';
      }

      if (!visites && !ventes && entreesVides) {
        ecrit('admin-astro-note', 'Rien d\'enregistré pour l\'instant.');
      }
    }).catch(function (e) {
      var msg = '<p class="text-center text-muted-foreground py-6">Les chiffres du thème astral ne répondent pas (' + esc(String((e && e.message) || e)) + '). La migration 20261124120000 est-elle appliquée (workflow « Thème astral · base »), et admin-stats déployée avec get_astro_tableau ?</p>';
      ids.forEach(function (id) { place(id, msg); });
      _astroCouches = null;
      drawChart(document.getElementById('admin-astro-chart'), [], {});
    });
  }

  // ═══════════════════════════════════════════════════════════════════════
  // LA PÉRIODE DES REVENUS (9 décembre 2026)
  //
  // Thomas : « je veux que tu modifies la partie "revenus globaux" avec un
  // filtre par mois, genre octobre, novembre... et sélectionner l'année à
  // partir de 2026 evidement. Prévois déjà 2027. En gros une vue
  // supplémentaire par défaut le mois en cours, puis les 3 derniers mois,
  // etc. » Le même sélecteur sert l'onglet AdSense, chacun avec sa période.
  // Le gabarit écrit les raccourcis (data-periode : mois, 3, 6, 12, tout) et
  // deux listes vides, le mois et l'année, que creeSelecteurPeriode remplit :
  // de 2026 à l'année en cours, et au moins jusqu'à 2027.
  // ═══════════════════════════════════════════════════════════════════════
  var MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var ANNEE_PREMIERE = 2026;
  var JOUR_MS = 86400000;
  function aujourdhuiParis() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }); }
  function isoDe(a, m, j) { return a + '-' + (m < 10 ? '0' : '') + m + '-' + (j < 10 ? '0' : '') + j; }
  function finDuMois(a, m) { return new Date(Date.UTC(a, m, 0)).getUTCDate(); }
  function majuscule(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; }
  function isoPlus(iso, jours) { return new Date(Date.parse(iso + 'T00:00:00Z') + jours * JOUR_MS).toISOString().slice(0, 10); }
  function ecartJours(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / JOUR_MS); }
  function etiquetteJour(iso) { var d = new Date(iso + 'T12:00:00Z'); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); }
  function jourLong(iso, sansAnnee) {
    var j = +iso.slice(8, 10);
    return (j === 1 ? '1er' : String(j)) + ' ' + MOIS_NOMS[+iso.slice(5, 7) - 1] + (sansAnnee ? '' : ' ' + iso.slice(0, 4));
  }
  function periodeDuMois(aujourdhui) { return { type: 'mois', annee: +aujourdhui.slice(0, 4), mois: +aujourdhui.slice(5, 7) }; }

  // Les bornes d'une période : debut et fin en AAAA-MM-JJ (la fin jamais
  // après aujourd'hui), finAxe la fin du mois ou de l'année (la courbe va
  // jusque-là, les jours à venir sans valeur), le libellé, et aVenir quand
  // la période n'a pas commencé (un mois de 2027 choisi en 2026).
  function bornesPeriode(p, aujourdhui, debutTout) {
    var a = +aujourdhui.slice(0, 4), m = +aujourdhui.slice(5, 7);
    var debut, finAxe, libelle;
    if (p.type === 'mois') {
      debut = isoDe(p.annee, p.mois, 1);
      finAxe = isoDe(p.annee, p.mois, finDuMois(p.annee, p.mois));
      libelle = majuscule(MOIS_NOMS[p.mois - 1]) + ' ' + p.annee;
    } else if (p.type === 'annee') {
      debut = isoDe(p.annee, 1, 1);
      finAxe = isoDe(p.annee, 12, 31);
      libelle = 'Année ' + p.annee;
    } else if (p.type === 'derniers') {
      var mm = m - (p.n - 1), aa = a;
      while (mm < 1) { mm += 12; aa--; }
      debut = isoDe(aa, mm, 1);
      finAxe = aujourdhui;
      libelle = 'Du ' + jourLong(debut, debut.slice(0, 4) === aujourdhui.slice(0, 4)) + ' au ' + jourLong(aujourdhui);
    } else {
      debut = debutTout && debutTout < aujourdhui ? debutTout : isoDe(a, m, 1);
      finAxe = aujourdhui;
      libelle = 'Depuis le ' + jourLong(debut);
    }
    return { debut: debut, fin: finAxe > aujourdhui ? aujourdhui : finAxe, finAxe: finAxe, libelle: libelle, aVenir: debut > aujourdhui };
  }

  function creeSelecteurPeriode(id, surChange) {
    var el = document.getElementById(id);
    if (!el) return null;
    var etat = periodeDuMois(aujourdhuiParis());
    var selMois = el.querySelector('[data-periode-mois]');
    var selAnnee = el.querySelector('[data-periode-annee]');
    if (selMois && !selMois.options.length) {
      var vide = new Option('Mois', '');
      vide.disabled = true;
      selMois.add(vide);
      selMois.add(new Option("Toute l'année", '0'));
      MOIS_NOMS.forEach(function (nom, i) { selMois.add(new Option(majuscule(nom), String(i + 1))); });
    }
    if (selAnnee && !selAnnee.options.length) {
      var anneeMax = Math.max(2027, +aujourdhuiParis().slice(0, 4));
      for (var an = ANNEE_PREMIERE; an <= anneeMax; an++) selAnnee.add(new Option(String(an), String(an)));
    }
    function maj() {
      var cour = periodeDuMois(aujourdhuiParis());
      el.querySelectorAll('[data-periode]').forEach(function (b) {
        var v = b.dataset.periode;
        var actif = v === 'mois' ? (etat.type === 'mois' && etat.annee === cour.annee && etat.mois === cour.mois)
          : v === 'tout' ? etat.type === 'tout'
          : (etat.type === 'derniers' && String(etat.n) === v);
        b.classList.toggle('active', actif);
        b.setAttribute('aria-pressed', actif ? 'true' : 'false');
      });
      var choisi = etat.type === 'mois' || etat.type === 'annee';
      if (selMois) selMois.value = etat.type === 'mois' ? String(etat.mois) : etat.type === 'annee' ? '0' : '';
      if (selAnnee) selAnnee.value = String(choisi ? etat.annee : cour.annee);
      var boite = el.querySelector('.adm-periode-choix');
      if (boite) boite.classList.toggle('est-inactif', !choisi);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-periode]');
      if (!b) return;
      var v = b.dataset.periode;
      etat = v === 'mois' ? periodeDuMois(aujourdhuiParis()) : v === 'tout' ? { type: 'tout' } : { type: 'derniers', n: Number(v) || 3 };
      maj();
      surChange(etat);
    });
    // Changer l'année puis le mois fait deux changements : on attend un
    // instant avant de lire, pour ne demander que la période choisie.
    var minuterie = 0;
    function choix() {
      var mois = selMois && selMois.value !== '' ? Number(selMois.value) : 0;
      var annee = selAnnee ? Number(selAnnee.value) : periodeDuMois(aujourdhuiParis()).annee;
      etat = mois ? { type: 'mois', annee: annee, mois: mois } : { type: 'annee', annee: annee };
      maj();
      clearTimeout(minuterie);
      minuterie = setTimeout(function () { surChange(etat); }, 450);
    }
    if (selMois) selMois.addEventListener('change', choix);
    if (selAnnee) selAnnee.addEventListener('change', choix);
    maj();
    return { etat: function () { return etat; } };
  }

  // Les cases d'une courbe : un jour, une semaine (du lundi au dimanche, la
  // première et la dernière peuvent être entamées) ou un mois. Une case dont
  // tous les jours sont à venir reste vide (aVenir), et la courbe s'arrête.
  function casesPeriode(debut, finAxe, aujourdhui, grain) {
    var cases = [];
    var n = ecartJours(debut, finAxe) + 1;
    for (var i = 0; i < n; i++) {
      var iso = isoPlus(debut, i);
      var neuve = grain === 'jour' || !cases.length
        || (grain === 'semaine' && (new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7 === 0)
        || (grain === 'mois' && iso.slice(8, 10) === '01');
      if (neuve) {
        var m = +iso.slice(5, 7);
        cases.push({
          debut: iso,
          jours: [],
          aVenir: true,
          label: grain === 'mois' ? MOIS_COURTS[m - 1] : etiquetteJour(iso),
          infobulle: grain === 'semaine' ? 'Semaine du ' + etiquetteJour(iso) : grain === 'mois' ? majuscule(MOIS_NOMS[m - 1]) + ' ' + iso.slice(0, 4) : etiquetteJour(iso)
        });
      }
      var c = cases[cases.length - 1];
      if (iso <= aujourdhui) { c.aVenir = false; c.jours.push(iso); }
    }
    return cases;
  }
  function grainDe(nbJours) { return nbJours <= 62 ? 'jour' : nbJours <= 200 ? 'semaine' : 'mois'; }
  var GRAINS = { jour: 'Par jour', semaine: 'Par semaine', mois: 'Par mois' };

  // ═══════════════════════════════════════════════════════════════════════
  // REVENUS GLOBAUX (29 novembre 2026, AdSense et la période le 9 décembre)
  //
  // Thomas : « une page revenus globaux qui comprend l'evaluation des revenus
  // UNIQUEMENT du bilan duo bilan solo et thème astral », puis, le 9 décembre
  // 2026 : « dans cette partie revenus globaux il va aussi falloir prendre en
  // compte Adsense ». Deux lectures : get_revenus_globaux (migration
  // 20261129120000, par admin-stats) pour les ventes, tous les jours qui en
  // ont une depuis la première, et les revenus d'AdSense jour par jour sur la
  // période (action « quotidien » de admin-adsense, gardée dix minutes).
  // « Euros » additionne tout ; « Ventes » compte les ventes, sans AdSense,
  // qui n'en a pas. Le livre n'y est pas : ses ventes ne se lisent que chez
  // Amazon.
  // ═══════════════════════════════════════════════════════════════════════
  var revenusPeriode = null; // le sélecteur de la période
  var revenusUnite = 'euros';
  // Le graphique montre ce qui a été gagné chaque jour (chaque semaine
  // au-delà de deux mois, chaque mois au-delà de six). La vue « Cumul », qui
  // montait jusqu'au total de la période, est partie le 9 décembre 2026
  // (Thomas : « je n'aime pas du tout la vue "cumul", laisse par jour par
  // défaut, retire le sélecteur »). Le détail d'un jour finit sur son total.
  var revenusDonnees = null;
  var revenusAdsense = null; // { cle, etat, jours: { 'AAAA-MM-JJ': centimes }, total, pages, impressions, message }
  var revenusCouchesVues = { duo: true, solo: true, celib: true, astro: true, adsense: true };
  var _revenusCouches = null;
  var _revenusOpts = {};
  var REVENUS_PRODUITS = [
    { cle: 'duo', nom: 'Évaluation à deux', teinte: 'duo', couleur: '#2563EB' },
    { cle: 'solo', nom: 'Évaluation seul(e)', teinte: 'solo', couleur: '#D97706' },
    { cle: 'celib', nom: 'Bilan célibataire', teinte: 'celib', couleur: '#0D9488' },
    { cle: 'astro', nom: 'Thème astral', teinte: 'astro', couleur: '#18181B' }
  ];
  var REVENUS_ADSENSE = { cle: 'adsense', nom: 'AdSense', teinte: 'adsense', couleur: '#BE185D' };

  function bornesRevenus() {
    var aujourdhui = aujourdhuiParis();
    var d = revenusDonnees;
    var debutTout = d && d.premiere_vente ? isoPlus(String(d.premiere_vente).slice(0, 10), -5) : '2026-10-01';
    return bornesPeriode(revenusPeriode ? revenusPeriode.etat() : periodeDuMois(aujourdhui), aujourdhui, debutTout);
  }

  function loadRevenus() {
    if (!revenusPeriode) {
      revenusPeriode = creeSelecteurPeriode('admin-revenus-periode', function () { rendRevenus(); chargeAdsenseRevenus(); });
    }
    revenusAdsense = null;
    if (!revenusDonnees) drawChart(document.getElementById('admin-revenus-chart'), [], { loading: true });
    statsRpc('get_revenus_globaux').then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.jours)) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      revenusDonnees = d;
      rendRevenus();
      chargeAdsenseRevenus();
    }).catch(function (e) {
      revenusDonnees = null;
      _revenusCouches = null;
      var t = document.getElementById('admin-revenus-total');
      if (t) t.textContent = '-';
      var sub = document.getElementById('admin-revenus-sub');
      if (sub) sub.textContent = 'Lecture impossible (' + String((e && e.message) || e).slice(0, 80) + ')';
      var leg = document.getElementById('admin-revenus-legende');
      if (leg) leg.innerHTML = '';
      drawChart(document.getElementById('admin-revenus-chart'), [], {});
    });
  }

  // Les revenus d'AdSense de la période, jour par jour, en centimes.
  function chargeAdsenseRevenus() {
    var b = bornesRevenus();
    var cle = b.debut + ':' + b.fin;
    if (revenusAdsense && revenusAdsense.cle === cle && revenusAdsense.etat !== 'erreur') return;
    // AdSense pas configuré ou pas connecté : changer de période n'y change
    // rien, on ne redemande qu'à la prochaine ouverture de l'onglet.
    if (revenusAdsense && /^(non_configure|non_connecte|reconnecter)$/.test(revenusAdsense.etat)) {
      revenusAdsense.cle = cle;
      rendRevenus();
      return;
    }
    if (b.aVenir) { revenusAdsense = { cle: cle, etat: 'ok', jours: {}, total: 0, pages: 0, impressions: 0 }; rendRevenus(); return; }
    revenusAdsense = { cle: cle, etat: 'charge', jours: {}, total: 0, pages: 0, impressions: 0 };
    rendRevenus();
    adsenseLu('quotidien', { debut: b.debut, fin: b.fin }).then(function (r) {
      if (!revenusAdsense || revenusAdsense.cle !== cle) return;
      if (!r || r.code || !Array.isArray(r.jours)) {
        revenusAdsense = { cle: cle, etat: etatAdsense(r && r.code), message: (r && r.message) || '', jours: {}, total: 0, pages: 0 };
      } else if (r.devise && r.devise !== 'EUR') {
        revenusAdsense = { cle: cle, etat: 'devise', message: r.devise, jours: {}, total: 0, pages: 0 };
      } else {
        var jours = {}, total = 0, pages = 0, impressions = 0;
        r.jours.forEach(function (j) {
          var c = Math.round((Number(j.revenu) || 0) * 100);
          jours[j.jour] = (jours[j.jour] || 0) + c;
          total += c;
          pages += Number(j.pages) || 0;
          impressions += Number(j.impressions) || 0;
        });
        revenusAdsense = { cle: cle, etat: 'ok', jours: jours, total: total, pages: pages, impressions: impressions };
      }
      rendRevenus();
    });
  }

  function rendRevenus() {
    var d = revenusDonnees;
    if (!d) return;
    var aujourdhui = aujourdhuiParis();
    var b = bornesRevenus();
    var euros = revenusUnite === 'euros';
    var nbAxe = ecartJours(b.debut, b.finAxe) + 1;
    var grain = grainDe(nbAxe);
    var parJour = {};
    d.jours.forEach(function (j) { parJour[String(j.jour).slice(0, 10)] = j; });
    var ads = revenusAdsense && revenusAdsense.etat === 'ok' ? revenusAdsense : null;
    var produits = euros ? REVENUS_PRODUITS.concat([REVENUS_ADSENSE]) : REVENUS_PRODUITS;

    // La valeur d'un produit un jour donné : des centimes en euros, un nombre
    // de ventes sinon.
    function valeur(p, iso) {
      if (p.cle === 'adsense') return ads ? (ads.jours[iso] || 0) : 0;
      var j = parJour[iso];
      if (!j) return 0;
      return euros ? (Number(j[p.cle + '_montant']) || 0) : (Number(j[p.cle]) || 0);
    }
    var cases = casesPeriode(b.debut, b.finAxe, aujourdhui, grain);

    // Les totaux de la période : ce qui a été payé, sans rien retirer. Les
    // remboursements que Stripe annonce restent en base (get_revenus_globaux
    // les rend), la page ne les montre pas (Thomas, 29 novembre 2026 : « Je
    // rembourse rien les gens mettent fin à leur droit de rétractation ! »).
    var tot = {};
    REVENUS_PRODUITS.forEach(function (p) { tot[p.cle] = 0; tot[p.cle + '_montant'] = 0; });
    d.jours.forEach(function (j) {
      var k = String(j.jour).slice(0, 10);
      if (k < b.debut || k > b.fin) return;
      REVENUS_PRODUITS.forEach(function (p) {
        tot[p.cle] += Number(j[p.cle]) || 0;
        tot[p.cle + '_montant'] += Number(j[p.cle + '_montant']) || 0;
      });
    });
    var ventes = REVENUS_PRODUITS.reduce(function (n, p) { return n + tot[p.cle]; }, 0);
    var encaisse = REVENUS_PRODUITS.reduce(function (n, p) { return n + tot[p.cle + '_montant']; }, 0);
    var adsTotal = ads ? ads.total : 0;
    var ecrit = function (id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; };
    var nbVentes = nombreBilan(ventes) + ' vente' + (ventes > 1 ? 's' : '');
    if (b.aVenir) {
      ecrit('admin-revenus-total', euros ? eurosBilan(0) : '0 vente');
      ecrit('admin-revenus-sub', b.libelle + ' · pas encore commencé');
    } else if (euros) {
      ecrit('admin-revenus-total', eurosBilan(encaisse + adsTotal));
      ecrit('admin-revenus-sub', b.libelle + ' · ' + nbVentes + ' · ' + (ads ? 'AdSense ' + eurosBilan(adsTotal) : texteAdsenseIndispo()));
    } else {
      ecrit('admin-revenus-total', nbVentes);
      ecrit('admin-revenus-sub', b.libelle + ' · ' + eurosBilan(encaisse) + ' encaissés');
    }
    rendMoyennesRevenus(b, euros ? encaisse + adsTotal : ventes, euros);
    ecrit('admin-revenus-grain', (euros ? 'Revenus ' : 'Ventes ') + GRAINS[grain].toLowerCase());
    document.querySelectorAll('#admin-revenus-unite [data-revenus-unite]').forEach(function (x) {
      x.classList.toggle('active', x.dataset.revenusUnite === revenusUnite);
    });

    function texte(n) { return euros ? eurosBilan(n) : nombreBilan(n); }
    _revenusCouches = produits.map(function (p) {
      var estAds = p.cle === 'adsense';
      var legende;
      if (estAds) {
        // Le RPM des impressions (le revenu pour mille annonces vues), celui
        // que Thomas suit dans AdSense, plutôt que celui des pages.
        legende = ads ? eurosBilan(adsTotal) + (ads.impressions ? ' · RPM impr. ' + eurosBilan(Math.round(adsTotal / ads.impressions * 1000)) : '') : texteAdsenseIndispo();
      } else {
        legende = nombreBilan(tot[p.cle]) + ' vente' + (tot[p.cle] > 1 ? 's' : '') + ' · ' + eurosBilan(tot[p.cle + '_montant']);
      }
      return {
        cle: p.cle, teinte: p.teinte, nom: p.nom, couleur: p.couleur, axe: 'gauche', unite: '',
        indispo: estAds && !ads,
        legende: legende,
        points: cases.map(function (c) {
          if (c.aVenir || (estAds && !ads)) return { label: c.label, infobulle: c.infobulle, total: null };
          var n = 0;
          c.jours.forEach(function (iso) { n += valeur(p, iso); });
          // Un point sur chaque jour de vente ; AdSense rapporte tous les
          // jours, ses points brouilleraient la courbe. « brut » (centimes ou
          // ventes) sert à la ligne « Total » du détail.
          return { label: c.label, infobulle: c.infobulle, total: euros ? n / 100 : n, brut: n, marque: !estAds && n > 0, texte: texte(n) };
        })
      };
    });
    _revenusOpts = {
      marqueurs: true,
      uniteAxe: euros ? ' €' : '',
      messageVide: b.aVenir ? "Cette période n'a pas encore commencé" : undefined,
      // Le détail d'un jour finit sur son total, toutes courbes affichées.
      totalBulle: function (i, couches) {
        var t = 0, vu = false;
        couches.forEach(function (c) {
          var pt = c.points[i];
          if (pt && pt.brut !== undefined && pt.total !== null) { t += pt.brut; vu = true; }
        });
        return vu ? texte(t) : null;
      }
    };
    dessineRevenus();
  }

  // Le revenu journalier moyen de la période : son total divisé par ses jours
  // écoulés, aujourd'hui compris, comptés depuis la première vente quand la
  // période commence avant (une année 2026 ne se divise pas par les neuf mois
  // où rien n'était encore en vente, et « Tout » ajoute cinq jours avant la
  // première vente pour l'axe seulement). Le MRR, à partir de
  // trois mois : ce revenu moyen d'un jour fois 30,4, un mois moyen (365,25
  // jours sur 12). Thomas, 9 décembre 2026 : « un truc "revenu journalier
  // moyen" qui fait la moyenne gagné par jour sur la période sélectionné et
  // quand je clique sur 3 mois ou plus, tu peux me mettre le MRR ».
  var JOURS_PAR_MOIS = 365.25 / 12;
  function rendMoyennesRevenus(b, total, euros) {
    var jourEl = document.getElementById('admin-revenus-jour');
    var jourNom = document.getElementById('admin-revenus-jour-nom');
    var mrrBloc = document.getElementById('admin-revenus-mrr-bloc');
    var mrrEl = document.getElementById('admin-revenus-mrr');
    if (!jourEl) return;
    var p = revenusPeriode ? revenusPeriode.etat() : { type: 'mois' };
    var debut = b.debut;
    var premiere = revenusDonnees && revenusDonnees.premiere_vente ? String(revenusDonnees.premiere_vente).slice(0, 10) : '';
    if (premiere && premiere > debut) debut = premiere;
    var jours = b.aVenir || debut > b.fin ? 0 : ecartJours(debut, b.fin) + 1;
    var parJour = jours ? total / jours : 0;
    if (euros) {
      jourEl.textContent = jours ? eurosBilan(Math.round(parJour)) : '-';
      if (jourNom) jourNom.textContent = 'par jour en moyenne';
    } else {
      jourEl.textContent = jours ? (Math.round(parJour * 10) / 10).toLocaleString('fr-FR') : '-';
      if (jourNom) jourNom.textContent = (parJour >= 2 ? 'ventes' : 'vente') + ' par jour en moyenne';
    }
    jourEl.title = jours ? 'Sur ' + jours + ' jour' + (jours > 1 ? 's' : '') : '';
    var longue = p.type === 'derniers' || p.type === 'annee' || p.type === 'tout';
    if (mrrBloc) mrrBloc.hidden = !(euros && longue && jours);
    if (mrrEl) mrrEl.textContent = jours ? eurosBilan(Math.round(parJour * JOURS_PAR_MOIS)) : '-';
  }

  function texteAdsenseIndispo() {
    var e = revenusAdsense ? revenusAdsense.etat : 'charge';
    if (e === 'charge') return 'AdSense : chargement…';
    if (e === 'non_configure') return 'AdSense : à configurer';
    if (e === 'non_connecte') return 'AdSense : à connecter';
    if (e === 'reconnecter') return 'AdSense : à reconnecter';
    if (e === 'devise') return 'AdSense : en ' + (revenusAdsense.message || 'autre devise');
    return 'AdSense : indisponible';
  }

  function dessineRevenus() {
    if (!_revenusCouches) return;
    _revenusCouches.forEach(function (c) {
      c.visible = !c.indispo && revenusCouchesVues[c.cle];
      c.couleur = teinte(c.teinte, c.couleur);
    });
    var el = document.getElementById('admin-revenus-legende');
    if (el) {
      el.innerHTML = _revenusCouches.map(function (c) {
        if (c.indispo) {
          return '<button type="button" class="stats-leg est-eteinte est-indispo" style="--leg:' + c.couleur + '" data-revenus-aller="adsense">'
            + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
            + '<span class="stats-leg-val">' + esc(c.legende.replace(/^AdSense : /, '')) + '</span>'
            + '</button>';
        }
        return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
          + ' style="--leg:' + c.couleur + '" data-revenus-courbe="' + c.cle + '"'
          + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
          + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
          + '<span class="stats-leg-val">' + esc(c.legende) + '</span>'
          + '</button>';
      }).join('');
    }
    drawChart(document.getElementById('admin-revenus-chart'), _revenusCouches, _revenusOpts);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ADSENSE (9 décembre 2026)
  //
  // Thomas : « Création d'une nouvelle partie "AdSense" [...] RPM
  // Impressions, RPM Pages (les deux par pays aussi), Pages qui rapportent le
  // plus, Clics et CTR, Et d'autres trucs que tu pourrai juger intéressant
  // [...] Revenus évidement ». La fonction admin-adsense lit tout chez Google
  // (API de gestion d'AdSense, en lecture seule) : neuf lectures pour
  // l'onglet, une seule pour les revenus globaux. Quotas de Google : 10 000
  // requêtes par jour, 100 par minute ; un onglet ouvert en fait une dizaine,
  // et chaque réponse est gardée dix minutes (memoire), comme le reste de
  // l'admin. La connexion à Google se fait une fois, par le bouton de
  // l'onglet ; Google renvoie ensuite sur /admin/#adsense-<résultat>.
  // ═══════════════════════════════════════════════════════════════════════
  var adsensePeriode = null;
  var adsenseDonnees = null; // { cle, r, b } ou { cle, charge: true }
  var adsenseRetour = ''; // le résultat de la connexion, lu une fois dans l'adresse
  var _adsenseCouches = null, _adsenseRpm = null, _adsenseOpts = {}, _adsenseRpmOpts = {};
  var adsenseRpmVues = { rpmPages: true, rpmImpr: true };
  var ADSENSE_DEBUT = '2026-12-01';
  // L'adresse de la fonction (et l'URI de redirection à déclarer dans Google
  // Cloud) : SUPABASE_URL n'est connue qu'à l'ouverture de la page (init).
  function urlAdsense() { return SUPABASE_URL + '/functions/v1/admin-adsense'; }
  var ADSENSE_RETOURS = {
    ok: ['ok', 'AdSense est connecté. Les chiffres arrivent.'],
    refus: ['warn', "Vous avez refusé l'accès sur l'écran de Google : rien n'a changé."],
    etat: ['warn', 'Le lien de connexion a expiré (il vaut un quart d’heure) : recommencez.'],
    code: ['bad', "Google n'a pas renvoyé de code d'accès : recommencez."],
    echange: ['bad', "Google n'a pas accepté la connexion : recommencez. Si ça se répète, vérifiez ADSENSE_CLIENT_SECRET dans les secrets de Supabase."],
    redirection: ['bad', "L'URI de redirection ne correspond pas : dans Google Cloud, elle doit être exactement l'adresse de la fonction admin-adsense (https://…supabase.co/functions/v1/admin-adsense)."],
    client: ['bad', "Google n'accepte pas ADSENSE_CLIENT_ID ou ADSENSE_CLIENT_SECRET : vérifiez-les dans les secrets de Supabase."],
    portee: ['warn', "L'accès aux données AdSense n'a pas été coché sur l'écran de Google : recommencez et cochez-le."],
    sans_renouvellement: ['bad', "Google n'a pas donné d'accès durable : recommencez."],
    compte: ['bad', "Ce compte Google n'a pas accès au compte AdSense de Quiz Couple (pub-3699606544344200) : recommencez avec le bon compte."],
    api: ['bad', "L'API AdSense Management n'est pas activée dans Google Cloud (APIs et services › Bibliothèque)."],
    comptes: ['bad', "Google n'a pas pu lister les comptes AdSense : recommencez."],
    base: ['bad', "Le jeton n'a pas pu être rangé dans Supabase : recommencez."],
    config: ['bad', 'Il manque ADSENSE_CLIENT_ID ou ADSENSE_CLIENT_SECRET dans les secrets de Supabase.'],
    reseau: ['bad', 'Google ne répond pas : recommencez dans un instant.'],
    google: ['bad', 'Google a renvoyé une erreur : recommencez.']
  };
  var ADSENSE_LANGUES = { fr: 'Français', en: 'Anglais', es: 'Espagnol', de: 'Allemand', it: 'Italien', nl: 'Néerlandais', ja: 'Japonais', autre: 'Autres sites (traduction, copies)' };
  var ADSENSE_SITES = { READY: ['ok', 'Prêt'], GETTING_READY: ['info', 'En préparation'], REQUIRES_REVIEW: ['warn', 'À examiner'], NEEDS_ATTENTION: ['bad', 'À corriger'] };
  var ADSENSE_GRAVITES = { INFO: ['info', 'Info'], WARNING: ['warn', 'Attention'], SEVERE: ['bad', 'Grave'] };

  function etatAdsense(code) {
    return code === 'non_configure' || code === 'non_connecte' || code === 'reconnecter' ? code : 'erreur';
  }
  function appelAdsense(action, corps) {
    return fetch(urlAdsense(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'x-admin-token': adminToken || '' },
      body: JSON.stringify(Object.assign({ action: action }, corps || {}))
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok) return j && j.code ? j : { code: 'http', message: 'La fonction admin-adsense répond ' + r.status + '.' };
        return j || { code: 'reponse', message: 'Réponse vide.' };
      });
    }, function (e) { return { code: 'reseau', message: String((e && e.message) || e) }; });
  }
  // Une lecture gardée dix minutes. Une erreur (un objet avec un code) n'est
  // jamais gardée.
  function adsenseLu(action, corps) {
    return memoire('adsense:' + action + ':' + JSON.stringify(corps || {}), function () { return appelAdsense(action, corps); });
  }
  function oublieAdsense() {
    Object.keys(memo).forEach(function (k) { if (k.indexOf('adsense:') === 0) delete memo[k]; });
    try {
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf(MEMO_PREFIXE + 'adsense:') === 0) sessionStorage.removeItem(k); });
    } catch (e) {}
    revenusAdsense = null;
  }

  function eurosAds(v) {
    if (v === null || v === undefined || isNaN(v)) return '—';
    return Number(v).toLocaleString('fr-FR', { style: 'currency', currency: (adsenseDonnees && adsenseDonnees.r && adsenseDonnees.r.devise) || 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function pctAds(v) {
    if (v === null || v === undefined || isNaN(v)) return '—';
    var p = v * 100;
    return p.toLocaleString('fr-FR', { maximumFractionDigits: p < 1 ? 2 : p < 10 ? 1 : 0 }) + ' %';
  }
  function nbAds(v) { return v === null || v === undefined ? '—' : nombreBilan(v); }

  function bornesAdsense() {
    var a = aujourdhuiParis();
    return bornesPeriode(adsensePeriode ? adsensePeriode.etat() : periodeDuMois(a), a, ADSENSE_DEBUT);
  }

  function loadAdsense() {
    if (!adsensePeriode) adsensePeriode = creeSelecteurPeriode('admin-adsense-periode', function () { chargeRapportAdsense(); });
    montreRetourAdsense();
    chargeRapportAdsense();
  }

  // Le résultat de la connexion, une fois, en haut de l'onglet.
  function montreRetourAdsense() {
    var el = document.getElementById('admin-adsense-message');
    if (!el) return;
    if (!adsenseRetour) { el.textContent = ''; el.className = 'adm-ads-message'; return; }
    var m = ADSENSE_RETOURS[adsenseRetour] || ADSENSE_RETOURS.google;
    el.className = 'adm-ads-message est-' + m[0];
    el.textContent = m[1];
    adsenseRetour = '';
  }

  function chargeRapportAdsense() {
    var b = bornesAdsense();
    var lib = document.getElementById('admin-adsense-libelle');
    if (lib) lib.textContent = b.libelle;
    var cle = b.debut + ':' + b.fin;
    if (b.aVenir) {
      adsenseDonnees = { cle: cle, aVenir: true };
      contenuAdsense(false);
      var con = document.getElementById('admin-adsense-connexion');
      if (con) { con.className = 'adm-ads-connexion'; con.innerHTML = "<p>Cette période n'a pas encore commencé.</p>"; }
      return;
    }
    adsenseDonnees = { cle: cle, charge: true };
    chargementAdsense();
    adsenseLu('rapport', { debut: b.debut, fin: b.fin }).then(function (r) {
      if (!adsenseDonnees || adsenseDonnees.cle !== cle) return;
      if (!r || r.code) {
        adsenseDonnees = { cle: cle, erreur: r || { code: 'reponse', message: 'Réponse vide.' } };
        contenuAdsense(false);
        montreConnexion(adsenseDonnees.erreur);
        return;
      }
      adsenseDonnees = { cle: cle, r: r, b: b };
      montreConnexion(null, r);
      rendAdsense();
    });
  }

  function contenuAdsense(visible) {
    var c = document.getElementById('admin-adsense-contenu');
    if (c) c.classList.toggle('hidden', !visible);
  }
  function chargementAdsense() {
    contenuAdsense(true);
    ['admin-adsense-revenu', 'admin-adsense-rpm-pages', 'admin-adsense-rpm-impr', 'admin-adsense-clics', 'admin-adsense-cpc'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.textContent = '-';
    });
    ['admin-adsense-pays', 'admin-adsense-pages', 'admin-adsense-langues', 'admin-adsense-appareils', 'admin-adsense-formats', 'admin-adsense-blocs', 'admin-adsense-paiements', 'admin-adsense-compte'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.innerHTML = '<p class="bil-vide">Chargement...</p>';
    });
    drawChart(document.getElementById('admin-adsense-chart'), [], { loading: true });
    drawChart(document.getElementById('admin-adsense-rpm-chart'), [], { loading: true });
  }

  // La ligne de la connexion : ce qui manque et le bouton qui va avec, ou le
  // compte connecté et « Déconnecter ».
  function montreConnexion(erreur, r) {
    var el = document.getElementById('admin-adsense-connexion');
    if (!el) return;
    var aFaire = true, texte, boutons = '';
    var code = erreur ? erreur.code : '';
    if (!erreur && !r) {
      el.innerHTML = '';
      return;
    }
    if (!erreur) {
      aFaire = false;
      texte = 'Connecté au compte <strong>' + esc(r.compte || 'pub-3699606544344200') + '</strong>' + (r.fuseau ? ' · jours de ' + esc(r.fuseau) : '');
      boutons = '<button type="button" class="btn btn-sm adm-btn--discret" data-adsense-deconnecter>Déconnecter</button>';
    } else if (code === 'non_configure') {
      texte = "Il manque <strong>ADSENSE_CLIENT_ID</strong> ou <strong>ADSENSE_CLIENT_SECRET</strong> dans les secrets de Supabase (Edge Functions › Secrets).";
    } else if (code === 'non_connecte') {
      texte = "AdSense n'est pas encore connecté. Le bouton ouvre Google : choisissez le compte qui possède le compte AdSense et acceptez la lecture des données.";
      boutons = '<button type="button" class="btn btn-sm btn-primary" data-adsense-connecter>Connecter AdSense</button>';
    } else if (code === 'reconnecter') {
      texte = "Google a retiré l'accès (mot de passe changé, accès révoqué, ou application restée en statut «\u00a0Test\u00a0» plus de 7\u00a0jours)\u00a0: reconnectez AdSense.";
      boutons = '<button type="button" class="btn btn-sm btn-primary" data-adsense-connecter>Reconnecter AdSense</button>';
    } else if (code === 'api_desactivee') {
      texte = "L'API <strong>AdSense Management</strong> n'est pas activée dans le projet Google Cloud (APIs et services › Bibliothèque).";
      boutons = '<button type="button" class="btn btn-sm" data-adsense-reessayer>Réessayer</button>';
    } else if (code === 'jeton') {
      texte = "La session de l'admin a expiré : rechargez la page et reconnectez-vous.";
    } else {
      texte = 'Lecture impossible' + (erreur.message ? ' : ' + esc(String(erreur.message).slice(0, 300)) : '.');
      boutons = '<button type="button" class="btn btn-sm" data-adsense-reessayer>Réessayer</button>'
        + (code === 'refuse' || code === 'client' ? '<button type="button" class="btn btn-sm" data-adsense-connecter>Reconnecter</button>' : '');
    }
    el.className = 'adm-ads-connexion' + (aFaire ? ' est-a-faire' : '');
    el.innerHTML = '<p>' + texte + '</p>' + (boutons ? '<div class="adm-ads-connexion-actions">' + boutons + '</div>' : '');
  }

  function connecterAdsense(bouton) {
    if (bouton) { bouton.disabled = true; bouton.textContent = 'Ouverture de Google…'; }
    appelAdsense('connecter').then(function (r) {
      if (r && r.url && /^https:\/\/accounts\.google\.com\//.test(r.url)) { location.href = r.url; return; }
      if (bouton) bouton.disabled = false;
      montreConnexion(r && r.code ? r : { code: 'reponse', message: 'Pas de lien de connexion.' });
    });
  }
  var _deconnexionArmee = 0;
  function deconnecterAdsense(bouton) {
    var maintenant = Date.now();
    // Un second appui dans les cinq secondes confirme (jamais un double
    // clic : il faut au moins 0,4 s entre les deux).
    if (!_deconnexionArmee || maintenant - _deconnexionArmee > 5000 || maintenant - _deconnexionArmee < 400) {
      if (_deconnexionArmee && maintenant - _deconnexionArmee < 400) return;
      _deconnexionArmee = maintenant;
      bouton.textContent = 'Confirmer la déconnexion';
      bouton.classList.add('adm-btn--danger');
      setTimeout(function () {
        if (_deconnexionArmee === maintenant && bouton.isConnected) {
          _deconnexionArmee = 0;
          bouton.textContent = 'Déconnecter';
          bouton.classList.remove('adm-btn--danger');
        }
      }, 5000);
      return;
    }
    _deconnexionArmee = 0;
    bouton.disabled = true;
    appelAdsense('deconnecter').then(function (r) {
      oublieAdsense();
      if (r && r.code) { bouton.disabled = false; montreConnexion(r); return; }
      chargeRapportAdsense();
    });
  }

  function rendAdsense() {
    var x = adsenseDonnees;
    if (!x || !x.r) return;
    var r = x.r, b = x.b;
    var t = r.totaux || null;
    var aujourdhui = aujourdhuiParis();
    contenuAdsense(true);
    var ecrit = function (id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; };
    var erreurs = r.erreurs || {};
    if (t) {
      var joursEcoules = ecartJours(b.debut, b.fin) + 1;
      ecrit('admin-adsense-revenu', eurosAds(t.revenu));
      ecrit('admin-adsense-revenu-sub', joursEcoules > 1 ? eurosAds(t.revenu / joursEcoules) + ' par jour en moyenne' : ' ');
      ecrit('admin-adsense-rpm-pages', eurosAds(t.rpmPages));
      ecrit('admin-adsense-rpm-pages-sub', t.pages !== null ? nbAds(t.pages) + ' pages vues' : ' ');
      ecrit('admin-adsense-rpm-impr', eurosAds(t.rpmImpr));
      ecrit('admin-adsense-rpm-impr-sub', t.impressions !== null ? nbAds(t.impressions) + ' impressions' : ' ');
      ecrit('admin-adsense-clics', nbAds(t.clics));
      ecrit('admin-adsense-clics-sub', t.ctr !== null ? 'CTR ' + pctAds(t.ctr) + ' des pages vues' : (t.ctrImpr !== null ? 'CTR ' + pctAds(t.ctrImpr) + ' des impressions' : ' '));
      ecrit('admin-adsense-cpc', eurosAds(t.cpc));
      ecrit('admin-adsense-cpc-sub', t.visibilite !== null && t.visibilite !== undefined ? 'Visibilité ' + pctAds(t.visibilite) : ' ');
      var note = [];
      if (t.demandes) note.push(nbAds(t.demandes) + " demandes d'annonces, servies à " + pctAds(t.couverture));
      if (t.pages && t.impressions !== null) note.push((t.impressions / t.pages).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' annonces affichées par page vue');
      if (b.fin === aujourdhui) note.push("les chiffres d'aujourd'hui sont partiels");
      ecrit('admin-adsense-note', note.length ? majuscule(note.join(' · ')) + '.' : '');
    } else {
      ['admin-adsense-revenu', 'admin-adsense-rpm-pages', 'admin-adsense-rpm-impr', 'admin-adsense-clics', 'admin-adsense-cpc'].forEach(function (id) { ecrit(id, '—'); });
      ecrit('admin-adsense-note', erreurs.jours ? 'Les revenus par jour ne se lisent pas : ' + erreurs.jours.texte : '');
    }

    // Les courbes : le revenu, puis les deux RPM, sur les cases de la période.
    var nbAxe = ecartJours(b.debut, b.finAxe) + 1;
    var grain = grainDe(nbAxe);
    var cases = casesPeriode(b.debut, b.finAxe, aujourdhui, grain);
    var parJour = {};
    (r.jours || []).forEach(function (j) { parJour[j.jour] = j; });
    var sommes = cases.map(function (c) {
      var s = { revenu: 0, pages: 0, impressions: 0, aPages: false, aImpr: false };
      c.jours.forEach(function (iso) {
        var j = parJour[iso];
        if (!j) return;
        s.revenu += Number(j.revenu) || 0;
        if (j.pages !== null && j.pages !== undefined) { s.pages += Number(j.pages) || 0; s.aPages = true; }
        if (j.impressions !== null && j.impressions !== undefined) { s.impressions += Number(j.impressions) || 0; s.aImpr = true; }
      });
      return s;
    });
    ecrit('admin-adsense-chart-titre', 'Revenus ' + GRAINS[grain].toLowerCase());
    ecrit('admin-adsense-rpm-titre', 'RPM ' + GRAINS[grain].toLowerCase());
    _adsenseCouches = [{
      cle: 'adsense', teinte: 'adsense', nom: 'Revenus', couleur: '#BE185D', axe: 'gauche', unite: '',
      points: cases.map(function (c, i) {
        if (c.aVenir) return { label: c.label, infobulle: c.infobulle, total: null };
        return { label: c.label, infobulle: c.infobulle, total: sommes[i].revenu, texte: eurosAds(sommes[i].revenu) };
      })
    }];
    _adsenseOpts = { uniteAxe: ' €', decimal: true, messageVide: erreurs.jours ? 'Revenus indisponibles' : undefined };
    function rpm(cle, nom, teinteCle, couleur, champ, drapeau) {
      return {
        cle: cle, teinte: teinteCle, nom: nom, couleur: couleur, axe: 'gauche', unite: '',
        legende: t ? eurosAds(t[cle]) : '—',
        points: cases.map(function (c, i) {
          var s = sommes[i];
          if (c.aVenir || !s[drapeau] || !s[champ]) return { label: c.label, infobulle: c.infobulle, total: null };
          var v = s.revenu / s[champ] * 1000;
          return { label: c.label, infobulle: c.infobulle, total: v, texte: eurosAds(v) };
        })
      };
    }
    _adsenseRpm = [
      rpm('rpmPages', 'RPM des pages', 'adsense', '#BE185D', 'pages', 'aPages'),
      rpm('rpmImpr', 'RPM des impressions', 'impr', '#2563EB', 'impressions', 'aImpr')
    ];
    _adsenseRpmOpts = { uniteAxe: ' €', decimal: true };
    dessineAdsense();

    // Les tableaux.
    var totalRevenu = t ? t.revenu : 0;
    function part(v) { return totalRevenu ? pctAds((Number(v) || 0) / totalRevenu) : '—'; }
    function place(id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; }
    function vide(cle, texte) {
      return '<p class="bil-vide">' + (erreurs[cle] ? 'Lecture impossible : ' + esc(erreurs[cle].texte) : texte) + '</p>';
    }
    function table(entetes, lignes, totalLigne) {
      return '<div class="adm-table-defile"><table class="adm-table"><thead><tr>' + entetes.map(function (h, i) {
        return '<th' + (i === 0 ? ' class="bil-gauche"' : '') + '>' + h + '</th>';
      }).join('') + '</tr></thead><tbody>' + lignes.join('') + (totalLigne || '') + '</tbody></table></div>';
    }
    function cellules(vals) { return vals.map(function (v, i) { return i === 0 ? v : '<td>' + v + '</td>'; }).join(''); }

    var pays = r.pays || [];
    place('admin-adsense-pays', pays.length ? table(
      ['Pays', 'Revenus', 'Part', 'Pages vues', 'RPM pages', 'Impressions', 'RPM impr.', 'Clics', 'CTR'],
      pays.slice(0, 25).map(function (p) {
        return '<tr>' + cellules(['<td class="bil-gauche">' + esc(p.nom || p.code) + '</td>', eurosAds(p.revenu), part(p.revenu), nbAds(p.pages), eurosAds(p.rpmPages), nbAds(p.impressions), eurosAds(p.rpmImpr), nbAds(p.clics), pctAds(p.ctr)]) + '</tr>';
      }),
      t ? '<tr class="adm-table-total">' + cellules(['<td class="bil-gauche">Tous les pays</td>', eurosAds(t.revenu), '100 %', nbAds(t.pages), eurosAds(t.rpmPages), nbAds(t.impressions), eurosAds(t.rpmImpr), nbAds(t.clics), pctAds(t.ctr)]) + '</tr>' : ''
    ) + (pays.length > 25 ? '<p class="bil-vide">Les 25 premiers pays sur ' + pays.length + '.</p>' : '') : vide('pays', 'Aucun revenu sur la période.'));

    var pages = r.pages || [];
    var notePages = r.pagesTotal > r.pagesLues
      ? '<p class="bil-vide">Calculé sur les ' + nombreBilan(r.pagesLues) + ' adresses qui rapportent le plus (' + nombreBilan(r.pagesTotal) + ' en tout).</p>' : '';
    place('admin-adsense-pages', pages.length ? table(
      ['Page', 'Revenus', 'Part', 'Pages vues', 'RPM pages', 'Clics', 'CTR'],
      pages.map(function (p) {
        return '<tr>' + cellules(['<td class="adm-ads-page">' + esc(p.chemin) + '</td>', eurosAds(p.revenu), part(p.revenu), nbAds(p.pages), eurosAds(p.rpmPages), nbAds(p.clics), pctAds(p.ctr)]) + '</tr>';
      })
    ) + notePages : vide('pages', 'Aucune page sur la période.'));

    var langues = r.langues || [];
    place('admin-adsense-langues', langues.length ? table(
      ['Langue', 'Revenus', 'Part', 'Pages vues', 'RPM pages', 'CTR'],
      langues.map(function (l) {
        return '<tr>' + cellules(['<td class="bil-gauche">' + esc(ADSENSE_LANGUES[l.langue] || l.langue) + '</td>', eurosAds(l.revenu), part(l.revenu), nbAds(l.pages), eurosAds(l.rpmPages), pctAds(l.ctr)]) + '</tr>';
      })
    ) : vide('pages', 'Aucune page sur la période.'));

    var appareils = r.appareils || [];
    place('admin-adsense-appareils', appareils.length ? table(
      ['Appareil', 'Revenus', 'Part', 'Pages vues', 'RPM pages', 'CTR'],
      appareils.map(function (a) {
        return '<tr>' + cellules(['<td class="bil-gauche">' + esc(a.nom || a.code) + '</td>', eurosAds(a.revenu), part(a.revenu), nbAds(a.pages), eurosAds(a.rpmPages), pctAds(a.ctr)]) + '</tr>';
      })
    ) : vide('appareils', 'Aucun revenu sur la période.'));

    var formats = r.formats || [];
    place('admin-adsense-formats', formats.length ? table(
      ['Format', 'Revenus', 'Part', 'Impressions', 'RPM impr.', 'CTR'],
      formats.map(function (f) {
        return '<tr>' + cellules(['<td class="bil-gauche">' + esc(f.nom || f.code) + '</td>', eurosAds(f.revenu), part(f.revenu), nbAds(f.impressions), eurosAds(f.rpmImpr), pctAds(f.ctrImpr)]) + '</tr>';
      })
    ) : vide('formats', 'Aucun revenu sur la période.'));

    var blocs = r.blocs || [];
    place('admin-adsense-blocs', blocs.length ? table(
      ['Bloc', 'Revenus', 'Impressions', 'RPM impr.', 'CTR'],
      blocs.map(function (u) {
        return '<tr>' + cellules(['<td class="bil-gauche">' + esc(u.nom || u.id || 'Sans nom') + '</td>', eurosAds(u.revenu), nbAds(u.impressions), eurosAds(u.rpmImpr), pctAds(u.ctrImpr)]) + '</tr>';
      })
    ) : vide('blocs', 'Aucun bloc sur la période.'));

    var pai = r.paiements;
    place('admin-adsense-paiements', pai ? (
      '<p class="adm-ads-solde">' + esc(pai.solde || '—') + '</p><p class="adm-ads-solde-sub">Solde pas encore payé</p>'
      + (pai.derniers && pai.derniers.length ? table(['Payé le', 'Montant'], pai.derniers.map(function (p) {
        return '<tr><td class="bil-gauche">' + (p.jour ? esc(jourLong(p.jour)) : '—') + '</td><td>' + esc(p.montant) + '</td></tr>';
      })) : '<p class="bil-vide">Aucun paiement encore.</p>')
    ) : vide('paiements', 'Aucun paiement.'));

    var sites = r.sites || [], alertes = r.alertes || [];
    var htmlCompte = '';
    if (sites.length) {
      htmlCompte += '<ul class="adm-ads-liste">' + sites.map(function (s) {
        var e = ADSENSE_SITES[s.etat] || ['info', s.etat || '?'];
        return '<li><span class="adm-badge adm-badge--' + e[0] + '">' + esc(e[1]) + '</span><span><strong>' + esc(s.domaine) + '</strong> · annonces automatiques ' + (s.annoncesAuto ? 'activées' : 'désactivées') + '</span></li>';
      }).join('') + '</ul>';
    } else if (erreurs.sites) htmlCompte += vide('sites', '');
    if (alertes.length) {
      htmlCompte += '<ul class="adm-ads-liste" style="margin-top:.9rem">' + alertes.map(function (a) {
        var g = ADSENSE_GRAVITES[a.gravite] || ['info', a.gravite || 'Info'];
        return '<li><span class="adm-badge adm-badge--' + g[0] + '">' + esc(g[1]) + '</span><span>' + esc(a.message) + '</span></li>';
      }).join('') + '</ul>';
    } else if (erreurs.alertes) htmlCompte += vide('alertes', '');
    else htmlCompte += '<p class="bil-vide">Aucune alerte.</p>';
    place('admin-adsense-compte', htmlCompte);
  }

  function dessineAdsense() {
    if (_adsenseCouches) {
      _adsenseCouches.forEach(function (c) { c.couleur = teinte(c.teinte, c.couleur); });
      drawChart(document.getElementById('admin-adsense-chart'), _adsenseCouches, _adsenseOpts);
    }
    if (_adsenseRpm) {
      _adsenseRpm.forEach(function (c) {
        c.visible = adsenseRpmVues[c.cle];
        c.couleur = teinte(c.teinte, c.couleur);
      });
      var el = document.getElementById('admin-adsense-rpm-legende');
      if (el) {
        el.innerHTML = _adsenseRpm.map(function (c) {
          return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
            + ' style="--leg:' + c.couleur + '" data-adsense-courbe="' + c.cle + '"'
            + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
            + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
            + '<span class="stats-leg-val">' + esc(c.legende) + '</span>'
            + '</button>';
        }).join('');
      }
      drawChart(document.getElementById('admin-adsense-rpm-chart'), _adsenseRpm, _adsenseRpmOpts);
    }
  }

  function loadDistance() {
    var listEl = document.getElementById('admin-distance-list');
    var elD = document.getElementById('admin-distance-total');
    var elFins = document.getElementById('admin-distance-fins');
    var elNote = document.getElementById('admin-distance-note');
    var depuis = dateDebutDistanceLisible();
    if (listEl) listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>';
    if (elNote) elNote.textContent = 'Les parties jouées chacun sur son téléphone et arrivées au résultat, depuis le ' + depuis + ', premier jour du mode à distance. Une partie se joue sur deux téléphones : les deux arrivent au résultat quand tout va bien, un seul si l\'autre a fermé la page avant.';
    if (!joursDepuisDebutDistance()) {
      if (elD) elD.textContent = '—'; if (elFins) elFins.textContent = '';
      if (listEl) listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">La mesure commence le ' + esc(depuis) + '.</p>';
      return;
    }
    chargeSalonParPage().then(function (rows) {
      if (!Array.isArray(rows)) throw new Error('pas de rpc');
      var fins = {}, totalFins = 0;
      rows.forEach(function (x) {
        var c = canon(x.quiz_slug);
        if (!c) return;
        var f = Number(x.fins) || 0;
        fins[c] = (fins[c] || 0) + f;
        totalFins += f;
      });
      var slugs = PAGES_DISTANCE.slice();
      Object.keys(fins).forEach(function (k) { if (slugs.indexOf(k) === -1) slugs.push(k); });
      var lignes = slugs.map(function (slug) {
        var f = fins[slug] || 0;
        return { slug: slug, fins: f, parties: partiesDistance(f) };
      }).sort(function (a, b) { return b.parties - a.parties || b.fins - a.fins; });
      if (elD) elD.textContent = partiesDistance(totalFins).toLocaleString('fr-FR');
      if (elFins) elFins.textContent = totalFins.toLocaleString('fr-FR') + ' téléphones arrivés au résultat';
      var max = Math.max(1, lignes.reduce(function (m, l) { return Math.max(m, l.parties); }, 0));
      var html = '<div class="stats-entetes stats-entetes--distance">'
        + '<span class="stats-entete-nom">Test</span>'
        + '<span class="stats-tri" style="--col:var(--adm-s-finis)">Parties à distance</span>'
        + '</div>';
      html += lignes.map(function (l) {
        var bulle = nomQuiz(l.slug) + ' · ' + l.parties.toLocaleString('fr-FR') + ' parties à distance finies, ' + l.fins.toLocaleString('fr-FR') + ' téléphones arrivés au résultat depuis le ' + depuis;
        return '<div class="stats-row stats-row--distance" style="--part:' + Math.round((l.parties / max) * 100) + '%" title="' + esc(bulle) + '">'
          + '<span class="stats-row-name">' + esc(nomQuiz(l.slug)) + '</span>'
          + '<span class="stats-cell stats-cell--finis">' + l.parties.toLocaleString('fr-FR')
          + (l.fins ? '<span class="stats-cell-jour" title="Téléphones arrivés au résultat">' + l.fins.toLocaleString('fr-FR') + ' tél.</span>' : '') + '</span>'
          + '</div>';
      }).join('');
      if (listEl) listEl.innerHTML = html;
    }).catch(function () {
      if (listEl) listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">Les parties à distance ne remontent pas : les fonctions salon_parties ne répondent pas (migration non appliquée, ou délai de trois secondes dépassé).</p>';
      if (elD) elD.textContent = '-'; if (elFins) elFins.textContent = '';
    });
  }

  function chargeLancements() {
    var elTotal = document.getElementById('admin-lances-total');
    statsRpc('get_quiz_starts_total').then(function (v) {
      var n = Array.isArray(v) ? (v[0] && (v[0].get_quiz_starts_total != null ? v[0].get_quiz_starts_total : v[0])) : v;
      if (n == null || isNaN(Number(n))) throw new Error('pas de rpc');
      if (elTotal) elTotal.textContent = Number(n).toLocaleString('fr-FR');
      return statsRpc('get_quiz_starts_counts');
    }).then(function (rows) {
      if (!Array.isArray(rows) || rows.error) throw new Error('pas de rpc');
      var map = {};
      fusionneComptes(rows).forEach(function (r) { map[r.quiz_slug] = r.total; });
      statsLances = map;
      renderStatsList();
      // La serie quotidienne arrive apres : elle borne la fenetre commune.
      statsRpcPages('get_quiz_starts_daily_par_quiz', { p_days: joursCharges, p_tz: fuseau() })
        .then(function (jours) {
          if (!Array.isArray(jours) || jours.error) return;
          var idx = {};
          jours.forEach(function (r) {
            var slug = canon(r.quiz_slug), k = rowDateKey(r);
            if (!slug || !k) return;
            if (!idx[slug]) idx[slug] = {};
            idx[slug][k] = (idx[slug][k] || 0) + rowTotal(r);
          });
          // Le 21 août 2026 est un jour partiel : la mesure des lancés a été
          // mise en service en cours de journée, alors que les complétions y
          // comptent depuis minuit. On retire ce jour-là à la source, pour
          // que courbes, sommes de période et taux en héritent tous, et on
          // corrige d'autant les totaux déjà affichés. La date est en dur :
          // c'est un fait historique, pas le premier jour de la fenêtre
          // chargée, qui finira par ne plus remonter jusque-là.
          var JOUR_PARTIEL = '2026-08-21';
          var retirePartiel = 0;
          Object.keys(idx).forEach(function (slug) {
            var v = idx[slug][JOUR_PARTIEL];
            if (v) {
              retirePartiel += v;
              if (statsLances && statsLances[slug] != null) statsLances[slug] = Math.max(0, statsLances[slug] - v);
            }
            delete idx[slug][JOUR_PARTIEL];
          });
          if (retirePartiel && elTotal && elTotal.textContent !== '—') {
            var totalBrut = parseInt(elTotal.textContent.replace(/\D/g, ''), 10);
            if (!isNaN(totalBrut)) elTotal.textContent = Math.max(0, totalBrut - retirePartiel).toLocaleString('fr-FR');
          }
          statsLancesParJour = idx;
          renderStatsList();
          if (_lastTotalSeries) renderTotalDaily(_lastTotalSeries);
          if (statsSelectedSlug) loadDaily(statsSelectedSlug);
        }).catch(function () {});
    }).catch(function () {
      // Migration pas encore appliquee : on le dit, on ne montre pas un zero
      // qui ressemblerait a une absence de trafic.
      statsLances = null;
      if (elTotal) elTotal.textContent = '—';
      var aide = document.getElementById('admin-stats-mesure-aide');
      if (aide) aide.textContent = 'Les lancés ne sont pas encore disponibles : la migration quiz_starts n\'est pas appliquée.';
      renderStatsList();
    });
  }

  // ── Fenetre commune aux deux mesures ────────────────────────────────
  // quiz_completions tourne depuis des mois, quiz_starts depuis sa mise en
  // service. Un rapport pris sur toute l'histoire de chacune compare des
  // milliers de parties finies a quelques dizaines de parties lancees, et
  // sort un pourcentage a quatre chiffres. Le taux n'a de sens que sur la
  // periode ou les deux comptent : depuis le premier lancement enregistre.
  // Seuil pour la COURBE de taux d'une page seulement : un point calcule sur
  // deux ou trois lancements saute dans tous les sens et rend le trace
  // illisible. Le tableau, lui, n'a plus de seuil : les deux nombres y sont
  // affiches a cote du rapport, chacun juge de l'echantillon.
  var MINI_PAGE = 5;

  // Debut de la fenetre : le premier jour COMPLET de mesure. Le jour partiel
  // de mise en service (21 aout) est deja retire de la serie a la source,
  // dans chargeLancements : le plus ancien jour restant est donc plein.
  function debutFenetre() {
    if (!statsLancesParJour) return null;
    var min = null;
    Object.keys(statsLancesParJour).forEach(function (slug) {
      Object.keys(statsLancesParJour[slug]).forEach(function (j) {
        if (statsLancesParJour[slug][j] > 0 && (min === null || j < min)) min = j;
      });
    });
    return min;
  }

  // Somme des deux compteurs d'une page sur la fenetre commune. Retourne null
  // tant que l'une des deux series manque : mieux vaut un tiret qu'un chiffre
  // faux.
  function comptesFenetre(slug) {
    var depuis = debutFenetre();
    if (!depuis || !statsParJour) return null;
    var l = statsLancesParJour[slug] || {}, f = statsParJour[slug] || {};
    var lances = 0, finis = 0;
    Object.keys(l).forEach(function (j) { if (j >= depuis) lances += l[j]; });
    Object.keys(f).forEach(function (j) { if (j >= depuis) finis += f[j]; });
    return { lances: lances, finis: finis, depuis: depuis };
  }

  // Une partie commencee avant la mise en service et finie apres compte comme
  // finie sans lancement : sur une fenetre courte, ca peut depasser 100 %. On
  // plafonne, un taux de finition ne peut pas etre superieur a un.
  function tauxDepuis(lances, finis) {
    if (!lances) return null;
    return Math.min(100, Math.round((finis / lances) * 100));
  }

  // « 2026-08-21 » devient « 21 août ».
  function jourCourt(iso) {
    var d = new Date(iso + 'T12:00:00Z');
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  }

  // ── Series quotidiennes par quiz : compteur du jour + tops / flops ──
  // 62 jours couvrent la comparaison la plus large (30 jours contre les 30
  // precedents) avec une marge pour le decalage de fuseau.
  function chargeParJour(jours) {
    jours = jours || joursCharges;
    joursCharges = jours;
    var tz = fuseau();
    statsRpcPages('get_quiz_daily_par_quiz', { p_days: jours, p_tz: tz }).then(function (rows) {
      if (Array.isArray(rows) && !rows.error) { indexeParJour(rows, false); return; }
      throw new Error('pas de rpc');
    }).catch(function () {
      // La fonction groupee n'est peut-etre pas encore deployee : on retombe
      // sur un appel par quiz, comme le fait deja la courbe totale.
      var slugs = statsCounts.map(function (r) { return r.quiz_slug; });
      if (slugs.length === 0) { indexeParJour([], false); return; }
      Promise.all(slugs.map(function (s) {
        return statsRpc('get_quiz_daily', { p_slug: s, p_days: jours, p_tz: tz })
          .then(function (r) { return Array.isArray(r) && !r.error ? r : null; })
          .catch(function () { return null; })
          .then(function (r) {
            if (r) return { slug: s, rows: r, utc: false };
            return statsRpc('get_quiz_daily', { p_slug: s, p_days: jours })
              .then(function (r2) { return { slug: s, rows: Array.isArray(r2) ? r2 : [], utc: true }; })
              .catch(function () { return { slug: s, rows: [], utc: false }; });
          });
      })).then(function (tous) {
        var plates = [], enUTC = false;
        tous.forEach(function (t) {
          if (t.utc) enUTC = true;
          t.rows.forEach(function (r) {
            plates.push({ quiz_slug: t.slug, day: rowDateKey(r), total: rowTotal(r) });
          });
        });
        indexeParJour(plates, enUTC);
      });
    });
  }
  function indexeParJour(rows, enUTC) {
    statsParJour = {};
    statsParJourUTC = enUTC;
    (rows || []).forEach(function (r) {
      var slug = canon(r.quiz_slug), k = rowDateKey(r);
      if (!slug || !k) return;
      if (!statsParJour[slug]) statsParJour[slug] = {};
      statsParJour[slug][k] = (statsParJour[slug][k] || 0) + rowTotal(r);
    });
    renderStatsList();
    renderMovers();
    // Les trois blocs de tete et la courbe du taux se calculent sur cette
    // serie : tant qu'elle n'etait pas la, le taux du jour affichait « lances
    // pas encore mesures ». Le rafraichissement n'etait declenche que par
    // l'arrivee des lancements, et l'ordre des deux reponses n'est pas
    // garanti : depuis que les completions se chargent en deux requetes, ce
    // sont elles qui arrivent en dernier et le taux restait vide. Chaque
    // serie redessine donc l'autre a son arrivee.
    if (_lastTotalSeries) renderTotalDaily(_lastTotalSeries);
    if (statsSelectedSlug) loadDaily(statsSelectedSlug);
  }
  // Cle AAAA-MM-JJ du jour situe n jours avant aujourd'hui, dans le meme
  // decoupage (local ou UTC) que les series recues.
  function isoNJoursAvant(n) {
    var d = new Date();
    if (statsParJourUTC) d.setUTCHours(0, 0, 0, 0); else d.setHours(0, 0, 0, 0);
    d = new Date(d.getTime() - n * 86400000);
    var an = statsParJourUTC ? d.getUTCFullYear() : d.getFullYear();
    var mo = (statsParJourUTC ? d.getUTCMonth() : d.getMonth()) + 1;
    var jo = statsParJourUTC ? d.getUTCDate() : d.getDate();
    return an + '-' + String(mo).padStart(2, '0') + '-' + String(jo).padStart(2, '0');
  }
  function parJourDuQuiz(slug) { return (statsParJour && statsParJour[slug]) || {}; }
  function sommeFenetre(slug, de, a) {
    var m = parJourDuQuiz(slug), t = 0;
    for (var i = de; i <= a; i++) t += m[isoNJoursAvant(i)] || 0;
    return t;
  }
  function comptagesDuJour(slug) { return parJourDuQuiz(slug)[isoNJoursAvant(0)] || 0; }

  function renderMovers() {
    var hausseEl = document.getElementById('admin-movers-hausse');
    var baisseEl = document.getElementById('admin-movers-baisse');
    if (!hausseEl || !baisseEl) return;
    if (!statsParJour) {
      hausseEl.innerHTML = baisseEl.innerHTML = '<p class="stats-movers-vide">Chargement...</p>';
      return;
    }
    // Fenetres selon le filtre : aujourd'hui vs hier, 7 derniers jours vs
    // les 7 precedents, 30 derniers vs les 30 precedents.
    var n = statsComp;
    var lignes = statsCounts.map(function (r) {
      var slug = r.quiz_slug;
      var actuel = sommeFenetre(slug, 0, n - 1);
      var avant = sommeFenetre(slug, n, 2 * n - 1);
      return { slug: slug, actuel: actuel, avant: avant, delta: actuel - avant };
    });
    function ligne(x) {
      var cls = x.delta > 0 ? 'est-plus' : 'est-moins';
      var badge;
      if (x.avant === 0 && x.actuel > 0) badge = 'nouveau';
      else {
        var pct = Math.round((x.delta / x.avant) * 100);
        badge = (x.delta > 0 ? '+' : '') + x.delta + ' (' + (pct > 0 ? '+' : '') + pct + ' %)';
      }
      return '<div class="stats-mover" title="' + esc(x.slug) + '">'
        + '<span class="stats-mover-nom">' + esc(nomQuiz(x.slug)) + '</span>'
        + '<span class="stats-mover-vals">' + x.avant.toLocaleString('fr-FR') + ' → ' + x.actuel.toLocaleString('fr-FR') + '</span>'
        + '<span class="stats-mover-delta ' + cls + '">' + badge + '</span>'
        + '</div>';
    }
    var hausses = lignes.filter(function (x) { return x.delta > 0; })
      .sort(function (a, b) { return b.delta - a.delta || b.actuel - a.actuel; }).slice(0, 5);
    var baisses = lignes.filter(function (x) { return x.delta < 0; })
      .sort(function (a, b) { return a.delta - b.delta || b.avant - a.avant; }).slice(0, 5);
    hausseEl.innerHTML = hausses.length ? hausses.map(ligne).join('')
      : '<p class="stats-movers-vide">Rien en hausse sur la période.</p>';
    baisseEl.innerHTML = baisses.length ? baisses.map(ligne).join('')
      : '<p class="stats-movers-vide">Rien en baisse sur la période. 🎉</p>';
  }

  // Total completions per day. Prefer the dedicated RPC; if it is missing
  // (not created yet) fall back to summing the per-quiz daily series.
  // Le fuseau de la personne qui regarde. La base groupe les completions par
  // jour ; sans cette information elle le fait en UTC, et le graphique compare
  // alors des jours UTC a des colonnes construites en heure locale. En France
  // l'ete, entre minuit et deux heures, la colonne du jour affichait donc zero
  // pendant que la barre de la veille absorbait la soiree en cours.
  function fuseau() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; }
    catch (e) { return 'UTC'; }
  }

  function loadTotalDaily(days) {
    var cv = document.getElementById('admin-stats-total-chart');
    drawLineChart(cv, null, { loading: true });
    var tz = fuseau();
    statsRpc('get_quiz_daily_total', { p_days: days, p_tz: tz }).then(function (rows) {
      if (Array.isArray(rows) && !rows.error) { renderTotalDaily(buildSeries(rows, days)); return; }
      throw new Error('no rpc');
    }).catch(function () {
      // La fonction avec fuseau n'est peut-etre pas encore deployee : on
      // retente sans, et les jours recus sont alors des jours UTC.
      return statsRpc('get_quiz_daily_total', { p_days: days }).then(function (rows) {
        if (Array.isArray(rows) && !rows.error) { renderTotalDaily(buildSeries(rows, days, true)); return; }
        throw new Error('no rpc');
      });
    }).catch(function () {
      // Dernier recours : on additionne la courbe de chaque quiz.
      var slugs = statsCounts.map(function (r) { return r.quiz_slug; });
      if (slugs.length === 0) { renderTotalDaily(buildSeries([], days)); return; }
      Promise.all(slugs.map(function (s) {
        return statsRpc('get_quiz_daily', { p_slug: s, p_days: days, p_tz: tz })
          .then(function (r) { return Array.isArray(r) && !r.error ? r : null; })
          .catch(function () { return null; })
          .then(function (r) {
            if (r) return r;
            return statsRpc('get_quiz_daily', { p_slug: s, p_days: days })
              .then(function (r2) { return Array.isArray(r2) ? r2 : []; }).catch(function () { return []; });
          });
      })).then(function (all) {
        var merged = [];
        all.forEach(function (rows) { if (Array.isArray(rows)) merged = merged.concat(rows); });
        renderTotalDaily(buildSeries(merged, days));
      });
    });
  }
  // ── Les trois courbes du graphique principal ────────────────────────
  // Lancés en bleu, terminés en rose, taux de finition en orange sur l'axe de
  // droite. Chacune se masque d'un clic sur sa vignette, comme les mesures de
  // la Search Console, et l'infobulle donne les trois valeurs du jour survolé.
  var COURBES = [
    { cle: 'lances', nom: 'Lancés',           couleur: '#3B82F6', axe: 'gauche', unite: '' },
    { cle: 'finis',  nom: 'Terminés',         couleur: '#EF4E88', axe: 'gauche', unite: '' },
    { cle: 'ratio',  nom: 'Taux de finition', couleur: '#F59E0B', axe: 'droite', unite: ' %' }
  ];
  // La couleur d'une serie vit dans css/admin.css (--adm-s-<cle>), en clair et
  // en sombre ; le script la lit au moment de dessiner. Le repli sert si la
  // feuille n'est pas chargee. Toujours un hexadecimal : le degrade sous la
  // courbe colle un suffixe d'opacite a la couleur.
  var TEINTES = { lances: 'lances', finis: 'finis', ratio: 'taux', visites: 'visites', vues: 'vues', pied: 'pied', blog: 'blog' };
  function teinte(cle, repli) {
    var app = document.getElementById('admin-app');
    var v = app ? getComputedStyle(app).getPropertyValue('--adm-s-' + (TEINTES[cle] || cle)).trim() : '';
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v : repli;
  }
  // Une mini-courbe des derniers jours dans une tuile : le trait, un voile
  // dessous et le point du jour. Rien d'autre, la tuile porte deja le chiffre.
  function sparkline(id, valeurs) {
    var svg = document.getElementById(id);
    if (!svg) return;
    var v = (valeurs || []).map(function (x) { return (x === null || x === undefined) ? null : Number(x); });
    var connus = v.filter(function (x) { return x !== null && !isNaN(x); });
    if (connus.length < 2) { svg.classList.add('est-vide'); svg.innerHTML = ''; return; }
    var W = 124, H = 42, pad = 3;
    var max = Math.max.apply(null, connus), min = Math.min.apply(null, connus);
    if (max === min) { max = min + 1; }
    var n = v.length;
    var pts = [];
    v.forEach(function (x, i) {
      if (x === null || isNaN(x)) return;
      pts.push([pad + (i / (n - 1)) * (W - 2 * pad), H - pad - ((x - min) / (max - min)) * (H - 2 * pad - 4)]);
    });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var aire = d + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (H - 1) + ' L' + pts[0][0].toFixed(1) + ' ' + (H - 1) + ' Z';
    var fin = pts[pts.length - 1];
    svg.innerHTML = '<path class="adm-spark-aire" d="' + aire + '"/><path d="' + d + '"/>'
      + '<circle cx="' + fin[0].toFixed(1) + '" cy="' + fin[1].toFixed(1) + '" r="3"/>';
    svg.classList.remove('est-vide');
  }
  // Le delta du jour par rapport a hier, en etiquette a cote du chiffre.
  function etiquetteDelta(id, aujourdhui, hier, libelle) {
    var el = document.getElementById(id);
    if (!el) return;
    if (aujourdhui === null || hier === null || aujourdhui === undefined || hier === undefined) { el.classList.add('hidden'); return; }
    var d = aujourdhui - hier;
    el.classList.remove('hidden', 'est-plus', 'est-moins');
    if (d > 0) el.classList.add('est-plus'); else if (d < 0) el.classList.add('est-moins');
    el.textContent = (d > 0 ? '+' : '') + d.toLocaleString('fr-FR') + ' ' + (libelle || 'vs hier');
    el.title = (libelle ? 'Période précédente : ' : 'Hier : ') + hier.toLocaleString('fr-FR');
  }
  var courbesVisibles = { lances: true, finis: true, ratio: true };

  // Total des lancements du jour, toutes pages confondues. null avant la mise
  // en service : la courbe s'interrompt au lieu de descendre a zero.
  function lancesDuJour(iso, horsImmediat) {
    if (!statsLancesParJour) return null;
    var depuis = null, total = 0, vu = false;
    Object.keys(statsLancesParJour).forEach(function (slug) {
      Object.keys(statsLancesParJour[slug]).forEach(function (j) {
        if (statsLancesParJour[slug][j] > 0 && (depuis === null || j < depuis)) depuis = j;
      });
    });
    if (depuis === null || iso < depuis) return null;
    Object.keys(statsLancesParJour).forEach(function (slug) {
      if (horsImmediat && !dansMoyenne(slug)) return;
      var v = statsLancesParJour[slug][iso];
      if (v != null) { total += v; vu = true; }
    });
    return vu || iso >= depuis ? total : null;
  }

  // Somme des parties finies d'un jour, en excluant les pages hors moyenne.
  // Elle se prend sur les series par page et non sur la courbe totale, qui
  // est un agregat deja fondu et donc indecomposable.
  function finisDuJourHorsImmediat(iso) {
    if (!statsParJour) return null;
    var total = 0;
    Object.keys(statsParJour).forEach(function (slug) {
      if (!dansMoyenne(slug)) return;
      total += statsParJour[slug][iso] || 0;
    });
    return total;
  }

  function construitCourbes(series) {
    var lances = series.map(function (p) {
      var iso = p.date.getFullYear() + '-' + String(p.date.getMonth() + 1).padStart(2, '0') + '-' + String(p.date.getDate()).padStart(2, '0');
      return { date: p.date, label: p.label, total: lancesDuJour(iso) };
    });
    // Le taux ecarte les pages a resultat immediat des deux cotes. La courbe
    // bleue et la rose, elles, gardent tout : ce sont des volumes.
    var ratio = series.map(function (p) {
      var iso = p.date.getFullYear() + '-' + String(p.date.getMonth() + 1).padStart(2, '0') + '-' + String(p.date.getDate()).padStart(2, '0');
      var l = statsLancesParJour ? lancesDuJour(iso, true) : null;
      var f = finisDuJourHorsImmediat(iso);
      if (l === null || l === 0 || f === null) return { date: p.date, label: p.label, total: null };
      return { date: p.date, label: p.label, total: Math.min(100, Math.round((f / l) * 100)) };
    });
    var par = { lances: lances, finis: series, ratio: ratio };
    return COURBES.map(function (c) {
      return { cle: c.cle, nom: c.nom, couleur: teinte(c.cle, c.couleur), axe: c.axe, unite: c.unite,
               visible: courbesVisibles[c.cle], points: par[c.cle] };
    });
  }

  function renderLegende(couches) {
    var el = document.getElementById('admin-stats-legende');
    if (!el) return;
    el.innerHTML = couches.map(function (c) {
      // Le chiffre de la vignette : somme sur la periode pour les volumes,
      // taux d'ensemble pour le ratio (et pas la moyenne des taux journaliers,
      // qui donnerait autant de poids a un jour creux qu'a un jour charge).
      var valeur = '—';
      var connus = c.points.filter(function (p) { return p.total !== null && p.total !== undefined; });
      if (connus.length) {
        if (c.cle === 'ratio') {
          var lc = couches.filter(function (x) { return x.cle === 'lances'; })[0];
          var fc = couches.filter(function (x) { return x.cle === 'finis'; })[0];
          // Somme des deux compteurs hors pages a resultat immediat, sur les
          // jours ou le taux existe. Une moyenne des taux journaliers
          // donnerait autant de poids a un jour creux qu'a un jour charge.
          var sl = 0, sf = 0;
          c.points.forEach(function (p, i) {
            if (p.total === null || p.total === undefined) return;
            var iso = p.date.getFullYear() + '-' + String(p.date.getMonth() + 1).padStart(2, '0') + '-' + String(p.date.getDate()).padStart(2, '0');
            sl += lancesDuJour(iso, true) || 0;
            sf += finisDuJourHorsImmediat(iso) || 0;
          });
          void lc; void fc;
          valeur = sl ? Math.min(100, Math.round((sf / sl) * 100)) + ' %' : '—';
        } else {
          valeur = connus.reduce(function (a, p) { return a + p.total; }, 0).toLocaleString('fr-FR');
        }
      }
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
        + ' style="--leg:' + c.couleur + '" data-courbe="' + c.cle + '"'
        + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.nom) + '</span>'
        + '<span class="stats-leg-val">' + valeur + '</span>'
        + '</button>';
    }).join('');
    el.querySelectorAll('.stats-leg').forEach(function (b) {
      b.addEventListener('click', function () {
        var cle = this.dataset.courbe;
        // Toujours au moins une courbe : un graphique vide n'apprend rien.
        var restantes = Object.keys(courbesVisibles).filter(function (k) { return courbesVisibles[k]; });
        if (courbesVisibles[cle] && restantes.length === 1) return;
        courbesVisibles[cle] = !courbesVisibles[cle];
        if (_lastTotalSeries) renderTotalDaily(_lastTotalSeries);
      });
    });
  }

  // Les trois blocs de tete : lances du jour, ratio du jour, finis du jour.
  // Le ratio du jour se lit sur la journee en cours uniquement, donc sans la
  // fenetre commune des taux par page : les deux compteurs portent bien sur
  // les memes heures. Il reste plafonne a 100, une partie commencee hier et
  // finie aujourd'hui comptant comme finie sans lancement du jour.
  function majTetes(series) {
    var finisJour = series.length ? series[series.length - 1].total : 0;
    var elFJ = document.getElementById('admin-finis-jour');
    if (elFJ) elFJ.textContent = finisJour.toLocaleString('fr-FR');

    var jour = isoNJoursAvant(0);
    var lancesJour = statsLancesParJour ? lancesDuJour(jour) : null;
    var elLJ = document.getElementById('admin-lances-jour');
    if (elLJ) elLJ.textContent = lancesJour === null ? '—' : lancesJour.toLocaleString('fr-FR');

    // Le ratio ecarte les pages a resultat immediat, des deux cotes du
    // rapport. Les deux compteurs au-dessus, eux, comptent tout : ce sont des
    // volumes, pas une mesure d'engagement.
    var lancesRatio = statsLancesParJour ? lancesDuJour(jour, true) : null;
    var finisRatio = finisDuJourHorsImmediat(jour);
    var elR = document.getElementById('admin-ratio-jour');
    var elRD = document.getElementById('admin-ratio-detail');
    if (elR) {
      if (lancesRatio === null || finisRatio === null || lancesRatio === 0) {
        elR.textContent = '—';
        if (elRD) elRD.textContent = lancesRatio === 0 ? 'aucune partie lancée aujourd\'hui' : 'lancés pas encore mesurés';
      } else {
        var pct = Math.min(100, Math.round((finisRatio / lancesRatio) * 100));
        elR.textContent = pct + ' %';
        if (elRD) elRD.textContent = finisRatio.toLocaleString('fr-FR') + ' finis sur ' + lancesRatio.toLocaleString('fr-FR') + ' lancés';
      }
    }
  }

  // Les quatorze derniers jours en mini-courbe dans chaque tuile, et le delta
  // du jour par rapport a hier a cote du chiffre.
  function majTuiles(series) {
    var n = series.length;
    var finis = series.slice(-14).map(function (p) { return p.total; });
    var lances = series.slice(-14).map(function (p) {
      var iso = p.date.getFullYear() + '-' + String(p.date.getMonth() + 1).padStart(2, '0') + '-' + String(p.date.getDate()).padStart(2, '0');
      return lancesDuJour(iso);
    });
    sparkline('adm-spark-finis', finis);
    sparkline('adm-spark-lances', lances);
    etiquetteDelta('adm-delta-finis', n ? series[n - 1].total : null, n > 1 ? series[n - 2].total : null);
    var jour = isoNJoursAvant(0), hier = isoNJoursAvant(1);
    etiquetteDelta('adm-delta-lances', statsLancesParJour ? lancesDuJour(jour) : null, statsLancesParJour ? lancesDuJour(hier) : null);
  }

  function renderTotalDaily(series) {
    majTetes(series);
    majTuiles(series);
    _lastTotalSeries = series;
    var couches = construitCourbes(series);
    renderLegende(couches);
    _lastTotalCouches = couches;
    drawChart(document.getElementById('admin-stats-total-chart'), couches, {});
  }

  // ── Liste par page, rangee par famille ──
  // Trois mesures possibles : les parties lancees, celles qui sont allees au
  // bout, et le rapport des deux. Le ratio est le seul qui reponde a « quelle
  // page decroche » ; les deux autres servent a le lire sans se tromper de
  // volume, d'ou le second nombre garde en gris a cote.
  // Somme d'une serie quotidienne sur les n derniers jours, aujourd'hui
  // compris. n = 1 donne la seule journee en cours.
  function sommePeriode(parJour, slug, n) {
    var m = parJour && parJour[slug];
    if (!m) return 0;
    var total = 0;
    for (var i = 0; i < n; i++) total += m[isoNJoursAvant(i)] || 0;
    return total;
  }

  // Les deux compteurs d'une page sur la periode selectionnee. Periode 0 :
  // les totaux de toute l'histoire, qui viennent des RPC de comptage et non
  // des series, faute de quoi on perdrait ce qui precede la fenetre chargee.
  function comptesPeriode(slug, terminesTotal) {
    if (statsPeriode === 0) {
      return { finis: terminesTotal, lances: statsLances ? (statsLances[slug] || 0) : 0, complet: true };
    }
    return {
      finis: sommePeriode(statsParJour, slug, statsPeriode),
      lances: statsLancesParJour ? sommePeriode(statsLancesParJour, slug, statsPeriode) : 0,
      complet: !!statsParJour
    };
  }

  // Ce qui s'est ajoute aujourd'hui, page par page. Affiche en petit a cote
  // de chaque chiffre : le cumul dit ou en est la page, le delta dit si elle
  // vit encore.
  function duJour(slug) {
    var j = isoNJoursAvant(0);
    var finis = statsParJour && statsParJour[slug] ? (statsParJour[slug][j] || 0) : 0;
    var lances = statsLancesParJour && statsLancesParJour[slug] ? (statsLancesParJour[slug][j] || 0) : 0;
    return { finis: finis, lances: lances, ratio: lances ? Math.min(100, Math.round((finis / lances) * 100)) : null };
  }

  // ── Pages dont les fins de partie n'arrivent jamais dans la serie ──
  // Le compteur general (get_quiz_counts) connait des parties terminees pour
  // cette page, mais la serie quotidienne n'en voit aucune, aucun jour, quelle
  // que soit la fenetre demandee. Le rapport finis/lances y vaut donc
  // mecaniquement zero, meme avec quatre-vingt-dix lancements dans la semaine.
  // Ce zero decrit un defaut de mesure, pas une page que personne ne termine :
  // l'afficher accuse la page a la place de la mesure. On preferre un tiret.
  //
  // La serie vide dans son ensemble ne prouve rien : tant qu'elle n'est pas
  // chargee, aucune page n'est declaree aveugle.
  function serieAveugle(slug, terminesTotal) {
    if (!terminesTotal || !statsParJour) return false;
    var vue = false;
    for (var k in statsParJour) { if (Object.prototype.hasOwnProperty.call(statsParJour, k)) { vue = true; break; } }
    if (!vue) return false;
    var m = statsParJour[canon(slug)];
    if (!m) return true;
    for (var j in m) if (Object.prototype.hasOwnProperty.call(m, j) && m[j]) return false;
    return true;
  }
  var MOTIF_AVEUGLE = 'fins de partie absentes de la série';

  // Les trois chiffres d'une page sur la periode choisie, prets a afficher.
  // Le ratio vaut null quand il ne veut rien dire : page a resultat immediat,
  // ou trop peu de lancements pour conclure.
  function troisValeurs(slug, terminesTotal) {
    var c = comptesPeriode(slug, terminesTotal);
    var res = { lances: c.lances, finis: c.finis, ratio: null, motif: '' };
    if (sansRatio(slug)) { res.motif = SANS_RATIO[canon(slug)]; return res; }
    if (serieAveugle(slug, terminesTotal)) { res.motif = MOTIF_AVEUGLE; return res; }
    // Sur toute l'histoire, le rapport melangerait des mois de completions et
    // quelques heures de lancements : on borne a la fenetre commune. Sur une
    // periode choisie, les deux series couvrent deja les memes jours.
    var d = statsPeriode === 0 ? comptesFenetre(slug) : c;
    // Plus de seuil minimum : les deux nombres sont affiches juste a cote,
    // donc masquer le rapport n'apprend rien de plus a personne. 2 finis sur
    // 2 lances, ca fait 100 %, et la colonne « Lancés » dit assez que
    // l'echantillon est mince.
    if (!d || !d.lances) {
      // Sur « Tout », une page qui a bien des lancements mais aucun dans la
      // fenetre commune n'est pas une page sans lancement : c'est la mesure
      // qui est trop jeune pour que le rapport ait un sens.
      res.motif = (statsPeriode === 0 && c.lances > 0) ? 'mesure des lancés trop récente' : 'aucun lancé';
      return res;
    }
    res.ratio = tauxDepuis(d.lances, d.finis);
    res.ratioFinis = d.finis;
    res.ratioLances = d.lances;
    return res;
  }

  function classeRatio(pct) {
    return pct < 40 ? ' est-faible' : (pct >= 70 ? ' est-fort' : '');
  }

  // Une valeur absente se range toujours en fin de liste, quel que soit le
  // sens : un tiret n'est ni grand ni petit.
  function cleTri(v) {
    var x = v[statsTri.col];
    return (x === null || x === undefined) ? null : x;
  }

  var COLONNES = [
    { cle: 'lances', nom: 'Lancés', couleur: 'hsl(217 91% 52%)' },
    { cle: 'finis',  nom: 'Finis',  couleur: 'hsl(338 72% 52%)' },
    { cle: 'ratio',  nom: 'Ratio',  couleur: 'hsl(38 92% 45%)' }
  ];

  function renderStatsList() {
    var listEl = document.getElementById('admin-stats-list');
    if (!listEl) return;
    if (statsCounts.length === 0) { listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">Aucune complétion pour le moment.</p>'; return; }

    var lignes = statsCounts.map(function (r) {
      return { slug: r.quiz_slug, famille: familleQuiz(r.quiz_slug), v: troisValeurs(r.quiz_slug, Number(r.total) || 0) };
    }).filter(function (l) {
      // Une page sans la moindre partie sur la periode choisie n'est pas de
      // cette periode : elle sortait une ligne a zero partout et faussait le
      // « N pages » de sa famille.
      return l.v.lances > 0 || l.v.finis > 0;
    });
    if (lignes.length === 0) {
      listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">Aucune partie sur cette période.</p>';
      return;
    }

    // Le fond des lignes suit la colonne de tri : classer par ratio dessine
    // les ratios, classer par volume dessine les volumes. L'echelle est
    // commune a toutes les familles pour qu'elles restent comparables.
    var maxGlobal = 1;
    if (statsTri.col !== 'ratio') {
      lignes.forEach(function (l) { if (l.v[statsTri.col] > maxGlobal) maxGlobal = l.v[statsTri.col]; });
    }

    // Sur « Tout », les finis portent des mois d'historique que les lances
    // n'ont pas encore. Les deux colonnes ne parlent alors pas de la meme
    // periode, et le ratio ne peut pas se calculer : on le dit une fois, au
    // lieu de laisser quarante tirets sans explication.
    var html = '';
    if (statsPeriode === 0 && lignes.some(function (l) { return l.v.motif === 'mesure des lancés trop récente'; })) {
      var depuis = debutFenetre();
      html += '<p class="stats-avis">Sur « Tout », les finis remontent à des mois que les lancés n\'ont pas encore : les deux colonnes ne couvrent pas la même période, et le ratio ne peut pas se calculer. '
        + (depuis ? 'Il apparaîtra à partir du ' + jourCourt(depuis) + '. ' : '')
        + 'Choisissez une période pour comparer ce qui est comparable.</p>';
    }
    // Une page aveugle ne se voit pas dans la liste : sa colonne Finis affiche
    // un zero comme une page qui vient d'ouvrir. On la nomme donc en clair,
    // sinon le tiret du ratio passe pour un oubli.
    var aveugles = lignes.filter(function (l) { return l.v.motif === MOTIF_AVEUGLE; });
    if (aveugles.length) {
      html += '<p class="stats-avis">'
        + (aveugles.length === 1
            ? 'Une page compte des parties terminées au total, mais aucune n\'apparaît dans la série quotidienne : '
            : aveugles.length + ' pages comptent des parties terminées au total, mais aucune n\'apparaît dans la série quotidienne : ')
        + esc(aveugles.map(function (l) { return nomQuiz(l.slug); }).join(', '))
        + '. Leur ratio vaudrait zéro quel que soit le nombre de lancés, il n\'est donc pas affiché.</p>';
    }
    html += '<div class="stats-entetes">'
      + '<span class="stats-entete-nom">Page</span>'
      + COLONNES.map(function (c) {
          var actif = statsTri.col === c.cle;
          var fleche = !actif ? '⇅' : (statsTri.sens === -1 ? '▼' : '▲');
          // Sur « Tout », la colonne des lancés ne couvre pas des mois comme
          // celle des finis : on date sa mesure dans l'en-tête, sinon une
          // vieille page à 12 finis pour 0 lancé ressemble à un bug.
          var note = (c.cle === 'lances' && statsPeriode === 0 && debutFenetre())
            ? '<span class="stats-tri-note">dep. ' + esc(jourCourt(debutFenetre())) + '</span>' : '';
          return '<button type="button" class="stats-tri' + (actif ? ' est-actif' : '') + '"'
            + ' style="--col:' + c.couleur + '" data-tri="' + c.cle + '"'
            + ' aria-label="Trier par ' + c.nom + (actif && statsTri.sens === -1 ? ', décroissant' : ', croissant') + '">'
            + c.nom + '<span class="stats-tri-fleche" aria-hidden="true">' + fleche + '</span>' + note + '</button>';
        }).join('')
      + '</div>';

    ['test', 'quiz', 'jeu'].forEach(function (fam) {
      var groupe = lignes.filter(function (l) { return l.famille === fam; }).sort(function (a, b) {
        var x = cleTri(a.v), y = cleTri(b.v);
        if (x === null && y === null) return 0;
        if (x === null) return 1;   // les valeurs absentes finissent en bas
        if (y === null) return -1;
        return (x - y) * statsTri.sens;
      });
      if (groupe.length === 0) return;
      var totalFam = groupe.reduce(function (acc, l) { return acc + l.v.finis; }, 0);
      html += '<div class="stats-groupe stats-fam-' + fam + '">'
        + '<div class="stats-groupe-tete">'
        + '<span class="stats-groupe-pastille" aria-hidden="true"></span>'
        + '<span class="stats-groupe-nom">' + LIBELLE_FAMILLE[fam] + '</span>'
        + '<span class="stats-groupe-compte">' + groupe.length + ' page' + (groupe.length > 1 ? 's' : '')
        + ' · ' + totalFam.toLocaleString('fr-FR') + ' finis</span>'
        + '</div>';
      html += groupe.map(function (l) {
        var base = statsTri.col === 'ratio' ? (l.v.ratio || 0) : l.v[statsTri.col];
        var pct = statsTri.col === 'ratio'
          ? Math.max(0, Math.min(100, base))
          : Math.round((Math.max(0, base) / maxGlobal) * 100);
        // Le delta du jour, en tout petit sous chaque chiffre. Rien ne
        // s'affiche quand il ne s'est rien passe : un « +0 » repete trois
        // fois sur quarante lignes, ca fait cent vingt fois rien a lire.
        var j = duJour(l.slug);
        var delta = function (n, suffixe) {
          return n ? '<span class="stats-cell-jour" title="Aujourd\'hui">+' + n.toLocaleString('fr-FR') + (suffixe || '') + '</span>' : '';
        };
        var ratioCell = l.v.ratio === null
          ? '<span class="stats-cell stats-cell--ratio est-vide">—</span>'
          : '<span class="stats-cell stats-cell--ratio' + classeRatio(l.v.ratio) + '">' + l.v.ratio + ' %'
            + (j.ratio !== null && !sansRatio(l.slug) ? '<span class="stats-cell-jour" title="Taux du jour">' + j.ratio + ' %</span>' : '')
            + '</span>';
        var bulle = nomQuiz(l.slug) + ' · ' + l.slug
          + (l.v.ratio === null ? ' · ' + l.v.motif
             : ' · ' + l.v.ratioFinis.toLocaleString('fr-FR') + ' finis sur ' + l.v.ratioLances.toLocaleString('fr-FR') + ' lancés');
        return '<button class="stats-row' + (l.slug === statsSelectedSlug ? ' active' : '') + '"'
          + ' style="--part:' + pct + '%" data-slug="' + esc(l.slug) + '" title="' + esc(bulle) + '">'
          + '<span class="stats-row-name">' + esc(nomQuiz(l.slug)) + '</span>'
          + '<span class="stats-cell stats-cell--lances">' + l.v.lances.toLocaleString('fr-FR') + delta(j.lances) + '</span>'
          + '<span class="stats-cell stats-cell--finis">' + l.v.finis.toLocaleString('fr-FR') + delta(j.finis) + '</span>'
          + ratioCell
          + '</button>';
      }).join('');
      html += '</div>';
    });
    listEl.innerHTML = html;

    listEl.querySelectorAll('.stats-tri').forEach(function (b) {
      b.addEventListener('click', function () {
        var col = this.dataset.tri;
        // Re-cliquer la colonne active inverse le sens ; en changer repart du
        // decroissant, qui est ce qu'on veut voir neuf fois sur dix.
        if (statsTri.col === col) statsTri.sens = -statsTri.sens;
        else { statsTri.col = col; statsTri.sens = -1; }
        var aide = document.getElementById('admin-stats-mesure-aide');
        if (aide) {
          aide.textContent = statsTri.col === 'ratio'
            ? 'Trié par taux de finition. Rouge sous 40 %, vert à partir de 70 %. Un tiret : page sans parcours à finir (résultat immédiat, jeu sans fin de partie), ou aucun lancé enregistré.'
            : 'Trié par ' + (statsTri.col === 'lances' ? 'parties lancées' : 'parties finies') + '. Cliquez une ligne pour voir sa courbe.';
        }
        renderStatsList();
        if (statsSelectedSlug) loadDaily(statsSelectedSlug);
      });
    });
    listEl.querySelectorAll('.stats-row').forEach(function (b) {
      b.addEventListener('click', function () {
        listEl.querySelectorAll('.stats-row').forEach(function (x) { x.classList.remove('active'); });
        this.classList.add('active');
        loadDaily(this.dataset.slug);
      });
    });
  }

  // ── Courbe du quiz selectionne ──
  // En mode « taux de finition », la courbe montre l'evolution du taux de
  // cette page plutot que son volume : c'est la seule vue qui repond a
  // « est-ce que ca s'ameliore depuis que j'ai raccourci ce test ? ».
  //
  // Le taux d'une seule journee saute dans tous les sens des que le volume
  // est modeste : trente lancements un jour, huit le lendemain, et la courbe
  // devient illisible. On trace donc une moyenne glissante sur sept jours,
  // taux = somme des parties finies sur la fenetre / somme des lancements sur
  // la meme fenetre. Un jour dont la fenetre porte moins de MINI_PAGE
  // lancements n'est pas trace du tout : mieux vaut une courbe qui commence
  // tard qu'un point invente.
  var FENETRE_GLISSANTE = 7;

  function serieTaux(slug) {
    if (sansRatio(slug)) return null;
    if (!statsLancesParJour || !statsParJour) return null;
    var depuis = debutFenetre();
    if (!depuis) return null;
    var l = statsLancesParJour[slug] || {}, f = statsParJour[slug] || {};
    var pts = [];
    for (var i = 61; i >= 0; i--) {
      var jour = isoNJoursAvant(i);
      if (jour < depuis) continue;
      var lances = 0, finis = 0;
      for (var k = 0; k < FENETRE_GLISSANTE; k++) {
        var j = isoNJoursAvant(i + k);
        if (j < depuis) break;
        lances += l[j] || 0;
        finis += f[j] || 0;
      }
      if (lances < MINI_PAGE) { pts.length = 0; continue; } // on repart des qu'il y a de quoi
      var d = new Date(jour + 'T12:00:00Z');
      pts.push({
        date: d,
        label: String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'),
        total: tauxDepuis(lances, finis),
        texte: tauxDepuis(lances, finis) + ' % · ' + finis + ' finis sur ' + lances + ' lancés (7 j)'
      });
    }
    return pts;
  }

  function loadDaily(slug) {
    statsSelectedSlug = slug;
    var titleEl = document.getElementById('admin-stats-chart-title');
    var cv = document.getElementById('admin-stats-chart');

    if (statsTri.col === 'ratio') {
      var pts = serieTaux(slug);
      if (titleEl) {
        titleEl.textContent = nomQuiz(slug) + ' · taux de finition, moyenne glissante 7 jours';
      }
      if (!pts || pts.length === 0) {
        _lastQuizSeries = null;
        drawLineChart(cv, [], {});
        if (titleEl) titleEl.textContent = nomQuiz(slug) + ' · taux de finition (pas encore assez de lancés)';
        return;
      }
      _lastQuizSeries = pts;
      _lastQuizOpts = { maxFixe: 100, unite: ' %' };
      drawLineChart(cv, pts, _lastQuizOpts);
      return;
    }

    _lastQuizOpts = {};
    if (titleEl) titleEl.textContent = nomQuiz(slug) + ' · ' + (statsTri.col === 'lances' ? 'lancés' : 'parties finies') + ', 30 derniers jours';
    drawLineChart(cv, null, { loading: true });
    // Meme decoupage que la courbe totale : sans fuseau, la base groupe en UTC
    // et la colonne du jour reste vide jusqu'a deux heures du matin.
    function trace(rows, enUTC) {
      _lastQuizSeries = buildSeries(Array.isArray(rows) ? rows : [], 30, enUTC);
      drawLineChart(document.getElementById('admin-stats-chart'), _lastQuizSeries, {});
    }
    var source = statsTri.col === 'lances' ? 'get_quiz_starts_daily' : 'get_quiz_daily';
    // Les lancements n'ont pas de RPC par quiz : on decoupe la serie deja
    // chargee plutot que d'ajouter un aller-retour.
    if (statsTri.col === 'lances') {
      if (!statsLancesParJour) { trace([]); return; }
      var m = statsLancesParJour[slug] || {};
      trace(Object.keys(m).map(function (j) { return { day: j, total: m[j] }; }));
      return;
    }
    statsRpc(source, { p_slug: slug, p_days: 30, p_tz: fuseau() }).then(function (rows) {
      if (Array.isArray(rows) && !rows.error) { trace(rows); return; }
      throw new Error('no rpc');
    }).catch(function () {
      return statsRpc(source, { p_slug: slug, p_days: 30 })
        .then(function (rows) { trace(rows, true); });
    }).catch(function () { trace([]); });
  }

  // ── Graphique multi-courbes ─────────────────────────────────────────
  // Une couche = { cle, nom, couleur, axe, unite, points }. Un point vaut null
  // quand la donnee n'existe pas ce jour-la : les lancements ne sont mesures
  // que depuis leur mise en service, et faire plonger la ligne a zero avant
  // serait un mensonge. La ligne s'interrompt, tout simplement.
  //
  // Deux axes : les volumes a gauche, les pourcentages a droite. Sans ca un
  // taux de 70 % ecrase une courbe de plusieurs milliers de parties.
  function drawChart(cv, couches, opts) {
    if (!cv) return;
    opts = opts || {};
    var dark = document.documentElement.classList.contains('dark');
    var app = document.getElementById('admin-app');
    var css = app ? getComputedStyle(app) : null;
    var muted = (css && css.getPropertyValue('--adm-axis').trim()) || (dark ? 'rgba(190,180,210,0.5)' : 'rgba(90,70,110,0.5)');
    var grid = (css && css.getPropertyValue('--adm-grid').trim()) || (dark ? 'rgba(200,190,220,0.12)' : 'rgba(90,70,110,0.12)');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = cv.clientWidth || 600, cssH = cv.clientHeight || 200;
    cv.width = cssW * dpr; cv.height = cssH * dpr;
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.textBaseline = 'middle';
    ctx.font = '11px Inter, sans-serif';

    if (opts.loading) { ctx.fillStyle = muted; ctx.fillText('Chargement…', 12, cssH / 2); return; }

    var visibles = (couches || []).filter(function (c) { return c.visible !== false && c.points && c.points.length; });
    var aQuelqueChose = visibles.some(function (c) {
      return c.points.some(function (p) { return p.total !== null && p.total !== undefined && p.total !== 0; });
    });
    if (!visibles.length || !aQuelqueChose) {
      ctx.fillStyle = muted; ctx.fillText(opts.messageVide || 'Aucune donnée sur la période', 12, cssH / 2);
      cv._geo = null;
      return;
    }

    var aDroite = visibles.some(function (c) { return c.axe === 'droite'; });
    var n = visibles[0].points.length;

    // opts.decimal : des valeurs sous l'unité (un RPM de 1,85 €) ont des
    // graduations décimales ; opts.uniteAxe s'écrit après chaque graduation
    // de gauche (« 12 € »).
    var decimal = !!opts.decimal;
    var uniteAxe = opts.uniteAxe || '';
    var maxG = decimal ? 0 : 1;
    visibles.forEach(function (c) {
      if (c.axe === 'droite') return;
      c.points.forEach(function (p) { if (p.total > maxG) maxG = p.total; });
    });
    // Quatre intervalles (deux sur un petit canevas) d'un pas rond : les
    // graduations tombent sur des nombres entiers (0, 2, 4, 6, 8 pour huit
    // ventes au plus haut), au lieu d'un 2,5 arrondi à 3 sous une ligne qui
    // ne passait pas par 3.
    var nbPaliers = cssH >= 260 ? 4 : 2;
    var hautG, hautD = 100;
    // Jusqu'à quatre, une graduation par unité et le haut sur le maximum :
    // deux ventes au plus haut ne laissent plus la moitié du graphique vide.
    if (decimal) hautG = echelleFine(maxG, nbPaliers);
    else if (maxG <= 4) { nbPaliers = Math.max(2, Math.ceil(maxG)); hautG = nbPaliers; }
    else hautG = echelle(maxG, nbPaliers);
    function etiquetteAxe(v) {
      return (decimal ? (Math.round(v * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) : Math.round(v).toLocaleString('fr-FR')) + uniteAxe;
    }
    // La marge de gauche suit l'étiquette la plus large (« 12 000 € »).
    var largeurEtiquettes = 0;
    for (var pe = 0; pe <= nbPaliers; pe++) largeurEtiquettes = Math.max(largeurEtiquettes, ctx.measureText(etiquetteAxe(hautG * pe / nbPaliers)).width);
    var padL = Math.max(46, Math.ceil(largeurEtiquettes) + 14), padR = aDroite ? 46 : 14, padT = 14, padB = 26;
    var plotW = cssW - padL - padR, plotH = cssH - padT - padB;

    var xAt = function (i) { return padL + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW); };
    function yAt(v, axe) {
      var haut = axe === 'droite' ? hautD : hautG;
      return padT + plotH - (v / haut) * plotH;
    }

    // L'axe de gauche porte les lignes de grille, celui de droite seulement
    // ses etiquettes : deux grilles superposees brouillent la lecture. Quatre
    // paliers, en filets pleins d'un pixel : la grille se lit sans se voir.
    ctx.lineWidth = 1;
    var paliers = [];
    for (var pl = 0; pl <= nbPaliers; pl++) paliers.push(pl / nbPaliers);
    paliers.forEach(function (f) {
      var y = Math.round(padT + plotH - f * plotH) + 0.5;
      ctx.strokeStyle = grid;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(cssW - padR, y); ctx.stroke();
      ctx.fillStyle = muted;
      ctx.textAlign = 'right';
      ctx.fillText(etiquetteAxe(hautG * f), padL - 8, y);
      if (aDroite) {
        ctx.textAlign = 'left';
        ctx.fillText(Math.round(hautD * f) + ' %', cssW - padR + 8, y);
      }
    });

    // Une courbe arrondie qui passe par chaque point (interpolation monotone
    // de Fritsch et Carlson, celle de d3.curveMonotoneX) : entre deux jours,
    // elle ne monte ni ne descend plus loin qu'eux, et un jour à zéro touche
    // l'axe. Jusqu'au 29 novembre 2026, chaque point servait de point de
    // contrôle d'une quadratique tracée jusqu'au milieu du segment suivant :
    // la courbe ne passait par aucun point, et entre deux jours à 2 ventes,
    // un jour sans vente restait dessiné vers 0,7 (Thomas : « la courbe
    // n'est pas à 0 visuellement au jour Y »).
    function cheminLisse(pts) {
      var n = pts.length;
      ctx.moveTo(pts[0].x, pts[0].y);
      if (n === 2) { ctx.lineTo(pts[1].x, pts[1].y); return; }
      var pente = [], t = [], i;
      for (i = 0; i < n - 1; i++) {
        var dx = pts[i + 1].x - pts[i].x;
        pente.push(dx ? (pts[i + 1].y - pts[i].y) / dx : 0);
      }
      t[0] = pente[0];
      t[n - 1] = pente[n - 2];
      for (i = 1; i < n - 1; i++) {
        // Un sommet, un creux ou un palier : tangente horizontale. Sinon la
        // moyenne harmonique des deux pentes, qui ne dépasse jamais deux fois
        // la plus petite et garde donc chaque segment monotone.
        t[i] = pente[i - 1] * pente[i] <= 0 ? 0 : 2 / (1 / pente[i - 1] + 1 / pente[i]);
      }
      for (i = 0; i < n - 1; i++) {
        var h = (pts[i + 1].x - pts[i].x) / 3;
        ctx.bezierCurveTo(pts[i].x + h, pts[i].y + h * t[i], pts[i + 1].x - h, pts[i + 1].y - h * t[i + 1], pts[i + 1].x, pts[i + 1].y);
      }
    }

    visibles.forEach(function (c) {
      // On decoupe en segments continus : chaque trou (null) coupe la ligne.
      var segs = [], cour = [];
      c.points.forEach(function (p, i) {
        if (p.total === null || p.total === undefined) { if (cour.length) segs.push(cour); cour = []; return; }
        cour.push({ i: i, v: p.total });
      });
      if (cour.length) segs.push(cour);

      // Un voile sous chaque courbe, jamais un aplat : un peu plus present
      // quand la courbe est seule, tres leger quand plusieurs se superposent.
      var alphaHaut = visibles.length === 1 ? '2e' : '1a';
      segs.forEach(function (seg) {
        if (seg.length < 2) return;
        var xy = seg.map(function (pt) { return { x: xAt(pt.i), y: yAt(pt.v, c.axe) }; });
        var g = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        g.addColorStop(0, c.couleur + alphaHaut);
        g.addColorStop(1, c.couleur + '00');
        ctx.beginPath();
        cheminLisse(xy);
        ctx.lineTo(xy[xy.length - 1].x, padT + plotH);
        ctx.lineTo(xy[0].x, padT + plotH);
        ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      });

      ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      segs.forEach(function (seg) {
        if (seg.length === 1) {
          // Un segment d'un seul point ne tracerait rien : on pose une pastille.
          ctx.beginPath();
          ctx.arc(xAt(seg[0].i), yAt(seg[0].v, c.axe), 2.5, 0, Math.PI * 2);
          ctx.fillStyle = c.couleur; ctx.fill();
          return;
        }
        ctx.beginPath();
        cheminLisse(seg.map(function (pt) { return { x: xAt(pt.i), y: yAt(pt.v, c.axe) }; }));
        ctx.strokeStyle = c.couleur; ctx.stroke();
      });

      if (opts.marqueurs) {
        var fond = (css && css.getPropertyValue('--adm-card').trim()) || (dark ? '#131316' : '#ffffff');
        segs.forEach(function (seg) {
          seg.forEach(function (pt) {
            var src = c.points[pt.i];
            if (!(src && src.marque !== undefined ? src.marque : pt.v)) return;
            ctx.beginPath(); ctx.arc(xAt(pt.i), yAt(pt.v, c.axe), 3.5, 0, Math.PI * 2);
            ctx.fillStyle = c.couleur; ctx.fill();
            ctx.strokeStyle = fond; ctx.lineWidth = 2; ctx.stroke();
          });
        });
      }

      var q = segs.length ? segs[segs.length - 1] : null;
      var dernier = q ? q[q.length - 1] : null;
      if (dernier) {
        // Le point du jour, cerne de la couleur de la carte pour rester
        // lisible quand deux courbes se croisent.
        var surface = (css && css.getPropertyValue('--adm-card').trim()) || (dark ? '#140b1e' : '#ffffff');
        ctx.beginPath(); ctx.arc(xAt(dernier.i), yAt(dernier.v, c.axe), 4, 0, Math.PI * 2);
        ctx.fillStyle = c.couleur; ctx.fill();
        ctx.strokeStyle = surface; ctx.lineWidth = 2; ctx.stroke();
      }
    });

    ctx.fillStyle = muted; ctx.textAlign = 'center';
    // Une etiquette de date tous les 90 pixels environ : plus large, plus de dates.
    var pas = Math.max(1, Math.ceil(n / Math.max(3, Math.floor(plotW / 90))));
    for (var i = 0; i < n; i += pas) ctx.fillText(visibles[0].points[i].label, xAt(i), cssH - padB / 2 + 3);
    ctx.textAlign = 'left';

    cv._geo = { couches: visibles, n: n, padL: padL, padR: padR, padT: padT, plotH: plotH, xAt: xAt, yAt: yAt, cssW: cssW, cssH: cssH, totalBulle: opts.totalBulle || null };
    brancheInfobulle(cv);
  }

  // Ancienne signature, gardee pour la courbe d'un seul quiz.
  function drawLineChart(cv, series, opts) {
    opts = opts || {};
    if (opts.loading) return drawChart(cv, [], { loading: true });
    return drawChart(cv, [{
      cle: 'serie', nom: opts.nom || 'Parties', couleur: teinte('finis', '#EF4E88'),
      axe: opts.maxFixe === 100 ? 'droite' : 'gauche', unite: opts.unite || '',
      points: series || []
    }], opts);
  }

  // ── Infobulle du graphique ──
  // Passer la souris affiche la date et, pour chaque courbe visible, sa valeur
  // exacte ce jour-la. Sans elle, on ne pouvait que deviner entre deux
  // graduations, et avec trois courbes ce serait devenu illisible.
  function brancheInfobulle(cv) {
    if (cv._infobulleBranchee) return;
    cv._infobulleBranchee = true;
    var parent = cv.parentElement;
    if (parent && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';

    var bulle = document.createElement('div');
    bulle.className = 'stats-infobulle';
    bulle.setAttribute('role', 'status');
    bulle.classList.add('est-cachee');
    (parent || document.body).appendChild(bulle);
    // Le curseur : un filet vertical a la date survolee, et un point sur
    // chaque courbe. On vise une date, jamais un trait de deux pixels.
    var croix = document.createElement('div');
    croix.className = 'stats-croix est-cachee';
    (parent || document.body).appendChild(croix);
    var reperes = [];
    function repere(k) {
      while (reperes.length <= k) {
        var r = document.createElement('div');
        r.className = 'stats-repere est-cachee';
        (parent || document.body).appendChild(r);
        reperes.push(r);
      }
      return reperes[k];
    }

    function indexLePlusProche(clientX) {
      var g = cv._geo;
      if (!g || !g.n) return null;
      var r = cv.getBoundingClientRect();
      var util = g.cssW - g.padL - g.padR;
      var f = util > 0 ? ((clientX - r.left) - g.padL) / util : 0;
      return Math.max(0, Math.min(g.n - 1, Math.round(f * (g.n - 1))));
    }

    function montre(evt) {
      var g = cv._geo;
      if (!g) return;
      var i = indexLePlusProche(evt.clientX);
      if (i === null) return;
      var ref = g.couches[0].points[i];
      var html = '<span class="stats-infobulle-date">' + esc(ref.infobulle || ref.label) + '</span>';
      g.couches.forEach(function (c) {
        var p = c.points[i];
        var v = (p && p.texte) ? esc(p.texte) : (p && p.total !== null && p.total !== undefined)
          ? p.total.toLocaleString('fr-FR') + (c.unite || '')
          : '—';
        html += '<span class="stats-infobulle-ligne">'
          + '<span class="stats-infobulle-puce" style="background:' + c.couleur + '"></span>'
          + '<span class="stats-infobulle-nom">' + esc(c.nom) + '</span>'
          + '<span class="stats-infobulle-val">' + v + '</span>'
          + '</span>';
      });
      // Une ligne « Total » quand plusieurs courbes sont affichées
      // (opts.totalBulle, qui rend le texte du total, ou null).
      if (g.totalBulle && g.couches.length > 1) {
        var total = g.totalBulle(i, g.couches);
        if (total !== null && total !== undefined) {
          html += '<span class="stats-infobulle-ligne stats-infobulle-total">'
            + '<span class="stats-infobulle-nom">Total</span>'
            + '<span class="stats-infobulle-val">' + esc(total) + '</span>'
            + '</span>';
        }
      }
      bulle.innerHTML = html;
      bulle.classList.remove('est-cachee');
      var x = g.xAt(i);
      // L'infobulle se place a droite du curseur, ou a gauche quand la place
      // manque : elle ne cache jamais le point qu'elle decrit.
      var gauche = x + 14;
      if (gauche + bulle.offsetWidth > g.cssW - 4) gauche = x - bulle.offsetWidth - 14;
      bulle.style.left = Math.max(4, gauche) + 'px';
      // Cale sur le haut du canevas et non du panneau : sinon l'infobulle
      // recouvre les boutons de periode places au-dessus.
      bulle.style.top = (cv.offsetTop + 6) + 'px';
      croix.style.left = (cv.offsetLeft + x) + 'px';
      croix.style.top = (cv.offsetTop + (g.padT || 0)) + 'px';
      croix.style.height = (g.plotH || (cv.clientHeight - 40)) + 'px';
      croix.classList.remove('est-cachee');
      var k = 0;
      g.couches.forEach(function (c) {
        var p = c.points[i];
        if (!p || p.total === null || p.total === undefined || !g.yAt) return;
        var r = repere(k++);
        r.style.setProperty('--pt', c.couleur);
        r.style.left = (cv.offsetLeft + x) + 'px';
        r.style.top = (cv.offsetTop + g.yAt(p.total, c.axe)) + 'px';
        r.classList.remove('est-cachee');
      });
      for (; k < reperes.length; k++) reperes[k].classList.add('est-cachee');
    }
    function cache() {
      bulle.classList.add('est-cachee');
      croix.classList.add('est-cachee');
      reperes.forEach(function (r) { r.classList.add('est-cachee'); });
    }

    cv.addEventListener('mousemove', montre);
    cv.addEventListener('mouseleave', cache);
    cv.addEventListener('touchmove', function (e) { if (e.touches && e.touches[0]) montre(e.touches[0]); }, { passive: true });
    cv.addEventListener('touchend', cache);
  }

  // Le haut de l'axe : nbPaliers fois un pas rond et entier (1, 2, 3, 4, 5,
  // 6, 8 ou 10 fois une puissance de dix, et 1,5 ou 2,5 à partir de 10, où ils
  // restent entiers), le plus petit qui contienne le maximum.
  function echelle(max, nbPaliers) {
    var x = Math.max(1, max) / nbPaliers;
    if (x <= 1) return nbPaliers;
    var pow = Math.pow(10, Math.floor(Math.log10(x)));
    var pas = (pow >= 10 ? [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] : [1, 2, 3, 4, 5, 6, 8, 10])
      .filter(function (p) { return p * pow >= x; })[0];
    return pas * pow * nbPaliers;
  }
  // La même chose pour des valeurs décimales (un RPM, des euros) : un pas de
  // 1, 2, 2,5 ou 5 fois une puissance de dix, jamais sous le centime.
  function echelleFine(max, nbPaliers) {
    var x = Math.max(max, 0.01) / nbPaliers;
    var pow = Math.pow(10, Math.floor(Math.log10(x)));
    var pas = [1, 2, 2.5, 5, 10].filter(function (p) { return p * pow >= x - 1e-12; })[0];
    return Math.max(0.01, Math.round(pas * pow * nbPaliers * 1e6) / 1e6);
  }
  function niceCeil(n) {
    if (n <= 5) return 5;
    var pow = Math.pow(10, Math.floor(Math.log10(n)));
    var d = n / pow;
    var nice = d <= 1 ? 1 : d <= 2 ? 2 : d <= 5 ? 5 : 10;
    return nice * pow;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ONGLET TRAFIC
  //
  // Mesure d'audience premiere partie, servie par le domaine du site. Elle
  // existe parce qu'Analytics ne voyait qu'un peu plus de la moitie du
  // trafic reel : bloque au niveau reseau par les bloqueurs de pistage, muet
  // tant que le bandeau cookies n'a pas ete accepte, et charge trop tard
  // pour attraper les visites courtes.
  //
  // L'unite est la VISITE, pas la personne : l'identifiant meurt apres
  // trente minutes d'inactivite et n'est jamais reconduit. C'est ce qui
  // permet de se passer de consentement, et c'est de toute facon la bonne
  // unite pour lire du trafic.
  // ═══════════════════════════════════════════════════════════════════════
  // Le trafic s'ouvre sur la journee en cours : c'est ce qu'on vient voir
  // en premier, les periodes plus longues sont a un clic.
  var traficPeriode = 1;
  // Depuis le 20 octobre 2026, l'onglet ne lit plus les visites par page,
  // la profondeur de visite ni l'entonnoir des pages jouables (Thomas : « ça
  // ne me sert à rien de savoir combien de visite par page, sauf pour
  // l'évaluation », qui a son onglet). Les fonctions get_trafic_pages,
  // get_trafic_profondeur et get_trafic_entonnoir restent en base et dans
  // admin-stats, plus rien ne les appelle.
  var traficDonnees = null;          // { resume, daily, sources, sourcePref, sourceDaily }
  var traficCouchesVues = { visites: true, vues: true };
  var _traficCouches = null;

  var TRAFIC_COURBES = [
    { cle: 'visites', nom: 'Visites',    couleur: '#8B5CF6' },
    { cle: 'vues',    nom: 'Pages vues', couleur: '#0EA5E9' }
  ];

  function nb(n) { return Number(n || 0).toLocaleString('fr-FR'); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  // Les noms d'hote bruts ne parlent pas tous. On traduit les plus frequents
  // et on laisse le reste tel quel : inventer une categorie « autre » ferait
  // disparaitre justement ce qu'on cherche a decouvrir.
  var TRAFIC_SOURCES = {
    'direct': 'Direct / favori', 'partage': 'Lien partagé', 'duo': 'Mode DUO',
    'google.com': 'Google', 'google.fr': 'Google', 'bing.com': 'Bing',
    'duckduckgo.com': 'DuckDuckGo', 'ecosia.org': 'Ecosia', 'qwant.com': 'Qwant',
    'search.brave.com': 'Brave', 'yahoo.com': 'Yahoo', 'yandex.com': 'Yandex',
    'search.marginalia.nu': 'Marginalia', 'lite.duckduckgo.com': 'DuckDuckGo',
    'facebook.com': 'Facebook', 'm.facebook.com': 'Facebook', 'l.facebook.com': 'Facebook',
    'instagram.com': 'Instagram', 'l.instagram.com': 'Instagram',
    'tiktok.com': 'TikTok', 'pinterest.com': 'Pinterest', 'fr.pinterest.com': 'Pinterest',
    'reddit.com': 'Reddit', 'out.reddit.com': 'Reddit',
    't.co': 'X / Twitter', 'x.com': 'X / Twitter',
    'chatgpt.com': 'ChatGPT', 'chat.openai.com': 'ChatGPT',
    'perplexity.ai': 'Perplexity', 'claude.ai': 'Claude',
    'gemini.google.com': 'Gemini', 'copilot.microsoft.com': 'Copilot'
  };
  function nomSource(s) {
    if (!s) return 'Direct / favori';
    if (TRAFIC_SOURCES[s]) return TRAFIC_SOURCES[s];
    if (s.indexOf('google.') === 0) return 'Google';
    return s;
  }

  // Le bandeau d'explication et le bouton d'exclusion ont quitte l'onglet
  // Trafic. Le drapeau qc-no-track, lui, reste lu par audience.js : les
  // visites du proprietaire restent exclues sur les navigateurs ou il a ete
  // pose ; il n'y a simplement plus d'interface pour le changer ici.

  // ── Chargement ─────────────────────────────────────────────────────────
  // La courbe montre toujours au moins deux semaines : sur « Aujourd'hui »
  // ou « 7 j », les compteurs portent sur la periode choisie, mais une
  // courbe d'un ou deux points n'apprend rien. La legende dit sur combien
  // de jours elle porte quand ce n'est pas la periode des compteurs.
  var TRAFIC_JOURS_COURBE_MINI = 14;
  function joursCourbeTrafic() { return Math.max(traficPeriode, TRAFIC_JOURS_COURBE_MINI); }
  function suffixeCourbe(jours) { return jours !== traficPeriode ? ' · ' + jours + ' j' : ''; }
  function loadTrafic() {
    var tz = fuseau();
    var n = traficPeriode;
    // La durée des sessions et le globe viennent de Google Analytics, à part :
    // ils ne retiennent pas le reste de la page.
    chargeMonde();
    var vide = { resume: null, daily: [], sources: [], sourcePref: [], sourceDaily: [] };
    drawChart(document.getElementById('trafic-chart'), [], { loading: true });
    drawChart(document.getElementById('blog-sourcepref-chart'), [], { loading: true });
    Promise.all([
      statsRpc('get_trafic_resume', { p_days: n, p_tz: tz }),
      statsRpc('get_trafic_daily', { p_days: joursCourbeTrafic(), p_tz: tz }),
      statsRpc('get_trafic_sources', { p_days: n, p_tz: tz }),
      statsRpc('get_source_pref_clics', { p_days: n, p_tz: tz }),
      statsRpc('get_source_pref_daily', { p_days: joursCourbeTrafic(), p_tz: tz })
    ]).then(function (r) {
      // La RPC de resume rend une seule ligne ; les autres rendent des
      // tableaux. Une erreur PostgREST arrive sous forme d'objet, jamais de
      // tableau : c'est ainsi qu'on distingue « pas encore de donnees » de
      // « la migration n'est pas passee ».
      var estTab = function (x) { return Array.isArray(x) ? x : []; };
      traficDonnees = {
        resume: Array.isArray(r[0]) ? (r[0][0] || null) : null,
        daily: estTab(r[1]),
        sources: estTab(r[2]),
        sourcePref: estTab(r[3]),
        sourceDaily: estTab(r[4]),
        erreurSources: !Array.isArray(r[3])
      };
      if (!Array.isArray(r[0])) traficDonnees.erreur = true;
      renderTrafic();
    }).catch(function () {
      traficDonnees = vide;
      traficDonnees.erreur = true;
      renderTrafic();
    });
  }

  function renderTrafic() {
    renderTraficKpis();
    renderTraficCourbe();
    renderTraficSources();
    renderSourceCourbe();
  }

  function traficAucune() {
    return !traficDonnees || !traficDonnees.resume || !Number(traficDonnees.resume.visites);
  }

  function messageVide(cible, texte) {
    var el = document.getElementById(cible);
    if (el) el.innerHTML = '<p class="trafic-vide">' + esc(texte) + '</p>';
  }

  var TXT_ATTENTE = 'Aucune visite enregistrée sur la période. La mesure démarre au premier déploiement : les journées antérieures resteront vides.';
  var TXT_ERREUR = 'La table de mesure n\'a pas encore été créée dans Supabase. Appliquez la migration page_views, puis rechargez.';

  // Variation par rapport a la periode qui precede, a cote des deux chiffres
  // du haut. La serie quotidienne est deja chargee pour la courbe : la vue du
  // jour se compare a hier, la vue a sept jours aux sept jours d'avant. Au
  // dela, cette serie (quatorze jours au minimum, la periode sinon) ne remonte
  // pas assez loin pour comparer a periode egale, et l'etiquette disparait
  // plutot que d'afficher un ecart calcule sur une fenetre incomplete.
  //
  // La comparaison porte sur des journees entieres, comme celle de l'onglet
  // Parties : a dix heures du matin, la journee en cours est forcement en
  // retard sur la precedente.
  function traficDeltas() {
    var n = traficPeriode;
    if (n !== 1 && n * 2 > joursCourbeTrafic()) return null;
    var par = {};
    (traficDonnees ? traficDonnees.daily : []).forEach(function (l) {
      par[String(l.day).slice(0, 10)] = { visites: Number(l.visites) || 0, vues: Number(l.pages_vues) || 0 };
    });
    function somme(depuis, jours) {
      var t = { visites: 0, vues: 0 };
      for (var i = depuis; i < depuis + jours; i++) {
        var v = par[isoNJoursAvant(i)];
        if (v) { t.visites += v.visites; t.vues += v.vues; }
      }
      return t;
    }
    return { actuel: somme(0, n), avant: somme(n, n), libelle: n === 1 ? null : 'vs ' + n + ' j préc.' };
  }

  function renderTraficKpis() {
    var r = (traficDonnees && traficDonnees.resume) || null;
    var visites = r ? Number(r.visites) : 0;
    var vues = r ? Number(r.pages_vues) : 0;
    var ppv = r ? Number(r.pages_par_visite) : 0;
    var une = r ? Number(r.visites_une_page) : 0;
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
    set('trafic-visites', nb(visites));
    set('trafic-vues', nb(vues));
    set('trafic-ppv', visites ? ppv.toFixed(2).replace('.', ',') : '-');
    set('trafic-rebond', visites ? pct(une, visites) + ' %' : '-');
    var sub = document.getElementById('trafic-visites-sub');
    if (sub) sub.textContent = traficPeriode === 1 ? "aujourd'hui" : 'sur ' + traficPeriode + ' jours';
    var rsub = document.getElementById('trafic-rebond-sub');
    if (rsub) rsub.textContent = visites ? nb(une) + ' visites d\'une seule page' : 'des visites repartent sans cliquer';
    var d = traficDeltas();
    etiquetteDelta('adm-delta-trafic-visites', d ? d.actuel.visites : null, d ? d.avant.visites : null, d && d.libelle);
    etiquetteDelta('adm-delta-trafic-vues', d ? d.actuel.vues : null, d ? d.avant.vues : null, d && d.libelle);
  }

  // ── Courbe ─────────────────────────────────────────────────────────────
  // Les journees sans ligne en base valent zero et non « inconnu » : la
  // mesure tourne tous les jours, une journee absente est une journee sans
  // visite, pas une journee non mesuree.
  function renderTraficCourbe() {
    var cv = document.getElementById('trafic-chart');
    var par = {};
    (traficDonnees ? traficDonnees.daily : []).forEach(function (l) {
      var k = String(l.day).slice(0, 10);
      par[k] = { visites: Number(l.visites) || 0, vues: Number(l.pages_vues) || 0 };
    });
    var points = { visites: [], vues: [] };
    var jours = joursCourbeTrafic();
    for (var i = jours - 1; i >= 0; i--) {
      var iso = isoNJoursAvant(i);
      var d = new Date(iso + 'T12:00:00');
      var label = d.getDate() + '/' + (d.getMonth() + 1);
      var v = par[iso] || { visites: 0, vues: 0 };
      points.visites.push({ date: d, label: label, total: v.visites });
      points.vues.push({ date: d, label: label, total: v.vues });
    }
    // « · 14 j » ne va qu'a la legende, dont les sommes couvrent toute la
    // courbe. L'infobulle d'un jour garde le nom seul : elle ecrivait
    // « Visites · 14 j » devant le chiffre d'une seule journee.
    var couches = TRAFIC_COURBES.map(function (c) {
      return { cle: c.cle, nom: c.nom, legende: c.nom + suffixeCourbe(jours), couleur: teinte(c.cle, c.couleur), axe: 'gauche', unite: '',
               visible: traficCouchesVues[c.cle], points: points[c.cle] };
    });
    // Les mini-courbes des deux tuiles, sur la periode affichee.
    sparkline('adm-spark-visites', points.visites.map(function (p) { return p.total; }));
    sparkline('adm-spark-vues', points.vues.map(function (p) { return p.total; }));
    _traficCouches = couches;
    renderTraficLegende(couches);
    drawChart(cv, couches, {});
  }

  function renderTraficLegende(couches) {
    var el = document.getElementById('trafic-legende');
    if (!el) return;
    el.innerHTML = couches.map(function (c) {
      var somme = c.points.reduce(function (a, p) { return a + (p.total || 0); }, 0);
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
        + ' style="--leg:' + c.couleur + '" data-trafic-courbe="' + c.cle + '"'
        + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.legende || c.nom) + '</span>'
        + '<span class="stats-leg-val">' + nb(somme) + '</span>'
        + '</button>';
    }).join('');
  }

  // ── Barres de repartition ──────────────────────────────────────────────
  function barres(cible, lignes, couleur) {
    var el = document.getElementById(cible);
    if (!el) return;
    if (!lignes.length) { messageVide(cible, traficDonnees && traficDonnees.erreur ? TXT_ERREUR : TXT_ATTENTE); return; }
    var total = lignes.reduce(function (a, l) { return a + l.valeur; }, 0);
    var max = Math.max.apply(null, lignes.map(function (l) { return l.valeur; }));
    el.innerHTML = lignes.map(function (l) {
      return '<div class="trafic-barre">'
        + '<span class="trafic-barre-nom" title="' + esc(l.nom) + '">' + esc(l.nom) + '</span>'
        + '<span class="trafic-barre-piste"><span class="trafic-barre-jauge" style="--bar:' + couleur + ';width:' + (max ? (l.valeur / max) * 100 : 0) + '%"></span></span>'
        + '<span class="trafic-barre-val">' + nb(l.valeur)
        + '<span class="trafic-barre-pct">' + pct(l.valeur, total) + ' %</span></span>'
        + '</div>';
    }).join('');
  }

  // Les visites dont la premiere page a pour referent le site lui-meme ne
  // viennent de nulle part : c'est la meme personne qui reprend son onglet
  // apres une pause de plus de trente minutes. Le compteur de visites les
  // traite comme une visite neuve, ce qui coupe une session en deux, et le
  // panneau des sources les affichait comme une origine a part entiere, a
  // cote de Google et de Facebook. Elles sont ecartees ici : les pourcentages
  // se recalculent alors sur les seules vraies provenances.
  function estReprise(source) { return source === 'interne'; }

  function renderTraficSources() {
    var l = (traficDonnees ? traficDonnees.sources : [])
      .filter(function (x) { return !estReprise(x.source); })
      .map(function (x) {
      return { nom: nomSource(x.source), valeur: Number(x.visites) || 0 };
    });
    // Deux hotes peuvent porter le meme nom lisible (google.fr et google.com) :
    // on les additionne plutot que d'afficher deux lignes « Google ».
    var par = {};
    l.forEach(function (x) { par[x.nom] = (par[x.nom] || 0) + x.valeur; });
    var fusion = Object.keys(par).map(function (k) { return { nom: k, valeur: par[k] }; })
      .sort(function (a, b) { return b.valeur - a.valeur; }).slice(0, 12);
    barres('trafic-sources', fusion, 'var(--adm-s-visites)');
  }

  // ══ Sources préférées Google (dans l'onglet Trafic) ═══════════════════
  // Les clics sur « Ajouter Quiz Couple à mes sources préférées », au pied de
  // page et sous les articles. Le panneau vivait dans un onglet Blog avec le
  // classement des articles les plus lus ; l'onglet a été retiré le 7 octobre
  // 2026 (Thomas n'en avait pas l'usage, la fonction get_blog_articles est
  // retirée de la base par la migration 20261008170000). La courbe a rejoint
  // le trafic : elle suit sa période et se charge avec ses six agrégats.
  var sourceCouchesVues = { pied: true, blog: true };
  var _sourceCouches = null;

  var SOURCE_EMPLACEMENTS = {
    pied: 'Pied de page',
    blog: 'Sous un article'
  };
  // Couleurs en hexadecimal obligatoirement : drawChart fabrique le
  // remplissage sous la courbe en collant un suffixe d'opacite a la couleur
  // (« #3B82F6 » + « 24 »). Un « hsl(...) » fait echouer addColorStop et
  // emporte tout le rendu de l'onglet avec lui.
  var SOURCE_COURBES = [
    { cle: 'pied', nom: 'Pied de page', couleur: '#3B82F6' },
    { cle: 'blog', nom: 'Sous un article', couleur: '#EF4E88' }
  ];

  var TXT_SOURCES_ERREUR = 'La fonction get_source_pref_clics ne répond pas : la migration blog_lectures_source_pref n\'est pas appliquée.';

  // ── La courbe des clics « source préférée » ────────────────────────────
  // Meme nombre de jours que la courbe du trafic (quatorze au moins).
  function renderSourceCourbe() {
    var cv = document.getElementById('blog-sourcepref-chart');
    if (!cv) return;
    var par = {};
    ((traficDonnees && traficDonnees.sourceDaily) || []).forEach(function (l) {
      var k = String(l.day).slice(0, 10);
      if (!par[k]) par[k] = { pied: 0, blog: 0 };
      var e = l.emplacement === 'blog' ? 'blog' : 'pied';
      par[k][e] += Number(l.clics) || 0;
    });
    var points = { pied: [], blog: [] };
    for (var i = joursCourbeTrafic() - 1; i >= 0; i--) {
      var iso = isoNJoursAvant(i);
      var d = new Date(iso + 'T12:00:00');
      var label = d.getDate() + '/' + (d.getMonth() + 1);
      var v = par[iso] || { pied: 0, blog: 0 };
      points.pied.push({ date: d, label: label, total: v.pied });
      points.blog.push({ date: d, label: label, total: v.blog });
    }
    var couches = SOURCE_COURBES.map(function (c) {
      return { cle: c.cle, nom: c.nom, legende: c.nom + suffixeCourbe(joursCourbeTrafic()), couleur: teinte(c.cle, c.couleur), axe: 'gauche', unite: '',
               visible: sourceCouchesVues[c.cle], points: points[c.cle] };
    });
    _sourceCouches = couches;
    renderSourceLegende(couches);
    drawChart(cv, couches, {});
    renderSourceNote();
  }

  function renderSourceLegende(couches) {
    var el = document.getElementById('blog-sourcepref-legende');
    if (!el) return;
    el.innerHTML = couches.map(function (c) {
      var somme = c.points.reduce(function (a, p) { return a + (p.total || 0); }, 0);
      return '<button type="button" class="stats-leg' + (c.visible ? '' : ' est-eteinte') + '"'
        + ' style="--leg:' + c.couleur + '" data-source-courbe="' + c.cle + '"'
        + ' aria-pressed="' + (c.visible ? 'true' : 'false') + '">'
        + '<span class="stats-leg-nom"><span class="stats-leg-puce"></span>' + esc(c.legende || c.nom) + '</span>'
        + '<span class="stats-leg-val">' + nb(somme) + '</span>'
        + '</button>';
    }).join('');
  }

  // Sous la courbe : les visites distinctes de la periode, et le cumul
  // depuis toujours. La courbe compte les clics, y compris deux clics de la
  // meme personne ; la note dit combien de gens differents ont clique.
  function renderSourceNote() {
    var el = document.getElementById('blog-sourcepref-note');
    if (!el) return;
    var l = (traficDonnees && traficDonnees.sourcePref) || [];
    if (!l.length) {
      el.textContent = traficDonnees && traficDonnees.erreurSources ? TXT_SOURCES_ERREUR : 'Aucun clic sur la période.';
      return;
    }
    var visites = 0, total = 0;
    var detail = l.map(function (x) {
      visites += Number(x.visites) || 0;
      total += Number(x.total) || 0;
      return (SOURCE_EMPLACEMENTS[x.emplacement] || x.emplacement) + ' ' + nb(x.visites);
    }).join(' · ');
    el.textContent = nb(visites) + ' visite' + (visites > 1 ? 's' : '') + ' (' + detail + ') · ' + nb(total) + ' clics depuis toujours';
  }

  // ═══════════════════════════════════════════════════════════════════════
  // LE MONDE, D'APRÈS GOOGLE ANALYTICS (page Trafic, 9 décembre 2026)
  //
  // Thomas : « ne fait pas d'onglet analytics, utilise la page "Trafic" de
  // l'admin pour mettre les trucs principaux dedans, durée de session
  // moyenne, et une carte du monde 3D avec le trafic géographique, et genre
  // je veux pouvoir cliquer sur "Direct" pour voir ou se situe les gens
  // actuellement sur quiz couple dans le monde ».
  //
  // Les chiffres viennent de la fonction admin-adsense (actions ga_trafic et
  // ga_direct, supabase/functions/_shared/adsense/analytics.mjs), par la
  // connexion Google de l'onglet AdSense. Le globe est une projection
  // orthographique de d3-geo dessinée sur un canevas : les pays de
  // world-atlas (Natural Earth au 1:110 millions) colorés selon leurs
  // visiteurs, une lumière et une ombre pour le relief. d3-array, d3-geo,
  // topojson-client et la carte viennent de jsDelivr, à version fixe et avec
  // leur empreinte (SRI) : un fichier modifié n'est pas exécuté, et le globe
  // dit qu'il n'a pas pu se charger. Rien n'est chargé avant l'ouverture de
  // la page Trafic.
  //
  // Google Analytics ne donne ni latitude ni longitude, seulement le pays et
  // la ville : un point du direct est posé au milieu de son pays (de sa plus
  // grande terre, pour que la France ne tombe pas entre Paris et la Guyane),
  // ou, pour les territoires trop petits pour la carte (la Réunion, la
  // Guadeloupe, Monaco...), à leurs coordonnées (GLOBE_PETITS).
  // ═══════════════════════════════════════════════════════════════════════
  var GLOBE_SCRIPTS = [
    ['https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js', 'sha384-VpKMdU+TlpggHFip46tJ/xkFUs8NFBwLqUMo3+3uiu411lU6eUQYsHVU+JFpA5ja'],
    ['https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/dist/d3-geo.min.js', 'sha384-VNiKRUXp0MmglFfqDwkfuk+Y78C3WTJShdKSaFwOacLR3UmamxHIJLBTD3BadIXD'],
    ['https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js', 'sha384-Ukv1p/xTma6P4/2bY5KzWBw+ydSpXmhCMtyciIQVDJ1RmOxtCYNMF1uXT9T63H67']
  ];
  var GLOBE_CARTE = ['https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json', 'sha384-yOCJ+8ShBm8UDqtAVtAvxTDDf4gXo5edxl/YG0FmVC5OTmqVLl7utuVGBDEeZWHf'];
  // Le code ISO à deux lettres de chaque pays de la carte, dont l'id est le
  // code numérique ISO 3166-1 (table de i18n-iso-countries 7.14.0). Le
  // Kosovo, que la carte dessine sans code, est reconnu à son nom.
  var GLOBE_ISO = '004:AF,008:AL,010:AQ,012:DZ,024:AO,031:AZ,032:AR,036:AU,040:AT,044:BS,050:BD,051:AM,056:BE,064:BT,068:BO,'
    + '070:BA,072:BW,076:BR,084:BZ,090:SB,096:BN,100:BG,104:MM,108:BI,112:BY,116:KH,120:CM,124:CA,140:CF,144:LK,148:TD,'
    + '152:CL,156:CN,158:TW,170:CO,178:CG,180:CD,188:CR,191:HR,192:CU,196:CY,203:CZ,204:BJ,208:DK,214:DO,218:EC,222:SV,'
    + '226:GQ,231:ET,232:ER,233:EE,238:FK,242:FJ,246:FI,250:FR,260:TF,262:DJ,266:GA,268:GE,270:GM,275:PS,276:DE,288:GH,'
    + '300:GR,304:GL,320:GT,324:GN,328:GY,332:HT,340:HN,348:HU,352:IS,356:IN,360:ID,364:IR,368:IQ,372:IE,376:IL,380:IT,'
    + '384:CI,388:JM,392:JP,398:KZ,400:JO,404:KE,408:KP,410:KR,414:KW,417:KG,418:LA,422:LB,426:LS,428:LV,430:LR,434:LY,'
    + '440:LT,442:LU,450:MG,454:MW,458:MY,466:ML,478:MR,484:MX,496:MN,498:MD,499:ME,504:MA,508:MZ,512:OM,516:NA,524:NP,'
    + '528:NL,540:NC,548:VU,554:NZ,558:NI,562:NE,566:NG,578:NO,586:PK,591:PA,598:PG,600:PY,604:PE,608:PH,616:PL,620:PT,'
    + '624:GW,626:TL,630:PR,634:QA,642:RO,643:RU,646:RW,682:SA,686:SN,688:RS,694:SL,703:SK,704:VN,705:SI,706:SO,710:ZA,'
    + '716:ZW,724:ES,728:SS,729:SD,732:EH,740:SR,748:SZ,752:SE,756:CH,760:SY,762:TJ,764:TH,768:TG,780:TT,784:AE,788:TN,'
    + '792:TR,795:TM,800:UG,804:UA,807:MK,818:EG,826:GB,834:TZ,840:US,854:BF,858:UY,860:UZ,862:VE,887:YE,894:ZM';
  // [longitude, latitude] des territoires que la carte ne dessine pas.
  var GLOBE_PETITS = {
    RE: [55.54, -21.12], GP: [-61.58, 16.25], MQ: [-61.02, 14.64], GF: [-53.13, 3.93], YT: [45.17, -12.83],
    PF: [-149.43, -17.65], PM: [-56.2, 46.78], BL: [-62.83, 17.9], MF: [-63.05, 18.07], WF: [-177.16, -13.77],
    MC: [7.42, 43.74], AD: [1.57, 42.55], LI: [9.55, 47.14], SM: [12.46, 43.94], VA: [12.45, 41.9], MT: [14.45, 35.9],
    GI: [-5.35, 36.14], JE: [-2.13, 49.21], GG: [-2.58, 49.45], IM: [-4.55, 54.24], AX: [19.92, 60.18], FO: [-6.79, 62.0],
    SG: [103.82, 1.35], HK: [114.17, 22.32], MO: [113.55, 22.2], BH: [50.55, 26.07], MV: [73.22, 3.2],
    MU: [57.58, -20.3], SC: [55.49, -4.68], KM: [43.87, -11.88], CV: [-23.61, 15.12], ST: [6.61, 0.19],
    BB: [-59.54, 13.19], AW: [-69.97, 12.52], CW: [-68.98, 12.17], SX: [-63.07, 18.04], BQ: [-68.24, 12.18],
    BM: [-64.76, 32.32], KY: [-81.25, 19.31], LC: [-60.98, 13.91], GD: [-61.68, 12.12], VC: [-61.2, 13.25],
    AG: [-61.8, 17.06], KN: [-62.72, 17.3], DM: [-61.37, 15.41], VI: [-64.9, 18.34],
    WS: [-172.1, -13.76], TO: [-175.2, -21.18], GU: [144.79, 13.44], MP: [145.7, 15.1], AS: [-170.13, -14.27]
  };
  var GLOBE_SPHERE = { type: 'Sphere' };
  var DIRECT_MS = 60000;

  var monde = {
    vue: 'periode',            // ou 'direct'
    cle: 0,                    // la période (en jours) de la dernière lecture demandée
    periode: null, erreurPeriode: null,
    direct: null, erreurDirect: null, directA: 0, minuteur: 0, directEnCours: false,
    formes: null, parCode: null, frontieres: null, grille: null, indispo: false,
    rot: [-2.5, -42, 0], vers: null, prise: false, survol: null,
    proj: null, r: 0, w: 0, couleurs: null, centre: false, centreDirect: false
  };
  var globeCharge = null;
  var globeScripts = {};
  var globeVisible = true, globeBoucle = 0, globeDernier = 0, globeRepos = 0, bulleMinuteur = 0;

  function reduit() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function maintenantMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  // ── Les bibliothèques et la carte, une fois ─────────────────────────────
  function chargeScriptGlobe(src, sri) {
    if (globeScripts[src]) return globeScripts[src];
    globeScripts[src] = new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = src;
      s.integrity = sri;
      s.crossOrigin = 'anonymous';
      s.referrerPolicy = 'no-referrer';
      s.async = false;
      s.onload = function () { ok(); };
      s.onerror = function () { delete globeScripts[src]; s.remove(); ko(new Error('script')); };
      document.head.appendChild(s);
    });
    return globeScripts[src];
  }
  function chargeGlobe() {
    if (monde.formes) return Promise.resolve(true);
    if (globeCharge) return globeCharge;
    monde.indispo = false;
    globeCharge = GLOBE_SCRIPTS.reduce(function (p, x) {
      return p.then(function () { return chargeScriptGlobe(x[0], x[1]); });
    }, Promise.resolve())
      .then(function () {
        return fetch(GLOBE_CARTE[0], { integrity: GLOBE_CARTE[1], mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
      })
      .then(function (r) { if (!r.ok) throw new Error('carte'); return r.json(); })
      .then(function (topo) { prepareMonde(topo); return true; })
      .catch(function () { monde.indispo = true; return false; })
      .then(function (ok) { globeCharge = null; return ok; });
    return globeCharge;
  }
  // Le centre d'un pays : celui de sa plus grande terre.
  function centreDe(f) {
    var d3 = window.d3, g = f.geometry;
    if (!g) return null;
    if (g.type === 'MultiPolygon') {
      var meilleur = null, aire = -1;
      g.coordinates.forEach(function (poly) {
        var p = { type: 'Polygon', coordinates: poly };
        var a = d3.geoArea(p);
        if (a > aire) { aire = a; meilleur = p; }
      });
      return meilleur ? d3.geoCentroid(meilleur) : null;
    }
    return d3.geoCentroid(f);
  }
  function prepareMonde(topo) {
    var d3 = window.d3, tj = window.topojson;
    if (!d3 || !d3.geoOrthographic || !tj || !topo || !topo.objects || !topo.objects.countries) throw new Error('carte');
    var iso = {};
    GLOBE_ISO.split(',').forEach(function (x) { var p = x.split(':'); iso[p[0]] = p[1]; });
    var objets = topo.objects.countries;
    var formes = tj.feature(topo, objets).features.map(function (f) {
      var code = f.id ? (iso[f.id] || '') : (f.properties && f.properties.name === 'Kosovo' ? 'XK' : '');
      return { code: code, f: f, centre: centreDe(f) };
    });
    var parCode = {};
    formes.forEach(function (p) { if (p.code) parCode[p.code] = p; });
    monde.frontieres = tj.mesh(topo, objets, function (a, b) { return a !== b; });
    monde.grille = d3.geoGraticule10();
    monde.parCode = parCode;
    monde.formes = formes;
  }

  // ── Les noms, les nombres, les durées ──────────────────────────────────
  var nomsRegions = null;
  function nomPays(code, repli) {
    if (code === 'XK') return 'Kosovo';
    try {
      if (!nomsRegions && window.Intl && Intl.DisplayNames) nomsRegions = new Intl.DisplayNames(['fr'], { type: 'region' });
      var n = code && nomsRegions ? nomsRegions.of(code) : '';
      if (n && n !== code) return n;
    } catch (e) { /* code inconnu d'Intl */ }
    return repli || code || 'Pays inconnu';
  }
  // 154,5 s → « 2 min 35 s » ; au-delà d'une heure, « 1 h 05 min ».
  function dureeTexte(s) {
    if (s === null || s === undefined || !isFinite(s)) return '-';
    var t = Math.max(0, Math.round(s));
    if (t < 60) return t + ' s';
    if (t < 3600) {
      var m = Math.floor(t / 60), r = t % 60;
      return m + ' min' + (r ? ' ' + (r < 10 ? '0' : '') + r + ' s' : '');
    }
    var h = Math.floor(t / 3600), mm = Math.round((t % 3600) / 60);
    if (mm === 60) { h++; mm = 0; }
    return h + ' h ' + (mm < 10 ? '0' : '') + mm + ' min';
  }
  function personnes(n) {
    return n === 1 || n === 0 ? 'personne' : 'personnes';
  }

  // ── Les couleurs, relues dans la feuille au changement de thème ────────
  function hexRgb(h) {
    var n = parseInt(String(h).slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function couleursGlobe() {
    if (monde.couleurs) return monde.couleurs;
    var app = document.getElementById('admin-app');
    var cs = app ? getComputedStyle(app) : null;
    var lis = function (nom, repli) { var x = cs ? cs.getPropertyValue(nom).trim() : ''; return x || repli; };
    var hex = function (nom, repli) { var x = lis(nom, repli); return /^#[0-9a-fA-F]{6}$/.test(x) ? x : repli; };
    monde.couleurs = {
      ocean1: lis('--adm-globe-ocean-1', '#f5f8fc'), ocean2: lis('--adm-globe-ocean-2', '#dbe3ee'),
      terre: lis('--adm-globe-terre', '#cfd5dd'), bord: lis('--adm-globe-bord', '#f8fafc'),
      grille: lis('--adm-globe-grille', 'rgba(71,85,105,.14)'), halo: lis('--adm-globe-halo', 'rgba(37,99,235,.16)'),
      reflet: lis('--adm-globe-reflet', 'rgba(255,255,255,.55)'), ombre: lis('--adm-globe-ombre', 'rgba(15,23,42,.2)'),
      contour: lis('--adm-globe-contour', 'rgba(15,23,42,.16)'),
      rampe: [['--adm-globe-r1', '#bfdbfe'], ['--adm-globe-r2', '#93c5fd'], ['--adm-globe-r3', '#3b82f6'], ['--adm-globe-r4', '#1d4ed8'], ['--adm-globe-r5', '#1e3a8a']]
        .map(function (x) { return hexRgb(hex(x[0], x[1])); }),
      direct: lis('--adm-live', '#e11d48'), surface: lis('--adm-card', '#ffffff'), encre: lis('--adm-ink', '#18181b')
    };
    return monde.couleurs;
  }
  // Une seule teinte, du clair au foncé (au sombre, du foncé au clair).
  function rampeGlobe(stops, t) {
    t = Math.max(0, Math.min(1, t));
    var x = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)), f = x - i;
    var a = stops[i], b = stops[i + 1];
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')';
  }

  // ── Ce que montre le globe ─────────────────────────────────────────────
  function donneesMonde() {
    return monde.vue === 'direct' ? monde.direct : monde.periode;
  }
  function valeursMonde() {
    var src = donneesMonde();
    var v = {}, max = 0, total = 0;
    ((src && src.pays) || []).forEach(function (p) {
      total += p.visiteurs;
      if (p.code) v[p.code] = (v[p.code] || 0) + p.visiteurs;
    });
    Object.keys(v).forEach(function (k) { if (v[k] > max) max = v[k]; });
    return { v: v, max: max, total: total };
  }
  function positionPays(code) {
    var p = monde.parCode && monde.parCode[code];
    if (p && p.centre) return p.centre;
    return GLOBE_PETITS[code] || null;
  }
  function pointVisible(pt) {
    return window.d3.geoDistance(pt, [-monde.rot[0], -monde.rot[1]]) < Math.PI / 2 - 0.04;
  }
  // Les points posés sur le globe : le direct, et sur la période les
  // territoires que la carte ne dessine pas (la Réunion, Monaco...).
  function pointsGlobe(val) {
    var direct = monde.vue === 'direct', l = [];
    Object.keys(val.v).forEach(function (code) {
      var v = val.v[code];
      if (!v) return;
      if (!direct && monde.parCode && monde.parCode[code]) return;
      var pt = positionPays(code);
      if (pt) l.push({ code: code, v: v, pt: pt });
    });
    return l.sort(function (a, b) { return b.v - a.v; });
  }
  function rayonPoint(p, val) {
    return monde.vue === 'direct' ? 3 + 6 * Math.sqrt(p.v / (val.max || 1)) : 3.5;
  }
  function teinteValeur(c, v, max) {
    var lmax = Math.log(1 + (max || 0));
    return rampeGlobe(c.rampe, lmax > 0 ? 0.12 + 0.88 * Math.log(1 + v) / lmax : 0.12);
  }

  function dessineGlobe(t) {
    var cv = document.getElementById('trafic-globe');
    if (!cv || !monde.formes || !window.d3) return;
    var cadre = cv.parentElement;
    var w = cadre ? cadre.clientWidth : 0;
    if (!w) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var px = Math.round(w * dpr);
    if (cv.width !== px || cv.height !== px) { cv.width = px; cv.height = px; }
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, w);
    var d3 = window.d3, c = couleursGlobe();
    var r = w * 0.44, cx = w / 2, cy = w / 2;
    var proj = d3.geoOrthographic().scale(r).translate([cx, cy]).rotate(monde.rot).clipAngle(90).precision(0.6);
    var path = d3.geoPath(proj, ctx);
    monde.proj = proj; monde.r = r; monde.w = w;

    // Le halo autour de la Terre
    var halo = ctx.createRadialGradient(cx, cy, r * 0.96, cx, cy, r * 1.13);
    halo.addColorStop(0, c.halo);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.13, 0, 2 * Math.PI); ctx.fill();
    // La mer, plus claire du côté de la lumière
    var mer = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
    mer.addColorStop(0, c.ocean1);
    mer.addColorStop(1, c.ocean2);
    ctx.beginPath(); path(GLOBE_SPHERE); ctx.fillStyle = mer; ctx.fill();
    ctx.beginPath(); path(monde.grille); ctx.strokeStyle = c.grille; ctx.lineWidth = 0.5; ctx.stroke();
    // Les pays : sur la période, plus il y a de visiteurs, plus c'est foncé
    var val = valeursMonde(), periode = monde.vue === 'periode';
    monde.formes.forEach(function (p) {
      var v = periode && p.code ? (val.v[p.code] || 0) : 0;
      ctx.beginPath(); path(p.f);
      ctx.fillStyle = v > 0 ? teinteValeur(c, v, val.max) : c.terre;
      ctx.fill();
    });
    ctx.beginPath(); path(monde.frontieres); ctx.strokeStyle = c.bord; ctx.lineWidth = 0.5; ctx.stroke();
    if (monde.survol && monde.survol.f) {
      ctx.beginPath(); path(monde.survol.f); ctx.strokeStyle = c.encre; ctx.lineWidth = 1.25; ctx.stroke();
    }
    // Le relief : un reflet en haut à gauche, une ombre sur le bord opposé
    var reflet = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.48, 0, cx - r * 0.42, cy - r * 0.48, r * 1.25);
    reflet.addColorStop(0, c.reflet);
    reflet.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath(); path(GLOBE_SPHERE); ctx.fillStyle = reflet; ctx.fill();
    var ombre = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.5, cx, cy, r * 1.02);
    ombre.addColorStop(0, 'rgba(0,0,0,0)');
    ombre.addColorStop(1, c.ombre);
    ctx.fillStyle = ombre; ctx.fill();
    ctx.strokeStyle = c.contour; ctx.lineWidth = 1; ctx.stroke();

    // Les points, du plus gros au plus petit
    var bouge = monde.vue === 'direct' && !reduit();
    pointsGlobe(val).forEach(function (p, i) {
      if (!pointVisible(p.pt)) return;
      var xy = proj(p.pt);
      if (!xy) return;
      var rr = rayonPoint(p, val);
      var couleur = monde.vue === 'direct' ? c.direct : teinteValeur(c, p.v, val.max);
      if (bouge) {
        var ph = (((t || 0) / 1800) + i * 0.23) % 1;
        ctx.beginPath(); ctx.arc(xy[0], xy[1], rr + 2 + 12 * ph, 0, 2 * Math.PI);
        ctx.globalAlpha = 0.5 * (1 - ph);
        ctx.strokeStyle = c.direct; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath(); ctx.arc(xy[0], xy[1], rr, 0, 2 * Math.PI);
      ctx.fillStyle = couleur; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = c.surface; ctx.stroke();
    });
  }

  // ── La rotation : toute seule, à la main, ou vers un pays ──────────────
  function animerGlobe() {
    if (globeBoucle || !monde.formes) return;
    globeBoucle = requestAnimationFrame(tourGlobe);
  }
  function tourGlobe(t) {
    globeBoucle = 0;
    if (currentTab !== 'trafic' || !globeVisible || document.hidden || !monde.formes) { globeDernier = 0; return; }
    var ecoule = globeDernier ? t - globeDernier : 16;
    // Trente images par seconde suffisent à une rotation lente.
    if (globeDernier && ecoule < 30) { animerGlobe(); return; }
    var dt = Math.min(100, ecoule);
    globeDernier = t;
    var bouge = false;
    if (monde.vers) {
      if (!monde.vers.t0) monde.vers.t0 = t;
      var k = Math.min(1, (t - monde.vers.t0) / monde.vers.duree);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      monde.rot = [monde.vers.de[0] + monde.vers.dl * e, monde.vers.de[1] + (monde.vers.a[1] - monde.vers.de[1]) * e, 0];
      if (k >= 1) { monde.vers = null; globeRepos = t + 4000; }
      bouge = true;
    } else if (!monde.prise && !reduit() && t > globeRepos) {
      monde.rot = [(monde.rot[0] + dt * 0.006) % 360, monde.rot[1], 0]; // 6° par seconde
      bouge = true;
    }
    var pulse = monde.vue === 'direct' && !reduit() && monde.direct && monde.direct.total > 0;
    if (bouge || pulse) dessineGlobe(t);
    if (bouge || pulse || monde.vers) animerGlobe();
  }
  function tourneVers(code) {
    var pt = positionPays(code);
    if (!pt || !monde.formes) return;
    var a = [-pt[0], Math.max(-60, Math.min(60, -pt[1]))];
    var dl = ((a[0] - monde.rot[0]) % 360 + 540) % 360 - 180;
    if (reduit()) {
      monde.rot = [a[0], a[1], 0];
      globeRepos = maintenantMs() + 4000;
      dessineGlobe(maintenantMs());
      return;
    }
    monde.vers = { de: monde.rot.slice(), a: a, dl: dl, t0: 0, duree: 900 };
    animerGlobe();
  }
  // À la première lecture, le globe se tourne vers le pays en tête.
  function tourneVersTete() {
    var src = donneesMonde();
    var tete = src && src.pays && src.pays.filter(function (p) { return p.code && positionPays(p.code); })[0];
    if (tete) tourneVers(tete.code);
  }

  // ── La bulle d'un pays, au survol ou au doigt ──────────────────────────
  function cacheBulle() {
    var b = document.getElementById('trafic-globe-bulle');
    if (b) b.hidden = true;
    clearTimeout(bulleMinuteur);
  }
  function texteBulle(code, nom) {
    var direct = monde.vue === 'direct', src = donneesMonde();
    var v = 0;
    ((src && src.pays) || []).forEach(function (p) { if (p.code === code) v += p.visiteurs; });
    var titre = nomPays(code, nom);
    if (!src) return titre;
    if (direct) return titre + ' · ' + (v ? nb(v) + ' ' + personnes(v) + ' en ce moment' : 'personne en ce moment');
    var total = (src.totaux && src.totaux.visiteurs) || valeursMonde().total;
    return titre + ' · ' + (v ? nb(v) + ' visiteur' + (v > 1 ? 's' : '') + (total ? ' · ' + partTexte(v, total) : '') : 'aucun visiteur');
  }
  function partTexte(v, total) {
    var p = total ? (v / total) * 100 : 0;
    return (p > 0 && p < 1 ? '< 1' : Math.round(p)) + ' %';
  }
  function montreBulle(x, y, texte, tenir) {
    var b = document.getElementById('trafic-globe-bulle');
    if (!b) return;
    b.textContent = texte;
    b.hidden = false;
    var w = monde.w || 300;
    var bw = b.offsetWidth || 120;
    b.style.left = Math.max(bw / 2 + 4, Math.min(w - bw / 2 - 4, x)) + 'px';
    b.style.top = Math.max(b.offsetHeight + 14, y) + 'px';
    clearTimeout(bulleMinuteur);
    if (tenir) bulleMinuteur = setTimeout(cacheBulle, 2600);
  }
  function paysSous(x, y) {
    if (!monde.proj || !monde.formes) return null;
    var cx = monde.w / 2, cy = monde.w / 2;
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > monde.r * monde.r) return null;
    // Un point (direct, petit territoire) passe avant le pays dessous.
    var val = valeursMonde(), points = pointsGlobe(val);
    for (var i = 0; i < points.length; i++) {
      if (!pointVisible(points[i].pt)) continue;
      var xy = monde.proj(points[i].pt);
      if (xy && Math.hypot(xy[0] - x, xy[1] - y) <= rayonPoint(points[i], val) + 4) {
        return { code: points[i].code, f: monde.parCode && monde.parCode[points[i].code] ? monde.parCode[points[i].code].f : null };
      }
    }
    var ll = monde.proj.invert([x, y]);
    if (!ll) return null;
    for (var j = 0; j < monde.formes.length; j++) {
      if (window.d3.geoContains(monde.formes[j].f, ll)) {
        return { code: monde.formes[j].code, f: monde.formes[j].f, nom: monde.formes[j].f.properties && monde.formes[j].f.properties.name };
      }
    }
    return null;
  }
  function survoleGlobe(e, tenir) {
    var cv = document.getElementById('trafic-globe');
    if (!cv) return;
    var b = cv.getBoundingClientRect();
    var x = e.clientX - b.left, y = e.clientY - b.top;
    var p = paysSous(x, y);
    var avant = monde.survol;
    monde.survol = p && p.f ? p : null;
    if (p) {
      montreBulle(x, y - 12, texteBulle(p.code, p.nom), tenir);
      globeRepos = maintenantMs() + 3000;
    } else cacheBulle();
    if (avant !== monde.survol) dessineGlobe(maintenantMs());
  }

  function brancheGlobe() {
    var cv = document.getElementById('trafic-globe');
    if (!cv || cv.dataset.branche) return;
    cv.dataset.branche = '1';
    var depart = null;
    cv.addEventListener('pointerdown', function (e) {
      if (!monde.formes) return;
      depart = { x: e.clientX, y: e.clientY, rot: monde.rot.slice(), id: e.pointerId, bouge: false };
      monde.prise = true;
      monde.vers = null;
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!monde.formes) return;
      if (depart && depart.id === e.pointerId) {
        var dx = e.clientX - depart.x, dy = e.clientY - depart.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) depart.bouge = true;
        if (!depart.bouge) return;
        // Un rayon de glissé fait un quart de tour.
        var k = 90 / (monde.r || 150);
        monde.rot = [depart.rot[0] + dx * k, Math.max(-70, Math.min(70, depart.rot[1] - dy * k)), 0];
        monde.survol = null;
        cacheBulle();
        dessineGlobe(maintenantMs());
        return;
      }
      if (e.pointerType === 'mouse') survoleGlobe(e, false);
    });
    var fin = function (e) {
      if (!depart || depart.id !== e.pointerId) return;
      var tape = !depart.bouge;
      depart = null;
      monde.prise = false;
      globeRepos = maintenantMs() + 2500;
      if (tape) survoleGlobe(e, e.pointerType !== 'mouse');
      animerGlobe();
    };
    cv.addEventListener('pointerup', fin);
    cv.addEventListener('pointercancel', fin);
    cv.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse' || depart) return;
      monde.survol = null;
      cacheBulle();
      dessineGlobe(maintenantMs());
      globeRepos = maintenantMs() + 800;
      animerGlobe();
    });
    // Au clavier : les flèches tournent le globe.
    cv.addEventListener('keydown', function (e) {
      var pas = { ArrowLeft: [20, 0], ArrowRight: [-20, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
      if (!pas || !monde.formes) return;
      e.preventDefault();
      monde.vers = null;
      monde.rot = [monde.rot[0] + pas[0], Math.max(-70, Math.min(70, monde.rot[1] + pas[1])), 0];
      globeRepos = maintenantMs() + 4000;
      dessineGlobe(maintenantMs());
    });
    if (window.ResizeObserver && cv.parentElement) {
      new ResizeObserver(function () { dessineGlobe(maintenantMs()); }).observe(cv.parentElement);
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entrees) {
        globeVisible = entrees.some(function (x) { return x.isIntersecting; });
        if (globeVisible) animerGlobe();
      }).observe(cv);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden || currentTab !== 'trafic') return;
      animerGlobe();
      if (monde.vue === 'direct' && Date.now() - monde.directA > DIRECT_MS - 5000) litDirect();
    });
    var cote = document.getElementById('trafic-monde-cote');
    if (cote) cote.addEventListener('click', function (e) {
      var l = e.target.closest('[data-monde-pays]');
      if (!l) return;
      var code = l.getAttribute('data-monde-pays');
      monde.survol = monde.parCode && monde.parCode[code] ? monde.parCode[code] : null;
      tourneVers(code);
      clearTimeout(bulleMinuteur);
      bulleMinuteur = setTimeout(function () { monde.survol = null; dessineGlobe(maintenantMs()); }, 3500);
    });
    var con = document.getElementById('trafic-monde-connexion');
    if (con) con.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-monde-adsense')) switchTab('adsense');
      else if (b.hasAttribute('data-monde-connecter')) connecterAdsense(b);
      else if (b.hasAttribute('data-monde-reessayer')) { oublieMonde(); chargeMonde(); }
    });
    document.querySelectorAll('[data-monde-vue]').forEach(function (b) {
      b.addEventListener('click', function () { changeVueMonde(this.getAttribute('data-monde-vue')); });
    });
  }

  // ── Les lectures ───────────────────────────────────────────────────────
  function oublieMonde() {
    Object.keys(memo).forEach(function (k) { if (k.indexOf('adsense:ga_') === 0) delete memo[k]; });
    try {
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf(MEMO_PREFIXE + 'adsense:ga_') === 0) sessionStorage.removeItem(k); });
    } catch (e) { /* rien */ }
  }
  function chargeMonde() {
    brancheGlobe();
    majEtatGlobe();
    chargeGlobe().then(function () {
      majEtatGlobe();
      if (!monde.formes) return;
      // Les chiffres ont pu arriver avant la carte : la liste se refait pour
      // que chaque pays de la carte se touche.
      rendMonde();
      if (!monde.centre && donneesMonde()) { monde.centre = true; tourneVersTete(); }
      dessineGlobe(maintenantMs());
      animerGlobe();
    });
    var n = traficPeriode;
    monde.cle = n;
    monde.periode = null;
    monde.erreurPeriode = null;
    rendDuree();
    rendMonde();
    adsenseLu('ga_trafic', { jours: n }).then(function (r) {
      if (monde.cle !== n) return;
      if (!r || r.code) { monde.periode = null; monde.erreurPeriode = r || { code: 'reponse', message: 'Réponse vide.' }; }
      else { monde.periode = r; monde.erreurPeriode = null; }
      rendDuree();
      rendMonde();
      if (monde.formes && monde.vue === 'periode' && !monde.centre && monde.periode) { monde.centre = true; tourneVersTete(); }
      dessineGlobe(maintenantMs());
      animerGlobe();
    });
    if (monde.vue === 'direct') demarreDirect();
  }
  function litDirect() {
    if (monde.directEnCours) return;
    monde.directEnCours = true;
    appelAdsense('ga_direct').then(function (r) {
      monde.directEnCours = false;
      if (!r || r.code) monde.erreurDirect = r || { code: 'reponse', message: 'Réponse vide.' };
      else { monde.direct = r; monde.erreurDirect = null; monde.directA = Date.now(); }
      if (monde.vue !== 'direct') return;
      rendMonde();
      if (monde.formes && !monde.centreDirect && monde.direct && monde.direct.total) { monde.centreDirect = true; tourneVersTete(); }
      dessineGlobe(maintenantMs());
      animerGlobe();
    });
  }
  // Le direct se relit chaque minute, tant que la vue est ouverte et
  // l'onglet du navigateur au premier plan.
  function demarreDirect() {
    arreteDirect();
    if (!monde.direct || Date.now() - monde.directA > 15000) litDirect();
    monde.minuteur = setInterval(function () {
      if (!document.hidden && currentTab === 'trafic' && monde.vue === 'direct') litDirect();
    }, DIRECT_MS);
  }
  function arreteDirect() {
    if (monde.minuteur) { clearInterval(monde.minuteur); monde.minuteur = 0; }
  }
  function changeVueMonde(vue) {
    if (vue !== 'direct' && vue !== 'periode') return;
    document.querySelectorAll('[data-monde-vue]').forEach(function (b) {
      var actif = b.getAttribute('data-monde-vue') === vue;
      b.classList.toggle('active', actif);
      b.setAttribute('aria-pressed', actif ? 'true' : 'false');
    });
    if (vue === monde.vue) return;
    monde.vue = vue;
    monde.survol = null;
    cacheBulle();
    if (vue === 'direct') demarreDirect();
    else { arreteDirect(); if (monde.formes && monde.periode) tourneVersTete(); }
    rendMonde();
    dessineGlobe(maintenantMs());
    animerGlobe();
  }
  // En quittant la page Trafic : plus de rotation ni de lecture du direct.
  function arreteMonde() {
    arreteDirect();
    if (globeBoucle) { cancelAnimationFrame(globeBoucle); globeBoucle = 0; }
    globeDernier = 0;
    cacheBulle();
  }

  // ── L'affichage ────────────────────────────────────────────────────────
  function majEtatGlobe() {
    var el = document.getElementById('trafic-globe-etat');
    if (!el) return;
    if (monde.formes) { el.hidden = true; return; }
    el.hidden = false;
    el.textContent = monde.indispo ? 'Le globe n\'a pas pu se charger (jsDelivr ne répond pas).' : 'Chargement du globe...';
  }
  // La tuile de la durée moyenne, avec l'écart sur la période d'avant.
  var DUREE_INDISPO = {
    non_configure: 'Google non configuré', non_connecte: 'Google non connecté', reconnecter: 'Google à reconnecter',
    ga_portee: 'Analytics non autorisé', ga_propriete: 'propriété refusée', ga_api: 'API Analytics désactivée', jeton: 'session expirée'
  };
  function rendDuree() {
    var val = document.getElementById('trafic-duree');
    var sub = document.getElementById('trafic-duree-sub');
    var delta = document.getElementById('adm-delta-trafic-duree');
    if (!val) return;
    var p = monde.periode, err = monde.erreurPeriode;
    if (delta) delta.classList.add('hidden');
    if (!p) {
      val.textContent = '-';
      if (sub) sub.textContent = err ? (DUREE_INDISPO[err.code] || 'Google Analytics indisponible') : 'Google Analytics';
      return;
    }
    var d = p.totaux ? p.totaux.duree : null;
    val.textContent = dureeTexte(d);
    if (sub) sub.textContent = 'par session · Google Analytics';
    var avant = p.avant ? p.avant.duree : null;
    if (delta && d !== null && avant !== null && avant !== undefined) {
      var ecart = Math.round(d) - Math.round(avant);
      delta.classList.remove('hidden', 'est-plus', 'est-moins');
      if (ecart > 0) delta.classList.add('est-plus'); else if (ecart < 0) delta.classList.add('est-moins');
      delta.textContent = (ecart > 0 ? '+' : ecart < 0 ? '−' : '') + dureeTexte(Math.abs(ecart)) + ' ' + (traficPeriode === 1 ? 'vs hier' : 'vs ' + traficPeriode + ' j préc.');
      delta.title = (traficPeriode === 1 ? 'Hier : ' : 'Période précédente : ') + dureeTexte(avant);
    }
  }
  function montreConnexionMonde(erreur) {
    var el = document.getElementById('trafic-monde-connexion');
    if (!el) return;
    if (!erreur) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    var code = erreur.code, texte, boutons = '';
    if (code === 'non_connecte' || code === 'reconnecter') {
      texte = code === 'reconnecter' ? 'Google a retiré l\'accès : reconnectez Google dans l\'onglet AdSense, la même connexion sert à Google Analytics.'
        : 'Connectez Google une fois, dans l\'onglet AdSense : la même connexion sert à Google Analytics.';
      boutons = '<button type="button" class="btn btn-sm btn-primary" data-monde-adsense>Ouvrir AdSense</button>';
    } else if (code === 'non_configure') {
      texte = 'Il manque <strong>ADSENSE_CLIENT_ID</strong> ou <strong>ADSENSE_CLIENT_SECRET</strong> dans les secrets de Supabase.';
    } else if (code === 'ga_portee') {
      texte = 'Google Analytics n\'a pas été coché quand vous avez connecté Google : reconnectez-vous et cochez les deux autorisations.';
      boutons = '<button type="button" class="btn btn-sm btn-primary" data-monde-connecter>Reconnecter Google</button>';
    } else if (code === 'ga_propriete') {
      texte = 'Ce compte Google n\'a pas accès à la propriété Google Analytics 525651350 (Google Analytics › Administration › Gestion des accès à la propriété).';
      boutons = '<button type="button" class="btn btn-sm" data-monde-reessayer>Réessayer</button>';
    } else if (code === 'ga_api') {
      texte = 'Activez <strong>Google Analytics Data API</strong> dans Google Cloud (API et services › Bibliothèque), puis réessayez.';
      boutons = '<button type="button" class="btn btn-sm" data-monde-reessayer>Réessayer</button>';
    } else if (code === 'jeton') {
      texte = 'La session de l\'admin a expiré : rechargez la page et reconnectez-vous.';
    } else {
      texte = 'Google Analytics ne répond pas' + (erreur.message ? ' : ' + esc(String(erreur.message).slice(0, 200)) : '.');
      boutons = '<button type="button" class="btn btn-sm" data-monde-reessayer>Réessayer</button>';
    }
    el.className = 'adm-ads-connexion est-a-faire';
    el.innerHTML = '<p>' + texte + '</p>' + (boutons ? '<div class="adm-ads-connexion-actions">' + boutons + '</div>' : '');
  }
  function lignesPays(pays, total, max) {
    return pays.slice(0, 10).map(function (p) {
      var nom = nomPays(p.code, p.nom);
      var attr = p.code && positionPays(p.code) ? ' data-monde-pays="' + esc(p.code) + '"' : ' disabled';
      return '<button type="button" class="adm-monde-ligne"' + attr + '>'
        + '<span class="adm-monde-nom" title="' + esc(nom) + '">' + esc(nom) + '</span>'
        + '<span class="adm-monde-piste"><span class="adm-monde-jauge" style="width:' + (max ? Math.max(2, (p.visiteurs / max) * 100) : 0).toFixed(1) + '%"></span></span>'
        + '<span class="adm-monde-val">' + nb(p.visiteurs) + (total ? '<span class="adm-monde-pct">' + partTexte(p.visiteurs, total) + '</span>' : '') + '</span>'
        + '</button>';
    }).join('');
  }
  function lignesVilles(villes) {
    return villes.slice(0, 8).map(function (v) {
      return '<div class="adm-monde-ville"><span class="adm-monde-nom">' + esc(v.nom)
        + (v.pays ? ' <span class="adm-monde-pays">' + esc(nomPays(v.pays)) + '</span>' : '') + '</span>'
        + '<span class="adm-monde-val">' + nb(v.visiteurs) + '</span></div>';
    }).join('');
  }
  function rendMonde() {
    var direct = monde.vue === 'direct';
    var src = donneesMonde();
    var erreur = direct ? monde.erreurDirect : monde.erreurPeriode;
    montreConnexionMonde(src ? null : erreur);
    var panneau = document.getElementById('trafic-monde');
    if (panneau) panneau.classList.toggle('est-direct', direct);
    var blocDirect = document.getElementById('trafic-direct');
    if (blocDirect) blocDirect.classList.toggle('hidden', !direct);
    var resume = document.getElementById('trafic-monde-resume');
    var lp = document.getElementById('trafic-monde-pays');
    var lv = document.getElementById('trafic-monde-villes');
    var cv = document.getElementById('trafic-globe');
    var titreVilles = document.getElementById('trafic-monde-villes-titre');
    if (!lp || !lv) return;
    if (!src) {
      var attente = erreur ? '<p class="stats-movers-vide">—</p>' : '<p class="stats-movers-vide">Chargement...</p>';
      lp.innerHTML = attente;
      lv.innerHTML = '';
      if (titreVilles) titreVilles.hidden = true;
      if (resume) resume.textContent = '';
      if (direct) rendDirectTete(null);
      return;
    }
    var pays = src.pays || [];
    var total = direct ? (src.total || 0) : ((src.totaux && src.totaux.visiteurs) || pays.reduce(function (s, p) { return s + p.visiteurs; }, 0));
    var max = pays.reduce(function (m, p) { return Math.max(m, p.visiteurs); }, 0);
    var nbPays = pays.filter(function (p) { return p.code; }).length;
    lp.innerHTML = pays.length ? lignesPays(pays, total, max)
      : '<p class="stats-movers-vide">' + (direct ? 'Personne sur le site en ce moment, d\'après Google Analytics.' : 'Aucun visiteur sur la période.') + '</p>';
    var villes = src.villes || [];
    lv.innerHTML = lignesVilles(villes);
    if (titreVilles) titreVilles.hidden = !villes.length;
    if (resume) {
      resume.textContent = direct ? (nbPays ? nbPays + ' pays en ce moment' : '')
        : nb(total) + ' visiteur' + (total > 1 ? 's' : '') + ' · ' + nbPays + ' pays';
    }
    if (direct) rendDirectTete(src);
    if (cv) {
      var tete = pays.slice(0, 3).map(function (p) { return nomPays(p.code, p.nom) + ' ' + (direct ? nb(p.visiteurs) : partTexte(p.visiteurs, total)); }).join(', ');
      cv.setAttribute('aria-label', (direct ? nb(total) + ' ' + personnes(total) + ' sur le site en ce moment' : nb(total) + (total > 1 ? ' visiteurs' : ' visiteur') + ' dans ' + nbPays + ' pays')
        + (tete ? ' ; en tête : ' + tete : '') + '. Faites tourner le globe avec les flèches du clavier.');
    }
  }
  function rendDirectTete(src) {
    var nbEl = document.getElementById('trafic-direct-nb');
    var txt = document.getElementById('trafic-direct-texte');
    var bars = document.getElementById('trafic-direct-minutes');
    var maj = document.getElementById('trafic-direct-maj');
    if (!nbEl) return;
    if (!src) {
      nbEl.textContent = '-';
      if (txt) txt.textContent = 'en ce moment';
      if (bars) bars.innerHTML = '';
      if (maj) maj.textContent = monde.erreurDirect ? '' : 'Lecture du direct...';
      return;
    }
    var total = src.total || 0;
    nbEl.textContent = nb(total);
    if (txt) txt.textContent = personnes(total) + ' en ce moment';
    var minutes = Array.isArray(src.minutes) ? src.minutes : [];
    var max = minutes.reduce(function (m, x) { return Math.max(m, x || 0); }, 0);
    if (bars) {
      bars.innerHTML = minutes.map(function (x, i) {
        var ilya = minutes.length - 1 - i;
        return '<span style="height:' + (max ? Math.max(4, (x / max) * 100) : 4).toFixed(1) + '%"' + (x ? '' : ' class="est-vide"')
          + ' title="' + (ilya ? 'Il y a ' + ilya + ' min' : 'Cette minute') + ' : ' + nb(x || 0) + '"></span>';
      }).join('');
      bars.setAttribute('aria-label', 'Sur les 30 dernières minutes : jusqu\'à ' + nb(max) + ' ' + personnes(max) + ' par minute.');
    }
    if (maj) {
      var lu = src.lu ? new Date(src.lu) : new Date();
      maj.textContent = 'Mis à jour à ' + lu.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · chaque minute';
    }
  }

  // ── Tab switching ──
  // Le titre de la zone principale suit l'onglet : c'est lui qui dit ou on est.
  // Le nom seul, sans sous-titre depuis le 29 novembre 2026 (Thomas : « tu
  // as mis trop de textes partout dans mes Dashboard »).
  var TITRES_ONGLETS = {
    stats: ['Parties', ''],
    trafic: ['Trafic', ''],
    distance: ['À distance', ''],
    revenus: ['Revenus globaux', ''],
    adsense: ['AdSense', ''],
    bilan: ['Évaluation', ''],
    livre: ['Livre', ''],
    celib: ['Bilan célibataire', ''],
    astro: ['Thème astral', ''],
    reviews: ['Avis', ''],
    leads: ['Leads', ''],
    messages: ['Messagerie', ''],
    reseaux: ['Réseaux', '']
  };
  function majTitre(tab) {
    var t = TITRES_ONGLETS[tab];
    var h = document.getElementById('adm-titre'), sub = document.getElementById('adm-sous-titre');
    if (h && t) h.textContent = t[0];
    if (sub && t) sub.textContent = t[1];
  }

  var ONGLETS_A_MEMOIRE = ['trafic', 'stats', 'distance', 'revenus', 'adsense', 'bilan', 'livre', 'astro', 'celib', 'leads'];
  // « Actualiser » : l'onglet ouvert se relit, lui seul.
  function rechargeOnglet(tab) {
    fraisDepuis[tab] = Date.now();
    lueA[tab] = 0;
    if (tab === 'stats') loadStats();
    else if (tab === 'trafic') loadTrafic();
    else if (tab === 'distance') loadDistance();
    else if (tab === 'revenus') loadRevenus();
    else if (tab === 'adsense') loadAdsense();
    else if (tab === 'bilan') loadBilan();
    else if (tab === 'livre') loadLivre();
    else if (tab === 'astro') loadAstro();
    else if (tab === 'celib') loadCelib();
    else if (tab === 'reviews') { loadReviews(); chargeClassement(); }
    else if (tab === 'leads') { allLeads = []; loadLeads(); }
    else if (tab === 'messages') { allMessages = []; loadMessages(); }
    else if (tab === 'reseaux') ouvrirReseaux(true);
    majFraicheur();
  }

  // L'onglet Réseaux vit dans son propre module (admin-reseaux.js) : il reçoit
  // l'adresse du projet et le jeton admin, et parle à la fonction admin-social.
  function ouvrirReseaux(force) {
    if (window.AdminReseaux && window.AdminReseaux.ouvrir) {
      window.AdminReseaux.ouvrir({ url: SUPABASE_URL, cle: SUPABASE_KEY, jeton: adminToken }, !!force);
    }
  }

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.admin-tab').forEach(function (b) { b.classList.remove('active'); });
    var onglet = document.querySelector('.admin-tab[data-tab="' + tab + '"]');
    if (onglet) onglet.classList.add('active');
    majTitre(tab);
    // L'onglet dans l'adresse : recharger la page y revient (et ne relit que
    // lui), et un favori peut ouvrir directement les revenus.
    try { if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab); } catch (e) {}
    // Les onglets qui relisent leur mémoire à chaque ouverture refont leur
    // heure de lecture ; les avis et les messages gardent celle de leur liste.
    if (ONGLETS_A_MEMOIRE.indexOf(tab) >= 0) lueA[tab] = 0;
    majFraicheur();

    document.getElementById('admin-reviews-tab').classList.toggle('hidden', tab !== 'reviews');
    document.getElementById('admin-leads-tab').classList.toggle('hidden', tab !== 'leads');
    document.getElementById('admin-messages-tab').classList.toggle('hidden', tab !== 'messages');
    var statsTab = document.getElementById('admin-stats-tab');
    if (statsTab) statsTab.classList.toggle('hidden', tab !== 'stats');
    var trTab = document.getElementById('admin-trafic-tab');
    if (trTab) trTab.classList.toggle('hidden', tab !== 'trafic');
    if (tab !== 'trafic') arreteMonde();
    var diTab = document.getElementById('admin-distance-tab');
    if (diTab) diTab.classList.toggle('hidden', tab !== 'distance');
    var reTab = document.getElementById('admin-revenus-tab');
    if (reTab) reTab.classList.toggle('hidden', tab !== 'revenus');
    if (tab === 'revenus') loadRevenus();
    var adTab = document.getElementById('admin-adsense-tab');
    if (adTab) adTab.classList.toggle('hidden', tab !== 'adsense');
    if (tab === 'adsense') loadAdsense();
    var biTab = document.getElementById('admin-bilan-tab');
    if (biTab) biTab.classList.toggle('hidden', tab !== 'bilan');
    if (tab === 'bilan') loadBilan();
    var liTab = document.getElementById('admin-livre-tab');
    if (liTab) liTab.classList.toggle('hidden', tab !== 'livre');
    if (tab === 'livre') loadLivre();
    var asTab = document.getElementById('admin-astro-tab');
    if (asTab) asTab.classList.toggle('hidden', tab !== 'astro');
    if (tab === 'astro') loadAstro();
    var ceTab = document.getElementById('admin-celib-tab');
    if (ceTab) ceTab.classList.toggle('hidden', tab !== 'celib');
    if (tab === 'celib') loadCelib();
    var rsTab = document.getElementById('admin-reseaux-tab');
    if (rsTab) rsTab.classList.toggle('hidden', tab !== 'reseaux');
    if (tab === 'reseaux') ouvrirReseaux();
    // Les avis, les demandes et les messages ne sont lus qu'à la première
    // ouverture de leur onglet (les pastilles ont leurs trois nombres).
    if (tab === 'reviews') {
      if (!avisCharges) loadReviews();
      if (!avisClassement) chargeClassement();
    }

    if (tab === 'stats') {
      loadStats();
    }
    // Rechargement a chaque ouverture : le trafic bouge en continu, et les
    // six agregats sont assez legers pour ne pas justifier un cache.
    if (tab === 'trafic') {
      loadTrafic();
    }
    if (tab === 'distance') {
      loadDistance();
    }
    if (tab === 'leads') {
      if (!leadsCharges) loadLeads(); else { loadAbonnes(); loadEmails(); }
      // Consulter l'onglet vaut prise de connaissance : la pastille retombe.
      marqueVu('leads');
      if (pastilles) pastilles.leads_nouveaux = 0;
      setTimeout(majPastilles, 0);
    }
    if (tab === 'messages' && !messagesCharges) {
      loadMessages();
    }
  }

  // ── Avis ──
  // La liste se lit par pages de dix, des plus récents aux plus anciens, et
  // « Charger plus d'avis » demande les dix suivants (avant le 12 octobre
  // 2026, chaque connexion et chaque action relisaient tous les avis, IP et
  // commentaires compris). Les chiffres du haut viennent du serveur
  // (resume : total, en attente, approuvés, note moyenne des approuvés), et
  // le filtre se fait côté serveur : une page de « En attente » contient dix
  // avis en attente, pas ce qui en reste dans dix avis quelconques.
  var AVIS_PAR_PAGE = 10;
  var FILTRES_AVIS = { all: 'tous', pending: 'attente', approved: 'approuves' };
  var avisSuite = false;
  var avisResume = null;
  var avisClassement = null;
  var avisJeton = 0;

  function urlAvis(params) {
    var q = Object.keys(params || {}).filter(function (k) {
      return params[k] !== undefined && params[k] !== null && params[k] !== '';
    }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    return SUPABASE_URL + '/functions/v1/admin-reviews' + (q ? '?' + q : '');
  }

  // Une réponse de admin-reviews, ou une erreur qui dit pourquoi : jusqu'au
  // 12 octobre 2026, un refus du serveur ne produisait rien du tout à
  // l'écran, et une suppression ratée ressemblait à un clic sans effet.
  function reponseAvis(res) {
    return res.json().catch(function () { return null; }).then(function (data) {
      if (res.ok && !(data && data.success === false)) return data;
      var texte = res.status === 401
        ? 'session expirée, reconnectez-vous'
        : (data && (data.detail || data.error)) || ('erreur ' + res.status);
      var err = new Error(texte);
      err.reessayable = res.status >= 500;
      throw err;
    });
  }
  function erreurReseau() {
    var err = new Error('le serveur ne répond pas');
    err.reessayable = true;
    throw err;
  }

  function lireAvis(params) {
    return fetch(urlAvis(params), {
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'x-admin-token': adminToken }
    })
    .then(reponseAvis, erreurReseau)
    .then(function (data) {
      var liste = Array.isArray(data) ? data : (data && Array.isArray(data.reviews) ? data.reviews : null);
      if (!liste) throw new Error('réponse inattendue du serveur');
      // Fonction d'avant le 12 octobre 2026 (pas encore redéployée) : elle
      // rend tous les avis d'un coup, la page se découpe donc ici.
      if (!data || data.suite === undefined) return pageLocale(liste, params);
      return { reviews: liste, suite: !!data.suite, resume: data.resume || null };
    });
  }
  function pageLocale(liste, p) {
    var garde = liste.filter(function (r) {
      if (p.filtre === 'attente' && r.is_approved) return false;
      if (p.filtre === 'approuves' && !r.is_approved) return false;
      return !p.avant || String(r.created_at) < p.avant;
    });
    var app = liste.filter(function (r) { return r.is_approved; });
    var somme = app.reduce(function (a, r) { return a + (r.rating || 0); }, 0);
    return {
      reviews: garde.slice(0, p.limite || AVIS_PAR_PAGE),
      suite: garde.length > (p.limite || AVIS_PAR_PAGE),
      resume: { total: liste.length, attente: liste.length - app.length, approuves: app.length, moyenne: app.length ? somme / app.length : null }
    };
  }

  function loadReviews() {
    var listEl = document.getElementById('admin-reviews-list');
    var jeton = ++avisJeton;
    listEl.innerHTML = '<p class="text-center text-muted-foreground py-8">Chargement...</p>';
    avisSuite = false;
    majPlusAvis();
    return lireAvis({ limite: AVIS_PAR_PAGE, filtre: FILTRES_AVIS[currentFilter], resume: 1 })
      .then(function (page) {
        if (jeton !== avisJeton) return;
        allReviews = page.reviews;
        avisSuite = page.suite;
        if (page.resume) avisResume = page.resume;
        avisCharges = true;
        noteLecture('reviews', Date.now());
        majPastilles();
        updateStats();
        renderReviews();
      })
      .catch(function (e) {
        if (jeton !== avisJeton) return;
        listEl.innerHTML = '<div class="adm-avis-erreur"><p>Les avis ne se chargent pas : ' + esc(e.message) + '.</p>'
          + '<button type="button" class="btn btn-outline btn-sm" data-avis-reessayer>Réessayer</button></div>';
      });
  }

  function chargerPlusAvis() {
    var btn = document.getElementById('admin-avis-plus');
    var dernier = allReviews[allReviews.length - 1];
    if (!btn || !dernier) return;
    var jeton = avisJeton;
    btn.disabled = true;
    btn.textContent = 'Chargement...';
    lireAvis({ limite: AVIS_PAR_PAGE, filtre: FILTRES_AVIS[currentFilter], avant: dernier.created_at })
      .then(function (page) {
        if (jeton !== avisJeton) return;
        var vus = {};
        allReviews.forEach(function (r) { vus[r.id] = true; });
        allReviews = allReviews.concat(page.reviews.filter(function (r) { return !vus[r.id]; }));
        avisSuite = page.suite;
        renderReviews();
      })
      .catch(function (e) {
        if (jeton !== avisJeton) return;
        majPlusAvis('Échec (' + e.message + '). Réessayer');
      });
  }

  // Le bouton sous la liste : visible tant qu'il reste des avis plus anciens.
  function majPlusAvis(texte) {
    var btn = document.getElementById('admin-avis-plus');
    if (!btn) return;
    btn.disabled = false;
    btn.textContent = texte || 'Charger plus d\'avis';
    btn.classList.toggle('hidden', !(avisSuite && allReviews.length) && !texte);
  }

  // Approuver, retirer, supprimer. Une erreur réseau ou serveur est retentée
  // une fois (les trois actions peuvent être rejouées sans dommage), puis
  // affichée dans la carte.
  function reviewAction(reviewId, action, essai) {
    return fetch(SUPABASE_URL + '/functions/v1/admin-reviews', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        'x-admin-token': adminToken
      },
      body: JSON.stringify({ reviewId: reviewId, action: action })
    })
    .then(reponseAvis, erreurReseau)
    .catch(function (e) {
      if (e.reessayable && !essai) {
        return new Promise(function (ok) { setTimeout(ok, 800); }).then(function () { return reviewAction(reviewId, action, 1); });
      }
      throw e;
    });
  }

  var LIBELLES_ACTION = {
    approve: ['Approuver', 'Approbation...'],
    reject: ['Retirer', 'Retrait...'],
    delete: ['Supprimer', 'Suppression...']
  };

  // La suppression se confirme dans la carte, par un second clic sur le même
  // bouton, et plus par la fenêtre confirm() du navigateur : celle-ci peut
  // ne pas s'ouvrir du tout (fenêtres de dialogue bloquées après plusieurs
  // à la suite, navigateur intégré d'une application...), et confirm()
  // répond alors « non » sans rien montrer. Un second clic arrivé moins de
  // 0,4 s après le premier (double clic involontaire) ne confirme pas ; sans
  // second clic, le bouton redevient « Supprimer » au bout de cinq secondes.
  function suppressionConfirmee(btn) {
    var arme = Number(btn.getAttribute('data-arme') || 0);
    if (arme) return Date.now() - arme > 400;
    btn.setAttribute('data-arme', String(Date.now()));
    btn.classList.add('est-arme');
    btn.textContent = 'Confirmer la suppression';
    clearTimeout(btn._desarme);
    btn._desarme = setTimeout(function () { desarmer(btn); }, 5000);
    return false;
  }
  function desarmer(btn) {
    clearTimeout(btn._desarme);
    btn.removeAttribute('data-arme');
    btn.classList.remove('est-arme');
    var l = LIBELLES_ACTION[btn.getAttribute('data-action')];
    if (l) btn.textContent = l[0];
  }

  function agirSurAvis(btn) {
    var carte = btn.closest('[data-avis]');
    var id = btn.getAttribute('data-id');
    var action = btn.getAttribute('data-action');
    if (!carte || !id || !LIBELLES_ACTION[action]) return;
    var boutons = carte.querySelectorAll('.admin-action');
    var msg = carte.querySelector('.adm-carte-msg');
    clearTimeout(btn._desarme);
    boutons.forEach(function (b) { b.disabled = true; });
    btn.textContent = LIBELLES_ACTION[action][1];
    if (msg) { msg.textContent = ''; msg.classList.remove('est-erreur'); }
    reviewAction(id, action).then(function (data) {
      var r = allReviews.filter(function (x) { return String(x.id) === String(id); })[0];
      var sort = action === 'delete';
      if (r && !sort) {
        r.is_approved = action === 'approve';
        sort = (currentFilter === 'pending' && r.is_approved) || (currentFilter === 'approved' && !r.is_approved);
      }
      if (sort) allReviews = allReviews.filter(function (x) { return String(x.id) !== String(id); });
      if (data && data.resume) {
        avisResume = data.resume;
        majPastilles();
        updateStats();
      } else {
        rafraichirResume();
      }
      renderReviews();
      if (!allReviews.length && avisSuite) chargerPlusAvis();
    }).catch(function (e) {
      boutons.forEach(function (b) { b.disabled = false; desarmer(b); });
      if (msg) {
        msg.textContent = (action === 'delete' ? 'Suppression' : action === 'approve' ? 'Approbation' : 'Retrait')
          + ' impossible : ' + e.message + '. Réessayez.';
        msg.classList.add('est-erreur');
      }
    });
  }

  // Les chiffres du haut seuls, quand la réponse d'une action ne les porte
  // pas (fonction serveur pas encore redéployée).
  function rafraichirResume() {
    lireAvis({ limite: 1, resume: 1 }).then(function (page) {
      if (!page.resume) return;
      avisResume = page.resume;
      majPastilles();
      updateStats();
    }).catch(function () {});
  }

  function surClicAvis(e) {
    if (e.target.closest('[data-avis-reessayer]')) { loadReviews(); return; }
    var btn = e.target.closest('.admin-action');
    if (!btn || btn.disabled) return;
    if (btn.getAttribute('data-action') === 'delete' && !suppressionConfirmee(btn)) return;
    agirSurAvis(btn);
  }

  function updateStats() {
    var r = avisResume;
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('admin-stat-avg', r && r.moyenne !== null && r.moyenne !== undefined ? Number(r.moyenne).toFixed(1).replace('.', ',') : '-');
    set('admin-stat-pending', r ? nb(r.attente) : '-');
    set('admin-stat-approved', r ? nb(r.approuves) : '-');
    set('admin-filter-all-count', r ? '(' + nb(r.total) + ')' : '');
    set('admin-filter-pending-count', r ? '(' + nb(r.attente) + ')' : '');
    set('admin-filter-approved-count', r ? '(' + nb(r.approuves) + ')' : '');
  }

  function renderReviews() {
    var list = document.getElementById('admin-reviews-list');
    if (!list) return;
    majPlusAvis();
    if (allReviews.length === 0) {
      list.innerHTML = '<p class="text-center text-muted-foreground py-8">Aucun avis</p>';
      return;
    }

    var html = '';
    allReviews.forEach(function (r) {
      // Les classes des cartes sont celles de css/admin.css (adm-carte, adm-badge,
      // btn) : la page ne charge plus styles.css depuis le 2 novembre 2026.
      var statusBadge = r.is_approved
        ? '<span class="adm-badge adm-badge--ok">Approuvé</span>'
        : '<span class="adm-badge adm-badge--warn">En attente</span>';

      html += '<div class="adm-carte" data-avis="' + esc(String(r.id)) + '">';
      html += '<div class="adm-carte-tete">';
      var quizBadge = '<span class="adm-badge">' + (r.quiz_slug ? esc(nomQuiz(canon(r.quiz_slug))) : 'Général (accueil)') + '</span>';
      html += '<div class="adm-carte-qui"><span class="adm-carte-nom">' + esc(r.author_name || 'Anonyme') + '</span>' + statusBadge + quizBadge + '</div>';
      html += '<span class="adm-etoiles" aria-label="' + esc(String(r.rating)) + ' sur 5">' + starsHtml(r.rating) + '</span>';
      html += '</div>';
      html += '<p class="adm-carte-date">' + formatDate(r.created_at) + '</p>';
      if (r.comment) html += '<p class="adm-carte-texte">' + esc(r.comment) + '</p>';
      if (r.ip_address) html += '<p class="adm-carte-ip">IP ' + esc(r.ip_address) + '</p>';
      html += '<div class="adm-carte-actions">';
      if (!r.is_approved) {
        html += '<button type="button" class="admin-action btn btn-sm adm-btn--ok" data-id="' + esc(String(r.id)) + '" data-action="approve">Approuver</button>';
      } else {
        html += '<button type="button" class="admin-action btn btn-sm adm-btn--warn" data-id="' + esc(String(r.id)) + '" data-action="reject">Retirer</button>';
      }
      html += '<button type="button" class="admin-action admin-action--suppr btn btn-sm adm-btn--danger" data-id="' + esc(String(r.id)) + '" data-action="delete">Supprimer</button>';
      html += '</div>';
      html += '<p class="adm-carte-msg" role="status" aria-live="polite"></p>';
      html += '</div>';
    });

    list.innerHTML = html;
  }

  // ── Les pages les plus notées ──
  // Les vingt pages qui ont reçu le plus d'avis approuvés, hors accueil,
  // toutes langues confondues : les cinq versions d'une page sont le même
  // test traduit et partagent leurs avis (Thomas, 12 octobre 2026, après une
  // première version rangée par langue). admin_avis_par_test (migration
  // 20261012160000) compte côté base ; l'ancien identifiant d'une page est
  // replié sur le nouveau (canon), comme dans l'onglet Parties.
  var CLASSEMENT_AVIS = 20;

  function chargeClassement() {
    var el = document.getElementById('admin-avis-classement');
    if (!el) return;
    el.innerHTML = '<p class="stats-movers-vide">Chargement...</p>';
    fetch(urlAvis({ classement: 1 }), {
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'x-admin-token': adminToken }
    })
    .then(reponseAvis, erreurReseau)
    .then(function (data) {
      if (!data || !('classement' in data)) throw new Error('la fonction admin-reviews n\'est pas encore redéployée');
      if (!Array.isArray(data.classement)) {
        throw new Error('la base ne répond pas (' + (data.erreur || 'migration 20261012160000 à appliquer') + ')');
      }
      avisClassement = data.classement;
      renderClassement();
    })
    .catch(function (e) {
      el.innerHTML = '<p class="stats-movers-vide">Classement indisponible : ' + esc(e.message) + '.</p>';
    });
  }

  function renderClassement() {
    var el = document.getElementById('admin-avis-classement');
    if (!el) return;
    var par = {};
    (avisClassement || []).forEach(function (l) {
      if (!l.quiz_slug) return;
      var slug = canon(l.quiz_slug);
      if (!par[slug]) par[slug] = { slug: slug, nombre: 0, somme: 0 };
      par[slug].nombre += Number(l.nombre) || 0;
      par[slug].somme += Number(l.somme) || 0;
    });
    var lignes = Object.keys(par).map(function (k) { return par[k]; }).filter(function (l) { return l.nombre > 0; });
    lignes.sort(function (a, b) {
      return (b.nombre - a.nombre) || (b.somme / b.nombre - a.somme / a.nombre)
        || nomQuiz(a.slug).localeCompare(nomQuiz(b.slug), 'fr');
    });
    lignes = lignes.slice(0, CLASSEMENT_AVIS);
    if (!lignes.length) {
      el.innerHTML = '<p class="stats-movers-vide">Aucun avis approuvé hors accueil pour l\'instant.</p>';
      return;
    }
    var max = lignes[0].nombre;
    el.style.setProperty('--rangs', String(Math.ceil(lignes.length / 2)));
    el.innerHTML = lignes.map(function (l, i) {
      return '<div class="stats-row adm-classement-ligne" style="--fam:var(--adm-accent);--part:' + (l.nombre / max) * 100 + '%">'
        + '<span class="adm-classement-rang">' + (i + 1) + '</span>'
        + '<span class="adm-classement-nom"><span class="adm-classement-texte">' + esc(nomQuiz(l.slug)) + '</span></span>'
        + '<span class="adm-classement-nb">' + nb(l.nombre) + ' avis</span>'
        + '<span class="adm-classement-note">' + (l.somme / l.nombre).toFixed(1).replace('.', ',') + '/5 <span aria-hidden="true">⭐</span></span>'
        + '</div>';
    }).join('');
  }

  // ── Leads ──
  // ── Les abonnés e-mail (table abonnes, 19 octobre 2026) ──
  // Une lecture, get_abonnes_tableau (par admin-stats) : totaux, par source
  // avec la répartition par langue, par langue, les cinquante dernières.
  var SOURCES_ABONNES = {
    ebook: 'E-book (astro des prénoms)', 'tester-couple': 'Test de couple', compatibilite: 'Compatibilité amoureuse', 'points-communs': 'Points communs',
    amoureux: 'Quiz amoureux', 'type-couple': 'Quel type de couple', 'compat-sexuelle': 'Compatibilité sexuelle', 'langage-amour': 'Langages de l\'amour',
    emmenager: 'Emménager ensemble', mariage: 'Prêts pour le mariage', parentalite: 'Parentalité', 'est-ce-le-bon': 'Est-ce le bon / la bonne', 'red-flag': 'Test red flag', 'therapie-couple': 'Thérapie de couple', cavaliers: 'Les 4 cavaliers',
    'fin-couple': 'Fin du couple', 'couple-sain': 'Couple sain', 'charge-mentale': 'Charge mentale', distance: 'Relation à distance', divorce: 'Divorce',
    confiance: 'Confiance', 'amour-habitude': 'Amour ou habitude', 'je-l-aime-encore': 'Je l\'aime encore ?', toxique: 'Couple toxique', jalousie: 'Jalousie',
    'amour-attachement': 'Amour ou attachement', 'aime-encore': 'M\'aime-t-il encore', 'distance-aime': 'À distance, m\'aime-t-il', dependance: 'Dépendance affective',
    attachement: 'Style d\'attachement', 'ame-soeur': 'Âme sœur', couche: 'Couche-tôt / couche-tard', personnalite: 'Personnalité amoureuse', karmique: 'Relation karmique',
    vacances: 'Vacances à deux', coquin: 'Quiz coquin', connaissance: 'Connaissance du partenaire', genant: 'Couple gênant',
    soiree: 'Jeu de soirée (plusieurs couples)'
  };
  var LANGUES_ABONNES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];
  function libelleSourceAbonnes(src) { return SOURCES_ABONNES[src] || String(src || ''); }
  function nombreAb(n) { return (Number(n) || 0).toLocaleString('fr-FR'); }
  function statutAbonne(st) {
    var m = { actif: ['Actif', 'adm-badge--ok'], desinscrit: ['Désinscrit', ''], invalide: ['Invalide', 'adm-badge--bad'] }[st] || [st, ''];
    return '<span class="adm-badge ' + m[1] + '">' + esc(m[0]) + '</span>';
  }
  // place() de l'onglet Bilan est une variable locale de son chargeur : d'ici,
  // elle n'existe pas. Jusqu'au 20 octobre 2026 l'onglet Leads plantait sur
  // « place is not defined » au premier rendu des abonnés, puis une seconde
  // fois dans le catch qui voulait écrire l'erreur, et les tuiles restaient à
  // « - » et « Chargement... » (Thomas : « aucune data ressort, y'a que les
  // emails du ebook »).
  function ecritAbonnes(id, texte) { var e = document.getElementById(id); if (e) e.textContent = texte; }
  function placeAbonnes(id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; }
  // L'onglet s'ouvre par deux chemins à la fois (le clic et le changement
  // d'onglet appellent tous deux loadLeads) : une seule lecture à la fois.
  var abonnesEnCours = null;
  function loadAbonnes() {
    if (abonnesEnCours) return abonnesEnCours;
    abonnesEnCours = chargeAbonnes();
    var libere = function () { abonnesEnCours = null; };
    abonnesEnCours.then(libere, libere);
    return abonnesEnCours;
  }
  function chargeAbonnes() {
    ['abonnes-sources', 'abonnes-derniers'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement...</p>';
    });
    return statsRpc('get_abonnes_tableau', { p_jours: 30 }).then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.par_source)) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      renderAbonnes(d, null);
      return chargeVuesResultat().then(function (vues) { renderAbonnes(d, vues); }, function (e) {
        ecritAbonnes('abonnes-taux', '—');
        ecritAbonnes('abonnes-taux-sub', 'écrans de résultat illisibles : ' + (e && e.message ? e.message : e));
      });
    }).catch(function (e) {
      var msg = '<p class="bil-vide">Abonnés illisibles : ' + esc(e && e.message ? e.message : e) + '. La migration 20261020100000 (abonnes-base.yml) est-elle passée ?</p>';
      ['abonnes-sources', 'abonnes-derniers'].forEach(function (id) { placeAbonnes(id, msg); });
      ['abonnes-total', 'abonnes-jour', 'abonnes-periode', 'abonnes-langues', 'abonnes-taux'].forEach(function (id) { ecritAbonnes(id, '—'); });
    });
  }
  // ── Le taux de capture (20 octobre 2026) ──
  // Thomas : « pour le nombre de visites peu de gens me laissent leur email ».
  // Les visites ne disent rien : seuls ceux qui arrivent au résultat d'un test
  // à porte la voient. Le dénominateur est donc le nombre d'écrans de résultat
  // vus sur ces pages (chemins /<page>/resultat/ que resultat-url.js enregistre,
  // lus par get_trafic_pages), dans les cinq langues, et le numérateur les
  // nouvelles adresses. Les fenêtres ne remontent pas avant le lancement de la
  // porte (LANCEMENT_PORTE) : avant, il n'y avait rien à laisser. C'est un
  // plancher : un appareil qui a déjà donné son adresse voit ses résultats
  // sans porte, et son écran de résultat compte quand même.
  var LANCEMENT_PORTE = '2026-10-19';
  var CAPTURE_CHEMINS = (typeof window !== 'undefined' && window.__QC_CAPTURE_CHEMINS) || {};
  function joursDepuisPorte() {
    var d0 = new Date(LANCEMENT_PORTE + 'T12:00:00');
    var auj = new Date(); auj.setHours(12, 0, 0, 0);
    return Math.max(1, Math.floor((auj.getTime() - d0.getTime()) / 86400000) + 1);
  }
  function vuesParSource(rows) {
    var source = {};
    Object.keys(CAPTURE_CHEMINS).forEach(function (id) {
      (CAPTURE_CHEMINS[id] || []).forEach(function (c) { source[c + (c.charAt(c.length - 1) === '/' ? '' : '/') + 'resultat/'] = id; });
    });
    var out = { total: 0, parSource: {} };
    (Array.isArray(rows) ? rows : []).forEach(function (r) {
      var id = source[r.path];
      if (!id) return;
      var n = Number(r.pages_vues) || 0;
      out.total += n;
      out.parSource[id] = (out.parSource[id] || 0) + n;
    });
    return out;
  }
  function chargeVuesResultat() {
    if (!Object.keys(CAPTURE_CHEMINS).length) return Promise.reject(new Error('pages à porte inconnues (admin construit sans capturePages)'));
    var depuis = joursDepuisPorte();
    var fenetres = { jour: 1, semaine: Math.min(7, depuis), periode: Math.min(30, depuis) };
    var tz = fuseau();
    var cles = Object.keys(fenetres);
    // Une lecture par durée : tant que la porte a moins de sept jours, la
    // semaine et la période ont la même.
    var durees = cles.map(function (k) { return fenetres[k]; }).filter(function (n, i, t) { return t.indexOf(n) === i; });
    return Promise.all(durees.map(function (n) {
      return statsRpcPages('get_trafic_pages', { p_days: n, p_tz: tz }).then(function (rows) {
        if (!Array.isArray(rows)) throw new Error((rows && (rows.message || rows.hint)) || 'réponse inattendue');
        return vuesParSource(rows);
      });
    })).then(function (res) {
      var out = { fenetres: fenetres };
      cles.forEach(function (k) { out[k] = res[durees.indexOf(fenetres[k])]; });
      return out;
    });
  }
  function tauxCapture(adresses, vues) {
    if (!vues) return null;
    return Math.round(1000 * (Number(adresses) || 0) / vues) / 10;
  }
  function pourcentAb(t) { return t === null ? '—' : t.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' %'; }
  function renderAbonnes(d, vues) {
    ecritAbonnes('abonnes-total', nombreAb(d.total));
    ecritAbonnes('abonnes-total-sub', nombreAb(d.actifs) + ' actifs · ' + nombreAb(d.desinscrits) + ' désinscrits' + (Number(d.invalides) ? ' · ' + nombreAb(d.invalides) + ' invalides' : '') +
      (d.avec_prenom != null ? ' · ' + nombreAb(d.avec_prenom) + ' avec prénom' : ''));
    ecritAbonnes('abonnes-jour', nombreAb(d.aujourd_hui));
    ecritAbonnes('abonnes-jour-sub', nombreAb(d.sept_jours) + ' sur sept jours');
    ecritAbonnes('abonnes-periode', nombreAb(d.periode));
    var serie = Array.isArray(d.serie) ? d.serie : [];
    var moyenne = serie.length ? Math.round((serie.reduce(function (a, j) { return a + (Number(j.n) || 0); }, 0) / serie.length) * 10) / 10 : 0;
    ecritAbonnes('abonnes-periode-sub', moyenne.toLocaleString('fr-FR') + ' par jour');
    var langues = Array.isArray(d.par_langue) ? d.par_langue : [];
    var premiere = langues[0];
    ecritAbonnes('abonnes-langues', premiere ? premiere.lang.toUpperCase() + ' ' + Math.round(100 * (Number(premiere.n) || 0) / Math.max(1, Number(d.total) || 0)) + ' %' : '—');
    ecritAbonnes('abonnes-langues-sub', langues.map(function (l) { return l.lang.toUpperCase() + ' ' + nombreAb(l.n); }).join(' · ') || 'aucune adresse');

    var sources = Array.isArray(d.par_source) ? d.par_source : [];
    // Le taux : aujourd'hui en grand, la semaine et la période dessous. Les
    // adresses de la période sont celles des tests seulement (l'e-book n'a
    // pas d'écran de résultat) ; celles du jour et de la semaine comptent
    // l'e-book aussi, qui pèse peu.
    if (vues) {
      var desTests = sources.reduce(function (a, x) { return x.source === 'ebook' ? a : a + (Number(x.periode) || 0); }, 0);
      var tJour = tauxCapture(d.aujourd_hui, vues.jour.total);
      ecritAbonnes('abonnes-taux', pourcentAb(tJour));
      var tPeriode = pourcentAb(tauxCapture(desTests, vues.periode.total));
      // Tant que la porte a moins de sept jours, les deux fenêtres se
      // confondent : une seule mention, « depuis le lancement ».
      var suite = vues.fenetres.semaine === vues.fenetres.periode
        ? 'depuis le lancement (' + vues.fenetres.periode + ' j) : ' + tPeriode
        : '7 j : ' + pourcentAb(tauxCapture(d.sept_jours, vues.semaine.total)) + ' · ' + vues.fenetres.periode + ' j : ' + tPeriode;
      ecritAbonnes('abonnes-taux-sub', 'aujourd\'hui, sur ' + nombreAb(vues.jour.total) + ' résultats vus · ' + suite);
    } else {
      ecritAbonnes('abonnes-taux', '…');
      ecritAbonnes('abonnes-taux-sub', 'lecture des écrans de résultat');
    }
    var colTaux = vues ? '<th>Résultats vus (' + vues.fenetres.periode + ' j)</th><th>Taux</th>' : '';
    placeAbonnes('abonnes-sources', sources.length
      ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Source</th><th>Abonnés</th><th>Actifs</th><th>30 jours</th>' + colTaux +
        LANGUES_ABONNES.map(function (l) { return '<th>' + l.toUpperCase() + '</th>'; }).join('') + '</tr></thead><tbody>' +
        sources.map(function (x) {
          var vuesSource = vues && x.source !== 'ebook' ? (vues.periode.parSource[x.source] || 0) : null;
          var cellules = vues ? '<td>' + (vuesSource === null ? '' : nombreAb(vuesSource)) + '</td><td style="white-space:nowrap">' + (vuesSource ? pourcentAb(tauxCapture(x.periode, vuesSource)) : '') + '</td>' : '';
          return '<tr><td class="bil-gauche">' + esc(libelleSourceAbonnes(x.source)) + ' <span style="opacity:.55;font-size:.75rem">' + esc(x.source) + '</span></td><td>' + nombreAb(x.n) + '</td><td>' + nombreAb(x.actifs) + '</td><td>' + nombreAb(x.periode) + '</td>' + cellules +
            LANGUES_ABONNES.map(function (l) { return '<td>' + (Number(x[l]) ? nombreAb(x[l]) : '') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>'
      : '<p class="bil-vide">Aucune adresse pour le moment.</p>');

    var derniers = Array.isArray(d.derniers) ? d.derniers : [];
    placeAbonnes('abonnes-derniers', derniers.length
      ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">E-mail</th><th>Langue</th><th class="bil-gauche">Source</th><th>Statut</th><th>Captures</th><th>Le</th></tr></thead><tbody>' +
        derniers.map(function (a) {
          return '<tr><td class="bil-gauche">' + esc(a.email) + (a.prenom ? ' <span class="text-muted-foreground">· ' + esc(a.prenom) + '</span>' : '') + '</td><td>' + esc(String(a.lang || '').toUpperCase()) + '</td><td class="bil-gauche">' + esc(libelleSourceAbonnes(a.source)) + '</td><td>' + statutAbonne(a.statut) + '</td><td>' + nombreAb(a.captures) + '</td><td>' + esc(dateBilan(a.created_at)) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '<p class="bil-vide">Aucune adresse pour le moment.</p>');
  }
  // L'export CSV passe par admin-leads (clé de service, jeton admin) : le
  // fichier se télécharge tel quel.
  function exporterAbonnes(bouton) {
    bouton.disabled = true; var libelle = bouton.textContent; bouton.textContent = 'Préparation...';
    fetch(SUPABASE_URL + '/functions/v1/admin-leads?vue=export', { headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'x-admin-token': adminToken } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (csv) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
        a.download = 'abonnes-quiz-couple-' + new Date().toISOString().slice(0, 10) + '.csv';
        document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      })
      .catch(function (e) { window.alert('Export impossible : ' + (e && e.message ? e.message : e)); })
      .then(function () { bouton.disabled = false; bouton.textContent = libelle; });
  }

  // ── Retirer une adresse (14 novembre 2026) ──
  // Pour une personne qui écrit « retirez-moi de vos listes » : où son adresse
  // apparaît, puis le retrait de tous les envois (actions « adresse » et
  // « desinscrire » d'admin-leads, jeton admin). Le retrait se confirme par un
  // second clic sur le même bouton, jamais par confirm() (voir
  // suppressionConfirmee). Le résultat ne répète pas l'adresse.
  var adresseCherchee = '';
  var NOMS_ENVOIS = { e1: 'E-mail 1', e2: 'E-mail 2' };
  function appelAdresse(action, email) {
    return fetch(SUPABASE_URL + '/functions/v1/admin-leads', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + SUPABASE_KEY, 'x-admin-token': adminToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: action, email: email })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok || !d || !d.adresse) throw new Error((d && d.error) || ('HTTP ' + r.status));
        return d;
      });
    });
  }
  function texteEnvoisAdresse(envois) {
    if (envois === null) return 'illisible';
    if (!envois || !envois.length) return 'aucun';
    return envois.map(function (e) {
      var quand = e.envoye_le ? 'parti le ' + dateBilan(e.envoye_le) : 'en préparation';
      var suite = e.desinscrit_le ? ', désinscription reçue de Brevo' : (e.remis_le ? ', remis' : '');
      return esc(NOMS_ENVOIS[e.type] || e.type) + ' : ' + esc(quand + suite);
    }).join('<br>');
  }
  function renderAdresse(d, note, estErreur) {
    var a = d.adresse || {};
    var ab = a.abonne, ev = a.evaluations;
    var lignes = [];
    lignes.push(['Abonnés', ab === 'illisible' ? 'illisible' : (ab
      ? statutAbonne(ab.statut) + ' · ' + esc(String(ab.lang || '').toUpperCase()) + ' · ' + esc(libelleSourceAbonnes(ab.source)) +
        ' · depuis le ' + esc(dateBilan(ab.cree_le)) + (ab.desinscrit_le ? ' · désinscrite le ' + esc(dateBilan(ab.desinscrit_le)) : '')
      : 'pas dans les abonnés')]);
    if (ab && ab !== 'illisible') lignes.push(['E-mails du parcours', texteEnvoisAdresse(a.envois)]);
    lignes.push(['Évaluations', ev === 'illisible' ? 'illisible' : (!ev || !ev.total ? 'aucune'
      : esc(ev.total + (ev.payees ? ', dont ' + ev.payees + ' payée' + (ev.payees > 1 ? 's' : '') : '') + ' · ' +
        (ev.rappels_actifs ? ev.rappels_actifs + ' avec rappels actifs' : 'aucun rappel actif')))]);
    lignes.push(["Liste d'attente célibataires", a.celib === 'illisible' ? 'illisible' : (a.celib ? 'oui' : 'non')]);
    lignes.push(['E-book', a.ebook === 'illisible' ? 'illisible' : (a.ebook ? 'oui (aucun envoi après la confirmation)' : 'non')]);
    var reste = (ab && ab !== 'illisible' && ab.statut !== 'desinscrit') ||
      (ev && ev !== 'illisible' && ev.rappels_actifs > 0) || a.celib === true;
    var html = '<dl>' + lignes.map(function (l) { return '<dt>' + esc(l[0]) + '</dt><dd>' + l[1] + '</dd>'; }).join('') + '</dl>';
    if (reste) {
      html += '<div class="adm-adresse-actions"><button type="button" class="btn btn-sm adm-btn--danger adm-adresse-retirer" id="abonne-retirer">Retirer de tous les envois</button></div>';
    }
    var texteNote = note || (reste ? '' : 'Plus rien ne part vers cette adresse.');
    if (texteNote) html += '<p class="adm-adresse-note' + (estErreur ? ' est-erreur' : '') + '">' + esc(texteNote) + '</p>';
    placeAbonnes('abonne-resultat', html);
    var btn = document.getElementById('abonne-retirer');
    if (btn) btn.addEventListener('click', function () { retirerAdresseAdmin(btn); });
  }
  function chercherAdresse(evt) {
    if (evt) evt.preventDefault();
    var champ = document.getElementById('abonne-email');
    var bouton = document.getElementById('abonne-cherche-btn');
    var email = String(champ && champ.value || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
      placeAbonnes('abonne-resultat', '<p class="adm-adresse-note est-erreur">Cette adresse n’est pas bien écrite.</p>');
      if (champ) champ.focus();
      return;
    }
    adresseCherchee = email;
    bouton.disabled = true;
    placeAbonnes('abonne-resultat', '<p class="adm-adresse-note">Recherche...</p>');
    appelAdresse('adresse', email)
      .then(function (d) { if (adresseCherchee === email) renderAdresse(d); })
      .catch(function (e) {
        placeAbonnes('abonne-resultat', '<p class="adm-adresse-note est-erreur">Recherche impossible : ' + esc(e && e.message ? e.message : e) + '. La fonction admin-leads est-elle déployée ?</p>');
      })
      .then(function () { bouton.disabled = false; });
  }
  function retirerAdresseAdmin(btn) {
    var arme = Number(btn.getAttribute('data-arme') || 0);
    if (!arme || Date.now() - arme < 400) {
      if (!arme) {
        btn.setAttribute('data-arme', String(Date.now()));
        btn.classList.add('est-arme');
        btn.textContent = 'Confirmer le retrait';
        clearTimeout(btn._desarme);
        btn._desarme = setTimeout(function () {
          btn.removeAttribute('data-arme'); btn.classList.remove('est-arme'); btn.textContent = 'Retirer de tous les envois';
        }, 5000);
      }
      return;
    }
    clearTimeout(btn._desarme);
    btn.disabled = true;
    btn.textContent = 'Retrait...';
    var email = adresseCherchee;
    appelAdresse('desinscrire', email).then(function (d) {
      if (adresseCherchee !== email) return;
      var erreurs = Array.isArray(d.erreurs) ? d.erreurs : [];
      renderAdresse(d, erreurs.length
        ? 'Une partie n’a pas pu se faire (' + erreurs.join(', ') + ') : réessayez dans un moment.'
        : 'C’est fait : plus rien ne part vers cette adresse.', erreurs.length > 0);
    }).catch(function (e) {
      btn.disabled = false;
      btn.removeAttribute('data-arme'); btn.classList.remove('est-arme'); btn.textContent = 'Retirer de tous les envois';
      var res = document.getElementById('abonne-resultat');
      if (res) res.insertAdjacentHTML('beforeend', '<p class="adm-adresse-note est-erreur">Retrait impossible : ' + esc(e && e.message ? e.message : e) + '.</p>');
    });
  }

  // ── Le parcours e-mail (24 octobre 2026) ──
  // Une lecture, get_emails_tableau (par admin-stats) : les comptes de la
  // période (envoyés, remis, rebonds, plaintes, désinscriptions), les envois
  // par e-mail, langue et famille de test, la file et les derniers passages.
  var NOMS_EMAILS = { e1: 'E-mail 1 (tout de suite, sinon un soir)', e2: 'E-mail 2 (trois jours après)' };
  function loadEmails() {
    ['emails-detail', 'emails-passages'].forEach(function (id) { placeAbonnes(id, '<p class="text-center text-muted-foreground py-6">Chargement...</p>'); });
    return statsRpc('get_emails_tableau', { p_jours: 30 }).then(function (d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.compteurs)) throw new Error((d && (d.message || d.erreur)) || 'réponse inattendue');
      renderEmails(d);
    }).catch(function (e) {
      var msg = '<p class="bil-vide">Parcours illisible : ' + esc(e && e.message ? e.message : e) + '. La migration 20261024120000 (emails-base.yml) est-elle passée ?</p>';
      ['emails-detail', 'emails-passages'].forEach(function (id) { placeAbonnes(id, msg); });
      ['emails-envoyes', 'emails-remis', 'emails-sorties', 'emails-file'].forEach(function (id) { ecritAbonnes(id, '—'); });
    });
  }
  function renderEmails(d) {
    var c = {};
    d.compteurs.forEach(function (x) { c[x.type + ':' + x.evenement] = Number(x.n) || 0; });
    var somme = function (ev) { return (c['e1:' + ev] || 0) + (c['e2:' + ev] || 0); };
    var envoyes = somme('envoye');
    var remis = somme('remis');
    ecritAbonnes('emails-envoyes', nombreAb(envoyes));
    ecritAbonnes('emails-envoyes-sub', c['e1:immediat'] ? 'dont ' + nombreAb(c['e1:immediat']) + ' dans la minute' : '\u00a0');
    ecritAbonnes('emails-remis', envoyes ? Math.round(100 * remis / envoyes) + ' %' : '—');
    ecritAbonnes('emails-remis-sub', nombreAb(remis) + ' remis · ' + nombreAb(somme('rebond_dur')) + ' rebonds durs · ' + nombreAb(somme('rebond_doux')) + ' doux');
    var sorties = somme('desinscription') + (c['autre:desinscription'] || 0);
    var plaintes = somme('plainte') + (c['autre:plainte'] || 0);
    ecritAbonnes('emails-sorties', nombreAb(sorties));
    ecritAbonnes('emails-sorties-sub', (envoyes ? (Math.round(1000 * sorties / envoyes) / 10).toLocaleString('fr-FR') + ' % des envois · ' : '') + nombreAb(plaintes) + ' plainte' + (plaintes > 1 ? 's' : '') + ' pour spam');
    var f = d.file || {};
    ecritAbonnes('emails-file', nombreAb((Number(f.e1) || 0) + (Number(f.e2) || 0)));
    // L'e2 est arrêté depuis le 22 novembre 2026 (emails/reglages.mjs, types).
    ecritAbonnes('emails-file-sub', 'dont ' + nombreAb(f.e1_recents) + ' de moins de 48 h');

    var lignes = {};
    (d.envois || []).forEach(function (x) {
      var k = x.type + ':' + x.lang;
      var l = lignes[k] || (lignes[k] = { type: x.type, lang: x.lang, envoyes: 0, remis: 0, rebonds: 0, plaintes: 0, desinscrits: 0, angles: {} });
      ['envoyes', 'remis', 'rebonds', 'plaintes', 'desinscrits'].forEach(function (cle) { l[cle] += Number(x[cle]) || 0; });
      l.angles[x.angle] = (l.angles[x.angle] || 0) + (Number(x.envoyes) || 0);
    });
    var rangs = Object.keys(lignes).sort();
    placeAbonnes('emails-detail', rangs.length
      ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">E-mail</th><th>Langue</th><th>Envoyés</th><th>Remis</th><th>Rebonds doux</th><th>Plaintes</th><th>Désinscrits</th><th class="bil-gauche">Familles de test</th></tr></thead><tbody>' +
        rangs.map(function (k) {
          var l = lignes[k];
          var angles = Object.keys(l.angles).map(function (a) { return esc(a) + ' ' + nombreAb(l.angles[a]); }).join(' · ');
          return '<tr><td class="bil-gauche">' + esc(NOMS_EMAILS[l.type] || l.type) + '</td><td>' + esc(String(l.lang).toUpperCase()) + '</td><td>' + nombreAb(l.envoyes) + '</td><td>' + nombreAb(l.remis) + '</td><td>' + nombreAb(l.rebonds) + '</td><td>' + nombreAb(l.plaintes) + '</td><td>' + nombreAb(l.desinscrits) + '</td><td class="bil-gauche">' + angles + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '<p class="bil-vide">Aucun e-mail envoyé sur la période.</p>');

    var passages = Array.isArray(d.passages) ? d.passages : [];
    placeAbonnes('emails-passages', passages.length
      ? '<div class="adm-table-defile"><table class="adm-table"><thead><tr><th class="bil-gauche">Soir</th><th>Mode</th><th>État</th><th>Crédits</th><th class="bil-gauche">Envoyés</th></tr></thead><tbody>' +
        passages.map(function (p) {
          var b = p.bilan || {};
          var envois = Object.keys(b.envois || {}).map(function (k) { return esc(k.replace(/:/g, ' ')) + ' : ' + nombreAb(b.envois[k]); }).join(' · ');
          return '<tr><td class="bil-gauche">' + esc(p.jour) + '</td><td>' + esc(b.mode || '') + '</td><td>' + (p.fin ? 'terminé' : '<strong>non terminé</strong>') + '</td><td>' + (b.credits == null ? '' : nombreAb(b.credits)) + '</td><td class="bil-gauche">' + (envois || '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '<p class="bil-vide">Aucun passage pour le moment.</p>');
  }

  function loadLeads() {
    loadAbonnes();
    loadEmails();
    var tbody = document.getElementById('leads-table-body');
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="adm-table-vide">Chargement...</td></tr>';

    fetch(SUPABASE_URL + '/functions/v1/admin-leads', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'x-admin-token': adminToken
      }
    })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      if (data.success && Array.isArray(data.leads)) {
        allLeads = data.leads;
        leadsCharges = true;
        noteLecture('leads', Date.now());
        majPastilles();
        renderLeads();
      } else {
        tbody.innerHTML = '<tr><td colspan="6" class="adm-table-erreur">Erreur de chargement.</td></tr>';
      }
    })
    .catch(function () {
      tbody.innerHTML = '<tr><td colspan="6" class="adm-table-erreur">Erreur réseau.</td></tr>';
    });
  }

  function renderLeads() {
    var tbody = document.getElementById('leads-table-body');
    if (!tbody) return;
    if (allLeads.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="adm-table-vide">Aucun lead pour le moment.</td></tr>';
      return;
    }
    var html = '';
    allLeads.forEach(function (lead) {
      var date = new Date(lead.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
      var verifiedBadge = lead.email_verified
        ? '<span class="adm-badge adm-badge--ok">Vérifié</span>'
        : '<span class="adm-badge adm-badge--warn">En attente</span>';
      html += '<tr>'
        + '<td>' + escapeLeadHtml(lead.first_name) + '</td>'
        + '<td class="bil-gauche">' + escapeLeadHtml(lead.email) + '</td>'
        + '<td class="bil-gauche"><span class="adm-badge">' + escapeLeadHtml(lead.subject) + '</span></td>'
        + '<td class="bil-gauche adm-petit">' + date + '</td>'
        + '<td class="adm-centre">' + verifiedBadge + '</td>'
        + '<td class="adm-centre"><input type="checkbox"' + (lead.is_closed ? ' checked' : '') + ' data-lead-id="' + lead.id + '" class="lead-closed-cb" aria-label="Clôturé"></td>'
        + '</tr>';
    });
    tbody.innerHTML = html;

    // Bind checkboxes
    tbody.querySelectorAll('.lead-closed-cb').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var id = this.dataset.leadId;
        var closed = this.checked;
        fetch(SUPABASE_URL + '/functions/v1/admin-leads', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + SUPABASE_KEY,
            'x-admin-token': adminToken,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ id: id, is_closed: closed })
        });
      });
    });
  }

  function escapeLeadHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ── Messages ──
  function loadMessages() {
    var listEl = document.getElementById('messages-list');
    if (listEl) listEl.innerHTML = '<p class="text-center text-muted-foreground py-8">Chargement...</p>';

    fetch(SUPABASE_URL + '/functions/v1/admin-messages', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'x-admin-token': adminToken
      }
    })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      if (data.success && Array.isArray(data.messages)) {
        allMessages = data.messages;
        messagesCharges = true;
        noteLecture('messages', Date.now());
        majPastilles();
        renderMessages();
      } else {
        listEl.innerHTML = '<p class="text-center text-destructive py-8">Erreur de chargement.</p>';
      }
    })
    .catch(function () {
      listEl.innerHTML = '<p class="text-center text-destructive py-8">Erreur réseau.</p>';
    });
  }

  function renderMessages() {
    var listEl = document.getElementById('messages-list');
    if (!listEl) return;

    var filtered = allMessages;
    if (currentMessageFilter !== 'all') {
      filtered = allMessages.filter(function (m) { return m.status === currentMessageFilter; });
    }

    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="text-center text-muted-foreground py-8">Aucun message' + (currentMessageFilter !== 'all' ? ' dans cette catégorie' : '') + '.</p>';
      return;
    }

    var html = '';
    filtered.forEach(function (msg) {
      var date = new Date(msg.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      // Classes de css/admin.css (adm-carte, adm-badge, btn) : la page ne charge
      // plus styles.css depuis le 2 novembre 2026.
      var statusClasses = { 'new': 'adm-badge--info', 'read': '', 'archived': '' };
      var statusLabels = { 'new': 'Nouveau', 'read': 'Lu', 'archived': 'Archivé' };
      var isNew = msg.status === 'new';

      html += '<div class="adm-carte' + (isNew ? '' : ' est-lue') + '" data-msg-id="' + msg.id + '">'
        + '<div class="adm-carte-tete">'
        + '<div class="adm-carte-qui">'
        + '<span class="adm-carte-nom">' + escapeLeadHtml(msg.first_name) + ' ' + escapeLeadHtml(msg.last_name) + '</span>'
        + '<span class="adm-badge ' + (statusClasses[msg.status] || '') + '">' + (statusLabels[msg.status] || msg.status) + '</span>'
        + '</div>'
        + '<span class="adm-carte-date">' + date + '</span>'
        + '</div>'
        + '<div class="adm-carte-meta">'
        + '<span>' + escapeLeadHtml(msg.email) + '</span>'
        + (msg.phone ? '<span>' + escapeLeadHtml(msg.phone) + '</span>' : '')
        + (msg.company ? '<span><em>' + escapeLeadHtml(msg.company) + '</em></span>' : '')
        + '</div>'
        + '<div class="adm-carte-bloc">' + escapeLeadHtml(msg.message) + '</div>'
        + '<div class="adm-carte-actions adm-carte-actions--droite">';

      if (msg.status === 'new') {
        html += '<button type="button" class="btn btn-sm msg-action" data-action="read" data-id="' + msg.id + '">Marquer lu</button>';
      }
      if (msg.status !== 'archived') {
        html += '<button type="button" class="btn btn-sm msg-action adm-btn--discret" data-action="archived" data-id="' + msg.id + '">Archiver</button>';
      }
      html += '<button type="button" class="btn btn-sm msg-action adm-btn--danger" data-action="delete" data-id="' + msg.id + '">Supprimer</button>';
      html += '</div><p class="adm-carte-msg" role="status" aria-live="polite"></p></div>';
    });

    listEl.innerHTML = html;

    // Bind action buttons
    listEl.querySelectorAll('.msg-action').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = this.dataset.id;
        var action = this.dataset.action;
        // Comme pour les avis : la suppression se confirme par un second clic
        // dans la carte, pas par confirm(), que le navigateur peut taire.
        if (action === 'delete' && !suppressionConfirmee(this)) return;
        // Aucune de ces deux requêtes ne regardait sa réponse : un jeton
        // expiré, un refus du serveur ou un blocage du navigateur passaient
        // pour un succès, la ligne disparaissait de l'écran et revenait au
        // rechargement suivant. On lit désormais l'issue avant de toucher à
        // la liste, et on le dit dans la carte quand ça échoue (une alerte
        // alert() peut, elle aussi, ne jamais s'afficher).
        var bouton = this;
        var ligne = bouton.closest('[data-msg-id]');
        var etat = ligne && ligne.querySelector('.adm-carte-msg');
        bouton.disabled = true;
        if (etat) { etat.textContent = ''; etat.classList.remove('est-erreur'); }

        function echec(raison) {
          bouton.disabled = false;
          desarmer(bouton);
          if (etat) {
            etat.textContent = 'Action impossible : ' + raison + '. Rechargez la page si le problème persiste.';
            etat.classList.add('est-erreur');
          }
        }

        function lisReponse(res) {
          return res.json()
            .catch(function () { return { success: res.ok }; })
            .then(function (data) {
              if (!res.ok || !data || data.success === false) {
                throw new Error((data && data.error) || ('réponse ' + res.status));
              }
              return data;
            });
        }

        if (action === 'delete') {
          bouton.textContent = 'Suppression...';
          fetch(SUPABASE_URL + '/functions/v1/admin-messages', {
            method: 'DELETE',
            headers: {
              'Authorization': 'Bearer ' + SUPABASE_KEY,
              'x-admin-token': adminToken,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
          })
          .then(lisReponse)
          .then(function () {
            allMessages = allMessages.filter(function (m) { return m.id !== id; });
            majPastilles();
            renderMessages();
          })
          .catch(function (err) { echec(err.message || 'erreur inconnue'); });
        } else {
          fetch(SUPABASE_URL + '/functions/v1/admin-messages', {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer ' + SUPABASE_KEY,
              'x-admin-token': adminToken,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id, status: action })
          })
          .then(lisReponse)
          .then(function () {
            var msg = allMessages.find(function (m) { return m.id === id; });
            if (msg) msg.status = action;
            majPastilles();
            renderMessages();
          })
          .catch(function (err) { echec(err.message || 'erreur inconnue'); });
        }
      });
    });
  }

  // ── Init ──
  function init() {
    var app = document.getElementById('admin-app');
    if (!app) return;

    SUPABASE_URL = app.dataset.url;
    SUPABASE_KEY = app.dataset.key;
    if (!SUPABASE_URL || !SUPABASE_KEY) return;

    // Password toggle
    var togglePw = document.getElementById('admin-toggle-pw');
    var pwInput = document.getElementById('admin-password');
    if (togglePw && pwInput) {
      togglePw.addEventListener('click', function () {
        var isPassword = pwInput.type === 'password';
        pwInput.type = isPassword ? 'text' : 'password';
        this.querySelector('.eye-open').classList.toggle('hidden');
        this.querySelector('.eye-closed').classList.toggle('hidden');
      });
    }

    // Login
    var loginBtn = document.getElementById('admin-login-btn');
    if (loginBtn) loginBtn.addEventListener('click', login);
    if (pwInput) pwInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });

    // Logout
    var logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    // Refresh reviews
    var refreshBtn = document.getElementById('admin-refresh');
    if (refreshBtn) refreshBtn.addEventListener('click', function () { loadReviews(); chargeClassement(); });

    // Les boutons des cartes d'avis : un seul ecouteur pour toute la liste,
    // pose une fois, que la liste soit redessinee ou non.
    var listeAvis = document.getElementById('admin-reviews-list');
    if (listeAvis) listeAvis.addEventListener('click', surClicAvis);
    var plusAvis = document.getElementById('admin-avis-plus');
    if (plusAvis) plusAvis.addEventListener('click', chargerPlusAvis);

    // Export de tout ce que l'admin sait, sur trente jours
    var exportBtn = document.getElementById('admin-export');
    if (exportBtn) exportBtn.addEventListener('click', exporterTout);

    // Review Filters
    document.querySelectorAll('.admin-filter').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.admin-filter').forEach(function (b) { b.classList.remove('active'); });
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        loadReviews();
      });
    });

    // Tab switching
    document.querySelectorAll('.admin-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(this.dataset.tab);
      });
    });

    // Abonnés : export CSV
    var abonnesExport = document.getElementById('abonnes-export');
    if (abonnesExport) abonnesExport.addEventListener('click', function () { exporterAbonnes(abonnesExport); });
    // Abonnés : retirer une adresse. Taper une autre adresse efface le résultat
    // d'avant, pour que le bouton de retrait ne vise jamais une adresse que
    // l'écran ne montre plus.
    var abonneCherche = document.getElementById('abonne-cherche');
    if (abonneCherche) abonneCherche.addEventListener('submit', chercherAdresse);
    var abonneEmail = document.getElementById('abonne-email');
    if (abonneEmail) abonneEmail.addEventListener('input', function () {
      if (adresseCherchee && abonneEmail.value.trim().toLowerCase() !== adresseCherchee) { adresseCherchee = ''; placeAbonnes('abonne-resultat', ''); }
    });

    // Leads refresh
    var leadsRefresh = document.getElementById('leads-refresh');
    if (leadsRefresh) leadsRefresh.addEventListener('click', function () {
      allLeads = [];
      loadLeads();
    });

    // Messages refresh
    var messagesRefresh = document.getElementById('messages-refresh');
    if (messagesRefresh) messagesRefresh.addEventListener('click', function () {
      allMessages = [];
      loadMessages();
    });

    // Messages filter buttons
    document.querySelectorAll('.messages-filter').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.messages-filter').forEach(function (b) { b.classList.remove('active'); });
        this.classList.add('active');
        currentMessageFilter = this.dataset.filter;
        renderMessages();
      });
    });

    // Actualiser : l'onglet ouvert se relit, lui seul (rechargeOnglet). Les
    // autres gardent ce qu'ils ont lu.
    var rafraichir = document.getElementById('adm-rafraichir');
    if (rafraichir) rafraichir.addEventListener('click', function () {
      rafraichir.classList.add('tourne');
      setTimeout(function () { rafraichir.classList.remove('tourne'); }, 900);
      rechargeOnglet(currentTab);
    });

    // Stats range switch (30 / 90 / 365 days)
    document.querySelectorAll('.stats-range-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.stats-range-btn').forEach(function (x) { x.classList.remove('active'); });
        this.classList.add('active');
        statsRange = parseInt(this.dataset.range, 10) || 30;
        loadTotalDaily(statsRange);
      });
    });
    // Filtre du comparatif tops / flops : aujourd'hui vs hier, 7 jours vs
    // les 7 precedents, 30 jours vs les 30 precedents. Les deux groupes de
    // boutons partagent la meme classe : chacun ne desactive que ses freres,
    // sinon changer de mesure eteindrait le filtre des tops et flops.
    document.querySelectorAll('.stats-comp-btn[data-comp]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.stats-comp-btn[data-comp]').forEach(function (x) { x.classList.remove('active'); });
        this.classList.add('active');
        statsComp = parseInt(this.dataset.comp, 10) || 7;
        renderMovers();
      });
    });
    // Periode de la liste par page. Les series quotidiennes ne sont chargees
    // que sur 62 jours au depart : choisir 90 jours ou plus les recharge plus
    // loin, une seule fois, puis la valeur reste en memoire.
    document.querySelectorAll('.stats-comp-btn[data-periode]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.stats-comp-btn[data-periode]').forEach(function (x) { x.classList.remove('active'); });
        this.classList.add('active');
        statsPeriode = parseInt(this.dataset.periode, 10) || 0;
        var besoin = statsPeriode === 0 ? 62 : statsPeriode + 2;
        if (besoin > joursCharges) {
          var listEl = document.getElementById('admin-stats-list');
          if (listEl) listEl.innerHTML = '<p class="text-center text-muted-foreground py-6">Chargement de la période...</p>';
          chargeParJour(besoin);
          chargeLancements();
        } else {
          renderStatsList();
        }
      });
    });
    // ── Commandes de l'onglet Trafic ──────────────────────────────────
    document.querySelectorAll('.stats-comp-btn[data-trafic-periode]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.stats-comp-btn[data-trafic-periode]').forEach(function (x) { x.classList.remove('active'); });
        this.classList.add('active');
        traficPeriode = parseInt(this.dataset.traficPeriode, 10) || 7;
        loadTrafic();
      });
    });
    // Les vignettes de legende allument et eteignent leur courbe, comme dans
    // la Search Console. On refuse d'eteindre la derniere allumee : un
    // graphique vide n'apprend rien et donne l'impression d'un bug.
    var legTr = document.getElementById('trafic-legende');
    if (legTr) legTr.addEventListener('click', function (e) {
      var b = e.target.closest('[data-trafic-courbe]');
      if (!b) return;
      var cle = b.dataset.traficCourbe;
      var allumees = Object.keys(traficCouchesVues).filter(function (k) { return traficCouchesVues[k]; });
      if (traficCouchesVues[cle] && allumees.length === 1) return;
      traficCouchesVues[cle] = !traficCouchesVues[cle];
      renderTraficCourbe();
    });
    // La légende et la période de l'onglet Bilan.
    var legBi = document.getElementById('admin-bilan-legende');
    if (legBi) legBi.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bilan-courbe]');
      if (!b) return;
      var cle = b.dataset.bilanCourbe;
      var allumees = Object.keys(bilanCouchesVues).filter(function (k) { return bilanCouchesVues[k]; });
      if (bilanCouchesVues[cle] && allumees.length === 1) return;
      bilanCouchesVues[cle] = !bilanCouchesVues[cle];
      dessineBilan();
    });
    var btnStripe = document.getElementById('apercu-stripe');
    if (btnStripe) btnStripe.addEventListener('click', apercuStripe);
    var depForm = document.getElementById('depannage-form');
    if (depForm) depForm.addEventListener('submit', voirDepannage);
    var depZone = document.getElementById('depannage-resultat');
    if (depZone) depZone.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dep]');
      if (b && !b.disabled) agirDepannage(b);
    });
    // Les réponses des célibataires ne se lisent qu'à l'ouverture de leur
    // panneau replié.
    var celibD = document.getElementById('admin-bilan-celib-details');
    if (celibD) celibD.addEventListener('toggle', function () { if (celibD.open) loadBilanCelib(); });
    var perBi = document.getElementById('admin-bilan-periode');
    if (perBi) perBi.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bilan-jours]');
      if (!b) return;
      bilanJours = Number(b.dataset.bilanJours) || 30;
      loadBilan();
    });
    var uniRe = document.getElementById('admin-revenus-unite');
    if (uniRe) uniRe.addEventListener('click', function (e) {
      var b = e.target.closest('[data-revenus-unite]');
      if (!b) return;
      revenusUnite = b.dataset.revenusUnite === 'ventes' ? 'ventes' : 'euros';
      rendRevenus();
    });
    var legRe = document.getElementById('admin-revenus-legende');
    if (legRe) legRe.addEventListener('click', function (e) {
      if (e.target.closest('[data-revenus-aller]')) { switchTab('adsense'); return; }
      var b = e.target.closest('[data-revenus-courbe]');
      if (!b) return;
      var cle = b.dataset.revenusCourbe;
      var allumees = Object.keys(revenusCouchesVues).filter(function (k) { return revenusCouchesVues[k]; });
      if (revenusCouchesVues[cle] && allumees.length === 1) return;
      revenusCouchesVues[cle] = !revenusCouchesVues[cle];
      dessineRevenus();
    });
    var conAds = document.getElementById('admin-adsense-connexion');
    if (conAds) conAds.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.hasAttribute('data-adsense-connecter')) connecterAdsense(b);
      else if (b.hasAttribute('data-adsense-deconnecter')) deconnecterAdsense(b);
      else if (b.hasAttribute('data-adsense-reessayer')) { oublieAdsense(); chargeRapportAdsense(); }
    });
    var legAds = document.getElementById('admin-adsense-rpm-legende');
    if (legAds) legAds.addEventListener('click', function (e) {
      var b = e.target.closest('[data-adsense-courbe]');
      if (!b) return;
      var cle = b.dataset.adsenseCourbe;
      var allumees = Object.keys(adsenseRpmVues).filter(function (k) { return adsenseRpmVues[k]; });
      if (adsenseRpmVues[cle] && allumees.length === 1) return;
      adsenseRpmVues[cle] = !adsenseRpmVues[cle];
      dessineAdsense();
    });
    var perLi = document.getElementById('admin-livre-periode');
    if (perLi) perLi.addEventListener('click', function (e) {
      var b = e.target.closest('[data-livre-jours]');
      if (!b) return;
      livreJours = Number(b.dataset.livreJours) || 30;
      loadLivre();
    });
    var legLi = document.getElementById('admin-livre-legende');
    if (legLi) legLi.addEventListener('click', function (e) {
      var b = e.target.closest('[data-livre-courbe]');
      if (!b) return;
      var cle = b.dataset.livreCourbe;
      var allumees = Object.keys(livreCouchesVues).filter(function (k) { return livreCouchesVues[k]; });
      if (livreCouchesVues[cle] && allumees.length === 1) return;
      livreCouchesVues[cle] = !livreCouchesVues[cle];
      dessineLivre();
    });
    var perCe = document.getElementById('admin-celib-periode');
    if (perCe) perCe.addEventListener('click', function (e) {
      var b = e.target.closest('[data-celib-jours]');
      if (!b) return;
      celibJours = Number(b.dataset.celibJours) || 30;
      loadCelib();
    });
    var legCe = document.getElementById('admin-celib-legende');
    if (legCe) legCe.addEventListener('click', function (e) {
      var b = e.target.closest('[data-celib-courbe]');
      if (!b) return;
      var cle = b.dataset.celibCourbe;
      var allumees = Object.keys(celibCouchesVues).filter(function (k) { return celibCouchesVues[k]; });
      if (celibCouchesVues[cle] && allumees.length === 1) return;
      celibCouchesVues[cle] = !celibCouchesVues[cle];
      dessineCelib();
    });
    var perAs = document.getElementById('admin-astro-periode');
    if (perAs) perAs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-astro-jours]');
      if (!b) return;
      astroJours = Number(b.dataset.astroJours) || 30;
      loadAstro();
    });
    var legAs = document.getElementById('admin-astro-legende');
    if (legAs) legAs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-astro-courbe]');
      if (!b) return;
      var cle = b.dataset.astroCourbe;
      var allumees = Object.keys(astroCouchesVues).filter(function (k) { return astroCouchesVues[k]; });
      if (astroCouchesVues[cle] && allumees.length === 1) return;
      astroCouchesVues[cle] = !astroCouchesVues[cle];
      dessineAstro();
    });
    // ── Légende de la courbe « source préférée » (onglet Trafic) ────────
    // Meme mecanique que la legende du trafic : on allume et on eteint une
    // courbe, sans jamais pouvoir eteindre la derniere.
    var legSo = document.getElementById('blog-sourcepref-legende');
    if (legSo) legSo.addEventListener('click', function (e) {
      var b = e.target.closest('[data-source-courbe]');
      if (!b) return;
      var cle = b.dataset.sourceCourbe;
      var allumees = Object.keys(sourceCouchesVues).filter(function (k) { return sourceCouchesVues[k]; });
      if (sourceCouchesVues[cle] && allumees.length === 1) return;
      sourceCouchesVues[cle] = !sourceCouchesVues[cle];
      renderSourceCourbe();
    });

    // Le canevas depend de sa largeur et de ses couleurs : on redessine au
    // redimensionnement, et au passage du clair au sombre (les series sont
    // relues dans la feuille de style).
    function redessineCourbes() {
      if (currentTab === 'trafic') {
        if (_sourceCouches) renderSourceCourbe();
        if (_traficCouches) renderTraficCourbe();
        monde.couleurs = null;
        dessineGlobe(maintenantMs());
        return;
      }
      if (currentTab === 'revenus') { dessineRevenus(); return; }
      if (currentTab === 'adsense') { dessineAdsense(); return; }
      if (currentTab === 'bilan') { dessineBilan(); return; }
      if (currentTab === 'livre') { dessineLivre(); return; }
      if (currentTab === 'astro') { dessineAstro(); return; }
      if (currentTab === 'celib') { dessineCelib(); return; }
      if (currentTab !== 'stats') return;
      if (_lastTotalSeries) renderTotalDaily(_lastTotalSeries);
      if (_lastQuizSeries) drawLineChart(document.getElementById('admin-stats-chart'), _lastQuizSeries, _lastQuizOpts);
    }
    var rT;
    window.addEventListener('resize', function () {
      clearTimeout(rT);
      rT = setTimeout(redessineCourbes, 180);
    });
    if (window.MutationObserver) {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].attributeName === 'class') { setTimeout(redessineCourbes, 30); return; }
        }
      }).observe(document.documentElement, { attributes: true });
    }

    // Check existing auth
    checkAuth();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
