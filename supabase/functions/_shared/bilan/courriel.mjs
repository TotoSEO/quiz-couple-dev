// Les e-mails de l'évaluation de couple, dans la langue du bilan, et leur
// envoi par Resend (la clé RESEND_API_KEY des fonctions Supabase, déjà là pour
// les e-mails de l'ebook, depuis la même famille d'adresses, voir
// EXPEDITEURS) : le lien du rapport, le lien personnel (« recevoir mon lien »,
// « retrouver mon évaluation »), « rapport prêt », le rappel et la reprise.
// Tous passent par la carte commune des e-mails (../emails/carte.mjs), la
// maquette des e-mails du parcours Brevo. JavaScript pur : testé en Node,
// utilisé par la fonction `bilan` (Deno). Les textes `*Solo` servent à une
// évaluation faite seul(e), qui ne s'adresse qu'à la personne qui a répondu.
//
// Un message par adresse, jamais une adresse en copie d'une autre. Le corps
// ne dit rien du contenu du rapport : il peut être lu par-dessus l'épaule,
// sur l'écran verrouillé d'un téléphone.

import { SITE, EDITEUR, remplir, insec, carte, texteCarte } from '../emails/carte.mjs';

export { EDITEUR };

// L'expéditeur dit « résultats » dans la langue du destinataire, plus
// jamais « noreply » (Thomas, 20 octobre 2026 : « ce genre d'email part
// cash dans les spam ») ; la réputation se joue sur le domaine, pas sur la
// partie locale, donc cinq adresses ne coûtent rien chez Resend. Les
// réponses vont à une vraie boîte : le domaine n'a pas de serveur de
// courrier, une réponse à l'adresse d'envoi serait rejetée.
export const EXPEDITEURS = {
  fr: 'Quiz Couple <resultats@quiz-couple.com>',
  en: 'Quiz Couple <results@quiz-couple.com>',
  es: 'Quiz Couple <resultados@quiz-couple.com>',
  de: 'Quiz Couple <ergebnisse@quiz-couple.com>',
  it: 'Quiz Couple <risultati@quiz-couple.com>',
  nl: 'Quiz Couple <resultaten@quiz-couple.com>',
  // En japonais, l'adresse reste en anglais : les services japonais écrivent
  // leurs adresses d'envoi en anglais, et « kekka » en romaji se lirait mal.
  ja: 'Quiz Couple <results@quiz-couple.com>',
};
export const EXPEDITEUR = EXPEDITEURS.fr;
export const REPONDRE_A = 'infoquizcouple@gmail.com';
export function expediteur(lang) { return EXPEDITEURS[lang] || EXPEDITEUR; }

const PAGES = {
  fr: '/evaluation-de-couple/',
  en: '/en/relationship-assessment/',
  es: '/es/evaluacion-de-pareja/',
  de: '/de/beziehungsanalyse/',
  it: '/it/valutazione-di-coppia/',
  nl: '/nl/relatiecheck/',
  ja: '/ja/kankei-shindan/',
};
const PREFIXE_FICHIER = {
  fr: 'evaluation-de-couple',
  en: 'relationship-assessment',
  es: 'evaluacion-de-pareja',
  de: 'beziehungsanalyse',
  it: 'valutazione-di-coppia',
  nl: 'relatiecheck',
  ja: 'kankei-shindan',
};

// « Le point sur ma relation » (le seul(e) depuis le 4 novembre 2026) : ce qui
// change, pour une évaluation de cette formule, dans l'e-mail du rapport
// (`rapport`), le rappel et la reprise (`rappel`), la ligne et la phrase d'un
// lien personnel (`ligne`, `intro`), et le nom du fichier PDF (`fichier`).
// Le reste vient des textes du seul(e).
const TEXTES_POINT = {
  fr: {
    fichier: 'le-point-sur-ma-relation',
    ligne: '{a}, le point sur ma relation',
    intro: 'Voici le lien pour reprendre le point sur votre relation, là où vous en étiez.',
    lienSujet: 'Votre lien pour reprendre le point sur votre relation',
    lienBouton: 'Reprendre mes réponses',
    lienPied: 'Vous recevez ce message parce que cette adresse a été donnée pour le point sur votre relation, sur quiz-couple.com, ou qu\'on a demandé à retrouver ce point avec elle.',
    rapport: {
      sujet: 'Le point sur votre relation : votre rapport, {a}',
      phrase: 'Votre point sur votre relation est terminé. Téléchargez le rapport en PDF, ou lisez-le en ligne.',
      puces: ['**Lisez-le au calme**, à votre rythme', '**Par où commencer ?** Par « L\'essentiel », puis « Votre plan »', '**Votre lien est personnel** : il marche six mois, sur n\'importe quel appareil'],
      note: 'Ce rapport contient vos réponses sur votre relation : il n\'est destiné qu\'à vous.',
    },
    rappel: {
      pied: 'Vous recevez ce message parce que cette adresse a été donnée pour le point sur votre relation, sur quiz-couple.com.',
      arret: 'Ne plus recevoir de message sur ce point',
      sujetRelance: 'Le point sur votre relation vous attend',
      avantRelance: 'Vos réponses sont gardées, le rapport n\'attend plus que vous.',
      titreRelance: 'Votre rapport vous attend',
      p1Relance: 'Vous avez répondu aux 50 questions, et votre rapport est prêt.',
      citation: 'Le plus long est fait. Il ne reste que la lecture !',
      bouton: 'Voir mon rapport',
      puces: ['**L\'état de votre relation**, et ce qui pèse', '**Les signaux à regarder**, et ce qui aide', '**Votre façon d\'aimer**, et ce qui vous retient', '**Trois conversations**, et comment les commencer'],
      sujetRepriseMoi: 'Le point sur votre relation vous attend',
      titreRepriseMoi: 'Votre point vous attend',
      p1RepriseDebut: 'Vos 50 questions vous attendent : vous pouvez commencer quand vous voulez, à votre rythme.',
    },
  },
  en: {
    fichier: 'my-relationship-check-up',
    ligne: '{a}, my relationship check-up',
    intro: 'Here is the link to pick up your relationship check-up, right where you left off.',
    lienSujet: 'Your link to pick up your relationship check-up',
    lienBouton: 'Continue my answers',
    lienPied: 'You\'re receiving this email because this address was given for a relationship check-up on quiz-couple.com, or someone asked to find that check-up with it.',
    rapport: {
      sujet: 'Your relationship check-up: your report, {a}',
      phrase: 'Your relationship check-up is complete. Download the report as a PDF, or read it online.',
      puces: ['**Read it somewhere quiet**, at your own pace', '**Where to start?** With "The essentials", then "Your plan"', '**Your link is personal**: it works for six months, on any device'],
      note: 'This report contains your answers about your relationship: it is meant for you alone.',
    },
    rappel: {
      pied: 'You\'re receiving this email because this address was given for a relationship check-up on quiz-couple.com.',
      arret: 'Stop emails about this check-up',
      sujetRelance: 'Your relationship check-up is waiting for you',
      avantRelance: 'Your answers are saved: the report is just waiting for you.',
      titreRelance: 'Your report is waiting',
      p1Relance: 'You answered the 50 questions, and your report is ready.',
      citation: 'The longest part is done. Now all that\'s left is to read it!',
      bouton: 'See my report',
      puces: ['**Where your relationship stands**, and what weighs on it', '**The signs to watch**, and what helps', '**The way you love**, and what keeps you there', '**Three conversations**, and how to start them'],
      sujetRepriseMoi: 'Your relationship check-up is waiting for you',
      titreRepriseMoi: 'Your check-up is waiting',
      p1RepriseDebut: 'Your 50 questions are waiting: start whenever you like, at your own pace.',
    },
  },
  es: {
    fichier: 'mi-relacion-en-claro',
    ligne: '{a}, Mi relación, en claro',
    intro: 'Aquí tienes el enlace para seguir con «Mi relación, en claro», justo donde lo dejaste.',
    lienSujet: 'Tu enlace para seguir con «Mi relación, en claro»',
    lienBouton: 'Seguir con mis respuestas',
    lienPied: 'Recibes este mensaje porque esta dirección se indicó para «Mi relación, en claro», en quiz-couple.com, o porque alguien pidió recuperar ese balance con ella.',
    rapport: {
      sujet: 'Mi relación, en claro: tu informe, {a}',
      phrase: 'Has terminado «Mi relación, en claro». Descarga el informe en PDF, o léelo en línea.',
      puces: ['**Léelo con calma**, a tu ritmo', '**¿Por dónde empezar?** Por «Lo esencial», y luego «Tu plan»', '**Tu enlace es personal**: funciona seis meses, en cualquier dispositivo'],
      note: 'Este informe contiene tus respuestas sobre tu relación: es solo para ti.',
    },
    rappel: {
      pied: 'Recibes este mensaje porque esta dirección se indicó para «Mi relación, en claro», en quiz-couple.com.',
      arret: 'No recibir más mensajes sobre este balance',
      sujetRelance: 'Tu informe sobre tu relación te espera',
      avantRelance: 'Tus respuestas están guardadas, el informe solo espera a que lo abras.',
      titreRelance: 'Tu informe te espera',
      p1Relance: 'Respondiste a las 50 preguntas, y tu informe está listo.',
      citation: 'Lo más largo ya está hecho. ¡Solo queda leerlo!',
      bouton: 'Ver mi informe',
      puces: ['**Cómo está tu relación**, y lo que pesa', '**Las señales a vigilar**, y lo que ayuda', '**Tu forma de amar**, y lo que te retiene', '**Tres conversaciones**, y cómo empezarlas'],
      sujetRepriseMoi: 'Tus preguntas sobre tu relación te esperan',
      titreRepriseMoi: 'Tus preguntas te esperan',
      p1RepriseDebut: 'Tus 50 preguntas te esperan: puedes empezar cuando quieras, a tu ritmo.',
    },
  },
  de: {
    fichier: 'wo-steht-meine-beziehung',
    ligne: '{a}, Wo steht meine Beziehung?',
    intro: 'Hier ist der Link, um mit „Wo steht meine Beziehung?“ genau da weiterzumachen, wo du aufgehört hast.',
    lienSujet: 'Dein Link für „Wo steht meine Beziehung?“',
    lienBouton: 'Weiter antworten',
    lienPied: 'Du bekommst diese Nachricht, weil diese Adresse für „Wo steht meine Beziehung?“ auf quiz-couple.com angegeben wurde oder jemand damit diesen Check wiederfinden wollte.',
    rapport: {
      sujet: 'Wo steht meine Beziehung? Dein Bericht, {a}',
      phrase: 'Du bist fertig. Lade deinen Bericht als PDF herunter oder lies ihn online.',
      puces: ['**Lies ihn in Ruhe**, in deinem Tempo', '**Wo anfangen?** Mit „Das Wichtigste“, dann „Dein Plan“', '**Dein Link ist persönlich**: Er funktioniert sechs Monate lang, auf jedem Gerät'],
      note: 'Dieser Bericht enthält deine Antworten zu deiner Beziehung: Er ist nur für dich bestimmt.',
    },
    rappel: {
      pied: 'Du bekommst diese Nachricht, weil diese Adresse für „Wo steht meine Beziehung?“ auf quiz-couple.com angegeben wurde.',
      arret: 'Keine Nachrichten mehr zu diesem Check',
      sujetRelance: 'Dein Bericht zu deiner Beziehung wartet auf dich',
      avantRelance: 'Deine Antworten sind gespeichert, der Bericht wartet nur noch auf dich.',
      titreRelance: 'Dein Bericht wartet',
      p1Relance: 'Du hast die 50 Fragen beantwortet, und dein Bericht ist fertig.',
      citation: 'Das Längste ist geschafft. Jetzt fehlt nur noch das Lesen!',
      bouton: 'Meinen Bericht ansehen',
      puces: ['**Wo deine Beziehung steht**, und was sie belastet', '**Die Warnsignale**, und was hilft', '**Wie du liebst**, und was dich hält', '**Drei Gespräche**, und wie du sie anfängst'],
      sujetRepriseMoi: 'Deine Fragen zu deiner Beziehung warten auf dich',
      titreRepriseMoi: 'Deine Fragen warten',
      p1RepriseDebut: 'Deine 50 Fragen warten auf dich: Fang an, wann du willst, in deinem Tempo.',
    },
  },
  it: {
    fichier: 'il-punto-sulla-mia-relazione',
    ligne: '{a}, il punto sulla mia relazione',
    intro: 'Ecco il link per riprendere il punto sulla tua relazione, da dove avevi lasciato.',
    lienSujet: 'Il tuo link per riprendere il punto sulla tua relazione',
    lienBouton: 'Riprendere le mie risposte',
    lienPied: 'Ricevi questo messaggio perché questo indirizzo è stato indicato per il punto sulla tua relazione, su quiz-couple.com, o perché qualcuno ha chiesto di ritrovarlo con esso.',
    rapport: {
      sujet: 'Il punto sulla tua relazione: il tuo report, {a}',
      phrase: 'Hai finito il punto sulla tua relazione. Scarica il report in PDF, o leggilo online.',
      puces: ['**Leggilo con calma**, con i tuoi tempi', '**Da dove cominciare?** Da «L\'essenziale», poi «Il tuo piano»', '**Il tuo link è personale**: funziona sei mesi, su qualsiasi dispositivo'],
      note: 'Questo report contiene le tue risposte sulla tua relazione: è destinato solo a te.',
    },
    rappel: {
      pied: 'Ricevi questo messaggio perché questo indirizzo è stato indicato per il punto sulla tua relazione, su quiz-couple.com.',
      arret: 'Non ricevere più messaggi su questo punto',
      sujetRelance: 'Il punto sulla tua relazione ti aspetta',
      avantRelance: 'Le tue risposte sono salvate, il report aspetta solo te.',
      titreRelance: 'Il tuo report ti aspetta',
      p1Relance: 'Hai risposto alle 50 domande, e il tuo report è pronto.',
      citation: 'La parte più lunga è fatta. Ora resta solo da leggerlo!',
      bouton: 'Vedere il mio report',
      puces: ['**Come sta la tua relazione**, e cosa pesa', '**I segnali da guardare**, e cosa aiuta', '**Il tuo modo di amare**, e cosa ti trattiene', '**Tre conversazioni**, e come cominciarle'],
      sujetRepriseMoi: 'Il punto sulla tua relazione ti aspetta',
      titreRepriseMoi: 'Le tue domande ti aspettano',
      p1RepriseDebut: 'Le tue 50 domande ti aspettano: puoi cominciare quando vuoi, con i tuoi tempi.',
    },
  },
  nl: {
    fichier: 'waar-staat-mijn-relatie',
    ligne: '{a}, Waar staat mijn relatie?',
    intro: 'Hier is de link om verder te gaan met ‘Waar staat mijn relatie?’, precies waar je gebleven was.',
    lienSujet: 'Je link om verder te gaan met ‘Waar staat mijn relatie?’',
    lienBouton: 'Verder met mijn antwoorden',
    lienPied: 'Je krijgt dit bericht omdat dit adres is opgegeven voor ‘Waar staat mijn relatie?’ op quiz-couple.com, of omdat iemand die check met dit adres wilde terugvinden.',
    rapport: {
      sujet: 'Waar staat je relatie? Je rapport, {a}',
      phrase: 'Je bent klaar. Download je rapport als pdf, of lees het online.',
      puces: ['**Lees het in alle rust**, in je eigen tempo', '**Waar begin je?** Bij ‘Het belangrijkste’, daarna ‘Je plan’', '**Je link is persoonlijk**: hij werkt zes maanden, op elk apparaat'],
      note: 'Dit rapport bevat je antwoorden over je relatie: het is alleen voor jou bedoeld.',
    },
    rappel: {
      pied: 'Je krijgt dit bericht omdat dit adres is opgegeven voor ‘Waar staat mijn relatie?’ op quiz-couple.com.',
      arret: 'Geen berichten meer over deze check',
      sujetRelance: 'Je rapport over je relatie wacht op je',
      avantRelance: 'Je antwoorden zijn bewaard, het rapport wacht alleen nog op jou.',
      titreRelance: 'Je rapport wacht op je',
      p1Relance: 'Je hebt de 50 vragen beantwoord, en je rapport is klaar.',
      citation: 'Het langste deel is gedaan. Nu hoef je het alleen nog te lezen!',
      bouton: 'Bekijk mijn rapport',
      puces: ['**Hoe je relatie ervoor staat**, en wat zwaar weegt', '**De signalen om op te letten**, en wat helpt', '**Hoe je liefhebt**, en wat je vasthoudt', '**Drie gesprekken**, en hoe je ze begint'],
      sujetRepriseMoi: 'Je vragen over je relatie wachten op je',
      titreRepriseMoi: 'Je vragen wachten op je',
      p1RepriseDebut: 'Je 50 vragen wachten op je: begin wanneer je wilt, in je eigen tempo.',
    },
  },
  // Le japonais : le nom du point, 「ひとりで受ける関係診断」, tel que la page
  // l'écrit (ja/bilan-point.json), et les noms de ses chapitres
  // (「まとめ」「これからの話し合い」).
  ja: {
    fichier: 'hitori-kankei-shindan',
    ligne: '{a}さん（ひとりで受ける関係診断）',
    intro: 'ひとりで受ける関係診断を、止めたところから再開するためのリンクです。',
    lienSujet: 'ひとりで受ける関係診断を再開するためのリンク',
    lienBouton: '続きから答える',
    lienPied: 'quiz-couple.comの「ひとりで受ける関係診断」でこのアドレスが入力されたか、このアドレスで診断を探すご依頼があったため、このメールをお送りしています。',
    rapport: {
      sujet: '{a}さんの「ひとりで受ける関係診断」のレポートです',
      phrase: '診断が終わりました。レポートはPDFでダウンロードするか、オンラインで読めます。',
      puces: ['**落ち着ける場所で**、自分のペースで読んでください', '**どこから読む？** 「まとめ」から読んで、次に「これからの話し合い」へ', '**このリンクはあなた専用です**。6か月間、どの端末からでも開けます'],
      note: 'このレポートには、関係についてのあなたの回答が載っています。あなただけのためのものです。',
    },
    rappel: {
      pied: 'quiz-couple.comの「ひとりで受ける関係診断」でこのアドレスが入力されたため、このメールをお送りしています。',
      arret: 'この診断についてのメールを受け取らない',
      sujetRelance: 'ひとりで受ける関係診断のレポートができあがっています',
      avantRelance: '回答は保存されています。あとはレポートを読むだけです。',
      titreRelance: 'レポートはできあがっています',
      p1Relance: '50問の回答が終わり、レポートができあがっています。',
      citation: 'いちばん時間のかかるところは終わりました。あとは読むだけです！',
      bouton: 'レポートを見る',
      puces: ['**関係のいまの状態**と、負担になっていること', '**気をつけたいサイン**と、支えになること', '**あなたの愛し方**と、この関係にとどまる理由', '**3つの話し合い**と、その切り出し方'],
      sujetRepriseMoi: 'ひとりで受ける関係診断は、途中から再開できます',
      titreRepriseMoi: '続きから再開できます',
      p1RepriseDebut: '50問は、いつでも好きなときに、自分のペースで始められます。',
    },
  },
};
const textesPoint = (lang) => TEXTES_POINT[lang] || TEXTES_POINT.fr;

// Le bilan célibataire (24 décembre 2026) : les mêmes pièces que le point
// (l'e-mail du rapport et le lien personnel), sans rappel ni reprise, plus
// l'annonce unique à celles et ceux qui avaient demandé à être prévenus le
// jour de sa sortie (`annonce`, messageCelibSortie).
const PAGES_CELIB = {
  fr: '/bilan-celibataire/',
  en: '/en/singles-check-up/',
  es: '/es/evaluacion-para-solteros/',
  de: '/de/single-analyse/',
  it: '/it/valutazione-per-single/',
  nl: '/nl/singlecheck/',
  ja: '/ja/single-renai-shindan/',
};
const TEXTES_CELIB = {
  fr: {
    fichier: 'bilan-celibataire',
    ligne: '{a}, le bilan célibataire',
    intro: 'Voici le lien pour reprendre votre bilan célibataire, là où vous en étiez.',
    lienSujet: 'Votre lien pour reprendre votre bilan célibataire',
    lienBouton: 'Reprendre mes réponses',
    lienPied: 'Vous recevez ce message parce que cette adresse a été donnée pour un bilan célibataire, sur quiz-couple.com, ou qu\'on a demandé à retrouver ce bilan avec elle.',
    rapport: {
      sujet: 'Votre bilan célibataire : votre rapport, {a}',
      phrase: 'Votre bilan est terminé. Téléchargez le rapport en PDF, ou lisez-le en ligne.',
      puces: ['**Lisez-le au calme**, à votre rythme', '**Par où commencer ?** Par « L\'essentiel », puis « Votre plan sur 30 jours »', '**Votre lien est personnel** : il marche six mois, sur n\'importe quel appareil'],
      note: 'Ce rapport contient vos réponses : il n\'est destiné qu\'à vous.',
    },
    annonce: {
      sujet: 'Le bilan célibataire est sorti',
      avant: 'Vous aviez demandé à être prévenu(e) : le voilà.',
      titre: 'Le bilan célibataire est sorti',
      phrase: 'Vous nous aviez laissé votre adresse pour le savoir. On l\'a écrit à partir de vos réponses et de celles de 1 500 autres célibataires.',
      puces: ['**La personne qui vous correspond**, et comment la reconnaître', '**Ce qui vous freine**, et ce qui aide', '**Des messages** prêts à envoyer', '**Un plan sur 30 jours**, une chose par semaine'],
      bouton: 'Voir le bilan',
      note: '40 questions gratuites, environ 10 minutes. Le rapport coûte {prix}, à régler à la fin si vous le voulez.',
      pied: 'Vous recevez ce message parce que vous aviez demandé à être prévenu(e) de la sortie du bilan célibataire, sur quiz-couple.com. C\'est le seul message : votre adresse sera effacée de cette liste dans un mois.',
    },
  },
  en: {
    fichier: 'singles-check-up',
    ligne: '{a}, the Singles Check-Up',
    intro: 'Here is the link to pick up your Singles Check-Up where you left off.',
    lienSujet: 'Your link to pick up your Singles Check-Up',
    lienBouton: 'Back to my answers',
    lienPied: 'You are getting this message because this address was given for a Singles Check-Up on quiz-couple.com, or was used to find it again.',
    rapport: {
      sujet: 'Your Singles Check-Up: your report, {a}',
      phrase: 'Your check-up is complete. Download the report as a PDF, or read it online.',
      puces: ['**Read it in a quiet moment**, at your own pace', '**Where to start?** With "The essentials", then "Your 30-day plan"', '**Your link is personal**: it works for six months, on any device'],
      note: 'This report contains your answers: it is meant for you only.',
    },
    annonce: {
      sujet: 'The Singles Check-Up is out',
      avant: 'You asked us to let you know: here it is.',
      titre: 'The Singles Check-Up is out',
      phrase: 'You left us your address so we could tell you. We wrote it from your answers and those of 1,500 other singles.',
      puces: ['**The person who suits you**, and how to recognize them', '**What holds you back**, and what helps', '**Messages** ready to send', '**A 30-day plan**, one thing a week'],
      bouton: 'See the check-up',
      note: '40 free questions, about 10 minutes. The report costs {prix}, to pay at the end if you want it.',
      pied: 'You are getting this message because you asked to be told when the Singles Check-Up came out, on quiz-couple.com. This is the only message: your address will be deleted from this list in a month.',
    },
  },
  es: {
    fichier: 'evaluacion-para-solteros',
    ligne: '{a}, la evaluación para solteros',
    intro: 'Aquí tienes el enlace para retomar tu evaluación para solteros donde la dejaste.',
    lienSujet: 'Tu enlace para retomar tu evaluación para solteros',
    lienBouton: 'Volver a mis respuestas',
    lienPied: 'Recibes este mensaje porque se dio esta dirección para una evaluación para solteros en quiz-couple.com, o porque se pidió recuperarla con ella.',
    rapport: {
      sujet: 'Tu evaluación para solteros: tu informe, {a}',
      phrase: 'Tu evaluación está terminada. Descarga el informe en PDF o léelo en línea.',
      puces: ['**Léelo con calma**, a tu ritmo', '**¿Por dónde empezar?** Por «Lo esencial» y luego «Tu plan de 30 días»', '**Tu enlace es personal**: funciona seis meses, en cualquier dispositivo'],
      note: 'Este informe contiene tus respuestas: es solo para ti.',
    },
    annonce: {
      sujet: 'Ya está aquí la evaluación para solteros',
      avant: 'Nos pediste que te avisáramos: aquí está.',
      titre: 'Ya está aquí la evaluación para solteros',
      phrase: 'Nos dejaste tu dirección para saberlo. La hemos escrito a partir de tus respuestas y de las de otras 1500 personas sin pareja.',
      puces: ['**La persona que va contigo**, y cómo reconocerla', '**Lo que te frena**, y lo que ayuda', '**Mensajes** listos para enviar', '**Un plan de 30 días**, una cosa por semana'],
      bouton: 'Ver la evaluación',
      note: '40 preguntas gratis, unos 10 minutos. El informe se paga al final, solo si lo quieres.',
      pied: 'Recibes este mensaje porque pediste que te avisáramos de la salida de la evaluación para solteros en quiz-couple.com. Es el único mensaje: tu dirección se borrará de esta lista dentro de un mes.',
    },
  },
  de: {
    fichier: 'single-analyse',
    ligne: '{a}, die Single-Analyse',
    intro: 'Hier ist der Link, mit dem du deine Single-Analyse dort fortsetzt, wo du aufgehört hast.',
    lienSujet: 'Dein Link zu deiner Single-Analyse',
    lienBouton: 'Zurück zu meinen Antworten',
    lienPied: 'Du bekommst diese Nachricht, weil diese Adresse auf quiz-couple.com für eine Single-Analyse angegeben wurde oder jemand sie damit wiederfinden wollte.',
    rapport: {
      sujet: 'Deine Single-Analyse: dein Bericht, {a}',
      phrase: 'Deine Analyse ist fertig. Lade den Bericht als PDF herunter oder lies ihn online.',
      puces: ['**Lies ihn in Ruhe**, in deinem Tempo', '**Wo anfangen?** Bei „Das Wichtigste“, dann „Dein Plan für 30 Tage“', '**Dein Link ist persönlich**: Er funktioniert sechs Monate, auf jedem Gerät'],
      note: 'Dieser Bericht enthält deine Antworten: Er ist nur für dich.',
    },
    annonce: {
      sujet: 'Die Single-Analyse ist da',
      avant: 'Du wolltest Bescheid bekommen: Hier ist sie.',
      titre: 'Die Single-Analyse ist da',
      phrase: 'Du hast uns deine Adresse dafür dagelassen. Wir haben die Analyse aus deinen Antworten und denen von 1.500 anderen Singles geschrieben.',
      puces: ['**Der Mensch, der zu dir passt**, und woran du ihn erkennst', '**Was dich bremst**, und was hilft', '**Nachrichten**, die du so schicken kannst', '**Ein Plan für 30 Tage**, eine Sache pro Woche'],
      bouton: 'Zur Analyse',
      note: '40 kostenlose Fragen, etwa 10 Minuten. Der Bericht kostet {prix} und wird am Ende bezahlt, wenn du ihn möchtest.',
      pied: 'Du bekommst diese Nachricht, weil du auf quiz-couple.com Bescheid haben wolltest, wenn die Single-Analyse erscheint. Es ist die einzige Nachricht: Deine Adresse wird in einem Monat aus dieser Liste gelöscht.',
    },
  },
  it: {
    fichier: 'valutazione-per-single',
    ligne: '{a}, la valutazione per single',
    intro: 'Ecco il link per riprendere la tua valutazione per single da dove l\'avevi lasciata.',
    lienSujet: 'Il tuo link per riprendere la valutazione per single',
    lienBouton: 'Torna alle mie risposte',
    lienPied: 'Ricevi questo messaggio perché questo indirizzo è stato dato per una valutazione per single su quiz-couple.com, o perché qualcuno ha chiesto di ritrovarla.',
    rapport: {
      sujet: 'La tua valutazione per single: il tuo report, {a}',
      phrase: 'La tua valutazione è finita. Scarica il report in PDF o leggilo online.',
      puces: ['**Leggilo con calma**, al tuo ritmo', '**Da dove cominciare?** Da «L\'essenziale», poi «Il tuo piano di 30 giorni»', '**Il tuo link è personale**: funziona per sei mesi, su qualsiasi dispositivo'],
      note: 'Questo report contiene le tue risposte: è solo per te.',
    },
    annonce: {
      sujet: 'La valutazione per single è uscita',
      avant: 'Ci avevi chiesto di avvisarti: eccola.',
      titre: 'La valutazione per single è uscita',
      phrase: 'Ci avevi lasciato il tuo indirizzo per saperlo. L\'abbiamo scritta partendo dalle tue risposte e da quelle di altri 1.500 single.',
      puces: ['**La persona adatta a te**, e come riconoscerla', '**Cosa ti frena**, e cosa aiuta', '**Messaggi** pronti da inviare', '**Un piano di 30 giorni**, una cosa a settimana'],
      bouton: 'Vedi la valutazione',
      note: '40 domande gratuite, circa 10 minuti. Il report costa {prix}, da pagare alla fine se lo vuoi.',
      pied: 'Ricevi questo messaggio perché avevi chiesto di essere avvisato/a dell\'uscita della valutazione per single su quiz-couple.com. È l\'unico messaggio: il tuo indirizzo sarà cancellato da questa lista tra un mese.',
    },
  },
  nl: {
    fichier: 'singlecheck',
    ligne: '{a}, de singlecheck',
    intro: 'Hier is de link om je singlecheck verder te doen waar je was gebleven.',
    lienSujet: 'Je link om je singlecheck verder te doen',
    lienBouton: 'Terug naar mijn antwoorden',
    lienPied: 'Je krijgt dit bericht omdat dit adres is opgegeven voor een singlecheck op quiz-couple.com, of omdat iemand die ermee wilde terugvinden.',
    rapport: {
      sujet: 'Je singlecheck: je rapport, {a}',
      phrase: 'Je check is klaar. Download het rapport als pdf, of lees het online.',
      puces: ['**Lees het rustig**, in je eigen tempo', '**Waar begin je?** Bij ‘Het belangrijkste’, daarna ‘Je plan voor 30 dagen’', '**Je link is persoonlijk**: hij werkt zes maanden, op elk apparaat'],
      note: 'In dit rapport staan je antwoorden: het is alleen voor jou.',
    },
    annonce: {
      sujet: 'De singlecheck is er',
      avant: 'Je wilde het weten: hier is hij.',
      titre: 'De singlecheck is er',
      phrase: 'Je hebt je adres achtergelaten zodat we het je konden laten weten. We schreven hem op basis van jouw antwoorden en die van 1.500 andere singles.',
      puces: ['**De persoon die bij je past**, en hoe je die herkent', '**Wat je tegenhoudt**, en wat helpt', '**Berichten** die je zo kunt sturen', '**Een plan van 30 dagen**, één ding per week'],
      bouton: 'Naar de singlecheck',
      note: '40 gratis vragen, ongeveer 10 minuten. Het rapport kost {prix}, te betalen aan het eind als je het wilt.',
      pied: 'Je krijgt dit bericht omdat je op quiz-couple.com wilde weten wanneer de singlecheck uitkwam. Dit is het enige bericht: je adres wordt over een maand van deze lijst verwijderd.',
    },
  },
  ja: {
    fichier: 'single-renai-shindan',
    ligne: '{a}さんのシングル恋愛診断',
    intro: 'シングル恋愛診断を途中から再開するためのリンクです。',
    lienSujet: 'シングル恋愛診断を再開するためのリンク',
    lienBouton: '回答にもどる',
    lienPied: 'quiz-couple.comのシングル恋愛診断でこのメールアドレスが入力されたか、このアドレスで診断を探す申し込みがあったため、このメールをお送りしています。',
    rapport: {
      sujet: 'シングル恋愛診断：{a}さんのレポート',
      phrase: '診断が終わりました。レポートをPDFでダウンロードするか、オンラインでお読みください。',
      puces: ['**落ち着いた時間に**、自分のペースで', '**どこから読む？** まず「まとめ」、次に「30日間のプラン」', '**あなた専用のリンクです**：6か月間、どの端末でも開けます'],
      note: 'このレポートにはあなたの回答が含まれています。あなただけのものです。',
    },
    annonce: {
      sujet: 'シングル恋愛診断ができました',
      avant: 'お知らせをご希望いただいていた診断です。',
      titre: 'シングル恋愛診断ができました',
      phrase: '公開のお知らせのためにメールアドレスをいただいていました。あなたと、ほかの約1500人のシングルの方の声をもとに作りました。',
      puces: ['**あなたに合う相手**と、その見分け方', '**恋を止めているもの**と、その対策', '**そのまま送れるメッセージ**', '**30日間のプラン**：1週間にひとつだけ'],
      bouton: '診断を見る',
      note: '40問、約10分。質問は無料です。レポートは{prix}で、希望する方だけ最後にお支払いいただきます。',
      pied: 'quiz-couple.comで、シングル恋愛診断の公開のお知らせを希望されたため、このメールをお送りしています。お知らせはこの1通だけで、メールアドレスは1か月後にこのリストから削除されます。',
    },
  },
};
const textesCelib = (lang) => TEXTES_CELIB[lang] || TEXTES_CELIB.fr;
// Les textes d'une formule à part (le point, le bilan célibataire), ou null
// pour l'évaluation de couple.
const textesFormule = (formule, lang) => (formule === 'point' ? textesPoint(lang) : formule === 'celib' ? textesCelib(lang) : null);

// Les conditions générales de vente, par langue : le lien part dans l'e-mail du
// rapport, avec la confirmation de la renonciation à la rétractation.
export const CGV = {
  fr: '/conditions-generales-de-vente/',
  en: '/en/terms-of-sale/',
  es: '/es/condiciones-generales-de-venta/',
  de: '/de/agb/',
  it: '/it/condizioni-generali-di-vendita/',
  nl: '/nl/algemene-voorwaarden/',
  ja: '/ja/riyo-kiyaku/',
};
// L'e-mail du lien du rapport, dans la carte commune depuis le 24 octobre
// 2026 (Thomas : « tu peux redesigner comme pour les mails marketing les
// mails d'envois de pdf et tout aussi ? comme ça on uniformise les mails ») :
// un titre, une phrase, trois coches pour bien le lire, le bouton du PDF et
// le lien pour le lire en ligne. Le pied garde la confirmation légale.
const TEXTES = {
  fr: {
    sujet: 'Votre évaluation de couple : le rapport de {a} et {b}',
    sujetSolo: 'Votre évaluation de couple : votre rapport, {a}',
    avant: 'Votre rapport est prêt : téléchargez-le en PDF ou lisez-le en ligne.',
    titre: 'Votre rapport est prêt',
    phrase: 'L\'évaluation de {a} et {b} est terminée. Téléchargez le rapport en PDF, ou lisez-le en ligne.',
    phraseSolo: 'Votre évaluation est terminée. Téléchargez le rapport en PDF, ou lisez-le en ligne.',
    puces: ['**Lisez-le chacun de votre côté**, puis parlez-en ensemble', '**Par où commencer ?** Par la partie « Vos quatre prochaines conversations »', '**Votre lien est personnel** : il marche six mois, sur n\'importe quel appareil'],
    pucesSolo: ['**Lisez-le au calme**, à votre rythme', '**Par où commencer ?** Par la partie « Vos quatre prochaines conversations »', '**Votre lien est personnel** : il marche six mois, sur n\'importe quel appareil'],
    bouton: 'Télécharger le rapport (PDF)',
    enLigne: 'Le lire en ligne',
    note: 'Ce rapport contient vos réponses à tous les deux : gardez-le pour vous deux.',
    noteSolo: 'Ce rapport contient vos réponses et ce que vous pensez de votre relation : il n\'est destiné qu\'à vous.',
    aide: 'Une question, ou un souci avec le téléchargement ? Répondez simplement à ce message.',
    pied: 'Vous recevez ce message parce que cette adresse a été donnée pour recevoir ce rapport. Nous ne vous écrirons pas d\'autre message.',
    legal: 'Avant de payer, l\'acheteur a demandé que ce rapport soit fourni dès qu\'il est prêt, sans attendre la fin du délai de rétractation, et a reconnu que son droit de rétractation prend fin à sa fourniture. Ce message en est la confirmation : le rapport est fourni. TVA non applicable, art. 293 B du CGI. Conditions de vente : {cgv}',
  },
  en: {
    sujet: 'Your relationship assessment: the report for {a} and {b}',
    sujetSolo: 'Your relationship assessment: your report, {a}',
    avant: 'Your report is ready: download it as a PDF or read it online.',
    titre: 'Your report is ready',
    phrase: 'The assessment for {a} and {b} is complete. Download the report as a PDF, or read it online.',
    phraseSolo: 'Your assessment is complete. Download the report as a PDF, or read it online.',
    puces: ['**Read it separately first**, then talk it through together', '**Where to start?** With the part called "Your next four conversations"', '**Your link is personal**: it works for six months, on any device'],
    pucesSolo: ['**Read it somewhere quiet**, at your own pace', '**Where to start?** With the part called "Your next four conversations"', '**Your link is personal**: it works for six months, on any device'],
    bouton: 'Download the report (PDF)',
    enLigne: 'Read it online',
    note: 'This report contains both of your answers, so keep it between the two of you.',
    noteSolo: 'This report contains your answers and what you think of your relationship: it is meant for you alone.',
    aide: 'Any questions, or a problem with the download? Just reply to this email.',
    pied: 'You\'re receiving this email because this address was given to receive this report. We won\'t send you anything else.',
    legal: 'Before paying, the buyer asked for this report to be provided as soon as it was ready, without waiting for the end of the withdrawal period, and acknowledged that their right of withdrawal ends when it is provided. This message is that confirmation: the report is provided. VAT not applicable, art. 293 B of the French tax code. Terms of sale: {cgv}',
  },
  es: {
    sujet: 'Vuestra evaluación de pareja: el informe de {a} y {b}',
    sujetSolo: 'Tu evaluación de pareja: tu informe, {a}',
    avant: 'Vuestro informe está listo: descargadlo en PDF o leedlo en línea.',
    avantSolo: 'Tu informe está listo: descárgalo en PDF o léelo en línea.',
    titre: 'Vuestro informe está listo',
    titreSolo: 'Tu informe está listo',
    phrase: 'La evaluación de {a} y {b} está terminada. Descargad el informe en PDF, o leedlo en línea.',
    phraseSolo: 'Tu evaluación está terminada. Descarga el informe en PDF, o léelo en línea.',
    puces: ['**Leedlo cada uno por su lado**, y luego habladlo juntos', '**¿Por dónde empezar?** Por la parte «Vuestras cuatro próximas conversaciones»', '**Vuestro enlace es personal**: funciona seis meses, en cualquier dispositivo'],
    pucesSolo: ['**Léelo con calma**, a tu ritmo', '**¿Por dónde empezar?** Por la parte «Vuestras cuatro próximas conversaciones»', '**Tu enlace es personal**: funciona seis meses, en cualquier dispositivo'],
    bouton: 'Descargar el informe (PDF)',
    enLigne: 'Leerlo en línea',
    note: 'Este informe contiene las respuestas de los dos: guardadlo para vosotros.',
    noteSolo: 'Este informe contiene tus respuestas y lo que piensas de tu relación: es solo para ti.',
    aide: '¿Alguna pregunta o algún problema con la descarga? Basta con responder a este mensaje.',
    pied: 'Recibes este mensaje porque esta dirección se indicó para recibir este informe. No te enviaremos ningún otro mensaje.',
    legal: 'Antes de pagar, el comprador pidió que este informe se entregara en cuanto estuviera listo, sin esperar al final del plazo de desistimiento, y reconoció que su derecho de desistimiento termina con la entrega. Este mensaje es esa confirmación: el informe está entregado. IVA no aplicable, art. 293 B del CGI francés. Condiciones de venta: {cgv}',
  },
  de: {
    sujet: 'Eure Beziehungsanalyse: der Bericht von {a} und {b}',
    sujetSolo: 'Deine Beziehungsanalyse: dein Bericht, {a}',
    avant: 'Euer Bericht ist fertig: Ladet ihn als PDF herunter oder lest ihn online.',
    avantSolo: 'Dein Bericht ist fertig: Lade ihn als PDF herunter oder lies ihn online.',
    titre: 'Euer Bericht ist fertig',
    titreSolo: 'Dein Bericht ist fertig',
    phrase: 'Die Beziehungsanalyse von {a} und {b} ist abgeschlossen. Ladet den Bericht als PDF herunter oder lest ihn online.',
    phraseSolo: 'Deine Beziehungsanalyse ist abgeschlossen. Lade den Bericht als PDF herunter oder lies ihn online.',
    puces: ['**Lest ihn zuerst jeder für sich**, dann sprecht gemeinsam darüber', '**Wo anfangen?** Mit dem Teil „Eure nächsten vier Gespräche“', '**Euer Link ist persönlich**: Er funktioniert sechs Monate lang, auf jedem Gerät'],
    pucesSolo: ['**Lies ihn in Ruhe**, in deinem Tempo', '**Wo anfangen?** Mit dem Teil „Eure nächsten vier Gespräche“', '**Dein Link ist persönlich**: Er funktioniert sechs Monate lang, auf jedem Gerät'],
    bouton: 'Bericht herunterladen (PDF)',
    enLigne: 'Online lesen',
    note: 'Dieser Bericht enthält eure Antworten, die von euch beiden: Behaltet ihn für euch.',
    noteSolo: 'Dieser Bericht enthält deine Antworten und das, was du über deine Beziehung denkst: Er ist nur für dich bestimmt.',
    aide: 'Eine Frage oder ein Problem beim Herunterladen? Antwortet einfach auf diese Nachricht.',
    aideSolo: 'Eine Frage oder ein Problem beim Herunterladen? Antworte einfach auf diese Nachricht.',
    pied: 'Du bekommst diese Nachricht, weil diese Adresse angegeben wurde, um diesen Bericht zu erhalten. Wir schreiben dir sonst nichts.',
    legal: 'Vor der Zahlung hat der Käufer verlangt, dass dieser Bericht bereitgestellt wird, sobald er fertig ist, ohne das Ende der Widerrufsfrist abzuwarten, und bestätigt, dass sein Widerrufsrecht mit der Bereitstellung erlischt. Diese Nachricht ist diese Bestätigung: Der Bericht ist bereitgestellt. Keine Umsatzsteuer, Art. 293 B des französischen Steuergesetzbuchs (CGI). Verkaufsbedingungen: {cgv}',
  },
  it: {
    sujet: 'La vostra valutazione di coppia: il report di {a} e {b}',
    sujetSolo: 'La tua valutazione di coppia: il tuo report, {a}',
    avant: 'Il vostro report è pronto: scaricatelo in PDF o leggetelo online.',
    avantSolo: 'Il tuo report è pronto: scaricalo in PDF o leggilo online.',
    titre: 'Il vostro report è pronto',
    titreSolo: 'Il tuo report è pronto',
    phrase: 'La valutazione di {a} e {b} è completa. Scaricate il report in PDF, o leggetelo online.',
    phraseSolo: 'La tua valutazione è completa. Scarica il report in PDF, o leggilo online.',
    puces: ['**Leggetelo ognuno per conto suo**, poi parlatene insieme', '**Da dove cominciare?** Dalla parte «Le vostre prossime quattro conversazioni»', '**Il vostro link è personale**: funziona sei mesi, su qualsiasi dispositivo'],
    pucesSolo: ['**Leggilo con calma**, con i tuoi tempi', '**Da dove cominciare?** Dalla parte «Le vostre prossime quattro conversazioni»', '**Il tuo link è personale**: funziona sei mesi, su qualsiasi dispositivo'],
    bouton: 'Scarica il report (PDF)',
    enLigne: 'Leggerlo online',
    note: 'Questo report contiene le risposte di tutti e due: tenetelo per voi.',
    noteSolo: 'Questo report contiene le tue risposte e quello che pensi della tua relazione: è destinato solo a te.',
    aide: 'Una domanda o un problema con il download? Basta rispondere a questo messaggio.',
    pied: 'Ricevi questo messaggio perché questo indirizzo è stato indicato per ricevere questo report. Non ti scriveremo nient\'altro.',
    legal: 'Prima di pagare, l\'acquirente ha chiesto che questo report fosse fornito non appena pronto, senza attendere la fine del periodo di recesso, e ha riconosciuto che il suo diritto di recesso termina con la fornitura. Questo messaggio ne è la conferma: il report è fornito. IVA non applicabile, art. 293 B del CGI francese. Condizioni di vendita: {cgv}',
  },
  nl: {
    sujet: 'Jullie relatiecheck: het rapport van {a} en {b}',
    sujetSolo: 'Je relatiecheck: je rapport, {a}',
    avant: 'Jullie rapport is klaar: download het als pdf of lees het online.',
    avantSolo: 'Je rapport is klaar: download het als pdf of lees het online.',
    titre: 'Jullie rapport is klaar',
    titreSolo: 'Je rapport is klaar',
    phrase: 'De relatiecheck van {a} en {b} is afgerond. Download het rapport als pdf, of lees het online.',
    phraseSolo: 'Je relatiecheck is afgerond. Download het rapport als pdf, of lees het online.',
    puces: ['**Lees het eerst elk apart**, en praat er dan samen over', '**Waar begin je?** Bij het deel ‘Jullie volgende vier gesprekken’', '**Je link is persoonlijk**: hij werkt zes maanden, op elk apparaat'],
    pucesSolo: ['**Lees het in alle rust**, in je eigen tempo', '**Waar begin je?** Bij het deel ‘Jullie volgende vier gesprekken’', '**Je link is persoonlijk**: hij werkt zes maanden, op elk apparaat'],
    bouton: 'Download het rapport (pdf)',
    enLigne: 'Online lezen',
    note: 'Dit rapport bevat de antwoorden van jullie allebei: houd het voor jullie tweeën.',
    noteSolo: 'Dit rapport bevat je antwoorden en wat je van je relatie vindt: het is alleen voor jou bedoeld.',
    aide: 'Een vraag, of een probleem met downloaden? Beantwoord dit bericht gewoon.',
    pied: 'Je krijgt dit bericht omdat dit adres is opgegeven om dit rapport te ontvangen. We sturen je verder niets.',
    legal: 'Voor de betaling heeft de koper gevraagd om dit rapport te krijgen zodra het klaar was, zonder het einde van de herroepingstermijn af te wachten, en erkend dat het herroepingsrecht vervalt zodra het rapport geleverd is. Dit bericht is die bevestiging: het rapport is geleverd. Geen btw van toepassing, art. 293 B van de Franse Code général des impôts. Algemene voorwaarden: {cgv}',
  },
  // Le japonais : la confirmation légale reprend les mots de la case cochée
  // avant de payer et des conditions de vente japonaises (ja/bilan.json,
  // paywall.renonciation ; ja/cgv.json, articles 5 et 2).
  ja: {
    sujet: '{a}さんと{b}さんの関係診断レポートができました',
    sujetSolo: '{a}さんの関係診断レポートができました',
    avant: 'レポートができました。PDFでダウンロードするか、オンラインで読めます。',
    titre: 'レポートができました',
    phrase: '{a}さんと{b}さんの関係診断が終わりました。レポートはPDFでダウンロードするか、オンラインで読めます。',
    phraseSolo: '関係診断が終わりました。レポートはPDFでダウンロードするか、オンラインで読めます。',
    puces: ['**まずはひとりずつ読んで**、それからふたりで話してみてください', '**どこから読む？** 「次に話したい4つのテーマ」の章がおすすめです', '**このリンクはあなた専用です**。6か月間、どの端末からでも開けます'],
    pucesSolo: ['**落ち着ける場所で**、自分のペースで読んでください', '**どこから読む？** 「次に話したい4つのテーマ」の章がおすすめです', '**このリンクはあなた専用です**。6か月間、どの端末からでも開けます'],
    bouton: 'レポートをダウンロード（PDF）',
    enLigne: 'オンラインで読む',
    note: 'このレポートには、ふたりの回答が載っています。ふたりだけで読んでください。',
    noteSolo: 'このレポートには、あなたの回答と、関係についてのあなたの考えが載っています。あなただけのためのものです。',
    aide: 'ご質問や、ダウンロードがうまくいかないときは、このメールにそのまま返信してください。',
    pied: 'レポートを受け取るアドレスとして入力されたため、このメールをお送りしています。これ以外のメールはお送りしません。',
    legal: 'お支払いの前に、購入者は、14日間の撤回期間が終わるのを待たずに、レポートができしだい提供を受けることを求め、レポートが提供された時点で撤回する権利が終わることを認めました。このメールはその確認です。レポートは、これをもって提供されました。フランス一般税法典第293条Bにより、付加価値税は課税されません。利用規約・特定商取引法に基づく表記：{cgv}',
  },
};

// L'e-mail qui apporte un lien personnel : à la demande (« Recevoir mon lien
// par e-mail ») ou pour retrouver une évaluation dont on a perdu le lien
// (19 octobre 2026, Thomas : « si quelqu'un ferme l'onglet par erreur et qu'il
// n'a pas eu le temps de copier son lien, on fait comment ? »). Trois formes :
// un lien, plusieurs (une carte par évaluation), aucun (l'adresse ne porte
// aucune évaluation, et l'e-mail dit où chercher).
const TEXTES_LIEN = {
  fr: {
    sujet: 'Votre lien pour reprendre votre évaluation de couple',
    sujetPlusieurs: 'Vos liens pour reprendre vos évaluations de couple',
    sujetAucun: 'Aucune évaluation de couple avec cette adresse',
    avant: 'Gardez ce message : ce lien rouvre vos réponses, là où vous en étiez.',
    avantPlusieurs: 'Gardez ce message : ces liens rouvrent vos réponses, là où vous en étiez.',
    avantAucun: 'Aucune évaluation de couple n\'est liée à cette adresse : voici où chercher.',
    titre: 'Votre lien personnel',
    titrePlusieurs: 'Vos liens personnels',
    titreAucun: 'Aucune évaluation à cette adresse',
    intro: 'Voici le lien pour reprendre l\'évaluation de couple de {a} et {b}, là où vous en étiez.',
    introPlusieurs: 'Voici vos liens pour reprendre vos évaluations de couple, là où vous en étiez.',
    aucun: 'Aucune évaluation de couple n\'est liée à cette adresse e-mail. Il y a deux possibilités :',
    puces: ['**Gardez ce message** : ce lien est la clé de vos réponses', '**Ne le donnez à personne** : il ouvre vos réponses sans mot de passe', '**Il marche sur n\'importe quel appareil** : téléphone, ordinateur ou tablette'],
    pucesPlusieurs: ['**Gardez ce message** : ces liens sont la clé de vos réponses', '**Ne les donnez à personne** : ils ouvrent vos réponses sans mot de passe', '**Ils marchent sur n\'importe quel appareil** : téléphone, ordinateur ou tablette'],
    pucesAucun: ['**Une autre adresse** : l\'évaluation a peut-être été faite avec une autre adresse e-mail', '**Sans adresse** : elle reste ouverte sur le téléphone où vous avez répondu, en revenant sur la page de l\'évaluation'],
    ligne: '{a} et {b}',
    ligneSolo: '{a}, seul(e)',
    bouton: 'Reprendre mon évaluation',
    boutonAucun: 'Aller à l\'évaluation de couple',
    nouveau: 'Si vous aviez déjà un lien pour cette évaluation, c\'est celui-ci qui compte désormais : l\'ancien ne fonctionne plus.',
    nouveauPlusieurs: 'Si vous aviez déjà des liens pour ces évaluations, ce sont ceux-ci qui comptent désormais : les anciens ne fonctionnent plus.',
    pied: 'Vous recevez ce message parce que cette adresse a été donnée pour une évaluation de couple sur quiz-couple.com, ou qu\'on a demandé à retrouver une évaluation avec elle.',
  },
  en: {
    sujet: 'Your link to pick up your relationship assessment',
    sujetPlusieurs: 'Your links to pick up your relationship assessments',
    sujetAucun: 'No relationship assessment found for this address',
    avant: 'Keep this email: this link reopens your answers, right where you left off.',
    avantPlusieurs: 'Keep this email: these links reopen your answers, right where you left off.',
    avantAucun: 'No relationship assessment is linked to this address: here is where to look.',
    titre: 'Your personal link',
    titrePlusieurs: 'Your personal links',
    titreAucun: 'No assessment for this address',
    intro: 'Here is the link to pick up the relationship assessment for {a} and {b}, right where you left off.',
    introPlusieurs: 'Here are your links to pick up your relationship assessments, right where you left off.',
    aucun: 'No relationship assessment is linked to this email address. There are two possibilities:',
    puces: ['**Keep this email**: this link is the key to your answers', '**Don\'t give it to anyone**: it opens your answers without a password', '**It works on any device**: phone, computer or tablet'],
    pucesPlusieurs: ['**Keep this email**: these links are the key to your answers', '**Don\'t give them to anyone**: they open your answers without a password', '**They work on any device**: phone, computer or tablet'],
    pucesAucun: ['**Another address**: the assessment may have been done with a different email address', '**No address at all**: it stays open on the phone you answered from, when you go back to the assessment page'],
    ligne: '{a} and {b}',
    ligneSolo: '{a}, on your own',
    bouton: 'Pick up my assessment',
    boutonAucun: 'Go to the relationship assessment',
    nouveau: 'If you already had a link for this assessment, this one now replaces it: the old one no longer works.',
    nouveauPlusieurs: 'If you already had links for these assessments, these ones now replace them: the old ones no longer work.',
    pied: 'You\'re receiving this email because this address was given for a relationship assessment on quiz-couple.com, or someone asked to find an assessment with it.',
  },
  es: {
    sujet: 'Tu enlace para retomar tu evaluación de pareja',
    sujetPlusieurs: 'Tus enlaces para retomar tus evaluaciones de pareja',
    sujetAucun: 'Ninguna evaluación de pareja con esta dirección',
    avant: 'Guarda este mensaje: este enlace vuelve a abrir tus respuestas, justo donde las dejaste.',
    avantPlusieurs: 'Guarda este mensaje: estos enlaces vuelven a abrir tus respuestas, justo donde las dejaste.',
    avantAucun: 'Ninguna evaluación de pareja está vinculada a esta dirección: aquí tienes dónde buscar.',
    titre: 'Tu enlace personal',
    titrePlusieurs: 'Tus enlaces personales',
    titreAucun: 'Ninguna evaluación con esta dirección',
    intro: 'Aquí tienes el enlace para retomar la evaluación de pareja de {a} y {b}, justo donde la dejaste.',
    introPlusieurs: 'Aquí tienes tus enlaces para retomar tus evaluaciones de pareja, justo donde las dejaste.',
    aucun: 'Ninguna evaluación de pareja está vinculada a esta dirección de e-mail. Hay dos posibilidades:',
    puces: ['**Guarda este mensaje**: este enlace es la llave de tus respuestas', '**No se lo des a nadie**: abre tus respuestas sin contraseña', '**Funciona en cualquier dispositivo**: móvil, ordenador o tableta'],
    pucesPlusieurs: ['**Guarda este mensaje**: estos enlaces son la llave de tus respuestas', '**No se los des a nadie**: abren tus respuestas sin contraseña', '**Funcionan en cualquier dispositivo**: móvil, ordenador o tableta'],
    pucesAucun: ['**Otra dirección**: quizá la evaluación se hizo con otra dirección de e-mail', '**Sin dirección**: sigue abierta en el móvil desde el que respondiste, volviendo a la página de la evaluación'],
    ligne: '{a} y {b}',
    ligneSolo: '{a}, a solas',
    bouton: 'Retomar mi evaluación',
    boutonAucun: 'Ir a la evaluación de pareja',
    nouveau: 'Si ya tenías un enlace para esta evaluación, ahora vale este: el antiguo ya no funciona.',
    nouveauPlusieurs: 'Si ya tenías enlaces para estas evaluaciones, ahora valen estos: los antiguos ya no funcionan.',
    pied: 'Recibes este mensaje porque esta dirección se indicó para una evaluación de pareja en quiz-couple.com, o porque alguien pidió recuperar una evaluación con ella.',
  },
  de: {
    sujet: 'Dein Link, um deine Beziehungsanalyse fortzusetzen',
    sujetPlusieurs: 'Deine Links, um deine Beziehungsanalysen fortzusetzen',
    sujetAucun: 'Keine Beziehungsanalyse zu dieser Adresse',
    avant: 'Bewahre diese Nachricht auf: Dieser Link öffnet deine Antworten wieder, genau dort, wo du aufgehört hast.',
    avantPlusieurs: 'Bewahre diese Nachricht auf: Diese Links öffnen deine Antworten wieder, genau dort, wo du aufgehört hast.',
    avantAucun: 'Mit dieser Adresse ist keine Beziehungsanalyse verknüpft: Hier steht, wo du suchen kannst.',
    titre: 'Dein persönlicher Link',
    titrePlusieurs: 'Deine persönlichen Links',
    titreAucun: 'Keine Analyse zu dieser Adresse',
    intro: 'Hier ist der Link, um die Beziehungsanalyse von {a} und {b} genau dort fortzusetzen, wo du aufgehört hast.',
    introPlusieurs: 'Hier sind deine Links, um deine Beziehungsanalysen genau dort fortzusetzen, wo du aufgehört hast.',
    aucun: 'Mit dieser E-Mail-Adresse ist keine Beziehungsanalyse verknüpft. Es gibt zwei Möglichkeiten:',
    puces: ['**Bewahre diese Nachricht auf**: Dieser Link ist der Schlüssel zu deinen Antworten', '**Gib ihn niemandem**: Er öffnet deine Antworten ohne Passwort', '**Er funktioniert auf jedem Gerät**: Handy, Computer oder Tablet'],
    pucesPlusieurs: ['**Bewahre diese Nachricht auf**: Diese Links sind der Schlüssel zu deinen Antworten', '**Gib sie niemandem**: Sie öffnen deine Antworten ohne Passwort', '**Sie funktionieren auf jedem Gerät**: Handy, Computer oder Tablet'],
    pucesAucun: ['**Eine andere Adresse**: Die Analyse wurde vielleicht mit einer anderen E-Mail-Adresse gemacht', '**Ohne Adresse**: Dann bleibt sie auf dem Handy offen, von dem aus du geantwortet hast, wenn du die Seite der Analyse wieder aufrufst'],
    ligne: '{a} und {b}',
    ligneSolo: '{a}, allein',
    bouton: 'Meine Analyse fortsetzen',
    boutonAucun: 'Zur Beziehungsanalyse',
    nouveau: 'Wenn du für diese Analyse schon einen Link hattest, gilt ab jetzt dieser: Der alte funktioniert nicht mehr.',
    nouveauPlusieurs: 'Wenn du für diese Analysen schon Links hattest, gelten ab jetzt diese: Die alten funktionieren nicht mehr.',
    pied: 'Du bekommst diese Nachricht, weil diese Adresse für eine Beziehungsanalyse auf quiz-couple.com angegeben wurde oder jemand damit eine Analyse wiederfinden wollte.',
  },
  it: {
    sujet: 'Il tuo link per riprendere la tua valutazione di coppia',
    sujetPlusieurs: 'I tuoi link per riprendere le tue valutazioni di coppia',
    sujetAucun: 'Nessuna valutazione di coppia con questo indirizzo',
    avant: 'Conserva questo messaggio: questo link riapre le tue risposte, esattamente dove eri rimasto/a.',
    avantPlusieurs: 'Conserva questo messaggio: questi link riaprono le tue risposte, esattamente dove eri rimasto/a.',
    avantAucun: 'Nessuna valutazione di coppia è collegata a questo indirizzo: ecco dove cercare.',
    titre: 'Il tuo link personale',
    titrePlusieurs: 'I tuoi link personali',
    titreAucun: 'Nessuna valutazione con questo indirizzo',
    intro: 'Ecco il link per riprendere la valutazione di coppia di {a} e {b}, esattamente dove eri rimasto/a.',
    introPlusieurs: 'Ecco i tuoi link per riprendere le tue valutazioni di coppia, esattamente dove eri rimasto/a.',
    aucun: 'Nessuna valutazione di coppia è collegata a questo indirizzo e-mail. Ci sono due possibilità:',
    puces: ['**Conserva questo messaggio**: questo link è la chiave delle tue risposte', '**Non darlo a nessuno**: apre le tue risposte senza password', '**Funziona su qualsiasi dispositivo**: telefono, computer o tablet'],
    pucesPlusieurs: ['**Conserva questo messaggio**: questi link sono la chiave delle tue risposte', '**Non darli a nessuno**: aprono le tue risposte senza password', '**Funzionano su qualsiasi dispositivo**: telefono, computer o tablet'],
    pucesAucun: ['**Un altro indirizzo**: forse la valutazione è stata fatta con un altro indirizzo e-mail', '**Senza indirizzo**: resta aperta sul telefono da cui hai risposto, tornando sulla pagina della valutazione'],
    ligne: '{a} e {b}',
    ligneSolo: '{a}, da solo/a',
    bouton: 'Riprendere la mia valutazione',
    boutonAucun: 'Vai alla valutazione di coppia',
    nouveau: 'Se avevi già un link per questa valutazione, da ora vale questo: il vecchio non funziona più.',
    nouveauPlusieurs: 'Se avevi già dei link per queste valutazioni, da ora valgono questi: i vecchi non funzionano più.',
    pied: 'Ricevi questo messaggio perché questo indirizzo è stato indicato per una valutazione di coppia su quiz-couple.com, o perché qualcuno ha chiesto di ritrovare una valutazione con esso.',
  },
  nl: {
    sujet: 'Je link om verder te gaan met je relatiecheck',
    sujetPlusieurs: 'Je links om verder te gaan met je relatiechecks',
    sujetAucun: 'Geen relatiecheck met dit adres',
    avant: 'Bewaar dit bericht: deze link opent je antwoorden weer, precies waar je gebleven was.',
    avantPlusieurs: 'Bewaar dit bericht: deze links openen je antwoorden weer, precies waar je gebleven was.',
    avantAucun: 'Er is geen relatiecheck aan dit adres gekoppeld: hier kun je zoeken.',
    titre: 'Je persoonlijke link',
    titrePlusieurs: 'Je persoonlijke links',
    titreAucun: 'Geen relatiecheck op dit adres',
    intro: 'Hier is de link om verder te gaan met de relatiecheck van {a} en {b}, precies waar je gebleven was.',
    introPlusieurs: 'Hier zijn je links om verder te gaan met je relatiechecks, precies waar je gebleven was.',
    aucun: 'Er is geen relatiecheck gekoppeld aan dit e-mailadres. Er zijn twee mogelijkheden:',
    puces: ['**Bewaar dit bericht**: deze link is de sleutel tot je antwoorden', '**Geef hem aan niemand**: hij opent je antwoorden zonder wachtwoord', '**Hij werkt op elk apparaat**: telefoon, computer of tablet'],
    pucesPlusieurs: ['**Bewaar dit bericht**: deze links zijn de sleutel tot je antwoorden', '**Geef ze aan niemand**: ze openen je antwoorden zonder wachtwoord', '**Ze werken op elk apparaat**: telefoon, computer of tablet'],
    pucesAucun: ['**Een ander adres**: misschien is de relatiecheck gedaan met een ander e-mailadres', '**Zonder adres**: hij blijft open op de telefoon waarop je hebt geantwoord, als je teruggaat naar de pagina van de relatiecheck'],
    ligne: '{a} en {b}',
    ligneSolo: '{a}, alleen',
    bouton: 'Verder met mijn relatiecheck',
    boutonAucun: 'Naar de relatiecheck',
    nouveau: 'Had je al een link voor deze relatiecheck, dan geldt voortaan deze: de oude werkt niet meer.',
    nouveauPlusieurs: 'Had je al links voor deze relatiechecks, dan gelden voortaan deze: de oude werken niet meer.',
    pied: 'Je krijgt dit bericht omdat dit adres is opgegeven voor een relatiecheck op quiz-couple.com, of omdat iemand met dit adres een relatiecheck wilde terugvinden.',
  },
  ja: {
    sujet: '関係診断を再開するためのリンク',
    sujetPlusieurs: '関係診断を再開するためのリンクをまとめてお送りします',
    sujetAucun: 'このアドレスで受けた関係診断は見つかりませんでした',
    avant: 'このメールは保存しておいてください。リンクから、回答を止めたところに戻れます。',
    avantPlusieurs: 'このメールは保存しておいてください。それぞれのリンクから、回答を止めたところに戻れます。',
    avantAucun: 'このアドレスにつながる関係診断はありません。探す場所をご案内します。',
    titre: 'あなた専用のリンク',
    titrePlusieurs: 'あなた専用のリンク一覧',
    titreAucun: 'このアドレスの診断はありません',
    intro: '{a}さんと{b}さんの関係診断を、止めたところから再開するためのリンクです。',
    introPlusieurs: 'あなたの関係診断を、それぞれ止めたところから再開するためのリンクです。',
    aucun: 'このメールアドレスにつながる関係診断はありません。次のどちらかかもしれません。',
    puces: ['**このメールを保存してください**。このリンクが、あなたの回答を開く鍵になります', '**誰にも教えないでください**。パスワードなしで、あなたの回答が開きます', '**どの端末でも開けます**。スマホでも、パソコンやタブレットでも'],
    pucesPlusieurs: ['**このメールを保存してください**。これらのリンクが、あなたの回答を開く鍵になります', '**誰にも教えないでください**。パスワードなしで、あなたの回答が開きます', '**どの端末でも開けます**。スマホでも、パソコンやタブレットでも'],
    pucesAucun: ['**別のアドレス**：診断を、別のメールアドレスで受けたのかもしれません', '**アドレスを入力していない場合**：回答に使ったスマホで診断のページを開き直すと、続きが表示されます'],
    ligne: '{a}さんと{b}さん',
    ligneSolo: '{a}さん（ひとりで回答）',
    bouton: '診断を再開する',
    boutonAucun: '関係診断のページへ',
    nouveau: 'この診断のリンクをすでにお持ちだった場合は、これからはこのリンクを使ってください。前のリンクは使えなくなりました。',
    nouveauPlusieurs: 'これらの診断のリンクをすでにお持ちだった場合は、これからはこちらのリンクを使ってください。前のリンクは使えなくなりました。',
    pied: 'quiz-couple.comの関係診断でこのアドレスが入力されたか、このアドレスで診断を探すご依頼があったため、このメールをお送りしています。',
  },
};

// Une adresse e-mail raisonnable, en minuscules, ou null.
export function emailPropre(e) {
  if (typeof e !== 'string') return null;
  const s = e.trim();
  if (s.length < 6 || s.length > 254) return null;
  if (!/^[^\s@<>()[\]",;:\\]{1,64}@[^\s@<>()[\]",;:\\.]+(\.[^\s@<>()[\]",;:\\.]+)+$/.test(s)) return null;
  const [local, domaine] = s.split('@');
  if (!/\.[a-z]{2,}$/i.test(domaine)) return null;
  // Tout en minuscules (les fournisseurs ne distinguent pas la casse) : une
  // adresse se retrouve ainsi par égalité stricte dans la base (retrouver).
  return (local + '@' + domaine).toLowerCase();
}

// c•••@gmail.com : pour montrer à quelle adresse le rapport part, sans
// l'écrire en entier sur l'écran de l'autre.
export function masquerEmail(e) {
  if (typeof e !== 'string' || !e.includes('@')) return '';
  const [local, domaine] = e.split('@');
  return (local[0] || '') + '•••@' + domaine;
}

// Un nom de fichier sans accent ni espace :
// evaluation-de-couple-lea-et-thomas.pdf, ou evaluation-de-couple-lea.pdf
// pour une évaluation faite seule, le-point-sur-ma-relation-lea.pdf pour un
// point sur ma relation.
// En japonais, un prénom écrit en kanji ou en kana ne garde aucune lettre :
// le nom du fichier s'en passe (kankei-shindan.pdf) plutôt que de dire « x »,
// et garde les prénoms écrits en lettres latines, pleine chasse comprise
// (kankei-shindan-misaki-to-ren.pdf). À deux, les deux prénoms ou aucun.
function nomFichierJa(a, b, mode, formule) {
  const propre = (s) => String(s || '').normalize('NFKC').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20);
  const seul = mode === 'solo' || formule === 'point' || formule === 'celib';
  const noms = seul ? [propre(a)] : [propre(a), propre(b)];
  const parties = noms.every(Boolean) ? (seul ? noms : [noms[0], 'to', noms[1]]) : [];
  const tf = textesFormule(formule, 'ja');
  const prefixe = tf ? tf.fichier : PREFIXE_FICHIER.ja;
  return [prefixe].concat(parties).join('-') + '.pdf';
}

export function nomFichier(lang, a, b, mode, formule) {
  if (lang === 'ja') return nomFichierJa(a, b, mode, formule);
  const propre = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20) || 'x';
  const tf = textesFormule(formule, lang);
  if (tf) return `${tf.fichier}-${propre(a)}.pdf`;
  const prefixe = PREFIXE_FICHIER[lang] || PREFIXE_FICHIER.fr;
  if (mode === 'solo') return `${prefixe}-${propre(a)}.pdf`;
  const et = { fr: 'et', en: 'and', es: 'y', de: 'und', it: 'e', nl: 'en', ja: 'to' }[lang] || 'et';
  return `${prefixe}-${propre(a)}-${et}-${propre(b)}.pdf`;
}

// { sujet, html, texte } pour un rapport ; `mode` vaut 'solo' pour une
// évaluation faite seul(e), `moi` est le prénom de la personne qui reçoit
// l'e-mail (dans la bulle des personnages).
// Le rapport ne part plus en pièce jointe (22 octobre 2026, Thomas : « ok
// met un lien de téléchargement ») : le message porte le lien personnel de la
// personne (`url`, son propre jeton), qui ouvre l'évaluation et lance le
// téléchargement du PDF (`&pdf=1`), et le même lien sans ce paramètre pour le
// lire en ligne. Le contenu sensible ne passe plus par le prestataire d'envoi
// et ne reste plus dans les boîtes de réception. Le nombre de pages ne s'écrit
// plus (23 octobre 2026 : nulle part).
export function messageRapport({ lang, a, b, mode, formule, url, moi }) {
  const t = TEXTES[lang] || TEXTES.fr;
  const c = TEXTES_RAPPEL[lang] || TEXTES_RAPPEL.fr;
  const tf = textesFormule(formule, lang);
  const solo = mode === 'solo' || !!tf;
  // Le point et le bilan célibataire : leurs propres textes, ceux du seul(e)
  // sinon.
  const tp = tf ? tf.rapport : null;
  const pick = (cle) => (tp && tp[cle] !== undefined ? tp[cle] : solo && t[cle + 'Solo'] ? t[cle + 'Solo'] : t[cle]);
  const v = { a, b };
  const pages = formule === 'celib' ? PAGES_CELIB : PAGES;
  const enLigne = url || (SITE + (pages[lang] || pages.fr));
  const lien = url ? url + '&pdf=1' : enLigne;
  const qui = moi || (solo ? a : '');
  // La confirmation, sur support durable, de la demande d'exécution immédiate
  // et de la fin du droit de rétractation (L221-13 du Code de la consommation).
  const cgv = SITE + (CGV[lang] || CGV.fr);
  const m = {
    lang,
    sujet: insec(remplir(pick('sujet'), v), lang),
    avant: pick('avant'),
    bonjour: qui ? remplir(c.bonjour, { moi: qui }) : c.bonjourSans,
    alt: c.alt,
    titre: pick('titre'),
    phrase: remplir(pick('phrase'), v),
    puces: pick('puces'),
    bouton: t.bouton,
    url: lien,
    lien2: { texte: t.enLigne, url: enLigne },
    note: pick('note'),
    seul: pick('aide'),
    signature: c.signature,
    pied: t.pied,
    legal: { texte: remplir(t.legal, { cgv }), lien: cgv },
  };
  return { sujet: m.sujet, html: carte(m), texte: texteCarte(m) };
}

function enBase64(octets) {
  let s = '';
  const pas = 0x8000;
  for (let i = 0; i < octets.length; i += pas) {
    s += String.fromCharCode.apply(null, octets.subarray(i, i + pas));
  }
  return btoa(s);
}

// { sujet, html, texte } pour un ou plusieurs liens personnels. `liens` :
// [{ a, b, mode, url }], `a` étant le prénom de la personne qui reçoit
// l'e-mail ; vide quand aucune évaluation ne porte l'adresse (on le dit,
// plutôt que de laisser attendre un e-mail qui ne vient pas).
// `rotation` : les liens sont neufs et remplacent les anciens.
export function messageLien({ lang, liens, rotation }) {
  const t = TEXTES_LIEN[lang] || TEXTES_LIEN.fr;
  const c = TEXTES_RAPPEL[lang] || TEXTES_RAPPEL.fr;
  const l = Array.isArray(liens) ? liens : [];
  const libelle = (x) => remplir(textesFormule(x.formule, lang) ? textesFormule(x.formule, lang).ligne : x.mode === 'solo' ? t.ligneSolo : t.ligne, { a: x.a, b: x.b });
  const prenoms = [...new Set(l.map((x) => x.a).filter(Boolean))];
  const commun = {
    lang,
    bonjour: prenoms.length === 1 ? remplir(c.bonjour, { moi: prenoms[0] }) : c.bonjourSans,
    alt: c.alt,
    signature: c.signature,
    pied: t.pied,
  };
  let m;
  if (!l.length) {
    m = {
      sujet: t.sujetAucun, avant: t.avantAucun, titre: t.titreAucun, phrase: t.aucun, puces: t.pucesAucun,
      bouton: t.boutonAucun, url: SITE + (PAGES[lang] || PAGES.fr),
    };
  } else if (l.length === 1) {
    // Un point sur ma relation ou un bilan célibataire : son nom dans le
    // sujet et le bouton, pas « l'évaluation de couple » (4 novembre 2026).
    const tf = textesFormule(l[0].formule, lang);
    m = {
      sujet: tf ? tf.lienSujet : t.sujet, avant: t.avant, titre: t.titre,
      phrase: remplir(tf ? tf.intro : t.intro, { a: l[0].a, b: l[0].b }), puces: t.puces,
      bouton: tf ? tf.lienBouton : t.bouton, url: l[0].url, brut: true, note: rotation ? t.nouveau : null,
      ...(tf ? { pied: tf.lienPied } : {}),
    };
  } else {
    m = {
      sujet: t.sujetPlusieurs, avant: t.avantPlusieurs, titre: t.titrePlusieurs, phrase: t.introPlusieurs, puces: t.pucesPlusieurs,
      blocs: l.map((x) => ({ libelle: libelle(x), bouton: t.bouton, url: x.url })), note: rotation ? t.nouveauPlusieurs : null,
    };
  }
  const tout = { ...commun, ...m, sujet: insec(m.sujet, lang) };
  return { sujet: tout.sujet, html: carte(tout), texte: texteCarte(tout) };
}

// { sujet, html, texte } : l'annonce de la sortie du bilan célibataire,
// envoyée une fois à celles et ceux qui avaient laissé leur adresse sur la
// carte « bientôt », sous une case qui disait exactement ça.
export function messageCelibSortie({ lang, prix }) {
  const t = textesCelib(lang).annonce;
  const c = TEXTES_RAPPEL[lang] || TEXTES_RAPPEL.fr;
  const m = {
    lang, sujet: insec(t.sujet, lang), avant: t.avant, bonjour: c.bonjourSans, alt: c.alt, titre: t.titre, phrase: t.phrase, puces: t.puces,
    bouton: t.bouton, url: SITE + (PAGES_CELIB[lang] || PAGES_CELIB.fr) + '?src=email-sortie',
    note: remplir(t.note, { prix: prixEcrit(prix, lang) }), signature: c.signature, pied: t.pied,
  };
  return { sujet: m.sujet, html: carte(m), texte: texteCarte(m) };
}

// « Votre rapport est prêt » (au premier qui a fini, quand le second finit),
// le rappel unique 24 heures plus tard s'il n'est pas débloqué (21 octobre
// 2026), et depuis le 24 octobre 2026 la reprise : une fois, 48 heures sans
// rien de neuf, à qui n'a pas fini ses réponses (« moi ») ou, à deux, à qui
// a fini quand l'autre traîne (« autre »). Thomas : « si la personne a
// commencé l'évaluation mais ne l'a pas finie, un autre mail ; si elle l'a
// finie mais pas payé, un mail convaincant : -20 %, X € par personne,
// comparé à un prix du quotidien », puis devant les premiers essais : « Y'a
// trop de texte ! C'est pas assez marketing avec des bullet points ».
// D'où la maquette des e-mails du parcours (emails/gabarit.html) : les deux
// personnages et leur bulle, un titre, une phrase, des coches courtes, le
// ticket du prix, le bouton. Comme l'e-mail du rapport, rien du contenu :
// ni accords, ni écarts, ni chiffres du rapport, seulement ce qu'il contient
// en général, le prix et un lien personnel. Les variantes *Solo servent
// quand la phrase s'adresse à une seule personne là où la langue distingue
// (vosotros/tú, ihr/du, voi/tu).
const TEXTES_RAPPEL = {
  fr: {
    bonjour: 'Bonjour {moi} !',
    bonjourSans: 'Bonjour !',
    alt: 'Les mascottes de Quiz Couple vous font coucou',
    signature: ['À très vite,', 'Thomas, de Quiz Couple'],
    pied: 'Vous recevez ce message parce que cette adresse a été donnée pour une évaluation de couple sur quiz-couple.com.',
    arret: 'Ne plus recevoir de message sur cette évaluation',
    conseiller: 'Pour comparer : une séance chez un conseiller conjugal coûte entre 50 et 90 €.',
    chacun: 'Soit {prixChacun} chacun : moins qu\'une place de ciné',
    ticketSolo: 'En une seule fois, sans abonnement',
    ticketSoloPromo: '−{pourcent} % en ce moment, appliqué automatiquement',
    puces: ['**Vos accords et vos écarts**, réponse contre réponse', '**Les sujets décisifs** pour votre couple', '**Vos 4 prochaines conversations**, avec de quoi les commencer', '**En PDF**, et en ligne pendant six mois'],
    pucesSolo: ['**Ce qui vous rapproche**, et vos écarts', '**Ce que {autre} répondrait selon vous**, à côté de vos réponses', '**Vos zones d\'ombre**, et par où commencer', '**En PDF**, et en ligne pendant six mois'],
    sujetPret: '{autre} a fini : votre rapport est prêt',
    avantPret: 'Il ne reste qu\'à le débloquer, pour vous deux.',
    titrePret: 'Votre rapport est prêt',
    p1Pret: '{autre} vient de finir ses réponses, et elles sont comparées aux vôtres, question par question.',
    sujetRelance: 'Votre rapport vous attend toujours',
    sujetRelancePromo: 'Votre rapport vous attend, à −{pourcent} % en ce moment',
    avantRelance: 'Vos réponses sont gardées, le rapport n\'attend plus que vous.',
    titreRelance: 'Votre rapport vous attend',
    p1Relance: 'Vos réponses et celles de {autre} sont comparées, et le rapport est prêt.',
    p1RelanceSolo: 'Vous avez répondu aux cent questions, et le rapport est prêt.',
    citation: 'Le plus long est fait, vous avez répondu tous les deux. Il ne reste que la lecture !',
    citationSolo: 'Le plus long est fait. Il ne reste que la lecture !',
    bouton: 'Voir notre rapport',
    boutonSolo: 'Voir mon rapport',
    seul: 'C\'est le seul rappel que nous vous enverrons.',
    sujetRepriseMoi: 'Votre évaluation vous attend',
    avantRepriseMoi: 'Vos réponses sont gardées : vous reprenez là où vous en étiez.',
    titreRepriseMoi: 'Votre évaluation vous attend',
    p1RepriseMoi: 'Vous avez répondu à {repondu} questions sur {total}. Vos réponses sont gardées : vous reprenez là où vous en étiez.',
    p1RepriseDebut: 'Vos cent questions vous attendent : vous pouvez commencer quand vous voulez, à votre rythme.',
    temps: '**Environ {minutes} minutes** pour finir',
    autreFini: '**{autre} a déjà fini** : le rapport n\'attend plus que vous',
    autreEnCours: '**{autre} répond de son côté**, sans voir vos réponses',
    rienAutre: '**Rien n\'est envoyé à {autre}** : vos réponses restent à vous',
    gratuit: '**Les questions sont gratuites** : vous ne payez qu\'à la fin, si vous voulez le rapport',
    boutonRepriseMoi: 'Reprendre mes réponses',
    boutonRepriseDebut: 'Commencer mes réponses',
    seulRepriseMoi: 'C\'est le seul rappel que nous vous enverrons pour finir.',
    sujetRepriseAutre: '{autre} n\'a pas encore fini ses réponses',
    sujetRepriseInvite: '{autre} n\'a pas encore ouvert l\'invitation',
    avantRepriseAutre: 'Votre rapport sera prêt dès que {autre} aura fini. Un petit rappel ?',
    titreRepriseAutre: 'Il ne manque plus que {autre}',
    p1RepriseAutre: 'Vos réponses sont enregistrées. {autre} en est à {repondu} questions sur {total}.',
    p1RepriseInvite: 'Vos réponses sont enregistrées, mais {autre} n\'a pas encore ouvert l\'invitation.',
    unMessage: '**Un petit message suffit** : {autre} reprend sur son téléphone, là où ses réponses s\'étaient arrêtées',
    renvoyer: '**Renvoyez l\'invitation** depuis votre page, en un geste',
    pretDeux: '**Le rapport est prêt** dès que vous avez fini tous les deux',
    onEcrit: '**On vous écrit** à ce moment-là',
    boutonRepriseAutre: 'Envoyer un rappel à {autre}',
    boutonRepriseInvite: 'Renvoyer l\'invitation',
    seulRepriseAutre: 'C\'est le seul message que nous vous enverrons à ce sujet.',
  },
  en: {
    bonjour: 'Hi {moi}!',
    bonjourSans: 'Hi there!',
    alt: 'The Quiz Couple mascots waving hello',
    signature: ['Talk soon,', 'Thomas, from Quiz Couple'],
    pied: 'You\'re receiving this email because this address was given for a relationship assessment on quiz-couple.com.',
    arret: 'Stop emails about this assessment',
    conseiller: 'For comparison: a session with a relationship counsellor costs between £50 and £90.',
    chacun: 'That\'s {prixChacun} each: less than a cinema ticket',
    ticketSolo: 'In a single payment, no subscription',
    ticketSoloPromo: '{pourcent}% off right now, applied automatically',
    puces: ['**Where you agree and where you don\'t**, answer by answer', '**The non-negotiables** for your relationship', '**Your next 4 conversations**, with ways to start them', '**As a PDF**, and online for six months'],
    pucesSolo: ['**What brings you together**, and where you differ', '**What you imagine {autre} would say**, next to your answers', '**Your blind spots**, and where to start', '**As a PDF**, and online for six months'],
    sujetPret: '{autre} has finished: your report is ready',
    avantPret: 'All that\'s left is to unlock it, for both of you.',
    titrePret: 'Your report is ready',
    p1Pret: '{autre} has just finished answering, and their answers have been compared with yours, question by question.',
    sujetRelance: 'Your report is still waiting for you',
    sujetRelancePromo: 'Your report is waiting, {pourcent}% off right now',
    avantRelance: 'Your answers are saved, the report is just waiting for you.',
    titreRelance: 'Your report is waiting',
    p1Relance: 'Your answers and {autre}\'s have been compared, and the report is ready.',
    p1RelanceSolo: 'You answered the hundred questions, and the report is ready.',
    citation: 'The longest part is done: you\'ve both answered. Now all that\'s left is to read it!',
    citationSolo: 'The longest part is done. Now all that\'s left is to read it!',
    bouton: 'See our report',
    boutonSolo: 'See my report',
    seul: 'This is the only reminder we\'ll send you.',
    sujetRepriseMoi: 'Your assessment is waiting for you',
    avantRepriseMoi: 'Your answers are saved: you pick up right where you left off.',
    titreRepriseMoi: 'Your assessment is waiting',
    p1RepriseMoi: 'You have answered {repondu} questions out of {total}. Your answers are saved: you pick up right where you left off.',
    p1RepriseDebut: 'Your hundred questions are waiting: start whenever you like, at your own pace.',
    temps: '**About {minutes} minutes** to finish',
    autreFini: '**{autre} has already finished**: the report is only waiting for you',
    autreEnCours: '**{autre} answers separately**, without seeing your answers',
    rienAutre: '**Nothing is sent to {autre}**: your answers stay yours',
    gratuit: '**The questions are free**: you only pay at the end, if you want the report',
    boutonRepriseMoi: 'Continue my answers',
    boutonRepriseDebut: 'Start my answers',
    seulRepriseMoi: 'This is the only reminder we\'ll send you about finishing.',
    sujetRepriseAutre: '{autre} hasn\'t finished answering yet',
    sujetRepriseInvite: '{autre} hasn\'t opened the invitation yet',
    avantRepriseAutre: 'Your report will be ready as soon as {autre} has finished. A little reminder?',
    titreRepriseAutre: 'Only {autre} left',
    p1RepriseAutre: 'Your answers are saved. {autre} is at {repondu} questions out of {total}.',
    p1RepriseInvite: 'Your answers are saved, but {autre} hasn\'t opened the invitation yet.',
    unMessage: '**A quick message is enough**: {autre} picks up on their phone, right where they stopped',
    renvoyer: '**Send the invitation again** from your page, in one tap',
    pretDeux: '**The report is ready** as soon as you have both finished',
    onEcrit: '**We\'ll email you** when it is',
    boutonRepriseAutre: 'Send {autre} a reminder',
    boutonRepriseInvite: 'Send the invitation again',
    seulRepriseAutre: 'This is the only email we\'ll send you about this.',
  },
  es: {
    bonjour: '¡Hola, {moi}!',
    bonjourSans: '¡Hola!',
    alt: 'Las mascotas de Quiz Couple te saludan',
    signature: ['¡Hasta pronto!', 'Thomas, de Quiz Couple'],
    pied: 'Recibes este mensaje porque esta dirección se indicó para una evaluación de pareja en quiz-couple.com.',
    arret: 'No recibir más mensajes sobre esta evaluación',
    conseiller: 'Para comparar: una sesión con un consejero de pareja cuesta entre 50 y 90 €.',
    chacun: 'Es decir, {prixChacun} cada uno: menos que una entrada de cine',
    ticketSolo: 'En un solo pago, sin suscripción',
    ticketSoloPromo: '−{pourcent} % ahora mismo, aplicado automáticamente',
    puces: ['**En qué estáis de acuerdo y en qué no**, respuesta por respuesta', '**Los temas decisivos** para vuestra pareja', '**Vuestras 4 próximas conversaciones**, con ideas para empezarlas', '**En PDF**, y en línea durante seis meses'],
    pucesSolo: ['**Lo que os une**, y vuestras diferencias', '**Lo que imaginas que diría {autre}**, junto a tus respuestas', '**Tus zonas de sombra**, y por dónde empezar', '**En PDF**, y en línea durante seis meses'],
    sujetPret: '{autre} ha terminado: vuestro informe está listo',
    avantPret: 'Solo falta desbloquearlo, para los dos.',
    titrePret: 'Vuestro informe está listo',
    p1Pret: '{autre} acaba de terminar sus respuestas, y ya están comparadas con las tuyas, pregunta por pregunta.',
    sujetRelance: 'Vuestro informe sigue esperándoos',
    sujetRelanceSolo: 'Tu informe sigue esperándote',
    sujetRelancePromo: 'Vuestro informe os espera, con un −{pourcent} % ahora mismo',
    sujetRelancePromoSolo: 'Tu informe te espera, con un −{pourcent} % ahora mismo',
    avantRelance: 'Vuestras respuestas están guardadas, el informe solo espera a que lo abráis.',
    avantRelanceSolo: 'Tus respuestas están guardadas, el informe solo espera a que lo abras.',
    titreRelance: 'Vuestro informe os espera',
    titreRelanceSolo: 'Tu informe te espera',
    p1Relance: 'Tus respuestas y las de {autre} ya están comparadas, y el informe está listo.',
    p1RelanceSolo: 'Respondiste a las cien preguntas, y el informe está listo.',
    citation: 'Lo más largo ya está hecho: habéis respondido los dos. ¡Solo queda leerlo!',
    citationSolo: 'Lo más largo ya está hecho. ¡Solo queda leerlo!',
    bouton: 'Ver nuestro informe',
    boutonSolo: 'Ver mi informe',
    seul: 'Es el único recordatorio que te enviaremos.',
    sujetRepriseMoi: 'Tu evaluación te espera',
    avantRepriseMoi: 'Tus respuestas están guardadas: sigues justo donde lo dejaste.',
    titreRepriseMoi: 'Tu evaluación te espera',
    p1RepriseMoi: 'Has respondido a {repondu} preguntas de {total}. Tus respuestas están guardadas: sigues justo donde lo dejaste.',
    p1RepriseDebut: 'Tus cien preguntas te esperan: puedes empezar cuando quieras, a tu ritmo.',
    temps: '**Unos {minutes} minutos** para terminar',
    autreFini: '**{autre} ya ha terminado**: el informe solo te espera a ti',
    autreEnCours: '**{autre} responde por su lado**, sin ver tus respuestas',
    rienAutre: '**No se envía nada a {autre}**: tus respuestas son solo tuyas',
    gratuit: '**Las preguntas son gratis**: solo pagas al final, si quieres el informe',
    boutonRepriseMoi: 'Seguir con mis respuestas',
    boutonRepriseDebut: 'Empezar mis respuestas',
    seulRepriseMoi: 'Es el único recordatorio que te enviaremos para terminar.',
    sujetRepriseAutre: '{autre} todavía no ha terminado sus respuestas',
    sujetRepriseInvite: '{autre} todavía no ha abierto la invitación',
    avantRepriseAutre: 'Vuestro informe estará listo en cuanto {autre} termine. ¿Un pequeño recordatorio?',
    titreRepriseAutre: 'Solo falta {autre}',
    p1RepriseAutre: 'Tus respuestas están guardadas. {autre} lleva {repondu} preguntas de {total}.',
    p1RepriseInvite: 'Tus respuestas están guardadas, pero {autre} todavía no ha abierto la invitación.',
    unMessage: '**Basta con un mensaje**: {autre} sigue en su móvil, justo donde se quedó',
    renvoyer: '**Reenvía la invitación** desde tu página, en un gesto',
    pretDeux: '**El informe está listo** en cuanto hayáis terminado los dos',
    onEcrit: '**Te escribimos** en ese momento',
    boutonRepriseAutre: 'Enviar un recordatorio a {autre}',
    boutonRepriseInvite: 'Reenviar la invitación',
    seulRepriseAutre: 'Es el único mensaje que te enviaremos sobre esto.',
  },
  de: {
    bonjour: 'Hallo {moi}!',
    bonjourSans: 'Hallo!',
    alt: 'Die Maskottchen von Quiz Couple winken dir zu',
    signature: ['Bis bald,', 'Thomas von Quiz Couple'],
    pied: 'Du bekommst diese Nachricht, weil diese Adresse für eine Beziehungsanalyse auf quiz-couple.com angegeben wurde.',
    arret: 'Keine Nachrichten mehr zu dieser Analyse',
    conseiller: 'Zum Vergleich: Eine Sitzung bei einer Paarberatung kostet zwischen 80 und 150 €.',
    chacun: 'Also {prixChacun} pro Person: weniger als eine Kinokarte',
    ticketSolo: 'Einmalig, ohne Abo',
    ticketSoloPromo: 'Gerade −{pourcent} %, automatisch abgezogen',
    puces: ['**Worin ihr euch einig seid und worin nicht**, Antwort für Antwort', '**Die entscheidenden Themen** für eure Beziehung', '**Eure nächsten 4 Gespräche**, mit Ideen für den Einstieg', '**Als PDF**, und sechs Monate lang online'],
    pucesSolo: ['**Was euch verbindet**, und wo ihr verschieden seid', '**Was {autre} deiner Meinung nach antworten würde**, neben deinen Antworten', '**Deine blinden Flecken**, und womit du anfangen kannst', '**Als PDF**, und sechs Monate lang online'],
    sujetPret: '{autre} ist fertig: euer Bericht ist bereit',
    avantPret: 'Jetzt müsst ihr ihn nur noch freischalten.',
    titrePret: 'Euer Bericht ist bereit',
    p1Pret: '{autre} hat gerade alle Fragen beantwortet, und die Antworten sind Frage für Frage mit deinen verglichen.',
    sujetRelance: 'Euer Bericht wartet noch auf euch',
    sujetRelanceSolo: 'Dein Bericht wartet noch auf dich',
    sujetRelancePromo: 'Euer Bericht wartet, gerade mit −{pourcent} %',
    sujetRelancePromoSolo: 'Dein Bericht wartet, gerade mit −{pourcent} %',
    avantRelance: 'Eure Antworten sind gespeichert, der Bericht wartet nur noch auf euch.',
    avantRelanceSolo: 'Deine Antworten sind gespeichert, der Bericht wartet nur noch auf dich.',
    titreRelance: 'Euer Bericht wartet',
    titreRelanceSolo: 'Dein Bericht wartet',
    p1Relance: 'Deine Antworten und die von {autre} sind verglichen, und der Bericht ist fertig.',
    p1RelanceSolo: 'Du hast die hundert Fragen beantwortet, und der Bericht ist fertig.',
    citation: 'Das Längste ist geschafft: Ihr habt beide geantwortet. Jetzt fehlt nur noch das Lesen!',
    citationSolo: 'Das Längste ist geschafft. Jetzt fehlt nur noch das Lesen!',
    bouton: 'Unseren Bericht ansehen',
    boutonSolo: 'Meinen Bericht ansehen',
    seul: 'Das ist die einzige Erinnerung, die wir dir schicken.',
    sujetRepriseMoi: 'Deine Analyse wartet auf dich',
    avantRepriseMoi: 'Deine Antworten sind gespeichert: Du machst genau da weiter, wo du aufgehört hast.',
    titreRepriseMoi: 'Deine Analyse wartet',
    p1RepriseMoi: 'Du hast {repondu} von {total} Fragen beantwortet. Deine Antworten sind gespeichert: Du machst genau da weiter, wo du aufgehört hast.',
    p1RepriseDebut: 'Deine hundert Fragen warten auf dich: Fang an, wann du willst, in deinem Tempo.',
    temps: '**Etwa {minutes} Minuten** bis zum Ende',
    autreFini: '**{autre} ist schon fertig**: Der Bericht wartet nur noch auf dich',
    autreEnCours: '**{autre} antwortet für sich**, ohne deine Antworten zu sehen',
    rienAutre: '**{autre} bekommt nichts**: Deine Antworten bleiben bei dir',
    gratuit: '**Die Fragen sind kostenlos**: Du zahlst erst am Ende, wenn du den Bericht willst',
    boutonRepriseMoi: 'Weiter antworten',
    boutonRepriseDebut: 'Mit den Antworten beginnen',
    seulRepriseMoi: 'Das ist die einzige Erinnerung, die wir dir dazu schicken.',
    sujetRepriseAutre: '{autre} ist mit den Antworten noch nicht fertig',
    sujetRepriseInvite: '{autre} hat die Einladung noch nicht geöffnet',
    avantRepriseAutre: 'Euer Bericht ist bereit, sobald {autre} fertig ist. Eine kleine Erinnerung?',
    titreRepriseAutre: 'Jetzt fehlt nur noch {autre}',
    p1RepriseAutre: 'Deine Antworten sind gespeichert. {autre} ist bei {repondu} von {total} Fragen.',
    p1RepriseInvite: 'Deine Antworten sind gespeichert, aber {autre} hat die Einladung noch nicht geöffnet.',
    unMessage: '**Eine kurze Nachricht reicht**: {autre} macht auf dem Handy einfach weiter',
    renvoyer: '**Schick die Einladung noch einmal**, mit einem Tipp auf deiner Seite',
    pretDeux: '**Der Bericht ist bereit**, sobald ihr beide fertig seid',
    onEcrit: '**Wir schreiben dir**, sobald es so weit ist',
    boutonRepriseAutre: '{autre} erinnern',
    boutonRepriseInvite: 'Einladung noch einmal senden',
    seulRepriseAutre: 'Das ist die einzige Nachricht, die wir dir dazu schicken.',
  },
  it: {
    bonjour: 'Ciao {moi}!',
    bonjourSans: 'Ciao!',
    alt: 'Le mascotte di Quiz Couple ti salutano',
    signature: ['A presto,', 'Thomas, di Quiz Couple'],
    pied: 'Ricevi questo messaggio perché questo indirizzo è stato indicato per una valutazione di coppia su quiz-couple.com.',
    arret: 'Non ricevere più messaggi su questa valutazione',
    conseiller: 'Per fare un confronto: una seduta da un consulente di coppia costa tra 60 e 100 €.',
    chacun: 'Cioè {prixChacun} a testa: meno di un biglietto del cinema',
    ticketSolo: 'In un solo pagamento, senza abbonamento',
    ticketSoloPromo: '−{pourcent} % in questo momento, applicato automaticamente',
    puces: ['**Su cosa siete d\'accordo e su cosa no**, risposta per risposta', '**I temi decisivi** per la vostra coppia', '**Le vostre prossime 4 conversazioni**, con spunti per cominciare', '**In PDF**, e online per sei mesi'],
    pucesSolo: ['**Cosa vi unisce**, e dove siete diversi', '**Cosa pensi che risponderebbe {autre}**, accanto alle tue risposte', '**Le tue zone d\'ombra**, e da dove cominciare', '**In PDF**, e online per sei mesi'],
    sujetPret: '{autre} ha finito: il vostro report è pronto',
    avantPret: 'Ora resta solo da sbloccarlo, per tutti e due.',
    titrePret: 'Il vostro report è pronto',
    p1Pret: '{autre} ha appena finito di rispondere, e le sue risposte sono confrontate con le tue, domanda per domanda.',
    sujetRelance: 'Il vostro report vi aspetta ancora',
    sujetRelanceSolo: 'Il tuo report ti aspetta ancora',
    sujetRelancePromo: 'Il vostro report vi aspetta, con il −{pourcent} % in questo momento',
    sujetRelancePromoSolo: 'Il tuo report ti aspetta, con il −{pourcent} % in questo momento',
    avantRelance: 'Le vostre risposte sono salvate, il report aspetta solo voi.',
    avantRelanceSolo: 'Le tue risposte sono salvate, il report aspetta solo te.',
    titreRelance: 'Il vostro report vi aspetta',
    titreRelanceSolo: 'Il tuo report ti aspetta',
    p1Relance: 'Le tue risposte e quelle di {autre} sono confrontate, e il report è pronto.',
    p1RelanceSolo: 'Hai risposto alle cento domande, e il report è pronto.',
    citation: 'La parte più lunga è fatta: avete risposto tutti e due. Ora resta solo da leggerlo!',
    citationSolo: 'La parte più lunga è fatta. Ora resta solo da leggerlo!',
    bouton: 'Vedere il nostro report',
    boutonSolo: 'Vedere il mio report',
    seul: 'È l\'unico promemoria che ti invieremo.',
    sujetRepriseMoi: 'La tua valutazione ti aspetta',
    avantRepriseMoi: 'Le tue risposte sono salvate: riprendi da dove avevi lasciato.',
    titreRepriseMoi: 'La tua valutazione ti aspetta',
    p1RepriseMoi: 'Hai risposto a {repondu} domande su {total}. Le tue risposte sono salvate: riprendi da dove avevi lasciato.',
    p1RepriseDebut: 'Le tue cento domande ti aspettano: puoi cominciare quando vuoi, con i tuoi tempi.',
    temps: '**Circa {minutes} minuti** per finire',
    autreFini: '**{autre} ha già finito**: il report aspetta solo te',
    autreEnCours: '**{autre} risponde per conto suo**, senza vedere le tue risposte',
    rienAutre: '**A {autre} non arriva niente**: le tue risposte restano tue',
    gratuit: '**Le domande sono gratuite**: paghi solo alla fine, se vuoi il report',
    boutonRepriseMoi: 'Riprendere le mie risposte',
    boutonRepriseDebut: 'Cominciare le mie risposte',
    seulRepriseMoi: 'È l\'unico promemoria che ti invieremo per finire.',
    sujetRepriseAutre: '{autre} non ha ancora finito di rispondere',
    sujetRepriseInvite: '{autre} non ha ancora aperto l\'invito',
    avantRepriseAutre: 'Il vostro report sarà pronto appena {autre} avrà finito. Un piccolo promemoria?',
    titreRepriseAutre: 'Manca solo {autre}',
    p1RepriseAutre: 'Le tue risposte sono salvate. {autre} è a {repondu} domande su {total}.',
    p1RepriseInvite: 'Le tue risposte sono salvate, ma {autre} non ha ancora aperto l\'invito.',
    unMessage: '**Basta un messaggio**: {autre} riprende sul suo telefono, da dove aveva lasciato',
    renvoyer: '**Rimanda l\'invito** dalla tua pagina, con un tocco',
    pretDeux: '**Il report è pronto** appena avete finito tutti e due',
    onEcrit: '**Ti scriviamo** in quel momento',
    boutonRepriseAutre: 'Mandare un promemoria a {autre}',
    boutonRepriseInvite: 'Rimandare l\'invito',
    seulRepriseAutre: 'È l\'unico messaggio che ti invieremo su questo.',
  },
  nl: {
    bonjour: 'Hoi {moi}!',
    bonjourSans: 'Hoi!',
    alt: 'De mascottes van Quiz Couple zwaaien naar je',
    signature: ['Tot snel,', 'Thomas, van Quiz Couple'],
    pied: 'Je krijgt dit bericht omdat dit adres is opgegeven voor een relatiecheck op quiz-couple.com.',
    arret: 'Geen berichten meer over deze relatiecheck',
    conseiller: 'Ter vergelijking: een sessie bij een relatietherapeut kost al snel 60 euro of meer.',
    chacun: 'Dat is {prixChacun} per persoon: minder dan een bioscoopkaartje',
    ticketSolo: 'In één keer, zonder abonnement',
    ticketSoloPromo: 'Nu {pourcent}% korting, automatisch toegepast',
    puces: ['**Waar jullie het eens zijn en waar niet**, antwoord tegenover antwoord', '**De beslissende onderwerpen** voor jullie relatie', '**Jullie volgende 4 gesprekken**, met hulp om ze te beginnen', '**Als pdf**, en zes maanden online'],
    pucesSolo: ['**Wat jullie verbindt**, en waar jullie verschillen', '**Wat {autre} volgens jou zou antwoorden**, naast je eigen antwoorden', '**Je blinde vlekken**, en waar je kunt beginnen', '**Als pdf**, en zes maanden online'],
    sujetPret: '{autre} heeft alles beantwoord: jullie rapport is klaar',
    avantPret: 'Je hoeft het alleen nog te ontgrendelen, voor jullie allebei.',
    titrePret: 'Jullie rapport is klaar',
    p1Pret: '{autre} is net klaar met de antwoorden, en die zijn vraag per vraag vergeleken met die van jou.',
    sujetRelance: 'Jullie rapport wacht nog steeds op je',
    sujetRelanceSolo: 'Je rapport wacht nog steeds op je',
    sujetRelancePromo: 'Jullie rapport wacht op je, nu met {pourcent}% korting',
    sujetRelancePromoSolo: 'Je rapport wacht op je, nu met {pourcent}% korting',
    avantRelance: 'Jullie antwoorden zijn bewaard, het rapport wacht alleen nog op jou.',
    avantRelanceSolo: 'Je antwoorden zijn bewaard, het rapport wacht alleen nog op jou.',
    titreRelance: 'Jullie rapport wacht op je',
    titreRelanceSolo: 'Je rapport wacht op je',
    p1Relance: 'Jouw antwoorden en die van {autre} zijn vergeleken, en het rapport is klaar.',
    p1RelanceSolo: 'Je hebt de honderd vragen beantwoord, en het rapport is klaar.',
    citation: 'Het langste deel is gedaan, jullie hebben allebei geantwoord. Nu hoef je het alleen nog te lezen!',
    citationSolo: 'Het langste deel is gedaan. Nu hoef je het alleen nog te lezen!',
    bouton: 'Bekijk ons rapport',
    boutonSolo: 'Bekijk mijn rapport',
    seul: 'Dit is de enige herinnering die we je sturen.',
    sujetRepriseMoi: 'Je relatiecheck wacht op je',
    avantRepriseMoi: 'Je antwoorden zijn bewaard: je gaat verder waar je gebleven was.',
    titreRepriseMoi: 'Je relatiecheck wacht op je',
    p1RepriseMoi: 'Je hebt {repondu} van de {total} vragen beantwoord. Je antwoorden zijn bewaard: je gaat verder waar je gebleven was.',
    p1RepriseDebut: 'Je honderd vragen wachten op je: je kunt beginnen wanneer je wilt, in je eigen tempo.',
    temps: '**Ongeveer {minutes} minuten** om af te ronden',
    autreFini: '**{autre} is al klaar**: het rapport wacht alleen nog op jou',
    autreEnCours: '**{autre} antwoordt op de eigen telefoon**, zonder jouw antwoorden te zien',
    rienAutre: '**{autre} krijgt niets toegestuurd**: je antwoorden blijven van jou',
    gratuit: '**De vragen zijn gratis**: je betaalt pas aan het eind, als je het rapport wilt',
    boutonRepriseMoi: 'Verder met mijn antwoorden',
    boutonRepriseDebut: 'Begin met mijn antwoorden',
    seulRepriseMoi: 'Dit is de enige herinnering die we je sturen om af te ronden.',
    sujetRepriseAutre: '{autre} is nog niet klaar met de antwoorden',
    sujetRepriseInvite: '{autre} heeft de uitnodiging nog niet geopend',
    avantRepriseAutre: 'Jullie rapport is klaar zodra {autre} klaar is. Een kleine herinnering?',
    titreRepriseAutre: 'Alleen {autre} nog',
    p1RepriseAutre: 'Je antwoorden zijn opgeslagen. {autre} zit bij {repondu} van de {total} vragen.',
    p1RepriseInvite: 'Je antwoorden zijn opgeslagen, maar {autre} heeft de uitnodiging nog niet geopend.',
    unMessage: '**Een kort berichtje is genoeg**: {autre} gaat op de eigen telefoon verder waar de antwoorden gestopt waren',
    renvoyer: '**Stuur de uitnodiging opnieuw** vanaf je pagina, met één tik',
    pretDeux: '**Het rapport is klaar** zodra jullie allebei klaar zijn',
    onEcrit: '**We mailen je** op dat moment',
    boutonRepriseAutre: 'Stuur {autre} een herinnering',
    boutonRepriseInvite: 'Uitnodiging opnieuw versturen',
    seulRepriseAutre: 'Dit is het enige bericht dat we je hierover sturen.',
  },
  // Le japonais : 「さん」 après chaque prénom, comme sur le site ; pas de
  // prix d'une séance chez un conseiller (`conseiller` vide : aucun tarif
  // japonais vérifié à la source), le billet de cinéma étant, lui, vérifié
  // (2 000 yens la place adulte dans les cinémas TOHO, le 8 décembre 2026).
  // Les variantes *Solo là où la phrase à deux dit 「ふたりの」.
  ja: {
    bonjour: '{moi}さん、こんにちは！',
    bonjourSans: 'こんにちは！',
    alt: '手をふるQuiz Coupleのキャラクターたち',
    signature: ['これからもよろしくお願いします。', 'Quiz Couple　トマ'],
    pied: 'quiz-couple.comの関係診断でこのアドレスが入力されたため、このメールをお送りしています。',
    arret: 'この診断についてのメールを受け取らない',
    conseiller: '',
    chacun: 'ひとりあたり{prixChacun}。映画のチケット1枚より安い金額です',
    ticketSolo: '1回かぎりのお支払いで、定期購入ではありません',
    ticketSoloPromo: 'いまなら{pourcent}%オフ。お支払いのときに自動で適用されます',
    puces: ['**一致したところと、すれ違ったところ**が1問ずつわかる', '**譲れないこと**と、最優先で話すこと', '**次に話したい4つのテーマ**と、その切り出し方', '**PDFで手元に残せて**、6か月間はオンラインでも読める'],
    pucesSolo: ['**ふたりが近いところと、すれ違うところ**がわかる', '**{autre}さんならこう答えると思うこと**を、あなたの回答と並べて見られる', '**見えていないところ**と、どこから始めればいいか', '**PDFで手元に残せて**、6か月間はオンラインでも読める'],
    sujetPret: '{autre}さんが回答を終えました。ふたりのレポートができています',
    avantPret: 'あとはご注文いただくだけで、ふたりで読めるようになります。',
    titrePret: 'レポートができました',
    p1Pret: '{autre}さんがいま回答を終えました。あなたの回答と、1問ずつ比べてあります。',
    sujetRelance: 'ふたりのレポート、まだ読んでいませんよね？',
    sujetRelanceSolo: 'あなたのレポート、まだ読んでいませんよね？',
    sujetRelancePromo: 'ふたりのレポートが、いまなら{pourcent}%オフです',
    sujetRelancePromoSolo: 'あなたのレポートが、いまなら{pourcent}%オフです',
    avantRelance: '回答は保存されています。あとはレポートを読むだけです。',
    titreRelance: 'レポートはできあがっています',
    p1Relance: 'あなたと{autre}さんの回答を比べて、レポートができあがっています。',
    p1RelanceSolo: '100問の回答が終わり、レポートができあがっています。',
    citation: 'いちばん時間のかかる回答は、もうふたりで終えています。あとは読むだけです！',
    citationSolo: 'いちばん時間のかかるところは終わりました。あとは読むだけです！',
    bouton: 'ふたりのレポートを見る',
    boutonSolo: 'レポートを見る',
    seul: 'このお知らせをお送りするのは、この1回だけです。',
    sujetRepriseMoi: '関係診断は、途中から再開できます',
    avantRepriseMoi: '回答は保存されています。止めたところから再開できます。',
    titreRepriseMoi: '続きから再開できます',
    p1RepriseMoi: '{total}問のうち、{repondu}問に答えています。回答は保存されているので、止めたところから再開できます。',
    p1RepriseDebut: '100問の質問は、いつでも好きなときに、自分のペースで始められます。',
    temps: '終わるまで、**あと{minutes}分ほど**',
    autreFini: '**{autre}さんはもう答え終えています**。あとはあなたの回答だけです',
    autreEnCours: '**{autre}さんは別々に答えます**。あなたの回答は見えません',
    rienAutre: '**{autre}さんには何も送られません**。回答はあなただけのものです',
    gratuit: '**質問に答えるのは無料です**。お支払いは最後に、レポートがほしいときだけです',
    boutonRepriseMoi: '続きから答える',
    boutonRepriseDebut: '答えはじめる',
    seulRepriseMoi: '続きのご案内をお送りするのは、この1回だけです。',
    sujetRepriseAutre: '{autre}さんの回答が、まだ終わっていません',
    sujetRepriseInvite: '{autre}さんが、まだ招待を開いていません',
    avantRepriseAutre: '{autre}さんが答え終えたら、すぐにレポートができます。ひと声かけてみませんか？',
    titreRepriseAutre: 'あとは{autre}さんだけです',
    p1RepriseAutre: 'あなたの回答は保存されています。{autre}さんは、{total}問のうち{repondu}問まで答えています。',
    p1RepriseInvite: 'あなたの回答は保存されていますが、{autre}さんはまだ招待を開いていません。',
    unMessage: '**ひと言送るだけで大丈夫**。{autre}さんは自分のスマホで、止めたところから再開できます',
    renvoyer: '**招待は送り直せます**。あなたのページから、ワンタップで',
    pretDeux: '**ふたりの回答がそろうと**、すぐにレポートができます',
    onEcrit: '**そのときは、メールでお知らせします**',
    boutonRepriseAutre: '{autre}さんに声をかける',
    boutonRepriseInvite: '招待を送り直す',
    seulRepriseAutre: 'この件でメールをお送りするのは、この1回だけです。',
  },
};

// 7,92 € dans la langue du message (centimes en entrée).
export function prixEcrit(centimes, lang) {
  const loc = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', it: 'it-IT', nl: 'nl-NL', ja: 'ja-JP' }[lang] || 'fr-FR';
  return new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR' }).format((Number(centimes) || 0) / 100)
    .replace(/[\u202f\u00a0 ]/g, '\u00a0');
}

// La durée qu'il reste, comptée comme la page de vente (« 20 minutes » pour
// cent questions : la médiane de ceux qui finissent, relevée le 25 octobre
// 2026), arrondie à cinq minutes ; une évaluation seul(e) ajoute ce que
// l'autre répondrait sur 34 à 38 questions (C.percuDemande, depuis le
// 25 octobre 2026 ; avant, sur toutes) : environ 1,36 écran par question.
// Le point sur ma relation : environ douze minutes pour ses 50 questions.
export function minutesRestantes(reste, solo, point) {
  const m = Math.max(0, Number(reste) || 0) * (point ? 0.24 : solo ? 0.27 : 0.2);
  return Math.max(5, Math.round(m / 5) * 5);
}

// quoi : 'pret', 'relance' ou 'reprise'. Pour la reprise, `variante` dit
// qui n'a pas fini : 'moi' (la personne qui reçoit l'e-mail) ou 'autre'
// (l'autre, à deux) ; `progression` est celle de qui n'a pas fini
// ({ repondu, total }), `invite` dit que l'autre n'a pas encore ouvert
// l'invitation, `autreFini` qu'il a fini (variante 'moi', à deux).
function messageRappel(quoi, o) {
  const { lang, mode, moi, autre, url, arret, prix, prixBase, promo } = o;
  const t = TEXTES_RAPPEL[lang] || TEXTES_RAPPEL.fr;
  const point = o.formule === 'point';
  const solo = mode === 'solo' || point;
  // Le point sur ma relation : ses propres textes, ceux du seul(e) sinon.
  const tp = point ? textesPoint(lang).rappel : null;
  const pick = (cle) => (tp && tp[cle] !== undefined ? tp[cle] : solo && t[cle + 'Solo'] ? t[cle + 'Solo'] : t[cle]);
  const prog = o.progression || { repondu: 0, total: 0 };
  // Sans situation, le nombre de questions n'est pas encore connu : cent.
  const reste = Math.max(0, (prog.total || 100) - (prog.repondu || 0));
  // La réduction : { pourcent } du serveur, ou vrai (les tests, les aperçus).
  const pourcent = !promo ? '' : promo.pourcent || Math.round(100 * (1 - (Number(prix) || 0) / (Number(prixBase) || 1)));
  const v = {
    moi, autre,
    prix: prixEcrit(prix, lang), prixBase: prixEcrit(prixBase, lang), prixChacun: prixEcrit(Math.round((Number(prix) || 0) / 2), lang),
    pourcent,
    repondu: prog.repondu || 0, total: prog.total || 0, minutes: minutesRestantes(reste, solo, point),
  };
  const r = (s) => remplir(s, v);
  const commun = { lang, bonjour: r(t.bonjour), alt: t.alt, signature: t.signature, pied: (tp && tp.pied) || t.pied, arret: (tp && tp.arret) || t.arret, arretUrl: arret, url };
  let m;
  if (quoi === 'pret' || quoi === 'relance') {
    const pret = quoi === 'pret';
    const ticket = {
      barre: promo ? v.prixBase : null,
      prix: v.prix,
      phrase: solo ? r(promo ? t.ticketSoloPromo : t.ticketSolo) : r(t.chacun),
    };
    m = {
      sujet: r(pret ? t.sujetPret : pick(promo ? 'sujetRelancePromo' : 'sujetRelance')),
      avant: r(pret ? t.avantPret : pick('avantRelance')),
      titre: r(pret ? t.titrePret : pick('titreRelance')),
      phrase: r(pret ? t.p1Pret : pick('p1Relance')),
      puces: (tp ? tp.puces : solo ? t.pucesSolo : t.puces).map(r),
      citation: pret ? null : r(pick('citation')),
      ticket,
      bouton: r(pick('bouton')),
      note: r(t.conseiller),
      seul: pret ? null : t.seul,
    };
  } else if (o.variante === 'autre') {
    const invite = !!o.invite;
    m = {
      sujet: r(invite ? t.sujetRepriseInvite : t.sujetRepriseAutre),
      avant: r(t.avantRepriseAutre),
      titre: r(t.titreRepriseAutre),
      phrase: r(invite ? t.p1RepriseInvite : t.p1RepriseAutre),
      barre: !invite && prog.total ? { pct: Math.max(4, Math.min(96, Math.round(100 * prog.repondu / prog.total))), texte: prog.repondu + ' / ' + prog.total } : null,
      puces: [invite ? t.renvoyer : t.unMessage, t.pretDeux, t.onEcrit].map(r),
      bouton: r(invite ? t.boutonRepriseInvite : t.boutonRepriseAutre),
      seul: t.seulRepriseAutre,
    };
  } else {
    const debut = (prog.repondu || 0) < 2 || !prog.total;
    m = {
      sujet: r(pick('sujetRepriseMoi')),
      avant: r(pick('avantRepriseMoi')),
      titre: r(pick('titreRepriseMoi')),
      phrase: r(debut ? pick('p1RepriseDebut') : pick('p1RepriseMoi')),
      barre: debut ? null : { pct: Math.max(4, Math.min(96, Math.round(100 * prog.repondu / prog.total))), texte: prog.repondu + ' / ' + prog.total },
      puces: [t.temps, solo ? t.rienAutre : o.autreFini ? t.autreFini : t.autreEnCours, t.gratuit].map(r),
      bouton: r(debut ? t.boutonRepriseDebut : t.boutonRepriseMoi),
      seul: t.seulRepriseMoi,
    };
  }
  const tout = { ...commun, ...m };
  const sujet = insec(m.sujet, lang);
  return { sujet, html: carte({ ...tout, sujet }), texte: texteCarte(tout) };
}

// { sujet, html, texte } : le second vient de finir, le rapport attend.
export function messagePret(o) { return messageRappel('pret', o); }
// { sujet, html, texte } : le rappel unique, un jour après.
export function messageRelance(o) { return messageRappel('relance', o); }
// { sujet, html, texte } : la reprise, une fois, 48 heures sans rien de neuf.
export function messageReprise(o) { return messageRappel('reprise', o); }

// L'offre personnelle (30 novembre 2026, coeur.mjs : OFFRE_POURCENT,
// OFFRE_HEURES), envoyée une fois, à une adresse donnée avec la case qui la
// permet, quand le rapport attend depuis quelques heures. Le sujet dit
// l'offre (L122-8 du Code de la consommation : une offre promotionnelle par
// e-mail se reconnaît dès sa réception) ; le corps dit ses conditions : la
// réduction, sa durée, qu'elle s'applique toute seule au paiement, puis que
// le prix habituel revient (L122-9). Aucun montant en euros : le prix dépend
// de la région du téléphone qui paiera (coeur.mjs, PRIX_REGIONS), et la page
// l'affiche, barré puis réduit. Rien du contenu du rapport, comme les autres.
// Les variantes *Solo : seul(e) et le point, là où la langue distingue.
const TEXTES_OFFRE = {
  fr: {
    sujet: '−{pourcent} % sur votre rapport, pendant {heures} heures',
    avant: 'Votre rapport vous attend : la réduction s\'applique toute seule au paiement.',
    titre: '−{pourcent} % sur votre rapport',
    phrase: 'Votre rapport est prêt : vos réponses et celles de {autre} sont comparées, question par question.',
    phraseSolo: 'Votre rapport est prêt : vous avez répondu aux cent questions.',
    phrasePoint: 'Votre rapport est prêt : vous avez répondu aux 50 questions.',
    ticketPrix: '−{pourcent} %',
    ticketPhrase: 'Pendant {heures} heures, sans code à taper',
    bouton: 'Voir notre rapport à −{pourcent} %',
    boutonSolo: 'Voir mon rapport à −{pourcent} %',
    note: 'La réduction s\'applique toute seule au paiement. Après {heures} heures, le prix habituel revient.',
    seul: 'C\'est la seule offre que nous vous enverrons pour ce rapport.',
    pied: 'Vous recevez ce message parce que vous avez accepté de recevoir les offres de Quiz Couple sur ce rapport, en donnant cette adresse sur quiz-couple.com.',
  },
  en: {
    sujet: '{pourcent}% off your report, for {heures} hours',
    avant: 'Your report is waiting: the discount applies automatically at checkout.',
    titre: '{pourcent}% off your report',
    phrase: 'Your report is ready: your answers and {autre}\'s have been compared, question by question.',
    phraseSolo: 'Your report is ready: you answered the hundred questions.',
    phrasePoint: 'Your report is ready: you answered the 50 questions.',
    ticketPrix: '−{pourcent}%',
    ticketPhrase: 'For {heures} hours, no code needed',
    bouton: 'See our report at {pourcent}% off',
    boutonSolo: 'See my report at {pourcent}% off',
    note: 'The discount applies automatically at checkout. After {heures} hours, the usual price is back.',
    seul: 'This is the only offer we\'ll send you for this report.',
    pied: 'You\'re receiving this email because you agreed to receive Quiz Couple offers about this report when you gave this address on quiz-couple.com.',
  },
  es: {
    sujet: '−{pourcent} % en vuestro informe, durante {heures} horas',
    sujetSolo: '−{pourcent} % en tu informe, durante {heures} horas',
    avant: 'Vuestro informe os espera: el descuento se aplica solo al pagar.',
    avantSolo: 'Tu informe te espera: el descuento se aplica solo al pagar.',
    titre: '−{pourcent} % en vuestro informe',
    titreSolo: '−{pourcent} % en tu informe',
    phrase: 'Vuestro informe está listo: tus respuestas y las de {autre} ya están comparadas, pregunta por pregunta.',
    phraseSolo: 'Tu informe está listo: respondiste a las cien preguntas.',
    phrasePoint: 'Tu informe está listo: respondiste a las 50 preguntas.',
    ticketPrix: '−{pourcent} %',
    ticketPhrase: 'Durante {heures} horas, sin ningún código',
    bouton: 'Ver nuestro informe con un −{pourcent} %',
    boutonSolo: 'Ver mi informe con un −{pourcent} %',
    note: 'El descuento se aplica solo al pagar. Pasadas {heures} horas, vuelve el precio habitual.',
    seul: 'Es la única oferta que te enviaremos para este informe.',
    pied: 'Recibes este mensaje porque aceptaste recibir las ofertas de Quiz Couple sobre este informe al indicar esta dirección en quiz-couple.com.',
  },
  de: {
    sujet: '−{pourcent} % auf euren Bericht, {heures} Stunden lang',
    sujetSolo: '−{pourcent} % auf deinen Bericht, {heures} Stunden lang',
    avant: 'Euer Bericht wartet: Der Rabatt wird beim Bezahlen automatisch abgezogen.',
    avantSolo: 'Dein Bericht wartet: Der Rabatt wird beim Bezahlen automatisch abgezogen.',
    titre: '−{pourcent} % auf euren Bericht',
    titreSolo: '−{pourcent} % auf deinen Bericht',
    phrase: 'Euer Bericht ist fertig: Deine Antworten und die von {autre} sind verglichen, Frage für Frage.',
    phraseSolo: 'Dein Bericht ist fertig: Du hast die hundert Fragen beantwortet.',
    phrasePoint: 'Dein Bericht ist fertig: Du hast die 50 Fragen beantwortet.',
    ticketPrix: '−{pourcent} %',
    ticketPhrase: '{heures} Stunden lang, ohne Code',
    bouton: 'Unseren Bericht mit −{pourcent} % ansehen',
    boutonSolo: 'Meinen Bericht mit −{pourcent} % ansehen',
    note: 'Der Rabatt wird beim Bezahlen automatisch abgezogen. Nach {heures} Stunden gilt wieder der normale Preis.',
    seul: 'Das ist das einzige Angebot, das wir dir für diesen Bericht schicken.',
    pied: 'Du bekommst diese Nachricht, weil du zugestimmt hast, Angebote von Quiz Couple zu diesem Bericht zu erhalten, als du diese Adresse auf quiz-couple.com angegeben hast.',
  },
  it: {
    sujet: '−{pourcent}% sul vostro report, per {heures} ore',
    sujetSolo: '−{pourcent}% sul tuo report, per {heures} ore',
    avant: 'Il vostro report vi aspetta: lo sconto si applica da solo al pagamento.',
    avantSolo: 'Il tuo report ti aspetta: lo sconto si applica da solo al pagamento.',
    titre: '−{pourcent}% sul vostro report',
    titreSolo: '−{pourcent}% sul tuo report',
    phrase: 'Il vostro report è pronto: le tue risposte e quelle di {autre} sono confrontate, domanda per domanda.',
    phraseSolo: 'Il tuo report è pronto: hai risposto alle cento domande.',
    phrasePoint: 'Il tuo report è pronto: hai risposto alle 50 domande.',
    ticketPrix: '−{pourcent}%',
    ticketPhrase: 'Per {heures} ore, senza nessun codice',
    bouton: 'Vedere il nostro report con il −{pourcent}%',
    boutonSolo: 'Vedere il mio report con il −{pourcent}%',
    note: 'Lo sconto si applica da solo al pagamento. Dopo {heures} ore, torna il prezzo abituale.',
    seul: 'È l\'unica offerta che ti invieremo per questo report.',
    pied: 'Ricevi questo messaggio perché hai accettato di ricevere le offerte di Quiz Couple su questo report, indicando questo indirizzo su quiz-couple.com.',
  },
  nl: {
    sujet: '{pourcent}% korting op jullie rapport, {heures} uur lang',
    sujetSolo: '{pourcent}% korting op je rapport, {heures} uur lang',
    avant: 'Jullie rapport wacht op je: de korting gaat er bij het betalen vanzelf af.',
    avantSolo: 'Je rapport wacht op je: de korting gaat er bij het betalen vanzelf af.',
    titre: '{pourcent}% korting op jullie rapport',
    titreSolo: '{pourcent}% korting op je rapport',
    phrase: 'Jullie rapport is klaar: jouw antwoorden en die van {autre} zijn vergeleken, vraag voor vraag.',
    phraseSolo: 'Je rapport is klaar: je hebt de honderd vragen beantwoord.',
    phrasePoint: 'Je rapport is klaar: je hebt de 50 vragen beantwoord.',
    ticketPrix: '−{pourcent}%',
    ticketPhrase: '{heures} uur lang, zonder code',
    bouton: 'Bekijk ons rapport met {pourcent}% korting',
    boutonSolo: 'Bekijk mijn rapport met {pourcent}% korting',
    note: 'De korting gaat er bij het betalen vanzelf af. Na {heures} uur geldt weer de gewone prijs.',
    seul: 'Dit is de enige aanbieding die we je voor dit rapport sturen.',
    pied: 'Je krijgt dit bericht omdat je hebt ingestemd met aanbiedingen van Quiz Couple over dit rapport, toen je dit adres op quiz-couple.com opgaf.',
  },
  // Le japonais, pour que la carte soit complète : aucune évaluation
  // japonaise n'a la case de l'accord (retirée le 4 décembre 2026, avant
  // l'ouverture du japonais), cet e-mail ne part donc à personne.
  ja: {
    sujet: '{heures}時間限定：ふたりのレポートが{pourcent}%オフ',
    sujetSolo: '{heures}時間限定：あなたのレポートが{pourcent}%オフ',
    avant: 'レポートができあがっています。割引は、お支払いのときに自動で適用されます。',
    titre: 'ふたりのレポートが{pourcent}%オフ',
    titreSolo: 'あなたのレポートが{pourcent}%オフ',
    phrase: 'レポートができあがっています。あなたと{autre}さんの回答を、1問ずつ比べました。',
    phraseSolo: 'レポートができあがっています。100問の回答が終わっています。',
    phrasePoint: 'レポートができあがっています。50問の回答が終わっています。',
    ticketPrix: '{pourcent}%OFF',
    ticketPhrase: '{heures}時間限定。コードの入力はいりません',
    bouton: 'ふたりのレポートを{pourcent}%オフで見る',
    boutonSolo: 'レポートを{pourcent}%オフで見る',
    note: '割引は、お支払いのときに自動で適用されます。{heures}時間が過ぎると、通常の価格に戻ります。',
    seul: 'このレポートについての割引のご案内は、この1回だけです。',
    pied: 'quiz-couple.comでこのアドレスを入力したときに、このレポートについてQuiz Coupleからのお得なご案内を受け取ることに同意いただいたため、このメールをお送りしています。',
  },
};

// { sujet, html, texte } : l'offre personnelle. `pourcent` et `heures`
// viennent de coeur.mjs (le serveur les passe).
export function messageOffre(o) {
  const { lang, mode, moi, autre, url, arret, pourcent, heures } = o;
  const t = TEXTES_RAPPEL[lang] || TEXTES_RAPPEL.fr;
  const f = TEXTES_OFFRE[lang] || TEXTES_OFFRE.fr;
  const point = o.formule === 'point';
  const solo = mode === 'solo' || point;
  const tp = point ? textesPoint(lang).rappel : null;
  const pick = (cle) => (solo && f[cle + 'Solo'] !== undefined ? f[cle + 'Solo'] : f[cle]);
  const v = { moi, autre, pourcent, heures };
  const r = (s) => remplir(s, v);
  const tout = {
    lang, bonjour: r(moi ? t.bonjour : t.bonjourSans), alt: t.alt, signature: t.signature,
    pied: f.pied, arret: (tp && tp.arret) || t.arret, arretUrl: arret, url,
    sujet: r(pick('sujet')),
    avant: r(pick('avant')),
    titre: r(pick('titre')),
    phrase: r(point ? f.phrasePoint : solo ? f.phraseSolo : f.phrase),
    puces: (tp ? tp.puces : solo ? t.pucesSolo : t.puces).map(r),
    ticket: { barre: null, prix: r(f.ticketPrix), phrase: r(f.ticketPhrase) },
    bouton: r(pick('bouton')),
    note: r(f.note),
    seul: f.seul,
  };
  const sujet = insec(tout.sujet, lang);
  return { sujet, html: carte({ ...tout, sujet }), texte: texteCarte(tout) };
}

// L'envoi par l'API de Resend. Renvoie { ok, id } ou lève une erreur.
export function creerCourriel({ cle, fetch: f = fetch }) {
  return {
    async envoyer({ a, sujet, html, texte, pieces, lang }) {
      const r = await f('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + cle, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: expediteur(lang),
          to: [a],
          reply_to: REPONDRE_A,
          subject: sujet,
          html,
          text: texte,
          attachments: (pieces || []).map((p) => ({ filename: p.nom, content: enBase64(p.octets) })),
        }),
      });
      const corps = await r.text();
      if (!r.ok) throw new Error('resend ' + r.status + ' ' + corps.slice(0, 200));
      let id = null;
      try { id = JSON.parse(corps).id || null; } catch { id = null; }
      return { ok: true, id };
    },
  };
}
