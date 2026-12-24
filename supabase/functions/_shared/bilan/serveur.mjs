// La logique de la fonction `bilan`, sans rien de propre à Deno : le stockage,
// Stripe et l'envoi des e-mails sont passés en paramètres, ce qui permet de
// tout essayer en Node avec une base en mémoire, un faux Stripe et une fausse
// boîte aux lettres (test/serveur.test.mjs).
//
// Chaque bilan a deux clés, une par partenaire. La page les garde dans la
// partie # du lien (jamais envoyée à un serveur web) ; la base n'en garde que
// l'empreinte SHA-256. La clé d'invitation de B est remplacée dès que B
// rejoint : celui qui a envoyé le lien ne peut plus s'en servir pour lire les
// réponses de l'autre.
//
// Aucun résultat sans paiement (Thomas, 18 octobre 2026 : « Si tu veux avoir
// les résultats, tu payes. Point barre. »). Chacun peut payer dès qu'il a
// fini ses propres réponses ; le rapport s'ouvre quand les deux ont fini, et
// le PDF part par e-mail (fabrique : bilan/fabrique.mjs).
//
// Deux modes (coeur.mjs, MODES) : « duo », les deux répondent ; « solo », une
// seule personne répond pour elle et dit ce que l'autre répondrait d'après
// elle (a_percu). En solo il n'y a pas d'invitation : la clé de B est tirée
// au hasard et jamais rendue, le bilan est figé dès que A a fini, et le
// rapport ne part qu'à A.
//
// Depuis le 4 novembre 2026, le seul(e) est « Le point sur ma relation »
// (formule 'point', coeur.mjs) : 50 questions sur ce que la personne vit,
// sans situation ni perception, un rapport à elle, 4,90 € sans réduction.
// Un seul(e) commencé avant (sans formule) se finit et se paie comme avant.

import * as C from './coeur.mjs';
import { emailPropre, masquerEmail, messageRapport, messageLien, messagePret, messageRelance, messageReprise, messageOffre, messageCelibSortie, nomFichier } from './courriel.mjs';

export const LANGUES = ['fr', 'en', 'es', 'de', 'it', 'nl', 'ja'];
export const SITE = 'https://quiz-couple.com';
// Les adresses de la page, les mêmes que ROUTES.bilanCouple dans
// static-site/build/config.js (test/serveur.test.mjs le vérifie).
export const CHEMINS = {
  fr: '/evaluation-de-couple/',
  en: '/en/relationship-assessment/',
  es: '/es/evaluacion-de-pareja/',
  de: '/de/beziehungsanalyse/',
  it: '/it/valutazione-di-coppia/',
  nl: '/nl/relatiecheck/',
  ja: '/ja/kankei-shindan/',
};
// Le bilan célibataire a sa propre page (24 décembre 2026, ROUTES.bilanCelib).
export const CHEMINS_CELIB = {
  fr: '/bilan-celibataire/',
  en: '/en/singles-check-up/',
  es: '/es/evaluacion-para-solteros/',
  de: '/de/single-analyse/',
  it: '/it/valutazione-per-single/',
  nl: '/nl/singlecheck/',
  ja: '/ja/single-renai-shindan/',
};
// Son nom et sa description sur la page de paiement de Stripe.
const PRODUIT_CELIB = {
  fr: { nom: 'Le bilan célibataire : le rapport', description: "Votre rapport personnel, en PDF par e-mail et en ligne : votre profil, la personne qui vous correspond, ce qui vous freine et ce qui aide, des messages prêts à envoyer et un plan sur 30 jours." },
  en: { nom: 'The Singles Check-Up: the report', description: 'Your personal report, as a PDF by email and online: your profile, the person who suits you, what holds you back and what helps, messages ready to send and a 30-day plan.' },
  es: { nom: 'La evaluación para solteros: el informe', description: 'Tu informe personal, en PDF por correo y en línea: tu perfil, la persona que va contigo, lo que te frena y lo que ayuda, mensajes listos para enviar y un plan de 30 días.' },
  de: { nom: 'Die Single-Analyse: der Bericht', description: 'Dein persönlicher Bericht, als PDF per E-Mail und online: dein Profil, der Mensch, der zu dir passt, was dich bremst und was hilft, fertige Nachrichten und ein Plan für 30 Tage.' },
  it: { nom: 'La valutazione per single: il report', description: 'Il tuo report personale, in PDF via e-mail e online: il tuo profilo, la persona adatta a te, cosa ti frena e cosa aiuta, messaggi pronti da inviare e un piano di 30 giorni.' },
  nl: { nom: 'De singlecheck: het rapport', description: 'Je persoonlijke rapport, als pdf per e-mail en online: je profiel, de persoon die bij je past, wat je tegenhoudt en wat helpt, berichten die je zo kunt sturen en een plan van 30 dagen.' },
  ja: { nom: 'シングル恋愛診断：レポート', description: 'あなただけのレポートです。PDFをメールでお届けし、オンラインでも見られます。あなたのタイプ、合う相手、恋を止めているものとその対策、そのまま送れるメッセージ、30日間のプラン。' },
};

// Ce que Stripe affiche sur sa page de paiement, dans la langue de la page.
// `description` pour une évaluation à deux, `descriptionSolo` pour une
// évaluation faite seul(e) ; `mention` et `mentionSolo` de même ; `nomPoint`
// et `descriptionPoint` pour le point sur ma relation (seul(e) depuis le
// 4 novembre 2026, avec `mentionSolo`).
const PRODUIT = {
  fr: {
    nom: 'Évaluation de couple : le rapport complet',
    description: 'Pour vous deux : le rapport complet de votre évaluation de couple, en PDF par e-mail et en ligne. Vos accords, vos écarts avec les deux réponses, les signaux de vigilance, le climat de votre couple et vos quatre prochaines conversations.',
    descriptionSolo: 'Le rapport complet de votre évaluation de couple, faite seul(e), en PDF par e-mail et en ligne : votre regard sur votre relation, sujet par sujet, les écarts que vous percevez, vos zones d\'ombre, les signaux de vigilance et par où commencer.',
    mention: 'TVA non applicable, art. 293 B du CGI. Le rapport est fourni dès le paiement confirmé et dès que vous avez fini tous les deux : vous avez demandé l\'exécution immédiate et renoncé au droit de rétractation.',
    mentionSolo: 'TVA non applicable, art. 293 B du CGI. Le rapport est fourni dès le paiement confirmé : vous avez demandé l\'exécution immédiate et renoncé au droit de rétractation.',
    nomPoint: 'Le point sur ma relation : le rapport',
    descriptionPoint: "Votre rapport personnel, en PDF par e-mail et en ligne : l'état de votre relation, vos besoins, les signaux à regarder, votre façon d'aimer, ce qui vous retient et trois conversations pour avancer.",
  },
  en: {
    nom: 'Relationship assessment: the full report',
    description: 'For both of you: the full report of your relationship assessment, as a PDF by email and online. Where you agree, every difference with both answers, the warning signs, the climate of your relationship and your next four conversations.',
    descriptionSolo: 'The full report of your relationship assessment, done on your own, as a PDF by email and online: your view of your relationship topic by topic, the gaps you perceive, your blind spots, the warning signs and where to start.',
    mention: 'VAT not applicable, art. 293 B of the French tax code. The report is provided as soon as payment is confirmed and you have both finished: you asked for immediate performance and waived your right of withdrawal.',
    mentionSolo: 'VAT not applicable, art. 293 B of the French tax code. The report is provided as soon as payment is confirmed: you asked for immediate performance and waived your right of withdrawal.',
    nomPoint: 'My Relationship Check-Up: the report',
    descriptionPoint: "Your personal report, as a PDF by email and online: where your relationship stands, your needs, the signs to watch, the way you love, what keeps you there and three conversations to move forward.",
  },
  es: {
    nom: 'Evaluación de pareja: el informe completo',
    description: 'Para los dos: el informe completo de vuestra evaluación de pareja, en PDF por correo y en línea. En qué estáis de acuerdo, todas las diferencias con las dos respuestas, las señales de alerta, el clima de vuestra pareja y vuestras cuatro próximas conversaciones.',
    descriptionSolo: 'El informe completo de tu evaluación de pareja, hecha a solas, en PDF por correo y en línea: tu mirada sobre tu relación tema por tema, las diferencias que percibes, tus zonas de sombra, las señales de alerta y por dónde empezar.',
    mention: 'IVA no aplicable, art. 293 B del CGI francés. El informe se entrega en cuanto se confirma el pago y habéis terminado los dos: habéis pedido la ejecución inmediata y renunciado al derecho de desistimiento.',
    mentionSolo: 'IVA no aplicable, art. 293 B del CGI francés. El informe se entrega en cuanto se confirma el pago: has pedido la ejecución inmediata y renunciado al derecho de desistimiento.',
    nomPoint: 'Mi relación, en claro: el informe',
    descriptionPoint: "Tu informe personal, en PDF por correo y en línea: el estado de tu relación, tus necesidades, las señales a vigilar, tu forma de amar, lo que te retiene y tres conversaciones para avanzar.",
  },
  de: {
    nom: 'Beziehungsanalyse: der vollständige Bericht',
    description: 'Für euch beide: der vollständige Bericht eurer Beziehungsanalyse, als PDF per E-Mail und online. Wo ihr euch einig seid, alle Unterschiede mit beiden Antworten, die Warnsignale, das Klima eurer Beziehung und eure nächsten vier Gespräche.',
    descriptionSolo: 'Der vollständige Bericht deiner allein gemachten Beziehungsanalyse, als PDF per E-Mail und online: dein Blick auf deine Beziehung Thema für Thema, die Unterschiede, die du wahrnimmst, deine blinden Flecken, die Warnsignale und womit du anfangen kannst.',
    mention: 'Keine Umsatzsteuer gemäß Art. 293 B des französischen Steuergesetzbuchs. Der Bericht wird geliefert, sobald die Zahlung bestätigt ist und ihr beide fertig seid: Ihr habt die sofortige Ausführung verlangt und auf das Widerrufsrecht verzichtet.',
    mentionSolo: 'Keine Umsatzsteuer gemäß Art. 293 B des französischen Steuergesetzbuchs. Der Bericht wird geliefert, sobald die Zahlung bestätigt ist: Du hast die sofortige Ausführung verlangt und auf das Widerrufsrecht verzichtet.',
    nomPoint: 'Wo steht meine Beziehung? Der Bericht',
    descriptionPoint: "Dein persönlicher Bericht, als PDF per E-Mail und online: wo deine Beziehung steht, deine Bedürfnisse, die Warnsignale, wie du liebst, was dich hält, und drei Gespräche, um weiterzukommen.",
  },
  it: {
    nom: 'Valutazione di coppia: il report completo',
    description: 'Per tutti e due: il report completo della vostra valutazione di coppia, in PDF via e-mail e online. Su cosa siete d\'accordo, tutte le differenze con le due risposte, i segnali d\'allarme, il clima della vostra coppia e le vostre prossime quattro conversazioni.',
    descriptionSolo: 'Il report completo della tua valutazione di coppia, fatta da solo o da sola, in PDF via e-mail e online: il tuo sguardo sulla relazione tema per tema, le differenze che percepisci, le tue zone d\'ombra, i segnali d\'allarme e da dove cominciare.',
    mention: 'IVA non applicabile, art. 293 B del CGI francese. Il report viene fornito appena il pagamento è confermato e avete finito tutti e due: avete chiesto l\'esecuzione immediata e rinunciato al diritto di recesso.',
    mentionSolo: 'IVA non applicabile, art. 293 B del CGI francese. Il report viene fornito appena il pagamento è confermato: hai chiesto l\'esecuzione immediata e rinunciato al diritto di recesso.',
    nomPoint: 'Il punto sulla mia relazione: il report',
    descriptionPoint: "Il tuo report personale, in PDF via e-mail e online: lo stato della tua relazione, i tuoi bisogni, i segnali da guardare, il tuo modo di amare, cosa ti trattiene e tre conversazioni per andare avanti.",
  },
  nl: {
    nom: 'Relatiecheck: het volledige rapport',
    description: 'Voor jullie allebei: het volledige rapport van jullie relatiecheck, als pdf per e-mail en online. Waar jullie het eens zijn, alle verschillen met beide antwoorden, de signalen om op te letten, de sfeer in jullie relatie en jullie volgende vier gesprekken.',
    descriptionSolo: 'Het volledige rapport van je relatiecheck, alleen ingevuld, als pdf per e-mail en online: jouw kijk op je relatie per onderwerp, de verschillen die je ziet, je blinde vlekken, de signalen om op te letten en waar je kunt beginnen.',
    mention: 'Geen btw van toepassing, art. 293 B van de Franse Code général des impôts. Het rapport wordt geleverd zodra de betaling bevestigd is en jullie allebei klaar zijn: jullie hebben om directe levering gevraagd en afgezien van het herroepingsrecht.',
    mentionSolo: 'Geen btw van toepassing, art. 293 B van de Franse Code général des impôts. Het rapport wordt geleverd zodra de betaling bevestigd is: je hebt om directe levering gevraagd en afgezien van het herroepingsrecht.',
    nomPoint: 'Waar staat mijn relatie? Het rapport',
    descriptionPoint: "Je persoonlijke rapport, als pdf per e-mail en online: hoe je relatie ervoor staat, je behoeften, de signalen om op te letten, hoe je liefhebt, wat je vasthoudt en drie gesprekken om verder te komen.",
  },
  // Le japonais (9 décembre 2026) : les noms de ja/bilan.json (「ふたりの関係診断」,
  // 「ひとりで受ける関係診断」) ; la mention dit ce que la case cochée avant de
  // payer dit (fourniture immédiate, plus d'annulation une fois fourni).
  ja: {
    nom: 'ふたりの関係診断：レポート全文',
    description: 'ふたり分の関係診断のレポート全文です。PDFをメールでお届けし、オンラインでも見られます。考えが一致しているところ、ふたりの回答を並べたすべてのすれ違い、注意したいサイン、関係の雰囲気、次に話したい4つのテーマ。',
    descriptionSolo: 'ひとりで受けた関係診断のレポート全文です。PDFをメールでお届けし、オンラインでも見られます。テーマごとのあなたの見方、あなたが感じているすれ違い、見えていないところ、注意したいサイン、何からはじめるか。',
    mention: 'お支払いの確認後、ふたりの回答がそろった時点で、ただちにレポートを提供します。提供された時点で撤回できなくなることを了承いただいています。フランスの付加価値税はかかりません（CGI第293条B）。',
    mentionSolo: 'お支払いの確認後、ただちにレポートを提供します。提供された時点で撤回できなくなることを了承いただいています。フランスの付加価値税はかかりません（CGI第293条B）。',
    nomPoint: 'ひとりで受ける関係診断：レポート',
    descriptionPoint: 'あなただけのレポートです。PDFをメールでお届けし、オンラインでも見られます。いまの関係、あなたが必要としていること、注意したいサイン、あなたの愛し方、関係にとどまっている理由、前に進むための3つの話し合い。',
  },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const JETON = /^[A-Za-z0-9_-]{20,64}$/;
const SESSION = /^cs_[A-Za-z0-9_]{10,200}$/;
const SOURCE = /^[a-z0-9-]{1,40}$/;
// Créations de bilans par adresse IP et par heure.
export const CREATIONS_PAR_HEURE = 10;
// Envois du rapport par e-mail, au plus, pour un bilan : chacun peut changer
// son adresse, mais la fonction ne doit pas devenir un relais d'envoi.
export const ENVOIS_MAX = 8;
// Durée de l'adresse de téléchargement du PDF, en secondes.
export const DUREE_LIEN_PDF = 600;
// Les liens perdus (19 octobre 2026) : « Recevoir mon lien par e-mail » depuis
// l'évaluation ouverte, et « Retrouver mon évaluation » par l'adresse seule.
// Les limites vivent en mémoire de l'instance, comme dans lead-capture.
export const LIENS_PAR_HEURE = 5;          // envois de son lien, par évaluation et par rôle
export const RETROUVER_PAR_HEURE = 5;      // demandes « retrouver », par adresse IP
export const RETROUVER_DELAI_MS = 10 * 60e3; // une même adresse : un envoi par dix minutes
// Et un plafond global par jour, compté en base (bilan_compteurs : lien_envoye,
// retrouver_envoye, retrouver_aucun) : le plan Resend fait cent envois par
// jour, et le rapport payé passe avant tout. Les limites par IP vivent en
// mémoire d'une instance, qu'il suffit de contourner avec plusieurs adresses
// (audit du 20 octobre 2026). Au-delà, « trop » comme pour la limite horaire.
export const LIENS_PAR_JOUR = 40;
// Nouveaux liens d'invitation (action `inviter`), par évaluation et par heure.
export const INVITATIONS_PAR_HEURE = 5;
// Les e-mails « votre rapport est prêt » et le rappel (21 octobre 2026,
// Thomas devant l'entonnoir : 24 personnes au bout des cent questions, une
// seule a ouvert la page de paiement, et personne n'était prévenu quand le
// partenaire avait fini). Les deux ne partent qu'à une adresse donnée sous la
// phrase qui les annonce (`rappel` envoyé par la page à la création et à
// l'acceptation de l'invitation : a_rappel, b_rappel), jamais après un
// paiement ni après « ne plus recevoir » (rappels_off). Le rappel part une
// seule fois, RELANCE_APRES_H heures après que le rapport est prêt, par
// l'action interne `relancer` (bilan/relance.mjs, workflow bilan-relance.yml,
// lancé par la base). Plafond quotidien commun aux deux, compté en base
// (pret_envoye, relance_envoye) : le plan Resend fait cent envois par jour,
// rapport payé compris.
export const RAPPELS_PAR_JOUR = 40;
export const RELANCE_APRES_H = 24;
// La reprise (24 octobre 2026, Thomas : « si la personne a commencé
// l'évaluation mais ne l'a pas finie, un autre mail ») : une seule fois par
// personne, quand rien n'a bougé sur l'évaluation depuis REPRISE_APRES_H
// heures, dans les REPRISE_JOURS jours qui suivent sa création. À qui n'a
// pas fini ses réponses (variante « moi »), ou, à deux, à qui a fini quand
// l'autre n'a pas fini (« autre »). Seulement à une adresse donnée sous une
// phrase qui l'annonce (a_reprise, b_reprise : l'adresse du départ depuis le
// 25 octobre 2026, celle de la fin des questions avant, ou celle de
// « Recevoir mon lien par e-mail »), dans le même plafond quotidien que le
// « prêt » et le rappel jusqu'au 25 octobre 2026.
export const REPRISE_APRES_H = 48;
export const REPRISE_JOURS = 30;
// Depuis le 25 octobre 2026, l'adresse se donne au départ (Thomas : « il
// faudrait que les gens qui commencent le bilan doivent rentrer leur mail,
// comme ça s'ils ne finissent pas on peut les retarget ») : la reprise peut
// partir à tous ceux qui s'arrêtent en route, une quarantaine par jour. Elle a
// donc son propre plafond, hors de celui du « prêt » et du rappel, qu'elle
// vidait sinon dès le matin, et elle passe après tout le reste : plus aucune
// reprise dès que l'évaluation a envoyé ENVOIS_AVANT_RESERVE e-mails dans la
// journée, tous genres confondus, pour qu'il reste toujours de la place pour
// le lien d'un rapport payé.
export const REPRISES_PAR_JOUR = 40;
export const ENVOIS_AVANT_RESERVE = 60;
// Le rappel du lendemain et la reprise sont arrêtés depuis le 22 novembre
// 2026 (Thomas : « Oui vas-y ») : sur les évaluations créées en trente
// jours, 174 rappels n'avaient été suivis d'aucun paiement, et 181 reprises
// d'aucun paiement et d'un seul partenaire revenu finir. Le « prêt », le lien
// du rapport et les liens qu'on demande partent toujours. `relancer` ne
// fait plus rien tant que ces deux valeurs sont fausses, et
// bilan_relances_dues() ne compte plus rien
// (20261122130000_bilan_sans_rappel.sql). Les remettre : les deux valeurs
// ici, et le corps de bilan_relances_dues() de 20261024140000_bilan_reprise.sql
// dans une nouvelle migration. creerServeur les prend aussi en options, pour
// les tests de la mécanique.
export const RELANCES_ACTIVES = false;
export const REPRISES_ACTIVES = false;
// L'offre personnelle (30 novembre 2026, coeur.mjs : OFFRE_POURCENT,
// OFFRE_HEURES, OFFRE_APRES_H), une seule par évaluation. Depuis le
// 4 décembre 2026, elle s'ouvre sur la page (OFFRE_AU_RETOUR, ouvrirOffre) :
// au premier retour sur l'écran du rapport à partir de OFFRE_APRES_H heures
// après le rapport prêt, s'il n'est pas payé, sauf pour un point dont les
// réponses parlent de peur ou de violence, ou que la personne a préféré
// taire, et jamais pendant une réduction pour tous ni les trente jours qui
// suivent (coeur.mjs, offresEnPause). Aucun e-mail ne l'annonce : la case
// qui l'acceptait par e-mail n'est plus proposée. Les accords déjà donnés
// par cette case (a_offres, b_offres, du 30 novembre au 4 décembre 2026)
// reçoivent encore l'e-mail (OFFRES_ACTIVES), envoyé par l'action interne
// `relancer` (bilan/relance.mjs, workflow bilan-relance.yml, lancé par la base
// quand une offre est due : bilan_relances_dues() de
// 20261130120000_bilan_offre.sql), jamais après un paiement ni après « ne
// plus recevoir » (rappels_off, posé aussi pour le point quand les réponses
// parlent de peur ou de violence) ; son plafond quotidien à elle, et la
// réserve du jour comme la reprise : le lien d'un rapport payé passe
// d'abord. creerServeur prend les deux en option (`offres`, `retour`), pour
// les tests.
// Arrêtée le 21 décembre 2026 (Thomas : « Arrêter l'offre ») : 15 offres
// ouvertes du 7 au 20 décembre, aucune payée (docs/bilan/CONCEPTION.md,
// « Le bilan du 21 décembre »). Plus aucune offre ne s'ouvre ni ne part par
// e-mail ; une offre déjà ouverte (offre_le, offre_fin) garde son prix
// jusqu'à sa fin. bilan_relances_dues() rend 0 depuis
// 20261221100000_bilan_sans_offre.sql. Pour la remettre : les deux valeurs,
// le corps de bilan_relances_dues() dans une nouvelle migration, les CGV
// (section 2) et privacy.bilanItems.
export const OFFRES_ACTIVES = false;
export const OFFRE_AU_RETOUR = false;
export const OFFRES_PAR_JOUR = 30;
// Ce que l'évaluation envoie par Resend, compté jour par jour dans
// bilan_compteurs.
const ENVOIS_DU_JOUR = ['pret_envoye', 'relance_envoye', 'reprise_envoye', 'offre_mail', 'lien_envoye', 'retrouver_envoye', 'retrouver_aucun', 'envoi_ok', 'envoi_echec'];
// Les liens personnels écrits dans ces e-mails ont leur propre jeton
// (jetons_mail : rôle et empreinte), pour ne pas toucher au lien gardé sur le
// téléphone. Au plus quatre par évaluation, les plus anciens tombent.
// Depuis le 22 octobre 2026, l'e-mail du rapport porte lui aussi un lien
// personnel par adresse, valable six mois : la place pour tous les envois du
// rapport (ENVOIS_MAX) plus le « prêt » (un), le rappel (deux, un par
// personne), la reprise (deux) et, depuis le 30 novembre 2026, l'offre
// (deux), pour qu'aucun lien ne tombe.
export const JETONS_MAIL_MAX = ENVOIS_MAX + 7;
// Ce que la page compte elle-même, en plus de la visite et du clic sur
// « Commencer » (21 octobre 2026, Thomas devant l'entonnoir : « comment cette
// stat prend en compte les gens qui répondent seul ? »). Chaque écran du
// parcours est compté une fois par visite, avec `_solo` en plus pour une
// évaluation seul(e) ; la clé est la source pour la page et le bouton, la
// cause pour une erreur du départ, le rôle (a, b) pour l'écran de l'adresse,
// rien sinon.
// `statut_solo` (25 octobre 2026) : la réponse à « Où en êtes-vous ? » au
// départ seul(e), la clé dans C.STATUTS_SOLO.
// `celib_carte_vue` et `celib_carte_clic` (4 novembre 2026) : la carte « le
// bilan célibataire arrive » à la fin des tests célibataires
// (js/celib-bientot.js), la clé est l'identifiant de la page.
// `un_telephone` (10 novembre 2026) : à deux, le choix « chacun son tour sur
// ce téléphone » de l'écran d'invitation. Depuis le 19 novembre 2026, la
// façon de se passer le téléphone en clé : `question` (la même question,
// chacun son tour) ou `suite` (chacun ses cent questions, l'un après
// l'autre).
// `achat_vu`, `colle_clic` et `case_cochee` (13 novembre 2026) : ce que font
// les gens sur l'offre, sans rien changer à l'écran. Le bouton de paiement
// arrivé à l'écran, l'appui sur la barre collée qui y descend, la case de la
// renonciation cochée. La clé `attente` : l'offre repliée de l'écran
// d'attente, quand l'autre n'a pas fini ; sans clé, l'écran « rapport prêt ».
// `offre_perso_vue` (30 novembre 2026) : l'écran « rapport prêt » vu pendant
// l'offre personnelle (coeur.mjs, OFFRE_POURCENT), une fois par visite.
export const ETAPES_PAGE = ['depart', 'depart_erreur', 'invitation_vue', 'situation_vue', 'email_vue', 'offre_vue', 'attente_vue', 'case_manquante', 'statut_solo', 'celib_carte_vue', 'celib_carte_clic', 'un_telephone', 'achat_vu', 'colle_clic', 'case_cochee', 'offre_perso_vue', 'doublon'];
// Les écrans comptés une seconde fois avec `_point` pour le point sur ma
// relation (la page envoie `formule: 'point'`).
const ETAPES_POINT = ['depart', 'depart_erreur', 'email_vue', 'offre_vue', 'case_manquante', 'achat_vu', 'colle_clic', 'case_cochee', 'offre_perso_vue'];
// Le bilan célibataire (24 décembre 2026) est un autre produit : la page
// envoie `formule: 'celib'`, et chacun de ses écrans ne compte que sous son
// nom suivi de `_celib`, jamais avec ceux de l'évaluation de couple.
const ETAPES_CELIB = ['vue', 'cta', 'depart', 'depart_erreur', 'email_vue', 'offre_vue', 'case_manquante', 'achat_vu', 'colle_clic', 'case_cochee'];
// L'identifiant d'une page du site (routeKey), pour la carte des célibataires.
const PAGE_SITE = /^[A-Za-z0-9-]{1,40}$/;
// Les réponses des célibataires (action `celib`) : par adresse IP et par
// heure, en mémoire de l'instance, et un plafond global par jour, compté en
// base (`celib`), pour qu'une boucle ne remplisse pas la table.
export const CELIB_PAR_HEURE = 10;
export const CELIB_PAR_JOUR = 400;
// L'annonce de la sortie du bilan célibataire (prevenirCelib).
export const CELIB_ANNONCES_PAR_JOUR = 50;
export const CELIB_ANNONCES_RESERVE = 70;
// `accord` : la case de l'accord, jusqu'au 22 octobre 2026 (deux cases
// comptées ensemble) et depuis le 25 octobre 2026 (une seule case, « 18 ans
// ou plus » et le consentement) ; entre les deux, la case des 18 ans
// (`majeur`) et celle du consentement étaient comptées à part.
// `tel` (19 novembre 2026) : à deux, « Comment allez-vous répondre ? »
// (chacun sur son téléphone, ou ensemble sur un seul) laissé sans réponse.
const CAUSES_DEPART = ['prenoms', 'majeur', 'consentement', 'accord', 'email', 'email_faux', 'tel'];

// ── Petits outils ───────────────────────────────────────────────────────

export async function empreinte(texte) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function nouveauJeton() {
  const octets = new Uint8Array(24);
  crypto.getRandomValues(octets);
  let s = '';
  for (const o of octets) s += String.fromCharCode(o);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Un prénom : espaces resserrés, sans caractère de contrôle, 1 à 30 signes.
export function prenomPropre(p) {
  if (typeof p !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const s = p.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim();
  if (s.length < 1 || s.length > 30) return null;
  return s;
}

// La page qui a mené au bilan (?src=), « direct » sinon.
export function sourcePropre(s) {
  return typeof s === 'string' && SOURCE.test(s) ? s : 'direct';
}

function genrePropre(g) {
  return g === 'f' || g === 'h' ? g : null;
}

// Le prix d'une formule, dans une région (coeur.mjs) ou partout ailleurs.
function prixFormule(formule, region) {
  if (formule === 'celib') return C.prixCelib(region);
  if (formule === 'point') return C.prixPoint(region);
  return region ? C.PRIX_REGIONS[region] : C.PRIX_CENTIMES;
}

const ok = (json) => ({ statut: 200, json });
const estSolo = (ligne) => ligne.mode === 'solo';
// « Le point sur ma relation » : le seul(e) depuis le 4 novembre 2026.
const estPoint = (ligne) => ligne.formule === 'point';
// « Le bilan célibataire » (24 décembre 2026) : une personne, sans partenaire.
const estCelib = (ligne) => ligne.formule === 'celib';
// Les deux formules à questions en parties (C.SERIES), sans perception.
const estSerie = (ligne) => estPoint(ligne) || estCelib(ligne);
// La clé des compteurs de l'offre : la formule de l'évaluation.
const formuleCle = (ligne) => (estSerie(ligne) ? ligne.formule : estSolo(ligne) ? 'solo' : 'duo');
// Le bilan est figé : les deux ont fini, ou la personne seule a fini.
const estVerrouille = (ligne) => (estSolo(ligne) ? !!ligne.a_fini : !!(ligne.a_fini && ligne.b_fini));
// La date où tout a été répondu.
const finiLe = (ligne) => (estSolo(ligne) ? ligne.a_fini : (ligne.a_fini > ligne.b_fini ? ligne.a_fini : ligne.b_fini));
const non = (statut, erreur, plus) => ({ statut, json: { erreur, ...(plus || {}) } });

// L'étape d'une personne : le premier domaine qu'elle n'a pas fini, dans
// l'ordre de passage (C.ORDRE), ou « fini ». Une clé de situation pas encore
// donnée prend sa valeur par défaut : la clé est demandée à l'entrée du
// domaine, qui reste l'étape tant qu'il n'est pas fini.
function etapeDe(situation, reponses) {
  const sit = C.avecDefauts(situation);
  const e = C.etapes(situation, reponses);
  for (const id of C.ORDRE) {
    const d = C.DOMAINES.find((x) => x.id === id);
    const qs = d.questions.filter((q) => C.applicable(q, sit, reponses));
    if (qs.length && !e.finis.includes(id)) return id;
  }
  return C.situationValide(situation) ? 'fini' : 'situation';
}

// L'étape d'un point sur ma relation ou d'un bilan célibataire : la première
// partie pas finie, ou « fini » (a_etape, 20 signes au plus).
function etapeSerie(formule, reponses) {
  const serie = C.SERIES[formule];
  const { finies } = serie.partiesDe(reponses);
  const p = serie.parties.find((x) => !finies.includes(x.id));
  return p ? p.id : 'fini';
}

// Les adresses où envoyer le rapport, sans doublon, chacune avec le rôle dont
// elle ouvre l'évaluation : l'adresse du reçu Stripe prend celui du payeur.
function destinatairesRoles(ligne) {
  const vues = new Set();
  const liste = [];
  const solo = ligne.mode === 'solo';
  // Les adresses des deux d'abord : si le reçu Stripe est parti à l'adresse
  // de l'autre, celle-ci reçoit son propre lien, pas celui du payeur.
  for (const [e, r] of [[ligne.a_email, 'a'], [ligne.b_email, 'b'], [ligne.paiement_email, ligne.paiement_role || 'a']]) {
    if (!e) continue;
    const cle = e.toLowerCase();
    if (vues.has(cle)) continue;
    vues.add(cle);
    liste.push({ email: e, role: solo ? 'a' : (r === 'b' ? 'b' : 'a') });
  }
  return liste;
}

// Les adresses où envoyer le rapport, sans doublon.
function destinataires(ligne) {
  const vues = new Set();
  const liste = [];
  for (const e of [ligne.paiement_email, ligne.a_email, ligne.b_email]) {
    if (!e) continue;
    const cle = e.toLowerCase();
    if (vues.has(cle)) continue;
    vues.add(cle);
    liste.push(e);
  }
  return liste;
}

// ── Le serveur ──────────────────────────────────────────────────────────

// stockage : { inserer(ligne), lire(id), maj(id, champs), supprimer(id),
//              compterRecents(ipHash, depuisIso), compter(evenement, cle, montant),
//              trouverParIntent(intent), lireFichier(chemin),
//              supprimerFichier(chemin), urlSignee(chemin, secondes, nom) }
// stripe   : { creerSession(params), lireSession(id) } ou null (paiement fermé)
// stripeTest : clé de test (sk_test_...) ; la page ouvre alors le paiement
//              même tant que le bilan n'est pas ouvert, pour l'essayer.
// courriel : { envoyer({ a, sujet, html, texte, pieces, lang }) } ou null
/** @param {{ stockage: any, stripe?: any, stripeTest?: boolean, courriel?: any, sel?: string, maintenant?: () => Date }} options */
// Les domaines d'où peut venir la question offerte sur l'écran « rapport
// prêt » (apercuDe) : la vie de tous les jours et les projets, jamais la
// confiance, l'intimité, les disputes ni le climat.
const EXTRAIT_DOMAINES = new Set(['temps', 'quotidien', 'entourage', 'travail', 'argent', 'logement', 'enfants', 'valeurs']);

// `promo` : la réduction de coeur.mjs (PROMO_*), ou celle qu'un essai donne
// pour vérifier la page de paiement avec une réduction quand il n'y en a pas.
// L'identifiant d'un code de promotion chez Stripe (action `code_promo`).
const CODE_PROMO = /^promo_[A-Za-z0-9]{6,64}$/;
// Ce qu'on dit d'un code de promotion : son nom, s'il est actif, sa date de
// fin et son coupon. Selon la version de l'API du compte, le coupon est dans
// `coupon` (un objet) ou dans `promotion.coupon` (un objet ou son identifiant).
// Jamais le nombre d'utilisations : le dépôt est public, et le journal du
// workflow qui appelle cette action aussi.
function etatCodePromo(c) {
  const coupon = (c && (c.coupon || (c.promotion && c.promotion.coupon))) || null;
  const o = coupon && typeof coupon === 'object' ? coupon : null;
  return {
    id: c && typeof c.id === 'string' ? c.id : null,
    code: c && typeof c.code === 'string' ? c.code : null,
    actif: !!c && c.active === true,
    expire: c && Number.isInteger(c.expires_at) ? new Date(c.expires_at * 1000).toISOString() : null,
    coupon: o ? { id: typeof o.id === 'string' ? o.id : null, pourcent: typeof o.percent_off === 'number' ? o.percent_off : null, valide: o.valid === true }
      : (typeof coupon === 'string' ? { id: coupon, pourcent: null, valide: null } : null),
  };
}
// Un message d'erreur de Stripe peut citer la clé (masquée, avec ses derniers
// signes) et le compte : on ne les recopie pas dans une réponse.
function sansCle(message) {
  return String(message).replace(/\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9*]+/g, '(clé)').replace(/\bacct_[A-Za-z0-9]+/g, '(compte)').slice(0, 200);
}
const PROMO_COEUR = { code: C.PROMO_CODE, stripe: C.PROMO_STRIPE, pourcent: C.PROMO_POURCENT, fin: C.PROMO_FIN };

export function creerServeur({ stockage, stripe = null, stripeTest = false, courriel = null, sel = '', maintenant = () => new Date(), promo: P = PROMO_COEUR, relances: RELANCES = RELANCES_ACTIVES, reprises: REPRISES = REPRISES_ACTIVES, offres: OFFRES = OFFRES_ACTIVES, retour: RETOUR = OFFRE_AU_RETOUR }) {

  // Un compteur qui rate ne doit jamais faire échouer une réponse.
  async function compter(evenement, cle, montant) {
    try {
      if (stockage.compter) await stockage.compter(evenement, cle || '', montant || 0);
    } catch (e) {
      console.error('[bilan] compteur', evenement, String(e && e.message || e).slice(0, 200));
    }
  }

  async function charger(corps) {
    const id = corps?.id;
    const jeton = corps?.jeton;
    if (typeof id !== 'string' || !UUID.test(id) || typeof jeton !== 'string' || !JETON.test(jeton)) {
      return { erreur: non(400, 'lien') };
    }
    const ligne = await stockage.lire(id);
    if (!ligne) return { erreur: non(404, 'introuvable') };
    const h = await empreinte(jeton);
    let role = h === ligne.a_jeton ? 'a' : h === ligne.b_jeton ? 'b' : null;
    // Le lien d'un e-mail « rapport prêt » ou du rappel (jetons_mail).
    if (!role && Array.isArray(ligne.jetons_mail)) {
      const m = ligne.jetons_mail.find((x) => x && x.h === h && (x.r === 'a' || x.r === 'b'));
      if (m && (m.r === 'a' || !estSolo(ligne))) role = m.r;
    }
    if (!role) return { erreur: non(404, 'introuvable') };
    return { ligne, role };
  }

  function personne(ligne, r) {
    return { prenom: ligne[r + '_prenom'], genre: ligne[r + '_genre'] || null };
  }

  // La réduction appliquée à la page de paiement : douze heures de plus que
  // la fin affichée (coeur.mjs, PROMO_FIN), le temps que le site soit
  // reconstruit sans elle.
  const promoActive = () => C.promoEnCours(maintenant(), 12, P.fin, P.pourcent, P.stripe);
  // L'offre personnelle attend pendant une réduction pour tous et les trente
  // jours qui suivent (coeur.mjs, offresEnPause : le prix barré de l'offre
  // doit être le plus bas des trente jours d'avant).
  const offresEnPause = () => C.offresEnPause(maintenant(), 12, P.fin, P.pourcent, P.stripe);

  // L'offre personnelle de cette évaluation, en cours à cet instant : sa fin
  // et les secondes qui restent (la page en tire son compte à rebours, sans
  // dépendre de l'heure du téléphone). Rien une fois payé. Une offre partie
  // reste valable jusqu'à sa fin, même si une réduction pour tous commence
  // entre-temps (paiementPour prend alors la moins chère des deux) : aucune
  // ne part pendant la pause (offrir), une offre fermée sans envoi a sa fin
  // à son début.
  function offreEnCours(ligne) {
    if (!ligne || ligne.paye_le || !ligne.offre_le || !ligne.offre_fin) return null;
    const fin = Date.parse(ligne.offre_fin);
    const t = maintenant().getTime();
    if (!Number.isFinite(fin) || !(t < fin)) return null;
    return { fin: new Date(fin).toISOString(), restant: Math.max(1, Math.floor((fin - t) / 1000)) };
  }

  // Un point dont les réponses de sécurité ne donnent aucun signal (ni peur,
  // ni contrôle, ni violence, ni refus de répondre) : la même règle que
  // repondrePoint, qui coupe alors les e-mails non demandés. Dans le doute,
  // non.
  function pointSansSignal(ligne) {
    try {
      const sec = C.analyserPoint(ligne.a_reponses || {}).securite;
      return !!sec && sec.niveau === 'aucune' && !(sec.refus > 0);
    } catch (e) {
      return false;
    }
  }

  // L'offre personnelle au retour (4 décembre 2026) : quand quelqu'un revient
  // sur l'écran du rapport (action `resultat`) au moins OFFRE_APRES_H heures
  // après que le rapport est prêt, sans qu'il soit payé ni qu'une offre ait
  // déjà été ouverte, l'offre s'ouvre pour OFFRE_HEURES heures, pour les deux.
  // Réservée en base comme l'e-mail (offre_le posé seulement s'il est vide) :
  // deux téléphones qui reviennent en même temps n'en ouvrent qu'une, et la
  // seconde lecture rend celle de l'autre. maj_le ne bouge pas. La ligne,
  // avec l'offre quand elle s'est ouverte ; une erreur ne bloque jamais
  // l'écran, qui garde alors le prix habituel.
  async function ouvrirOffre(ligne) {
    if (!RETOUR || !stockage.reserverOffre || estCelib(ligne)) return ligne;
    if (!ligne || ligne.paye_le || ligne.offre_le || !estVerrouille(ligne)) return ligne;
    const t = maintenant().getTime();
    const pret = Date.parse(finiLe(ligne));
    if (!Number.isFinite(pret) || t - pret < C.OFFRE_APRES_H * 3600e3) return ligne;
    if (offresEnPause()) return ligne;
    if (estPoint(ligne) && !pointSansSignal(ligne)) return ligne;
    try {
      const reservee = await stockage.reserverOffre(ligne.id, {
        offre_le: new Date(t).toISOString(),
        offre_fin: new Date(t + C.OFFRE_HEURES * 3600e3).toISOString(),
      });
      if (reservee) {
        await compter('offre_ouverte', formuleCle(reservee));
        return reservee;
      }
      return (await stockage.lire(ligne.id)) || ligne;
    } catch (e) {
      console.error('[bilan] offre au retour', String(e && e.message || e).slice(0, 200));
      return ligne;
    }
  }

  // Ce que la page sait du paiement et du rapport. `zone` : celle que la page
  // envoie (coeur.mjs, PRIX_REGIONS) ; tant que rien n'est payé, le prix de
  // la région remplace le prix et la réduction (`region`, la zone retenue).
  // `offre` : l'offre personnelle en cours ({ pourcent, fin, restant,
  // avant }, `avant` étant le prix sans elle, barré par la page), qui fixe
  // alors `prix`, celui que la page de paiement demandera.
  function paiementPour(ligne, role, zone) {
    const paye = !!ligne.paye_le;
    const region = paye ? '' : C.zoneValide(zone);
    // Le point se paie sans réduction (PRIX_POINT_CENTIMES), au prix de la
    // région quand il y en a une (PRIX_POINT_REGIONS).
    // Le bilan célibataire de même (PRIX_CELIB_CENTIMES, PRIX_CELIB_REGIONS).
    const point = estSerie(ligne);
    const reduction = !region && !point && promoActive();
    const base = prixFormule(ligne.formule, region);
    const o = offreEnCours(ligne);
    // Jamais l'offre et une réduction pour tous ensemble : la moins chère des
    // deux (à égalité, la réduction pour tous).
    const offre = o && !(reduction && C.prixPromo(P.pourcent) <= C.prixOffre(base))
      ? { pourcent: C.OFFRE_POURCENT, fin: o.fin, restant: o.restant, avant: base } : null;
    const promo = reduction && !offre;
    return {
      prix: offre ? C.prixOffre(base) : promo ? C.prixPromo(P.pourcent) : base,
      prixBase: prixFormule(ligne.formule, ''),
      promo: promo ? { code: P.code, pourcent: P.pourcent } : null,
      offre,
      region: region || null,
      garantie: C.GARANTIE_JOURS,
      paiementOuvert: !!stripe,
      paiementTest: !!stripe && stripeTest,
      paye,
      payeParMoi: paye && ligne.paiement_role === role,
      rapport: paye ? {
        statut: ligne.rapport_statut || null,
        pret: ligne.rapport_statut === 'pret',
        pages: ligne.rapport_pages || null,
        // Les adresses où le rapport part ou est parti, masquées.
        envoiA: destinataires(ligne).map(masquerEmail),
        envoye: (ligne.envois || []).some((e) => e.ok),
      } : null,
    };
  }

  function etatPour(ligne, role, zone) {
    const autre = role === 'a' ? 'b' : 'a';
    const solo = estSolo(ligne);
    const repAutre = ligne[autre + '_reponses'] || {};
    const prog = solo ? { repondu: 0, total: 0 } : C.progression(ligne.situation, repAutre);
    return {
      id: ligne.id,
      role,
      mode: solo ? 'solo' : 'duo',
      formule: ligne.formule || null,
      lang: ligne.lang,
      situation: ligne.situation,
      creeLe: ligne.cree_le,
      ...paiementPour(ligne, role, zone),
      verrouille: estVerrouille(ligne),
      moi: {
        ...personne(ligne, role),
        consent: !!ligne[role + '_consent'],
        reponses: ligne[role + '_reponses'] || {},
        nn: ligne[role + '_nn'] || [],
        // Dans le seul(e) d'avant seulement : ce que la personne pense que
        // l'autre répondrait.
        percu: solo && !estSerie(ligne) ? (ligne.a_percu || {}) : undefined,
        fini: !!ligne[role + '_fini'],
        email: ligne[role + '_email'] || null,
        // L'adresse a été donnée sous la phrase qui annonce le « prêt » et le
        // rappel : sinon la fin des questions la redemande (une adresse venue
        // de « Recevoir mon lien par e-mail » n'a pas cette phrase).
        rappel: !!ligne[role + '_rappel'],
        // La case de l'offre cochée avec l'adresse (30 novembre 2026) : la
        // page la montre cochée si l'écran de l'adresse revient.
        offres: !!ligne[role + '_offres'],
        // Prévenu(e) par e-mail quand le rapport est prêt (attente à deux).
        prevenu: prevenu(ligne, role),
      },
      autre: {
        ...personne(ligne, autre),
        rejoint: !!ligne[autre + '_consent'],
        fini: !!ligne[autre + '_fini'],
        repondu: prog.repondu,
        total: prog.total,
      },
    };
  }

  // La page du bilan vue, son bouton « commencer » (comptés par source) et
  // les écrans du parcours (ETAPES_PAGE). La page ne compte qu'une fois par
  // visite ; `_solo` s'ajoute pour une évaluation seul(e), le total restant
  // sur l'événement de base, comme cree et cree_solo.
  async function vue(corps) {
    const quoi = corps?.quoi === 'page' ? 'vue' : corps?.quoi === 'cta' ? 'cta'
      : ETAPES_PAGE.includes(corps?.quoi) ? corps.quoi : null;
    if (!quoi) return non(400, 'quoi');
    let cle = '';
    if (quoi === 'vue' || quoi === 'cta') cle = sourcePropre(corps.src);
    else if (quoi === 'depart_erreur') cle = CAUSES_DEPART.includes(corps.cle) ? corps.cle : 'autre';
    else if (quoi === 'statut_solo') cle = C.STATUTS_SOLO.includes(corps.cle) ? corps.cle : 'autre';
    else if (quoi === 'email_vue') cle = corps.cle === 'b' ? 'b' : 'a';
    // Depuis le 27 octobre 2026 : le partenaire arrivé par le QR code de
    // l'invitation, et l'écran « rapport prêt » vu au prix d'une région. Le
    // total de l'étape reste la somme de toutes ses clés. Depuis le
    // 10 novembre 2026, `tel` : le partenaire qui accepte sur le téléphone du
    // créateur, chacun son tour.
    else if (quoi === 'invitation_vue') cle = corps.cle === 'qr' || corps.cle === 'tel' ? corps.cle : '';
    else if (quoi === 'un_telephone') cle = corps.cle === 'question' || corps.cle === 'suite' ? corps.cle : '';
    else if (quoi === 'offre_vue') cle = C.zoneValide(corps.cle);
    else if (quoi === 'achat_vu' || quoi === 'case_cochee') cle = corps.cle === 'attente' ? 'attente' : '';
    // Le 13 décembre 2026 : une évaluation aux mêmes prénoms déjà commencée
    // sur l'appareil, proposée au départ (`vu`), reprise (`reprendre`) ou
    // laissée pour une nouvelle (`nouvelle`).
    else if (quoi === 'doublon') cle = corps.cle === 'reprendre' || corps.cle === 'nouvelle' ? corps.cle : 'vu';
    else if (quoi === 'celib_carte_vue' || quoi === 'celib_carte_clic') cle = typeof corps.cle === 'string' && PAGE_SITE.test(corps.cle) ? corps.cle : 'autre';
    // Le départ du point : la page a déjà compté le départ (et le départ
    // seul(e)) au premier écran de création ; le formulaire du point, qui
    // s'ouvre après « Où en êtes-vous ? », ne compte que depart_point.
    if (corps.formule === 'celib') {
      if (ETAPES_CELIB.includes(quoi)) await compter(quoi + '_celib', cle);
      return ok({ compte: ETAPES_CELIB.includes(quoi) });
    }
    if (corps.formule === 'point' && quoi === 'depart') {
      await compter('depart_point', cle);
      return ok({ compte: true });
    }
    await compter(quoi, cle);
    if (corps.mode === 'solo' && quoi !== 'vue' && quoi !== 'statut_solo' && !quoi.startsWith('celib_')) await compter(quoi + '_solo', cle);
    if (corps.formule === 'point' && ETAPES_POINT.includes(quoi)) await compter(quoi + '_point', cle);
    return ok({ compte: true });
  }

  async function creer(corps, ctx) {
    const lang = LANGUES.includes(corps.lang) ? corps.lang : null;
    if (!lang) return non(400, 'lang');
    const mode = corps.mode === undefined ? 'duo' : corps.mode;
    if (!C.modeValide(mode)) return non(400, 'mode');
    // « Le point sur ma relation » (4 novembre 2026) : la nouvelle formule du
    // seul(e). Une page d'avant crée encore l'ancien seul(e), sans formule.
    let formule = null;
    if (corps.formule !== undefined && corps.formule !== null) {
      formule = C.formuleValide(corps.formule);
      if (!formule || mode !== 'solo') return non(400, 'formule');
    }
    // Depuis le 21 octobre 2026, la situation est demandée après la création,
    // comme les premières questions (action `situation`) : la page de
    // départ n'a plus que les prénoms et les deux cases. Une page d'avant
    // l'envoie encore ici.
    if (corps.situation !== undefined && !formule && !C.situationValide(corps.situation)) return non(400, 'situation');
    const pa = prenomPropre(corps.moi?.prenom);
    // Un bilan célibataire n'a pas d'autre personne : sa colonne, obligatoire
    // en base, répète le prénom, et rien ne la lit.
    const pb = formule === 'celib' ? pa : prenomPropre(corps.autre?.prenom);
    if (!pa || !pb) return non(400, 'prenom');
    if (corps.consentement !== true || corps.majeur !== true) return non(400, 'consentement');
    // L'adresse e-mail reste obligatoire (le rapport y part tout seul) :
    // `repondre` ne marque pas fini sans elle. Du 21 au 25 octobre 2026, elle
    // était demandée à la fin de ses propres questions, juste avant l'offre
    // (action `email`) ; du 25 au 27 octobre, la page l'exigeait ici, au
    // départ, pour que la reprise puisse partir à qui s'arrête en route, et
    // la part des départs qui devenaient une évaluation était tombée de
    // moitié. Depuis le 27 octobre 2026, elle est facultative ici : sans
    // elle, la fin des questions la demande.
    const ea = corps.email === undefined || corps.email === null || corps.email === '' ? null : emailPropre(corps.email);
    if (corps.email && !ea) return non(400, 'email');

    const ipHash = await empreinte((ctx?.ip || 'inconnue') + '|' + sel);
    const depuis = new Date(maintenant().getTime() - 3600e3).toISOString();
    const recents = await stockage.compterRecents(ipHash, depuis);
    if (recents >= CREATIONS_PAR_HEURE) return non(429, 'trop');

    const jetonA = nouveauJeton();
    // En solo, la clé de B n'est jamais rendue à personne : aucune invitation
    // ne peut ouvrir ce bilan.
    const jetonB = nouveauJeton();
    const quand = maintenant().toISOString();
    const situation = corps.situation === undefined || formule ? {} : C.nettoieSituation(corps.situation);
    const ligne = await stockage.inserer({
      lang,
      mode,
      ...(formule ? { formule } : {}),
      situation,
      src: sourcePropre(corps.src),
      a_prenom: pa, a_genre: genrePropre(corps.moi?.genre),
      b_prenom: pb, b_genre: formule === 'celib' ? null : genrePropre(corps.autre?.genre),
      // Aucun rappel ni reprise pour un bilan célibataire : seulement le
      // rapport payé et les liens demandés.
      ...(formule === 'celib' ? { rappels_off: true } : {}),
      a_email: ea,
      // La page a montré la phrase qui annonce l'e-mail « rapport prêt » et
      // le rappel, sous le champ de l'adresse, et depuis le 25 octobre 2026
      // la reprise (un mot si l'on s'arrête en route).
      a_rappel: !!ea && corps.rappel === true,
      a_reprise: !!ea && corps.reprise === true,
      a_jeton: await empreinte(jetonA),
      b_jeton: await empreinte(jetonB),
      a_consent: quand,
      a_etape: formule ? etapeSerie(formule, {}) : etapeDe(situation, {}),
      ip_hash: ipHash,
      cree_le: quand,
      maj_le: quand,
    });
    return ok({ id: ligne.id, jeton: jetonA, invitation: mode === 'solo' ? null : jetonB, etat: etatPour(ligne, 'a', corps.zone) });
  }

  async function etat(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) {
      // B arrive par l'invitation : ni réponses ni progression, juste de quoi
      // présenter le bilan et demander son accord (et dire si A a déjà payé).
      return ok({
        id: ligne.id, role, invite: true, lang: ligne.lang, situation: ligne.situation,
        ...paiementPour(ligne, role, corps.zone), rapport: null,
        moi: personne(ligne, role), autre: personne(ligne, role === 'a' ? 'b' : 'a'),
      });
    }
    return ok(etatPour(ligne, role, corps.zone));
  }

  async function consentir(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (ligne[role + '_consent']) return non(409, 'deja');
    if (corps.consentement !== true || corps.majeur !== true) return non(400, 'consentement');
    // Même règle que pour la création : la page propose l'adresse ici, sous
    // la phrase qui annonce le « prêt », le rappel et la reprise (obligatoire
    // du 25 au 27 octobre 2026, facultative depuis) ; sans elle, la fin des
    // questions la demande.
    const eb = corps.email === undefined || corps.email === null || corps.email === '' ? null : emailPropre(corps.email);
    if (corps.email && !eb) return non(400, 'email');
    const champs = {};
    if (eb) {
      champs[role + '_email'] = eb;
      champs[role + '_rappel'] = corps.rappel === true;
      if (corps.reprise === true) champs[role + '_reprise'] = true;
    }
    if (corps.prenom !== undefined) {
      const p = prenomPropre(corps.prenom);
      if (!p) return non(400, 'prenom');
      champs[role + '_prenom'] = p;
    }
    if (corps.genre !== undefined) champs[role + '_genre'] = genrePropre(corps.genre);
    const jeton = nouveauJeton();
    champs[role + '_jeton'] = await empreinte(jeton);
    champs[role + '_consent'] = maintenant().toISOString();
    champs[role + '_etape'] = etapeDe(ligne.situation, ligne[role + '_reponses'] || {});
    champs.maj_le = champs[role + '_consent'];
    const maj = await majSure(ligne.id, champs);
    return ok({ jeton, etat: etatPour(maj, role, corps.zone) });
  }

  async function situation(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    if (estSerie(ligne)) return non(400, 'formule');
    if (ligne.a_fini || ligne.b_fini) return non(409, 'fini');
    // La page donne la situation clé par clé, juste avant le domaine qui en a
    // besoin (25 octobre 2026) ; une page d'avant la donne en entier. Les clés
    // reçues remplacent les mêmes clés, les autres restent.
    if (!C.situationPartielle(corps.situation)) return non(400, 'situation');
    const maj = await stockage.maj(ligne.id, {
      situation: { ...C.nettoieSituation(ligne.situation), ...C.nettoieSituation(corps.situation) },
      maj_le: maintenant().toISOString(),
    });
    return ok({ etat: etatPour(maj, role, corps.zone) });
  }

  async function repondre(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    if (estVerrouille(ligne)) return non(409, 'verrouille');
    if (estPoint(ligne)) return repondrePoint(corps, ligne, role);
    if (estCelib(ligne)) return repondreCelib(corps, ligne, role);
    // Les réponses arrivent avant que la situation soit complète (elle se
    // donne au fil des domaines depuis le 25 octobre 2026) : seul « fini »
    // l'attend, puisque C.complet exige une situation complète.
    const solo = estSolo(ligne);
    const v = C.valideReponses(corps.reponses, corps.nn, solo ? (corps.percu === undefined ? {} : corps.percu) : undefined);
    if (v.erreur) return non(400, v.erreur);
    const complet = C.complet(ligne.situation, v.reponses, solo ? v.percu : undefined);
    const dejaFini = !!ligne[role + '_fini'];
    // Fini veut dire : toutes les réponses, et une adresse où envoyer le
    // rapport (demandée à la fin depuis le 21 octobre 2026).
    const emailManque = !ligne[role + '_email'];
    let fini = null;
    if (complet && (corps.fini === true || dejaFini) && (dejaFini || !emailManque)) {
      fini = dejaFini ? ligne[role + '_fini'] : maintenant().toISOString();
    }
    const avant = C.etapes(ligne.situation, ligne[role + '_reponses'] || {});
    const apres = C.etapes(ligne.situation, v.reponses);
    const champs = {
      [role + '_reponses']: v.reponses,
      [role + '_nn']: v.nn,
      [role + '_fini']: fini,
      [role + '_etape']: fini ? 'fini' : complet ? 'email' : etapeDe(ligne.situation, v.reponses),
      maj_le: maintenant().toISOString(),
    };
    if (solo) champs.a_percu = v.percu;
    const maj = await stockage.maj(ligne.id, champs);
    // Où les gens entrent et sortent, domaine par domaine (onglet Bilan de
    // l'admin). Une personne qui revient sur une réponse ne compte pas deux
    // fois : seuls les domaines nouveaux comptent.
    for (const d of apres.entres) if (!avant.entres.includes(d)) await compter('domaine_entre', d);
    for (const d of apres.finis) if (!avant.finis.includes(d)) await compter('domaine_fini', d);
    // Le second vient de finir : le premier, qui n'est plus sur la page, est
    // prévenu par e-mail que le rapport l'attend. Sauf quand les deux
    // finissent ensemble sur le même téléphone (`ensemble`, la même
    // question chacun son tour, 19 novembre 2026) : ils sont devant
    // l'écran du rapport, et l'écran de leurs adresses n'annonce pas cet
    // e-mail.
    if (fini && !dejaFini && !solo && estVerrouille(maj) && !maj.paye_le && corps.ensemble !== true) {
      await avertirPret(maj, role === 'a' ? 'b' : 'a');
    }
    const prog = C.progression(maj.situation, v.reponses, solo ? v.percu : undefined);
    return ok({
      fini: !!fini,
      complet,
      // Tout est répondu mais l'adresse manque : la page la demande, puis
      // renvoie la fin.
      emailManque: complet && !fini && emailManque,
      progression: prog,
      etat: etatPour(maj, role, corps.zone),
    });
  }

  // Les réponses d'un point sur ma relation : les 50 questions de
  // C.POINT_PARTIES, sans situation ni perception. Comme à deux, « fini » veut
  // dire toutes les réponses et une adresse où envoyer le rapport.
  async function repondrePoint(corps, ligne, role) {
    const reponses = C.valideReponsesPoint(corps.reponses === undefined ? {} : corps.reponses);
    if (!reponses) return non(400, 'reponses');
    const complet = C.completPoint(reponses);
    const dejaFini = !!ligne.a_fini;
    const emailManque = !ligne.a_email;
    let fini = null;
    if (complet && (corps.fini === true || dejaFini) && (dejaFini || !emailManque)) {
      fini = dejaFini ? ligne.a_fini : maintenant().toISOString();
    }
    const anciennes = ligne.a_reponses || {};
    const avant = C.partiesPoint(anciennes);
    const apres = C.partiesPoint(reponses);
    // Plus aucun rappel non demandé (relance, reprise) dès que les réponses
    // de sécurité parlent de peur, de contrôle, d'humiliation, d'isolement
    // ou de violence, ou que la personne a préféré ne pas répondre : un
    // e-mail qui dit « le point sur votre relation » peut être lu par la
    // personne dont on a peur. Seuls partent ceux qu'elle demande (le lien du
    // rapport payé, son lien personnel). Même drapeau que « ne plus recevoir ».
    const sec = C.analyserPoint(reponses).securite;
    const sansRappel = !ligne.rappels_off && (sec.niveau !== 'aucune' || sec.refus > 0);
    const maj = await stockage.maj(ligne.id, {
      a_reponses: reponses,
      a_fini: fini,
      a_etape: fini ? 'fini' : complet ? 'email' : etapeSerie('point', reponses),
      maj_le: maintenant().toISOString(),
      ...(sansRappel ? { rappels_off: true } : {}),
    });
    // Où les gens entrent et sortent, partie par partie (onglet Évaluation).
    for (const p of apres.entrees) if (!avant.entrees.includes(p)) await compter('point_partie_entree', p);
    for (const p of apres.finies) if (!avant.finies.includes(p)) await compter('point_partie_finie', p);
    // Pourquoi seul(e), ce que la personne veut savoir en premier et depuis
    // combien de temps elle est en couple, comptés à leur première réponse.
    for (const [id, evenement, liste] of [['pd1', 'point_motif', C.POINT_MOTIFS], ['pd2', 'point_priorite', C.POINT_PRIORITES], ['pd3', 'point_duree', C.POINT_DUREES]]) {
      if (anciennes[id] === undefined && reponses[id] !== undefined) await compter(evenement, liste[reponses[id]]);
    }
    // À la fin : l'état, le style d'attachement, le profil d'engagement et la
    // sécurité, comptés sans rien d'autre (aucune réponse ne quitte la ligne).
    if (fini && !dejaFini) {
      const an = C.analyserPoint(reponses);
      await compter('point_etat', an.etat);
      await compter('point_attachement', an.attachement.style);
      await compter('point_engagement', an.engagement.profil);
      await compter('point_securite', an.securite.niveau);
      if (an.securite.refus) await compter('point_securite', 'refus');
    }
    return ok({
      fini: !!fini,
      complet,
      emailManque: complet && !fini && emailManque,
      progression: C.progressionPoint(reponses),
      etat: etatPour(maj, role, corps.zone),
    });
  }

  // Les réponses d'un bilan célibataire (24 décembre 2026) : les quarante
  // questions de C.CELIB_PARTIES, la même règle de fin que le point (toutes
  // les réponses, et une adresse où envoyer le rapport).
  async function repondreCelib(corps, ligne, role) {
    const serie = C.SERIES.celib;
    const reponses = serie.valideReponses(corps.reponses === undefined ? {} : corps.reponses);
    if (!reponses) return non(400, 'reponses');
    const complet = serie.complet(reponses);
    const dejaFini = !!ligne.a_fini;
    const emailManque = !ligne.a_email;
    let fini = null;
    if (complet && (corps.fini === true || dejaFini) && (dejaFini || !emailManque)) {
      fini = dejaFini ? ligne.a_fini : maintenant().toISOString();
    }
    const anciennes = ligne.a_reponses || {};
    const avant = serie.partiesDe(anciennes);
    const apres = serie.partiesDe(reponses);
    const maj = await stockage.maj(ligne.id, {
      a_reponses: reponses,
      a_fini: fini,
      a_etape: fini ? 'fini' : complet ? 'email' : etapeSerie('celib', reponses),
      maj_le: maintenant().toISOString(),
    });
    for (const p of apres.entrees) if (!avant.entrees.includes(p)) await compter('celib_partie_entree', p);
    for (const p of apres.finies) if (!avant.finies.includes(p)) await compter('celib_partie_finie', p);
    // L'âge, la situation et ce que la personne veut savoir en premier, à
    // leur première réponse ; à la fin, le profil et le frein le plus lourd.
    // Que des comptes : aucune réponse ne quitte la ligne.
    for (const [id, evenement, liste] of [['cd1', 'celib_age', C.CELIB_AGES], ['cd2', 'celib_situation', C.CELIB_SITUATIONS], ['cd4', 'celib_priorite', C.CELIB_PRIORITES]]) {
      if (anciennes[id] === undefined && reponses[id] !== undefined) await compter(evenement, liste[reponses[id]]);
    }
    if (fini && !dejaFini) {
      const an = C.analyserCelib(reponses);
      await compter('celib_profil', an.profil);
      await compter('celib_frein', an.freins.length ? an.freins[0].id : 'aucun');
    }
    return ok({
      fini: !!fini,
      complet,
      emailManque: complet && !fini && emailManque,
      progression: serie.progression(reponses),
      etat: etatPour(maj, role, corps.zone),
    });
  }

  // Le rapport : seulement payé, et seulement quand tout est répondu (les
  // deux en duo, la personne seule en solo).
  async function resultat(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { role } = c;
    if (!c.ligne[role + '_consent']) return non(403, 'consentement');
    // Pas encore payé, prêt depuis une heure : l'offre personnelle s'ouvre.
    const ligne = await ouvrirOffre(c.ligne);
    const solo = estSolo(ligne);
    const point = estSerie(ligne);
    const base = {
      role,
      mode: solo ? 'solo' : 'duo',
      formule: ligne.formule || null,
      lang: ligne.lang,
      situation: ligne.situation,
      ...paiementPour(ligne, role, corps.zone),
      moiFini: !!ligne[role + '_fini'],
      deuxFinis: estVerrouille(ligne),
      moiEmail: ligne[role + '_email'] || null,
      a: personne(ligne, 'a'),
      b: personne(ligne, 'b'),
    };
    if (!ligne.paye_le) {
      // Pas un mot du contenu, seulement des comptes (21 octobre 2026, Thomas
      // a accepté cette entorse à « aucun résultat gratuit ») : combien
      // d'accords, de réponses proches, d'écarts et de sujets décisifs en
      // désaccord, jamais lesquels.
      // Le point : l'état, le climat, le nombre de signaux et de besoins en
      // manque, le style d'attachement et l'alerte (C.apercuPoint).
      // Le bilan célibataire : le profil, trois mesures et le nombre de
      // freins (C.apercuCelib).
      const apercu = !estVerrouille(ligne) ? null : estCelib(ligne) ? C.apercuCelib(ligne.a_reponses || {}) : point ? C.apercuPoint(ligne.a_reponses || {}) : apercuDe(ligne);
      return { statut: 402, json: { erreur: 'non_paye', ...base, apercu } };
    }
    if (!estVerrouille(ligne)) return { statut: 409, json: { erreur: 'pas_fini', ...base } };
    return ok({
      ...base,
      finiLe: finiLe(ligne),
      payeLe: ligne.paye_le,
      a: { ...personne(ligne, 'a'), reponses: ligne.a_reponses || {}, nn: ligne.a_nn || [], ...(solo && !point ? { percu: ligne.a_percu || {} } : {}) },
      b: solo ? personne(ligne, 'b') : { ...personne(ligne, 'b'), reponses: ligne.b_reponses || {}, nn: ligne.b_nn || [] },
    });
  }

  async function payer(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    // À deux, on ne paie qu'une fois les deux séries finies (13 décembre
    // 2026, Thomas, après un paiement fait pendant que l'autre n'avait pas
    // fini : « un paiement ne peut pas être initié tant que les deux n'ont
    // pas fini à 100 % »). Jusque-là, la page proposait l'offre dès qu'on
    // avait fini ses propres réponses, et le rapport attendait l'autre.
    if (!ligne[role + '_fini']) return non(409, 'pas_fini');
    if (!estSolo(ligne) && !estVerrouille(ligne)) return non(409, 'attente');
    if (ligne.paye_le) return ok({ paye: true });
    if (!stripe) return non(503, 'paiement_ferme');
    if (corps.renonciation !== true) return non(400, 'renonciation');
    const lang = LANGUES.includes(corps.lang) ? corps.lang : ligne.lang;
    const solo = estSolo(ligne);
    const point = estSerie(ligne);
    const formule = point ? ligne.formule : null;
    const base = SITE + (estCelib(ligne) ? CHEMINS_CELIB : CHEMINS)[lang];
    const email = emailPropre(corps.email) || ligne[role + '_email'] || null;
    const zone = C.zoneValide(corps.zone);
    // L'offre personnelle en cours : la page de paiement est créée à son prix,
    // celui que la page vient d'afficher (paiementPour), sans réduction ni
    // champ des codes par-dessus.
    const offre = !!paiementPour(ligne, role, zone).offre;
    let ouverte;
    try {
      ouverte = await ouvrirSession((avecPromo, champCodes) => sessionStripe({
        lang, solo, formule, email, avecPromo, champCodes, zone, offre,
        reference: ligne.id,
        metadata: { bilan: ligne.id, role, mode: solo ? 'solo' : 'duo', ...(formule ? { formule } : {}), ...(zone ? { zone } : {}), ...(offre ? { offre: String(C.OFFRE_POURCENT) } : {}) },
        succes: base + '?paiement={CHECKOUT_SESSION_ID}&b=' + ligne.id,
        annule: base + '?annule=1&b=' + ligne.id,
      }), !!zone || point || offre);
    } catch (e) {
      return non(502, 'stripe', { detail: String(e.message || e).slice(0, 200) });
    }
    const { session, promo } = ouverte;
    const champs = {
      renonciation_le: maintenant().toISOString(),
      paiement_session: session.id,
    };
    if (email && !ligne[role + '_email']) champs[role + '_email'] = email;
    await stockage.maj(ligne.id, champs);
    // Les pages de paiement ouvertes au prix d'une région (le paiement, lui,
    // se lit dans paiement_montant).
    if (zone) await compter('paiement_region', zone);
    return ok({ url: session.url, promo, offre, region: zone || null, total: totalSession(session) });
  }

  // La page de paiement de Stripe, la même pour un client (payer) et pour
  // l'aperçu de l'admin (apercuPaiement) : prix, réduction, textes.
  // `offre` : l'offre personnelle en cours, qui prend OFFRE_POURCENT % du
  // prix qu'on paierait sans elle (celui de la région compris).
  function sessionStripe({ lang, solo, formule, email, avecPromo, champCodes, zone, offre, reference, metadata, succes, annule }) {
    const t = PRODUIT[lang];
    const region = C.zoneValide(zone);
    const point = !!formule;
    const prix = prixFormule(formule, region);
    return {
      mode: 'payment',
      locale: lang,
      client_reference_id: reference || undefined,
      customer_email: email || undefined,
      success_url: succes,
      cancel_url: annule,
      // La réduction en cours est appliquée d'office (personne n'a de code à
      // taper) ; Stripe refuse `allow_promotion_codes` avec `discounts`. Le
      // champ des codes ne vient que si Stripe a refusé la réduction affichée
      // (`champCodes`, ouvrirSession) : sans réduction, un champ vide fait
      // chercher un code ailleurs (10 novembre 2026). Le prix d'une région se
      // paie tel quel, sans l'une ni l'autre, comme le point sur ma relation
      // et l'offre personnelle.
      ...(region || point || offre ? {}
        : avecPromo ? { discounts: [{ promotion_code: P.stripe }] }
        : champCodes ? { allow_promotion_codes: 'true' } : {}),
      metadata,
      payment_intent_data: { metadata },
      custom_text: { submit: { message: solo ? t.mentionSolo : t.mention } },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: offre ? C.prixOffre(prix) : prix,
          product_data: formule === 'celib' ? { name: PRODUIT_CELIB[lang].nom, description: PRODUIT_CELIB[lang].description }
            : point ? { name: t.nomPoint, description: t.descriptionPoint }
            : { name: t.nom, description: solo ? t.descriptionSolo : t.description },
        },
      }],
    };
  }

  // Un code expiré, désactivé ou à son plafond ne bloque jamais une vente :
  // la page de paiement se rouvre au prix plein, avec le champ des codes (le
  // client a vu la réduction sur la page et peut taper le code), et l'erreur
  // part au journal de la fonction.
  // `sansPromo` : le prix d'une région, qui ne prend pas la réduction.
  async function ouvrirSession(parametres, sansPromo) {
    const promo = !sansPromo && promoActive();
    try {
      return { session: await stripe.creerSession(parametres(promo, false)), promo };
    } catch (e) {
      if (!promo) throw e;
      console.warn('[bilan] réduction ' + P.code + ' refusée par Stripe : ' + String(e.message || e).slice(0, 200));
    }
    return { session: await stripe.creerSession(parametres(false, true)), promo: false };
  }

  // Le montant que Stripe demandera, réduction comprise, tel qu'il le calcule.
  const totalSession = (session) => (Number.isInteger(session && session.amount_total) ? session.amount_total : null);

  // Réservé à l'admin (jeton vérifié par index.ts) : la page de paiement telle
  // qu'un client la voit, pour la regarder sans faire les cent questions.
  // Aucune évaluation n'est créée, donc rien n'entre dans les compteurs de
  // l'onglet Évaluation ; un paiement fait ici ne débloque rien (le webhook
  // ne trouve aucune évaluation et l'ignore).
  async function apercuPaiement(corps, ctx) {
    if (!ctx?.admin) return non(403, 'admin');
    if (!stripe) return non(503, 'paiement_ferme');
    const lang = LANGUES.includes(corps.lang) ? corps.lang : 'fr';
    // Le point sur ma relation (`formule: 'point'`), ou l'évaluation à deux
    // ou seul(e) d'avant (`mode`).
    const formule = C.formuleValide(corps.formule);
    const solo = !!formule || corps.mode === 'solo';
    const zone = C.zoneValide(corps.zone);
    const retour = SITE + '/admin/';
    try {
      const { session, promo } = await ouvrirSession((avecPromo, champCodes) => sessionStripe({
        lang, solo, formule, avecPromo, champCodes, zone,
        metadata: { apercu: 'admin', mode: solo ? 'solo' : 'duo', ...(formule ? { formule } : {}), ...(zone ? { zone } : {}) },
        succes: retour,
        annule: retour,
      }), !!zone || !!formule);
      return ok({ url: session.url, promo, region: zone || null, code: promo ? P.code : null, total: totalSession(session), prixBase: prixFormule(formule, '') });
    } catch (e) {
      return non(502, 'stripe', { detail: String(e.message || e).slice(0, 200) });
    }
  }

  // Réservé à bilan/code-promo.mjs (clé de service, vérifiée par index.ts ;
  // workflow bilan-code-promo.yml) : l'état d'un code de promotion chez
  // Stripe et, sur demande, son arrêt ou sa réouverture (12 novembre 2026,
  // Thomas : « oui désactive love 20 » ; la clé Stripe ne vit que dans cette
  // fonction, et le tableau de bord de Stripe n'est pas joignable depuis une
  // session de travail). Le code qu'une réduction en cours applique à la page
  // de paiement ne s'arrête pas ici : la page afficherait une réduction que
  // Stripe refuse. On arrête d'abord la réduction (coeur.mjs, PROMO_POURCENT).
  async function codePromo(corps, ctx) {
    if (!ctx?.interne) return non(403, 'interne');
    if (!stripe || !stripe.lireCodePromo || !stripe.majCodePromo) return non(503, 'paiement_ferme');
    const id = typeof corps.id === 'string' && CODE_PROMO.test(corps.id) ? corps.id : '';
    if (!id) return non(400, 'id');
    const voulu = typeof corps.actif === 'boolean' ? corps.actif : null;
    if (voulu === false && id === P.stripe && promoActive()) return non(409, 'reduction_en_cours');
    try {
      let code = await stripe.lireCodePromo(id);
      const avant = code?.active === true;
      const change = voulu !== null && voulu !== avant;
      if (change) code = await stripe.majCodePromo(id, { active: voulu });
      return ok({ ...etatCodePromo(code), avant, change });
    } catch (e) {
      return non(e && e.statut === 404 ? 404 : 502, e && e.statut === 404 ? 'introuvable' : 'stripe', { detail: sansCle(e && e.message || e) });
    }
  }

  // Une session Stripe payée débloque le bilan qu'elle porte en métadonnée.
  async function marquerPaye(session) {
    const id = session?.metadata?.bilan || session?.client_reference_id;
    if (typeof id !== 'string' || !UUID.test(id)) return false;
    if (session.payment_status !== 'paid') return false;
    const ligne = await stockage.lire(id);
    if (!ligne) return false;
    if (ligne.paye_le) return true;
    const role = session.metadata?.role === 'a' || session.metadata?.role === 'b' ? session.metadata.role : null;
    const intent = typeof session.payment_intent === 'string' ? session.payment_intent
      : (session.payment_intent && typeof session.payment_intent.id === 'string' ? session.payment_intent.id : null);
    const email = emailPropre(session.customer_details?.email) || emailPropre(session.customer_email);
    // Payé avec l'offre personnelle (la session en porte la marque) : la base
    // le compte avec le montant (offre_payee, 20261130120000_bilan_offre.sql).
    // La colonne n'est écrite que dans ce cas, et un paiement n'attend jamais
    // une colonne que la base n'aurait pas encore (majSure).
    const offre = !!(session.metadata && session.metadata.offre);
    await majSure(id, {
      paye_le: maintenant().toISOString(),
      paiement_session: typeof session.id === 'string' ? session.id.slice(0, 255) : null,
      paiement_intent: intent ? intent.slice(0, 255) : null,
      paiement_montant: Number.isInteger(session.amount_total) ? session.amount_total : null,
      paiement_role: role,
      paiement_email: email,
      ...(offre ? { paiement_offre: true } : {}),
      // Le bilan payé est gardé six mois à partir d'ici (bilan_menage).
      maj_le: maintenant().toISOString(),
    });
    return true;
  }

  // Un remboursement fait depuis Stripe (charge.refunded) : noté pour l'admin,
  // le rapport reste ouvert (docs/bilan/STRIPE.md).
  async function marquerRembourse(charge) {
    const intent = typeof charge?.payment_intent === 'string' ? charge.payment_intent : null;
    if (!intent || !charge.refunded) return false;
    const ligne = stockage.trouverParIntent ? await stockage.trouverParIntent(intent) : null;
    if (!ligne) return false;
    if (ligne.rembourse_le) return true;
    await stockage.maj(ligne.id, { rembourse_le: maintenant().toISOString() });
    return true;
  }

  async function verifier(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    if (ligne.paye_le) return ok({ paye: true });
    if (!stripe) return non(503, 'paiement_ferme');
    const s = corps.session;
    if (typeof s !== 'string' || !SESSION.test(s)) return non(400, 'session');
    let session;
    try {
      session = await stripe.lireSession(s);
    } catch (e) {
      return non(502, 'stripe', { detail: String(e.message || e).slice(0, 200) });
    }
    if (session?.metadata?.bilan !== ligne.id) return non(400, 'session');
    const paye = await marquerPaye(session);
    return ok({ paye });
  }

  // Envoie le lien du rapport prêt aux adresses qui ne l'ont pas encore
  // reçu. Appelé par la fabrique (action interne) juste après avoir rangé le
  // fichier, et par la page quand quelqu'un donne son adresse après coup.
  // Depuis le 22 octobre 2026, plus de pièce jointe : chaque adresse reçoit
  // son propre lien (un jeton de jetons_mail, celui de son rôle), qui ouvre
  // le rapport et lance le téléchargement du PDF.
  async function envoyerA(ligne) {
    if (!ligne.paye_le || ligne.rapport_statut !== 'pret' || !ligne.rapport_chemin) {
      return { envoyes: 0, attente: true };
    }
    const envois = Array.isArray(ligne.envois) ? ligne.envois.slice() : [];
    const deja = new Set(envois.filter((e) => e.ok).map((e) => String(e.email).toLowerCase()));
    const restants = destinatairesRoles(ligne).filter((d) => !deja.has(d.email.toLowerCase()));
    if (!restants.length) return { envoyes: 0 };
    if (!courriel) return { envoyes: 0, erreur: 'courriel' };
    if (envois.length >= ENVOIS_MAX) return { envoyes: 0, erreur: 'trop' };
    const mode = estSolo(ligne) ? 'solo' : 'duo';
    let jetons = ligne.jetons_mail;
    let envoyes = 0;
    for (const dest of restants) {
      if (envois.length >= ENVOIS_MAX) break;
      const j = await jetonMail(jetons, dest.role);
      const msg = messageRapport({ lang: ligne.lang, a: ligne.a_prenom, b: ligne.b_prenom, mode, formule: ligne.formule || null, url: lienDe(ligne, j.jeton), moi: ligne[dest.role + '_prenom'] });
      let reussi = false;
      try {
        await courriel.envoyer({ a: dest.email, sujet: msg.sujet, html: msg.html, texte: msg.texte, lang: ligne.lang });
        reussi = true;
        envoyes++;
        jetons = j.jetons;
      } catch (e) {
        console.error('[bilan] envoi', String(e && e.message || e).slice(0, 200));
      }
      envois.push({ email: dest.email, le: maintenant().toISOString(), ok: reussi });
      await compter(reussi ? 'envoi_ok' : 'envoi_echec');
    }
    await stockage.maj(ligne.id, { envois, jetons_mail: jetons });
    return { envoyes, echecs: restants.length - envoyes };
  }

  // Une adresse ou un paiement ne se perd jamais pour une information en
  // plus : si la base n'a pas encore les colonnes de la reprise ou de l'offre
  // (migration pas encore passée quand la fonction est déjà déployée), la
  // mise à jour repart sans elles.
  const FACULTATIVES = /^(?:[ab]_reprise|[ab]_offres|paiement_offre)$/;
  async function majSure(id, champs) {
    try {
      return await stockage.maj(id, champs);
    } catch (e) {
      const sans = Object.fromEntries(Object.entries(champs).filter(([k]) => !FACULTATIVES.test(k)));
      if (Object.keys(sans).length === Object.keys(champs).length || !/PGRST204|_reprise|_offres|paiement_offre/.test(String(e && e.message))) throw e;
      console.error('[bilan] colonne absente', String(e && e.message || e).slice(0, 200));
      return stockage.maj(id, sans);
    }
  }

  // L'adresse où recevoir le rapport. Chacun ne règle que la sienne.
  async function email(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    if (corps.email === undefined) return non(400, 'email');
    const e = corps.email === '' || corps.email === null ? null : emailPropre(corps.email);
    if (corps.email && !e) return non(400, 'email');
    if ((ligne.envois || []).length >= ENVOIS_MAX) return non(429, 'trop');
    const champs = { [role + '_email']: e, maj_le: maintenant().toISOString() };
    // L'écran de fin des questions montre, sous le champ, la phrase qui
    // annonce l'e-mail « rapport prêt » et le rappel : la page envoie alors
    // `rappel: true`, comme à la création avant le 21 octobre 2026.
    if (e && corps.rappel === true) champs[role + '_rappel'] = true;
    // Depuis le 24 octobre 2026, la phrase annonce aussi la reprise (un mot
    // si l'autre tarde à finir) : la page envoie alors `reprise: true`.
    if (e && corps.reprise === true) champs[role + '_reprise'] = true;
    // La case de l'offre (30 novembre 2026), sous le champ de l'adresse à la
    // fin de ses propres questions : cochée, la date de l'accord (sa preuve) ;
    // décochée, l'accord retiré. Une page qui ne la montre pas n'envoie rien,
    // et l'accord déjà donné reste.
    let accordNeuf = false;
    if (typeof corps.offres === 'boolean') {
      if (corps.offres && e) {
        if (!ligne[role + '_offres']) { champs[role + '_offres'] = maintenant().toISOString(); accordNeuf = true; }
      } else if (ligne[role + '_offres']) {
        champs[role + '_offres'] = null;
      }
    }
    const maj = await majSure(ligne.id, champs);
    if (accordNeuf && maj && maj[role + '_offres']) await compter('offre_accord', formuleCle(ligne));
    const envoi = e ? await envoyerA(maj) : { envoyes: 0 };
    const relu = envoi.envoyes ? await stockage.lire(ligne.id) : maj;
    return ok({ email: e, envoi, etat: etatPour(relu, role, corps.zone) });
  }

  // Une adresse de téléchargement du PDF, valable dix minutes.
  async function pdf(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    if (!ligne.paye_le) return non(402, 'non_paye');
    if (ligne.rapport_statut !== 'pret' || !ligne.rapport_chemin) {
      return ok({ pret: false, statut: ligne.rapport_statut || null });
    }
    const url = await stockage.urlSignee(ligne.rapport_chemin, DUREE_LIEN_PDF,
      nomFichier(ligne.lang, ligne.a_prenom, ligne.b_prenom, estSolo(ligne) ? 'solo' : 'duo', ligne.formule || null));
    return ok({ pret: true, url });
  }

  // L'un ou l'autre efface tout, tout de suite. Une invitation pas encore
  // acceptée ne le peut pas : le lien a pu être transféré.
  async function supprimer(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    if (!c.ligne[c.role + '_consent']) return non(403, 'consentement');
    if (c.ligne.rapport_chemin && stockage.supprimerFichier) {
      try { await stockage.supprimerFichier(c.ligne.rapport_chemin); } catch (e) {
        // La fabrique efface au passage suivant les fichiers sans bilan.
        console.error('[bilan] fichier', String(e && e.message || e).slice(0, 200));
      }
    }
    await stockage.supprimer(c.ligne.id);
    return ok({ supprime: true });
  }

  // Réservé à la fabrique du PDF (clé de service, vérifiée par index.ts).
  async function envoyerRapport(corps, ctx) {
    if (!ctx?.interne) return non(403, 'interne');
    const id = corps?.id;
    if (typeof id !== 'string' || !UUID.test(id)) return non(400, 'lien');
    const ligne = await stockage.lire(id);
    if (!ligne) return non(404, 'introuvable');
    return ok(await envoyerA(ligne));
  }

  // ── Rapport prêt, rappel et « ne plus recevoir » ─────────────────────

  // Les comptes de l'aperçu, tirés de la même analyse que le rapport, et le
  // radar des domaines. Aucun identifiant de question, aucune réponse.
  function apercuDe(ligne) {
    const solo = estSolo(ligne);
    const an = C.analyser(
      ligne.situation,
      { reponses: ligne.a_reponses || {}, nn: ligne.a_nn || [], percu: solo ? (ligne.a_percu || {}) : undefined },
      solo ? null : { reponses: ligne.b_reponses || {}, nn: ligne.b_nn || [] },
      solo ? 'solo' : 'duo',
    );
    const k = an.compte;
    return {
      accords: k.accords,
      proches: k.proches,
      ecarts: k.ecarts,
      decisifs: k.bloquants + k.aTrancher,
      inconnus: solo ? k.inconnus : 0,
      questions: k.poses,
      conversations: an.conversations.length,
      // Le radar de la synthèse (22 octobre 2026, Thomas : « une partie des
      // résultats gratuite, mais vraiment rien, genre juste la synthèse, le
      // graphique araignée ») : le score de chaque domaine et sa bande, comme
      // le radar du rapport. Jamais une question ni une réponse.
      radar: an.domaines.filter((x) => !x.meteo && x.score !== null).map((x) => ({ id: x.id, score: x.score, bande: x.bande })),
      // Une vraie question avec les deux réponses (10 novembre 2026 : depuis
      // le 27 octobre, 70 % des couples allés au bout repartaient de cet
      // écran sans ouvrir la page de paiement, et trois sur quatre de ceux
      // qui l'ouvraient payaient ; à deux, ce qu'on achète, c'est de voir ce
      // que l'autre a répondu). À deux seulement.
      extrait: solo ? null : extraitDe(an),
    };
  }

  // La question montrée : la plus grande différence (la priorité du
  // rapport), sinon des réponses proches, sinon un accord sur ce qui pèse le
  // plus ; jamais un sujet sensible (confiance, intimité, disputes, le climat,
  // ni une question marquée sensible), et seulement une question dont les
  // réponses se lisent telles quelles (échelle ou choix, pas « qui fait
  // quoi »). Les deux ont accepté que l'autre voie leurs réponses dans le
  // rapport ; c'en est une page.
  function extraitDe(an) {
    const candidats = an.items.filter((i) => EXTRAIT_DOMAINES.has(i.domaine) && !i.sensible && (i.type === 'echelle' || i.type === 'choix'));
    const meilleur = (liste, cle) => liste.slice().sort((x, y) => cle(y) - cle(x) || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))[0];
    const i = meilleur(candidats.filter((x) => x.cat === 'ecart'), (x) => x.prio)
      || meilleur(candidats.filter((x) => x.cat === 'proche'), (x) => x.prio)
      || meilleur(candidats.filter((x) => x.cat === 'accord'), (x) => x.poids);
    return i ? { id: i.id, domaine: i.domaine, cat: i.cat, a: i.a, b: i.b } : null;
  }

  function prevenu(ligne, role) {
    return !!(ligne[role + '_email'] && ligne[role + '_rappel'] && !ligne.rappels_off && !ligne.paye_le);
  }

  async function plafondRappelsAtteint() {
    if (!stockage.compteDuJour) return false;
    try {
      return (await stockage.compteDuJour(['pret_envoye', 'relance_envoye'])) >= RAPPELS_PAR_JOUR;
    } catch (e) {
      console.error('[bilan] compteurs', String(e && e.message || e).slice(0, 200));
      return false;
    }
  }

  // La reprise passe après tout le reste : son plafond à elle, puis la
  // réserve du jour. Des compteurs illisibles la retiennent (elle repartira
  // au passage suivant) au lieu de risquer le lien d'un rapport payé.
  async function plafondReprisesAtteint() {
    if (!stockage.compteDuJour) return false;
    try {
      if ((await stockage.compteDuJour(['reprise_envoye'])) >= REPRISES_PAR_JOUR) return true;
      return (await stockage.compteDuJour(ENVOIS_DU_JOUR)) >= ENVOIS_AVANT_RESERVE;
    } catch (e) {
      console.error('[bilan] compteurs', String(e && e.message || e).slice(0, 200));
      return true;
    }
  }

  // Un lien personnel neuf pour un e-mail : son jeton s'ajoute à jetons_mail,
  // le lien du téléphone reste valable.
  async function jetonMail(jetons, role) {
    const jeton = nouveauJeton();
    const liste = (Array.isArray(jetons) ? jetons : []).filter((x) => x && x.h).concat([{ r: role, h: await empreinte(jeton) }]);
    return { jeton, jetons: liste.slice(-JETONS_MAIL_MAX) };
  }

  // Le prix que disent les e-mails (« prêt », rappel, reprise) : jamais celui
  // de l'offre personnelle, que seuls la page et son e-mail annoncent.
  function prixPour(ligne) {
    const p = paiementPour(ligne, 'a');
    return { prix: p.offre ? p.offre.avant : p.prix, prixBase: p.prixBase, promo: p.promo ? { pourcent: p.promo.pourcent } : null };
  }

  async function envoyerRappel(ligne, role, quoi, jetons, reprise) {
    const autre = role === 'a' ? 'b' : 'a';
    const solo = estSolo(ligne);
    const j = await jetonMail(jetons, role);
    const url = lienDe(ligne, j.jeton);
    const fabrique = quoi === 'pret' ? messagePret : quoi === 'reprise' ? messageReprise : messageRelance;
    const msg = fabrique({
      lang: ligne.lang, mode: solo ? 'solo' : 'duo', formule: ligne.formule || null,
      moi: ligne[role + '_prenom'], autre: ligne[autre + '_prenom'],
      url, arret: url + '&arret=1', ...prixPour(ligne),
      ...(reprise || {}),
    });
    await courriel.envoyer({ a: ligne[role + '_email'], sujet: msg.sujet, html: msg.html, texte: msg.texte, lang: ligne.lang });
    return j.jetons;
  }

  async function avertirPret(ligne, role) {
    if (!courriel || !prevenu(ligne, role) || ligne.pret_mail_le) return;
    if (!ligne[role + '_consent']) return;
    if (await plafondRappelsAtteint()) return;
    try {
      const jetons = await envoyerRappel(ligne, role, 'pret', ligne.jetons_mail);
      await stockage.maj(ligne.id, { jetons_mail: jetons, pret_mail_le: maintenant().toISOString() });
      await compter('pret_envoye');
    } catch (e) {
      console.error('[bilan] pret', String(e && e.message || e).slice(0, 200));
    }
  }

  // Réservé à bilan/relance.mjs (clé de service, vérifiée par index.ts) : le
  // rappel unique des rapports prêts depuis RELANCE_APRES_H heures et
  // toujours pas débloqués, puis les reprises. Arrêtés depuis le 22 novembre
  // 2026 (RELANCES_ACTIVES, REPRISES_ACTIVES) : rien ne part et rien n'est
  // marqué, une ligne reste donc telle quelle.
  async function relancer(corps, ctx) {
    if (!ctx?.interne) return non(403, 'interne');
    if (!courriel) return non(503, 'courriel');
    // L'offre personnelle d'abord (30 novembre 2026), le rappel et la reprise
    // ensuite, arrêtés depuis le 22 novembre 2026.
    const offres = OFFRES ? await offrir() : { offres: 0, offresArretees: true };
    if (!RELANCES && !REPRISES) return ok({ relances: 0, reprises: 0, arretes: true, ...offres });
    if (!RELANCES) return ok({ relances: 0, ...(await reprendre()), ...offres });
    if (!stockage.aRelancer) return ok({ relances: 0, ...offres });
    const avant = new Date(maintenant().getTime() - RELANCE_APRES_H * 3600e3).toISOString();
    const lignes = await stockage.aRelancer(avant, 25);
    let envoyes = 0;
    let vus = 0;
    for (const ligne of lignes || []) {
      if (ligne.paye_le || ligne.rappels_off || ligne.relance_le || !estVerrouille(ligne)) continue;
      if (finiLe(ligne) > avant) continue;
      vus++;
      let jetons = ligne.jetons_mail;
      for (const role of estSolo(ligne) ? ['a'] : ['a', 'b']) {
        if (!prevenu(ligne, role) || !ligne[role + '_consent']) continue;
        if (await plafondRappelsAtteint()) return ok({ relances: envoyes, vus, plafond: true });
        try {
          jetons = await envoyerRappel(ligne, role, 'relance', jetons);
          envoyes++;
          await compter('relance_envoye');
        } catch (e) {
          console.error('[bilan] relance', String(e && e.message || e).slice(0, 200));
        }
      }
      // Une seule fois, même quand un envoi a raté : jamais deux rappels.
      await stockage.maj(ligne.id, { jetons_mail: jetons, relance_le: maintenant().toISOString() });
    }
    const reprises = REPRISES ? await reprendre() : { reprises: 0 };
    return ok({ relances: envoyes, vus, ...reprises, ...offres });
  }

  // ── L'offre personnelle (30 novembre 2026) ────────────────────────────
  // coeur.mjs : OFFRE_POURCENT, OFFRE_HEURES, OFFRE_MAIL_APRES_H, OFFRE_JUSQUA_H.

  // Une offre est due sur cette ligne : le rapport est prêt depuis
  // OFFRE_MAIL_APRES_H heures (et pas plus de OFFRE_JUSQUA_H), rien n'est payé,
  // personne n'a demandé à ne plus rien recevoir, aucune offre n'est partie.
  // La même règle que stockage.aOffrir et bilan_relances_dues(), revérifiée
  // ici ligne par ligne.
  function offreDue(ligne, avant, depuis) {
    if (!ligne || ligne.paye_le || ligne.rappels_off || ligne.offre_le || !estVerrouille(ligne)) return false;
    const f = Date.parse(finiLe(ligne));
    return Number.isFinite(f) && f <= avant && f > depuis;
  }

  // Les rôles qui la reçoivent : une adresse donnée avec la case de l'offre
  // cochée, et l'évaluation acceptée ; une adresse commune aux deux ne reçoit
  // qu'un e-mail.
  function rolesOffre(ligne) {
    const vues = new Set();
    const roles = [];
    for (const role of estSolo(ligne) ? ['a'] : ['a', 'b']) {
      const e = ligne[role + '_email'];
      if (!e || !ligne[role + '_offres'] || !ligne[role + '_consent']) continue;
      const cle = String(e).toLowerCase();
      if (vues.has(cle)) continue;
      vues.add(cle);
      roles.push(role);
    }
    return roles;
  }

  // Son plafond à elle, puis la réserve du jour, comme la reprise : des
  // compteurs illisibles la retiennent (elle repartira au passage suivant)
  // plutôt que de risquer le lien d'un rapport payé.
  async function plafondOffresAtteint() {
    if (!stockage.compteDuJour) return false;
    try {
      if ((await stockage.compteDuJour(['offre_mail'])) >= OFFRES_PAR_JOUR) return true;
      return (await stockage.compteDuJour(ENVOIS_DU_JOUR)) >= ENVOIS_AVANT_RESERVE;
    } catch (e) {
      console.error('[bilan] compteurs', String(e && e.message || e).slice(0, 200));
      return true;
    }
  }

  async function envoyerOffre(ligne, role, jetons) {
    const autre = role === 'a' ? 'b' : 'a';
    const j = await jetonMail(jetons, role);
    const url = lienDe(ligne, j.jeton);
    const msg = messageOffre({
      lang: ligne.lang, mode: estSolo(ligne) ? 'solo' : 'duo', formule: ligne.formule || null,
      moi: ligne[role + '_prenom'], autre: ligne[autre + '_prenom'],
      url, arret: url + '&arret=1', pourcent: C.OFFRE_POURCENT, heures: C.OFFRE_HEURES,
    });
    await courriel.envoyer({ a: ligne[role + '_email'], sujet: msg.sujet, html: msg.html, texte: msg.texte, lang: ligne.lang });
    return j.jetons;
  }

  // Les offres dues, au plus vingt-cinq évaluations par passage. L'offre est
  // d'abord réservée (offre_le et offre_fin posés seulement s'ils étaient
  // vides : deux passages en même temps n'envoient jamais deux fois), puis
  // envoyée ; si aucun e-mail n'est parti, la réservation est rendue et
  // l'offre repartira au passage suivant. Rien ne part pendant une
  // réduction pour tous (coeur.mjs).
  async function offrir() {
    if (!stockage.aOffrir || !stockage.reserverOffre) return { offres: 0 };
    const t = maintenant().getTime();
    const avant = t - C.OFFRE_MAIL_APRES_H * 3600e3;
    const depuis = t - C.OFFRE_JUSQUA_H * 3600e3;
    const lignes = await stockage.aOffrir(new Date(avant).toISOString(), new Date(depuis).toISOString(), 25);
    // Pendant une réduction pour tous et les trente jours qui suivent, aucune
    // offre ne part : celles qui seraient dues sont fermées sans envoi (leur
    // fin à leur début), et la base ne relance plus le workflow pour elles.
    if (offresEnPause()) {
      let fermees = 0;
      const le = maintenant().toISOString();
      for (const ligne of lignes || []) {
        if (!offreDue(ligne, avant, depuis) || !rolesOffre(ligne).length) continue;
        if (await stockage.reserverOffre(ligne.id, { offre_le: le, offre_fin: le })) fermees++;
      }
      return { offres: 0, offresPromo: true, offresFermees: fermees };
    }
    let offres = 0;
    let mails = 0;
    for (const ligne of lignes || []) {
      if (!offreDue(ligne, avant, depuis)) continue;
      const roles = rolesOffre(ligne);
      if (!roles.length) continue;
      if (await plafondOffresAtteint()) return { offres, offresMails: mails, offresPlafond: true };
      const le = maintenant().toISOString();
      const reservee = await stockage.reserverOffre(ligne.id, { offre_le: le, offre_fin: new Date(Date.parse(le) + C.OFFRE_HEURES * 3600e3).toISOString() });
      if (!reservee) continue;
      let jetons = reservee.jetons_mail;
      let partis = 0;
      let passager = false;
      for (const role of roles) {
        try {
          jetons = await envoyerOffre(reservee, role, jetons);
          partis++;
          await compter('offre_mail', formuleCle(reservee));
        } catch (e) {
          const m = String(e && e.message || e);
          console.error('[bilan] offre', m.slice(0, 200));
          // Une adresse refusée par Resend (4xx, sauf 429) ne repassera pas ;
          // une panne (429, 5xx, réseau) si.
          if (!/^resend 4(?!29)\d\d/.test(m)) passager = true;
        }
      }
      if (partis) {
        // maj_le ne bouge pas : l'e-mail n'est pas une activité de la personne.
        await stockage.maj(ligne.id, { jetons_mail: jetons });
        await compter('offre_envoyee', formuleCle(reservee));
        offres++;
        mails += partis;
      } else if (passager) {
        // Rien n'est parti : la réservation est rendue, l'offre repartira.
        await stockage.maj(ligne.id, { offre_le: null, offre_fin: null });
      } else {
        // Les adresses sont refusées : l'offre se ferme tout de suite (sa fin
        // à son début), sans changer le prix, et ne repart pas.
        await stockage.maj(ligne.id, { offre_fin: le });
      }
    }
    return { offres, offresMails: mails };
  }

  // Qui reçoit la reprise sur cette ligne, et laquelle : 'moi' quand ses
  // réponses ne sont pas finies, 'autre' quand, à deux, il a fini et pas
  // l'autre. null sinon. Les dates sont revérifiées ici, ligne par ligne,
  // comme stockage.aReprendre et bilan_relances_dues() les filtrent.
  function varianteReprise(ligne, role, avant, depuis) {
    if (role === 'b' && estSolo(ligne)) return null;
    if (ligne.paye_le || ligne.rappels_off || estVerrouille(ligne)) return null;
    if (!ligne[role + '_reprise'] || !ligne[role + '_email'] || !ligne[role + '_consent'] || ligne[role + '_reprise_le']) return null;
    if (!(ligne.maj_le < avant) || !(ligne.cree_le > depuis)) return null;
    if (!ligne[role + '_fini']) return 'moi';
    const autre = role === 'a' ? 'b' : 'a';
    return !estSolo(ligne) && !ligne[autre + '_fini'] ? 'autre' : null;
  }

  async function reprendre() {
    if (!stockage.aReprendre) return { reprises: 0 };
    const t = maintenant().getTime();
    const avant = new Date(t - REPRISE_APRES_H * 3600e3).toISOString();
    const depuis = new Date(t - REPRISE_JOURS * 86400e3).toISOString();
    const lignes = await stockage.aReprendre(avant, depuis, 25);
    let reprises = 0;
    for (const ligne of lignes || []) {
      let jetons = ligne.jetons_mail;
      const champs = {};
      for (const role of ['a', 'b']) {
        const variante = varianteReprise(ligne, role, avant, depuis);
        if (!variante) continue;
        if (await plafondReprisesAtteint()) {
          if (Object.keys(champs).length) await stockage.maj(ligne.id, { ...champs, jetons_mail: jetons });
          return { reprises, plafond: true };
        }
        const autre = role === 'a' ? 'b' : 'a';
        const solo = estSolo(ligne);
        const qui = variante === 'moi' ? role : autre;
        const reprise = {
          variante,
          progression: estPoint(ligne) ? C.progressionPoint(ligne.a_reponses || {})
            : C.progression(ligne.situation, ligne[qui + '_reponses'] || {}, solo ? (ligne.a_percu || {}) : undefined),
          autreFini: !solo && !!ligne[autre + '_fini'],
          invite: variante === 'autre' && !ligne[autre + '_consent'],
        };
        try {
          jetons = await envoyerRappel(ligne, role, 'reprise', jetons, reprise);
          reprises++;
          await compter('reprise_envoye', variante);
        } catch (e) {
          console.error('[bilan] reprise', String(e && e.message || e).slice(0, 200));
        }
        // Une seule fois, même quand l'envoi a raté.
        champs[role + '_reprise_le'] = maintenant().toISOString();
      }
      // maj_le ne bouge pas : l'e-mail n'est pas une activité de la personne.
      if (Object.keys(champs).length) await stockage.maj(ligne.id, { ...champs, jetons_mail: jetons });
    }
    return { reprises };
  }

  // Un nouveau lien d'invitation pour l'autre, quand celui de la création
  // n'est plus sur l'appareil (24 octobre 2026 : la reprise mène à la page
  // de qui a fini, peut-être depuis un autre téléphone, et dit « renvoyez
  // l'invitation »). Seulement la personne qui a créé l'évaluation à deux,
  // tant que l'autre n'a pas accepté. L'ancien lien ne marche plus : la base
  // n'en garde que l'empreinte, impossible de le renvoyer tel quel.
  async function inviter(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (role !== 'a' || estSolo(ligne)) return non(403, 'role');
    if (!ligne.a_consent) return non(403, 'consentement');
    if (ligne.b_consent) return non(409, 'deja');
    if (!freiner(essais.inviter, ligne.id, INVITATIONS_PAR_HEURE, 3600e3)) return non(429, 'trop');
    const jeton = nouveauJeton();
    // maj_le bouge : la reprise « l'autre n'a pas ouvert l'invitation » ne
    // part pas juste après une invitation renvoyée.
    await stockage.maj(ligne.id, { b_jeton: await empreinte(jeton), maj_le: maintenant().toISOString() });
    return ok({ invitation: jeton });
  }

  // « Ne plus recevoir de message sur cette évaluation », depuis le lien de
  // l'e-mail. Le rapport payé part quand même : on l'a demandé.
  async function rappels(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (corps.off !== true) return non(400, 'off');
    const maj = ligne.rappels_off ? ligne : await stockage.maj(ligne.id, { rappels_off: true, maj_le: maintenant().toISOString() });
    return ok({ arret: true, etat: etatPour(maj, role, corps.zone) });
  }

  // ── Les liens perdus ──────────────────────────────────────────────────
  // (19 octobre 2026, Thomas : « si quelqu'un ferme l'onglet par erreur et
  // qu'il n'a pas eu le temps de copier son lien, on fait comment ? »)
  const essais = { lien: new Map(), ip: new Map(), adresse: new Map(), inviter: new Map(), celib: new Map() };
  // Le plafond quotidien des e-mails de lien. Une lecture qui échoue ne bloque
  // personne : la disponibilité passe avant le quota.
  async function plafondLiensAtteint() {
    if (!stockage.compteDuJour) return false;
    try {
      return (await stockage.compteDuJour(['lien_envoye', 'retrouver_envoye', 'retrouver_aucun'])) >= LIENS_PAR_JOUR;
    } catch (e) {
      console.error('[bilan] compteurs', String(e && e.message || e).slice(0, 200));
      return false;
    }
  }
  function freiner(table, cle, max, fenetre) {
    const t = maintenant().getTime();
    const liste = (table.get(cle) || []).filter((x) => t - x < fenetre);
    if (liste.length >= max) { table.set(cle, liste); return false; }
    liste.push(t);
    table.set(cle, liste);
    if (table.size > 5000) for (const [k, v] of table) if (!v.some((x) => t - x < fenetre)) table.delete(k);
    return true;
  }
  function lienDe(ligne, jeton) {
    const pages = estCelib(ligne) ? CHEMINS_CELIB : CHEMINS;
    return SITE + (pages[ligne.lang] || pages.fr) + '#b=' + ligne.id + '&t=' + jeton;
  }
  function entreeLien(ligne, role) {
    const autre = role === 'a' ? 'b' : 'a';
    return { a: ligne[role + '_prenom'], b: ligne[autre + '_prenom'], mode: estSolo(ligne) ? 'solo' : 'duo', formule: ligne.formule || null };
  }

  // Son propre lien, envoyé à l'adresse donnée ou, sans adresse dans la
  // demande, à celle du rapport. Une adresse de rapport déjà gardée (elle
  // l'est toujours depuis le 20 octobre 2026, demandée à la création et à
  // l'acceptation de l'invitation) n'est jamais remplacée ici, sinon
  // « retrouver » par la première adresse ne trouverait plus rien : elle se
  // change au paiement ou sur le rapport, action `email`. Le lien est
  // reconstruit depuis le jeton présenté : la base n'en garde que l'empreinte.
  async function lien(corps) {
    const c = await charger(corps);
    if (c.erreur) return c.erreur;
    const { ligne, role } = c;
    if (!ligne[role + '_consent']) return non(403, 'consentement');
    const e = emailPropre(corps.email) || ligne[role + '_email'] || null;
    if (!e) return non(400, 'email');
    if (!courriel) return non(503, 'courriel');
    if (!freiner(essais.lien, ligne.id + ':' + role, LIENS_PAR_HEURE, 3600e3)) return non(429, 'trop');
    if (await plafondLiensAtteint()) return non(429, 'trop');
    let maj = ligne;
    const champs = {};
    if (!ligne[role + '_email']) champs[role + '_email'] = e;
    // La phrase sous le champ annonce un seul rappel si les réponses ne sont
    // pas finies (24 octobre 2026) : la reprise ne part qu'à l'adresse
    // donnée sous cette phrase, jamais à une autre adresse gardée.
    if (corps.reprise === true && (ligne[role + '_email'] || e) === e && !ligne[role + '_reprise']) champs[role + '_reprise'] = true;
    if (Object.keys(champs).length) maj = await majSure(ligne.id, { ...champs, maj_le: maintenant().toISOString() });
    const msg = messageLien({ lang: ligne.lang, liens: [{ ...entreeLien(ligne, role), url: lienDe(ligne, corps.jeton) }], rotation: false });
    try {
      await courriel.envoyer({ a: e, sujet: msg.sujet, html: msg.html, texte: msg.texte, lang: ligne.lang });
    } catch (err) {
      console.error('[bilan] lien', String(err && err.message || err).slice(0, 200));
      return non(502, 'courriel');
    }
    await compter('lien_envoye');
    return ok({ email: e, envoye: true, etat: etatPour(maj, role, corps.zone) });
  }

  // Retrouver ses évaluations avec la seule adresse e-mail : pour chaque rôle
  // qui porte l'adresse, un jeton neuf remplace l'ancien (la base ne garde que
  // des empreintes, l'ancien lien ne peut pas être relu) et tout part en un
  // e-mail. La réponse est la même qu'il y ait une évaluation ou non ; sans
  // évaluation, l'e-mail le dit, pour ne pas laisser attendre. Le partenaire
  // garde son propre lien, intact.
  async function retrouver(corps, ctx) {
    const e = emailPropre(corps.email);
    if (!e) return non(400, 'email');
    const lang = LANGUES.includes(corps.lang) ? corps.lang : 'fr';
    if (!courriel) return non(503, 'courriel');
    if (!freiner(essais.ip, ctx?.ip || 'inconnue', RETROUVER_PAR_HEURE, 3600e3)) return non(429, 'trop');
    if (await plafondLiensAtteint()) return non(429, 'trop');
    if (!freiner(essais.adresse, e, 1, RETROUVER_DELAI_MS)) return ok({ envoye: true });
    const lignes = stockage.trouverParEmail ? await stockage.trouverParEmail(e) : [];
    const liens = [];
    let langueTrouvee = null;
    const porte = (x) => typeof x === 'string' && x.toLowerCase() === e;
    for (const ligne of lignes || []) {
      const roles = [];
      if (porte(ligne.a_email)) roles.push('a');
      if (!estSolo(ligne) && porte(ligne.b_email)) roles.push('b');
      if (!roles.length && porte(ligne.paiement_email)
        && (ligne.paiement_role === 'a' || (ligne.paiement_role === 'b' && !estSolo(ligne)))) roles.push(ligne.paiement_role);
      for (const role of roles) {
        if (!ligne[role + '_consent']) continue;
        const jeton = nouveauJeton();
        await stockage.maj(ligne.id, { [role + '_jeton']: await empreinte(jeton), maj_le: maintenant().toISOString() });
        liens.push({ ...entreeLien(ligne, role), url: lienDe(ligne, jeton) });
        if (!langueTrouvee && LANGUES.includes(ligne.lang)) langueTrouvee = ligne.lang;
      }
    }
    const msg = messageLien({ lang: langueTrouvee || lang, liens, rotation: true });
    try {
      await courriel.envoyer({ a: e, sujet: msg.sujet, html: msg.html, texte: msg.texte, lang: langueTrouvee || lang });
    } catch (err) {
      console.error('[bilan] retrouver', String(err && err.message || err).slice(0, 200));
      return non(502, 'courriel');
    }
    await compter(liens.length ? 'retrouver_envoye' : 'retrouver_aucun');
    return ok({ envoye: true });
  }

  // Un célibataire qui a choisi l'évaluation seul(e) (25 octobre 2026,
  // Thomas : mesurer leur part avant de leur faire une évaluation payante, et
  // leur demander ce qui les intéresserait) : au moins un sujet de
  // C.SUJETS_CELIB, une idée à lui s'il en a une, et, s'il le veut, l'adresse
  // où le prévenir le jour où l'évaluation pour célibataires sort, avec la
  // case qui le dit. Rien ne lui est envoyé aujourd'hui ; une même adresse
  // garde une seule ligne, la dernière réponse.
  async function celib(corps, ctx) {
    const lang = LANGUES.includes(corps.lang) ? corps.lang : null;
    if (!lang) return non(400, 'lang');
    const interets = [...new Set(Array.isArray(corps.interets) ? corps.interets : [])]
      .filter((i) => C.SUJETS_CELIB.includes(i));
    if (!interets.length) return non(400, 'interets');
    const autre = typeof corps.autre === 'string'
      ? corps.autre.replace(/[\u0000-\u001f\u007f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300)
      : '';
    let email = null;
    if (corps.email !== undefined && corps.email !== null && corps.email !== '') {
      email = emailPropre(corps.email);
      if (!email) return non(400, 'email');
      if (corps.consentement !== true) return non(400, 'consentement');
    }
    if (!freiner(essais.celib, ctx?.ip || 'inconnue', CELIB_PAR_HEURE, 3600e3)) return non(429, 'trop');
    if (stockage.compteDuJour) {
      try {
        if ((await stockage.compteDuJour(['celib'])) >= CELIB_PAR_JOUR) return non(429, 'trop');
      } catch (e) {
        console.error('[bilan] compteurs', String(e && e.message || e).slice(0, 200));
      }
    }
    // D'où vient la réponse (4 novembre 2026) : le départ seul(e) de
    // l'évaluation, ou la carte « bientôt » d'un test célibataire, avec la
    // situation choisie sur la carte (C.SITUATIONS_CELIB).
    const source = typeof corps.src === 'string' && PAGE_SITE.test(corps.src) ? corps.src : 'evaluation';
    const situationCelib = C.SITUATIONS_CELIB.includes(corps.situation) ? corps.situation : null;
    const quand = maintenant().toISOString();
    await stockage.enregistrerCelib({
      lang, interets, autre: autre || null, email,
      consent_at: email ? quand : null, maj_le: quand,
      source, situation: situationCelib,
    });
    await compter('celib', email ? 'email' : '');
    return ok({ enregistre: true, email: !!email });
  }

  // ── Le dépannage (13 décembre 2026) ─────────────────────────────────────
  // Thomas, après la plainte d'un client : il avait fini ses cent questions
  // et payé, et sa partenaire, qui avait aussi tout répondu, restait « pas
  // finie ». Elle avait répondu dans une autre évaluation, créée quelques
  // minutes plus tôt depuis le même téléphone (le couple en avait créé
  // cinq). Réservé à l'admin (jeton vérifié par index.ts) et à
  // bilan/depannage.mjs (clé de service, workflow bilan-depannage.yml) :
  // l'état d'une évaluation, sans un prénom, une adresse ni une réponse, ses
  // jumelles (les évaluations du même couple, créées à trois jours près
  // depuis la même connexion ou aux mêmes prénoms), et trois gestes :
  // rattacher les réponses d'une jumelle, envoyer à quelqu'un un lien neuf,
  // refaire le rapport.
  const DEPANNAGE_FENETRE_MS = 3 * 86400e3;
  const prenomCle = (p) => (typeof p === 'string' ? p.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase() : '');
  const memesPrenoms = (x, y) => !!prenomCle(x) && prenomCle(x) === prenomCle(y);
  const autreRole = (r) => (r === 'a' ? 'b' : 'a');
  const autorise = (ctx) => !!(ctx?.admin || ctx?.interne);

  // L'identifiant d'une évaluation, donné tel quel ou dans un lien
  // (…#b=<id>&t=<jeton>, ?b=<id>…), comme un client l'envoie.
  function idDepannage(corps) {
    const brut = typeof corps.id === 'string' ? corps.id.trim().toLowerCase() : '';
    if (UUID.test(brut)) return brut;
    const m = typeof corps.lien === 'string' ? corps.lien.toLowerCase().match(/[#?&]b=([0-9a-f-]{36})/) : null;
    return m && UUID.test(m[1]) ? m[1] : null;
  }

  function progressionRole(ligne, r) {
    if (estSerie(ligne)) return r === 'a' ? C.SERIES[ligne.formule].progression(ligne.a_reponses || {}) : { repondu: 0, total: 0 };
    if (estSolo(ligne) && r === 'b') return { repondu: 0, total: 0 };
    return C.progression(ligne.situation, ligne[r + '_reponses'] || {}, estSolo(ligne) ? (ligne.a_percu || {}) : undefined);
  }

  function resumeDepannage(ligne) {
    const role = (r) => {
      const p = progressionRole(ligne, r);
      return {
        rejoint: !!ligne[r + '_consent'],
        fini: ligne[r + '_fini'] || null,
        etape: ligne[r + '_etape'] || null,
        repondu: p.repondu,
        total: p.total,
        email: !!ligne[r + '_email'],
      };
    };
    const solo = estSolo(ligne);
    return {
      id: ligne.id,
      lang: ligne.lang,
      mode: solo ? 'solo' : 'duo',
      formule: ligne.formule || null,
      creeLe: ligne.cree_le,
      majLe: ligne.maj_le,
      payeLe: ligne.paye_le || null,
      payePar: ligne.paiement_role || null,
      rembourseLe: ligne.rembourse_le || null,
      rapport: {
        statut: ligne.rapport_statut || null,
        essais: ligne.rapport_essais || 0,
        majLe: ligne.rapport_maj || null,
        erreur: ligne.rapport_erreur ? String(ligne.rapport_erreur).slice(0, 160) : null,
        envoye: (ligne.envois || []).some((e) => e && e.ok),
      },
      a: role('a'),
      b: solo ? null : role('b'),
    };
  }

  // Les évaluations du même couple : à trois jours près, depuis la même
  // connexion ou aux mêmes prénoms (à leur place ou échangés). On dit
  // seulement si les prénoms sont les mêmes, jamais lesquels.
  async function jumellesDe(ligne) {
    if (!stockage.trouverJumelles) return [];
    const t = Date.parse(ligne.cree_le);
    if (!Number.isFinite(t)) return [];
    const lignes = await stockage.trouverJumelles({
      ipHash: ligne.ip_hash || null,
      prenoms: [ligne.a_prenom || null, ligne.b_prenom || null],
      depuis: new Date(t - DEPANNAGE_FENETRE_MS).toISOString(),
      jusqua: new Date(t + DEPANNAGE_FENETRE_MS).toISOString(),
    });
    const vues = new Set([ligne.id]);
    const sortie = [];
    for (const l of lignes || []) {
      if (!l || vues.has(l.id)) continue;
      vues.add(l.id);
      const memes = memesPrenoms(l.a_prenom, ligne.a_prenom) && memesPrenoms(l.b_prenom, ligne.b_prenom);
      const inverses = !memes && memesPrenoms(l.a_prenom, ligne.b_prenom) && memesPrenoms(l.b_prenom, ligne.a_prenom);
      const sit1 = C.nettoieSituation(ligne.situation);
      const sit2 = C.nettoieSituation(l.situation);
      const differences = [...new Set([...Object.keys(sit1), ...Object.keys(sit2)])]
        .filter((k) => sit1[k] !== undefined && sit2[k] !== undefined && sit1[k] !== sit2[k]);
      sortie.push({
        ...resumeDepannage(l),
        prenoms: memes ? 'memes' : inverses ? 'inverses' : 'autres',
        memeConnexion: !!ligne.ip_hash && l.ip_hash === ligne.ip_hash,
        situationDifferente: differences,
      });
    }
    return sortie.sort((x, y) => String(x.creeLe).localeCompare(String(y.creeLe)));
  }

  async function depannerEtat(corps, ctx) {
    if (!autorise(ctx)) return non(403, 'admin');
    const id = idDepannage(corps);
    if (!id) return non(400, 'id');
    const ligne = await stockage.lire(id);
    if (!ligne) return non(404, 'introuvable');
    return ok({ evaluation: resumeDepannage(ligne), jumelles: await jumellesDe(ligne) });
  }

  // Un lien neuf pour un rôle qui a déjà accepté : son ancien lien ne marche
  // plus, l'e-mail le dit (messageLien, rotation).
  async function envoyerLienNeuf(ligne, role, e) {
    const jeton = nouveauJeton();
    const champs = { [role + '_jeton']: await empreinte(jeton), maj_le: maintenant().toISOString() };
    if (!ligne[role + '_email']) champs[role + '_email'] = e;
    const maj = await majSure(ligne.id, champs);
    const msg = messageLien({ lang: ligne.lang, liens: [{ ...entreeLien(maj, role), url: lienDe(maj, jeton) }], rotation: true });
    await courriel.envoyer({ a: e, sujet: msg.sujet, html: msg.html, texte: msg.texte, lang: ligne.lang });
    await compter('lien_envoye');
    return maj;
  }

  // Les réponses d'un rôle d'une jumelle passent dans l'évaluation à
  // dépanner, au rôle de la même personne (les deux prénoms doivent être
  // les mêmes, à leur place ou échangés : `roleSource` dit lequel). Celles
  // que la jumelle n'a pas gardent la valeur d'ici ; une question que seule
  // la situation d'ici pose reste à répondre : la personne reçoit alors un
  // lien pour la finir (`envoyerLien`). Fini dès que tout y est et qu'une
  // adresse est connue ; payé, le rapport part par le déclencheur de la
  // base. La jumelle ne prévient plus personne ensuite (rappels_off).
  async function depannerRattacher(corps, ctx) {
    if (!autorise(ctx)) return non(403, 'admin');
    const id = idDepannage(corps);
    const source = typeof corps.source === 'string' && UUID.test(corps.source.trim().toLowerCase()) ? corps.source.trim().toLowerCase() : null;
    const role = corps.role === 'a' || corps.role === 'b' ? corps.role : null;
    const roleSource = corps.roleSource === 'a' || corps.roleSource === 'b' ? corps.roleSource : role;
    if (!id || !source || id === source) return non(400, 'id');
    if (!role) return non(400, 'role');
    const [ligne, jumelle] = await Promise.all([stockage.lire(id), stockage.lire(source)]);
    if (!ligne || !jumelle) return non(404, 'introuvable');
    if (estSolo(ligne) || estSolo(jumelle) || estPoint(ligne) || estPoint(jumelle)) return non(400, 'mode');
    if (ligne.lang !== jumelle.lang) return non(409, 'langue');
    const autre = autreRole(role);
    const autreSource = autreRole(roleSource);
    if (!memesPrenoms(ligne[role + '_prenom'], jumelle[roleSource + '_prenom'])
      || !memesPrenoms(ligne[autre + '_prenom'], jumelle[autreSource + '_prenom'])) return non(409, 'prenoms');
    if (!ligne[role + '_consent']) return non(409, 'consentement');
    if (ligne[role + '_fini']) return non(409, 'deja_fini');
    const venues = jumelle[roleSource + '_reponses'] || {};
    if (!Object.keys(venues).length) return non(409, 'source_vide');
    const v = C.valideReponses({ ...(ligne[role + '_reponses'] || {}), ...venues },
      [...new Set([...(ligne[role + '_nn'] || []), ...(jumelle[roleSource + '_nn'] || [])])]);
    if (v.erreur) return non(409, 'source_' + v.erreur);
    const complet = C.complet(ligne.situation, v.reponses);
    const adresse = ligne[role + '_email'] || jumelle[roleSource + '_email'] || null;
    const fini = complet && adresse ? maintenant().toISOString() : null;
    const champs = {
      [role + '_reponses']: v.reponses,
      [role + '_nn']: v.nn,
      [role + '_fini']: fini,
      [role + '_etape']: fini ? 'fini' : complet ? 'email' : etapeDe(ligne.situation, v.reponses),
      maj_le: maintenant().toISOString(),
    };
    if (!ligne[role + '_email'] && adresse) champs[role + '_email'] = adresse;
    let maj = await majSure(ligne.id, champs);
    if (!jumelle.rappels_off) await stockage.maj(jumelle.id, { rappels_off: true });
    await compter('depannage', 'rattacher');
    // Les deux ont fini, rien n'est payé : celui qui attendait est prévenu,
    // comme quand le second finit sur sa page.
    if (fini && estVerrouille(maj) && !maj.paye_le) await avertirPret(maj, autre);
    let lienEnvoye = false;
    if (!fini && corps.envoyerLien === true && adresse && courriel) {
      try {
        maj = await envoyerLienNeuf(maj, role, adresse);
        lienEnvoye = true;
      } catch (err) {
        console.error('[bilan] depannage lien', String(err && err.message || err).slice(0, 200));
      }
    }
    const p = C.progression(maj.situation, v.reponses);
    return ok({
      evaluation: resumeDepannage(maj),
      copiees: Object.keys(venues).length,
      manque: Math.max(0, p.total - p.repondu),
      fini: !!fini,
      lienEnvoye,
    });
  }

  // Un lien neuf pour quelqu'un qui a perdu le sien (ou pour finir après un
  // rattachement), à l'adresse gardée ou à celle donnée.
  async function depannerLien(corps, ctx) {
    if (!autorise(ctx)) return non(403, 'admin');
    const id = idDepannage(corps);
    const role = corps.role === 'a' || corps.role === 'b' ? corps.role : null;
    if (!id) return non(400, 'id');
    if (!role) return non(400, 'role');
    const ligne = await stockage.lire(id);
    if (!ligne) return non(404, 'introuvable');
    if (role === 'b' && estSolo(ligne)) return non(400, 'role');
    if (!ligne[role + '_consent']) return non(409, 'consentement');
    const e = emailPropre(corps.email) || ligne[role + '_email'] || null;
    if (!e) return non(400, 'email');
    if (!courriel) return non(503, 'courriel');
    let maj;
    try {
      maj = await envoyerLienNeuf(ligne, role, e);
    } catch (err) {
      console.error('[bilan] depannage lien', String(err && err.message || err).slice(0, 200));
      return non(502, 'courriel');
    }
    await compter('depannage', 'lien');
    return ok({ evaluation: resumeDepannage(maj), envoye: true });
  }

  // Refaire le rapport d'une évaluation payée et finie des deux côtés : la
  // fabrique (bilan-rapport.yml) le reprend au prochain passage de pg_cron,
  // dans les dix minutes, refait le PDF et renvoie l'e-mail du lien.
  async function depannerRapport(corps, ctx) {
    if (!autorise(ctx)) return non(403, 'admin');
    const id = idDepannage(corps);
    if (!id) return non(400, 'id');
    const ligne = await stockage.lire(id);
    if (!ligne) return non(404, 'introuvable');
    if (!ligne.paye_le) return non(409, 'non_paye');
    if (!estVerrouille(ligne)) return non(409, 'pas_fini');
    const maj = await stockage.maj(ligne.id, {
      rapport_statut: 'a_faire', rapport_essais: 0, rapport_erreur: null, rapport_maj: maintenant().toISOString(),
    });
    await compter('depannage', 'rapport');
    return ok({ evaluation: resumeDepannage(maj) });
  }

  // L'annonce de la sortie du bilan célibataire (24 décembre 2026), à celles
  // et ceux qui avaient laissé leur adresse sur la carte « bientôt », sous une
  // case qui disait « un e-mail le jour où elle sortira ». Une seule fois par
  // adresse, et jamais plus de CELIB_ANNONCES_PAR_JOUR par jour ni au-delà de
  // CELIB_ANNONCES_RESERVE e-mails partis dans la journée tous genres
  // confondus : le plan d'envoi est de cent par jour, et le lien d'un rapport
  // payé doit toujours passer. rgpd_menage() efface l'adresse un mois après.
  // Réservé à la clé de service (bilan/celib-sortie.mjs, workflow
  // bilan-celib-sortie.yml). Ne rend que des nombres.
  async function prevenirCelib(corps, ctx) {
    if (!ctx?.interne) return non(403, 'interne');
    if (!courriel) return non(503, 'courriel');
    let faits = 0;
    let partis = 0;
    try {
      faits = await stockage.compteDuJour(['celib_annonce']);
      partis = await stockage.compteDuJour(ENVOIS_DU_JOUR);
    } catch (e) {
      return non(503, 'compteurs');
    }
    const place = Math.min(CELIB_ANNONCES_PAR_JOUR - faits, CELIB_ANNONCES_RESERVE - partis - faits, 25);
    if (corps.essai === true || place <= 0) return ok({ envoyes: 0, echecs: 0, place: Math.max(0, place), attente: (await stockage.celibAPrevenir(500)).length });
    let envoyes = 0;
    let echecs = 0;
    for (const c of await stockage.celibAPrevenir(place)) {
      if (!(await stockage.celibNotifie(c.id, maintenant().toISOString()))) continue;
      try {
        const m = messageCelibSortie({ lang: c.lang, prix: C.PRIX_CELIB_CENTIMES });
        await courriel.envoyer({ a: c.email, sujet: m.sujet, html: m.html, texte: m.texte, lang: c.lang });
        envoyes++;
        await compter('celib_annonce', c.lang);
      } catch (e) {
        echecs++;
        await stockage.celibNotifie(c.id, null);
        console.error('[bilan] annonce celib', String(e && e.message || e).slice(0, 160));
        if (echecs >= 3) break;
      }
    }
    return ok({ envoyes, echecs, attente: (await stockage.celibAPrevenir(500)).length });
  }

  const ACTIONS = {
    vue, creer, etat, consentir, situation, repondre, resultat, payer, verifier,
    email, pdf, supprimer, lien, retrouver, rappels, envoyer_rapport: envoyerRapport, relancer, inviter,
    apercu_paiement: apercuPaiement, celib, prevenir_celib: prevenirCelib, code_promo: codePromo,
    depanner_etat: depannerEtat, depanner_rattacher: depannerRattacher,
    depanner_lien: depannerLien, depanner_rapport: depannerRapport,
  };

  async function traiter(corps, ctx) {
    if (!corps || typeof corps !== 'object') return non(400, 'corps');
    const action = ACTIONS[corps.action];
    if (!action) return non(400, 'action');
    return action(corps, ctx);
  }

  return { traiter, marquerPaye, marquerRembourse };
}

// Le webhook de Stripe (fonction bilan-stripe). `verifierSignature` est la
// fonction de vérification de signature (stripe.mjs), passée pour garder ce
// fichier sans dépendance.
export async function traiterWebhook({ corps, signature, secret, verifierSignature, marquerPaye, marquerRembourse }) {
  if (!secret) return { statut: 503, json: { erreur: 'secret' } };
  const valide = await verifierSignature(corps, signature, secret);
  if (!valide) return { statut: 400, json: { erreur: 'signature' } };
  let evenement;
  try { evenement = JSON.parse(corps); } catch { return { statut: 400, json: { erreur: 'json' } }; }
  const type = evenement?.type;
  if (type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') {
    const marque = await marquerPaye(evenement.data?.object);
    return { statut: 200, json: { recu: true, marque } };
  }
  if (type === 'charge.refunded' && marquerRembourse) {
    const marque = await marquerRembourse(evenement.data?.object);
    return { statut: 200, json: { recu: true, marque } };
  }
  return { statut: 200, json: { recu: true, ignore: type || null } };
}
