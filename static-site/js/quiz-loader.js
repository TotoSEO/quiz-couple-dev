/**
 * Universal Quiz Loader - auto-initializes quiz engine based on data attributes
 * Reads data-quiz and data-lang from #quiz-engine element
 * Maps each quiz type to its correct engine, pool size, and mechanics
 * Handles multiple gd.json key patterns across languages (FR base + non-FR variants)
 */
(function() {
  'use strict';

  var container = document.getElementById('quiz-engine');
  if (!container) return;

  var quizType = container.dataset.quiz;
  var lang = container.dataset.lang || 'fr';
  if (!quizType) return;

  // ─── Quiz Configuration ───────────────────────────────────
  // Each quiz has: prefix (gd.json key), engine type, totalQ, pool size
  // textOnly: true means no per-question options (knowledge, most, funny)
  var QUIZ_CONFIG = {
    // ── Solo scoring (single player, points-based) ──
    // Le test toxique a son propre pool depuis toujours en EN, ES, DE et IT ;
    // il n'etait branche nulle part et les cinq langues retombaient sur la
    // serie 'divorce', ce qui publiait deux pages aux memes 25 questions.
    // Planchers : une seule de ces reponses porte le resultat au moins au
    // palier indique, quel que soit le reste du test. Sans eux, quelqu'un qui
    // declarait marcher sur des oeufs tout le temps, redouter les reactions de
    // l'autre et voir sa vulnerabilite retournee contre lui, en repondant
    // sainement aux vingt et une autres questions, obtenait 60 points sur 310,
    // soit 19 %, et lisait « relation globalement saine ». Les quatre reponses
    // qui decrivent la peur ou la cruaute deliberee portent au palier 4, le
    // seul dont le texte donne le numero d'urgence.
    'toxic':          { prefix: 'toxic', engine: 'solo', calmeDes: 2, sansOffreDes: 4, totalQ: 25, pool: 25, quizType: 'toxic', ascending: true, resultPrefix: 'toxic',
                        planchers: [
                          { q: 5,  o: 'd', palier: 4 },   // la vulnerabilite retournee contre soi, souvent et sciemment
                          { q: 2,  o: 'd', palier: 4 },   // modifier son comportement presque tout le temps pour eviter une reaction
                          { q: 18, o: 'd', palier: 4 },   // marcher sur des oeufs tout le temps
                          { q: 21, o: 'd', palier: 4 },   // redouter une reaction tres souvent
                          { q: 13, o: 'd', palier: 3 },   // le silence utilise comme punition, systematiquement
                          { q: 19, o: 'd', palier: 3 },   // s'etre eloigne de ses proches presque completement
                          { q: 10, o: 'd', palier: 3 },   // se vivre comme « le probleme » du couple en permanence
                          { q: 16, o: 'd', palier: 3 },   // estime de soi nettement chutee
                          { q: 23, o: 'd', palier: 3 }    // rester par peur, culpabilite ou espoir
                        ] },
    'pervers':        { prefix: 'pervers', engine: 'solo', calmeDes: 2, totalQ: 20, pool: 20, quizType: 'pervers', ascending: true, resultPrefix: 'pervers' },
    // Fin de couple : 24 questions dont la première ne sert qu'à situer la
    // relation. Les 23 autres n'ont pas le même poids, le barème est donc
    // écrit à la main dans gd.json plutôt que déduit du rang des réponses.
    'fin-couple':     { prefix: 'finCouple', engine: 'solo', calmeDes: 2, totalQ: 24, pool: 24, quizType: 'fin-couple', ascending: true, ptsExplicites: true },
    // Amour ou amitié : le score monte vers l'amour. Les signaux forts
    // (l'envie d'embrasser, la jalousie des rencards) pèsent bien plus que
    // ce qui est commun aux deux liens, d'où le barème explicite.
    'amour-amitie':   { prefix: 'amourAmitie', engine: 'solo', totalQ: 20, pool: 20, quizType: 'amour-amitie', ascending: true, ptsExplicites: true },
    'amour-habitude': { prefix: 'habitude', engine: 'solo', calmeDes: 3, totalQ: 20, pool: 20, quizType: 'amour-habitude', ascending: true, resultPrefix: 'habitude' },
    // Memes planchers ici, et pour la meme raison : « j'ai peur de lui/elle »
    // avec des reponses saines partout ailleurs donnait 15 points sur 150 et le
    // verdict le plus rassurant des quatre. Les deux questions de securite sont
    // marquees s: true dans SOLO_BAREME pour que le tirage de quinze questions
    // sur vingt-cinq les pose toutes les deux, au lieu d'en choisir une.
    'divorce':        { prefix: 'divorce', engine: 'solo', calmeDes: 1, sansOffreDes: 4, totalQ: 15, pool: 25, quizType: 'divorce', hasSkip: true, ascending: true,
                        planchers: [
                          { q: 6,  o: 'd', palier: 4 },   // violences subies regulierement
                          { q: 6,  o: 'c', palier: 4 },   // violences subies occasionnellement
                          { q: 5,  o: 'd', palier: 4 },   // « oui, j'ai peur de lui/elle »
                          { q: 6,  o: 'b', palier: 3 },   // « peut-etre, je ne sais pas si ca compte vraiment »
                          { q: 5,  o: 'c', palier: 3 },   // marcher sur des oeufs souvent
                          { q: 21, o: 'd', palier: 3 },   // ne plus se reconnaitre dans la relation
                          { q: 17, o: 'd', palier: 3 }    // epuise, deprime, ou en perte de sens
                        ] },
    // 20 questions tirees parmi 30 depuis le 7 octobre 2026 : a 30, un tiers
    // seulement allait au bout (admin, septembre 2026). La reprise locale est
    // retiree avec : un tirage different a chaque visite ne se reprend pas.
    'mariage':        { prefix: 'marriage', engine: 'solo', totalQ: 20, pool: 30, hasSkip: true },

    // ── Duo with gender (2 players + gender selection, answer matching) ──
    // Test de couple : pool 'testerC' qui lui est propre dans les 5 langues,
    // distinct du pool 'couple' que le quiz sain utilise en repli francais.
    // Les 33 questions mesurent la solidite (jalons franchis, epreuves
    // traversees, projection, ancrage) et portent chacune un poids.
    'tester-couple':  { modesGrand: true, modes: [
      // SOLO : le couple repond ensemble, une seule serie de reponses, donc
      // ni prenoms ni genre a saisir et une note unique a l'arrivee.
      { id: 'solo', emoji: '💑', prefix: 'testerC', engine: 'duo-match', totalQ: 20, pool: 33,
        useScoring: true, stratifie: true, modeSolo: true },
      // DUO : chacun repond aux memes questions a tour de role, deux notes
      // individuelles et leur moyenne.
      { id: 'duo',  emoji: '👥', prefix: 'testerC', engine: 'duo-match', totalQ: 20, pool: 33,
        useScoring: true, stratifie: true, needsGender: true, distance: true }
    ] },
    'common-points':  { prefix: 'commonPoints', engine: 'duo-match', totalQ: 20, pool: 153, needsGender: true, distance: true },

    // ── Test âme sœur : un indice, un verdict tiré de la forme du profil ──
    // Trois portes d'entrée sur la même page : seul sur un prénom saisi, à deux
    // en répondant chacun, ou célibataire pour le portrait de qui vous irait.
    // Charge mentale : deux modes. En solo une personne decrit la repartition
    // telle qu'elle la voit ; en duo les deux repondent et l'ecart entre leurs
    // reponses devient la moitie du resultat.
    // textOnly : les vingt taches n'ont pas d'options ecrites dans gd.json, le
    // moteur pose lui-meme les cinq crans de l'axe avec les prenoms saisis.
    // Sans ce drapeau le chargeur cherchait des options inexistantes, ne
    // trouvait aucune question et affichait « le contenu met du temps a
    // charger » sur une page dont les donnees etaient pourtant la.
    'charge-mentale': { modesGrand: true, modes: [
      { id: 'solo', emoji: '🧠', prefix: 'chargeMentale', engine: 'chargeMentale',
        totalQ: 20, pool: 20, textOnly: true },
      { id: 'duo',  emoji: '👥', prefix: 'chargeMentale', engine: 'chargeMentale',
        totalQ: 20, pool: 20, textOnly: true, duo: true, distance: true }
    ] },

    'ame-soeur':      { modesGrand: true, modes: [
      { id: 'solo', emoji: '💫', prefix: 'ameSoeur', engine: 'piliers',
        totalQ: 20, pool: 24, ascending: true },
      { id: 'duo',  emoji: '👥', prefix: 'ameSoeur', engine: 'piliers',
        totalQ: 20, pool: 24, ascending: true, duo: true, distance: true },
      { id: 'celib', emoji: '🧭', prefix: 'ameSoeurPortrait', engine: 'profile',
        typologie: 'ameSoeurPortrait', totalQ: 20, pool: 20,
        categoryMap: { a: 'ancrage', b: 'elan', c: 'parole', d: 'presence' } }
    ] },

    // ── Love compatibility (2 players, matching = alignment % on core dimensions) ──
    'compatibilite':  { prefix: 'compatibilite', engine: 'duo-match', totalQ: 20, pool: 20, needsGender: true, resultSet: 'compat', distance: true },

    // ── Healthy quiz (2 players + gender, weighted scoring) ──
    'sain':           { prefix: 'healthy', engine: 'healthy', totalQ: 20, pool: 78, needsGender: true, distance: true },

    // ── Test a distance : en solo, et c'est le fond du sujet ────────────
    // Il se jouait a deux sur le meme telephone, avec un relais « passez le
    // telephone » entre chaque reponse : quarante ecrans de question et une
    // minute d'attente forcee, pour un test dont le sujet garantit que les
    // deux personnes ne sont pas dans la meme piece. Dix-huit parties
    // lancees, aucune terminee.
    // Rien a reecrire pour autant : les cent questions sont deja formulees au
    // « vous » du couple et une seule personne peut y repondre, le bareme
    // pondere existe (neuf dimensions, tirage stratifie) et les quatre
    // paliers dormaient dans gd.json sans que personne ne les lise.
    // Pas de ascending : les reponses vont de la plus saine a la pire, le
    // score monte donc vers le bon palier (r1 le plus dur, r4 le meilleur).
    // 15 questions tirees parmi 100 depuis le 7 octobre 2026 (un tiers des
    // parties allait au bout a 20, admin, septembre 2026).
    // Depuis le 14 octobre 2026 (Thomas), deux modes comme le test de couple :
    // seul(e), le test d'avant, inchange ; ou a deux, avec l'ecran des prenoms
    // du test de couple et son mode a distance, chacun sur son telephone, ce
    // qui est justement la situation d'un couple a distance. A deux, le moteur
    // est celui du test de couple, avec le bareme pondere et le tirage par
    // dimension du solo (initDuoMatchQuiz) et les quatre verdicts de la page
    // (verdictsDuTest) : deux notes, leur moyenne, et le verdict de la moyenne.
    'distance':       { modesGrand: true, modes: [
      { id: 'solo', emoji: '🌍', prefix: 'distance', engine: 'solo', totalQ: 15, pool: 100, quizType: 'distance' },
      { id: 'duo',  emoji: '👥', prefix: 'distance', engine: 'duo-match', totalQ: 15, pool: 100,
        useScoring: true, needsGender: true, distance: true, verdictsDuTest: true }
    ] },

    // ── Coquin quiz (guess & reveal mechanic) ──
    'coquin':         { prefix: 'coquin', engine: 'coquin', totalQ: 30, pool: 60 },

    // ── Knowledge quiz (oral validation with ✅/❌) - text only ──
    'knowledge':      { prefix: 'knowledge', engine: 'knowledge', totalQ: 20, pool: 100, textOnly: true },

    // ── Quiz amoureux : on compare les réponses, à deux ──
    // Les trente entrées « amoureux » sont des questions ouvertes sur votre
    // histoire, chacune avec quatre réponses écrites. L'ancien moteur « débat »
    // ignorait ces réponses et affichait à la place une échelle « pas du tout
    // d'accord → tout à fait d'accord » : on demandait donc son niveau
    // d'accord avec « Quel est mon plat préféré ? ». Ces cent vingt réponses
    // servent enfin, dans le moteur à deux qui compare vos choix.
    'amoureux':       { prefix: 'amoureux', engine: 'duo-match', totalQ: 20, pool: 30, distance: true },

    // ── Quiz des ados ── (sur le moteur commun depuis le 24 décembre 2026)
    // Quatre-vingts questions en sept thèmes, un quota par thème : chaque
    // partie les couvre tous. Les verdicts sont ceux de la page.
    'ado':            { prefix: 'ado', engine: 'duo-match', totalQ: 20, pool: 80, distance: true, resultSet: 'propres', themes: {
      projection: [1, 2, 3, 6, 7, 9, 11, 12, 13, 14, 79],
      engagement: [4, 5, 15, 42, 43, 45, 46, 55, 56, 58],
      communication: [17, 21, 23, 24, 28, 30, 34, 35, 36],
      confiance: [22, 29, 32, 37, 39, 40, 59, 65],
      complicite: [18, 25, 33, 38, 41, 44, 47, 48, 49, 50, 51, 53, 54, 57, 69, 70, 73, 76],
      soutien: [8, 16, 26, 31, 60, 75],
      ressenti: [10, 19, 20, 27, 52, 61, 62, 63, 64, 66, 67, 68, 71, 72, 74, 77, 78, 80]
    } },

    // ── Quiz marrant : des questions qu'on se pose l'un à l'autre ──
    // Six familles de vingt-cinq questions. Le moteur pioche lui-même, à parts
    // égales dans chaque famille : les prénoms qu'on demandait avant ne
    // servaient à rien, ils ont disparu.
    // Premier rendez-vous : trois paliers joues dans l'ordre, cinq questions
    // chacun. L'escalade graduee est le format lui-meme, pas de la cosmetique.
    'rencontre':      { prefix: 'rencontre', engine: 'funny', totalQ: 15, pool: 0, textOnly: true,
                        ordonne: true,
                        familles: [
                          { id: 'glace', emoji: '🙂' },
                          { id: 'connaitre', emoji: '💬' },
                          { id: 'loin', emoji: '🔥' }
                        ] },

    'marrant':        { prefix: 'marrant', engine: 'funny', totalQ: 20, pool: 0, textOnly: true,
                        familles: [
                          { id: 'debuts', emoji: '💘' }, { id: 'genant', emoji: '😬' },
                          { id: 'quotidien', emoji: '🏠' }, { id: 'betises', emoji: '🤣' },
                          { id: 'avoue', emoji: '🙈' }, { id: 'siOn', emoji: '🎬' }
                        ] },

    // ── Most quiz ("Qui est le plus..." - 2-8 players, vote) - text only ──
    'most':           { prefix: 'most', engine: 'most', totalQ: 20, pool: 245, textOnly: true },

    // ── Parentalite quiz (2 players, same questions, explicit point values) ──
    // Test parentalite : deux formats sur le meme lot de vingt-quatre.
    // ORDRE_PARENTALITE range les questions de la plus decisive a la moins
    // decisive : les douze premieres suffisent a situer un couple (motivation,
    // sante du couple, conflits, organisation, argent, nuits, valeurs, travail,
    // nombre d'enfants, reaction a chaud, vie sociale), les douze suivantes
    // affinent. La version courte s'arrete au douzieme et propose de continuer.
    'parentalite':    { prefix: 'parentalite', engine: 'parentalite', totalQ: 24, pool: 24, distance: true,
      // Ce que chaque question pese : l'envie partagee, le moral et la solidite
      // du couple valent trois fois le logement ou l'habitude des bebes.
      poids: { 1: 3, 2: 2, 3: 2, 4: 3, 5: 2, 6: 2, 7: 2, 8: 3, 9: 2, 10: 2, 11: 1, 12: 2, 13: 2, 14: 2, 15: 3, 16: 2, 17: 1, 18: 2, 19: 2, 20: 3, 21: 3, 22: 1, 23: 1, 24: 2 },
      // Les questions rangees de la plus decisive a la moins decisive : les
      // douze premieres font le premier resultat (etapeDe, quiz-engine-core.js).
      ordre: [20, 1, 8, 4, 6, 3, 2, 5, 13, 16, 15, 21,
              19, 7, 10, 12, 9, 14, 11, 18, 17, 22, 23, 24], limite: 12 },

    // ── Emmenager quiz (same engine as parentalite) ──
    'emmenager':      { prefix: 'emmenager', engine: 'parentalite', totalQ: 20, pool: 20, distance: true,
      // La vie deja partagee, l'argent, les taches et la raison d'emmenager
      // pesent trois fois la deco, la cuisine ou le bruit.
      poids: { 1: 3, 2: 3, 3: 2, 4: 3, 5: 3, 6: 1, 7: 2, 8: 1, 9: 2, 10: 1, 11: 1, 12: 3, 13: 1, 14: 3, 15: 1, 16: 3, 17: 2, 18: 2, 19: 2, 20: 3 } },

    // ── Jalousie quizzes (solo scoring, two sub-tests on same page) ──
    // La page propose les deux : sa propre jalousie, ou celle de l'autre.
    'jalousie':       { modes: [
      { id: 'jalMoi', emoji: '🫣', prefix: 'jalousie1', engine: 'solo', calmeDes: 3, totalQ: 20, pool: 20, quizType: 'jalousie1', ascending: true },
      { id: 'jalAutre', emoji: '👀', prefix: 'jalousie2', engine: 'solo', calmeDes: 3, totalQ: 20, pool: 20, quizType: 'jalousie2', ascending: true }
    ] },
    'tu-preferes':    { prefix: 'wyr', engine: 'preferes', totalQ: 0, pool: 0, textOnly: true },
    // Le quiz à envoyer par lien : 38 questions sur soi, dix par partie, quatre
    // réponses avec chacune son dessin (le même dans toutes les langues).
    // Le quiz de la Saint-Valentin : dix questions, toujours les mêmes, dans l'ordre.
    'saint-valentin': { prefix: 'valentin', engine: 'valentin', totalQ: 10, pool: 10, textOnly: true, signes: { 10: ['❤️', '😂', '😏', '👍'] } },
    'me-connais':     { prefix: 'meConnais', engine: 'defi', totalQ: 0, pool: 0, textOnly: true, signes: ["🍕|🍣|🍝|🍔", "🛋️|🥾|🎉|😴", "🍽️|👕|🧹|🛒", "👻|🦅|🧠|⏳", "🏖️|🏔️|🏙️|🏕️", "😴|🍟|⏰|📵", "🌍|🏡|🐷|🎁", "🕷️|🌊|🧗|🌑", "☀️|🤐|📱|🔁", "😂|😱|💕|💥", "🎤|😴|🗺️|🚗", "🍫|📺|🎮|🛍️", "🌸|🌞|🍂|❄️", "🗣️|🤔|😭|🙈", "✈️|💌|🎧|💍", "🐶|🐱|🐰|🚫", "💃|🍕|💬|🏠", "📸|🎵|💬|▶️", "☕|🍵|🥤|💧", "😂|❤️|💪|🧠", "🐌|😤|🙉|🤯", "🎤|🍳|🎨|🕺", "📱|📖|📺|💤", "🎸|🎧|🎹|💿", "😌|🔍|📞|😡", "🚀|🐾|⭐|🏫", "⚡|🤷|👀|📸", "⚡|🕐|🕑|♾️", "🐷|💸|📊|🙈", "🤗|🍫|🎧|🚪", "🍽️|🎬|🌅|🎳", "🌙|🕚|🦉|🎲", "📱|📚|🔪|🧴", "😎|🏃|✋|🍔", "😍|😂|🧠|🫶", "👑|🤡|👂|🕵️", "🎊|🤫|🤔|🙅", "👶|👫|👨‍👩‍👧‍👦|🚫"] },

    // ── Quiz gênant : la page répond à deux intentions ──
    // « Sommes-nous un couple gênant ? » est un test à score, et c'est le seul
    // format qu'on exploitait. Mais on cherche aussi « questions gênantes à
    // poser à son copain » : ça, c'est un jeu à deux, pas un test. Les deux
    // vivent sur la même page, le visiteur choisit en arrivant.
    'genant':         { modes: [
      // Barème explicite (q{N}{lettre}_pts) : les réponses de rang deux ne se
      // valent pas, un câlin au cinéma ne pèse pas comme une tension chez les
      // parents. Les paliers sont posés à la main sur ce barème, voir plus bas.
      { id: 'test', emoji: '📊', prefix: 'genant', engine: 'solo', totalQ: 15, pool: 15, quizType: 'genant', ptsExplicites: true, paliers: [9, 24, 38, 50] },
      { id: 'jeu',  emoji: '😳', prefix: 'genantJeu', engine: 'funny', totalQ: 20, pool: 0, textOnly: true,
        familles: [
          { id: 'corps', emoji: '🚽' }, { id: 'avant', emoji: '💔' },
          { id: 'entourage', emoji: '👀' }, { id: 'verite', emoji: '😳' }
        ] }
    ] },

    // ── Vrai/Faux quiz (true/false with correct answer reveal) ──
    'vrai-faux':      { prefix: 'vraifaux', engine: 'truefalse', totalQ: 30, pool: 100, textOnly: true },

    // ── Attachement quiz (categorical: secure/anxious/avoidant → 4 styles) ──
    'attachement':    { prefix: 'attachement', engine: 'profile', totalQ: 20, pool: 20, quizType: 'attachement', categoryMap: { a: 'secure', b: 'secure', c: 'avoidant', d: 'anxious' } },

    // ── Action ou vérité (cartes, le joueur choisit vérité ou action) ──
    // Deux pages distinctes : la version grand public et la version coquine,
    // qui n'ont ni la même intention de recherche ni le même public. Les deux
    // séries d'une page forment un seul paquet, elles ne sont plus proposées
    // séparément au joueur.
    'action-ou-verite':        { prefix: 'actionVerite', engine: 'party', totalQ: 0, pool: 0, textOnly: true, series: ['classique', 'marrant'] },
    'action-ou-verite-coquin': { prefix: 'actionVeriteHot', engine: 'party', totalQ: 0, pool: 0, textOnly: true, series: ['coquin', 'hot'] },
    'gage-couple':             { prefix: 'gageRoue', engine: 'roue', totalQ: 0, pool: 0, textOnly: true, segments: ['bisou', 'massage', 'show', 'aveu', 'grimace', 'photo', 'douceur'] },

    // ── Le plateau : le seul jeu qui se gagne. Il pioche dans ses propres
    // cases et dans le paquet deja ecrit pour action ou verite, d'ou le
    // prefixe supplementaire a charger. Les gages de la roue ne servent plus
    // depuis octobre 2026 : la case gage est devenue une case au choix.
    'plateau-couple':          { prefix: 'plateau', engine: 'plateau', totalQ: 0, pool: 0, textOnly: true, prefixesExtra: ['actionVerite'] },
    // ── Qui de nous deux : vote secret de chacun puis revelation commune.
    'qui-de-nous-deux':        { prefix: 'quiDeNous', engine: 'duo-vote', totalQ: 0, pool: 0, textOnly: true, distance: true },

    // ── Dilemmes : on accepte ou on refuse un marché, et on voit le score
    // des autres couples. Rien à voir avec « tu préfères », qui fait choisir
    // entre deux options : ici il n'y a qu'une proposition sur la table. ──
    'dilemmes':                { prefix: 'dilemmes', engine: 'dilemme', totalQ: 0, pool: 0, textOnly: true },

    // ── Je n'ai jamais : la même affirmation posée aux deux, chacun son
    // tour. Cent affirmations en réserve, la partie en pose 15, 30 ou 100. ──
    'jamais':                  { prefix: 'jamais', engine: 'jamais', totalQ: 0, pool: 0, textOnly: true, distance: true },

    // ── Phrases à compléter : vingt phrases laissées en suspens, que les
    // deux personnes finissent à voix haute. Le moteur pose l'écran de choix
    // lui-même : lecture simple, ou décompte de trois secondes. ──
    'phrases':                 { prefix: 'phrases', engine: 'phrases', totalQ: 0, pool: 0, textOnly: true },

    // ── C'est un 10 mais... : une personne parfaite, un défaut, et chacun
    // redonne sa note de 0 à 10. Les cartes sont écrites pour les deux
    // genres, « {il|elle} », le moteur choisit la forme au tirage. ──
    'dix-mais':                { prefix: 'dixMais', engine: 'dix-mais', totalQ: 0, pool: 0, textOnly: true, distance: true },

    // ── Pour ou contre : une proposition, deux camps, et les pourcentages
    // des couples qui sont passés avant. Les familles sont déclarées ici avec
    // leur effectif parce que l'identifiant envoyé en base est la position
    // dans cette liste : la première proposition de « projets » est la n° 1,
    // la dernière de « discuter » est la n° 60, et ça ne doit pas bouger. ──
    'pour-contre':             { prefix: 'pourContre', engine: 'pour-contre', totalQ: 0, pool: 0, textOnly: true,
                                 familles: [
                                   { id: 'projets', n: 12 }, { id: 'vacances', n: 10 },
                                   { id: 'couple', n: 10 }, { id: 'quotidien', n: 10 },
                                   { id: 'moments', n: 8 }, { id: 'discuter', n: 10 }
                                 ] },

    // ── Suis-je amoureux (solo, ascendant : plus de signes = plus de points) ──
    // On dit d'abord si l'on pense a un homme ou a une femme (avis du
    // 15 decembre 2026 : « toutes les questions sont genrees comme si la
    // personne visee etait une femme »). En francais, en espagnol, en
    // italien et en allemand, chaque serie parle de lui ou d'elle ; l'anglais
    // (« they »), le neerlandais (« die persoon ») et le japonais (« その人 »)
    // sont neutres, ils prennent la serie « femme » sans ecran de choix
    // (modeParLangue). Les points sont ecrits dans gd.json (ptsExplicites) :
    // le poids de chaque question fois 0, 1, 3, 5, comme l'ancien bareme
    // pondere, et la reponse « e » de huit questions (la peur, le non-dit)
    // vaut entre les deux plus fortes. Le maximum reste 205.
    'suis-je-amoureux': { modeParLangue: { en: 'femme', nl: 'femme', ja: 'femme' }, modes: [
      { id: 'homme', emoji: '👨', prefix: 'suisjeamoureuxH', engine: 'solo', totalQ: 20, pool: 20, quizType: 'suisjeamoureux', ascending: true, ptsExplicites: true },
      { id: 'femme', emoji: '👩', prefix: 'suisjeamoureux', engine: 'solo', totalQ: 20, pool: 20, quizType: 'suisjeamoureux', ascending: true, ptsExplicites: true }
    ] },

    // ── Karmique (typologie du lien : apaisé / miroir / karmique → 4 profils) ──
    'karmique':       { prefix: 'karmique', engine: 'profile', totalQ: 20, pool: 20, quizType: 'karmique', typologie: 'karmique', categoryMap: { a: 'apaise', b: 'miroir', c: 'karmique' } },

    // ── Les 5 langages de l'amour (typologie à cinq axes) ──
    // Deux longueurs, parce que trente questions d'affilee etaient trop : la
    // page se lancait beaucoup et se terminait peu. La version courte en pose
    // quinze, puis propose le resultat ou la suite. Les deux modes tirent dans
    // le meme lot de trente et partagent la meme table : ce qui change est le
    // rang auquel on s'arrete, pas ce qu'on mesure.
    // Depuis le 4 novembre 2026, les questions se posent dans l'ordre du
    // fichier : deux blocs de quinze, chacun equilibre (chaque langage y a
    // douze occasions) et construit pour alterner les formats, situation,
    // duel, ce qui blesse. La version courte pose le premier bloc entier,
    // jamais quinze questions tirees au hasard dans les trente.
    'langage-amour':  { prefix: 'loveLanguage', engine: 'profile', totalQ: 30, pool: 30,
      // Deux blocs de quinze, chacun équilibré entre les cinq langages.
      quizType: 'langage-amour', typologie: 'langageAmour', dansLOrdre: true, etapeA: 15 },

    // ── Personnalite amoureuse (typologie a quatre axes) ──
    // Quinze questions, quatre reponses, une par facon d'aimer. Le sens des
    // lettres tourne d'une question a l'autre : la table de correspondance
    // vit avec les axes, dans TYPOLOGIES.
    'personnalite':   { prefix: 'personnalite', engine: 'profile', totalQ: 15, pool: 15,
                        quizType: 'personnalite', typologie: 'personnalite' },

    // ── Confiance quiz (solo scoring, trust assessment) ──
    // ── Dependance affective (solo, ascendant : plus de points = plus dependant) ──
    'dependance':     { prefix: 'dependance', engine: 'solo', calmeDes: 3, totalQ: 20, pool: 20, quizType: 'dependance', ascending: true },
    // M'aime-t-il encore : les reponses vont du signe le plus rassurant au
    // plus froid, le score monte donc avec l'eloignement (r1 aime, r4 defait).
    'aime-encore':    { prefix: 'aimeEncore', engine: 'solo', calmeDes: 3, totalQ: 20, pool: 20, quizType: 'aime-encore', ascending: true },
    // Emprise : de la reponse la plus libre a la plus contrainte, le score
    // monte avec l'emprise (r1 libre, r4 emprise installee). Les points sont
    // ecrits dans gd.json (ptsExplicites) : les piliers, peur, isolement,
    // argent, memoire, surveillance, valent bien plus que l'apparence, et la
    // reponse qui decrit des coups vaut a elle seule le double d'un pilier.
    // Les planchers vont plus loin : une seule de ces reponses porte le
    // resultat au moins au palier indique, quel que soit le reste.
    'emprise':        { prefix: 'emprise', engine: 'solo', calmeDes: 2, totalQ: 20, pool: 20, quizType: 'emprise', ascending: true, ptsExplicites: true,
                        planchers: [
                          { q: 6,  o: 'e', palier: 4 },   // ca a deja eclate : coups, objets casses
                          { q: 16, o: 'd', palier: 3 },   // peur de ce qu'il ou elle ferait
                          { q: 6,  o: 'd', palier: 3 },   // peur quand il ou elle est de mauvaise humeur
                          { q: 15, o: 'd', palier: 3 },   // surveillance : localisation, mots de passe
                          { q: 4,  o: 'd', palier: 3 },   // pas d'acces reel a l'argent
                          { q: 3,  o: 'd', palier: 3 },   // « tu inventes », plus sur de rien
                          { q: 2,  o: 'd', palier: 3 },   // presque tous les proches perdus de vue
                          { q: 9,  o: 'd', palier: 3 },   // « sans moi tu n'es rien »
                          { q: 19, o: 'd', palier: 3 }    // peur des consequences si ca se savait
                        ] },
    // Pourquoi je ne trouve pas l'amour : de la reponse la plus ouverte a la
    // plus fermee, le score monte avec ce qui retient (r1 occasions, r4 place prise).
    'trouver-amour':  { prefix: 'trouverAmour', engine: 'solo', calmeDes: 3, totalQ: 15, pool: 15, quizType: 'trouver-amour', ascending: true },

    // Pourquoi je suis encore célibataire : un diagnostic à huit causes, pas
    // un score. Vingt-deux questions en réserve pour vingt posées : deux
    // d'entre elles dépendent d'une réponse (déjà été en couple ou pas, applis
    // ou pas). Les poids par réponse et les conditions vivent dans gd.json.
    'celibataire':    { prefix: 'celib', engine: 'diagnostic', totalQ: 20, pool: 22, quizType: 'celibataire' },

    // Couple ou celibat : le resultat n'est pas un score sur 100, c'est un
    // partage entre deux parts qui font 100 a elles deux. Chaque question
    // porte son propre poids (2, 3, 4 ou 6 points) selon ce qu'elle dit
    // vraiment de la vie a deux, et les points de chaque reponse sont ecrits
    // dans gd.json. Les questions gardent l'ordre du fichier.
    'couple-ou-celibat': { prefix: 'balance', engine: 'balance', totalQ: 20, pool: 20, quizType: 'couple-ou-celibat', paliers: [22, 42, 58, 78] },

    // Combien de temps vais-je rester celibataire : une estimation en mois,
    // pas un score (DureeQuiz). Chaque reponse multiplie la chance mensuelle
    // de commencer une histoire. Les multiplicateurs vivent ici et pas dans
    // gd.json : ce sont les memes dans les cinq langues, une seule table a
    // regler. facteurs[i] suit la question i + 1 de gd.json et `m` l'ordre de
    // ses reponses (a, b, c...). `levier` : la question peut etre proposee
    // comme ce qui ferait gagner le plus de temps (jamais l'age, la ville,
    // l'activite ou l'anciennete du celibat). Calage du 5 octobre 2026 : un
    // profil type (trentaine, un travail, trois sorties par mois, un groupe
    // d'amis) donne 10 mois, le plus sociable 3 mois, une personne sans
    // emploi et sans vie sociale autour de six ans ; au-dela de dix ans
    // (`plafond`), le resultat dit « plus de 10 ans ».
    'duree-celibat': { prefix: 'dureeCelib', engine: 'duree', totalQ: 20, pool: 20, quizType: 'duree-celibat',
      paliers: [4, 9, 18, 36], base: 0.0445, pente: 0.45, plafond: 120,
      facteurs: [
        { m: [1.10, 1.15, 1.0, 0.85, 0.72] },             // 1  age
        { m: [1.0, 1.05, 0.85, 0.7, 0.8] },               // 2  celibataire depuis
        { m: [1.15, 1.25, 0.92, 0.72, 0.85] },            // 3  activite
        { m: [1.1, 1.0, 0.9, 0.75] },                     // 4  lieu de vie
        { m: [1.05, 1.05, 0.9, 0.75] },                   // 5  temps libre
        { m: [0.5, 0.85, 1.15, 1.35], levier: true },     // 6  sorties par mois
        { m: [0.6, 0.85, 1.1, 1.3], levier: true },       // 7  amis
        { m: [0.6, 0.95, 1.2, 1.35], levier: true },      // 8  nouvelles personnes
        { m: [0.85, 1.0, 1.15, 1.25], levier: true },     // 9  activite en groupe
        { m: [1.2, 1.0, 0.8, 0.65], levier: true },       // 10 invitation inconnue
        { m: [1.2, 1.0, 0.9, 0.8], levier: true },        // 11 entourage
        { m: [0.65, 0.82, 1.2, 1.35], levier: true },     // 12 quelqu'un vous plait
        { m: [1.0, 1.0, 1.12, 0.9], levier: true },       // 13 applications
        { m: [1.25, 1.05, 0.85, 0.7] },                   // 14 dernier premier rendez-vous
        { m: [1.15, 0.85, 0.9, 0.7], levier: true },      // 15 apres une bonne rencontre
        { m: [1.15, 0.85, 0.65, 0.85], levier: true },    // 16 quand une histoire commence
        { m: [1.1, 1.0, 0.8, 0.55, 1.0], levier: true },  // 17 l'ex
        { m: [0.5, 1.05, 1.15, 0.85], levier: true },     // 18 l'envie
        { m: [1.15, 1.0, 0.75, 0.9], levier: true },      // 19 les criteres
        { m: [1.15, 1.0, 0.85, 0.7], levier: true }       // 20 la confiance
      ] },

    // Amour ou attachement : deux axes mesures separement, l'elan vers la
    // personne (axe a) et ce qui vous retient (axe b), dix questions et
    // cinquante points chacun. Le verdict sort de la forme du profil, pas
    // d'une tranche de score : voir AxesQuiz.
    'amour-ou-attachement': { prefix: 'attache', engine: 'axes', totalQ: 20, pool: 20, quizType: 'amour-ou-attachement' },
    // Est-ce que je veux un enfant ? Le meme moteur a deux axes (7 novembre
    // 2026) : l'envie d'un enfant (axe a) et les doutes et les freins (axe b),
    // dix questions et cinquante points chacun, poses en alternance. Les
    // seuils par defaut : les deux sous 40, une vie sans enfant qui convient ;
    // un ecart de 15, l'envie ou les doutes ; les deux au-dessus de 60, une
    // envie avec de vraies peurs.
    'veux-enfant': { prefix: 'veuxEnfant', engine: 'axes', totalQ: 20, pool: 20, quizType: 'veux-enfant' },
    // Compatibilité sexuelle : deux joueurs, des réponses rangées sur une
    // échelle et comparées en proximité (voir EchelleQuiz). Cinq dimensions,
    // quatre questions chacune, posées dans l'ordre du fichier (du plus doux
    // au plus intime) ; `prefix.q{N}_axe` dit la dimension, `_miroir` une
    // question qui se lit à l'envers chez l'autre (qui fait le premier pas).
    'compatibilite-sexuelle': { prefix: 'compatSex', engine: 'echelle', totalQ: 20, pool: 20, quizType: 'compatibilite-sexuelle',
      // La frequence, la place du desir et oser dire non pesent trois fois
      // le moment de la journee, le lieu ou les messages coquins.
      poids: { 1: 2, 2: 1, 3: 3, 4: 2, 5: 2, 6: 2, 7: 1, 8: 3, 9: 2, 10: 1, 11: 2, 12: 2, 13: 2, 14: 3, 15: 1, 16: 2, 17: 2, 18: 3, 19: 1, 20: 2 },
                                needsGender: true, distance: true,
                                axes: ['envie', 'tendresse', 'parole', 'audace', 'rythme'], paliers: [55, 70, 80, 90] },
    // Qui aime le plus l'autre ? (6 novembre 2026) : vingt questions « qui
    // fait le plus... », trois réponses toujours les mêmes (moi, le prénom de
    // l'autre, autant l'un que l'autre), un poids de 1 à 3 par question
    // (`prefix.q{N}_poids`), seul(e) ou à deux. La part de chacun dit de quel
    // côté penche la balance : à `egal` points de 50 % près, égalité ; jusqu'à
    // `unPeu`, « un peu plus » ; au-delà, « le plus » (voir QuiAimeQuiz).
    // `textOnly` : aucune reponse n'est ecrite par question, le chargeur ne
    // doit pas en chercher (voir la charge mentale).
    'qui-aime': { prefix: 'quiAime', engine: 'qui-aime', totalQ: 20, pool: 20, quizType: 'qui-aime',
                  textOnly: true, seuils: { egal: 6, unPeu: 16 } },
    // Qui porte la culotte ? (11 novembre 2026, quiz fun) : le même moteur, avec
    // des questions « qui décide... ». `embleme` remplace le cœur entre les
    // deux personnages de la balance, `poses` leurs poses (départ, égalité,
    // celui vers qui la balance penche, l'autre).
    'porte-culotte': { prefix: 'culotte', engine: 'qui-aime', totalQ: 20, pool: 20, quizType: 'porte-culotte',
                       textOnly: true, seuils: { egal: 6, unPeu: 16 }, icone: '👖', embleme: '👖',
                       poses: { depart: ['salut', 'mignon'], egal: ['joie', 'joie'], tete: 'joie', autre: 'mignon' } },

    // Les quiz speciaux d'Halloween (16 octobre 2026, demande de Thomas), tous
    // a distance possible. Les quiz a portrait (moteur « portrait ») : chaque
    // reponse pese sur un ou plusieurs portraits (q{N}{lettre}_axes dans
    // gd.json), le resultat est le portrait le plus charge, avec son image
    // dessinee dans public/quiz/halloween/<images>/<id>.webp. Les axes sont
    // ranges du plus commun au plus rare : a egalite, le premier gagne.
    'serial-killer': { prefix: 'serialKiller', engine: 'portrait', totalQ: 15, pool: 15, quizType: 'serial-killer', needsGender: true, distance: true,
                       axes: ['bundy', 'dahmer', 'ripper', 'zodiac', 'manson', 'btk', 'wuornos', 'holmes'], images: 'serial-killer', icone: '🔪' },
    'super-vilain':  { prefix: 'superVilain', engine: 'portrait', totalQ: 15, pool: 15, quizType: 'super-vilain', needsGender: true, distance: true,
                       axes: ['joker', 'harley', 'loki', 'thanos', 'vador', 'voldemort', 'malefique', 'cruella'], images: 'super-vilain', icone: '🦹' },
    // Le duo : six roles, et la table des duos celebres que forment deux
    // roles (toutes les paires sont couvertes ; la cle est triee).
    'duo-vilains':   { prefix: 'duoVilains', engine: 'portrait', totalQ: 15, pool: 15, quizType: 'duo-vilains', needsGender: true, distance: true,
                       axes: ['cerveau', 'chaos', 'muscle', 'charme', 'ombre', 'coeur'], images: 'duo-vilains', icone: '🎭', facons: { solo: false, duo: true },
                       duos: {
                         'cerveau+cerveau': 'cortex', 'cerveau+charme': 'cortex',
                         'cerveau+muscle': 'vador', 'cerveau+ombre': 'vador',
                         'cerveau+chaos': 'voldemort', 'cerveau+coeur': 'voldemort',
                         'chaos+chaos': 'joker', 'chaos+coeur': 'joker',
                         'chaos+charme': 'rocket', 'charme+charme': 'rocket', 'charme+coeur': 'rocket',
                         'chaos+ombre': 'ivy', 'coeur+ombre': 'ivy',
                         'chaos+muscle': 'wario', 'muscle+muscle': 'wario',
                         'muscle+ombre': 'magneto', 'ombre+ombre': 'magneto', 'charme+ombre': 'magneto',
                         'coeur+muscle': 'bonnie', 'coeur+coeur': 'bonnie', 'charme+muscle': 'bonnie'
                       } },

    // Les quiz fun « pour nous » (11 novembre 2026, Thomas : « c'est pas "pour
    // moi", c'est "pour nous" [...] je veux des images dans les résultats.
    // Genre pour le test de chien, si ça dit qu'un corgi est votre chien, il
    // faut une image de corgi »). Le moteur des portraits avec `commun` : à
    // deux, chacun répond à toute la série et le couple reçoit UN résultat,
    // celui que les deux séries additionnées mettent en tête, avec ce que
    // chacun aurait eu de son côté et les réponses qui diffèrent ; seul(e),
    // on répond pour le couple. `duoDabord` met le mode à deux en premier, et
    // `sansMelange` garde les réponses dans l'ordre du fichier (du plus petit
    // au plus grand, du moins au plus).
    // Les images : public/quiz/fun/<images>/<id>.webp (600 px) et
    // <id>-240.webp. Les axes sont rangés du plus courant au plus rare : à
    // égalité, le premier gagne.
    'chien-nous':  { prefix: 'chienNous', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'chien-nous', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'chien-nous', vignettes: true, icone: '🐶',
                     axes: ['golden', 'refuge', 'corgi', 'bouledogue', 'cavalier', 'aussie', 'teckel', 'caniche', 'shiba', 'husky', 'bernois', 'peluche'] },
    'maison-nous': { prefix: 'maisonNous', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'maison-nous', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'maison-nous', vignettes: true, icone: '🏡',
                     axes: ['pavillon', 'appartement', 'campagne', 'loft', 'architecte', 'tiny', 'renover', 'van', 'peniche', 'palier'],
                     // Les logements les plus rares ne sortent que chez ceux qui les ont cherchés (voir `coefs` du moteur).
                     coefs: { peniche: 0.87, palier: 0.85, van: 0.9, tiny: 0.91, campagne: 0.95, architecte: 0.95, loft: 0.96 } },
    // « Où vivrons-nous dans 10 ans ? » et « Quel mariage est fait pour nous ? » :
    // les mêmes réglages, dix résultats chacun.
    'ou-vivre':    { prefix: 'ouVivre', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'ou-vivre', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'ou-vivre', vignettes: true, icone: '🗺️',
                     axes: ['montagne', 'campagne', 'mer', 'metropole', 'petiteVille', 'banlieue', 'etranger', 'ile', 'lac', 'ici'],
                     coefs: { campagne: 0.96, banlieue: 0.96, petiteVille: 0.97, etranger: 0.97 } },
    'mariage-nous': { prefix: 'mariageNous', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'mariage-nous', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'mariage-nous', vignettes: true, icone: '💍',
                     axes: ['chateau', 'champetre', 'jardin', 'foret', 'plage', 'mairie', 'montagne', 'deux', 'vignes', 'fete'],
                     coefs: { vignes: 0.94, fete: 0.95, mairie: 0.95, chateau: 0.97 } },
    'couple-legende': { prefix: 'coupleLegende', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'couple-legende', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'couple-legende', vignettes: true, icone: '🌹',
                     axes: ['romeo', 'ulysse', 'cleopatre', 'bonnie', 'darcy', 'curie', 'hugo', 'philemon'],
                     coefs: { curie: 0.95, romeo: 0.98, hugo: 0.99 } },
    'enfants-nous': { prefix: 'enfantsNous', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'enfants-nous', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'enfants-nous', vignettes: true, icone: '🧸',
                     axes: ['zero', 'un', 'deux', 'trois', 'tribu', 'plustard'],
                     coefs: { plustard: 0.93, un: 0.97, trois: 0.96, zero: 0.99 } },
    'partenaires-nous': { prefix: 'partenairesNous', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'partenaires-nous', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'partenaires-nous', vignettes: true, icone: '💑',
                     axes: ['soins', 'clown', 'romantique', 'aventure', 'organise', 'calin', 'zen', 'coach', 'independant'],
                     coefs: { aventure: 0.95, soins: 0.95, organise: 0.96, clown: 0.98, coach: 0.96, zen: 0.98 } },
    'animaux-nous': { prefix: 'animauxNous', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'animaux-nous', needsGender: true,
                     commun: true, duoDabord: true, sansMelange: true, base: 'fun', images: 'animaux-nous', vignettes: true, icone: '🐾',
                     axes: ['loutres', 'manchots', 'loups', 'cygnes', 'dauphins', 'renards', 'chats', 'castors', 'chouettes', 'chienchat'],
                     coefs: { chats: 0.96, loups: 0.97, castors: 0.98, chouettes: 0.98 } },
    // Les deux quiz de Noël « pour nous » (novembre 2026). Les personnages de
    // Noël : le moteur des portraits en mode commun, huit duos (le Père Noël
    // et la Mère Noël, deux lutins, deux rennes...), chacun avec sa photo ;
    // les réponses sont mélangées, la lettre ne dit rien du duo. La liste du
    // Père Noël : le moteur à jauge en mode commun (SurvieQuiz,
    // renderResultsCommun), un taux de sagesse de 0 à 100 pour le couple,
    // cinq paliers qui ont chacun leur image (r1.webp le charbon, r5.webp le
    // haut de la liste), et qui des deux est le plus sage (`sens: 'haut'`).
    'duo-noel':    { prefix: 'duoNoel', engine: 'portrait', totalQ: 12, pool: 12, quizType: 'duo-noel', needsGender: true,
                     commun: true, duoDabord: true, base: 'fun', images: 'duo-noel', vignettes: true, icone: '🎄',
                     axes: ['noel', 'lutins', 'epices', 'tomtes', 'neige', 'noisette', 'rennes', 'scrooge'],
                     // Scrooge et l'esprit de Noël : le duo où un seul des deux râle. Il sort
                     // dès qu'un seul des deux l'obtient de son côté (`contraste`), et le frein
                     // le garde rare chez ceux qui répondent seuls.
                     contraste: 'scrooge', coefs: { scrooge: 0.85 } },
    'liste-noel':  { prefix: 'listeNoel', engine: 'survie', totalQ: 12, pool: 12, quizType: 'liste-noel', needsGender: true,
                     mode: 'pourcent', sens: 'haut', paliers: [25, 45, 65, 85], commun: true, duoDabord: true,
                     base: 'fun', images: 'liste-noel', icone: '🎅' },
    // Les quiz a jauge (moteur « survie ») : des points par reponse
    // (q{N}{lettre}_pts), la somme devient des minutes de survie dans le film
    // (de 5 a 150 : un film fait au plus 2 h 30, a 150 on tient jusqu'au
    // generique) ou un risque de possession en pourcentage.
    'film-horreur':  { prefix: 'filmHorreur', engine: 'survie', totalQ: 15, pool: 15, quizType: 'film-horreur', needsGender: true, distance: true,
                       mode: 'minutes', min: 5, max: 150, paliers: [25, 55, 90, 130], icone: '🎬' },
    'possession':    { prefix: 'possession', engine: 'survie', totalQ: 15, pool: 15, quizType: 'possession', needsGender: true, distance: true,
                       mode: 'pourcent', paliers: [20, 40, 60, 80], icone: '👻' },

    // Je l'aime encore ? Un test solo a bareme explicite : les points vont au
    // sentiment encore present (l'anneau se lit donc comme « combien il
    // reste »), et chaque question a son poids, de 3 a 6, selon ce qu'elle
    // dit : penser a partir pese le double d'un agacement. 89 points en tout,
    // huit paliers poses a la main, plus serres en bas ou peu de points
    // separent « plus de l'amour » de « plus rien ».
    'je-l-aime-encore': { prefix: 'jeLaime', engine: 'solo', calmeJusqua: 4, totalQ: 20, pool: 20, quizType: 'je-l-aime-encore', ptsExplicites: true, paliers: [9, 20, 32, 44, 56, 67, 78] },

    // Pret(e) pour une nouvelle relation ? Test celibataire, solo a bareme
    // explicite : les points vont a ce qui est pret, l'anneau se lit comme
    // « a quel point vous partez les mains libres ». Chaque question pese de
    // 3 a 6 selon ce qu'elle dit : ce qu'on ferait si l'ex revenait et la
    // raison de vouloir quelqu'un valent 6, le trac d'un premier verre 3.
    // 86 points, cinq paliers.
    // Est-ce le bon ou la bonne ? Test de couple, solo a bareme explicite :
    // les points vont a ce qui dit « oui ». Chaque question pese de 3 a 6
    // selon ce qu'elle dit : se sentir apaise, la fin des disputes, pouvoir
    // tout dire et « referiez-vous pareil » valent 6, ce qui agace et la
    // comparaison avec les ex valent 3. 96 points, cinq paliers.
    'est-ce-le-bon': { prefix: 'estCeLeBon', engine: 'solo', calmeJusqua: 2, totalQ: 20, pool: 20, quizType: 'est-ce-le-bon', ptsExplicites: true, paliers: [28, 50, 68, 84] },

    'pret-nouvelle-relation': { prefix: 'pretRelation', engine: 'solo', totalQ: 20, pool: 20, quizType: 'pret-nouvelle-relation', ptsExplicites: true, paliers: [25, 45, 62, 75] },

    // Suis-je encore amoureux(se) de mon ex ? Deux axes mesures separement
    // (AxesQuiz) : l'amour pour la personne (axe a) et le manque de la relation
    // (axe b : la solitude, l'ego, la nostalgie, la peur d'etre seul). Dix
    // questions chacun, en alternance ; chaque question pese de 4 a 8 points
    // selon ce qu'elle dit : « vous diriez oui s'il ou elle revenait » et
    // « votre ex ou le fait d'etre en couple » valent 8, la facon de vivre seul
    // avant l'histoire 4. 59 points pour l'amour, 57 pour le manque. Le seuil
    // bas est a 35 et non 40 : a 32 % d'amour et 37 % de manque, « vous
    // n'etes plus amoureux » allait trop loin, c'est un melange.
    'encore-amoureux-ex': { prefix: 'encoreEx', engine: 'axes', totalQ: 20, pool: 20, quizType: 'encore-amoureux-ex',
                            seuils: { bas: 35, haut: 60, ecart: 15 } },

    // Combien de temps pour oublier son ex ? Une estimation en mois
    // (DureeQuiz) : chaque reponse multiplie la chance, chaque mois, d'avoir
    // tourne la page (l'ex ne prend plus de place dans les journees). Les
    // poids suivent les etudes citees sur la page : le contact avec l'ex
    // (Chong et Fraley, 2025) et ses reseaux (Marshall, 2012) pesent le plus
    // parmi les habitudes, etre quitte(e) sans le voir venir et l'espoir d'un
    // retour parmi le reste. Le temps depuis la rupture corrige l'etat du
    // moment : tout le monde va tres mal les premieres semaines, et la meme
    // douleur deux ans apres dit une page qui se tourne lentement. Leviers :
    // les habitudes et la vie a cote, jamais l'histoire elle-meme. Calage du
    // 28 octobre 2026 : un profil type (trois ans dont la vie commune, quitte(e)
    // en le sentant venir, separes depuis un a trois mois, y pense tous les
    // jours, s'ecrivent encore) donne 10 mois, le meme six mois plus tard et
    // sans contact 4 mois, une histoire courte qu'on a quittee 3 mois, un
    // mariage de dix ans rompu sans prevenir, encore en contact, plus de 4 ans.
    'oublier-ex': { prefix: 'oublierEx', engine: 'duree', totalQ: 20, pool: 20, quizType: 'oublier-ex',
      paliers: [3, 6, 12, 24], base: 0.09, pente: 0.45, plafond: 48,
      facteurs: [
        { m: [1.35, 1.12, 0.92, 0.8, 0.7] },              // 1  duree de l'histoire
        { m: [1.1, 1.0, 0.88, 0.8] },                     // 2  vie commune
        { m: [1.3, 1.15, 0.9, 0.72] },                    // 3  qui a rompu
        { m: [1.12, 1.0, 0.88, 0.8, 0.75] },              // 4  comment ca s'est termine
        { m: [1.05, 0.88, 0.75] },                        // 5  ruptures a repetition
        { m: [1.3, 1.12, 0.95, 0.8, 0.68], liste: false }, // 6  depuis la rupture (correction, hors des listes)
        { m: [1.6, 1.15, 0.85, 0.65] },                   // 7  y pense combien de fois
        { m: [1.4, 1.08, 0.9, 0.78] },                    // 8  ce qui domine
        { m: [1.35, 1.05, 0.85, 0.75] },                  // 9  avec quelqu'un d'autre
        { m: [1.4, 1.0, 0.7, 0.66] },                     // 10 espoir d'un retour
        { m: [1.4, 1.05, 0.78, 0.62], levier: true },     // 11 contact
        { m: [1.08, 0.95, 0.85, 0.92] },                  // 12 obligé(e) de le ou la croiser
        { m: [1.2, 1.0, 0.82, 0.7], levier: true },       // 13 ses reseaux
        { m: [1.15, 1.0, 0.84, 0.72], levier: true },     // 14 anciens messages et photos
        { m: [1.1, 1.0, 0.86], levier: true },            // 15 ses affaires
        { m: [1.15, 1.05, 0.85], levier: true },          // 16 a qui parler
        { m: [1.15, 1.0, 0.82], levier: true },           // 17 sorties
        { m: [1.12, 1.0, 0.85], levier: true },           // 18 sommeil, repas, sport
        { m: [1.15, 1.0, 0.84], levier: true },           // 19 projets
        { m: [1.08, 1.0, 0.82] }                          // 20 peur d'etre abandonne(e)
      ] },

    // Mon ex va-t-il revenir ? Vingt questions dans l'ordre d'un recit (la
    // rupture, ce qui a suivi, sa vie, la votre), chacune pesee de 3 a 8
    // points selon ce qu'elle dit d'un retour : qui reprend contact et les
    // regrets (8) devant la duree de l'histoire (3). 102 points, cinq
    // paliers. Le plancher : un ex qui a deja propose de reessayer (q8 a) ne
    // descend pas sous « de vraies chances ». Les plafonds : une histoire
    // serieuse de son cote (q11 e) ou une demande claire de ne plus ecrire
    // (q10 d) bloquent le resultat a « peu de chances ».
    'ex-revenir':     { prefix: 'exRevenir', engine: 'solo', calmeJusqua: 2, totalQ: 20, pool: 20, quizType: 'ex-revenir',
                        ptsExplicites: true, dansLOrdre: true, paliers: [32, 48, 62, 77],
                        planchers: [{ q: 8, o: 'a', palier: 4 }],
                        plafonds: [{ q: 10, o: 'd', palier: 2 }, { q: 11, o: 'e', palier: 2 }] },
    // Dois-je me remettre avec mon ex ? Le score dit si les conditions d'un
    // deuxieme essai sont reunies : ce qui a change depuis la rupture (8)
    // pese plus que le temps passe (3). 112 points, six verdicts. Le premier
    // n'a qu'une valeur, 0, et ne s'atteint que par un plafond : la peur de
    // sa reaction plusieurs fois (q8 c, d), des cris ou des objets casses
    // (q7 d), des violences (q1 e) ou des menaces (q13 d) ramenent le score a
    // zero, quoi que disent les autres reponses. La peur une seule fois (q8
    // b) ou le mepris et le controle (q6 d) bloquent au deuxieme verdict,
    // trois ruptures ou plus (q5 d) au troisieme (Vennum et al. 2014 : plus
    // un couple a rompu, plus il rompt encore, et moins il est heureux).
    // A-t-il / a-t-elle oublie son ex ? Deux series, les memes questions
    // ecrites pour lui ou pour elle (resultats a part, pour les accords).
    // 98 points, de 3 (une chanson evitee, le delai avant votre rencontre)
    // a 8 (un contact cache, l'envie de revenir en arriere dite a voix
    // haute). Planchers : un contact cache (q3 d) et l'envie de revoir son
    // ex en le croisant (q18 d) ne descendent pas sous le quatrieme
    // verdict, l'envie de revenir en arriere (q19 d) vaut le dernier.
    'oublie-son-ex':  { modes: [
      { id: 'homme', emoji: '👨', prefix: 'sonExH', engine: 'solo', calmeDes: 4, totalQ: 20, pool: 20, quizType: 'oublie-son-ex', ptsExplicites: true, dansLOrdre: true,
        paliers: [14, 32, 52, 72], planchers: [{ q: 3, o: 'd', palier: 4 }, { q: 18, o: 'd', palier: 4 }, { q: 19, o: 'd', palier: 5 }] },
      { id: 'femme', emoji: '👩', prefix: 'sonExF', engine: 'solo', calmeDes: 4, totalQ: 20, pool: 20, quizType: 'oublie-son-ex', ptsExplicites: true, dansLOrdre: true,
        paliers: [14, 32, 52, 72], planchers: [{ q: 3, o: 'd', palier: 4 }, { q: 18, o: 'd', palier: 4 }, { q: 19, o: 'd', palier: 5 }] }
    ] },
    // Pourquoi mon ex m'a quitte(e) ? Un diagnostic a huit causes
    // (DIAGNOSTIC_AXES.pourquoiQuitte), vingt questions sans condition.
    'pourquoi-quitte': { prefix: 'pourquoiQuitte', engine: 'diagnostic', totalQ: 20, pool: 20, quizType: 'pourquoi-quitte' },
    'remettre-ex':    { prefix: 'remettreEx', engine: 'solo', calmeJusqua: 2, totalQ: 20, pool: 20, quizType: 'remettre-ex',
                        ptsExplicites: true, dansLOrdre: true, paliers: [0, 35, 55, 72, 90],
                        plafonds: [{ q: 1, o: 'e', palier: 1 }, { q: 7, o: 'd', palier: 1 }, { q: 8, o: 'c', palier: 1 },
                                   { q: 8, o: 'd', palier: 1 }, { q: 13, o: 'd', palier: 1 }, { q: 8, o: 'b', palier: 2 },
                                   { q: 6, o: 'd', palier: 2 }, { q: 5, o: 'd', palier: 3 }] },

    // Quel type de couple etes-vous ? Un quiz a remplir ensemble, sur un seul
    // telephone : quinze situations, quatre facons de vivre a deux, le sens
    // des lettres tourne d'une question a l'autre (TYPOLOGIES.typeCouple).
    'type-couple':    { prefix: 'typeCouple', engine: 'profile', totalQ: 15, pool: 15, quizType: 'type-couple', typologie: 'typeCouple' },

    'confiance':      { prefix: 'confiance', engine: 'solo', calmeJusqua: 2, totalQ: 20, pool: 20, quizType: 'confiance' },

    // ── Infidelite quiz (solo scoring, ascending: more signs = higher score) ──
    'infidelite':     { prefix: 'infidelite', engine: 'solo', calmeDes: 2, totalQ: 20, pool: 20, quizType: 'infidelite', ascending: true },

    // ── « A-t-il / a-t-elle couché avec quelqu'un d'autre » ──
    // Le genre du partenaire est demandé avant la première question : ce n'est
    // pas de la cosmétique, deux des quinze questions n'ont de sens que pour
    // l'un ou pour l'autre, et les accords français ne se devinent pas. Les
    // deux séries partagent leurs paliers de résultat, sous « couche ».
    // ── « M'aime-t-il / m'aime-t-elle en secret » ──
    // Même mécanique que le test précédent : on demande d'abord à qui on
    // pense, puis on charge la série correspondante. Dix questions seulement,
    // le sujet ne supporte pas la longueur.
    // ── « M'aime-t-il / m'aime-t-elle encore », spécial distance ──
    // Une seule série ici : les questions sont écrites autour de « votre
    // partenaire » et sans adjectif accordé, le genre n'a donc pas à être
    // demandé. Barème inversé par rapport aux deux tests de doute : la
    // dernière réponse est la plus rassurante, un score haut est une bonne
    // nouvelle.
    'distance-aime':  { prefix: 'distanceAime', engine: 'solo', calmeJusqua: 2, totalQ: 15, pool: 15, quizType: 'distanceAime', ascending: true },

    'secret':         { modes: [
      { id: 'homme', emoji: '👨', prefix: 'secretH', engine: 'solo', calmeJusqua: 1, totalQ: 10, pool: 10, quizType: 'secret', ascending: true, resultPrefix: 'secret' },
      { id: 'femme', emoji: '👩', prefix: 'secretF', engine: 'solo', calmeJusqua: 1, totalQ: 10, pool: 10, quizType: 'secret', ascending: true, resultPrefix: 'secret' }
    ] },

    // ── Test crush : amour ou simple crush ──
    // Deux séries entières plutôt que des jetons il/elle : les pronoms
    // changent la phrase dans les cinq langues (le/la, lui/elle, ihn/sie…)
    // et un remplacement mécanique finit toujours par casser un accord.
    // Le mode dit le sexe du crush, pas celui de la personne qui joue :
    // les réponses côté joueur sont écrites sans accord pour cette raison.
    // Barème explicite : « j'y pense tous les jours » pèse plus lourd que
    // « j'ai eu des frissons une fois », les points vivent dans gd.json.
    // ── Qui pourrait : deux prénoms, une question, on désigne ──
    'qui-pourrait':   { prefix: 'quiPourrait', engine: 'qui-pourrait', totalQ: 0, pool: 0, textOnly: true, distance: true },
    // ── Questions rapides : 3, 2, 1, répondez ! puis qui a gagné ──
    // Les catégories vont par tranches d'identifiants dans gd.json : une
    // question ajoutée se range en prolongeant sa tranche, ou dans une
    // nouvelle tranche avec son libellé cat_<id>.
    'questions-rapides': { prefix: 'questionsRapides', engine: 'questions-rapides', totalQ: 0, pool: 0, textOnly: true,
      categories: [['souvenir', 1, 25], ['autre', 26, 50], ['reflexe', 51, 75]] },
    // ── Le bilan de l'année à deux (jeu du Nouvel An) ──
    // Quatre manches lues dans gd.json, chacune par sa lettre de clé
    // (nouvelAn.s1, t1 et t1_q, r1, p1...) ; la manche des trophées a un
    // emoji par trophée, dans l'ordre des numéros. Un trophée ajouté prend
    // le numéro suivant et son emoji en bout de liste.
    'nouvel-an':      { prefix: 'nouvelAn', engine: 'nouvel-an', totalQ: 0, pool: 0, textOnly: true,
      manches: [['souvenirs', 's', '📸'], ['trophees', 't', '🏆'], ['retenir', 'r', '💬'], ['avenir', 'p', '✨']],
      emojisTrophees: ['😴', '⏰', '🍳', '😤', '💡', '📺', '🛍️', '🧹', '🌹', '😂', '📱', '🧘', '🤦', '🏃', '🗺️', '🍫'] },
    'oui-non':        { prefix: 'ouiNon', engine: 'oui-non', totalQ: 0, pool: 0, textOnly: true },

    // Amoureux de son meilleur ami : deux series selon le genre de l'ami, pour
    // que les questions parlent de lui ou d'elle. Points explicites dans
    // gd.json : imaginer la suite pese douze points, la rencontre avec les
    // parents en pese quatre. Trois reponses garantissent au moins le palier
    // « en train de tomber » : attendre ce baiser, avoir imagine faire
    // l'amour souvent, s'etre vu vivre en couple en detail.
    'amour-ami':      { modes: [
      { id: 'homme', emoji: '👦', prefix: 'amourAmiH', engine: 'solo', totalQ: 15, pool: 15, quizType: 'amour-ami', ascending: true, ptsExplicites: true, resultPrefix: 'amourAmi',
        planchers: [ { q: 1, o: 'd', palier: 3 }, { q: 2, o: 'd', palier: 3 }, { q: 3, o: 'd', palier: 3 } ] },
      { id: 'femme', emoji: '👧', prefix: 'amourAmiF', engine: 'solo', totalQ: 15, pool: 15, quizType: 'amour-ami', ascending: true, ptsExplicites: true, resultPrefix: 'amourAmi',
        planchers: [ { q: 1, o: 'd', palier: 3 }, { q: 2, o: 'd', palier: 3 }, { q: 3, o: 'd', palier: 3 } ] }
    ] },
    'crush':          { modes: [
      { id: 'homme', emoji: '👦', prefix: 'crushH', engine: 'solo', totalQ: 35, pool: 35, quizType: 'crush', ascending: true, ptsExplicites: true, resultPrefix: 'crush' },
      { id: 'femme', emoji: '👧', prefix: 'crushF', engine: 'solo', totalQ: 35, pool: 35, quizType: 'crush', ascending: true, ptsExplicites: true, resultPrefix: 'crush' }
    ] },

    'couche':         { modes: [
      { id: 'homme', emoji: '👨', prefix: 'coucheH', engine: 'solo', calmeDes: 3, totalQ: 15, pool: 15, quizType: 'couche', ascending: true, resultPrefix: 'couche' },
      { id: 'femme', emoji: '👩', prefix: 'coucheF', engine: 'solo', calmeDes: 3, totalQ: 15, pool: 15, quizType: 'couche', ascending: true, resultPrefix: 'couche' }
    ] },

    // ── « Mon ex pense-t-il / pense-t-elle encore a moi » ──
    // Deux series pour la meme raison que les deux tests ci-dessus : les
    // reponses parlent de l'ex a la troisieme personne, les accords francais
    // ne se devinent pas. Les quinze questions sont posees a chaque fois, le
    // maximum est donc toujours 150 et les quatre paliers tombent sur des
    // bornes fixes. Les deux series partagent leurs paliers, sous « ex ».
    // ── Test red flag (26 octobre 2026, Thomas) ──
    // On dit d'abord si la personne a laquelle on pense est un homme ou une
    // femme, et la serie change : pas seulement les pronoms, une partie des
    // questions (ce qu'il dit des femmes et ce qu'il fait d'un non d'un cote,
    // les tests et la tete pendant des jours de l'autre), ecrites d'apres ce
    // que les gens citent le plus quand on leur demande leurs plus gros red
    // flags. Bareme explicite dans gd.json : chaque question pese de 3 a 8
    // selon sa gravite (serveurs et ex : 3 ; jalousie, coleres, excuses,
    // proches : 5 ou 6 ; le non, la colere physique et la peur : 8), 100
    // points par serie, neuf paliers partages sous « redFlag » (bornes hautes
    // des huit premiers : « parfois » a toutes les questions fait 23 points et
    // reste dans les signaux faibles, « souvent » partout 61, le gros red
    // flag). Les planchers : une main levee (q9) vaut a elle seule le dernier
    // palier, la peur de sa reaction (q10) et un non qui ne lache pas (q4)
    // l'avant-dernier, l'isolement (q13) le septieme, le telephone fouille
    // (q5), l'explosion (q6) et la surveillance (q17) le sixieme, quoi que
    // disent les dix-neuf autres reponses. Les deux series repetent les
    // memes tableaux : verifie-pools.js lit QUIZ_CONFIG par eval, sans
    // variable libre.
    'red-flag':       { modes: [
      { id: 'homme', emoji: '👨', prefix: 'redFlagH', engine: 'solo', calmeDes: 3, sansOffreDes: 9, totalQ: 20, pool: 20, quizType: 'red-flag', ascending: true, ptsExplicites: true, resultPrefix: 'redFlag',
        paliers: [5, 13, 25, 36, 48, 60, 73, 86],
        planchers: [{ q: 9, o: 'd', palier: 9 }, { q: 10, o: 'd', palier: 8 }, { q: 4, o: 'd', palier: 8 }, { q: 13, o: 'd', palier: 7 }, { q: 5, o: 'd', palier: 6 }, { q: 6, o: 'd', palier: 6 }, { q: 17, o: 'd', palier: 6 }] },
      { id: 'femme', emoji: '👩', prefix: 'redFlagF', engine: 'solo', calmeDes: 3, sansOffreDes: 9, totalQ: 20, pool: 20, quizType: 'red-flag', ascending: true, ptsExplicites: true, resultPrefix: 'redFlag',
        paliers: [5, 13, 25, 36, 48, 60, 73, 86],
        planchers: [{ q: 9, o: 'd', palier: 9 }, { q: 10, o: 'd', palier: 8 }, { q: 4, o: 'd', palier: 8 }, { q: 13, o: 'd', palier: 7 }, { q: 5, o: 'd', palier: 6 }, { q: 6, o: 'd', palier: 6 }, { q: 17, o: 'd', palier: 6 }] }
    ] },

    // ── Test love bombing (6 novembre 2026) ──
    // Une seule serie sur « cette personne », homme ou femme : le love
    // bombing se fait dans les deux sens et les questions ne changent pas
    // avec le genre. Vingt situations dans l'ordre d'une histoire (le debut,
    // les limites, les proches, puis la suite du cycle), d'ou dansLOrdre.
    // Bareme explicite dans gd.json : chaque question pese de 2 a 8 selon ce
    // qu'elle dit (ce qu'en disent les proches : 2 ; les mots d'ame soeur,
    // les cadeaux, l'idealisation, les ex : 3 ; le premier « je t'aime » et
    // les messages : 5 ; la culpabilite, l'escalade, les projets presses : 6 ;
    // les proches qu'on fait choisir et l'intensite qui s'effondre : 7 ; la
    // reaction a un non et la peur : 8), 100 points. « Parfois » partout fait
    // 21 points (quelques signaux), « souvent » partout 61 (tres probable).
    // Les planchers : avoir souvent peur de sa reaction (q19 d) vaut a lui
    // seul le dernier palier, en avoir peur parfois (q19 c) et avoir du
    // choisir entre ses proches et la relation (q11 d) l'avant-dernier, un
    // non qui se paie (q8 d) et la personne du debut qu'on court rattraper
    // (q14 d) le troisieme.
    // ── Avons-nous besoin d'une therapie de couple ? (28 novembre 2026) ──
    // Vingt questions dans l'ordre : les disputes, la vie a deux, la
    // confiance et les projets, l'envie de partir, puis trois questions de
    // securite. Bareme explicite dans gd.json, 100 points : des disputes
    // presque tous les jours 4, le mepris 8, l'infidelite dont on ne se remet
    // pas 7, un geste violent 10, la peur 10. Le dernier verdict, « D'abord,
    // de l'aide pour vous », vaut 100 points tout juste : on n'y arrive
    // qu'avec la pire reponse partout, ou par un plancher. Les planchers : un
    // geste violent (q18 b, c, d), la peur qui revient (q19 c, d) et le
    // controle de tous les instants (q20 d) valent le dernier palier, car une
    // therapie de couple n'est pas le bon outil quand l'un a peur de l'autre ;
    // la peur rare (q19 b), le controle parfois (q20 c), le mepris frequent
    // (q4 d) et l'envie de partir deja dite (q14 d) l'avant-dernier ; l'envie
    // de partir serieuse (q14 c) et l'infidelite dont on ne se remet pas
    // (q10 d) le troisieme.
    // Au dernier palier (de la violence, la peur ou le controle), le verdict
    // dit qu'une therapie de couple n'est pas le bon outil : l'encart de
    // l'evaluation, qui se fait a deux, ne s'affiche pas dessous
    // (sansOffreDes).
    'therapie-couple': { prefix: 'therapieCouple', engine: 'solo', calmeDes: 3, totalQ: 20, pool: 20, quizType: 'therapie-couple', ascending: true, ptsExplicites: true, dansLOrdre: true,
                        paliers: [12, 28, 45, 99], sansOffreDes: 5,
                        planchers: [{ q: 18, o: 'b', palier: 5 }, { q: 18, o: 'c', palier: 5 }, { q: 18, o: 'd', palier: 5 }, { q: 19, o: 'c', palier: 5 }, { q: 19, o: 'd', palier: 5 },
                                    { q: 20, o: 'd', palier: 5 }, { q: 19, o: 'b', palier: 4 }, { q: 20, o: 'c', palier: 4 }, { q: 4, o: 'd', palier: 4 }, { q: 14, o: 'd', palier: 4 },
                                    { q: 14, o: 'c', palier: 3 }, { q: 10, o: 'd', palier: 3 }] },
    // ── Les quatre cavaliers de l'apocalypse (John Gottman) ──
    // Un diagnostic a quatre causes (DIAGNOSTIC_AXES.cavaliers), vingt
    // questions dans l'ordre critique, mepris, defensive, mur, cinq fois.
    // Chaque reponse pese sur le cavalier de sa question : rien pour la
    // reaction saine ni pour « rarement », 2 pour « parfois », 4 pour
    // « souvent » ; le mepris pese plus lourd (moqueries et superiorite 5,
    // insultes 3 des la premiere fois, 6 parfois, 8 souvent). Seuil de 20 %
    // au lieu de 30 : une seule reponse « souvent » suffit a nommer un
    // cavalier, et une insulte de temps en temps fait ressortir le mepris.
    'cavaliers':      { prefix: 'cavaliers', engine: 'diagnostic', totalQ: 20, pool: 20, quizType: 'cavaliers', seuil: 20 },
    // ── Le test gaslighting (28 novembre 2026) ──
    // Vingt questions dans l'ordre : les faits nies, le ressenti balaye, la
    // personne traitee de folle, l'isolement, puis ce que ca fait, et la
    // peur. 100 points : « tu exageres » de temps en temps 2, « tu perds la
    // tete » souvent 8, la peur souvent 10. Planchers : la peur souvent
    // (q20 d) va au dernier palier, la peur parfois (q20 c) et « tu perds la
    // tete » souvent (q9 d) a l'avant-dernier, nier ce que vous avez vu (q2 d),
    // nier malgre la preuve (q13 d) et vos proches traites de menteurs (q12 d)
    // au troisieme.
    'gaslighting':    { prefix: 'gaslighting', engine: 'solo', calmeDes: 2, totalQ: 20, pool: 20, quizType: 'gaslighting', ascending: true, ptsExplicites: true, dansLOrdre: true,
                        paliers: [9, 29, 49, 74],
                        planchers: [{ q: 20, o: 'd', palier: 5 }, { q: 20, o: 'c', palier: 4 }, { q: 9, o: 'd', palier: 4 },
                                    { q: 2, o: 'd', palier: 3 }, { q: 13, o: 'd', palier: 3 }, { q: 12, o: 'd', palier: 3 }] },
    // ── Le test situationship (28 novembre 2026) ──
    // Quinze questions sur « cette personne », 100 points : plus c'est haut,
    // plus l'histoire ressemble a une situationship. Le mot pose sur
    // l'histoire pese 10, les sorties de derniere minute 8, ce que vous
    // ressentez 8. Planchers : une autre relation a cote (q14 d) va au
    // dernier palier, « rien de serieux » (q12 d) et les autres personnes
    // qu'elle voit (q8 d) a l'avant-dernier, « on verra » (q1 d) et le doute
    // sur une autre relation (q14 c) au troisieme.
    'situationship':  { prefix: 'situationship', engine: 'solo', calmeDes: 4, totalQ: 15, pool: 15, quizType: 'situationship', ascending: true, ptsExplicites: true, dansLOrdre: true,
                        paliers: [15, 35, 55, 75],
                        planchers: [{ q: 14, o: 'd', palier: 5 }, { q: 12, o: 'd', palier: 4 }, { q: 8, o: 'd', palier: 4 },
                                    { q: 1, o: 'd', palier: 3 }, { q: 14, o: 'c', palier: 3 }] },
    'love-bombing':   { prefix: 'loveBombing', engine: 'solo', calmeDes: 2, totalQ: 20, pool: 20, quizType: 'love-bombing', ascending: true, ptsExplicites: true, dansLOrdre: true,
                        paliers: [12, 27, 45, 65],
                        planchers: [{ q: 19, o: 'd', palier: 5 }, { q: 19, o: 'c', palier: 4 }, { q: 11, o: 'd', palier: 4 }, { q: 8, o: 'd', palier: 3 }, { q: 14, o: 'd', palier: 3 }] },

    'ex':             { modes: [
      { id: 'homme', emoji: '👨', prefix: 'exH', engine: 'solo', calmeJusqua: 1, totalQ: 15, pool: 15, quizType: 'ex', ascending: true, resultPrefix: 'ex' },
      { id: 'femme', emoji: '👩', prefix: 'exF', engine: 'solo', calmeJusqua: 1, totalQ: 15, pool: 15, quizType: 'ex', ascending: true, resultPrefix: 'ex' }
    ] },

    // ── Bebe quiz (solo scoring, descending: more ready = higher score) ──

    // ── Les Z'Amours (TV game-show: guess & reveal + 45s final) ──
    'zamours':        { prefix: 'zamours', engine: 'zamours', totalQ: 14, pool: 60 },
    'tentation':      { prefix: 'tentation', engine: 'tentation', totalQ: 12, pool: 30, ascending: true }
  };

  var config = QUIZ_CONFIG[quizType];
  if (!config) {
    container.innerHTML = '<p class="text-center text-muted-foreground">Quiz non disponible.</p>';
    return;
  }
  // Une page a deux formats peut en imposer un dans certaines langues
  // (modeParLangue : { en: 'femme' }) : quand les textes de la langue sont
  // neutres, l'ecran de choix ne servirait a rien. Le mode retenu devient la
  // configuration, comme si la page n'en avait qu'un.
  if (config.modes && config.modeParLangue && config.modeParLangue[lang]) {
    for (var mi = 0; mi < config.modes.length; mi++) {
      if (config.modes[mi].id === config.modeParLangue[lang]) { config = config.modes[mi]; break; }
    }
  }

  // Préfixes de données dont ce quiz a besoin. tgd ne consulte jamais que le
  // préfixe demandé et son alias, auxquels s'ajoutent le préfixe de résultats
  // quand il diffère et le repli 'couple' du quiz sain. Sans cette liste, la
  // page téléchargeait les trente préfixes du fichier complet.
  // Les alias ne sont pas listés : le build émet chaque fragment sous les deux
  // noms, donc une seule requête suffit quelle que soit la langue.
  // Une page à deux formats a besoin des données des deux : le choix se fait
  // après le chargement, on ne peut pas attendre de savoir lequel sera retenu.
  function prefixesNecessaires(cfg) {
    var l = [];
    function ajoute(p) { if (p && l.indexOf(p) === -1) l.push(p); }
    (cfg.modes || [cfg]).forEach(function(m) {
      ajoute(m.prefix);
      ajoute(m.resultPrefix);
      (m.prefixesExtra || []).forEach(ajoute);
      // Repli du quiz sain : ses questions n'existent sous « couple » qu'en
      // francais. Le demander dans les autres langues declenchait un 404 a
      // chaque chargement de la page, pour un fragment qui n'existe pas.
      if (m.prefix === 'healthy' && lang === 'fr') ajoute('couple');
    });
    return l;
  }

  // ─── Pages à deux formats ────────────────────────────────
  // Les libellés du choix vivent avec les questions, sous le préfixe du quiz :
  // « genant.modeTestTitre », « genant.modeJeuDesc »…
  // Range les questions selon une liste d'identifiants, puis melange a
  // l'interieur du bloc de tete (les « limite » premieres) et du bloc de queue.
  function ordonnerParPriorite(questions, ordre, limite) {
    var rang = {};
    for (var i = 0; i < ordre.length; i++) rang[ordre[i]] = i;
    var triees = questions.slice().sort(function (a, b) {
      var ra = (rang[a.id] === undefined) ? 9999 : rang[a.id];
      var rb = (rang[b.id] === undefined) ? 9999 : rang[b.id];
      return ra - rb;
    });
    if (!limite || limite >= triees.length) return QuizEngine.shuffleArray(triees);
    return QuizEngine.shuffleArray(triees.slice(0, limite))
      .concat(QuizEngine.shuffleArray(triees.slice(limite)));
  }

  function texteMode(cfg, id, champ, repli) {
    var cle = cfg.prefix + '.mode' + id.charAt(0).toUpperCase() + id.slice(1) + champ;
    var v = QuizEngine.tgd(cle, null);
    return (v && v !== cle) ? v : repli;
  }

  // Un récit qui garde ses questions de sécurité pour la fin ne donne pas de
  // premier résultat (SoloTest, quiz-engine-core.js) : il ne l'annonce pas.
  function sansEtape(m) {
    return !!(m.dansLOrdre && ((m.planchers || []).length || (m.plafonds || []).length || m.sansOffreDes));
  }

  function afficherChoixDeMode(racine) {
    var base = racine.modes[0].prefix;
    var lu = function(champ, repli) {
      var cle = base + '.' + champ;
      var v = QuizEngine.tgd(cle, null);
      return (v && v !== cle) ? v : repli;
    };
    container.innerHTML = '';
    container.appendChild(QuizEngine.ecranModes({
      icone: lu('modesIcone', '😳'),
      titre: lu('modesTitre', ''),
      nb: racine.modes[0].totalQ,
      sansEtape: sansEtape(racine.modes[0]),
      modes: racine.modes.map(function(m) {
        return { id: m.id, emoji: m.emoji, titre: texteMode(racine.modes[0], m.id, 'Titre', m.id), nb: m.totalQ, sansEtape: sansEtape(m) };
      }),
      onChoix: function(id) {
        for (var i = 0; i < racine.modes.length; i++) {
          if (racine.modes[i].id !== id) continue;
          config = racine.modes[i];
          // L'ordre de priorite est declare une fois sur la page : les deux
          // formats posent les memes questions, dans le meme ordre.
          if (racine.ordre && !config.ordre) config.ordre = racine.ordre;
          poserRetourAuxModes(racine, lu('modesRetour', 'Changer de format'));
          initFromData();
          return;
        }
      }
    }));
  }

  // Le bouton de retour est posé à côté du moteur, pas dedans : les moteurs
  // vident leur conteneur à chaque écran, il n'y survivrait pas.
  function poserRetourAuxModes(racine, libelle) {
    var ancien = document.getElementById('quiz-modes-retour');
    if (ancien) ancien.remove();
    var b = document.createElement('button');
    b.id = 'quiz-modes-retour';
    b.type = 'button';
    b.className = 'quiz-modes-retour';
    b.innerHTML = '<span aria-hidden="true">&larr;</span> ' + libelle;
    b.addEventListener('click', function() {
      var retour = function () {
        b.remove();
        config = racine;
        initFromData();
      };
      // Une partie a distance est en cours : changer de format la casse pour
      // deux personnes. On demande, et si oui l'autre apprend qui a annule.
      var salon = window.QCSalon && window.QCSalon.actif;
      if (salon) {
        window.QCSalon.confirmerAnnulation(function () { salon.annuler(); retour(); });
        return;
      }
      retour();
    });
    container.parentNode.insertBefore(b, container.nextSibling);
  }

  // ─── L'arrivee par un lien de salon ──────────────────────
  // « ?salon=CODE » dans l'adresse : quelqu'un a recu un lien ou scanne un QR
  // code. On saute l'ecran de choix du format, on demande juste son prenom,
  // et le salon prend la main jusqu'a ce que le createur envoie le depart.
  var salonTraite = false;
  function lireCodeSalon() {
    var m = /[?&]salon=([^&#]+)/.exec(location.search || '');
    return m ? decodeURIComponent(m[1]) : null;
  }
  // La configuration qui sait jouer a distance : le format qui le declare
  // sur une page a plusieurs formats, la page elle-meme sinon.
  function configDistance(racine) {
    if (racine.modes) {
      for (var i = 0; i < racine.modes.length; i++) if (racine.modes[i].distance) return racine.modes[i];
      return null;
    }
    return racine.distance ? racine : null;
  }
  // Le format que le createur a choisi, s'il y en a plusieurs sur la page.
  function modeParId(racine, id) {
    if (!racine.modes || !id) return null;
    for (var i = 0; i < racine.modes.length; i++) {
      if (racine.modes[i].id === id && racine.modes[i].distance) return racine.modes[i];
    }
    return null;
  }
  // La partie rejointe, en attente du moteur : il se construit comme
  // d'habitude, trouve le salon dans sa configuration (optionsDistance),
  // remet ses questions dans l'ordre du createur et demarre.
  var partieRejointe = null;
  function optionsDistance(cfg, pool) {
    var o = { distance: !!cfg.distance, quizType: quizType, modeId: cfg.id || null, pool: pool || null };
    if (partieRejointe) {
      o.salon = partieRejointe.salon;
      o.moiInfo = partieRejointe.moi;
      o.partenaireInfo = partieRejointe.createur;
      o.idsDepart = partieRejointe.ids;
      partieRejointe = null;
    }
    return o;
  }
  function etendre(a, b) {
    for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) a[k] = b[k];
    return a;
  }
  function demarrerRejointe(code, cible, racine) {
    QuizEngine.chargerSalon(function (S) {
      if (!S) { initFromData(); return; }
      var retourNormal = function () { S.retirerCodeDeUrl(); initFromData(); };
      S.formulaireRejoindre(container, {
        code: S.normaliserCode(code), needsGender: !!cible.needsGender,
        onValider: function (moi, codeOk) {
          S.rejoindre({
            code: codeOk, quizType: quizType, moi: moi, container: container,
            onDepart: function (dep, salon) {
              config = modeParId(racine, dep.modeId) || cible;
              if (racine.ordre && !config.ordre) config.ordre = racine.ordre;
              partieRejointe = { salon: salon, moi: moi, createur: dep.createur, ids: dep.ids || [] };
              initFromData();
            },
            onErreur: function (motif) {
              S.ecranErreur(container, S.messageErreur(motif), { onRetour: retourNormal });
            }
          });
        },
        onRetour: retourNormal
      });
    });
  }

  // Load translations then initialize
  var _dataAttempt = 0;
  var _repliComplet = false;
  function initFromData() {
    if (!salonTraite) {
      var codeSalon = lireCodeSalon();
      var cibleSalon = codeSalon ? configDistance(config) : null;
      if (cibleSalon) {
        // Les donnees du format vise doivent etre la, comme pour l'ecran des
        // formats : meme sonde, memes retentatives. Qui de nous deux range ses
        // questions par theme, et le couple sain lit les siennes sous
        // « couple » en francais : une cle suffit parmi celles possibles.
        var sondesS = [cibleSalon.prefix + (cibleSalon.engine === 'duo-vote' ? '.quotidien1' : '.q1')];
        if (cibleSalon.engine === 'healthy') sondesS.push('couple.q1');
        var donneesLa = sondesS.some(function (k) { var v = QuizEngine.tgd(k, null); return v && v !== k; });
        if (!donneesLa) {
          if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
          if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
          showUnavailable(config);
          return;
        }
        salonTraite = true;
        demarrerRejointe(codeSalon, cibleSalon, config);
        return;
      }
      salonTraite = true;
    }
    // Une page à deux formats commence par demander lequel. Le mode retenu
    // remplace la configuration : tout ce qui suit se déroule ensuite comme
    // pour un quiz ordinaire.
    // Mais d'abord, la sonde : le chargeur rappelle ce callback même quand
    // aucune donnée n'a pu être téléchargée, et l'écran de choix se dessinait
    // alors avec ses replis, icône générique, « homme »/« femme » sans texte.
    // C'est l'écran qu'a vu le rendu de la Search Console, dont le budget
    // réseau coupe volontiers les fetch. Même mécanique que le plateau :
    // repli sur le fichier complet, trois retentatives espacées, et l'écran
    // d'indisponibilité plutôt qu'un squelette à moitié vide.
    if (config.modes) {
      var sondeM = config.modes[0].prefix + '.q1';
      var vM = QuizEngine.tgd(sondeM, null);
      if (!vM || vM === sondeM) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      afficherChoixDeMode(config);
      return;
    }

    // Le plateau vérifie lui aussi ses propres données : ses cases, mais
    // surtout les paquets empruntés aux autres jeux.
    if (config.engine === 'plateau') {
      var sondeP = config.prefix + '.souvenir1';
      var sondeC = 'actionVerite.classique_q1';
      var manque = function(k) { return !QuizEngine.tgd(k, null) || QuizEngine.tgd(k, null) === k; };
      if (manque(sondeP) || manque(sondeC)) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.BoardGame({ container: container, prefix: config.prefix, lang: lang });
      return;
    }

    // Qui de nous deux lit quatre familles de questions : il vérifie la
    // première de chacune avant de démarrer.
    if (config.engine === 'duo-vote') {
      var themes = ['quotidien', 'amour', 'caractere', 'drole'];
      var absent = themes.some(function(t) {
        var k = config.prefix + '.' + t + '1';
        return !QuizEngine.tgd(k, null) || QuizEngine.tgd(k, null) === k;
      });
      if (absent) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.DuoVoteGame(etendre({ container: container, prefix: config.prefix, lang: lang }, optionsDistance(config)));
      return;
    }

    // Les dilemmes sont stockés par paires : d{N} porte l'avantage, d{N}_mais
    // la contrepartie. Un dilemme sans sa contrepartie n'a pas de sens, on
    // n'en garde donc que les paires complètes.
    if (config.engine === 'dilemme') {
      var dilemmes = [];
      for (var di = 1; di <= 300; di++) {
        var haut = QuizEngine.tgd(config.prefix + '.d' + di, null);
        var bas = QuizEngine.tgd(config.prefix + '.d' + di + '_mais', null);
        if (!haut || haut === config.prefix + '.d' + di) continue;
        if (!bas || bas === config.prefix + '.d' + di + '_mais') continue;
        dilemmes.push({ id: di, haut: haut, bas: bas });
      }
      if (dilemmes.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.DilemmeGame({ container: container, prefix: config.prefix, lang: lang, dilemmes: dilemmes });
      return;
    }

    // Je n'ai jamais : cent affirmations numérotées, sans options. On lit
    // tout le réservoir d'un coup, le moteur fait ses tirages dedans.
    if (config.engine === 'jamais') {
      var affirmations = [];
      for (var ji = 1; ji <= 100; ji++) {
        var cleJ = config.prefix + '.q' + ji;
        var texteJ = QuizEngine.tgd(cleJ, null);
        if (!texteJ || texteJ === cleJ) continue;
        affirmations.push({ id: ji, texte: texteJ });
      }
      if (affirmations.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.JamaisGame(etendre({ container: container, prefix: config.prefix, lang: lang, questions: affirmations }, optionsDistance(config)));
      return;
    }
    // C'est un 10 mais : même chargement, un réservoir de cartes numérotées
    // lu en entier. Chaque carte porte ses deux formes entre accolades.
    if (config.engine === 'dix-mais') {
      var cartesDM = [];
      for (var dmi = 1; dmi <= 90; dmi++) {
        var cleDM = config.prefix + '.q' + dmi;
        var texteDM = QuizEngine.tgd(cleDM, null);
        if (!texteDM || texteDM === cleDM) continue;
        cartesDM.push({ id: dmi, texte: texteDM });
      }
      if (cartesDM.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.DixMaisGame(etendre({ container: container, prefix: config.prefix, lang: lang, cartes: cartesDM }, optionsDistance(config)));
      return;
    }
    // Tu préfères : les cent dilemmes, deux réponses chacun (q1a, q1b).
    if (config.engine === 'preferes') {
      var dilemmesPf = [];
      for (var pfi = 1; pfi <= 160; pfi++) {
        var oa = QuizEngine.tgd(config.prefix + '.q' + pfi + 'a', ''), ob = QuizEngine.tgd(config.prefix + '.q' + pfi + 'b', '');
        if (oa && ob && oa.indexOf(config.prefix + '.') !== 0) dilemmesPf.push({ id: pfi });
      }
      if (dilemmesPf.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.PreferesGame({ container: container, prefix: config.prefix, lang: lang, questions: dilemmesPf });
      return;
    }
    // Le quiz de la Saint-Valentin : dix questions à quatre réponses (q1a à q1d).
    if (config.engine === 'valentin') {
      var questionsVa = [];
      for (var va = 1; va <= config.totalQ; va++) {
        if (['', 'a', 'b', 'c', 'd'].every(function (x) { var v = QuizEngine.tgd(config.prefix + '.q' + va + x, ''); return v && v.indexOf(config.prefix + '.') !== 0; })) questionsVa.push({ id: va, options: ['a', 'b', 'c', 'd'].map(function (x) { return { id: x }; }) });
      }
      if (questionsVa.length < config.totalQ) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.ValentinQuiz({ container: container, prefix: config.prefix, lang: lang, questions: questionsVa, signes: config.signes });
      return;
    }
    // Me connais-tu vraiment ? Quatre réponses par question (q1a à q1d).
    if (config.engine === 'defi') {
      var questionsDf = [];
      config.signes.forEach(function (signes, i) {
        if (['', 'a', 'b', 'c', 'd'].every(function (x) { var v = QuizEngine.tgd(config.prefix + '.q' + (i + 1) + x, ''); return v && v.indexOf(config.prefix + '.') !== 0; })) questionsDf.push({ id: i + 1, signes: signes.split('|') });
      });
      if (questionsDf.length < 10) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.DefiGame({ container: container, prefix: config.prefix, lang: lang, questions: questionsDf });
      return;
    }
    // Qui pourrait : même chargement que le je n'ai jamais, un réservoir
    // de questions numérotées lu en entier, le moteur fait le tirage.
    if (config.engine === 'qui-pourrait') {
      var qpQuestions = [];
      for (var qpi = 1; qpi <= 108; qpi++) {
        var cleQp = config.prefix + '.q' + qpi;
        var texteQp = QuizEngine.tgd(cleQp, null);
        if (!texteQp || texteQp === cleQp) continue;
        qpQuestions.push({ id: qpi, texte: texteQp });
      }
      if (qpQuestions.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.QuiPourraitGame(etendre({ container: container, prefix: config.prefix, lang: lang, questions: qpQuestions }, optionsDistance(config)));
      return;
    }

    // Questions rapides : même chargement, et chaque question reçoit la
    // catégorie de sa tranche (souvenir à deux, sur l'autre, réflexe), que
    // le moteur entrelace au tirage.
    if (config.engine === 'questions-rapides') {
      var rqQuestions = [];
      (config.categories || []).forEach(function(c) {
        for (var rqi = c[1]; rqi <= c[2]; rqi++) {
          var cleRq = config.prefix + '.q' + rqi;
          var texteRq = QuizEngine.tgd(cleRq, null);
          if (!texteRq || texteRq === cleRq) continue;
          rqQuestions.push({ id: rqi, texte: texteRq, cat: c[0] });
        }
      });
      if (rqQuestions.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.RapiditeGame({ container: container, prefix: config.prefix, lang: lang, questions: rqQuestions });
      return;
    }

    // Le bilan de l'année : les quatre manches, et pour les trophées la
    // question qui va avec chacun (t<N>_q) et son emoji.
    if (config.engine === 'nouvel-an') {
      var naManches = (config.manches || []).map(function(m) {
        var naQuestions = [];
        for (var nai = 1; nai <= 40; nai++) {
          var cleNa = config.prefix + '.' + m[1] + nai;
          var texteNa = QuizEngine.tgd(cleNa, null);
          if (!texteNa || texteNa === cleNa) continue;
          var qNa = { id: m[1] + nai, texte: texteNa };
          if (m[1] === 't') {
            var questionNa = QuizEngine.tgd(cleNa + '_q', null);
            qNa.question = questionNa && questionNa !== cleNa + '_q' ? questionNa : '';
            qNa.emoji = (config.emojisTrophees || [])[nai - 1] || '🏆';
          }
          naQuestions.push(qNa);
        }
        return { id: m[0], emoji: m[2], trophees: m[1] === 't', questions: naQuestions };
      });
      if (!naManches.length || naManches.some(function(m) { return !m.questions.length; })) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.NouvelAnGame({ container: container, prefix: config.prefix, lang: lang, manches: naManches });
      return;
    }

    // Oui ou non : même chargement, un réservoir de situations numérotées lu
    // en entier. L'identifiant de chaque situation est son rang, c'est lui
    // qui rattache les votes en base : une traduction manquante saute sans
    // décaler les votes de personne.
    if (config.engine === 'oui-non') {
      var onQuestions = [];
      for (var oni = 1; oni <= 120; oni++) {
        var cleOn = config.prefix + '.q' + oni;
        var texteOn = QuizEngine.tgd(cleOn, null);
        if (!texteOn || texteOn === cleOn) continue;
        onQuestions.push({ id: oni, texte: texteOn });
      }
      if (onQuestions.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.OuiNonGame({ container: container, prefix: config.prefix, lang: lang, questions: onQuestions });
      return;
    }

    // Phrases à compléter : vingt phrases numérotées, lues d'un coup. Le
    // moteur mélange et pose l'écran de choix du mode avant de commencer.
    if (config.engine === 'phrases') {
      var phrases = [];
      for (var phi = 1; phi <= 20; phi++) {
        var clePh = config.prefix + '.q' + phi;
        var textePh = QuizEngine.tgd(clePh, null);
        if (!textePh || textePh === clePh) continue;
        phrases.push({ id: phi, texte: textePh });
      }
      if (phrases.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.PhrasesGame({ container: container, prefix: config.prefix, lang: lang, questions: phrases });
      return;
    }

    // Pour ou contre : les propositions sont rangées par famille, mais leur
    // identifiant est leur rang global, indépendant de la famille. Il est
    // incrémenté avant la vérification du texte pour qu'une traduction
    // manquante décale les votes de personne.
    if (config.engine === 'pour-contre') {
      var famillesPC = config.familles || [];
      var propositions = [], rang = 0;
      famillesPC.forEach(function(f) {
        var cleTheme = config.prefix + '.theme_' + f.id;
        var theme = QuizEngine.tgd(cleTheme, null);
        if (!theme || theme === cleTheme) theme = '';
        for (var pi = 1; pi <= f.n; pi++) {
          rang++;
          var clePC = config.prefix + '.' + f.id + pi;
          var textePC = QuizEngine.tgd(clePC, null);
          if (!textePC || textePC === clePC) continue;
          propositions.push({ id: rang, texte: textePC, theme: theme });
        }
      });
      if (propositions.length === 0) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.PourContreGame({ container: container, prefix: config.prefix, lang: lang, questions: propositions });
      return;
    }

    // Le quiz marrant tire lui-même ses questions, autant dans chacune de ses
    // six familles, pour qu'une partie ne tombe pas vingt fois sur la même
    // veine. Il vérifie la première question de chaque famille avant de
    // démarrer.
    if (config.engine === 'funny') {
      var familles = config.familles || [];
      var manquante = familles.some(function(f) {
        var k = config.prefix + '.' + f.id + '1';
        return !QuizEngine.tgd(k, null) || QuizEngine.tgd(k, null) === k;
      });
      if (manquante) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      // le réservoir est bien plus grand qu'une partie : « autres questions »
      // a un sens sur l'écran de fin
      new QuizEngine.FunnyQuiz({ container: container, prefix: config.prefix, lang: lang,
        familles: familles, total: config.totalQ, ordonne: !!config.ordonne });
      return;
    }

    // La roue des gages ne lit pas des questions numérotées mais des familles
    // de gages : elle vérifie elle-même que ses données sont là.
    if (config.engine === 'roue') {
      var sondeR = config.prefix + '.' + (config.segments || ['bisou'])[0] + '1';
      if (!QuizEngine.tgd(sondeR, null) || QuizEngine.tgd(sondeR, null) === sondeR) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      new QuizEngine.WheelGame({ container: container, prefix: config.prefix, lang: lang, segments: config.segments });
      return;
    }

    // Le moteur de cartes ne lit pas des questions numérotées mais des paquets
    // par ambiance : il vérifie lui-même que ses données sont là.
    if (config.engine === 'party') {
      var sonde = config.prefix + '.' + (config.series || ['classique'])[0] + '_q1';
      if (!QuizEngine.tgd(sonde, null) || QuizEngine.tgd(sonde, null) === sonde) {
        if (!_repliComplet) { _repliComplet = true; QuizEngine.loadAllTranslations(lang, initFromData); return; }
        if (_dataAttempt < 3) { _dataAttempt++; setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt); return; }
        showUnavailable(config);
        return;
      }
      initPartyGame(config);
      return;
    }

    var textOnly = config.textOnly || false;
    var questions = parseGdQuestions(config.prefix, config.pool + 10, config.ascending, textOnly);

    // Fallback: healthy quiz uses 'couple' prefix if 'healthy' has no questions
    if (questions.length === 0 && config.prefix === 'healthy') {
      questions = parseGdQuestions('couple', config.pool + 10, config.ascending, textOnly);
    }

    if (questions.length === 0) {
      // The data (gd-*.json) is likely still loading or a transient fetch
      // failed. Keep the "loading" placeholder visible and retry a few times
      // before showing the unavailable fallback - so slow connections and
      // crawlers never flash "quiz unavailable" on a page that is actually fine.
      // Premier échec : on recharge le fichier complet. Si le découpage par
      // préfixe avait laissé passer quelque chose, ce repli le rattrape et le
      // quiz se comporte exactement comme avant.
      if (!_repliComplet) {
        _repliComplet = true;
        QuizEngine.loadAllTranslations(lang, initFromData);
        return;
      }
      if (_dataAttempt < 3) {
        _dataAttempt++;
        setTimeout(function() { QuizEngine.loadAllTranslations(lang, initFromData); }, 700 * _dataAttempt);
        return;
      }
      showUnavailable(config);
      return;
    }

    // Le reservoir complet, avant tirage : le mode a distance en a besoin pour
    // remettre les questions dans l'ordre choisi par le createur de la partie.
    var poolComplet = questions.slice();

    // Randomly select totalQ questions from pool if pool > totalQ
    var hasRandomPool = questions.length > config.totalQ;
    if (config.dansLOrdre) {
      // Un récit, de la rupture à aujourd'hui : les questions se lisent dans
      // l'ordre du fichier, comme le diagnostic et la balance.
      questions.sort(function (a, b) { return a.id - b.id; });
    } else if (config.ordre && config.ordre.length) {
      // Ordre de priorite fixe : les questions les plus decisives d'abord, pour
      // qu'une version courte mesure bien ce qu'elle annonce. On melange a
      // l'interieur de chaque bloc pour que deux parties ne se suivent pas
      // dans le meme ordre, sans jamais faire remonter une question du second
      // bloc dans le premier.
      questions = ordonnerParPriorite(questions, config.ordre, config.limite || 0);
    } else if (config.stratifie) {
      // Tirage stratifie : les questions posees couvrent toutes les dimensions
      // du bareme, pour que deux parties du meme couple mesurent la meme chose.
      questions = QuizEngine.tirageStratifieTester(questions, config.totalQ);
    } else if (hasRandomPool) {
      questions = QuizEngine.shuffleArray(questions).slice(0, config.totalQ);
    } else {
      questions = QuizEngine.shuffleArray(questions);
    }

    switch (config.engine) {
      case 'solo':
        initSoloQuiz(config, questions);
        break;
      case 'duo-match':
        initDuoMatchQuiz(config, questions, poolComplet);
        break;
      case 'healthy':
        initHealthyQuiz(config, questions);
        break;
      case 'coquin':
        initCoquinQuiz(config, questions);
        break;
      case 'knowledge':
        initKnowledgeQuiz(config, questions);
        break;
      case 'most':
        initMostQuiz(config, questions);
        break;
      case 'parentalite':
        initParentaliteQuiz(config, questions);
        break;
      case 'truefalse':
        initTruefalseQuiz(config, questions);
        break;
      case 'profile':
        initProfileQuiz(config, questions);
        break;
      case 'diagnostic':
        initDiagnosticQuiz(config, questions);
        break;
      case 'balance':
        initBalanceQuiz(config);
        break;
      case 'duree':
        initDureeQuiz(config);
        break;
      case 'axes':
        initAxesQuiz(config);
        break;
      case 'echelle':
        initEchelleQuiz(config);
        break;
      case 'qui-aime':
        initQuiAimeQuiz(config);
        break;
      case 'portrait':
        initPortraitQuiz(config);
        break;
      case 'survie':
        initSurvieQuiz(config);
        break;
      case 'piliers':
        initPiliersQuiz(config, questions);
        break;
      case 'chargeMentale':
        initChargeMentaleQuiz(config, questions);
        break;
      case 'zamours':
        initZamoursQuiz(config, questions);
        break;
      case 'tentation':
        initTentationQuiz(config, questions);
        break;
      default:
        showUnavailable(config);
    }
  }
  QuizEngine.loadTranslations(lang, initFromData, prefixesNecessaires(config));

  // ─── Parse questions from gd.json ─────────────────────────
  // Handles multiple key patterns:
  // - Standard: prefix.q{N} with options prefix.q{N}a/b/c/d
  // - Numeric: prefix.{N} (most, knowledge, funny in non-FR)
  // - Alt options: prefix.q{N}o0/o1/o2/o3 (testerC, amoureux in non-FR)
  // - Uppercase options: prefix.q{N}A/B/C/D (coquinQ in non-FR)
  // tgd() handles prefix aliases automatically (couple→testerC, etc.)
  function parseGdQuestions(prefix, maxQ, ascending, textOnly) {
    var questions = [];
    var consecutiveMisses = 0;
    var maxMisses = textOnly ? 5 : 3;

    for (var i = 1; i <= (maxQ || 50); i++) {
      // Try q{N} key first, then numeric {N}
      var qText = QuizEngine.tgd(prefix + '.q' + i, null);
      if (!qText || qText === prefix + '.q' + i) {
        qText = QuizEngine.tgd(prefix + '.' + i, null);
      }
      if (!qText || qText === prefix + '.q' + i || qText === prefix + '.' + i) {
        consecutiveMisses++;
        if (questions.length > 0 && consecutiveMisses >= maxMisses) break;
        continue;
      }
      consecutiveMisses = 0;

      // Text-only quizzes (most, knowledge, funny) don't need per-question options
      if (textOnly) {
        questions.push({ id: i, text: qText, options: [] });
        continue;
      }

      // La sixieme lettre sert aux langages de l'amour, dont six situations
      // proposent « un moment a soi » en plus des cinq langages.
      var optLetters = ['a', 'b', 'c', 'd', 'e', 'f'];

      // Option discovery: prefer NATIVE options (no FR fallback) so a non-FR
      // quiz never inherits FR-only options it doesn't actually have (e.g. FR
      // distance has 4 options where non-FR natively has 3). But if a language
      // has NO native options for this question, fall back to FR-inclusive
      // lookup so fully-untranslated quizzes (e.g. non-FR common-points) still
      // render their options instead of disappearing.
      var findOptions = function(nativeOnly) {
        var opts = [];
        // Pattern 1: Standard a/b/c/d/e (FR format)
        for (var p1 = 0; p1 < optLetters.length; p1++) {
          var t1 = QuizEngine.tgd(prefix + '.q' + i + optLetters[p1], null, nativeOnly);
          if (t1 && t1 !== prefix + '.q' + i + optLetters[p1]) opts.push({ id: optLetters[p1], text: t1 });
        }
        // Pattern 2: o0/o1/o2/o3 (testerC, amoureux in non-FR)
        if (opts.length === 0) {
          for (var p2 = 0; p2 < 5; p2++) {
            var t2 = QuizEngine.tgd(prefix + '.q' + i + 'o' + p2, null, nativeOnly);
            if (t2 && t2 !== prefix + '.q' + i + 'o' + p2) opts.push({ id: optLetters[p2], text: t2 });
          }
        }
        // Pattern 3: Uppercase A/B/C/D (coquinQ in non-FR)
        if (opts.length === 0) {
          var upper = ['A', 'B', 'C', 'D', 'E'];
          for (var p3 = 0; p3 < upper.length; p3++) {
            var t3 = QuizEngine.tgd(prefix + '.q' + i + upper[p3], null, nativeOnly);
            if (t3 && t3 !== prefix + '.q' + i + upper[p3]) opts.push({ id: optLetters[p3], text: t3 });
          }
        }
        // Pattern 4: vocabulaire d'options partage (commonPoints q31+). La
        // question porte la liste des identifiants d'options, chaque libelle
        // vit une seule fois dans prefix.o_{id}. Sans ce pattern, ces
        // questions n'ont aucune option et sont silencieusement ecartees.
        if (opts.length === 0) {
          var ids = QuizEngine.tgd(prefix + '.q' + i + 'opts', null, nativeOnly);
          if (typeof ids === 'string' && ids && ids !== prefix + '.q' + i + 'opts') {
            var list = ids.split(',');
            for (var p4 = 0; p4 < list.length && p4 < optLetters.length; p4++) {
              var id = list[p4].trim();
              // Les libelles partages sont cherches sans nativeOnly : une
              // langue qui aurait oublie un libelle retombe sur le francais
              // plutot que de perdre l'option.
              var t4 = QuizEngine.tgd(prefix + '.o_' + id, null);
              if (t4 && t4 !== prefix + '.o_' + id) opts.push({ id: optLetters[p4], text: t4 });
            }
          }
        }
        return opts;
      };
      var options = findOptions(true);
      if (options.length === 0) options = findOptions(false);

      if (options.length > 0) {
        // Assign points based on scoring mode
        if (ascending) {
          for (var k = 0; k < options.length; k++) options[k].points = k;
        } else {
          var maxPts = options.length - 1;
          for (var k = 0; k < options.length; k++) options[k].points = maxPts - k;
        }
        questions.push({ id: i, text: qText, options: options });
      }
    }
    return questions;
  }

  // ─── Parse results from gd.json ───────────────────────────
  // maxScore: the real achievable max score (sum of max points per question)
  function parseGdResults(prefix, maxScore) {
    var results = [];
    // Try r{N}_t pattern (healthy, marriage, couple, distance, ado)
    for (var i = 1; i <= 10; i++) {
      var title = QuizEngine.tgd(prefix + '.r' + i + '_t', null);
      if (!title || title === prefix + '.r' + i + '_t') break;
      results.push({
        title: title,
        description: QuizEngine.tgd(prefix + '.r' + i + '_d', ''),
        advice: QuizEngine.tgd(prefix + '.r' + i + '_a', '')
      });
    }
    // Try v{N}_t pattern (divorce verdicts)
    if (results.length === 0) {
      for (var j = 1; j <= 10; j++) {
        var vTitle = QuizEngine.tgd(prefix + '.v' + j + '_t', null);
        if (!vTitle || vTitle === prefix + '.v' + j + '_t') break;
        results.push({
          title: vTitle,
          description: QuizEngine.tgd(prefix + '.v' + j + '_d', ''),
          advice: ''
        });
      }
    }
    // Try r{N}t pattern without underscore (non-FR results: r0t, r1t...)
    if (results.length === 0) {
      for (var k = 0; k <= 10; k++) {
        var rTitle = QuizEngine.tgd(prefix + '.r' + k + 't', null);
        if (!rTitle || rTitle === prefix + '.r' + k + 't') {
          if (k > 0) break;
          continue;
        }
        results.push({
          title: rTitle,
          description: QuizEngine.tgd(prefix + '.r' + k + 'd', ''),
          advice: QuizEngine.tgd(prefix + '.r' + k + 'a', '')
        });
      }
    }
    if (results.length === 0) return results;
    // Calculate score ranges based on real achievable max score
    var rangeSize = Math.ceil(maxScore / results.length);
    for (var r = 0; r < results.length; r++) {
      results[r].min = r * rangeSize;
      results[r].max = r === results.length - 1 ? maxScore : (r + 1) * rangeSize - 1;
    }
    return results;
  }

  // ─── Initializers ─────────────────────────────────────────

  // ── Barème pondéré des tests à points ───────────────────────────────────
  // Par défaut un test solo donne 0, 1, 2, 3 points selon le rang de la
  // réponse, ce qui met toutes ses questions sur le même pied. Sur un test de
  // gravité c'est faux : « il n'a pas répondu depuis trois heures » ne dit pas
  // la même chose de la dépendance que « depuis cette relation, vos projets
  // personnels ont disparu », et une tension diffuse qu'on n'explique pas ne
  // vaut pas la preuve d'un message à trois heures du matin.
  //
  // Chaque question porte donc un poids, et chaque réponse une valeur selon son
  // rang, du plus sain au pire. La valeur monte lentement puis fort : répondre
  // « parfois » partout ne doit pas suffire à déclencher un verdict alarmant.
  //   3 = fondamental   2 = structurant   1 = signal faible
  // Le maximum réel se recalcule plus bas à partir des points posés, donc les
  // paliers suivent le barème sans être écrits à la main. La table sert aussi
  // au test à distance, qui se joue à deux mais note chaque joueur de la même
  // façon.
  // Courbe de reference, pour une question a quatre reponses. Elle monte
  // lentement puis fort : repondre « parfois » partout ne doit pas suffire a
  // declencher un verdict alarmant.
  var SOLO_VALEURS = [0, 1, 3, 5];

  // Toutes les questions n'ont pas quatre reponses : le mariage en a trois sur
  // vingt-cinq, le divorce en a de deux a cinq. Lire la courbe par l'indice
  // ecrasait ces questions, une question a trois reponses plafonnant a trois
  // cinquiemes de son poids, et la cinquieme reponse d'une question a cinq
  // choix ne valant rien du tout. On interpole donc la courbe sur le nombre
  // reel de reponses : la premiere vaut toujours zero, la derniere toujours le
  // poids plein, et la forme reste la meme.
  function valeurAuRang(rang, nb) {
    if (nb <= 1) return SOLO_VALEURS[SOLO_VALEURS.length - 1];
    var t = (rang / (nb - 1)) * (SOLO_VALEURS.length - 1);
    var bas = Math.floor(t);
    if (bas >= SOLO_VALEURS.length - 1) return SOLO_VALEURS[SOLO_VALEURS.length - 1];
    return SOLO_VALEURS[bas] + (SOLO_VALEURS[bas + 1] - SOLO_VALEURS[bas]) * (t - bas);
  }

  var SOLO_BAREME = {
    // Confiance : consulter le telephone en cachette est un acte, imaginer
    // un voyage entre amis n'en est pas un.
    confiance: {
      1:  { d: 'reaction',     w: 2 },
      2:  { d: 'reaction',     w: 2 },
      3:  { d: 'verification', w: 3 },
      4:  { d: 'reaction',     w: 1 },
      5:  { d: 'fiabilite',    w: 2 },
      6:  { d: 'limites',      w: 2, v: [5, 5, 1, 0] },
      7:  { d: 'reaction',     w: 2 },
      8:  { d: 'reparation',   w: 1 },
      9:  { d: 'reassurance',  w: 3 },
      10: { d: 'reaction',     w: 1 },
      11: { d: 'intimite',     w: 3 },
      12: { d: 'reaction',     w: 1 },
      13: { d: 'hypothese',    w: 1 },
      14: { d: 'tolerance',    w: 1 },
      15: { d: 'transparence', w: 2 },
      16: { d: 'reparation',   w: 2 },
      17: { d: 'honnetete',    w: 3 },
      18: { d: 'conflit',      w: 2 },
      19: { d: 'hypothese',    w: 2 },
      20: { d: 'synthese',     w: 3 }
    },
    // Jalousie ressentie : ce qu'on imagine pese moins que ce qu'on va
    // verifier, telephone ou abonnements.
    jalousie1: {
      1:  { d: 'attente',      w: 2 },
      2:  { d: 'imagination',  w: 2 },
      3:  { d: 'imagination',  w: 1 },
      4:  { d: 'autonomie',    w: 2 },
      5:  { d: 'passe',        w: 1 },
      6:  { d: 'imagination',  w: 1 },
      7:  { d: 'attente',      w: 2 },
      8:  { d: 'imagination',  w: 2 },
      9:  { d: 'verification', w: 3, v: [0, 0, 1, 5] },
      10: { d: 'attente',      w: 2 },
      11: { d: 'soupcon',      w: 2 },
      12: { d: 'soupcon',      w: 2 },
      13: { d: 'imagination',  w: 1 },
      14: { d: 'passe',        w: 2 },
      15: { d: 'verification', w: 3 },
      16: { d: 'imagination',  w: 1 },
      17: { d: 'imagination',  w: 1 },
      18: { d: 'situation',    w: 2 },
      19: { d: 'imagination',  w: 2 },
      20: { d: 'synthese',     w: 3 }
    },
    // Jalousie subie : suivre la localisation, dicter la tenue ou interdire
    // des frequentations sont du controle, pas de l'inquietude.
    jalousie2: {
      1:  { d: 'reaction',     w: 2 },
      2:  { d: 'reaction',     w: 2 },
      3:  { d: 'autonomie',    w: 2 },
      4:  { d: 'controle',     w: 2 },
      5:  { d: 'reaction',     w: 2 },
      6:  { d: 'autonomie',    w: 2 },
      7:  { d: 'soupcon',      w: 1 },
      8:  { d: 'passe',        w: 2 },
      9:  { d: 'reaction',     w: 2 },
      10: { d: 'controle',     w: 2 },
      11: { d: 'reaction',     w: 2 },
      12: { d: 'surveillance', w: 3 },
      13: { d: 'controle',     w: 3 },
      14: { d: 'reaction',     w: 2 },
      15: { d: 'passe',        w: 1 },
      16: { d: 'situation',    w: 2 },
      17: { d: 'isolement',    w: 3 },
      18: { d: 'conflit',      w: 2 },
      19: { d: 'confiance',    w: 2 },
      20: { d: 'synthese',     w: 3 }
    },
    // Amour ou habitude : la raison de rester et ce qu'on ressent en imaginant
    // partir disent plus que les papillons du debut.
    habitude: {
      1:  { d: 'elan',       w: 2 },
      2:  { d: 'desir',      w: 2 },
      3:  { d: 'motif',      w: 3 },
      4:  { d: 'projection', w: 3 },
      5:  { d: 'projets',    w: 2 },
      6:  { d: 'effort',     w: 1 },
      7:  { d: 'echanges',   w: 2 },
      8:  { d: 'manque',     w: 2 },
      9:  { d: 'admiration', w: 2 },
      10: { d: 'tendresse',  w: 2 },
      11: { d: 'jalousie',   w: 2 },
      12: { d: 'motif',      w: 3 },
      13: { d: 'complicite', w: 2 },
      14: { d: 'projection', w: 2 },
      15: { d: 'confidence', w: 2 },
      16: { d: 'effort',     w: 1 },
      17: { d: 'elan',       w: 1 },
      18: { d: 'curiosite',  w: 2 },
      19: { d: 'ancrage',    w: 2 },
      20: { d: 'synthese',   w: 3 }
    },
    // Divorce : la peur et les violences sont des questions de securite. Avoir
    // des enfants communs ou etre suivi par un professionnel decrit une
    // situation, pas une gravite, et pesait pourtant autant jusqu'ici.
    divorce: {
      1:  { d: 'doute',         w: 2 },
      2:  { d: 'projection',    w: 3 },
      3:  { d: 'tentatives',    w: 2, v: [3, 1, 1, 5] },
      4:  { d: 'climat',        w: 2 },
      5:  { d: 'securite',      w: 3, s: true },
      6:  { d: 'securite',      w: 3, s: true },
      7:  { d: 'complicite',    w: 2 },
      8:  { d: 'intimite',      w: 1 },
      9:  { d: 'respect',       w: 3 },
      12: { d: 'passe',         w: 1 },
      13: { d: 'projection',    w: 2 },
      14: { d: 'communication', w: 2 },
      15: { d: 'charge',        w: 2 },
      16: { d: 'ailleurs',      w: 2 },
      17: { d: 'etat',          w: 3 },
      19: { d: 'entourage',     w: 2 },
      20: { d: 'projets',       w: 2 },
      21: { d: 'liberte',       w: 3 },
      22: { d: 'depart',        w: 3 },
      23: { d: 'reciprocite',   w: 2 },
      24: { d: 'projection',    w: 2 },
      25: { d: 'decision',      w: 3, v: [2, 0, 3, 5] }
    },
    // M'aime-t-il encore : les projets, la tendresse, l'ecoute et la reponse
    // a « il faut qu'on parle » disent plus qu'un telephone en main.
    aimeEncore: {
      1:  { d: 'accueil',    w: 2 },
      2:  { d: 'mots',       w: 1 },
      3:  { d: 'ecoute',     w: 3 },
      4:  { d: 'tendresse',  w: 3 },
      5:  { d: 'projets',    w: 3 },
      6:  { d: 'soin',       w: 2 },
      7:  { d: 'reparation', w: 3 },
      8:  { d: 'regard',     w: 2 },
      9:  { d: 'place',      w: 2 },
      10: { d: 'temps',      w: 2 },
      11: { d: 'desir',      w: 1 },
      12: { d: 'ecoute',     w: 2 },
      13: { d: 'telephone',  w: 1 },
      14: { d: 'manque',     w: 2 },
      15: { d: 'attentions', w: 1 },
      16: { d: 'parole',     w: 3 },
      17: { d: 'fierte',     w: 2 },
      18: { d: 'projets',    w: 3 },
      19: { d: 'temps',      w: 2 },
      20: { d: 'intuition',  w: 2 }
    },
    // Emprise : la peur, l'isolement, l'argent et le doute sur sa propre
    // memoire sont les piliers ; les gouts vestimentaires n'en sont qu'un signe.
    emprise: {
      1:  { d: 'decision',     w: 2 },
      2:  { d: 'isolement',    w: 3 },
      3:  { d: 'memoire',      w: 3 },
      4:  { d: 'argent',       w: 3 },
      5:  { d: 'telephone',    w: 2 },
      6:  { d: 'peur',         w: 3 },
      7:  { d: 'culpabilite',  w: 2 },
      8:  { d: 'apparence',    w: 1 },
      9:  { d: 'mots',         w: 2 },
      10: { d: 'rabaissement', w: 2 },
      11: { d: 'parole',       w: 2 },
      12: { d: 'sorties',      w: 2 },
      13: { d: 'excuses',      w: 2 },
      14: { d: 'entourage',    w: 2 },
      15: { d: 'surveillance', w: 3 },
      16: { d: 'peur',         w: 3 },
      17: { d: 'estime',       w: 2 },
      18: { d: 'cycle',        w: 1 },
      19: { d: 'honte',        w: 2 },
      20: { d: 'synthese',     w: 2 }
    },
    // Pourquoi je ne trouve pas l'amour : l'ex, la fuite quand ca devient
    // serieux, le doute sur sa valeur et la phrase du bilan pesent plus que
    // l'agenda ou le regard des proches.
    trouverAmour: {
      1:  { d: 'occasions',     w: 2 },
      2:  { d: 'ouverture',     w: 2 },
      3:  { d: 'criteres',      w: 2 },
      4:  { d: 'passe',         w: 3 },
      5:  { d: 'engagement',    w: 3 },
      6:  { d: 'estime',        w: 3 },
      7:  { d: 'attachement',   w: 2 },
      8:  { d: 'schema',        w: 2 },
      9:  { d: 'disponibilite', w: 1 },
      10: { d: 'rendez-vous',   w: 2 },
      11: { d: 'confort',       w: 2 },
      12: { d: 'entourage',     w: 1 },
      13: { d: 'attentes',      w: 2 },
      14: { d: 'initiative',    w: 2 },
      15: { d: 'bilan',         w: 3 }
    },
    // Relation a distance : la place occupee la-bas et la fin annoncee de la
    // distance comptent plus que la qualite d'un appel.
    distanceAime: {
      1:  { d: 'echanges',      w: 2 },
      2:  { d: 'initiative',    w: 2 },
      3:  { d: 'echanges',      w: 2 },
      4:  { d: 'retrouvailles', w: 2 },
      5:  { d: 'place',         w: 3 },
      6:  { d: 'transparence',  w: 2 },
      7:  { d: 'attentions',    w: 2 },
      8:  { d: 'projet',        w: 3 },
      9:  { d: 'intimite',      w: 1 },
      10: { d: 'fiabilite',     w: 2 },
      11: { d: 'place',         w: 3 },
      12: { d: 'retrouvailles', w: 2 },
      13: { d: 'silences',      w: 2 },
      14: { d: 'projet',        w: 3 },
      15: { d: 'accroche',      w: 1 }
    },
    // A-t-il couche avec une autre : les depenses inexpliquees, les explications
    // qui ne tiennent pas et le retour du preservatif sont des faits.
    // L'intuition et un changement d'apparence n'en sont pas.
    coucheH: {
      1:  { d: 'habitudes',    w: 2 },
      2:  { d: 'secret',       w: 2 },
      3:  { d: 'intimite',     w: 2 },
      4:  { d: 'apparence',    w: 1 },
      5:  { d: 'entourage',    w: 2 },
      6:  { d: 'secret',       w: 1 },
      7:  { d: 'retournement', w: 3 },
      8:  { d: 'preuve',       w: 3 },
      9:  { d: 'preuve',       w: 3 },
      10: { d: 'entourage',    w: 2 },
      11: { d: 'compensation', w: 1 },
      12: { d: 'evitement',    w: 2 },
      13: { d: 'habitudes',    w: 3 },
      14: { d: 'preuve',       w: 3 },
      15: { d: 'ressenti',     w: 1 }
    },
    // Meme serie declinee au feminin : memes poids.
    coucheF: {
      1:  { d: 'habitudes',    w: 2 },
      2:  { d: 'secret',       w: 2 },
      3:  { d: 'intimite',     w: 2 },
      4:  { d: 'apparence',    w: 1 },
      5:  { d: 'entourage',    w: 2 },
      6:  { d: 'secret',       w: 1 },
      7:  { d: 'retournement', w: 3 },
      8:  { d: 'preuve',       w: 3 },
      9:  { d: 'preuve',       w: 3 },
      10: { d: 'entourage',    w: 2 },
      11: { d: 'compensation', w: 1 },
      12: { d: 'evitement',    w: 2 },
      13: { d: 'habitudes',    w: 3 },
      14: { d: 'preuve',       w: 3 },
      15: { d: 'ressenti',     w: 1 }
    },
    // M'aime-t-il en secret : la reaction quand on parle de quelqu'un d'autre et
    // la memoire des details valent mieux qu'un regard interprete.
    secretH: {
      1:  { d: 'regard',      w: 2 },
      2:  { d: 'attention',   w: 3 },
      3:  { d: 'initiative',  w: 2 },
      4:  { d: 'constance',   w: 2 },
      5:  { d: 'proximite',   w: 2 },
      6:  { d: 'echanges',    w: 2 },
      7:  { d: 'exclusivite', w: 3 },
      8:  { d: 'entourage',   w: 2 },
      9:  { d: 'confidence',  w: 2 },
      10: { d: 'accroche',    w: 1 }
    },
    // Meme serie declinee au feminin : memes poids.
    secretF: {
      1:  { d: 'regard',      w: 2 },
      2:  { d: 'attention',   w: 3 },
      3:  { d: 'initiative',  w: 2 },
      4:  { d: 'constance',   w: 2 },
      5:  { d: 'proximite',   w: 2 },
      6:  { d: 'echanges',    w: 2 },
      7:  { d: 'exclusivite', w: 3 },
      8:  { d: 'entourage',   w: 2 },
      9:  { d: 'confidence',  w: 2 },
      10: { d: 'accroche',    w: 1 }
    },
    // Mon ex pense-t-il encore a moi : le bareme porte toute la these de la
    // page. Un signal se pese a ce qu'il coute a celui qui l'emet. Reprendre
    // contact, proposer de se voir, dire quelque chose de net, parler de vous
    // deux au futur : ce sont des actes, ils coutent, et ils ne s'expliquent
    // pas autrement. Regarder une story, garder une photo en ligne, envoyer un
    // message d'anniversaire : c'est gratuit, souvent machinal, et c'est
    // precisement ce que les gens surinterpretent. D'ou 3 d'un cote, 1 de
    // l'autre. Somme des poids = 30, donc un maximum de 150 points.
    exH: {
      1:  { d: 'initiative',   w: 3 },
      2:  { d: 'rencontre',    w: 3 },
      3:  { d: 'aveu',         w: 3 },
      4:  { d: 'avenir',       w: 3 },
      5:  { d: 'contenu',      w: 2 },
      6:  { d: 'entourage',    w: 2 },
      7:  { d: 'disponibilite',w: 2 },
      8:  { d: 'jalousie',     w: 2 },
      9:  { d: 'affaires',     w: 2 },
      10: { d: 'refaireSaVie', w: 2 },
      11: { d: 'constance',    w: 2 },
      12: { d: 'reseaux',      w: 1 },
      13: { d: 'traces',       w: 1 },
      14: { d: 'dates',        w: 1 },
      15: { d: 'rupture',      w: 1 }
    },
    // Meme serie declinee au feminin : memes poids.
    exF: {
      1:  { d: 'initiative',   w: 3 },
      2:  { d: 'rencontre',    w: 3 },
      3:  { d: 'aveu',         w: 3 },
      4:  { d: 'avenir',       w: 3 },
      5:  { d: 'contenu',      w: 2 },
      6:  { d: 'entourage',    w: 2 },
      7:  { d: 'disponibilite',w: 2 },
      8:  { d: 'jalousie',     w: 2 },
      9:  { d: 'affaires',     w: 2 },
      10: { d: 'refaireSaVie', w: 2 },
      11: { d: 'constance',    w: 2 },
      12: { d: 'reseaux',      w: 1 },
      13: { d: 'traces',       w: 1 },
      14: { d: 'dates',        w: 1 },
      15: { d: 'rupture',      w: 1 }
    },
    // Mariage : vouloir des enfants, la fidelite et le lieu de vie sont des
    // sujets de rupture. Les standards de proprete n'en sont pas.
    marriage: {
      1:  { d: 'argent',     w: 2, v: [5, 5, 1, 0] },
      2:  { d: 'argent',     w: 2, v: [5, 5, 1, 0] },
      3:  { d: 'argent',     w: 1 },
      4:  { d: 'argent',     w: 2 },
      5:  { d: 'enfants',    w: 3, v: [5, 5, 1, 0] },
      6:  { d: 'enfants',    w: 2 },
      7:  { d: 'enfants',    w: 3 },
      8:  { d: 'famille',    w: 1 },
      9:  { d: 'quotidien',  w: 1, v: [5, 5, 2, 0] },
      10: { d: 'quotidien',  w: 1 },
      11: { d: 'quotidien',  w: 2 },
      12: { d: 'valeurs',    w: 2, v: [5, 4, 0] },
      13: { d: 'valeurs',    w: 3 },
      14: { d: 'valeurs',    w: 1 },
      15: { d: 'social',     w: 1 },
      16: { d: 'social',     w: 2 },
      17: { d: 'autonomie',  w: 2 },
      18: { d: 'intimite',   w: 2 },
      19: { d: 'fidelite',   w: 3, v: [5, 4, 0] },
      20: { d: 'intimite',   w: 2 },
      21: { d: 'lieu',       w: 3 },
      22: { d: 'carriere',   w: 2 },
      23: { d: 'lieu',       w: 2 },
      24: { d: 'projets',    w: 2 },
      25: { d: 'conflit',    w: 3 },
      26: { d: 'conflit',    w: 2 },
      27: { d: 'reparation', w: 2 },
      28: { d: 'besoins',    w: 2 },
      29: { d: 'aide',       w: 1 },
      30: { d: 'synthese',   w: 3 }
    },
    // Dépendance affective : le cœur du test est la place que la relation prend
    // dans l'identité et la vie de la personne, pas ses réactions ponctuelles.
    dependance: {
      1:  { d: 'absence',    w: 2 },  2:  { d: 'autonomie',  w: 2 },
      3:  { d: 'identite',   w: 3 },  4:  { d: 'affirmation',w: 2 },
      5:  { d: 'reassurance',w: 2 },  6:  { d: 'isolement',  w: 3 },
      7:  { d: 'controle',   w: 1 },  8:  { d: 'affirmation',w: 2 },
      9:  { d: 'identite',   w: 3 },  10: { d: 'abandon',    w: 3 },
      11: { d: 'autonomie',  w: 1 },  12: { d: 'emotions',   w: 2 },
      13: { d: 'absence',    w: 2 },  14: { d: 'isolement',  w: 3 },
      15: { d: 'identite',   w: 2 },  16: { d: 'estime',     w: 3 },
      17: { d: 'abandon',    w: 2 },  18: { d: 'protestation',w: 3 },
      19: { d: 'affirmation',w: 3 },  20: { d: 'absence',    w: 2 }
    },
    // Pervers narcissique : les signaux qui distinguent vraiment ce profil sont
    // le retournement, la double façade et le déni face à la preuve.
    pervers: {
      1:  { d: 'cycle',      w: 2 },  2:  { d: 'humiliation',w: 3 },
      3:  { d: 'retournement',w: 3 }, 4:  { d: 'isolement',  w: 3 },
      5:  { d: 'empathie',   w: 3 },  6:  { d: 'asymetrie',  w: 2 },
      7:  { d: 'controle',   w: 3 },  8:  { d: 'facade',     w: 3 },
      9:  { d: 'punition',   w: 2 },  10: { d: 'climat',     w: 3 },
      11: { d: 'retournement',w: 3 }, 12: { d: 'sabotage',   w: 2 },
      13: { d: 'emprise',    w: 3 },  14: { d: 'triangulation',w: 2 },
      15: { d: 'cycle',      w: 2 },  16: { d: 'cycle',      w: 2 },
      17: { d: 'estime',     w: 3 },  18: { d: 'asymetrie',  w: 2 },
      19: { d: 'entourage',  w: 2 },  20: { d: 'emprise',    w: 3 }
    },
    // Couple toxique : ce qui pèse, c'est la peur, l'invalidation et l'atteinte
    // à l'estime, pas les frictions ordinaires d'une vie à deux.
    toxic: {
      1:  { d: 'asymetrie',  w: 2 },  2:  { d: 'peur',       w: 3 },
      3:  { d: 'autocensure',w: 2 },  4:  { d: 'equilibre',  w: 2 },
      5:  { d: 'cruaute',    w: 3 },  6:  { d: 'asymetrie',  w: 2 },
      7:  { d: 'charge',     w: 2 },  8:  { d: 'invalidation',w: 3 },
      9:  { d: 'asymetrie',  w: 2 },  10: { d: 'culpabilite',w: 3 },
      11: { d: 'conflit',    w: 2 },  12: { d: 'invalidation',w: 3 },
      13: { d: 'punition',   w: 3 },  14: { d: 'besoins',    w: 2 },
      15: { d: 'reparation', w: 2 },  16: { d: 'estime',     w: 3 },
      17: { d: 'estime',     w: 2 },  18: { d: 'peur',       w: 3 },
      19: { d: 'isolement',  w: 3 },  20: { d: 'projection', w: 2 },
      21: { d: 'peur',       w: 3 },  22: { d: 'cycle',      w: 2 },
      23: { d: 'emprise',    w: 3 },  24: { d: 'emprise',    w: 3 },
      25: { d: 'miroir',     w: 2 }
    },
    // Infidélité : un test qui annonce une tromperie doit s'appuyer sur des
    // faits observables. Les ressentis sans preuve gardent le poids le plus
    // faible, sinon l'angoisse seule suffit à faire monter le score.
    infidelite: {
      1:  { d: 'secret',     w: 2 },  2:  { d: 'habitudes',  w: 2 },
      3:  { d: 'intimite',   w: 2 },  4:  { d: 'entourage',  w: 1 },
      5:  { d: 'apparence',  w: 1 },  6:  { d: 'evitement',  w: 2 },
      7:  { d: 'ressenti',   w: 1 },  8:  { d: 'preuve',     w: 3 },
      9:  { d: 'evitement',  w: 2 },  10: { d: 'comparaison',w: 1 },
      11: { d: 'preuve',     w: 3 },  12: { d: 'evitement',  w: 2 },
      13: { d: 'entourage',  w: 2 },  14: { d: 'secret',     w: 1 },
      15: { d: 'intimite',   w: 2 },  16: { d: 'preuve',     w: 3 },
      17: { d: 'evitement',  w: 2 },  18: { d: 'habitudes',  w: 2 },
      19: { d: 'ressenti',   w: 1 },  20: { d: 'transparence',w: 3 }
    },
    // Distance : cent questions pour vingt posées, et elles ne pèsent pas
    // pareil. Savoir quand la distance s'arrête, se faire confiance quand
    // l'autre sort, avoir un rythme de communication qui convient aux deux :
    // c'est là-dessus qu'une relation à distance tient ou lâche. Partager une
    // playlist ou manger en visio fait du bien, mais ne dit rien de sa
    // solidité. Les neuf dimensions servent aussi au tirage, pour qu'une
    // partie ne se résume pas aux questions sur les visites.
    distance: {
      1:  { d: 'communication', w: 3 },  2:  { d: 'visites',       w: 2 },
      3:  { d: 'confiance',     w: 3 },  4:  { d: 'projet',        w: 3 },
      5:  { d: 'visites',       w: 2 },  6:  { d: 'communication', w: 2 },
      7:  { d: 'complicite',    w: 1 },  8:  { d: 'moral',         w: 2 },
      9:  { d: 'entourage',     w: 1 },  10: { d: 'projet',        w: 3 },
      11: { d: 'communication', w: 3 },  12: { d: 'communication', w: 2 },
      13: { d: 'confiance',     w: 2 },  14: { d: 'complicite',    w: 1 },
      15: { d: 'moral',         w: 3 },  16: { d: 'quotidien',     w: 2 },
      17: { d: 'projet',        w: 3 },  18: { d: 'bilan',         w: 1 },
      19: { d: 'bilan',         w: 1 },  20: { d: 'bilan',         w: 3 },
      21: { d: 'communication', w: 2 },  22: { d: 'complicite',    w: 1 },
      23: { d: 'confiance',     w: 2 },  24: { d: 'entourage',     w: 1 },
      25: { d: 'complicite',    w: 2 },  26: { d: 'communication', w: 1 },
      27: { d: 'communication', w: 1 },  28: { d: 'communication', w: 1 },
      29: { d: 'communication', w: 3 },  30: { d: 'communication', w: 3 },
      31: { d: 'visites',       w: 3 },  32: { d: 'visites',       w: 2 },
      33: { d: 'visites',       w: 2 },  34: { d: 'visites',       w: 1 },
      35: { d: 'visites',       w: 1 },  36: { d: 'visites',       w: 1 },
      37: { d: 'visites',       w: 1 },  38: { d: 'visites',       w: 1 },
      39: { d: 'visites',       w: 2 },  40: { d: 'visites',       w: 2 },
      41: { d: 'confiance',     w: 3 },  42: { d: 'confiance',     w: 3 },
      43: { d: 'confiance',     w: 2 },  44: { d: 'confiance',     w: 2 },
      45: { d: 'confiance',     w: 3 },  46: { d: 'confiance',     w: 3 },
      47: { d: 'confiance',     w: 2 },  48: { d: 'moral',         w: 3 },
      49: { d: 'confiance',     w: 2 },  50: { d: 'communication', w: 3 },
      51: { d: 'projet',        w: 3 },  52: { d: 'projet',        w: 3 },
      53: { d: 'projet',        w: 3 },  54: { d: 'projet',        w: 2 },
      55: { d: 'projet',        w: 2 },  56: { d: 'entourage',     w: 1 },
      57: { d: 'projet',        w: 3 },  58: { d: 'projet',        w: 2 },
      59: { d: 'projet',        w: 2 },  60: { d: 'projet',        w: 3 },
      61: { d: 'quotidien',     w: 2 },  62: { d: 'quotidien',     w: 2 },
      63: { d: 'quotidien',     w: 1 },  64: { d: 'complicite',    w: 1 },
      65: { d: 'complicite',    w: 2 },  66: { d: 'complicite',    w: 2 },
      67: { d: 'complicite',    w: 1 },  68: { d: 'complicite',    w: 1 },
      69: { d: 'complicite',    w: 1 },  70: { d: 'complicite',    w: 1 },
      71: { d: 'moral',         w: 1 },  72: { d: 'communication', w: 2 },
      73: { d: 'moral',         w: 3 },  74: { d: 'moral',         w: 1 },
      75: { d: 'moral',         w: 2 },  76: { d: 'moral',         w: 2 },
      77: { d: 'entourage',     w: 1 },  78: { d: 'complicite',    w: 2 },
      79: { d: 'moral',         w: 3 },  80: { d: 'moral',         w: 2 },
      81: { d: 'complicite',    w: 2 },  82: { d: 'complicite',    w: 2 },
      83: { d: 'visites',       w: 1 },  84: { d: 'moral',         w: 2 },
      85: { d: 'moral',         w: 2 },  86: { d: 'entourage',     w: 2 },
      87: { d: 'entourage',     w: 2 },  88: { d: 'entourage',     w: 1 },
      89: { d: 'entourage',     w: 2 },  90: { d: 'moral',         w: 3 },
      91: { d: 'quotidien',     w: 2 },  92: { d: 'quotidien',     w: 2 },
      93: { d: 'quotidien',     w: 3 },  94: { d: 'quotidien',     w: 2 },
      95: { d: 'quotidien',     w: 1 },  96: { d: 'bilan',         w: 2 },
      97: { d: 'bilan',         w: 2 },  98: { d: 'bilan',         w: 1 },
      99: { d: 'bilan',         w: 1 },  100:{ d: 'bilan',         w: 3 }
    },
    // Âme sœur : quatre piliers, six questions chacun, vingt posées. Le poids
    // dit ce qui compte le plus à l'intérieur d'un pilier ; c'est la forme du
    // profil, pas le total, qui décide du verdict (voir classifieAmeSoeur).
    // L'autonomie est le contrepoids du test : « ne faire qu'un » se paie
    // parfois de soi-même, et ce n'est alors plus une âme sœur.
    ameSoeur: {
      1:  { d: 'evidence',  w: 2 },  2:  { d: 'evidence',  w: 1 },
      3:  { d: 'evidence',  w: 3 },  4:  { d: 'evidence',  w: 3 },
      5:  { d: 'evidence',  w: 2 },  6:  { d: 'evidence',  w: 2 },
      7:  { d: 'accord',    w: 3 },  8:  { d: 'accord',    w: 2 },
      9:  { d: 'accord',    w: 3 },  10: { d: 'accord',    w: 3 },
      11: { d: 'accord',    w: 2 },  12: { d: 'accord',    w: 1 },
      13: { d: 'epreuve',   w: 2, n: 0 },  14: { d: 'epreuve',   w: 3 },
      15: { d: 'epreuve',   w: 3 },  16: { d: 'epreuve',   w: 2 },
      17: { d: 'epreuve',   w: 3 },  18: { d: 'epreuve',   w: 3 },
      19: { d: 'autonomie', w: 2 },  20: { d: 'autonomie', w: 2 },
      21: { d: 'autonomie', w: 3 },  22: { d: 'autonomie', w: 3 },
      23: { d: 'autonomie', w: 2 },  24: { d: 'autonomie', w: 2 }
    }
  };

  // ── Test âme sœur : les piliers, et le verdict tiré de leur forme ────────
  // Les quatre domaines de la charge mentale. Elle n'est presque jamais
  // desequilibree partout de la meme facon : voir ou elle penche vaut mieux
  // qu'un chiffre global.
  var DOMAINES_CHARGE = [
    { id: 1, color: '#ec4899', cle: 'dom1' },
    { id: 2, color: '#8b5cf6', cle: 'dom2' },
    { id: 3, color: '#f59e0b', cle: 'dom3' },
    { id: 4, color: '#22c55e', cle: 'dom4' }
  ];

  var PILIERS_AME_SOEUR = [
    { id: 'evidence',  color: '#ec4899', cle: 'pil_evidence',  defaut: 'Évidence' },
    { id: 'accord',    color: '#8b5cf6', cle: 'pil_accord',    defaut: 'Accord de fond' },
    { id: 'epreuve',   color: '#f59e0b', cle: 'pil_epreuve',   defaut: 'Épreuve' },
    { id: 'autonomie', color: '#22c55e', cle: 'pil_autonomie', defaut: 'Autonomie' }
  ];

  // L'ordre des tests compte. La fusion passe avant tout : un lien où l'un des
  // deux a disparu n'est pas une âme sœur, même quand tout le reste est au
  // plafond. Vient ensuite le lien encore jeune, que rien n'a éprouvé : ce
  // n'est pas un défaut, c'est un manque de recul, et le dire vaut mieux que
  // de décerner un titre que la première épreuve démentira.
  function classifieAmeSoeur(p, indice) {
    if (p.autonomie < 45 && p.evidence >= 60) return 'fusion';
    if (p.epreuve < 45 && p.evidence >= 60 && p.accord >= 55) return 'devenir';
    if (indice >= 68 && p.autonomie >= 60 && p.epreuve >= 55 && p.evidence >= 68) return 'ames';
    // « Compagnons de route » décrit un lien qui tient sur le fond ou sur les
    // épreuves traversées. Quand plus rien ne tient, c'est l'autre verdict.
    if (p.accord >= 55 || p.epreuve >= 55 || p.evidence >= 55) return 'route';
    return 'croisent';
  }

  // Pose les points de chaque réponse à partir du poids de sa question.
  // Renvoie false si le test n'a pas de table : le barème par rang reste alors
  // en place, exactement comme avant.
  function appliqueBaremePondere(prefix, questions, ascendant) {
    var table = SOLO_BAREME[prefix];
    if (!table) return false;
    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var fiche = table[q.id];
      var poids = fiche && fiche.w ? fiche.w : 1;
      var n = q.options.length;
      for (var j = 0; j < n; j++) {
        // Les options sont rangées de la plus saine à la pire dans un test
        // ascendant, l'inverse sinon.
        // `v` donne la valeur de chaque reponse, dans l'ordre du fichier,
        // quand elles ne se rangent pas de la meilleure a la pire : garder un
        // compte a soi, ou ne pas vouloir d'enfant tous les deux, est aussi bien
        // que l'autre choix (25 decembre 2026).
        var rang = ascendant ? j : (n - 1 - j);
        var valeur = fiche && fiche.v ? fiche.v[j] : valeurAuRang(rang, n);
        q.options[j].points = Math.round(poids * valeur);
      }
    }
    return true;
  }

  // Pose le barème pondéré sur les questions, puis, si le test pioche dans un
  // pool plus grand que ce qu'il pose, refait le tirage en couvrant toutes les
  // dimensions du barème. Sans ça deux parties du même test ne mesurent pas la
  // même chose : l'une peut tomber sur dix questions de visites, l'autre sur
  // dix questions de projet. Le tirage aléatoire pur a déjà eu lieu plus haut,
  // on repart donc du pool complet pour le refaire proprement.
  // Partagé par le moteur solo et le test à distance : même table, même courbe.
  function questionsPonderees(cfg, questions) {
    appliqueBaremePondere(cfg.prefix, questions, !!cfg.ascending);
    if (SOLO_BAREME[cfg.prefix] && cfg.pool > cfg.totalQ && QuizEngine.tirageStratifie) {
      var complet = parseGdQuestions(cfg.prefix, cfg.pool + 10, cfg.ascending);
      if (complet.length > cfg.totalQ) {
        appliqueBaremePondere(cfg.prefix, complet, !!cfg.ascending);
        return QuizEngine.tirageStratifie(complet, SOLO_BAREME[cfg.prefix], cfg.totalQ);
      }
    }
    return questions;
  }

  function initSoloQuiz(cfg, questions) {
    // Barème explicite : par défaut un test solo donne 0, 1, 2, 3 points selon
    // le rang de la réponse, ce qui met toutes les questions sur le même pied.
    // Un test dont les questions n'ont pas la même gravité déclare
    // ptsExplicites et range ses points dans gd.json, comme la parentalité :
    // prefix.q{N}{lettre}_pts. Le maximum réel se recalcule tout seul en
    // dessous, donc les paliers suivent le barème sans être écrits à la main.
    if (cfg.ptsExplicites) appliquePointsExplicites(cfg.prefix, questions);
    else questions = questionsPonderees(cfg, questions);

    // Calculate real achievable max score (sum of max points per question)
    var realMaxScore = 0;
    for (var i = 0; i < questions.length; i++) {
      var qMax = 0;
      for (var j = 0; j < questions[i].options.length; j++) {
        if (questions[i].options[j].points > qMax) qMax = questions[i].options[j].points;
      }
      realMaxScore += qMax;
    }
    var resultPrefix = cfg.resultPrefix || cfg.prefix;
    var results = parseGdResults(resultPrefix, realMaxScore);
    // Paliers posés à la main : cfg.paliers donne la borne haute de chaque
    // verdict sauf le dernier, qui monte jusqu'au maximum réel. Le découpage
    // en tranches égales suppose que toutes les réponses se valent, ce qui
    // n'est plus vrai quand un test déclare son propre barème : sur le test
    // du couple gênant, un couple qui cochait des réponses ordinaires partout
    // tombait dans l'avant-dernier verdict.
    if (cfg.paliers && results.length && cfg.paliers.length === results.length - 1) {
      for (var pr = 0; pr < results.length; pr++) {
        results[pr].min = pr === 0 ? 0 : cfg.paliers[pr - 1] + 1;
        results[pr].max = pr === results.length - 1 ? realMaxScore : cfg.paliers[pr];
      }
    }
    new QuizEngine.SoloTest({
      container: container,
      questions: questions,
      results: results,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'solo',
      hasSkip: cfg.hasSkip || false,
      hasLocalStorage: cfg.hasLocalStorage || false,
      needsName: cfg.needsName || false,
      planchers: cfg.planchers || [],
      plafonds: cfg.plafonds || [],
      nsp: QuizEngine.tgd(cfg.prefix + '.nsp', '') || '',
      dansLOrdre: !!cfg.dansLOrdre,
      dAbord: cfg.dAbord || [],
      sansOffreDes: cfg.sansOffreDes || 0,
      calmeDes: cfg.calmeDes || 0,
      calmeJusqua: cfg.calmeJusqua || 0
    });
  }

  // `pool` est le reservoir complet, avant tirage : le mode a distance en a
  // besoin pour rejouer le tirage du createur (optionsDistance).
  function initDuoMatchQuiz(cfg, questions, pool) {
    // Un test a bareme pondere (le test a distance) le garde a deux : memes
    // points par reponse et meme tirage par dimension que son mode solo. Le
    // reservoir recoit les points lui aussi, puisque celui qui rejoint une
    // partie a distance y relit les questions du createur.
    var tableBareme = SOLO_BAREME[cfg.prefix];
    if (tableBareme) {
      var reservoir = (pool && pool.length) ? pool : questions;
      appliqueBaremePondere(cfg.prefix, reservoir, !!cfg.ascending);
      if (reservoir.length > cfg.totalQ && QuizEngine.tirageStratifie) {
        questions = QuizEngine.tirageStratifie(reservoir, tableBareme, cfg.totalQ);
      }
    }
    if (cfg.themes && pool && pool.length > cfg.totalQ && QuizEngine.tirageStratifie) {
      var themes = {};
      Object.keys(cfg.themes).forEach(function (th) { cfg.themes[th].forEach(function (id) { themes[id] = { d: th }; }); });
      questions = QuizEngine.tirageStratifie(pool, themes, cfg.totalQ);
    }
    var total = questions.length;
    var results = cfg.resultSet === 'compat' ? buildCompatResults()
      : cfg.resultSet === 'propres' ? parseGdResults(cfg.prefix, total) : buildDuoResults(total);
    var options = {
      container: container,
      questions: questions,
      results: results,
      prefix: cfg.prefix,
      lang: lang,
      needsGender: cfg.needsGender || false,
      useScoring: cfg.useScoring || false,
      modeSolo: cfg.modeSolo || false
    };
    if (cfg.verdictsDuTest) {
      options.verdicts = verdictsEnPourcentage(cfg.prefix);
      var cleTitre = cfg.prefix + '.duoTitre';
      var titreV = QuizEngine.tgd(cleTitre, null);
      if (titreV && titreV !== cleTitre) options.verdictsTitre = titreV;
    }
    new QuizEngine.DuoMatchQuiz(etendre(options, optionsDistance(cfg, pool)));
  }

  // Les verdicts d'un test a points, en pourcentage, pour son resultat a
  // deux : les textes du mode solo (r{N}_t, _d, _a), coupes en tranches
  // egales comme parseGdResults le fait sur les points, et une etiquette
  // courte (r{N}_tag) pour la carte de chacun.
  function verdictsEnPourcentage(prefix) {
    return parseGdResults(prefix, 100).map(function (r, i) {
      var cle = prefix + '.r' + (i + 1) + '_tag';
      var tag = QuizEngine.tgd(cle, null);
      return { min: r.min, max: r.max, title: r.title, desc: r.description,
               advice: r.advice, tag: (tag && tag !== cle) ? tag : '' };
    });
  }

  function initHealthyQuiz(cfg, questions) {
    // In non-FR languages, 'healthy' prefix has full questions with options.
    // In FR, 'healthy' only has results, questions come from 'couple' prefix.
    var healthyQuestions = parseGdQuestions('healthy', 100);
    var usedHealthyNative = healthyQuestions.length > 0;
    if (!usedHealthyNative) {
      // Fallback: try 'couple' prefix (FR behavior)
      healthyQuestions = parseGdQuestions('couple', 30);
    }

    // Le reservoir complet, pour le mode a distance.
    var poolSain = healthyQuestions.slice();

    // Tirage stratifie : les 20 questions couvrent toutes les dimensions du
    // barème au lieu d'être tirées au hasard, pour que deux parties du même
    // couple mesurent la même chose.
    healthyQuestions = QuizEngine.tirageStratifieSain(
      healthyQuestions,
      usedHealthyNative ? 'healthy' : 'couple',
      cfg.totalQ
    );

    if (healthyQuestions.length === 0) {
      showUnavailable(cfg);
      return;
    }

    // Parse results from healthy prefix
    var results = [];
    for (var i = 1; i <= 10; i++) {
      var title = QuizEngine.tgd('healthy.r' + i + '_t', null);
      if (!title || title === 'healthy.r' + i + '_t') break;
      results.push({
        title: title,
        description: QuizEngine.tgd('healthy.r' + i + '_d', ''),
        advice: QuizEngine.tgd('healthy.r' + i + '_a', '')
      });
    }
    // Les bornes de palier ne sont plus calculées ici : le moteur classe le
    // résultat sur le pourcentage pondéré (HEALTHY_PALIERS), ce qui reste juste
    // quel que soit le nombre de questions tirées et leur poids.

    // Determine the prefix used for question text lookup at render time.
    // Native 'healthy' questions (non-FR) are authored a=least→d=healthiest, so
    // their weighting is reversed vs the 'couple' questions used as FR fallback.
    var usedPrefix = usedHealthyNative ? 'healthy' : 'couple';

    new QuizEngine.HealthyQuiz(etendre({
      container: container,
      questions: healthyQuestions,
      results: results,
      prefix: usedPrefix,
      lang: lang,
      reverseScore: usedHealthyNative
    }, optionsDistance(cfg, poolSain)));
  }

  function initZamoursQuiz(cfg, questions) {
    // Pass the FULL question bank so the engine draws a fresh random subset
    // every game (and on "other questions"), not just the pre-sliced set.
    var pool = parseGdQuestions(cfg.prefix, (cfg.pool || 60) + 10);
    if (!pool || pool.length === 0) pool = questions;
    new QuizEngine.ZamoursQuiz({
      container: container,
      questions: pool,
      prefix: cfg.prefix,
      lang: lang,
      perGame: cfg.totalQ || 14
    });
  }

  function initTentationQuiz(cfg, questions) {
    // Hand over the FULL bank so each "stay" on the island draws a fresh set
    // of 12 situations out of the 30 available.
    var pool = parseGdQuestions(cfg.prefix, (cfg.pool || 30) + 10, cfg.ascending);
    if (!pool || pool.length === 0) pool = questions;
    // Tier ranges are computed on one stay (days x max points per situation),
    // not on the whole bank, so the verdict matches the score actually shown.
    var days = Math.min(cfg.totalQ || 12, pool.length);
    var perDayMax = 0;
    for (var i = 0; i < pool.length; i++) {
      var best = 0;
      for (var j = 0; j < pool[i].options.length; j++) {
        if ((pool[i].options[j].points || 0) > best) best = pool[i].options[j].points || 0;
      }
      if (best > perDayMax) perDayMax = best;
    }
    var results = parseGdResults(cfg.prefix, days * perDayMax);
    new QuizEngine.TentationQuiz({
      container: container,
      questions: pool,
      results: results,
      prefix: cfg.prefix,
      lang: lang,
      days: days
    });
  }

  function initCoquinQuiz(cfg, questions) {
    new QuizEngine.CoquinQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang
    });
  }

  function initKnowledgeQuiz(cfg, questions) {
    new QuizEngine.KnowledgeQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang
    });
  }

  function initMostQuiz(cfg, questions) {
    new QuizEngine.MostQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang
    });
  }

  // Chaque réponse porte son propre nombre de points, rangé dans gd.json sous
  // prefix.q{N}{lettre}_pts. Une clé absente laisse le point calculé par
  // défaut : une question sans barème explicite reste jouable.
  function appliquePointsExplicites(prefix, questions) {
    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      for (var j = 0; j < q.options.length; j++) {
        var ptsKey = prefix + '.q' + q.id + q.options[j].id + '_pts';
        var pts = QuizEngine.tgd(ptsKey, null);
        if (pts !== null && pts !== ptsKey) {
          q.options[j].points = parseInt(pts, 10) || 0;
        }
      }
    }
  }

  function initParentaliteQuiz(cfg, questions) {
    // Parentalite quiz: each answer has explicit point values stored in gd.json
    // Format: parentalite.q{N}a_pts, parentalite.q{N}b_pts etc.
    appliquePointsExplicites(cfg.prefix, questions);
    if (cfg.poids) questions.forEach(function (q) {
      q.options.forEach(function (o) { o.points = (o.points || 0) * (cfg.poids[q.id] || 1); });
    });

    // Parse results from gd.json
    var results = [];
    for (var r = 1; r <= 10; r++) {
      var title = QuizEngine.tgd(cfg.prefix + '.r' + r + '_t', null);
      if (!title || title === cfg.prefix + '.r' + r + '_t') break;
      results.push({
        title: title,
        description: QuizEngine.tgd(cfg.prefix + '.r' + r + '_d', ''),
        advice: QuizEngine.tgd(cfg.prefix + '.r' + r + '_a', '')
      });
    }

    // Paliers de verdict, en pourcentage du maximum atteignable. Ils etaient
    // exprimes en points sur soixante alors que le test en compte soixante-douze
    // (vingt-quatre questions a trois points) : personne au-dessus de soixante
    // ne recevait de verdict. Le pourcentage regle ce cas et laisse la version
    // courte, notee sur trente-six, tomber sur les memes paliers.
    if (results.length === 4) {
      results[0].minPct = 0;  results[0].maxPct = 31;
      results[1].minPct = 32; results[1].maxPct = 57;
      results[2].minPct = 58; results[2].maxPct = 79;
      results[3].minPct = 80; results[3].maxPct = 100;
    }

    new QuizEngine.ParentaliteQuiz(etendre({
      container: container,
      questions: questions,
      results: results,
      prefix: cfg.prefix,
      lang: lang,
      limite: cfg.limite
    }, optionsDistance(cfg)));
  }

  function initTruefalseQuiz(cfg, questions) {
    // Parse true/false questions: each has q{N}, q{N}answer (true/false), q{N}exp
    var tfQuestions = [];
    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var answer = QuizEngine.tgd(cfg.prefix + '.q' + q.id + 'answer', null);
      if (!answer || (answer !== 'true' && answer !== 'false')) continue;
      tfQuestions.push({ id: q.id, text: q.text, answer: answer });
    }
    if (tfQuestions.length === 0) {
      showUnavailable(cfg);
      return;
    }
    // Build score-based results
    var total = tfQuestions.length;
    var results = parseGdResults(cfg.prefix, total);
    if (results.length === 0) {
      // Default 4-tier results
      var q1 = Math.ceil(total * 0.25);
      var q2 = Math.ceil(total * 0.50);
      var q3 = Math.ceil(total * 0.75);
      results = [
        { min: 0, max: q1 - 1, title: QuizEngine.tgd(cfg.prefix + '.r1_t', 'Novice'), description: QuizEngine.tgd(cfg.prefix + '.r1_d', ''), advice: QuizEngine.tgd(cfg.prefix + '.r1_a', '') },
        { min: q1, max: q2 - 1, title: QuizEngine.tgd(cfg.prefix + '.r2_t', 'En bonne voie'), description: QuizEngine.tgd(cfg.prefix + '.r2_d', ''), advice: QuizEngine.tgd(cfg.prefix + '.r2_a', '') },
        { min: q2, max: q3 - 1, title: QuizEngine.tgd(cfg.prefix + '.r3_t', 'Expert'), description: QuizEngine.tgd(cfg.prefix + '.r3_d', ''), advice: QuizEngine.tgd(cfg.prefix + '.r3_a', '') },
        { min: q3, max: total, title: QuizEngine.tgd(cfg.prefix + '.r4_t', 'Maître'), description: QuizEngine.tgd(cfg.prefix + '.r4_d', ''), advice: QuizEngine.tgd(cfg.prefix + '.r4_a', '') }
      ];
    }
    new QuizEngine.TruefalseQuiz({
      container: container,
      questions: tfQuestions,
      results: results,
      prefix: cfg.prefix,
      lang: lang
    });
  }


  function initPartyGame(cfg) {
    new QuizEngine.PartyGame({
      container: container,
      prefix: cfg.prefix,
      lang: lang,
      series: cfg.series || ['classique']
    });
  }

  // Typologies du moteur ProfileQuiz : chaque option est rattachée à un axe,
  // l'axe dominant désigne le profil. L'attachement reste la typologie par
  // défaut ; le test karmique classe le lien plutôt que le style.
  var TYPOLOGIES = {
    // Type de couple : quatre facons de vivre a deux, pour un quiz qu'on
    // remplit ensemble. Comme la personnalite amoureuse, le sens des lettres
    // tourne d'une question a l'autre, et le cinquieme profil dit qu'aucune
    // facon ne domine, plutot que d'en designer une a une voix pres.
    typeCouple: {
      icone: '🧩',
      axes: [
        { id: 'fusion',     color: '#ec4899', defaut: 'Fusion' },
        { id: 'complices',  color: '#f59e0b', defaut: 'Complicité' },
        { id: 'libres',     color: '#6366f1', defaut: 'Indépendance' },
        { id: 'batisseurs', color: '#22c55e', defaut: 'Construction' }
      ],
      profils: ['fusion', 'complices', 'libres', 'batisseurs', 'equilibre'],
      carte: (function() {
        var AXES = ['fusion', 'complices', 'libres', 'batisseurs'];
        var PERMS = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
        return function(optId, questionId) {
          var col = ['a', 'b', 'c', 'd'].indexOf(optId);
          if (col < 0) return null;
          return AXES[PERMS[(questionId - 1) % 4][col]];
        };
      })(),
      classify: function(t, n) {
        var ordre = ['fusion', 'complices', 'libres', 'batisseurs'];
        var tries = ordre.slice().sort(function(a, b) { return (t[b] || 0) - (t[a] || 0); });
        var tete = t[tries[0]] || 0, second = t[tries[1]] || 0;
        if (tete < Math.ceil(n * 0.35) || tete - second <= 1) return 'equilibre';
        return tries[0];
      }
    },
    attachement: {
      icone: '🔗',
      axes: [
        { id: 'secure', color: '#22c55e', defaut: 'Sécure' },
        { id: 'anxious', color: '#f59e0b', defaut: 'Anxieux' },
        { id: 'avoidant', color: '#6366f1', defaut: 'Évitant' }
      ],
      profils: ['secure', 'anxious', 'avoidant', 'disorganized']
    },
    karmique: {
      icone: '🔮',
      axes: [
        { id: 'apaise', color: '#22c55e', defaut: 'Lien apaisé' },
        { id: 'miroir', color: '#8b5cf6', defaut: 'Lien miroir' },
        { id: 'karmique', color: '#f43f5e', defaut: 'Lien karmique' }
      ],
      profils: ['apaise', 'echos', 'karmique', 'miroir'],
      // Le karmique prime dès qu'il domine nettement : c'est la répétition et
      // le coût de la relation, pas son intensité, qui font le lien karmique.
      // Le miroir ne l'emporte que s'il est fort ET plus présent que lui.
      classify: function(t, n) {
        var seuil = function(p) { return Math.ceil(n * p); };
        if (t.karmique >= seuil(0.45)) return 'karmique';
        if (t.miroir >= seuil(0.40) && t.miroir > t.karmique && t.miroir >= t.apaise) return 'miroir';
        if (t.apaise >= seuil(0.50) && t.karmique < seuil(0.25)) return 'apaise';
        if (t.karmique >= seuil(0.25)) return 'echos';
        return 'apaise';
      }
    },
    // Portrait de l'ame soeur, pour les celibataires : le test ne juge pas un
    // lien qui existe, il decrit la personne qui vous irait. Les quatre axes
    // sont des besoins, pas des qualites : aucun n'est meilleur qu'un autre.
    ameSoeurPortrait: {
      icone: '🧭',
      axes: [
        { id: 'ancrage',  color: '#22c55e', defaut: 'Ancrage' },
        { id: 'elan',     color: '#f59e0b', defaut: 'Élan' },
        { id: 'parole',   color: '#6366f1', defaut: 'Parole' },
        { id: 'presence', color: '#ec4899', defaut: 'Présence' }
      ],
      profils: ['ancrage', 'elan', 'parole', 'presence', 'equilibre'],
      // Quand aucun besoin ne se detache, le dire vaut mieux que de designer
      // un vainqueur a une voix pres.
      classify: function(t, n) {
        var ordre = ['ancrage', 'elan', 'parole', 'presence'];
        var tries = ordre.slice().sort(function(a, b) { return (t[b] || 0) - (t[a] || 0); });
        var tete = t[tries[0]] || 0, second = t[tries[1]] || 0;
        if (tete < Math.ceil(n * 0.35) || tete - second <= 1) return 'equilibre';
        return tries[0];
      }
    },

    // Personnalite amoureuse : quatre facons d'aimer, tirees des styles
    // amoureux de John Alan Lee (eros, agape, ludus, pragma) et debarrassees
    // de leur vocabulaire savant. Aucune n'est meilleure qu'une autre, et le
    // cinquieme profil dit qu'aucune ne domine plutot que d'en designer une
    // au hasard a une voix pres.
    personnalite: {
      icone: '💘',
      // Meme principe que les langages : le sens des lettres tourne, pour
      // qu'on ne puisse pas repondre « toujours a » sans lire. Quatre
      // permutations qui se repetent tous les quatre rangs.
      carte: (function() {
        var AXES = ['passion', 'devouement', 'complicite', 'construction'];
        var PERMS = [
          [0, 1, 2, 3],
          [2, 3, 0, 1],
          [1, 0, 3, 2],
          [3, 2, 1, 0]
        ];
        return function(optId, questionId) {
          var col = ['a', 'b', 'c', 'd'].indexOf(optId);
          if (col < 0) return null;
          return AXES[PERMS[(questionId - 1) % 4][col]];
        };
      })(),
      axes: [
        { id: 'passion',      color: '#ec4899', defaut: 'Passion' },
        { id: 'devouement',   color: '#22c55e', defaut: 'Dévouement' },
        { id: 'complicite',   color: '#f59e0b', defaut: 'Complicité' },
        { id: 'construction', color: '#6366f1', defaut: 'Construction' }
      ],
      profils: ['passion', 'devouement', 'complicite', 'construction', 'equilibre'],
      // Il faut qu'un axe se detache vraiment : un tiers des reponses au
      // moins, et deux longueurs d'avance sur le suivant. Sinon on annonce
      // l'equilibre, qui est un resultat et non un aveu d'echec.
      classify: function(t, n) {
        var ordre = ['passion', 'devouement', 'complicite', 'construction'];
        var tries = ordre.slice().sort(function(a, b) { return (t[b] || 0) - (t[a] || 0); });
        var tete = t[tries[0]] || 0, second = t[tries[1]] || 0;
        if (tete < Math.ceil(n * 0.33) || tete - second <= 1) return 'equilibre';
        return tries[0];
      }
    },

    // Les cinq langages de Gary Chapman. Pas de profil composite ici : le
    // langage le plus choisi est le résultat, les cinq barres montrent le
    // reste du profil, et la ligne sous le titre nomme le langage secondaire.
    //
    // Questionnaire revu le 4 novembre 2026, après des retours comme
    // « questions trop répétitives et faciles à catégoriser » et « il manque
    // des réponses où l'un des deux veut un moment seul(e) ». Avant, les
    // trente questions avaient toutes la même forme (cinq réponses, une par
    // langage, toujours écrites avec les mêmes mots) et cinq d'entre elles
    // parlaient de fatigue ou de stress. Désormais, deux blocs de quinze,
    // posés dans l'ordre du fichier, et chacun équilibré : sept situations
    // concrètes, cinq duels à deux réponses (les dix duels couvrent toutes
    // les paires de langages, chaque bloc la moitié), deux questions sur ce
    // qui blesse ou ce qui manque, une sur ce qu'on fait soi-même pour
    // montrer son amour. Chaque langage a douze occasions par bloc : la
    // version courte, qui pose le premier, mesure les cinq à parts égales.
    langageAmour: (function() {
      var LANGS = ['words', 'acts', 'gifts', 'time', 'touch'];
      // Quel langage marque quelle lettre, question par question. Une seule
      // table pour les six langues : chaque traduction range ses réponses
      // dans l'ordre de ces lettres. L'affichage les mélange, si bien que la
      // position d'une réponse à l'écran ne dit rien de son langage.
      // « space » est le moment à soi, proposé dans six situations : ce n'est
      // pas un langage, il ne compte dans aucune barre (voir « nuances »).
      var CARTE = {
        1: 'time touch words acts gifts space',
        2: 'acts words',
        3: 'gifts time acts touch words',
        4: 'touch time acts gifts words space',
        5: 'words acts gifts time touch',
        6: 'gifts acts',
        7: 'acts touch time gifts words',
        8: 'words gifts touch acts time',
        9: 'time gifts',
        10: 'words touch time acts gifts space',
        11: 'time words touch gifts acts',
        12: 'touch time',
        13: 'touch acts words gifts time',
        14: 'time words acts touch gifts',
        15: 'words touch',
        16: 'acts time words touch gifts space',
        17: 'gifts words',
        18: 'words acts gifts time touch',
        19: 'acts touch words time gifts',
        20: 'touch gifts',
        21: 'time gifts acts touch words',
        22: 'gifts words time acts touch',
        23: 'acts touch',
        24: 'words time acts touch gifts space',
        25: 'acts time words touch gifts',
        26: 'time acts',
        27: 'words touch gifts time acts',
        28: 'touch words time acts gifts space',
        29: 'words time',
        30: 'touch acts gifts time words'
      };
      var TABLE = {};
      Object.keys(CARTE).forEach(function(n) { TABLE[n] = CARTE[n].split(' '); });
      // Ce qui blesserait, ce qui ferait douter, la phrase qui ferait mal, ce
      // qui manque quand l'autre est loin : Chapman y voit le meilleur indice
      // du langage principal. Ces quatre questions départagent deux langages
      // à égalité, puis le duel qui les a opposés s'il a été posé. Avant, une
      // égalité revenait toujours au premier de la liste, les paroles.
      var DECISIVES = [5, 14, 19, 28];
      function classement(t, n, ctx) {
        var dec = {}, duels = {};
        var reps = (ctx && ctx.reponses) || [];
        for (var i = 0; i < reps.length; i++) {
          var r = reps[i];
          if (!r || !r.axe) continue;
          if (DECISIVES.indexOf(r.q) !== -1) dec[r.axe] = (dec[r.axe] || 0) + 1;
          var paire = TABLE[r.q];
          if (paire && paire.length === 2) duels[paire.slice().sort().join('|')] = r.axe;
        }
        return LANGS.slice().sort(function(a, b) {
          var d = (t[b] || 0) - (t[a] || 0);
          if (d) return d;
          d = (dec[b] || 0) - (dec[a] || 0);
          if (d) return d;
          var gagnant = duels[[a, b].sort().join('|')];
          if (gagnant === a) return -1;
          if (gagnant === b) return 1;
          return LANGS.indexOf(a) - LANGS.indexOf(b);
        });
      }
      return {
        icone: '💕',
        // Une fonction plutôt qu'une table figée : les deux formats de la
        // page la partagent, ils mesurent la même chose et s'arrêtent
        // seulement à des rangs différents.
        carte: function(optId, questionId) {
          var l = TABLE[questionId];
          var col = (typeof optId === 'string' && optId.length === 1) ? 'abcdef'.indexOf(optId) : -1;
          return (l && col >= 0 && l[col]) || null;
        },
        axes: [
          { id: 'words', color: '#6366f1', defaut: 'Paroles valorisantes' },
          { id: 'acts',  color: '#10b981', defaut: 'Services rendus' },
          { id: 'gifts', color: '#f59e0b', defaut: 'Cadeaux' },
          { id: 'time',  color: '#3b82f6', defaut: 'Moments de qualité' },
          { id: 'touch', color: '#ec4899', defaut: 'Toucher physique' }
        ],
        // Choisi deux fois au moins, le moment à soi ajoute une carte au
        // résultat (textes nuance_space_t et nuance_space_d de gd.json).
        nuances: [{ id: 'space', seuil: 2, icone: '🌿' }],
        profils: LANGS.slice(),
        // Les textes de résultat de ce test sont rangés sous r_<clé>_… et non
        // sous pf_<clé>_… comme les deux typologies précédentes.
        cleProfil: 'r_',
        classement: classement,
        classify: function(t, n, ctx) { return classement(t, n, ctx)[0]; }
      };
    })()
  };

  // Test âme sœur : un indice, un verdict tiré de la forme du profil, et une
  // barre par pilier. Les questions passent par le barème pondéré et le tirage
  // stratifié communs, comme les autres tests à points.
  function initPiliersQuiz(cfg, questions) {
    questions = questionsPonderees(cfg, questions);
    // Le reservoir complet, pondere pareil : le rejoignant d'une partie a
    // distance y retrouve les questions tirees par le createur.
    var poolPiliers = parseGdQuestions(cfg.prefix, cfg.pool + 10, cfg.ascending);
    appliqueBaremePondere(cfg.prefix, poolPiliers, !!cfg.ascending);

    var piliers = PILIERS_AME_SOEUR.map(function(p) {
      return {
        id: p.id, color: p.color,
        label: QuizEngine.tgd(cfg.prefix + '.' + p.cle, p.defaut)
      };
    });

    var verdicts = {};
    ['ames', 'devenir', 'fusion', 'route', 'croisent'].forEach(function(cle) {
      verdicts[cle] = {
        title: QuizEngine.tgd(cfg.prefix + '.v_' + cle + '_t', ''),
        description: QuizEngine.tgd(cfg.prefix + '.v_' + cle + '_d', ''),
        advice: QuizEngine.tgd(cfg.prefix + '.v_' + cle + '_a', '')
      };
    });

    var verdictsCouple = {};
    ['h', 'm', 'l', 'ecart'].forEach(function(cle) {
      var v = QuizEngine.tgd(cfg.prefix + '.cv_' + cle, '');
      if (v && v !== cfg.prefix + '.cv_' + cle) verdictsCouple[cle] = v;
    });

    new QuizEngine.PiliersQuiz(etendre({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      piliers: piliers,
      fiches: SOLO_BAREME[cfg.prefix] || {},
      classify: classifieAmeSoeur,
      verdicts: verdicts,
      verdictsCouple: verdictsCouple,
      duo: !!cfg.duo,
      labels: {
        icon: '💫',
        introTitle: QuizEngine.tgd(cfg.prefix + '.introTitle', ''),
        resultLabel: QuizEngine.tgd(cfg.prefix + '.linkLabel', '')
      }
    }, optionsDistance(cfg, poolPiliers)));
  }

  function initChargeMentaleQuiz(cfg, questions) {
    // Les vingt taches sont toujours posees, dans l'ordre, et reparties cinq
    // par cinq dans les quatre domaines. Pas de tirage : le test perdrait son
    // sens si deux parties ne portaient pas sur les memes taches.
    var taches = [];
    for (var i = 1; i <= 20; i++) taches.push({ id: i, dom: Math.ceil(i / 5) });

    var verdicts = {};
    ['equipe', 'flou', 'assume', 'invisible', 'soloEquilibre', 'soloDesequilibre'].forEach(function(cle) {
      verdicts[cle] = {
        title: QuizEngine.tgd(cfg.prefix + '.v_' + cle + '_t', ''),
        description: QuizEngine.tgd(cfg.prefix + '.v_' + cle + '_d', ''),
        advice: QuizEngine.tgd(cfg.prefix + '.v_' + cle + '_a', '')
      };
    });

    new QuizEngine.ChargeMentaleQuiz(etendre({
      container: container,
      questions: taches,
      prefix: cfg.prefix,
      lang: lang,
      duo: !!cfg.duo,
      domaines: DOMAINES_CHARGE,
      verdicts: verdicts,
      labels: { introTitle: QuizEngine.tgd(cfg.prefix + '.introTitle', '') }
    }, optionsDistance(cfg)));
  }

  // ── Diagnostic à causes (pourquoi je suis encore célibataire) ──────────
  // Les causes du test, dans l'ordre d'affichage quand tout est à égalité, et
  // la couleur de leur barre. Les libellés viennent de gd.json (axe_<id>), les
  // fiches aussi (p_<id>_t, _d, _a, _c pour la phrase du second plan), avec un
  // profil « ouvert » quand aucune cause ne se détache.
  var DIAGNOSTIC_AXES = {
    celib: [
      { id: 'occasions', color: '#f59e0b' },
      { id: 'social',    color: '#22c55e' },
      { id: 'aborder',   color: '#6366f1' },
      { id: 'passe',     color: '#ec4899' },
      { id: 'filtre',    color: '#8b5cf6' },
      { id: 'estime',    color: '#06b6d4' },
      { id: 'priorite',  color: '#84cc16' },
      { id: 'suite',     color: '#f43f5e' }
    ],
    // Les quatre cavaliers de Gottman.
    cavaliers: [
      { id: 'critique', color: '#f59e0b' },
      { id: 'mepris',   color: '#ef4444' },
      { id: 'defense',  color: '#6366f1' },
      { id: 'mur',      color: '#64748b' }
    ],
    // Les huit causes de rupture du test « pourquoi mon ex m'a quitte(e) ».
    pourquoiQuitte: [
      { id: 'flamme',      color: '#f97316' },
      { id: 'eloignement', color: '#64748b' },
      { id: 'conflits',    color: '#ef4444' },
      { id: 'projets',     color: '#22c55e' },
      { id: 'etouffement', color: '#8b5cf6' },
      { id: 'confiance',   color: '#0ea5e9' },
      { id: 'autre',       color: '#ec4899' },
      { id: 'moment',      color: '#eab308' }
    ]
  };

  // « occasions:2,social:1 » -> { occasions: 2, social: 1 }
  function litAxes(brut) {
    var axes = {};
    if (typeof brut !== 'string') return axes;
    brut.split(',').forEach(function(part) {
      var kv = part.split(':');
      var id = (kv[0] || '').trim();
      var n = parseInt(kv[1], 10);
      if (id && n > 0) axes[id] = n;
    });
    return axes;
  }
  // « 3:a » ou « 8:c,d » -> { q: 3, o: ['a'] }
  function litCondition(brut) {
    if (typeof brut !== 'string' || brut.indexOf(':') === -1) return null;
    var kv = brut.split(':');
    var q = parseInt(kv[0], 10);
    var o = kv[1].split(',').map(function(x) { return x.trim(); }).filter(Boolean);
    return (q > 0 && o.length) ? { q: q, o: o } : null;
  }

  function initDiagnosticQuiz(cfg, questions) {
    // Le tirage commun mélange les questions et en écarte quand la réserve
    // dépasse le nombre annoncé : ici l'ordre compte (les embranchements) et
    // c'est la condition qui écarte, pas le hasard. On relit donc la réserve
    // entière, dans l'ordre du fichier.
    var toutes = parseGdQuestions(cfg.prefix, (cfg.pool || 30) + 10, false);
    toutes.sort(function(a, b) { return a.id - b.id; });
    toutes.forEach(function(q) {
      var si = QuizEngine.tgd(cfg.prefix + '.q' + q.id + '_si', null);
      q.si = (si && si !== cfg.prefix + '.q' + q.id + '_si') ? litCondition(si) : null;
      q.options.forEach(function(opt) {
        var cle = cfg.prefix + '.q' + q.id + opt.id + '_axes';
        var brut = QuizEngine.tgd(cle, null);
        opt.axes = (brut && brut !== cle) ? litAxes(brut) : {};
        opt.points = 0;
      });
    });

    var axes = DIAGNOSTIC_AXES[cfg.prefix] || [];
    var axisLabels = {};
    axes.forEach(function(a) { axisLabels[a.id] = QuizEngine.tgd(cfg.prefix + '.axe_' + a.id, a.id); });
    var profils = {};
    axes.map(function(a) { return a.id; }).concat(['ouvert']).forEach(function(id) {
      profils[id] = {
        title: QuizEngine.tgd(cfg.prefix + '.p_' + id + '_t', ''),
        description: QuizEngine.tgd(cfg.prefix + '.p_' + id + '_d', ''),
        advice: QuizEngine.tgd(cfg.prefix + '.p_' + id + '_a', ''),
        court: QuizEngine.tgd(cfg.prefix + '.p_' + id + '_c', '')
      };
    });
    function lu(cle, repli) {
      var plein = cfg.prefix + '.' + cle;
      var v = QuizEngine.tgd(plein, null);
      return (v && v !== plein) ? v : repli;
    }
    new QuizEngine.DiagnosticQuiz({
      container: container,
      questions: toutes,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'diagnostic',
      totalQ: cfg.totalQ,
      seuil: cfg.seuil,
      axes: axes,
      axisLabels: axisLabels,
      profils: profils,
      labels: {
        icon: lu('icone', '🔍'),
        introTitle: lu('introTitre', ''),
        introDesc: lu('introTexte', ''),
        duree: lu('duree', null),
        start: lu('bouton', null),
        resultLabel: lu('resultatLibelle', ''),
        secondLabel: lu('secondLibelle', '')
      }
    });
  }

  // Compatibilite sexuelle : comme le diagnostic, la reserve est lue dans
  // l'ordre du fichier, sans tirage, et chaque question porte sa dimension.
  function initEchelleQuiz(cfg) {
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 20) + 5, false);
    questions.sort(function(a, b) { return a.id - b.id; });
    questions.forEach(function(q) {
      var cleAxe = cfg.prefix + '.q' + q.id + '_axe';
      var axe = QuizEngine.tgd(cleAxe, null);
      q.axe = (axe && axe !== cleAxe) ? axe : '';
      var cleMiroir = cfg.prefix + '.q' + q.id + '_miroir';
      var miroir = QuizEngine.tgd(cleMiroir, null);
      q.miroir = !!(miroir && miroir !== cleMiroir && miroir !== '0');
      q.poids = (cfg.poids || {})[q.id] || 1;
    });
    if (!questions.length) { showUnavailable(cfg); return; }
    new QuizEngine.EchelleQuiz(etendre({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'echelle',
      axes: cfg.axes || [],
      paliers: cfg.paliers || [55, 70, 80, 90]
    }, optionsDistance(cfg, questions.slice())));
  }

  // Qui aime le plus l'autre ? : la reserve lue dans l'ordre du fichier, sans
  // reponses propres (ce sont les memes pour toutes les questions), avec le
  // poids de chaque question, 1 par defaut.
  function initQuiAimeQuiz(cfg) {
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 20) + 5, false, true);
    questions.sort(function(a, b) { return a.id - b.id; });
    questions.forEach(function(q) {
      var cle = cfg.prefix + '.q' + q.id + '_poids';
      var brut = QuizEngine.tgd(cle, null);
      var n = parseInt(brut, 10);
      q.poids = (brut !== null && brut !== cle && n > 0) ? n : 1;
    });
    if (!questions.length) { showUnavailable(cfg); return; }
    new QuizEngine.QuiAimeQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'qui-aime',
      seuils: cfg.seuils,
      icone: cfg.icone,
      embleme: cfg.embleme,
      poses: cfg.poses
    });
  }

  // Les quiz speciaux d'Halloween (16 octobre 2026). Comme la compatibilite
  // sexuelle : la reserve est lue dans l'ordre du fichier, sans tirage.
  function luDe(prefix) {
    return function(cle, repli) {
      var plein = prefix + '.' + cle;
      var v = QuizEngine.tgd(plein, null);
      return (v && v !== plein) ? v : repli;
    };
  }
  function imageHalloween(dossier, id) {
    return dossier ? '/quiz/halloween/' + dossier + '/' + id + '.webp' : null;
  }
  // L'image d'un résultat : public/quiz/<base>/<images>/<id>.webp. Les quiz
  // d'Halloween n'ont pas de `base` (dossier halloween) ; les quiz fun « pour
  // nous » rangent les leurs sous `fun`, avec une vignette de 240 px à côté
  // (<id>-240.webp) pour les petites images du résultat.
  function imagePortrait(cfg, id) {
    if (!cfg.images) return null;
    return cfg.base ? '/quiz/' + cfg.base + '/' + cfg.images + '/' + id + '.webp' : imageHalloween(cfg.images, id);
  }
  function initPortraitQuiz(cfg) {
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 15) + 5, false);
    questions.sort(function(a, b) { return a.id - b.id; });
    questions.forEach(function(q) {
      q.options.forEach(function(opt) {
        var cle = cfg.prefix + '.q' + q.id + opt.id + '_axes';
        var brut = QuizEngine.tgd(cle, null);
        opt.axes = (brut && brut !== cle) ? litAxes(brut) : {};
      });
    });
    if (!questions.length) { showUnavailable(cfg); return; }
    var lu = luDe(cfg.prefix);
    var profils = {};
    (cfg.axes || []).forEach(function(id) {
      profils[id] = {
        title: lu('p_' + id + '_t', id),
        description: lu('p_' + id + '_d', ''),
        advice: lu('p_' + id + '_a', ''),
        image: imagePortrait(cfg, id),
        vignette: cfg.vignettes ? imagePortrait(cfg, id + '-240') : null
      };
    });
    var duoProfils = null;
    if (cfg.duos) {
      duoProfils = {};
      Object.keys(cfg.duos).forEach(function(k) {
        var id = cfg.duos[k];
        if (duoProfils[id]) return;
        duoProfils[id] = {
          title: lu('d_' + id + '_t', id),
          description: lu('d_' + id + '_d', ''),
          advice: lu('d_' + id + '_a', ''),
          image: imagePortrait(cfg, 'duo-' + id)
        };
      });
    }
    new QuizEngine.PortraitQuiz(etendre({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'portrait',
      axes: cfg.axes || [],
      profils: profils,
      duos: cfg.duos || null,
      duoProfils: duoProfils || {},
      modes: cfg.facons || { solo: true, duo: true },
      commun: !!cfg.commun,
      duoDabord: !!cfg.duoDabord,
      sansMelange: !!cfg.sansMelange,
      coefs: cfg.coefs || null,
      contraste: cfg.contraste || null,
      icone: cfg.icone
    }, optionsDistance(cfg, questions.slice())));
  }
  function initSurvieQuiz(cfg) {
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 15) + 5, false);
    questions.sort(function(a, b) { return a.id - b.id; });
    appliquePointsExplicites(cfg.prefix, questions);
    if (!questions.length) { showUnavailable(cfg); return; }
    // Une image par palier (quiz « pour nous ») : r1.webp, r2.webp... dans le
    // dossier du quiz, du palier le plus bas au plus haut.
    var imagesPaliers = null;
    if (cfg.images && cfg.paliers) {
      imagesPaliers = {};
      for (var r = 1; r <= cfg.paliers.length + 1; r++) imagesPaliers[r] = { image: imagePortrait(cfg, 'r' + r) };
    }
    new QuizEngine.SurvieQuiz(etendre({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'survie',
      mode: cfg.mode || 'minutes',
      min: cfg.min,
      max: cfg.max,
      paliers: cfg.paliers,
      modes: cfg.facons || { solo: true, duo: true },
      commun: !!cfg.commun,
      duoDabord: !!cfg.duoDabord,
      sens: cfg.sens,
      imagesPaliers: imagesPaliers,
      icone: cfg.icone
    }, optionsDistance(cfg, questions.slice())));
  }

  // Les cles des cinq profils, dans l'ordre ou AxesQuiz les nomme.
  var AXES_PROFILS = ['deux', 'amour', 'attachement', 'melange', 'fini'];

  function initAxesQuiz(cfg) {
    // Comme le diagnostic et la balance : l'ordre du fichier est celui de la
    // lecture (les deux axes alternent une question sur deux), donc pas de
    // tirage au sort.
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 20) + 5, false);
    questions.sort(function(a, b) { return a.id - b.id; });
    appliquePointsExplicites(cfg.prefix, questions);
    questions.forEach(function(q) {
      var cle = cfg.prefix + '.q' + q.id + '_axe';
      var axe = QuizEngine.tgd(cle, null);
      q.axe = (axe && axe !== cle) ? axe : 'a';
    });

    function lu(cle, repli) {
      var plein = cfg.prefix + '.' + cle;
      var v = QuizEngine.tgd(plein, null);
      return (v && v !== plein) ? v : repli;
    }
    var profils = {};
    AXES_PROFILS.forEach(function(id) {
      profils[id] = {
        title: lu('p_' + id + '_t', ''),
        description: lu('p_' + id + '_d', ''),
        advice: lu('p_' + id + '_a', '')
      };
    });
    new QuizEngine.AxesQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'axes',
      profils: profils,
      seuils: cfg.seuils || { bas: 40, haut: 60, ecart: 15 },
      labels: {
        icon: lu('icone', '\ud83c\udf39'),
        introTitle: lu('introTitre', ''),
        introDesc: lu('introTexte', ''),
        duree: lu('duree', null),
        start: lu('bouton', null),
        resultLabel: lu('resultatLibelle', ''),
        axeA: lu('axeA', ''),
        axeB: lu('axeB', '')
      }
    });
  }

  function initDureeQuiz(cfg) {
    // Les questions ne sont pas melangees : elles vont de la situation (age,
    // travail, lieu) a la vie sociale, puis aux rencontres et a ce qu'on
    // ressent. On relit la reserve dans l'ordre du fichier.
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 20) + 5, false);
    questions.sort(function(a, b) { return a.id - b.id; });
    var facteurs = cfg.facteurs || [];
    var lettres = 'abcde';

    function lu(cle, repli) {
      var plein = cfg.prefix + '.' + cle;
      var v = QuizEngine.tgd(plein, null);
      return (v && v !== plein) ? v : repli;
    }
    questions = questions.filter(function(q) { return !!facteurs[q.id - 1]; });
    questions.forEach(function(q) {
      var f = facteurs[q.id - 1];
      q.levier = !!f.levier;
      q.horsListe = f.liste === false;
      q.facteur = lu('q' + q.id + '_facteur', '');
      q.options.forEach(function(o) {
        var k = lettres.indexOf(o.id);
        o.mult = (k >= 0 && f.m[k]) ? f.m[k] : 1;
      });
    });

    var verdicts = [];
    for (var i = 1; i <= (cfg.paliers || []).length + 1; i++) {
      verdicts.push({
        cle: lu('r' + i + '_cle', 'p' + i),
        title: lu('r' + i + '_t', ''),
        description: lu('r' + i + '_d', ''),
        advice: lu('r' + i + '_a', '')
      });
    }
    new QuizEngine.DureeQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'duree',
      paliers: cfg.paliers || [],
      verdicts: verdicts,
      base: cfg.base,
      pente: cfg.pente,
      plafond: cfg.plafond,
      labels: {
        icon: lu('icone', '\u23f3'),
        introTitle: lu('introTitre', ''),
        introDesc: lu('introTexte', ''),
        duree: lu('duree', null),
        start: lu('bouton', null),
        resultLabel: lu('resultatLibelle', ''),
        environ: lu('environ', '{{duree}}'),
        plusDe: lu('plusDe', '{{duree}}'),
        fourchette: lu('fourchette', ''),
        vers: lu('vers', ''),
        versAn: lu('versAn', ''),
        moisUn: lu('moisUn', ''),
        moisN: lu('moisN', ''),
        anUn: lu('anUn', ''),
        anN: lu('anN', ''),
        moisNApres: lu('moisNApres', ''),
        anNApres: lu('anNApres', ''),
        et: lu('et', ' '),
        atouts: lu('atouts', ''),
        freins: lu('freins', ''),
        levierTitre: lu('levierTitre', ''),
        levierTexte: lu('levierTexte', ''),
        levierTexteMulti: lu('levierTexteMulti', ''),
        partage: lu('partage', '{{duree}}')
      }
    });
  }

  function initBalanceQuiz(cfg) {
    // Les questions ne sont pas melangees : elles vont du passe vecu au
    // quotidien puis a la projection, et cet enchainement fait la moitie du
    // confort de lecture. On relit donc la reserve dans l'ordre du fichier,
    // comme le diagnostic, au lieu du tirage commun.
    var questions = parseGdQuestions(cfg.prefix, (cfg.pool || 20) + 5, false);
    questions.sort(function(a, b) { return a.id - b.id; });
    appliquePointsExplicites(cfg.prefix, questions);

    function lu(cle, repli) {
      var plein = cfg.prefix + '.' + cle;
      var v = QuizEngine.tgd(plein, null);
      return (v && v !== plein) ? v : repli;
    }
    var verdicts = [];
    for (var i = 1; i <= (cfg.paliers || []).length + 1; i++) {
      verdicts.push({
        cle: lu('r' + i + '_cle', 'p' + i),
        title: lu('r' + i + '_t', ''),
        description: lu('r' + i + '_d', ''),
        advice: lu('r' + i + '_a', '')
      });
    }
    new QuizEngine.BalanceQuiz({
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      quizType: cfg.quizType || 'balance',
      paliers: cfg.paliers || [],
      verdicts: verdicts,
      labels: {
        icon: lu('icone', '\u2696\ufe0f'),
        introTitle: lu('introTitre', ''),
        introDesc: lu('introTexte', ''),
        duree: lu('duree', null),
        start: lu('bouton', null),
        resultLabel: lu('resultatLibelle', ''),
        coteSeul: lu('coteSeul', ''),
        coteCouple: lu('coteCouple', '')
      }
    });
  }

  function initProfileQuiz(cfg, questions) {
    var typo = TYPOLOGIES[cfg.typologie] || TYPOLOGIES.attachement;
    var cp = typo.cleProfil || 'pf_';
    function prof(key) {
      return {
        title: QuizEngine.tgd(cfg.prefix + '.' + cp + key + '_t', ''),
        description: QuizEngine.tgd(cfg.prefix + '.' + cp + key + '_d', ''),
        advice: QuizEngine.tgd(cfg.prefix + '.' + cp + key + '_a', '')
      };
    }
    var profiles = {}, axisLabels = {}, axes = [];
    for (var p = 0; p < typo.profils.length; p++) profiles[typo.profils[p]] = prof(typo.profils[p]);
    for (var a = 0; a < typo.axes.length; a++) {
      var ax = typo.axes[a];
      axes.push({ id: ax.id, color: ax.color });
      axisLabels[ax.id] = QuizEngine.tgd(cfg.prefix + '.pf_axis_' + ax.id, ax.defaut);
    }
    var opts = {
      container: container,
      questions: questions,
      prefix: cfg.prefix,
      lang: lang,
      labels: { icon: typo.icone },
      // La table vient de la page, ou a defaut de la typologie : celles dont
      // le sens des lettres tourne la rangent avec leurs axes, pour qu'un
      // format court et un format long ne puissent pas en avoir deux copies
      // qui divergent.
      categoryMap: cfg.categoryMap || typo.carte,
      // Rang auquel le moteur propose le resultat une premiere fois. Absent
      // pour les typologies qui posent toutes leurs questions d'un trait.
      etapeA: cfg.etapeA || 0,
      // Duree annoncee sur l'ecran de depart. Sans elle, une page a deux
      // formats affiche la meme estimation pour quinze et pour trente
      // questions, et la version courte ne parait pas plus courte.
      dureeMeta: cfg.id ? texteMode(cfg, cfg.id, 'Duree', null) : null,
      profiles: profiles,
      axes: axes,
      axisLabels: axisLabels
    };
    if (typo.classify) opts.classify = typo.classify;
    function lu(cle) {
      var plein = cfg.prefix + '.' + cle;
      var v = QuizEngine.tgd(plein, '');
      return (v && v !== plein) ? v : '';
    }
    // Les réponses qui ne sont pas un axe (le moment à soi des langages de
    // l'amour) : comptées à part, sans barre, et dites dans une carte du
    // résultat quand elles reviennent assez souvent.
    var nuances = (typo.nuances || []).map(function(nu) {
      return {
        id: nu.id, seuil: nu.seuil || 2, icone: nu.icone || '',
        titre: lu('nuance_' + nu.id + '_t'),
        texte: lu('nuance_' + nu.id + '_d')
      };
    }).filter(function(nu) { return nu.titre && nu.texte; });
    if (nuances.length) opts.nuances = nuances;
    // Le classement complet, pour nommer le langage secondaire sous le titre
    // (ou celui qui fait jeu égal avec le premier).
    if (typo.classement) {
      opts.classement = typo.classement;
      opts.rangLabels = { second: lu('secondLabel'), egal: lu('egalLabel') };
    }
    // Intitulés propres au quiz, sinon ceux du test d'attachement.
    var intro = QuizEngine.tgd(cfg.prefix + '.introTitle', '');
    var etiquette = QuizEngine.tgd(cfg.prefix + '.linkLabel', '');
    if (intro && intro !== cfg.prefix + '.introTitle') opts.introTitle = intro;
    if (etiquette && etiquette !== cfg.prefix + '.linkLabel') opts.resultLabel = etiquette;
    new QuizEngine.ProfileQuiz(opts);
  }

  // ─── Helpers ──────────────────────────────────────────────

  function buildDuoResults(total) {
    var third = Math.ceil(total / 3);
    return [
      { minScore: 0, maxScore: third - 1, min: 0, max: third - 1,
        title: QuizEngine.tg('result.low', 'Vous avez des choses à découvrir !'),
        description: QuizEngine.tg('result.lowDesc', 'Vous avez encore beaucoup à apprendre sur vos goûts respectifs.') },
      { minScore: third, maxScore: third * 2 - 1, min: third, max: third * 2 - 1,
        title: QuizEngine.tg('result.medium', 'Bonne compatibilité !'),
        description: QuizEngine.tg('result.mediumDesc', 'Vous vous connaissez plutôt bien, avec quelques surprises.') },
      { minScore: third * 2, maxScore: total, min: third * 2, max: total,
        title: QuizEngine.tg('result.high', 'Incroyable connexion !'),
        description: QuizEngine.tg('result.highDesc', 'Vous êtes sur la même longueur d\'onde !') }
    ];
  }

  // Verdicts du test de compatibilite amoureuse. Les paliers generiques de
  // buildDuoResults sont ecrits pour un quiz de gouts ("vos gouts se
  // ressemblent") et decoupent le score en tiers, alors que la page annonce
  // sa propre grille de lecture en pourcentage (80+, 60-79, 40-59, <40).
  // On construit donc les bornes directement depuis cette grille pour que le
  // verdict affiche corresponde a ce que la page explique juste en dessous.
  // Les verdicts de la compatibilite, en pourcentage : le taux est pondere
  // (COMPAT_BAREME, quiz-engine-core.js).
  var PALIERS_COMPAT = [49, 61, 72, 82, 91, 100];
  function buildCompatResults() {
    return PALIERS_COMPAT.map(function (max, i) {
      var min = i ? PALIERS_COMPAT[i - 1] + 1 : 0;
      return {
        minScore: min, maxScore: max, min: min, max: max,
        title: QuizEngine.tg('result.compat.v' + (i + 1), ''),
        description: QuizEngine.tg('result.compat.v' + (i + 1) + 'd', '')
      };
    });
  }

  function showUnavailable(cfg) {
    container.innerHTML = '';
    // Reached only after several failed data-load retries: present it as a
    // temporary loading hiccup with a retry action, never as unfinished content.
    var M = {
      fr: { t: 'Le contenu met du temps à charger', p: 'Vérifiez votre connexion internet, puis réessayez.', b: 'Réessayer' },
      en: { t: 'This is taking a while to load', p: 'Please check your connection and try again.', b: 'Retry' },
      es: { t: 'La carga está tardando', p: 'Comprueba tu conexión e inténtalo de nuevo.', b: 'Reintentar' },
      de: { t: 'Das Laden dauert etwas länger', p: 'Bitte prüfe deine Verbindung und versuche es erneut.', b: 'Erneut versuchen' },
      it: { t: 'Il caricamento sta impiegando un po\'', p: 'Controlla la connessione e riprova.', b: 'Riprova' },
      nl: { t: 'Het laden duurt even', p: 'Controleer je internetverbinding en probeer het opnieuw.', b: 'Opnieuw proberen' },
      ja: { t: '読み込みに時間がかかっています', p: 'インターネットの接続を確認して、もう一度お試しください。', b: 'もう一度読み込む' }
    };
    var m = M[lang] || M.fr;
    var wrap = QuizEngine.el('div', 'quiz-engine animate-fade-in text-center');
    wrap.innerHTML = '<h2 class="text-2xl font-bold mb-4">' + QuizEngine.esc(m.t) + '</h2>' +
      '<p class="text-muted-foreground mb-6">' + QuizEngine.esc(m.p) + '</p>' +
      '<button type="button" class="btn btn-primary" onclick="location.reload()">' + QuizEngine.esc(m.b) + '</button>';
    container.appendChild(wrap);
  }
})();
