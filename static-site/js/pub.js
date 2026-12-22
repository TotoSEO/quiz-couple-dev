/* ═══════════════════════════════════════════════════════════════════
   LES EMPLACEMENTS DE LA REGIE, CHARGES APRES LE RESTE ET A L'APPROCHE

   Le tag de la regie est deux balises script posees dans le div de
   l'emplacement. Telles quelles, elles arretaient l'analyse de la page le
   temps d'un aller-retour vers un domaine tiers : avec cinq emplacements,
   dix arrets, dont six avant le moteur de quiz.

   Les scripts sont donc poses d'ici, une fois le document analyse. La page
   s'affiche et le moteur se lance sans rien devoir a la regie.

   Et un emplacement dans le flux n'est demande que lorsqu'il approche de
   l'ecran, environ une hauteur d'ecran avant. Chaque emplacement coute trois
   fichiers a la regie, dont un de 270 Ko a analyser ; sur une page de test,
   trois des quatre sont a plus de 2 500 px du haut, et la plupart des visites
   ne descendent jamais jusque la. Les demander au chargement ne servait qu'a
   ralentir la page, PageSpeed les comptait dans le JavaScript inutilise.

   « async = false » sur une balise creee en JavaScript garde l'ordre
   d'execution entre les deux fichiers, ce dont la regie a besoin : c'est le
   meme mecanisme que pour l'interstitiel, deja verifie en production.

   ── Les emplacements qui restent vides ────────────────────────────────
   La hauteur d'un emplacement est reservee d'avance (styles.css), pour que
   l'annonce ne pousse pas le contenu quand elle arrive. Mais la regie n'a pas
   toujours quelque chose a servir, et un cadre vide de 250 px au milieu d'une
   page est pire qu'une annonce. Une fois demande, chaque emplacement est donc
   surveille : si rien n'y est apparu au bout de DELAI_VIDE, il se replie.
   Jamais sous les yeux de la personne : un bloc qui disparait dans l'ecran
   fait sauter le texte, et ce saut compte dans le decalage cumule que Google
   mesure. Le repli attend que l'emplacement soit sorti de l'ecran (au-dessus,
   l'ancrage de defilement du navigateur compense ; en dessous, rien de
   visible ne bouge). Si la regie sert finalement quelque chose apres coup,
   l'emplacement se rouvre selon la meme regle.

   ── Le moment du depart ──────────────────────────────────────────────
   Rien ne part avant l'evenement load : tant que la page charge, la feuille
   de style, les scripts et l'image de tete se partagent une connexion mobile
   qui n'a pas de place pour 600 Ko de regie, et PageSpeed mesurait cette
   concurrence dans le LCP. Une fois la page affichee, les emplacements
   proches de l'ecran sont demandes tout de suite ; l'annonce arrive une
   seconde plus tard qu'avant, sur une page deja lisible.

   ── Rien au-dessus de la ligne de flottaison ─────────────────────────
   Aucune publicite ne doit etre visible dans le premier ecran, avant que la
   personne ait bouge. Les emplacements qui tombent dans le premier ecran au
   chargement, et le footer qui se colle en bas de la fenetre, attendent donc
   le premier defilement ; les autres sont demandes a l'approche comme avant.
   L'interstitiel ne part jamais a l'arrivee depuis l'exterieur : un
   interstitiel a l'ouverture, pour quelqu'un qui vient de la recherche,
   c'est exactement ce que Google sanctionne. Il part a l'ecran de resultat
   (resultat-url.js), sur le geste de la personne, ou a l'arrivee depuis une
   autre page du site (ci-dessous).

   ── L'interstitiel de navigation ──────────────────────────────────────
   Un interstitiel est fait pour s'afficher entre deux pages : c'est ainsi que
   Google definit et sert le sien, sur le clic d'un lien interne, jamais sur
   une arrivee depuis les resultats de recherche. On fait pareil. Quand la
   page precedente est une page du site (referrer de meme origine), le div de
   l'interstitiel est demande au chargement complet, comme les autres
   emplacements. Trois exclusions : une adresse qui porte deja le resultat
   (c'est resultat-url.js qui gere), une arrivee par un lien de partie a
   distance (la personne vient rejoindre quelqu'un), et une page sans div.

   Et un plafond de frequence, le notre, en plus de celui de la regie : au
   plus un interstitiel de navigation toutes les INTERVALLE_INTERSTITIEL, la
   date du dernier interstitiel affiche (navigation ou resultat) etant gardee
   dans localStorage sous CLE_INTERSTITIEL. La cle est ecrite deux fois, ici
   et dans resultat-url.js, parce que les deux fichiers ne se chargent pas
   toujours ensemble : une modification dans l'un en appelle une dans
   l'autre. Sans stockage (navigation privee stricte), pas de plafond
   possible, donc pas d'interstitiel de navigation.

   Sur une page ou l'interstitiel a ete pose a l'arrivee, l'ecran de resultat
   n'en redemande pas : le drapeau data-pub-posee est partage, et la regie
   n'en sert de toute facon qu'un par page.

   ── Pas de rafraichissement hors ecran ───────────────────────────────
   La table des delais de rafraichissement « invisible » de la regie est
   posee vide avant son premier script : chaque unite retombe sur « jamais »,
   le rafraichissement visible reste le sien (voir
   coupeRafraichissementInvisible).

   ── Le footer ────────────────────────────────────────────────────────
   Le footer (format 6) est le seul format hors flux : son div n'est qu'un
   point d'ancrage, le script de la regie ajoute lui-meme en fin de body un
   conteneur en position fixe, colle en bas de la fenetre (728x90 sur
   ordinateur, 320x50 ou 320x100 sur telephone), ou, quand l'enchere gagnante
   est un 300x250, un « slide-in » colle au bord droit a mi-hauteur. Une fois
   pose, on le surveille, pour deux raisons.

   Le standard Better Ads, que Chrome applique en filtrant les annonces des
   sites qui le violent, tolere un collant jusqu'a 30 % de la hauteur de
   l'ecran. Un bandeau de 90 px passe partout ; un 300x250 depasse la limite
   sur presque tous les telephones. Tout element fixe pose par la regie pour
   ce format qui depasse la limite recoit data-pub-trop-haut, que styles.css
   masque. La mesure est refaite quand la fenetre change de taille.

   Et un bandeau colle en bas de la fenetre recouvre ce qui s'y trouve : le
   dernier choix de reponse, le bouton d'un encart, les liens du pied de page.
   Tant qu'il est la, sa hauteur est posee dans --pub-footer sur l'element
   racine, que styles.css ajoute en bas du body : tout peut de nouveau etre
   amene au-dessus du bandeau en defilant. Quand la personne le ferme (la
   regie retire l'element), la variable est retiree.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // Ce fichier s'est execute : la Liste FR des bloqueurs l'arrete, et
  // soutien.js reconnait un bloqueur a l'absence de ce temoin.
  window.__qcPub = 'ok';

  // ── Le garde-fou contre les annonces qui emmenent la page ailleurs ─────
  // Le 4 novembre 2026, une annonce servie par la regie executait du code
  // dans la page meme (tva.js, charge depuis un sous-domaine azurefd.net) :
  // neuf secondes apres le chargement, sans aucun geste de la personne, elle
  // ajoutait une entree a l'historique (le bouton retour ramene alors sur la
  // meme page) et envoyait la page vers une fausse alerte antivirus
  // (webleap.lifestyle, puis recoverwave.live). Mesure dans Chromium, sur
  // telephone, sur la page du test de couple en anglais : trois visites sur
  // quatre, puis deux sur cinq. La personne quitte le site, et avec elle
  // tous les emplacements qui restaient a demander et a rafraichir.
  //
  // L'API Navigation laisse annuler une navigation lancee par un script.
  // Toute navigation de la page vers un autre site qui ne vient pas d'un
  // clic sur un lien est donc annulee, sauf juste apres un appui dans une
  // annonce (la page perd alors le focus au profit de l'iframe de
  // l'annonce), pour ne pas perdre les clics sur les publicites. Les
  // navigateurs sans cette API (Safari avant la version 26, les anciens
  // Firefox) ne sont pas proteges, et rien ne change pour eux. Le site
  // lui-meme n'envoie jamais une page a publicite vers un autre site par
  // script : la seule redirection de ce genre, vers Stripe, est sur la page
  // de l'evaluation, qui n'a pas de publicite et ne charge pas ce fichier.
  // Chaque redirection annulee part a Google Analytics, evenement
  // redirection_bloquee avec le seul nom de domaine vise.
  var DELAI_CLIC_ANNONCE = 3000;
  function gardeRedirections() {
    var nav = window.navigation;
    if (!nav || typeof nav.addEventListener !== 'function') return;
    var clicAnnonce = 0;
    window.addEventListener('blur', function () {
      setTimeout(function () {
        var actif = document.activeElement;
        if (actif && actif.tagName === 'IFRAME') clicAnnonce = Date.now();
      }, 0);
    });
    nav.addEventListener('navigate', function (e) {
      if (e.userInitiated || !e.cancelable) return;
      if (e.navigationType !== 'push' && e.navigationType !== 'replace') return;
      var dest;
      try { dest = new URL(e.destination.url); } catch (x) { return; }
      if (dest.origin === location.origin) return;
      if (Date.now() - clicAnnonce < DELAI_CLIC_ANNONCE) return;
      e.preventDefault();
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'redirection_bloquee', { destination: dest.hostname });
        }
      } catch (x) {}
    });
  }
  try { gardeRedirections(); } catch (e) {}

  // ── Google AdSense, en test à côté de la régie ──────────────────────────
  // Le site est accepté dans AdSense le 5 décembre 2026. Pour savoir qui paie
  // le mieux, les deux tournent en même temps, les mêmes jours et sur les
  // mêmes pages : une part des appareils (ADSENSE.part dans config.js, posée
  // sur la balise de ce fichier par data-adsense) reçoit AdSense, les autres
  // gardent The Moneytizer. Le groupe est tiré une fois et gardé sept jours
  // dans localStorage (qc-regie) : une visite ne mélange jamais les deux, et
  // la même personne garde le même groupe d'une visite à l'autre. Il est
  // retiré si la part change. Sans stockage, il est tiré à chaque page.
  //
  // Le tirage se fait dans la page même, pendant l'analyse du document
  // (base.ejs, juste avant la balise de ce fichier), et ce fichier ne fait que
  // lire data-regie sur <html> : audience.js, qui s'exécute avant pub.js,
  // enregistre ainsi la toute première page vue d'un appareil avec son groupe
  // (colonne regie de page_views), visites d'une seule page comprises.
  //
  // Dans le groupe AdSense, aucun script de la régie ne part : pas
  // d'emplacement, pas de footer, pas d'interstitiel (resultat-url.js lit
  // data-regie sur <html>). Les emplacements dans le flux reçoivent un bloc
  // d'annonces AdSense (ADSENSE.blocs, par format) ; le bandeau collé en bas et
  // la pleine page entre deux pages viennent des annonces automatiques,
  // réglées dans AdSense. Le script d'AdSense part au chargement complet de
  // la page, sur un moment libre du navigateur : le bandeau collé en bas
  // arrive avec lui, et la vignette peut s'afficher au premier lien suivi,
  // même sans défilement. Les blocs dans la page attendent, eux, le premier
  // défilement ou le premier geste dans le moteur. Jusqu'au 15 décembre 2026,
  // le script attendait lui aussi ce premier mouvement, et Google ne se
  // chargeait que sur sept pages sur dix du groupe AdSense (9 014 à
  // 10 302 pages comptées par AdSense, du 8 au 13 décembre, pour 12 861 à
  // 14 218 pages chargées) : les autres n'avaient ni bandeau ni vignette.
  //
  // ?qc-regie=adsense ou ?qc-regie=regie dans l'adresse force le groupe de
  // l'appareil pour sept jours, pour regarder une page avec l'une ou l'autre.
  // On ne clique jamais sur ses propres annonces : Google le compte comme un
  // clic frauduleux.
  //
  // Une page de ROUTES_SANS_ADSENSE (x à 1) garde la régie dans tous les cas.
  var ADSENSE_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=';

  function lireAdsense() {
    try {
      var balise = document.currentScript;
      var brut = balise && balise.getAttribute('data-adsense');
      if (!brut) return null;
      var c = JSON.parse(brut);
      if (!c || typeof c.c !== 'string' || !/^ca-pub-\d{10,20}$/.test(c.c)) return null;
      return c;
    } catch (e) { return null; }
  }
  var ADS = lireAdsense();

  // Le groupe tiré par la page (base.ejs). Sans configuration valable, ou sur
  // une page exclue, la régie, quoi que dise l'attribut.
  function choisirRegie() {
    if (!ADS || ADS.x) return 'regie';
    return document.documentElement.getAttribute('data-regie') === 'adsense' ? 'adsense' : 'regie';
  }
  var REGIE = choisirRegie();
  try { document.documentElement.setAttribute('data-regie', REGIE); } catch (e) {}

  function blocAdsense(format) {
    var b = ADS && ADS.b && ADS.b[format];
    return typeof b === 'string' && /^\d{6,14}$/.test(b) ? b : '';
  }

  var adsenseCharge = false;
  function chargeAdsense() {
    if (adsenseCharge) return;
    adsenseCharge = true;
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = ADSENSE_SRC + encodeURIComponent(ADS.c);
    // Arretee par un bloqueur ou un filtre : soutien.js le lit.
    s.onerror = function () { window.__qcPub = 'bloque'; };
    document.head.appendChild(s);
  }

  // Un bloc d'annonces AdSense dans cible, a la taille donnee par style. La
  // taille est fixee par le style (pas de data-ad-format) : AdSense choisit
  // alors une annonce qui tient dans la place reservee, et rien ne pousse le
  // contenu (aide AdSense, « tailles exactes pour les blocs responsives »).
  function blocDans(cible, slot, style) {
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.cssText = style;
    ins.setAttribute('data-ad-client', ADS.c);
    ins.setAttribute('data-ad-slot', slot);
    cible.appendChild(ins);
    chargeAdsense();
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    return ins;
  }

  // AdSense dit lui-meme si le bloc est rempli : data-ad-status vaut
  // « filled » ou « unfilled ». Rien au bout de DELAI_VIDE vaut vide.
  function surveilleAdsense(hote, ins) {
    var debut = Date.now();
    var fini = false;
    function etat() { return ins.getAttribute('data-ad-status') || ''; }
    function verifie() {
      if (fini) return;
      var st = etat();
      if (st === 'filled') {
        hote.setAttribute('data-pub-remplie', '1');
        if (hote.classList.contains('pub--vide')) {
          quandHorsEcran(hote, function () { hote.classList.remove('pub--vide'); });
        }
        return;
      }
      if (st === 'unfilled' || Date.now() - debut >= DELAI_VIDE) {
        quandHorsEcran(hote, function () {
          if (etat() !== 'filled') hote.classList.add('pub--vide');
        });
        if (st === 'unfilled') fini = true;
        return;
      }
      setTimeout(verifie, PAS_SURVEILLANCE);
    }
    if ('MutationObserver' in window) {
      new MutationObserver(verifie).observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    }
    setTimeout(verifie, PAS_SURVEILLANCE);
  }

  // Le bandeau colle en bas (« ancre » des annonces automatiques) recouvre le
  // bas de la fenetre comme le footer de la regie : tant qu'il est affiche,
  // sa hauteur va dans --pub-footer, que styles.css ajoute en bas du body.
  // Les annonces automatiques ajoutent leurs formats hors flux (l'ancre, la
  // vignette) dans des balises ins.adsbygoogle-noablate ; l'ancre porte en
  // plus data-anchor-status. La vignette couvre tout l'ecran et n'est jamais
  // retenue ici : seul compte ce qui est colle en bas, dans la moitie basse.
  // Pas d'observation de tout le document : chaque balise trouvee est suivie
  // a part, pour ne pas reagir a chaque style change par le moteur.
  function surveilleAncre() {
    if (!('MutationObserver' in window)) return;
    var racine = document.documentElement;
    var prevu = false;
    var suivies = [];
    function candidates() {
      return document.querySelectorAll('ins.adsbygoogle-noablate, ins.adsbygoogle[data-anchor-status]');
    }
    function suit(liste) {
      for (var i = 0; i < liste.length; i++) {
        var e = liste[i];
        if (suivies.indexOf(e) >= 0) continue;
        suivies.push(e);
        new MutationObserver(planifie).observe(e, { attributes: true, attributeFilter: ['data-anchor-status', 'style', 'class'] });
        if ('ResizeObserver' in window) new ResizeObserver(planifie).observe(e);
      }
    }
    function mesure() {
      prevu = false;
      var liste = candidates();
      suit(liste);
      var h = window.innerHeight;
      var couvert = 0;
      // Toutes les lectures d'abord, l'ecriture a la fin.
      for (var i = 0; i < liste.length; i++) {
        var e = liste[i];
        if (e.getAttribute('data-anchor-status') === 'dismissed') continue;
        var r = e.getBoundingClientRect();
        if (!(r.height > 0)) continue;
        if (r.height > 0.3 * h) continue;
        if (r.bottom >= h - 2 && r.top > h / 2) couvert = Math.max(couvert, h - r.top);
      }
      var voulu = couvert > 0 ? Math.ceil(couvert) + 'px' : '';
      if (racine.style.getPropertyValue('--pub-footer') !== voulu) {
        if (voulu) racine.style.setProperty('--pub-footer', voulu);
        else racine.style.removeProperty('--pub-footer');
      }
    }
    function planifie() {
      if (prevu) return;
      prevu = true;
      window.requestAnimationFrame(mesure);
    }
    new MutationObserver(planifie).observe(document.body, { childList: true });
    window.addEventListener('resize', planifie, { passive: true });
    window.addEventListener('scroll', planifie, { passive: true });
  }

  // Les formats qui se placent tout seuls, hors du flux (le footer, colle en
  // bas de la fenetre) : la position de leur div dans le document ne dit rien
  // de leur visibilite, on les demande au premier defilement, sans attendre
  // qu'ils approchent de l'ecran.
  var HORS_FLUX = { '6': true };
  var FORMAT_FOOTER = '6';
  // La part de la hauteur de l'ecran qu'un element fixe de la regie peut
  // occuper (standard Better Ads).
  var PART_MAX_FIXE = 0.30;

  // L'interstitiel de navigation : la cle du dernier affichage dans
  // localStorage (ecrite aussi par resultat-url.js) et l'intervalle minimal
  // entre deux interstitiels de navigation.
  var CLE_INTERSTITIEL = 'qc-interstitiel';
  var INTERVALLE_INTERSTITIEL = 10 * 60 * 1000;

  // La distance a laquelle un emplacement est demande avant d'entrer dans
  // l'ecran : une hauteur d'ecran, le temps pour la regie de repondre.
  var MARGE = '800px 0px';

  // Le temps laisse a la regie pour remplir un emplacement demande, avant de
  // le considerer vide. Leurs encheres prennent une a trois secondes ; huit
  // laissent de la marge aux connexions lentes.
  var DELAI_VIDE = 8000;
  var PAS_SURVEILLANCE = 500;

  function injecte(cible, format, site) {
    var sources = [
      '//ads.themoneytizer.com/s/gen.js?type=' + format,
      '//ads.themoneytizer.com/s/requestform.js?siteId=' + site + '&formatId=' + format
    ];
    for (var i = 0; i < sources.length; i++) {
      var balise = document.createElement('script');
      balise.src = sources[i];
      balise.async = false;
      cible.appendChild(balise);
    }
  }

  function pose(hote) {
    if (hote.getAttribute('data-pub-posee')) return;
    if (REGIE === 'adsense') { poseAdsense(hote); return; }
    var format = hote.getAttribute('data-pub-differee');
    var site = hote.getAttribute('data-pub-site');
    if (!format || !site) return;
    hote.setAttribute('data-pub-posee', '1');
    var cible = hote.firstElementChild || hote;
    injecte(cible, format, site);
    if (!HORS_FLUX[format]) surveilleRemplissage(hote, cible);
    else if (format === FORMAT_FOOTER) surveilleFooter(hote);
  }

  // Le meme emplacement, dans le groupe AdSense : le bloc prend toute la
  // largeur et la hauteur reservee par styles.css (250 px pour le billboard
  // et le pave).
  function poseAdsense(hote) {
    var format = hote.getAttribute('data-pub-differee');
    var slot = blocAdsense(format);
    hote.setAttribute('data-pub-posee', '1');
    if (!slot) { quandHorsEcran(hote, function () { hote.classList.add('pub--vide'); }); return; }
    var cible = hote.firstElementChild || hote;
    // Un cadre de hauteur fixe qui coupe ce qui dépasse : l'optimisation de
    // la taille des annonces pour mobile d'AdSense (« changeront de taille en
    // fonction du contexte », aide 9139818) ne touche pas un bloc dont le
    // parent a une hauteur fixe et overflow: hidden. Rien ne peut donc
    // grandir sous le texte ou sous le jeu, même si le réglage est activé.
    // Les emplacements propres à AdSense (pub--annonce) ont 280 px, la place
    // d'un 336 x 280 ; ceux de la régie gardent leurs 250 px.
    var h = hote.classList.contains('pub--annonce') ? HAUT_ANNONCE : 250;
    cible.style.height = h + 'px';
    cible.style.overflow = 'hidden';
    var ins = blocDans(cible, slot, 'display:block;width:100%;height:' + h + 'px');
    surveilleAdsense(hote, ins);
  }

  // ── Les emplacements propres à AdSense ──────────────────────────────
  // Posés par ce fichier, dans le groupe AdSense seulement, et seulement
  // quand leur bloc a un numéro (ADSENSE.blocs, config.js) : sans numéro,
  // rien n'est ajouté à la page. Chacun porte le mot « Publicités » au-dessus
  // de lui (data-etiquette, ETIQUETTES), comme le bandeau du test, et 280 px réservés
  // d'avance. Le plan et ses raisons : docs/pub/ADSENSE.md.
  var HAUT_ANNONCE = 280;

  function langue() {
    return (document.documentElement.getAttribute('lang') || 'fr').slice(0, 2);
  }

  function annonce(format) {
    var hote = document.createElement('div');
    hote.className = 'pub pub--annonce';
    hote.setAttribute('data-pub-differee', format);
    hote.setAttribute('data-etiquette', ETIQUETTES[langue()] || ETIQUETTES.fr);
    hote.appendChild(document.createElement('div'));
    return hote;
  }

  // Dans le texte : jusqu'à deux annonces, posées devant le titre d'une
  // partie (h2), loin l'une de l'autre et loin des emplacements déjà là.
  // Elles sont posées au chargement, toujours au moins un écran et demi
  // sous ce qui est à l'écran : rien de ce qu'on lit ne bouge (le décalage
  // de mise en page ne compte que ce qui est visible), et la demande à
  // AdSense attend, comme les autres, qu'elles approchent de l'écran.
  // Entre deux annonces, au moins un écran et demi de texte : la densité
  // reste loin des 30 % du standard Better Ads sur téléphone. Jamais à
  // moins de 120 px d'un bouton, ni devant un titre pris dans un encart (la
  // bannière de l'évaluation, la carte du thème astral, une FAQ dépliable).
  var PLACES_TEXTE = { test: ['texte2', 'texte3'], hub: ['hub', 'hub'], article: ['article1', 'article2'] };
  var HORS_TEXTE = 'aside, nav, details, summary, .qr-bilan, .qr-duo, .at-carte, .blog-chiffres, .blog-tip-box, .related-tests-section, .pub, form';

  function conteneurDuTexte(genre) {
    if (genre === 'article') return document.querySelector('article.blog-article');
    return document.querySelector('[data-pub-texte]') || document.querySelector('article.seo-content');
  }

  function posesDansLeTexte() {
    var genre = ADS && ADS.t;
    var places = (PLACES_TEXTE[genre] || []).filter(function (f) { return blocAdsense(f); });
    if (!places.length) return [];
    var texte = conteneurDuTexte(genre);
    if (!texte) return [];
    // Toutes les lectures d'abord, les écritures à la fin.
    var ecran = window.innerHeight || 800;
    var ecart = Math.max(1000, Math.round(1.5 * ecran));
    var y0 = window.scrollY || window.pageYOffset || 0;
    var rTexte = texte.getBoundingClientRect();
    var debutTexte = rTexte.top + y0;
    var finTexte = rTexte.bottom + y0;
    var occupes = [];
    var deja = document.querySelectorAll('.pub');
    for (var i = 0; i < deja.length; i++) {
      if (deja[i].classList.contains('pub--15') || deja[i].classList.contains('pub--6')) continue;
      occupes.push(deja[i].getBoundingClientRect().top + y0);
    }
    var boutons = [];
    var bs = texte.querySelectorAll('button, .btn, [role="button"], input, select, textarea');
    for (var b = 0; b < bs.length; b++) {
      var rb = bs[b].getBoundingClientRect();
      if (rb.height > 0) boutons.push({ haut: rb.top + y0, bas: rb.bottom + y0 });
    }
    var candidats = [];
    var titres = texte.querySelectorAll('h2');
    for (var t = 0; t < titres.length; t++) {
      var h2 = titres[t];
      if (h2.closest(HORS_TEXTE)) continue;
      // Devant la partie entière quand le titre l'ouvre, sinon devant le titre.
      var sec = h2.closest('section');
      var cible = sec && sec !== texte && texte.contains(sec) && sec.querySelector('h2') === h2 ? sec : h2;
      var r = cible.getBoundingClientRect();
      if (!(r.height > 0)) continue;
      candidats.push({ cible: cible, y: r.top + y0 });
    }
    var plusHaut = Math.max(debutTexte + ecran, y0 + 1.5 * ecran);
    var choisis = [];
    for (var c = 0; c < candidats.length && choisis.length < places.length; c++) {
      var cand = candidats[c];
      if (cand.y < plusHaut) continue;
      if (finTexte - cand.y < 0.6 * ecran) continue;
      var libre = true;
      for (var o = 0; o < occupes.length; o++) if (Math.abs(cand.y - occupes[o]) < ecart) { libre = false; break; }
      if (!libre) continue;
      for (var k = 0; k < boutons.length; k++) {
        if (boutons[k].bas > cand.y - 120 && boutons[k].haut < cand.y + 120) { libre = false; break; }
      }
      if (!libre) continue;
      choisis.push(cand);
      occupes.push(cand.y);
    }
    var poses = [];
    for (var p = 0; p < choisis.length; p++) {
      var hote = annonce(places[p]);
      choisis[p].cible.parentNode.insertBefore(hote, choisis[p].cible);
      poses.push(hote);
    }
    return poses;
  }

  // À l'écran de résultat du moteur commun (dispositionResultat) : une
  // annonce dans la colonne du résultat, juste avant les actions. Sur
  // ordinateur, elle suit le verdict et nos offres dans la colonne de
  // gauche, « Et maintenant ? » restant collé à droite. Sur téléphone, la
  // colonne s'efface (display: contents) et l'ordre des zones (styles.css)
  // la pose après « Et maintenant ? », jamais entre le verdict et les tests
  // à faire ensuite : c'est ce bloc qui fait les pages vues. Une seule par
  // page vue : une nouvelle partie ne redemande rien.
  function annonceDuResultat() {
    if (!blocAdsense('resultat') || !('MutationObserver' in window)) return;
    var racine = document.getElementById('quiz-engine');
    if (!racine) return;
    var fait = false;
    var obs = new MutationObserver(function () {
      if (fait) return;
      var colonne = racine.querySelector('.qr-plan .qr-colonne');
      if (!colonne) return;
      fait = true;
      obs.disconnect();
      var hote = annonce('resultat');
      hote.classList.add('qr-zone', 'qr-zone--pub');
      var avant = colonne.querySelector(':scope > .qr-zone--actions') || colonne.querySelector(':scope > .qr-zone--story');
      colonne.insertBefore(hote, avant || null);
      lance([hote]);
    });
    obs.observe(racine, { childList: true, subtree: true });
  }

  // Pas de vignette vers nos pages de vente (ADS.v, voir config.js,
  // ROUTES_SANS_VIGNETTE) : les liens du menu, des encarts et du texte qui
  // y mènent reçoivent data-google-vignette="false", ceux qui arrivent plus
  // tard (l'écran de résultat, ses encarts) aussi.
  function sansVignetteVersNosOffres() {
    var chemins = (ADS && ADS.v) || [];
    if (!chemins.length || !document.body) return;
    function vise(a) {
      var p = '';
      try { p = new URL(a.getAttribute('href'), window.location.href).pathname; } catch (e) { return false; }
      for (var i = 0; i < chemins.length; i++) if (p === chemins[i]) return true;
      return false;
    }
    function marque(noeud) {
      if (!noeud || noeud.nodeType !== 1) return;
      var liens = noeud.tagName === 'A' ? [noeud] : noeud.querySelectorAll('a[href]');
      for (var i = 0; i < liens.length; i++) {
        var a = liens[i];
        if (!a.hasAttribute('href') || a.hasAttribute('data-google-vignette')) continue;
        if (vise(a)) a.setAttribute('data-google-vignette', 'false');
      }
    }
    marque(document.body);
    if (!('MutationObserver' in window)) return;
    new MutationObserver(function (liste) {
      for (var i = 0; i < liste.length; i++) {
        var ajouts = liste[i].addedNodes;
        for (var j = 0; j < ajouts.length; j++) marque(ajouts[j]);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ── Rempli ou vide ? ─────────────────────────────────────────────────
  // Une annonce servie laisse toujours une boite visible dans le div de
  // l'emplacement : un cadre, une image, une video, ou le conteneur que la
  // regie construit autour. Les balises script, elles, n'ont pas de boite.
  function estRempli(cible) {
    var enfants = cible.querySelectorAll('*');
    for (var i = 0; i < enfants.length; i++) {
      var e = enfants[i];
      if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.tagName === 'LINK') continue;
      if (e.offsetWidth > 20 && e.offsetHeight > 20) return true;
    }
    return false;
  }

  function horsEcran(hote) {
    var r = hote.getBoundingClientRect();
    return r.bottom <= 0 || r.top >= window.innerHeight;
  }

  // Applique un changement de mise en page a l'emplacement quand il n'est pas
  // a l'ecran : tout de suite s'il est deja hors champ, sinon a sa sortie.
  function quandHorsEcran(hote, action) {
    if (horsEcran(hote)) { action(); return; }
    if (!('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (entrees) {
      for (var i = 0; i < entrees.length; i++) {
        if (entrees[i].isIntersecting) continue;
        obs.disconnect();
        action();
        return;
      }
    });
    obs.observe(hote);
  }

  function surveilleRemplissage(hote, cible) {
    var debut = Date.now();
    var minuteur = null;

    function verifie() {
      if (estRempli(cible)) {
        hote.setAttribute('data-pub-remplie', '1');
        if (hote.classList.contains('pub--vide')) {
          quandHorsEcran(hote, function () { hote.classList.remove('pub--vide'); });
        }
        return true;
      }
      return false;
    }

    function boucle() {
      if (verifie()) return;
      if (Date.now() - debut >= DELAI_VIDE) {
        quandHorsEcran(hote, function () {
          // Derniere verification a l'instant du repli : la regie a pu servir
          // entre-temps.
          if (!verifie()) hote.classList.add('pub--vide');
        });
        return;
      }
      minuteur = setTimeout(boucle, PAS_SURVEILLANCE);
    }
    minuteur = setTimeout(boucle, PAS_SURVEILLANCE);

    // Une annonce qui arrive apres le repli rouvre l'emplacement.
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () {
        if (hote.classList.contains('pub--vide') && verifie()) mo.disconnect();
      });
      mo.observe(cible, { childList: true, subtree: true });
    }
  }

  // ── Le premier defilement ───────────────────────────────────────────
  // Appelle fn une seule fois, au premier defilement reel de la page. Une
  // page rechargee a mi-hauteur a deja defile : l'appel part tout de suite.
  function auPremierDefilement(fn) {
    var fait = false;
    function declenche() {
      if (fait) return;
      fait = true;
      window.removeEventListener('scroll', surDefilement);
      fn();
    }
    function surDefilement() {
      if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) declenche();
    }
    if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) { declenche(); return; }
    window.addEventListener('scroll', surDefilement, { passive: true });
  }

  // Un emplacement est « dans le premier ecran » si son haut est au-dessus du
  // bas de la fenetre au moment du chargement, sans avoir defile.
  function dansLePremierEcran(hote) {
    var r = hote.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }

  // Un emplacement masque ne doit rien demander : la colonne laterale
  // n'existe pas sous 1440 px, et une annonce servie dans un conteneur
  // invisible n'est vue par personne. L'observateur regle les deux questions
  // a la fois, sans jamais forcer de mise en page : un element en display:none
  // n'a pas de boite, donc ne croise jamais l'ecran ; s'il apparait quand la
  // fenetre s'elargit, ou quand la page defile jusqu'a lui, il est signale.
  function surveille(liste) {
    var obs = new IntersectionObserver(function (entrees) {
      for (var i = 0; i < entrees.length; i++) {
        var e = entrees[i];
        if (!e.isIntersecting) continue;
        var r = e.boundingClientRect;
        if (!r.width && !r.height) continue;
        obs.unobserve(e.target);
        try { pose(e.target); } catch (x) {}
      }
    }, { rootMargin: MARGE });
    for (var i = 0; i < liste.length; i++) obs.observe(liste[i]);
  }

  // Sans observateur (navigateurs anciens), le comportement d'avant : tout
  // ce qui est affiche est demande tout de suite.
  function affiche(hote) {
    return !!(hote.offsetWidth || hote.offsetHeight || hote.getClientRects().length);
  }
  function repli(liste) {
    for (var i = 0; i < liste.length; i++) {
      try { if (affiche(liste[i])) pose(liste[i]); } catch (e) {}
    }
  }

  // Les formats hors flux partent tous ensemble, quelle que soit la taille de
  // la fenetre : le footer a sa place en bas de n'importe quel ecran, et ce
  // qui serait trop haut pour l'ecran est ecarte apres coup (surveilleFooter).
  function poseHorsFlux(liste) {
    for (var i = 0; i < liste.length; i++) { try { pose(liste[i]); } catch (e) {} }
  }

  // ── Le footer : la limite des 30 % et le bas de page degage ─────────
  // Les elements fixes que la regie pose pour ce format : ceux qu'elle ajoute
  // en fin de body (le bandeau, le slide-in, la variante a deux bandeaux), et
  // ce qu'elle a pu mettre en position fixe dans notre propre div.
  //
  // Le conteneur de l'interstitiel porte le meme prefixe (sas_iframe_fixed_
  // suivi du numero de l'unite), et c'est un voile qui couvre tout l'ecran :
  // 100vw sur 100vh, fond assombri, la creation centree dedans avec sa croix.
  // Il ne doit jamais etre retenu ici. Retenu, il depassait forcement les
  // 30 % et se retrouvait masque, croix comprise, pendant que la regie
  // laissait son overflow:hidden sur le body : une page qu'on ne pouvait
  // plus faire defiler ni cliquer, sans rien de visible a fermer. Un
  // element fixe qui couvre presque tout l'ecran n'est pas un bandeau.
  var PART_VOILE = 0.9;
  function estUnVoile(e) {
    var r = e.getBoundingClientRect();
    return r.width >= PART_VOILE * window.innerWidth && r.height >= PART_VOILE * window.innerHeight;
  }

  function elementsFixesDuFooter(hote) {
    var trouves = [];
    var candidats = document.querySelectorAll('body > [id^="sas_iframe_fixed_"], body > [id^="sas-container_"]');
    var i;
    for (i = 0; i < candidats.length; i++) {
      if (!estUnVoile(candidats[i])) trouves.push(candidats[i]);
    }
    var dedans = hote.querySelectorAll('*');
    for (i = 0; i < dedans.length; i++) {
      var e = dedans[i];
      if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue;
      if (getComputedStyle(e).position === 'fixed' && !estUnVoile(e)) trouves.push(e);
    }
    return trouves;
  }

  function surveilleFooter(hote) {
    if (!('MutationObserver' in window)) return;
    var racine = document.documentElement;
    var prevu = false;

    function mesure() {
      prevu = false;
      var hauteurEcran = window.innerHeight;
      var basCouvert = 0;
      var liste = elementsFixesDuFooter(hote);
      // Toutes les lectures d'abord, les ecritures ensuite : une lecture de
      // geometrie apres une ecriture force une mise en page complete.
      var lectures = [];
      for (var i = 0; i < liste.length; i++) {
        var e = liste[i];
        var retenue = parseFloat(e.getAttribute('data-pub-hauteur') || '');
        var r = e.getBoundingClientRect();
        var enfant = e.firstElementChild;
        var h = r.height;
        var haut = r.top;
        // La regie cale la creation en bas d'un conteneur de 90 px : une
        // creation de 100 px en deborde par le haut. C'est la boite la plus
        // haute des deux qui compte.
        if (enfant && enfant.tagName !== 'SCRIPT') {
          var re = enfant.getBoundingClientRect();
          if (re.height > 0) { h = Math.max(h, re.height); haut = Math.min(haut, re.top); }
        }
        // Un element qu'on a masque n'a plus de hauteur : on garde celle
        // mesuree la premiere fois, pour pouvoir le remontrer si la fenetre
        // grandit.
        if (!(h > 0) && retenue > 0) h = retenue;
        lectures.push({ e: e, h: h, r: r, haut: haut, retenue: retenue });
      }
      for (var j = 0; j < lectures.length; j++) {
        var l = lectures[j];
        if (!(l.h > 0)) continue;
        if (!(l.retenue > 0)) l.e.setAttribute('data-pub-hauteur', String(Math.round(l.h)));
        var tropHaut = l.h > PART_MAX_FIXE * hauteurEcran;
        if (tropHaut) {
          if (!l.e.hasAttribute('data-pub-trop-haut')) l.e.setAttribute('data-pub-trop-haut', '1');
          continue;
        }
        if (l.e.hasAttribute('data-pub-trop-haut')) l.e.removeAttribute('data-pub-trop-haut');
        // Colle en bas de la fenetre : c'est de cette hauteur qu'il faut
        // degager le bas de la page. Le slide-in, a mi-hauteur, ne cache
        // rien de ce qu'on pourrait faire defiler.
        if (l.r.height > 0 && l.r.bottom >= hauteurEcran - 2 && l.haut > hauteurEcran / 2) {
          basCouvert = Math.max(basCouvert, hauteurEcran - l.haut);
        }
      }
      var voulu = basCouvert > 0 ? Math.ceil(basCouvert) + 'px' : '';
      if (racine.style.getPropertyValue('--pub-footer') !== voulu) {
        if (voulu) racine.style.setProperty('--pub-footer', voulu);
        else racine.style.removeProperty('--pub-footer');
      }
    }

    function planifie() {
      if (prevu) return;
      prevu = true;
      window.requestAnimationFrame(mesure);
    }

    // La regie ajoute et retire ses conteneurs en fin de body ; dans notre
    // div, elle peut passer un element en position fixe par son style.
    new MutationObserver(planifie).observe(document.body, { childList: true });
    new MutationObserver(planifie).observe(hote, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    window.addEventListener('resize', planifie, { passive: true });
    if ('ResizeObserver' in window) {
      // La hauteur d'un conteneur change quand l'annonce est remplacee.
      var ro = new ResizeObserver(planifie);
      new MutationObserver(function () {
        var liste = elementsFixesDuFooter(hote);
        for (var i = 0; i < liste.length; i++) ro.observe(liste[i]);
      }).observe(document.body, { childList: true });
    }
  }

  function lance(liste) {
    if (!liste.length) return;
    if ('IntersectionObserver' in window) surveille(liste);
    else repli(liste);
  }

  // ── L'interstitiel de navigation ────────────────────────────────────
  function vientDuSite() {
    var ref = document.referrer;
    if (!ref) return false;
    try { return new URL(ref).origin === window.location.origin; }
    catch (e) { return false; }
  }

  function dernierInterstitiel() {
    try {
      var v = window.localStorage.getItem(CLE_INTERSTITIEL);
      return v ? (parseInt(v, 10) || 0) : 0;
    } catch (e) { return -1; }   // pas de stockage : on ne saura pas plafonner
  }

  function noteInterstitiel() {
    try { window.localStorage.setItem(CLE_INTERSTITIEL, String(Date.now())); } catch (e) {}
  }

  function interstitielDeNavigation() {
    var hote = document.querySelector('[data-pub-au-resultat]:not([data-pub-posee])');
    if (!hote) return;
    var recherche = window.location.search || '';
    if (/[?&](resultat|salon)(=|&|$)/.test(recherche)) return;
    if (!vientDuSite()) return;
    var dernier = dernierInterstitiel();
    if (dernier < 0) return;
    if (dernier && Date.now() - dernier < INTERVALLE_INTERSTITIEL) return;
    var format = hote.getAttribute('data-pub-au-resultat');
    var site = hote.getAttribute('data-pub-site');
    if (!format || !site) return;
    hote.setAttribute('data-pub-posee', '1');
    hote.setAttribute('data-pub-navigation', '1');
    noteInterstitiel();
    injecte(hote.firstElementChild || hote, format, site);
  }

  // ── Pas de rafraichissement hors ecran ──────────────────────────────
  // La regie recharge chaque emplacement a intervalle regulier, meme quand il
  // n'est pas a l'ecran : dans son script, un delai « visible » (19 a 27 s
  // selon l'unite) et un delai « invisible » (36 a 62 s). Sur une page de
  // test, ou l'on reste plusieurs minutes dans le moteur, les emplacements
  // plus bas produisaient ainsi deux a trois impressions par appel, toutes
  // hors de vue : un taux de remplissage de 300 %, une visibilite qui baisse,
  // et un CPM qui baisse avec elle sur tout le domaine.
  //
  // Son script lit les deux tables de delais sur l'objet global tmzrToolbox
  // et ne les cree que si elles n'existent pas encore (c'est ainsi que ses
  // formats partagent l'objet). Une table « invisible » vide, posee avant
  // son premier fichier, fait retomber chaque unite sur sa propre valeur par
  // defaut, qui vaut « jamais ». Le delai visible n'est pas touche : un
  // emplacement qui revient a l'ecran reprend son rythme normal, la regie
  // recalcule le delai a chaque changement de visibilite. Si la regie change
  // la structure de son script, le pire cas est que ceci n'ait plus d'effet.
  function coupeRafraichissementInvisible() {
    try {
      var t = window.tmzrToolbox;
      if (typeof t !== 'object' || t === null) { t = {}; window.tmzrToolbox = t; }
      if (typeof t.defaultRefreshTimeTableInvisible === 'undefined') t.defaultRefreshTimeTableInvisible = {};
    } catch (e) {}
  }

  // ── Le bandeau du test ──────────────────────────────────────────────
  // Pendant une partie, le billboard pose sous le moteur n'est presque
  // jamais a l'ecran : sur telephone, la question et ses reponses remplissent
  // l'ecran, et un bloc de 250 px en dessous ne peut pas etre vu a moitie
  // sans faire defiler les reponses (mesure du 15 octobre 2026 : vu sur 0 %
  // des ecrans de question du test de couple, quelle que soit la taille
  // d'ecran). La megabanniere tient, elle, au-dessus de la question : 320x50
  // ou 320x100 sur telephone, 728x90 sur ordinateur.
  //
  // Elle est posee juste avant la racine du moteur, jamais dedans : le moteur
  // redessine sa boite a chaque question, une annonce dedans serait detruite
  // et redemandee a chaque reponse. Elle n'apparait qu'a la premiere question
  // (la barre de progression du moteur commun), apres un geste dans le
  // moteur, donc jamais dans le premier ecran a l'arrivee. Sa hauteur est
  // reservee avant la demande et ne change qu'au moment ou le moteur change
  // de question : une reponse qui glisse sous le pouce quand l'annonce arrive,
  // c'est un clic accidentel, et Google le sanctionne. Entre le bandeau et la
  // premiere reponse, il reste la barre de progression et la question,
  // environ 250 px (Google demande au moins 150 px entre une annonce et un
  // jeu).
  //
  // C'est le recadrage du moteur, a chaque nouvel ecran (quiz-extras.js,
  // recadrer), qui le met a l'ecran : il cadre le bandeau et la carte
  // ensemble, centres quand ils tiennent dans la fenetre, sinon poses sous
  // l'en-tete colle. A l'ecran de resultat le bandeau est retire : il se
  // retrouverait au-dessus de l'ecran pendant la lecture, et la regie l'y
  // rafraichirait sans que personne le voie. Un seul bandeau par page vue :
  // apres le resultat, une nouvelle partie n'en redemande pas (un meme
  // format pose deux fois sur une page n'est pas garanti chez la regie).
  //
  // Et il ne s'affiche que s'il tient a l'ecran avec la carte de la premiere
  // question : sur un petit ecran, il ferait passer les dernieres reponses
  // sous le bas de la fenetre, et l'on ne pose alors rien pour cette partie.
  //
  // FORMAT_BANDEAU est le numero de la megabanniere (728x90) chez The
  // Moneytizer, tag transmis le 15 octobre 2026 ; vide, rien n'est pose.
  var FORMAT_BANDEAU = '1';
  var SITE_REGIE = '142829';
  // Les seuls mots que le règlement d'AdSense permet au-dessus d'une annonce
  // de Google, recopiés de sa page dans chaque langue (« Placing ads under a
  // misleading header », support.google.com/adsense/answer/1346295, relue le
  // 7 décembre 2026) : « Publicités » ou « Liens commerciaux », Advertisements
  // ou Sponsored Links, Anuncios ou Enlaces patrocinados, Werbung ou Anzeigen,
  // Pubblicità ou Link sponsorizzati, Advertenties ou Gesponsorde links. Le
  // singulier (Publicité, Advertisement, Anzeige, Advertentie) n'y est pas.
  // En japonais, la page dit 「広告」 ou 「スポンサーリンク」, et rien d'autre
  // (support.google.com/adsense/answer/1346295?hl=ja, lue le 8 décembre 2026).
  var ETIQUETTES = { fr: 'Publicités', en: 'Advertisements', es: 'Anuncios', de: 'Werbung', it: 'Pubblicità', nl: 'Advertenties', ja: '広告' };

  // Le geste qui lance la partie. Ecoute des l'execution du script, avant
  // l'evenement load : sur une connexion lente, on peut commencer un test
  // avant que la page ait fini de charger.
  var gesteDansLeMoteur = false;
  var apresGeste = [];
  function noteGeste(e) {
    if (gesteDansLeMoteur) return;
    var dans = e.target && e.target.closest && e.target.closest('#quiz-engine');
    if (!dans) return;
    gesteDansLeMoteur = true;
    document.removeEventListener('pointerdown', noteGeste, true);
    document.removeEventListener('keydown', noteGeste, true);
    var liste = apresGeste;
    apresGeste = [];
    for (var i = 0; i < liste.length; i++) { try { liste[i](); } catch (x) {} }
  }
  function surGesteMoteur(fn) {
    if (gesteDansLeMoteur) { fn(); return; }
    apresGeste.push(fn);
  }
  if (FORMAT_BANDEAU) {
    document.addEventListener('pointerdown', noteGeste, true);
    document.addEventListener('keydown', noteGeste, true);
  }

  function bandeauDuTest() {
    if (!FORMAT_BANDEAU || !('MutationObserver' in window)) return;
    var racine = document.getElementById('quiz-engine');
    if (!racine || !racine.parentNode) return;
    var hote = null, cible = null, debut = 0, fini = false;

    function pose() {
      var lang = (document.documentElement.getAttribute('lang') || 'fr').slice(0, 2);
      // Dans le groupe AdSense, le bandeau prend le bloc « au-dessus de la
      // question » ; sans numero de bloc, il n'y a pas de bandeau.
      var slot = '';
      if (REGIE === 'adsense') {
        slot = blocAdsense(FORMAT_BANDEAU);
        if (!slot) { fini = true; obs.disconnect(); return; }
      }
      hote = document.createElement('div');
      hote.className = 'pub pub--bandeau';
      hote.setAttribute('data-pub-site', SITE_REGIE);
      hote.setAttribute('data-pub-posee', '1');
      hote.setAttribute('data-etiquette', ETIQUETTES[lang] || ETIQUETTES.fr);
      cible = document.createElement('div');
      if (!slot) cible.id = SITE_REGIE + '-' + FORMAT_BANDEAU;
      hote.appendChild(cible);
      racine.parentNode.insertBefore(hote, racine);
      // Mesure et retrait dans la meme tache : s'il ne tient pas, il n'est
      // jamais peint, et rien n'est demande a la regie.
      if (!tientALEcran()) {
        hote.parentNode.removeChild(hote);
        hote = null;
        fini = true;
        obs.disconnect();
        return;
      }
      debut = Date.now();
      // Hauteur fixe par la feuille de style (--bandeau-h) et rien qui
      // dépasse : l'annonce ne peut jamais descendre sur la question (voir
      // poseAdsense).
      if (slot) { cible.style.overflow = 'hidden'; blocDans(cible, slot, 'display:block;width:100%;height:100%'); }
      else injecte(cible, FORMAT_BANDEAU, SITE_REGIE);
    }

    // Le bandeau, sa marge et la carte de la question doivent tenir entre le
    // bas visible de l'en-tete colle (et la marge du recadrage) et le bas de
    // la fenetre.
    function tientALEcran() {
      var carte = racine.querySelector('.quiz-engine') || racine.firstElementChild;
      if (!carte) return true;
      var entete = document.getElementById('site-header');
      var basEntete = entete ? Math.max(0, entete.getBoundingClientRect().bottom) : 0;
      var besoin = hote.getBoundingClientRect().height + 16 + carte.getBoundingClientRect().height;
      return besoin <= window.innerHeight - basEntete - 16 - 8;
    }

    // La plus haute boite visible posee par la regie dans l'emplacement.
    function hauteurAnnonce() {
      // Un bloc AdSense dit lui-meme s'il est rempli.
      var ins = cible.querySelector('ins.adsbygoogle');
      if (ins) return ins.getAttribute('data-ad-status') === 'filled' ? ins.offsetHeight : 0;
      var h = 0;
      var enfants = cible.querySelectorAll('*');
      for (var i = 0; i < enfants.length; i++) {
        var e = enfants[i];
        if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.tagName === 'LINK') continue;
        if (e.offsetWidth > 20 && e.offsetHeight > h) h = e.offsetHeight;
      }
      return h;
    }

    // Les changements de hauteur attendent un changement de question : un
    // emplacement reste vide au-dela de DELAI_VIDE se replie, une annonce
    // arrivee apres coup le rouvre, une annonce plus haute que la place
    // reservee (320x100 sur telephone) l'agrandit, toujours au moment ou le
    // moteur redessine. Il ne retrecit jamais : entre deux annonces, la regie
    // vide le cadre un instant, ce n'est pas une raison de faire sauter la
    // page.
    function ajuste() {
      var h = hauteurAnnonce();
      if (h > 20) {
        hote.setAttribute('data-pub-remplie', '1');
        hote.classList.remove('pub--vide');
        var plafond = window.innerWidth < 768 ? 100 : 90;
        var reserve = parseFloat(getComputedStyle(hote).getPropertyValue('--bandeau-h')) || 0;
        if (h > reserve && reserve < plafond) hote.style.setProperty('--bandeau-h', Math.min(h, plafond) + 'px');
      } else if (!hote.getAttribute('data-pub-remplie') && Date.now() - debut >= DELAI_VIDE) {
        hote.classList.add('pub--vide');
      }
    }

    function verifie() {
      if (fini) return;
      if (!hote) {
        if (gesteDansLeMoteur && racine.querySelector('.quiz-progress-wrapper')) pose();
        return;
      }
      if (document.body.classList.contains('quiz-has-result') || racine.querySelector('.quiz-result-card')) {
        fini = true;
        obs.disconnect();
        if (hote.parentNode) hote.parentNode.removeChild(hote);
        return;
      }
      ajuste();
    }

    var obs = new MutationObserver(verifie);
    obs.observe(racine, { childList: true, subtree: true });
    verifie();
  }

  // Le groupe AdSense : pas d'interstitiel ni de footer de la regie. Le
  // script d'AdSense part tout de suite (on est deja a l'evenement load),
  // sur un moment libre, au plus tard deux secondes apres : ses annonces
  // automatiques, l'ancre en bas et la vignette entre deux pages, valent
  // pour toute la page. Les emplacements dans le flux qui ont un bloc
  // AdSense partent a l'approche, comme ceux de la regie, mais seulement
  // apres le premier defilement ou le premier geste dans le moteur (voir en
  // tete du bloc AdSense). Un emplacement sans bloc se replie hors de l'ecran.
  function scriptAdsenseAuRepos() {
    var fait = false;
    function lance() {
      if (fait) return;
      fait = true;
      try { chargeAdsense(); } catch (e) {}
    }
    if ('requestIdleCallback' in window) window.requestIdleCallback(lance, { timeout: 2000 });
    else setTimeout(lance, 200);
  }

  function demarreAdsense() {
    scriptAdsenseAuRepos();
    try { surveilleAncre(); } catch (e) {}
    try { sansVignetteVersNosOffres(); } catch (e) {}
    try { bandeauDuTest(); } catch (e) {}
    try { annonceDuResultat(); } catch (e) {}
    // Les annonces dans le texte rejoignent les emplacements de la page :
    // elles partent avec eux, à l'approche, après le premier mouvement.
    try { posesDansLeTexte(); } catch (e) {}
    var tous = document.querySelectorAll('[data-pub-differee]:not([data-pub-posee])');
    var aPoser = [];
    for (var i = 0; i < tous.length; i++) {
      var h = tous[i];
      var f = h.getAttribute('data-pub-differee');
      if (HORS_FLUX[f] || !blocAdsense(f)) {
        h.setAttribute('data-pub-posee', '1');
        if (!HORS_FLUX[f]) replie(h);
        continue;
      }
      aPoser.push(h);
    }
    var parti = false;
    function part() {
      if (parti) return;
      parti = true;
      try { chargeAdsense(); } catch (e) {}
      lance(aPoser);
    }
    auPremierDefilement(part);
    surGesteMoteur(part);
  }

  function replie(hote) {
    quandHorsEcran(hote, function () { hote.classList.add('pub--vide'); });
  }

  function demarre() {
    if (REGIE === 'adsense') { demarreAdsense(); return; }
    coupeRafraichissementInvisible();
    try { interstitielDeNavigation(); } catch (e) {}
    try { bandeauDuTest(); } catch (e) {}
    var tous = document.querySelectorAll('[data-pub-differee]:not([data-pub-posee])');
    var plusBas = [];       // sous la ligne de flottaison : a l'approche, comme avant
    var premierEcran = [];  // dans le premier ecran : apres le premier defilement
    var horsFlux = [];
    for (var i = 0; i < tous.length; i++) {
      var h = tous[i];
      if (HORS_FLUX[h.getAttribute('data-pub-differee')]) { horsFlux.push(h); continue; }
      var visible = false;
      try { visible = dansLePremierEcran(h); } catch (e) {}
      (visible ? premierEcran : plusBas).push(h);
    }
    lance(plusBas);
    if (horsFlux.length || premierEcran.length) {
      auPremierDefilement(function () {
        try { poseHorsFlux(horsFlux); } catch (e) {}
        lance(premierEcran);
      });
    }
  }

  // Au chargement complet de la page, jamais avant (voir en tete).
  if (document.readyState === 'complete') {
    demarre();
  } else {
    window.addEventListener('load', demarre, { once: true });
  }
})();
