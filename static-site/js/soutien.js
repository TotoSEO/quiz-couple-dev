/* ═══════════════════════════════════════════════════════════════════
   L'INCITATION A REAUTORISER LES ANNONCES (22 decembre 2026, Thomas)

   Pour ceux qui ont un bloqueur de publicites, et pour eux seuls :

   1. On regarde si un bloqueur est la (bloqueurVu). Sans bloqueur, on
      s'arrete la : rien ne s'affiche, rien n'est demande a Google.
   2. Avec un bloqueur, on charge la balise « Recuperation sur le blocage
      des annonces » d'AdSense (data-balise). C'est Google qui affiche le
      message, avec le texte, la langue et la forme regles dans AdSense
      (Confidentialite et messages) ; il doit y etre publie. Google refait sa
      propre detection avant de l'afficher.
   3. Quand Google n'affiche rien, notre barre prend sa place : le bloqueur
      l'arrete aussi (uBlock Origin le fait sur tous les sites), ou l'on est
      sur un telephone, ou il voit le bloqueur mais ne montre pas son message
      (vu le 22 decembre 2026 sur Android et iPhone). Elle remplace le
      « message de protection contre les erreurs » de Google, qui est toujours
      en anglais et ne se ferme pas.
   4. Ferme, l'un ou l'autre se tait sept jours. Celui de Google revenait
      sinon a chaque page : on ne charge plus sa balise pendant ce temps.

   Ce fichier ne passe pas par pub.js et son nom ne parle pas de publicite,
   expres : la Liste FR des bloqueurs arrete tout fichier « /js/pub.js », et
   ceux a qui le message s'adresse ne l'auraient jamais recu.

   Une fois un bloqueur vu, l'appareil charge la balise de Google pendant
   trente jours (qc-bloqueur) : c'est ainsi qu'AdSense voit que les annonces
   sont reautorisees, et compte les pages recuperees.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var moi = document.currentScript || document.querySelector('script[data-balise]');
  if (!moi) return;
  var BALISE = moi.getAttribute('data-balise');
  var TEXTES = {};
  try { TEXTES = JSON.parse(moi.getAttribute('data-textes') || '{}'); } catch (e) {}
  if (!BALISE) return;

  var JOUR = 24 * 60 * 60 * 1000;
  var CLE_VU = 'qc-bloqueur';    // un bloqueur a ete vu sur cet appareil
  var CLE_FERME = 'qc-soutien';  // le message ou notre barre a ete ferme
  var SILENCE = 7;               // jours sans rien montrer apres la fermeture
  var ATTENTE = 3000;            // le temps que le bloqueur masque les appats
  var DELAI_GOOGLE = 6000;       // au-dela, Google n'affichera pas son message

  function lisDate(cle) {
    try { return Number(localStorage.getItem(cle)) || 0; } catch (e) { return 0; }
  }
  function ecrisDate(cle) {
    try { localStorage.setItem(cle, String(Date.now())); } catch (e) {}
  }
  function recent(cle, jours) {
    var t = lisDate(cle);
    return t > 0 && t <= Date.now() && Date.now() - t < jours * JOUR;
  }

  // Un appat : une boite vide qui porte les noms que les listes masquent.
  // Jamais la classe d'un bloc AdSense, ni une balise ins : leur script
  // remplit le premier bloc libre de la page, et une annonce partirait dans
  // une boite invisible.
  function poseAppat() {
    var d = document.createElement('div');
    d.className = 'div-gpt-ad ad-slot ad-placement pub_300x250';
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;left:-9999px;top:0;width:300px;height:250px;pointer-events:none';
    document.body.appendChild(d);
    return d;
  }
  function masque(d) {
    if (!d.isConnected) return true;
    return d.offsetHeight === 0 || getComputedStyle(d).visibility === 'hidden';
  }

  // Google recommande d'annoncer sa balise a AdSense par une iframe de ce nom.
  function annonceBalise() {
    if (window.frames.googlefcPresent) return;
    var f = document.createElement('iframe');
    f.style.cssText = 'display:none;width:0;height:0;border:none;z-index:-1000;left:-1000px;top:-1000px';
    f.name = 'googlefcPresent';
    document.body.appendChild(f);
  }

  function chargeGoogle(siRate) {
    annonceBalise();
    var s = document.createElement('script');
    s.async = true;
    s.src = BALISE;
    s.onerror = siRate;
    s.onload = function () {
      // Videe par le bloqueur : un script vide a sa place.
      if (!window.__googlefc || !window.__googlefc.fcKernelManager) { siRate(); return; }
      setTimeout(function () { if (!messageGoogle()) siRate(); }, DELAI_GOOGLE);
    };
    document.head.appendChild(s);
  }

  // Le message de Google, pose directement dans le body.
  function messageGoogle() { return document.querySelector('.fc-ab-root'); }

  // Note le moment ou il est ferme, et retire notre barre s'il arrive apres.
  function surveilleGoogle() {
    if (!window.MutationObserver) return;
    var vu = false;
    var o = new MutationObserver(function () {
      if (messageGoogle()) {
        vu = true;
        retireBarre();
      } else if (vu) {
        ecrisDate(CLE_FERME);
        o.disconnect();
      }
    });
    o.observe(document.body, { childList: true });
  }

  /* ── Notre barre, quand Google est arrete lui aussi ─────────────── */
  var STYLE =
    '.qc-soutien{position:fixed;left:0;right:0;bottom:0;z-index:45;display:flex;justify-content:center;' +
      'padding:.75rem 1rem calc(.75rem + env(safe-area-inset-bottom));' +
      'background:hsl(var(--card,0 0% 100%));color:hsl(var(--foreground,330 20% 15%));' +
      'border-top:1px solid hsl(var(--border,330 20% 88%));box-shadow:0 -6px 24px rgba(0,0,0,.14);' +
      'font-size:.9rem;line-height:1.4}' +
    '.qc-soutien-boite{display:flex;align-items:center;gap:.75rem 1.25rem;flex-wrap:wrap;width:100%;max-width:60rem;' +
      'position:relative;padding-right:2.5rem}' +
    '.qc-soutien-texte{flex:1 1 18rem;margin:0}' +
    '.qc-soutien-texte strong{display:block;font-size:.98rem}' +
    '.qc-soutien-ok{flex:0 0 auto;min-height:2.5rem;padding:.45rem 1.1rem;border:0;border-radius:999px;cursor:pointer;' +
      'font:inherit;font-weight:600;background:hsl(var(--foreground,330 20% 15%));color:hsl(var(--background,0 0% 100%))}' +
    '.qc-soutien-x{position:absolute;top:-.35rem;right:-.5rem;width:2.5rem;height:2.5rem;border:0;border-radius:999px;' +
      'background:transparent;color:inherit;cursor:pointer;font-size:1.5rem;line-height:1}' +
    '.qc-soutien button:focus-visible{outline:2px solid currentColor;outline-offset:2px}';

  function bouton(classe, texte, action) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = classe;
    b.textContent = texte;
    b.addEventListener('click', action);
    return b;
  }

  // Le bas de la page est degage de la hauteur de la barre, pour qu'aucun de
  // nos boutons ne reste cache derriere.
  function degage() {
    var barre = document.querySelector('.qc-soutien');
    document.body.style.paddingBottom = barre
      ? 'calc(var(--pub-footer, 0px) + ' + barre.offsetHeight + 'px)' : '';
  }
  function retireBarre() {
    var barre = document.querySelector('.qc-soutien');
    if (!barre) return;
    barre.remove();
    window.removeEventListener('resize', degage);
    degage();
  }

  function montreBarre() {
    if (document.querySelector('.qc-soutien') || !TEXTES.titre) return;
    var style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);

    var barre = document.createElement('aside');
    barre.className = 'qc-soutien';
    barre.setAttribute('aria-label', TEXTES.titre);
    var boite = document.createElement('div');
    boite.className = 'qc-soutien-boite';
    var p = document.createElement('p');
    p.className = 'qc-soutien-texte';
    var fort = document.createElement('strong');
    fort.textContent = TEXTES.titre;
    p.appendChild(fort);
    p.appendChild(document.createTextNode(TEXTES.texte || ''));
    boite.appendChild(p);
    boite.appendChild(bouton('qc-soutien-ok', TEXTES.recharger || '', function () { location.reload(); }));
    var croix = bouton('qc-soutien-x', '\u00d7', function () {
      ecrisDate(CLE_FERME);
      retireBarre();
    });
    croix.setAttribute('aria-label', TEXTES.fermer || '');
    boite.appendChild(croix);
    barre.appendChild(boite);
    document.body.appendChild(barre);

    degage();
    window.addEventListener('resize', degage);
  }

  /* ── Le deroule ─────────────────────────────────────────────────── */
  function demarre() {
    var appat = poseAppat();
    setTimeout(function () {
      // Sur l'appareil : les appats masques, ou notre pub.js jamais execute.
      var surAppareil = masque(appat) || !window.__qcPub;
      appat.remove();
      // Sur le reseau (un filtre DNS) : AdSense n'a pas pu se charger.
      var bloqueur = surAppareil || window.__qcPub === 'bloque';
      if (bloqueur) {
        ecrisDate(CLE_VU);
        if (recent(CLE_FERME, SILENCE)) return;
        surveilleGoogle();
      } else if (!recent(CLE_VU, 30)) return;
      chargeGoogle(function () {
        if (surAppareil && navigator.onLine !== false) montreBarre();
      });
    }, ATTENTE);
  }

  if (document.readyState === 'complete') demarre();
  else window.addEventListener('load', demarre);
})();
