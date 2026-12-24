// Le rapport du « bilan célibataire » (24 décembre 2026) : le même système
// que le point sur ma relation (rapport-point.mjs) et que le rapport à deux
// (rapport.mjs, rapport.css, version adulte du 30 novembre 2026), pour
// l'écran une fois payé et pour le PDF (bilan/fabrique.mjs). Les classes
// propres au bilan célibataire commencent par `rcl-`.
//
// Le générateur du site le sert en /js/bilan-rapport-celib.js, sans les
// `import` ni les `export`, sous window.QCBilanRapportCelib. Rien ici ne
// touche au DOM : on rend une chaîne. Textes : {lang}/bilan-celib.json ;
// `{m|f}` s'accorde au genre de la personne, « cette personne » désigne
// celle qu'elle rencontrera, jamais « il » ou « elle ».

import * as C from './coeur.mjs';
import * as R from './rapport.mjs';

export const TEINTES_CELIB = {
  essentiel: 'violet', personne: 'rose', amour: 'nuit', envies: 'sarcelle', freins: 'aubergine',
  histoires: 'nuit', confiance: 'ambre', rencontres: 'sarcelle', plan: 'rose', methode: 'aubergine',
};
export const ILLUSTRATIONS_CELIB = {
  essentiel: 'boussole', personne: 'venn', amour: 'meteo', envies: 'phare', freins: 'ancre',
  histoires: 'livre', confiance: 'arrosoir', rencontres: 'chaises', plan: 'calendrier', methode: 'balance',
};

// d : { lang, finiLe, a: { prenom, genre, reponses } } ; TP : {lang}/bilan-celib.json
// o : { format: 'pdf' | 'ecran', couper: (texte) => texte, logo, mascotte... }
export function rapportCelibHtml(d, TP, o) {
  o = o || {};
  const lang = d.lang || 'fr';
  const format = o.format === 'pdf' ? 'pdf' : 'ecran';
  const couper = typeof o.couper === 'function' ? o.couper : (s) => s;
  const pc = (n) => n + (lang === 'nl' || lang === 'ja' ? '%' : '\u00a0%');
  const rep = (d.a && d.a.reponses) || {};
  const a = C.analyserCelib(rep);
  const serie = C.SERIES.celib;
  const genre = (d.a && d.a.genre) || null;
  const nom = (d.a && d.a.prenom) || '';
  const RT = TP.rapport || {};
  const perso = R.personnageDe(genre, 'rose');
  const logo = o.logo || R.LOGO;

  // ── Les textes ──
  const brut = (chemin) => {
    let x = RT;
    for (const p of chemin.split('.')) {
      if (x == null || typeof x !== 'object' || !(p in x)) return '';
      x = x[p];
    }
    return x == null ? '' : x;
  };
  const prepare = (s, vars) => R.remplir2(C.accorder(String(s == null ? '' : s), genre), vars || {});
  const txs = (s, vars) => R.esc(couper(R.insecables(prepare(s, vars), lang)));
  const tx = (chemin, vars) => txs(brut(chemin), vars);
  const liste = (chemin) => { const l = brut(chemin); return Array.isArray(l) ? l : []; };
  const q = (id) => (TP.questions && TP.questions[id]) || {};
  const reponseDe = (id) => (Number.isInteger(rep[id]) ? txs((q(id).o || [])[rep[id]]) : '');

  const numeroDe = (cle) => a.chapitres.indexOf(cle) + 1;
  function chapitre(cle, contenu, intro) {
    const teinte = TEINTES_CELIB[cle] || 'nuit';
    return '<section class="rap-chap rap-teinte--' + teinte + ' rpt-chap rap-chap--' + cle + '" data-chap="' + cle + '">'
      + '<div class="rpt-tete">'
      + '<header class="rap-ouv rap-ouv--' + teinte + '" data-chap="ouv-' + cle + '">'
      + '<div class="rap-ouv-texte"><p class="rap-ouv-num" aria-hidden="true">' + String(numeroDe(cle)).padStart(2, '0') + '</p>'
      + '<h2 class="rap-ouv-titre">' + tx('chapitres.' + cle) + '</h2>'
      + '<p class="rap-ouv-accroche">' + tx('ouvertures.' + cle) + '</p></div>'
      + R.illustration(ILLUSTRATIONS_CELIB[cle], 'rap-ouv-ill') + '</header>'
      + (intro ? '<p class="rap-chap-intro rpt-intro">' + intro + '</p>' : '') + '</div>'
      + '<div class="rap-chap-corps' + (intro ? ' rpt-corps--suite' : '') + '">' + contenu + '</div></section>';
  }
  const h3 = (t, espace) => '<h3 class="rap-h3' + (espace ? ' rap-h3--espace' : '') + '">' + t + '</h3>';
  const bloc = (titre, contenu, insecable) => '<div class="rap-bloc' + (insecable ? ' rap-bloc--insecable' : '') + '">' + h3(titre) + contenu + '</div>';
  const encadre = (titre, contenu, sorte) => '<div class="rap-encadre' + (sorte ? ' rap-encadre--' + sorte : '') + ' rcl-encadre">'
    + (titre ? '<p class="rap-encadre-titre">' + titre + '</p>' : '') + contenu + '</div>';
  const tag = (t, sorte) => '<span class="rap-tag rap-tag--' + sorte + '">' + t + '</span>';

  // ── La couverture ──
  const persoCouv = R.personnage(o, perso, 'repos');
  const couverture = '<section class="rap-couv rpt-couv" data-chap="couverture">'
    + '<div class="rap-couv-haut"><p class="rap-couv-marque"><img class="rap-couv-logo" src="' + R.esc(logo) + '" alt="" width="42" height="42"><span>Quiz Couple</span></p>'
    + '<p class="rap-couv-sur">' + tx('surtitre') + '</p></div>'
    + '<div class="rap-couv-corps">'
    + '<h1 class="rap-couv-noms rap-couv-noms--' + R.tailleCouverture(nom, '') + '"><span class="rap-couv-nom">' + R.esc(nom) + '</span></h1>'
    + '<div class="rpt-couv-etat"><p class="rpt-couv-etat-lib">' + tx('couverture.profil') + '</p>'
    + '<p class="rpt-couv-etat-titre">' + tx('profils.' + a.profil + '.titre') + '</p></div>'
    + '<p class="rap-couv-date">' + tx('couverture.date', { date: R.dateLongue(d.finiLe, lang) }) + '</p></div>'
    + '<div class="rap-couv-scene" aria-hidden="true">' + R.decorNuit('rap-couv')
    + (persoCouv ? '<div class="rap-couv-persos">' + persoCouv + '</div>' : '') + '</div>'
    + '<div class="rap-couv-pied"><p class="rap-couv-conf">' + tx('couverture.confidentiel') + '</p></div></section>';

  // ── L'essentiel ──
  const mesure = (cle, v) => '<div class="rap-barre rap-barre--' + (v >= 60 ? 'fort' : v >= 40 ? 'moyen' : 'faible') + ' rpt-mesure">'
    + '<div class="rap-barre-tete"><p class="rap-barre-nom">' + tx('essentiel.' + cle) + '</p><p class="rap-barre-val"><strong>' + pc(v) + '</strong></p></div>'
    + '<div class="rap-barre-piste"><span class="rap-barre-plein" style="width:' + v + '%"></span></div></div>';
  const top = a.freins.slice(0, 3);
  const essentiel = chapitre('essentiel',
    '<div class="rcl-profil"><p class="rap-score-lib">' + tx('essentiel.profil') + '</p>'
    + '<p class="rcl-profil-titre">' + tx('profils.' + a.profil + '.titre') + '</p>'
    + '<p class="rcl-profil-texte">' + tx('profils.' + a.profil + '.texte') + '</p></div>'
    + '<div class="rap-deux-cols rcl-deux">'
    + encadre(tx('essentiel.force'), '<p>' + tx('profils.' + a.profil + '.force') + '</p>', 'accord')
    + encadre(tx('essentiel.attention'), '<p>' + tx('profils.' + a.profil + '.attention') + '</p>', 'ecart') + '</div>'
    + '<div class="rcl-mesures">' + mesure('place', a.place) + mesure('confiance', a.confiance) + mesure('occasions', a.occasions) + '</div>'
    + bloc(tx('essentiel.freinsTitre'), top.length
      ? '<ol class="rap-conseils rpt-conseils">' + top.map((f) => '<li><span>' + tx('freins.textes.' + f.id + '.titre') + '</span></li>').join('') + '</ol>'
      : '<p>' + tx('essentiel.freinsAucun') + '</p>', true)
    + bloc(tx('essentiel.semainesTitre'), '<ol class="rap-conseils rpt-conseils">' + a.semaines.map((s) => '<li><span>' + tx('plan.semaines.' + s + '.titre') + '</span></li>').join('') + '</ol>', true),
    tx('essentiel.intro'));

  // ── La personne qui vous correspond ──
  const chapPersonne = chapitre('personne',
    h3(tx('personne.caractere'))
    + '<ul class="rap-puces rap-puces--accord rcl-traits">' + a.traits.map((t) => '<li>' + tx('personne.traits.' + t.id + t.pole) + '</li>').join('') + '</ul>'
    + h3(tx('personne.besoinsTitre'), true)
    + '<div class="rpt-besoins">' + a.besoins.map((b) => '<div class="rap-etat rpt-besoin rap-etat--ok">'
      + '<div class="rap-etat-tete"><p class="rap-etat-titre">' + tx('personne.besoins.' + b + '.nom') + '</p></div>'
      + '<p class="rpt-besoin-texte rcl-texte">' + tx('personne.besoins.' + b + '.texte') + '</p>'
      + '<p class="rcl-question"><span class="rcl-question-lib">' + tx('personne.question') + '</span> ' + tx('personne.besoins.' + b + '.question') + '</p></div>').join('') + '</div>'
    + encadre(tx('personne.preuve'), '<p>' + tx('personne.preuves.' + a.preuve) + '</p>', 'accord')
    + '<div class="rap-bloc rcl-stops">' + '<div class="rcl-tete">' + h3(tx('personne.stopsTitre')) + '<p>' + tx('personne.stopsIntro') + '</p></div>'
    + a.stops.map((s) => '<div class="rap-etat rap-etat--ecart"><p class="rap-etat-titre">' + tx('personne.stops.' + s + '.nom') + '</p>'
      + '<p class="rpt-signal-texte">' + tx('personne.stops.' + s + '.texte') + '</p></div>').join('') + '</div>'
    + encadre(tx('personne.enfantsTitre'), '<p>' + tx('personne.enfants.' + a.enfants) + '</p>')
    + encadre(tx('personne.veriteTitre'), '<p>' + tx('personne.verite') + '</p>', 'doux'),
    tx('personne.intro'));

  // ── Votre façon d'aimer : le plan à deux axes du point ──
  const px = 30 + a.attachement.evitement * 2.4;
  const py = 270 - a.attachement.anxiete * 2.4;
  const st = a.attachement.style;
  const quad = (cle, x, y) => {
    const t = prepare(brut('amour.quadrants.' + cle));
    const lignes = t.length > 12 && t.includes('-') ? [t.slice(0, t.indexOf('-') + 1), t.slice(t.indexOf('-') + 1)] : [t];
    return '<text x="' + x + '" y="' + (y - (lignes.length - 1) * 7) + '" text-anchor="middle" class="rpt-plan-quad' + (st === cle ? ' rpt-plan-quad--on' : '') + '">'
      + lignes.map((l, i) => '<tspan x="' + x + '" dy="' + (i ? 14 : 0) + '">' + R.esc(l) + '</tspan>').join('') + '</text>';
  };
  const plan2d = '<figure class="rpt-plan2d" role="img" aria-label="' + R.esc(prepare(brut('styles.' + st + '.titre'))) + '">'
    + '<p class="rpt-plan2d-axe rpt-plan2d-axe--y">' + tx('amour.axes.anxiete') + '</p><svg viewBox="0 0 300 300" aria-hidden="true">'
    + [['anxieux', 30, 30], ['craintif', 150, 30], ['secure', 30, 150], ['evitant', 150, 150]].map(([z, x, y]) => '<rect x="' + x + '" y="' + y + '" width="120" height="120" class="rpt-plan-zone rpt-plan-zone--' + z + '"/>').join('')
    + '<line x1="30" y1="150" x2="270" y2="150" class="rpt-plan-milieu"/><line x1="150" y1="30" x2="150" y2="270" class="rpt-plan-milieu"/>'
    + '<line x1="30" y1="270" x2="30" y2="20" class="rpt-plan-axe"/><polygon points="24,22 30,10 36,22" class="rpt-plan-pointe"/>'
    + '<line x1="30" y1="270" x2="280" y2="270" class="rpt-plan-axe"/><polygon points="278,264 290,270 278,276" class="rpt-plan-pointe"/>'
    + quad('anxieux', 90, 54) + quad('craintif', 210, 54) + quad('secure', 90, 254) + quad('evitant', 210, 254)
    + '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="11" class="rpt-plan-point"/>'
    + '</svg><p class="rpt-plan2d-axe rpt-plan2d-axe--x">' + tx('amour.axes.evitement') + '</p></figure>';
  const chapAmour = chapitre('amour',
    '<div class="rpt-attachement">' + plan2d + '<div><p class="rap-score-lib">' + tx('essentiel.attachement') + '</p>'
    + '<p class="rap-score-titre">' + tx('styles.' + st + '.titre') + '</p><p class="rap-score-desc">' + tx('styles.' + st + '.texte') + '</p></div></div>'
    + '<div class="rap-deux-cols rcl-deux">' + encadre(tx('amour.avec'), '<p>' + tx('styles.' + st + '.avec') + '</p>', 'accord')
    + encadre(tx('amour.piege'), '<p>' + tx('styles.' + st + '.piege') + '</p>', 'ecart') + '</div>'
    + '<div class="rap-texte rpt-texte"><p>' + tx('amour.pasEtiquette') + '</p><p class="rap-aide">' + tx('amour.source') + '</p></div>',
    tx('amour.intro'));

  // ── Ce que vous voulez ──
  const chapEnvies = chapitre('envies',
    '<div class="rcl-profil"><p class="rap-score-lib">' + tx('envies.veut') + '</p><p class="rcl-profil-titre">' + tx('envies.textes.' + a.envie + '.titre') + '</p>'
    + '<p class="rcl-profil-texte">' + tx('envies.textes.' + a.envie + '.texte') + '</p></div>'
    + (a.ecart ? encadre(tx('envies.ecartTitre'), '<p>' + tx('envies.ecarts.' + a.ecart) + '</p>', 'ecart')
      : encadre(tx('envies.accordTitre'), '<p>' + tx('envies.accord') + '</p>', 'accord'))
    + encadre(tx('envies.pourquoiTitre'), '<p>' + txs(liste('envies.pourquoi')[rep.ce5 || 0]) + '</p>')
    + bloc(tx('envies.questionsTitre'), '<ol class="rap-conseils">' + liste('envies.questions').map((t) => '<li><span>' + txs(t) + '</span></li>').join('') + '</ol>', true),
    tx('envies.intro'));

  // ── Ce qui vous freine ──
  const QUESTION_FREIN = { occasions: 'cf1', timidite: 'cf2', signaux: 'cf3', exigence: 'cf4', passe: 'cf5', engagement: 'cf6', choix: 'cf7', disponibilite: 'cf8', applis: 'cf9' };
  // La réponse citée sous un frein : celle qui l'a déclenché. La confiance,
  // la solitude et l'engagement (par l'attachement) viennent de plusieurs
  // réponses : on n'en cite une que si elle pèse vraiment.
  const citee = (f) => {
    const id = QUESTION_FREIN[f.id];
    return id && rep[id] >= 2 ? '<p class="rcl-reponse"><span class="rcl-question-lib">' + tx('freins.reponse') + '</span> ' + reponseDe(id) + '</p>' : '';
  };
  const chapFreins = chapitre('freins',
    (a.freins.length ? a.freins.slice(0, 4).map((f, i) => '<div class="rap-carte rpt-sujet rcl-frein"><div class="rap-carte-corps">'
      + '<div class="rap-carte-tete--num"><p class="rap-carte-num">' + (i + 1) + '</p><div><p class="rap-carte-titre">' + tx('freins.textes.' + f.id + '.titre') + '</p>'
      + '<p class="rap-tags">' + tag(txs(liste('freins.forces')[f.valeur]), f.valeur === 3 ? 'faible' : 'moyen') + '</p></div></div>'
      + citee(f) + '<p class="rpt-sujet-texte">' + tx('freins.textes.' + f.id + '.texte') + '</p>'
      + '<p class="rcl-aide-titre">' + tx('freins.aide') + '</p><ul class="rap-puces rap-puces--accord">' + liste('freins.textes.' + f.id + '.aide').map((t) => '<li>' + txs(t) + '</li>').join('') + '</ul></div></div>').join('')
      : encadre('', '<p>' + tx('freins.aucun') + '</p>', 'accord'))
    + (a.freins.length > 4 ? bloc(tx('freins.autresTitre'), '<ul class="rap-puces">' + a.freins.slice(4).map((f) => '<li><strong>' + tx('freins.textes.' + f.id + '.court') + '</strong></li>').join('') + '</ul>', true) : '')
    + (a.libres.length ? bloc(tx('freins.libresTitre'), '<ul class="rap-puces rap-puces--accord rcl-libres">' + a.libres.map((id) => '<li>' + tx('freins.textes.' + id + '.court') + '</li>').join('') + '</ul>', true) : ''),
    tx('freins.intro'));

  // ── Ce qui se répète ──
  const chapHistoires = !a.chapitres.includes('histoires') ? '' : chapitre('histoires',
    '<div class="rcl-profil"><p class="rcl-profil-titre">' + tx('histoires.textes.' + a.histoire + '.titre') + '</p>'
    + '<p class="rcl-profil-texte">' + tx('histoires.textes.' + a.histoire + '.texte') + '</p></div>'
    + encadre(tx('histoires.sortir'), '<p>' + tx('histoires.textes.' + a.histoire + '.sortir') + '</p>', 'accord')
    + (a.tournerLaPage ? '<div class="rap-bloc">' + '<div class="rcl-tete">' + h3(tx('histoires.pageTitre')) + '<p>' + tx('histoires.pageIntro') + '</p></div>'
      + '<ol class="rap-conseils">' + liste('histoires.page').map((t) => '<li><span>' + txs(t) + '</span></li>').join('') + '</ol></div>' : ''),
    tx('histoires.intro'));

  // ── La confiance en vous ──
  const bande = a.confiance >= 67 ? 'haut' : a.confiance >= 45 ? 'milieu' : 'bas';
  const chapConfiance = chapitre('confiance',
    '<div class="rap-score rpt-score">' + R.anneau(a.confiance, 'climat', prepare(brut('essentiel.confiance')))
    + '<div class="rap-score-texte"><p class="rap-score-lib">' + tx('essentiel.confiance') + '</p><p class="rap-score-titre">' + tx('confiance.bandes.' + bande + '.titre') + '</p>'
    + '<p class="rap-score-desc">' + tx('confiance.bandes.' + bande + '.texte') + '</p></div></div>'
    + '<ul class="rpt-lignes">' + ['cg1', 'cg2', 'cg3', 'cg4', 'cg5'].map((id) => '<li class="rpt-ligne"><p class="rpt-ligne-q">' + txs(q(id).court) + '</p><p class="rpt-ligne-r">' + reponseDe(id) + '</p>'
      + '<p class="rpt-ligne-m">' + (rep[id] >= 2 ? tag(txs(liste('freins.forces')[2]), 'faible') : tag('✓', 'fort')) + '</p></li>').join('') + '</ul>'
    + h3(tx('confiance.exercicesTitre'), true)
    + liste('confiance.exercices').map((e, i) => '<div class="rap-carte rpt-sujet"><div class="rap-carte-corps"><div class="rap-carte-tete--num"><p class="rap-carte-num">' + (i + 1) + '</p><p class="rap-carte-titre">' + txs(e.titre) + '</p></div>'
      + '<p class="rpt-sujet-texte">' + txs(e.texte) + '</p></div></div>').join(''),
    tx('confiance.intro'));

  // ── Rencontrer quelqu'un ──
  const chapRencontres = chapitre('rencontres',
    h3(tx(a.lieux.length > 1 ? 'rencontres.lieuxTitre' : 'rencontres.lieuTitre'))
    + a.lieux.map((l) => '<div class="rap-etat rap-etat--ok"><p class="rap-etat-titre">' + tx('rencontres.lieux.' + l + '.titre') + '</p><p class="rpt-signal-texte">' + tx('rencontres.lieux.' + l + '.texte') + '</p></div>').join('')
    + encadre(tx('rencontres.tempsTitre'), '<p>' + txs(liste('rencontres.temps')[a.temps]) + '</p><p>' + tx('rencontres.ages.' + a.age) + '</p>', 'accord')
    + '<div class="rap-bloc"><div class="rcl-tete">' + h3(tx('rencontres.messagesTitre')) + '<p>' + tx('rencontres.messagesIntro') + '</p></div>'
    + '<div class="rcl-messages">' + liste('rencontres.messages').map((m) => '<div class="rcl-message"><p class="rcl-message-titre">' + txs(m.titre) + '</p>'
      + (m.textes || []).map((t) => '<p class="rcl-bulle">' + txs(t) + '</p>').join('') + '</div>').join('') + '</div></div>'
    + bloc(tx('rencontres.rdvTitre'), '<ol class="rap-conseils">' + liste('rencontres.rdv').map((t) => '<li><span>' + txs(t) + '</span></li>').join('') + '</ol>'),
    tx('rencontres.intro'));

  // ── Le plan ──
  const chapPlan = chapitre('plan',
    a.semaines.map((s, i) => '<div class="rcl-semaine"><p class="rcl-semaine-n">' + tx('plan.semaine', { n: i + 1 }) + '</p>'
      + '<p class="rap-carte-titre">' + tx('plan.semaines.' + s + '.titre') + '</p>'
      + '<p class="rcl-but"><span class="rcl-question-lib">' + tx('plan.but') + '</span> ' + tx('plan.semaines.' + s + '.but') + '</p>'
      + '<ul class="rcl-cases">' + liste('plan.semaines.' + s + '.actions').map((t) => '<li><span class="rcl-case" aria-hidden="true"></span><span>' + txs(t) + '</span></li>').join('') + '</ul></div>').join('')
    + encadre(tx('plan.siAlorsTitre'), '<p>' + tx('plan.siAlors') + '</p>', 'doux'),
    tx('plan.intro'));

  // ── La méthode ──
  const chapMethode = chapitre('methode',
    '<ul class="rap-puces">' + liste('methode.sources').map((t) => '<li>' + txs(t) + '</li>').join('') + '</ul>'
    + encadre('', '<p>' + tx('methode.avertissement') + '</p><p>' + tx('methode.confidentialite') + '</p>', 'doux'),
    tx('methode.intro'));

  const parCle = {
    essentiel, personne: chapPersonne, amour: chapAmour, envies: chapEnvies, freins: chapFreins, histoires: chapHistoires,
    confiance: chapConfiance, rencontres: chapRencontres, plan: chapPlan, methode: chapMethode,
  };
  const corps = R.DEFS + couverture + a.chapitres.map((c) => parCle[c] || '').join('')
    + R.quatrieme(o, R.personnage(o, perso, 'dos'), logo, brut('dos') ? tx('dos') : '');
  const html = '<div class="rap rap--' + format + ' rap--solo rap--point rap--celib" lang="' + R.esc(lang) + '">' + (R.sansEspaceJa ? R.sansEspaceJa(corps, lang) : corps) + '</div>';
  return { html, analyse: a, chapitres: ['couverture', ...a.chapitres], serie: serie.total };
}

export function styleDePageCelib(TP) {
  return R.styleDePage({ rapport: { pied: (TP && TP.rapport && TP.rapport.pied) || '' } });
}
