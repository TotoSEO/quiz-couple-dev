// Les réglages du parcours e-mail, au même endroit. `mode` dit ce que fait
// l'envoi du soir (emails/parcours.mjs) :
//   « arret » : rien ;
//   « blanc » : calcule qui recevrait quoi et l'écrit au journal, sans rien
//               envoyer ni écrire ;
//   « reel »  : envoie.
// On change le mode par une PR, jamais à la main chez Brevo. Un passage
// lancé à la main peut toujours être fait à blanc (--blanc), jamais en réel
// si le mode écrit ici ne l'est pas.

export const REGLAGES = {
  mode: 'reel',
  // Le domaine authentifié chez Brevo et l'adresse d'envoi : un sous-domaine,
  // pour que la réputation des campagnes reste séparée de celle de
  // quiz-couple.com, d'où partent les rapports payés (Resend).
  domaine: 'mail.quiz-couple.com',
  expediteur: { name: 'Quiz Couple', email: 'bonjour@mail.quiz-couple.com' },
  repondreA: 'infoquizcouple@gmail.com',
  // Le test A/B (25 octobre 2026, Thomas : « Tu envoies 50 % de mail promo
  // et 50 % de mails sobres, et on regarde d'ici 3 jours les résultats ») :
  // `ab` vrai, chaque adresse reçoit la version que donne son empreinte
  // (`versionDe` dans contenu.mjs), la même pour e1 et e2 : « a » la
  // maquette, « b » l'e-mail sobre signé de Thomas. `ab` faux, tout le monde
  // reçoit `version`. Le bilan du test se lit dans l'action « verif » de
  // brevo-reglages.yml, à partir de `abDepuis` (le premier soir du test).
  // Arrêté le 22 novembre 2026 (Thomas : « Oui vas-y »), version sobre pour
  // tout le monde : sur l'e1 parti dans la minute, ouvert autant dans les deux
  // versions (18,5 % et 18,8 %), la version sobre faisait 128 clics contre 53,
  // 133 visites de l'évaluation contre 45, et la seule vente (section du
  // 22 novembre 2026 de docs/emailing/CONCEPTION.md).
  ab: false,
  version: 'b',
  abDepuis: '2026-10-25',
  // Les e-mails que le parcours envoie. L'e2, l'e-mail de vente trois jours
  // après l'e1, est arrêté depuis le 22 novembre 2026 : 1 150 envoyés par
  // l'API transactionnelle du 3 au 22 novembre, 10 ouvertures, 3 clics, deux
  // visites de l'évaluation et aucune évaluation commencée, et il ne partait
  // qu'en anglais (la file sert l'anglais d'abord, 100 e-mails par soir).
  // Envoyer ce que personne n'ouvre abîme la réputation du domaine chez Gmail,
  // dont l'e1 et les e-mails du livre ont besoin. La base lit cette liste dans
  // emails_reglages (clé « parcours », écrite à chaque passage du soir et par
  // « installer ») : la file du soir ne prend plus d'e2
  // (20261122120000_emails_sans_e2.sql), et l'envoi du soir les écarte aussi.
  // Le remettre : `types: ['e1', 'e2']`, par une PR.
  types: ['e1'],
  // Les listes du soir (« AAAA-MM-JJ · e1 · fr · 19:02 ») sont rangées là, et
  // supprimées après `listesGardees` jours ; la liste « Essais » y vit aussi.
  dossier: 'Parcours Quiz Couple',
  listesGardees: 2,
  listeEssais: 'Essais',
  // Les champs des contacts que nos campagnes utilisent. PARCOURS (le soir
  // du dernier envoi) marque aussi les contacts que le parcours a poussés
  // chez Brevo : la réconciliation du soir n'efface que ceux-là. La famille
  // du test n'y va pas : elle ne sert pas à l'envoi.
  attributs: ['SALUTATION', 'INTRO', 'LANGUE', 'PARCOURS'],
  // L'envoi du soir : la fenêtre (heure de Paris) où il a le droit de
  // partir, le plafond d'e-mails par soir, et les crédits Brevo laissés de
  // côté pour les essais. L'offre gratuite de Brevo donne 300 envois par
  // jour : au-delà, la file attend le lendemain (l'admin l'affiche), et il
  // faut l'offre supérieure puis relever `plafond`.
  fenetre: { de: '18:00', a: '21:00' },
  plafond: 300,
  marge: 10,
  // La montée en charge (Thomas, 24 octobre 2026 : « il faut vider la base
  // actuelle sans envoyer 900 mails d'un coup, faut faire par vague pendant
  // plusieurs jours ») : le premier soir d'envoi réel part au plus à 100,
  // puis 150 pendant quatre soirs, 200 pendant deux, 250 un soir, puis le
  // plafond. Le domaine d'envoi est neuf et huit adresses sur dix sont chez
  // Gmail, qui juge un domaine sur ses premiers envois : le deuxième soir
  // (150 e-mails), les rebonds doux sont passés de 1 sur 100 à 8 sur 150 et
  // personne n'avait ouvert le lendemain matin, d'où un palier plus long à
  // 150 (26 octobre 2026) ; la liste se raccourcit si les chiffres de
  // « verif » restent bons. Seuls comptent les soirs où quelque chose est
  // vraiment parti.
  montee: [100, 150, 150, 150, 150, 150, 200, 200, 250],
  // La retenue (28 octobre 2026, Thomas : « vasy ») : tant que c'est un
  // nombre, aucun soir n'envoie plus que ça, quel que soit le palier de la
  // montée, et les soirs retenus ne font pas avancer la montée : quand on
  // l'enlève (null), elle reprend au palier où elle s'était arrêtée. Posée
  // parce que presque personne n'ouvrait plus : hors Apple Mail, environ
  // une personne sur dix avait ouvert le premier soir, puis 3 sur 421
  // e-mails remis du 25 au 27 octobre, le signe que Gmail (huit adresses sur
  // dix) range nos e-mails dans les spams. Envoyer plus dans les spams
  // enfonce le domaine. On l'enlève par une PR quand les ouvertures
  // reviennent (« verif »). Abaissée à 20 le 30 novembre 2026 : l'e1 part
  // presque toujours dans la minute (`immediat.parJour`, juste dessous), et
  // le soir ne sert plus qu'aux quelques adresses de trop d'un jour chargé ;
  // ses campagnes faisaient environ 1,5 % de clics, l'e1 dans la minute 5 %.
  retenue: 20,
  // L'e-mail 1 envoyé dans la minute (29 octobre 2026, Thomas : « Vas-y et
  // non pour brevo payant ») : lead-capture l'envoie par l'API
  // transactionnelle de Brevo une minute après l'adresse laissée (ou dès que
  // le prénom est donné), au lieu d'attendre un soir ; l'envoi du soir garde
  // les e2 et ce que l'envoi immédiat n'a pas fait. `parJour` (jour de Paris)
  // laisse au soir sa place dans les 300 envois quotidiens de l'offre
  // gratuite : 270 + la retenue (20) + la marge (10) = 300 (180 + 100 + 10
  // jusqu'au 30 novembre 2026). `langues` :
  // l'espagnol n'y était pas, l'e-mail ne pouvant pas dire son prix (celui
  // de l'Amérique latine, 27 octobre 2026), et ses e1 passaient le soir après
  // les e2, en campagne, ouverts par 2 % des gens ; depuis le 3 novembre
  // 2026 (Thomas : « Ok pour les mails »), les e-mails espagnols ne disent
  // aucun prix (LANGUES_SANS_PRIX de contenu.mjs) et l'e1 espagnol part dans
  // la minute comme les autres. La base
  // lit ces réglages dans emails_reglages, que chaque passage du soir
  // réécrit (emails/immediat.mjs) : un changement ici vaut au passage
  // suivant, ou tout de suite par l'action « installer » de
  // brevo-reglages.yml. Le mode « arret » arrête aussi l'envoi immédiat.
  // Depuis le même jour, la file du soir ne garde un e1 que sept jours après
  // l'adresse (migration 20261029120000_emails_immediat.sql). Le néerlandais
  // depuis le 31 octobre 2026 (emails/textes/nl.json), au prix habituel.
  // Relevé de 180 à 270 le 30 novembre 2026 (270 + la retenue, 20, + la
  // marge, 10 = 300) : avec 180, une adresse sur quatre environ (55 par jour
  // en moyenne du 23 au 30 novembre) attendait le soir suivant, souvent près
  // d'un jour, pour un e-mail en campagne que presque personne n'ouvrait
  // (Gmail : 30 ouvertures pour 1 731 e-mails remis depuis le 24 octobre).
  // Le même nombre d'e-mails part, mais au moment où la personne l'attend.
  // Section du 30 novembre 2026 de docs/emailing/CONCEPTION.md. Le japonais
  // depuis le 14 décembre 2026 (emails/textes/ja.json, lot 11 de
  // docs/langues/ja/AVANCEMENT.md), au prix habituel, avec le pied que
  // demande la loi japonaise sur les e-mails publicitaires.
  immediat: { actif: true, parJour: 270, langues: ['en', 'fr', 'it', 'de', 'nl', 'es', 'ja'] },
  // Les e-mails que le soir envoie par l'API transactionnelle de Brevo, une
  // requête par personne, au lieu d'une liste et d'une campagne (3 novembre
  // 2026, Thomas : « Ok pour les mails ») : le même e1 était ouvert par 44 %
  // des gens quand il partait dans la minute par l'API transactionnelle, et
  // par 2 à 5 % en campagne le soir (2 % chez Gmail), et l'e2, celui qui
  // montre une vraie question et le prix, ne partait qu'en campagne (1,4 %
  // d'ouvertures). Les e1 du soir (adresses que l'envoi immédiat n'a pas
  // prises) restent en campagne pour l'instant : à la même heure et aussi
  // tard, ils disent ce que change le seul mode d'envoi. Même budget que la
  // campagne (plafond, retenue, crédits de Brevo), même fenêtre du soir.
  // Section « 3 novembre 2026 » de docs/emailing/CONCEPTION.md.
  transactionnel: ['e2'],
};
