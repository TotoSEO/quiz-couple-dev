/* La carte du bilan célibataire à l'écran de résultat des tests célibataires
   (24 décembre 2026 ; du 4 novembre au 23 décembre, celib-bientot.js posait à
   cette place la carte « le bilan célibataire arrive bientôt » et son
   sondage). Le HTML est écrit à la construction dans <template id="qc-celib">
   (partials/celib-carte.ejs) ; ici on le recopie sous le résultat dès que la
   carte de résultat apparaît, et on compte la carte vue (la moitié à l'écran)
   et touchée, une fois par page et par onglet, par l'action `vue` de la
   fonction bilan (celib_carte_vue, celib_carte_clic, clé = la page), en
   requête simple. Rien n'est compté pour le propriétaire (qc-no-track), les
   robots et les navigateurs pilotés. */
(function () {
  'use strict';
  var modele = document.getElementById('qc-celib');
  if (!modele || !modele.content) return;
  var PAGE = modele.getAttribute('data-page') || '';
  var FONCTION = modele.getAttribute('data-fonction') || '';
  var GRAVES = [];
  try { GRAVES = JSON.parse(modele.getAttribute('data-graves') || '[]'); } catch (e) { GRAVES = []; }

  var ROBOTS = /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|lighthouse|pagespeed|preview|scrape/i;
  function lire(stock, cle) { try { return window[stock].getItem(cle); } catch (e) { return null; } }
  function sansMesure() {
    if (lire('localStorage', 'qc-no-track') === '1' || navigator.webdriver || ROBOTS.test(navigator.userAgent || '')) return true;
    try { return window.top !== window.self; } catch (e) { return true; }
  }
  function compter(quoi) {
    var cle = 'qc-' + quoi + '-' + PAGE;
    if (!FONCTION || sansMesure() || lire('sessionStorage', cle)) return;
    try { sessionStorage.setItem(cle, '1'); } catch (e) { return; }
    // Une requête simple : text/plain, aucun autre en-tête.
    try {
      fetch(FONCTION, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ action: 'vue', quoi: quoi, cle: PAGE }), keepalive: true }).catch(function () {});
    } catch (e) { /* rien */ }
  }

  function grave(resultat) {
    if (!GRAVES.length) return false;
    var texte = (resultat.textContent || '').replace(/[\u00a0\u202f]/g, ' ');
    return GRAVES.some(function (g) { return g && texte.indexOf(String(g).replace(/[\u00a0\u202f]/g, ' ')) >= 0; });
  }
  function poser(resultat) {
    if (!resultat || resultat.getAttribute('data-celib')) return;
    resultat.setAttribute('data-celib', '1');
    if (grave(resultat)) return;
    // Au rang de nos offres (qr-zone--produits) : sous le verdict et sous
    // « Et maintenant ? », avant le partage.
    var zone = document.createElement('div');
    zone.className = 'qr-zone qr-zone--produits';
    zone.appendChild(modele.content.cloneNode(true));
    var deja = resultat.querySelector('.qr-zone--produits');
    var apres = deja || resultat.querySelector('.qr-zone--resultat');
    if (apres && apres.parentNode) apres.insertAdjacentElement('afterend', zone);
    else resultat.insertAdjacentElement('afterend', zone);
    var lien = zone.querySelector('a[data-bilan-src]');
    if (lien) lien.addEventListener('click', function () { compter('celib_carte_clic'); });
    if (!('IntersectionObserver' in window)) return;
    var vu = new IntersectionObserver(function (entrees) {
      if (!entrees.some(function (e) { return e.isIntersecting; })) return;
      vu.disconnect();
      compter('celib_carte_vue');
    }, { threshold: 0.5 });
    vu.observe(zone);
  }
  function regarder(noeud) {
    if (!noeud || noeud.nodeType !== 1) return;
    if (noeud.classList && noeud.classList.contains('quiz-result-card')) { poser(noeud); return; }
    var c = noeud.querySelector && noeud.querySelector('.quiz-result-card');
    if (c) poser(c);
  }
  new MutationObserver(function (muts) {
    muts.forEach(function (m) { [].forEach.call(m.addedNodes, regarder); });
  }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll('.quiz-result-card').forEach(poser);
})();
