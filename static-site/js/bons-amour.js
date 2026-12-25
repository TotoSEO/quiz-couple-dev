/* Bons pour amoureux (25 décembre 2026) : on choisit ses bons, on les imprime
   (huit par feuille A4) ou on en envoie un par lien. Le bon envoyé voyage dans le
   fragment de l'adresse (#bon=), que la page retire dès qu'elle l'a lu ; rien ne
   part au serveur. Racine #ba-outil, données dans window.__QC_BONS (gabarit
   bons-amour.ejs). */
(function () {
  'use strict';
  var racine = document.getElementById('ba-outil'), D = window.__QC_BONS;
  if (!racine || !D) return;
  var T = D.t, LANG = document.documentElement.lang.slice(0, 2);
  var COULEURS = ['rose', 'violet', 'menthe'];
  var etat = { de: '', pour: '', couleur: 'rose', choisis: [0, 1, 2, 3, 6, 9, 12, 27], perso: [] };
  var $ = function (s, r) { return (r || racine).querySelector(s); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(b, c, h) { var e = document.createElement(b); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; }
  function propre(s, n) { return String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
  function dit(t, v) { Object.keys(v || {}).forEach(function (k) { t = t.split('{{' + k + '}}').join(v[k]); }); return t; }
  function ga(n, i) { try { if (window.gtag) window.gtag('event', n, i || {}); } catch (e) {} }
  function perso(qui, pose, w) { var M = window.QCMascottes || window; try { return M.mascotte ? M.mascotte(qui, Object.assign({ largeur: w }, (window.POSES_MASCOTTES || {})[pose] || {})) : ''; } catch (e) { return ''; } }

  /* Un bon : le talon à gauche (le dessin), le texte, de qui et pour qui. */
  function bon(b, o) {
    o = o || etat;
    return '<article class="ba-bon ba-bon--' + o.couleur + '"><span class="ba-bon-talon" aria-hidden="true">' + b.e + '</span><div class="ba-bon-corps">' +
      '<p class="ba-bon-sur">' + esc(T.bonPour) + '</p><p class="ba-bon-texte">' + esc(b.t) + '</p>' +
      '<p class="ba-bon-noms"><span>' + esc(T.de) + ' <b>' + (esc(o.de) || '&nbsp;') + '</b></span><span>' + esc(T.pour) + ' <b>' + (esc(o.pour) || '&nbsp;') + '</b></span></p></div></article>';
  }
  function liste() { return etat.choisis.map(function (i) { return D.bons[i]; }).concat(etat.perso); }

  /* ── L'adresse d'un bon envoyé ── */
  function code(b, o) {
    var i = D.bons.indexOf(b);
    return [i >= 0 ? String(i) : 'x' + b.t, o.de, o.pour, COULEURS.indexOf(o.couleur)].map(function (x) { return encodeURIComponent(x).replace(/~/g, '%7E'); }).join('~');
  }
  function lire() {
    var brut = location.hash.replace(/^#/, ''), garde = null;
    try { garde = sessionStorage.getItem('qc-bon'); } catch (e) {}
    if (/^bon=/.test(brut)) { try { sessionStorage.setItem('qc-bon', brut); history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} } else if (garde) brut = garde; else return null;
    var m = brut.slice(4).split('~'); if (m.length !== 4) return null;
    try { m = m.map(decodeURIComponent); } catch (e) { return null; }
    var b = /^\d{1,2}$/.test(m[0]) ? D.bons[+m[0]] : m[0].charAt(0) === 'x' && propre(m[0].slice(1), 60) ? { e: '💝', t: propre(m[0].slice(1), 60) } : null;
    return b ? { b: b, de: propre(m[1], 20), pour: propre(m[2], 20), couleur: COULEURS[+m[3]] || 'rose' } : null;
  }

  /* ── Choisir ── */
  function dessine() {
    var n = liste().length;
    racine.className = 'ba-outil ba-outil--' + etat.couleur;
    $('.ba-apercu').innerHTML = bon(liste()[0] || D.bons[0]);
    $('.ba-compte').textContent = dit(n > 1 ? T.compteN : T.compte1, { n: n });
    $('.ba-imprimer').disabled = $('.ba-envoyer').disabled = !n;
  }
  function monte() {
    racine.innerHTML = '<div class="ba-reglages"><label class="ba-champ"><span>' + esc(T.de) + '</span><input type="text" maxlength="20" class="ba-de" autocomplete="given-name" placeholder="' + esc(T.dePlace) + '"></label>' +
      '<label class="ba-champ"><span>' + esc(T.pour) + '</span><input type="text" maxlength="20" class="ba-pour" autocomplete="off" placeholder="' + esc(T.pourPlace) + '"></label>' +
      '<div class="ba-couleurs" role="group" aria-label="' + esc(T.couleur) + '">' + COULEURS.map(function (c) { return '<button type="button" class="ba-couleur ba-couleur--' + c + '" data-c="' + c + '" aria-label="' + esc(T['c_' + c]) + '" aria-pressed="' + (c === etat.couleur) + '"></button>'; }).join('') + '</div></div>' +
      '<div class="ba-apercu"></div><p class="ba-compte" aria-live="polite"></p>' +
      '<div class="ba-actions"><button type="button" class="btn btn-cta btn-gradient ba-imprimer">🖨️ ' + esc(T.imprimer) + '</button><button type="button" class="btn btn-outline ba-envoyer">💌 ' + esc(T.envoyer) + '</button></div>' +
      '<h2 class="ba-titre">' + esc(T.choisir) + '</h2><div class="ba-grille">' + D.bons.map(function (b, i) {
        return '<button type="button" class="ba-choix" data-i="' + i + '" aria-pressed="' + (etat.choisis.indexOf(i) >= 0) + '"><span aria-hidden="true">' + b.e + '</span>' + esc(b.t) + '</button>';
      }).join('') + '</div><form class="ba-libre"><input type="text" maxlength="60" aria-label="' + esc(T.libre) + '" placeholder="' + esc(T.librePlace) + '"><button type="submit" class="btn btn-outline">' + esc(T.ajouter) + '</button></form>';
    ['de', 'pour'].forEach(function (k) {
      var c = $('.ba-' + k); c.value = etat[k];
      c.addEventListener('input', function () { etat[k] = propre(c.value, 20); dessine(); });
    });
    racine.querySelectorAll('.ba-couleur').forEach(function (b) {
      b.addEventListener('click', function () { etat.couleur = b.dataset.c; racine.querySelectorAll('.ba-couleur').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); dessine(); });
    });
    racine.querySelectorAll('.ba-choix').forEach(brancheChoix);
    $('.ba-libre').addEventListener('submit', function (e) {
      e.preventDefault();
      var c = $('.ba-libre input'), t = propre(c.value, 60);
      if (!t) { c.focus(); return; }
      var b = { e: '💝', t: t }; etat.perso.push(b); c.value = '';
      var n = el('button', 'ba-choix', '<span aria-hidden="true">💝</span>' + esc(t)); n.type = 'button'; n.setAttribute('aria-pressed', 'true');
      n.addEventListener('click', function () { var on = etat.perso.indexOf(b); if (on >= 0) etat.perso.splice(on, 1); else etat.perso.push(b); n.setAttribute('aria-pressed', on < 0); dessine(); });
      $('.ba-grille').appendChild(n); dessine();
    });
    $('.ba-imprimer').addEventListener('click', imprime);
    $('.ba-envoyer').addEventListener('click', ouvreEnvoi);
    dessine();
  }
  function brancheChoix(b) {
    b.addEventListener('click', function () {
      var i = +b.dataset.i, k = etat.choisis.indexOf(i);
      if (k >= 0) etat.choisis.splice(k, 1); else { etat.choisis.push(i); etat.choisis.sort(function (x, y) { return x - y; }); }
      b.setAttribute('aria-pressed', k < 0);
      dessine();
    });
  }

  /* ── Imprimer : huit bons par feuille, à découper sur les pointillés ── */
  function imprime() {
    var f = document.getElementById('ba-feuilles') || document.body.appendChild(el('div')); f.id = 'ba-feuilles';
    f.setAttribute('aria-hidden', 'true');
    var l = liste(), pages = [];
    for (var i = 0; i < l.length; i += 8) pages.push('<div class="ba-page">' + l.slice(i, i + 8).map(function (b) { return bon(b); }).join('') + '</div>');
    f.innerHTML = pages.join('');
    fini(); ga('bons_imprimes', { bons: l.length });
    window.print();
  }
  function fini() { racine.setAttribute('data-quiz-done', '1'); }

  /* ── Envoyer un bon ── */
  function ouvreEnvoi() {
    var l = liste(), choisi = l[0];
    var d = el('dialog', 'ba-dialogue', '<h2>' + esc(T.lequel) + '</h2><div class="ba-lequel">' + l.map(function (b, i) { return '<button type="button" data-k="' + i + '" aria-pressed="' + (!i) + '"><span aria-hidden="true">' + b.e + '</span>' + esc(b.t) + '</button>'; }).join('') + '</div><div class="ba-envois"></div><button type="button" class="ba-fermer" aria-label="' + esc(T.fermer) + '">×</button>');
    function envois() {
      var lien = location.origin + location.pathname + '#bon=' + code(choisi, etat);
      var texte = dit(etat.pour ? T.messageNom : T.message, { pour: etat.pour }), complet = texte + '\n' + lien, z = $('.ba-envois', d);
      z.innerHTML = '';
      var a = el('a', 'btn mc-envoi mc-envoi--' + (D.line ? 'line' : 'wa'), esc(dit(T.sur, { app: D.line ? 'LINE' : 'WhatsApp' })));
      a.href = (D.line ? 'https://line.me/R/share?text=' : 'https://wa.me/?text=') + encodeURIComponent(complet); a.target = '_blank'; a.rel = 'noopener';
      a.addEventListener('click', function () { fini(); ga('bon_envoye', { par: 'messagerie' }); });
      var c = el('button', 'btn btn-outline mc-envoi', esc(T.copier)); c.type = 'button';
      c.addEventListener('click', function () { fini(); ga('bon_envoye', { par: 'copie' }); (navigator.clipboard ? navigator.clipboard.writeText(complet) : Promise.reject()).then(function () { c.textContent = T.copie; }, function () { window.prompt(T.copier, lien); }); });
      z.appendChild(a); z.appendChild(c);
      if (navigator.share) { var p = el('button', 'btn btn-outline mc-envoi', esc(T.partager)); p.type = 'button'; p.addEventListener('click', function () { fini(); ga('bon_envoye', { par: 'partage' }); navigator.share({ text: texte, url: lien }).catch(function () {}); }); z.appendChild(p); }
    }
    d.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { choisi = l[+b.dataset.k]; d.querySelectorAll('[data-k]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); envois(); }); });
    $('.ba-fermer', d).addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); envois(); d.showModal();
  }

  /* ── Recevoir : une enveloppe à ouvrir, puis le bon ── */
  function recu(r) {
    ga('bon_ouvert');
    racine.className = 'ba-outil ba-outil--' + r.couleur + ' ba-recu';
    racine.innerHTML = '<h2 class="ba-recu-titre">' + esc(dit(r.de ? T.recuNom : T.recu, { de: r.de })) + '</h2><button type="button" class="ba-enveloppe"><span class="ba-rabat" aria-hidden="true"></span><span class="ba-coeur" aria-hidden="true">💗</span><span class="ba-ouvrir">' + esc(T.ouvrir) + '</span></button>';
    $('.ba-enveloppe').addEventListener('click', function () {
      var env = this; env.classList.add('est-ouverte');
      setTimeout(function () {
        racine.innerHTML = '<h2 class="ba-recu-titre">' + esc(dit(r.de ? T.recuNom : T.recu, { de: r.de })) + '</h2><div class="ba-apercu ba-apercu--recu">' + bon(r.b, r) + '</div>' +
          '<div class="ba-actions"><button type="button" class="btn btn-cta btn-gradient ba-mien">' + esc(r.de ? dit(T.mienNom, { de: r.de }) : T.mien) + '</button></div><p class="ba-note">' + esc(T.valable) + '</p>';
        fini();
        $('.ba-mien').addEventListener('click', function () { try { sessionStorage.removeItem('qc-bon'); } catch (e) {} etat.de = r.pour; etat.pour = r.de; monte(); racine.scrollIntoView({ block: 'start' }); });
      }, 620);
    });
  }
  var r = lire();
  if (r) recu(r); else monte();
})();
