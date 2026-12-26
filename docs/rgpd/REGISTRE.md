# Registre des traitements de Quiz Couple

Tenu au titre de l'article 30 du RGPD. Une entreprise de moins de 250
personnes en est dispensée, sauf quand elle traite des données sensibles :
l'évaluation de couple en traite (vie sexuelle, convictions, opinions), le
registre est donc obligatoire. Il se tient à jour à chaque nouveau
traitement, et se montre à la CNIL si elle le demande.

Relevé le 22 octobre 2026 à partir de la base de production (étape « Les
données personnelles et leur âge » du workflow `supabase-inventaire.yml`, à
relancer pour le mettre à jour) et du code du dépôt.

## Le responsable du traitement

Visibilitea, entreprise individuelle de Thomas Owaller, 4 rue de Bruges,
67000 Strasbourg, SIRET 940 106 800 00011. Contact : le formulaire de contact
du site. Pas de délégué à la protection des données (non obligatoire).

## Les sous-traitants

| Sous-traitant | Ce qu'il fait | Où | Cadre |
|---|---|---|---|
| Supabase | base de données, stockage des rapports PDF, fonctions serveur | région du projet, à vérifier (la politique dit Union européenne) | accord de sous-traitance (DPA) de Supabase |
| Stripe Payments Europe | paiement de l'évaluation | Irlande | conditions de Stripe, DPA inclus |
| Resend | envoi des e-mails (lien du rapport, rapport prêt, liens ; le rappel et la reprise jusqu'au 22 novembre 2026) ; le rapport lui-même n'y passe pas | États-Unis | clauses contractuelles types |
| Brevo (Sendinblue SAS) | envoi des e-mails aux abonnés (parcours e-mail) : adresse, prénom et langue au moment de l'envoi, effacés quand l'adresse n'est plus abonnée | France (UE) | accord de sous-traitance de Brevo |
| GitHub (Pages) | hébergement des pages du site | États-Unis | conditions de GitHub |
| Google (Analytics 4) | mesure d'audience, seulement avec le consentement | États-Unis | consentement via la plateforme TCF |
| The Moneytizer et ses partenaires | publicité, personnalisée seulement avec le consentement | UE et ailleurs (`ads.txt`) | consentement via la plateforme TCF |
| Google (AdSense) | publicité, personnalisée seulement avec le consentement ; en essai à côté de The Moneytizer depuis le 5 décembre 2026, sur les appareils tirés au sort | États-Unis | consentement via la plateforme TCF |

## Les traitements

### 1. L'évaluation de couple

- **Finalité** : produire le rapport d'évaluation du couple.
- **Personnes** : les deux partenaires, ou une seule personne en mode seul(e).
- **Données** :
  - les prénoms et, s'il est donné, le genre ;
  - la situation du couple ;
  - les réponses aux cent questions, dont des données sensibles (article 9) ;
  - en seul(e), ancienne formule, ce que la personne imagine des réponses de l'autre ;
  - en seul(e) depuis le 4 novembre 2026, « Le point sur ma relation » (`bilans.formule = 'point'`) : cinquante réponses sur sa propre relation, dont six sur la sécurité (peur, contrôle, humiliation, isolement, violences ou menaces, relations sexuelles forcées), sans situation ni supposition sur l'autre ; dès qu'une réponse de sécurité donne un signal, plus aucun e-mail non demandé (`rappels_off`) ;
  - une adresse e-mail par personne ;
  - du 30 novembre au 4 décembre 2026, la date où chacun a coché la case qui acceptait les offres de Quiz Couple sur son rapport (`a_offres`, `b_offres`, la case n'est plus proposée depuis), et l'offre ouverte, par cet e-mail ou, depuis le 4 décembre 2026, sur la page au retour (`offre_le`, `offre_fin`, `paiement_offre`) ;
  - une empreinte salée de l'adresse IP ;
  - les empreintes des liens personnels.
- **Base légale** : le consentement explicite de chacun pour ses propres réponses (case cochée avant la première question). L'âge de 18 ans est exigé.
- **Destinataires** : les deux partenaires, chacun voyant les réponses de l'autre dans le rapport. Aucun autre.
- **Durée** :
  - 60 jours après la dernière réponse sans paiement ;
  - six mois après le paiement, PDF et adresses compris (`bilan_menage`, pg_cron chaque nuit) ;
  - suppression immédiate possible depuis le rapport.
  - Seuls des compteurs anonymes restent (`bilan_compteurs`), y compris, pour le point, les réponses du départ (motif, priorité, durée) et ce que dit le rapport (état, attachement, engagement, niveau de sécurité), comptés par jour sans rien qui permette de retrouver l'évaluation.
- **Sécurité** :
  - table fermée à la clé publique ;
  - liens tirés au hasard, gardés en empreinte ;
  - PDF dans un stockage privé, lien de téléchargement de dix minutes ;
  - l'e-mail du rapport ne porte qu'un lien personnel, jamais le PDF (depuis le 22 octobre 2026).

### 2. Le paiement de l'évaluation

- **Finalité** : encaisser le prix et envoyer le rapport payé.
- **Données** : le numéro de la session Stripe, le montant, l'adresse e-mail du reçu. Le numéro de carte n'est jamais vu (Stripe).
- **Base légale** : l'exécution du contrat ; les obligations comptables.
- **Durée** :
  - dans la base, avec l'évaluation (six mois) ;
  - chez Stripe, selon ses obligations ;
  - le livre des recettes se tient à partir des exports de Stripe.

### 3. Les e-mails de l'évaluation

- **Finalité** : envoyer le lien personnel du rapport (le PDF n'est plus joint depuis le 22 octobre 2026), dire que le rapport est prêt, et le lien perdu (« Recevoir mon lien », « Retrouver mon évaluation »). Du 21 octobre au 22 novembre 2026, aussi un seul rappel 24 heures après le « prêt », et du 24 octobre au 22 novembre 2026 une seule reprise 48 heures sans rien de neuf (réponses pas finies, ou l'autre qui n'a pas fini) : arrêtés ce jour-là, faute d'effet (RELANCES_ACTIVES et REPRISES_ACTIVES de serveur.mjs). Depuis le 30 novembre 2026, l'offre personnelle : un seul e-mail par évaluation, six heures après que le rapport est prêt, s'il n'est pas payé, qui propose une réduction pendant 48 heures (coeur.mjs, OFFRE_* ; serveur.mjs, `offrir`), seulement aux adresses dont la personne a coché la case des offres. Depuis le 4 décembre 2026, la case n'est plus proposée : l'offre (25 %) s'ouvre sur la page quand on revient sur le rapport, sans e-mail (serveur.mjs, `ouvrirOffre`), au moins six heures après qu'il est prêt, une heure depuis le 7 décembre 2026, et l'e-mail ne part plus qu'aux cases cochées avant ce jour-là, toujours six heures après le rapport prêt. L'offre est arrêtée depuis le 21 décembre 2026, au retour comme par e-mail (OFFRES_ACTIVES et OFFRE_AU_RETOUR à faux) ; une offre déjà ouverte garde son prix jusqu'à sa fin.
- **Données** : l'adresse e-mail et les prénoms, et pour l'offre la date de l'accord. Jamais une réponse.
- **Base légale** : l'exécution du contrat pour le rapport et les liens. Pour le message « prêt » (et, jusqu'au 22 novembre 2026, le rappel et la reprise) : annoncés sous le champ de l'adresse (la reprise seulement aux adresses données sous la phrase qui l'annonce, `a_reprise`, `b_reprise`), avec un lien d'arrêt. Pour l'offre personnelle par e-mail, de la prospection commerciale (article L34-5 du code des postes et des communications électroniques) : le consentement préalable de la personne, par une case à part, facultative et jamais cochée d'avance, sous le champ de l'adresse (« J'accepte de recevoir par e-mail les offres de Quiz Couple sur ce rapport », proposée du 30 novembre au 4 décembre 2026), dont la date est gardée comme preuve (article 7 du RGPD) ; il se retire par le lien d'arrêt de l'e-mail (`rappels_off`) ou en écrivant depuis la page de contact. L'offre affichée sur la page au retour n'envoie rien et ne lit que l'état de l'évaluation (rapport prêt depuis une heure, six jusqu'au 7 décembre 2026, pas payé) : l'exécution du contrat, comme le prix ; les CGV disent que ce prix est personnalisé et comment. Jamais au point sur ma relation quand une réponse de sécurité donne un signal.
- **Durée** : celle de l'évaluation, la date de l'accord comprise.
- **Limite** : ces adresses ne servent à rien d'autre. Le consentement donné dit « uniquement dans le but de fournir le rapport d'évaluation », elles n'entrent donc jamais dans une liste d'envoi de conseils ou de nouveautés ; l'offre personnelle ne porte que sur ce rapport, et ne part qu'aux adresses qui l'ont acceptée à part.

### 4. Les abonnés e-mail

- **Origine** : la porte des résultats et l'e-book.
- **Finalité** : envoyer des conseils pour le couple et les nouveautés du site, dans la langue de la personne.
- **Données** :
  - l'adresse e-mail et la langue ;
  - la page d'où vient l'adresse ;
  - les dates de l'accord, de l'inscription et de la désinscription ;
  - le nombre de fois où l'adresse a été laissée ;
  - une empreinte salée de l'adresse IP ;
  - un jeton de désinscription ;
  - le prénom, si la personne le donne : facultatif, demandé une fois les résultats débloqués. Seulement des lettres, et accepté seulement avec la clé d'une heure rendue à l'adresse, pour que personne ne puisse écrire un prénom sur l'adresse d'un autre.
  - Pas de nom de famille. Les envois doivent prévoir un repli quand le prénom manque.
- **Base légale** : le consentement (case « J'ai 15 ans ou plus et j'accepte de recevoir les conseils et nouveautés de Quiz Couple par e-mail », âge du consentement seul en France, article 45 de la loi Informatique et Libertés).
- **Durée** (`rgpd_menage`, pg_cron chaque nuit) :
  - trois ans après le dernier contact (`maj_le`, la dernière fois que l'adresse a été laissée : les ouvertures ne sont pas suivies) ;
  - trois mois après une désinscription ou une adresse invalide.
- **Les envois** (parcours e-mail, 24 octobre 2026, `docs/emailing/CONCEPTION.md`) : un e-mail peu après l'adresse (dans la minute depuis le 29 octobre 2026), et jusqu'au 22 novembre 2026 un second trois jours après, arrêté ce jour-là ; jamais pour les adresses de l'e-book. Aucun suivi des ouvertures ni des clics par personne. `emails_envois` garde, par adresse et par e-mail, la date d'envoi et ce que Brevo en a dit (remis, rebond doux, plainte, désinscription), effacé avec l'adresse ou au bout de 13 mois ; un rebond dur supprime l'adresse.
- **Au 22 octobre 2026** : 543 adresses actives, la plus ancienne du 22 août 2026.

### 5. Les demandes de l'e-book

- **Finalité** : envoyer l'e-book, puis l'adresse est recopiée dans les abonnés une fois confirmée.
- **Données** : le prénom, l'adresse e-mail, la confirmation de l'adresse et la date du dernier e-mail de confirmation.
- **Base légale** : le consentement.
- **Durée** (`rgpd_menage`) :
  - 30 jours pour une adresse jamais confirmée ;
  - trois ans pour les autres ;
  - 30 jours après une demande de retrait.
- **Au 22 octobre 2026** : 15 demandes.

### 6. Les avis

- **Finalité** : publier les avis sur les tests, et empêcher les doublons.
- **Données** :
  - le prénom et le commentaire, publiés ;
  - la note ;
  - la langue de la page ;
  - l'adresse IP, pour reconnaître un deuxième avis.
- **Base légale** : l'intérêt légitime (avis volontairement publiés ; lutte contre les abus).
- **Durée** :
  - l'avis reste publié tant que la page existe, et se supprime sur demande ;
  - un avis non approuvé est effacé après 30 jours (`cleanup-old-reviews`) ;
  - l'adresse IP est effacée après six mois (`rgpd_menage`).
- **Au 22 octobre 2026** : 531 avis, dont 14 ont encore une adresse IP.

### 7. Le formulaire de contact

- **Finalité** : répondre aux messages.
- **Données** : nom, prénom, adresse e-mail, téléphone s'il est donné, le message, l'adresse IP (limite de cinq messages par heure).
- **Base légale** : l'intérêt légitime (répondre à une demande).
- **Durée** : un an après l'envoi (`rgpd_menage`).

### 8. Les quiz personnalisés

- **Finalité** : partager un quiz créé par une personne, par son lien.
- **Données** : le quiz et l'adresse IP de la personne qui l'a créé (limite de créations).
- **Base légale** : l'intérêt légitime.
- **Durée** : une semaine, quiz et adresse IP compris (`cleanup-expired-custom-quizzes`).

### 9. La mesure d'audience du site

- **Finalité** : compter les pages vues, les parties lancées et finies, les votes et les profils obtenus.
- **Données** :
  - l'adresse de la page ;
  - un numéro de visite tiré au hasard, renouvelé après trente minutes sans page ;
  - le domaine d'origine ;
  - pendant un essai entre deux régies publicitaires (depuis le 5 décembre 2026), le groupe de l'appareil, « adsense » ou « regie », tiré au sort et gardé sept jours dans le navigateur (`qc-regie`), pour comparer les pages par visite et le revenu des deux groupes.
  - Aucune adresse IP, aucun identifiant durable.
- **Base légale** : l'intérêt légitime. Mesure exemptée de consentement : premier parti, statistiques d'ensemble, rien de croisé.
- **Durée** : lignes brutes 35 jours, agrégats treize mois.
- **La page du livre** (depuis le 14 novembre 2026, table `livre_evenements`) : ce qu'on fait sur la page, une ligne par geste (page affichée, partie de la page vue, page du livre ouverte, question ouverte, clic vers Amazon), avec le même numéro de visite, la langue de la page et, pour la page affichée, d'où vient la visite (bouton du menu ou du pied de page, chemin d'une page du site, nom d'un autre site, jamais son adresse complète). Mêmes exclusions et même base légale. Lignes gardées 400 jours, effacées chaque nuit (pg_cron `livre-menage`).

### 10. Google Analytics et publicité

- **Finalité** : mesure d'audience de Google, et publicité, personnalisée ou non.
- **Base légale** : le consentement, recueilli par la plateforme InMobi Choice (TCF v2.3 de l'IAB Europe), qui le transmet à chaque partenaire, Google compris (AdSense depuis le 5 décembre 2026). Les signaux de Google partent refusés tant qu'il n'y a pas de réponse.
- **Durée** : celle des partenaires, réglable depuis « Gérer mes cookies ».
- **Le message aux bloqueurs de publicités** (depuis le 22 décembre 2026) : chez qui a un bloqueur, et chez eux seuls, le site charge le message de Google « Récupération sur le blocage des annonces ». Google dépose alors les cookies FCCDCF (390 jours) et FCNEC (365 jours). Le site garde sur l'appareil deux dates, sans identifiant : un bloqueur a été vu (`qc-bloqueur`, trente jours) et le message a été fermé (`qc-soutien`, sept jours).

### 11. La sécurité du site

- **Finalité** :
  - freiner les écritures en rafale de la clé publique (`frein_anon`) ;
  - limiter les essais de connexion à l'administration (`admin_connexions_ratees`).
- **Données** : l'adresse IP, dans un compteur.
- **Base légale** : l'intérêt légitime (sécurité).
- **Durée** :
  - une minute pour le frein ;
  - un jour pour les connexions ratées (effacées par `verify-admin`).

### 12. Le mode à distance

- **Finalité** : jouer à deux sur deux téléphones.
- **Données** : les prénoms et les réponses, qui passent par un canal Supabase Realtime sans être enregistrés. Seule la fin d'une partie est comptée, sans rien qui identifie.

### 13. Les célibataires de l'évaluation seul(e)

Depuis le 25 octobre 2026, le départ de l'évaluation seul(e) demande « Où en
êtes-vous ? » (en couple, c'est compliqué, célibataire). La réponse n'est
qu'un compteur anonyme par jour (`bilan_compteurs`, `statut_solo`). Un
célibataire ne crée pas d'évaluation : il répond à une petite enquête.

- **Finalité** : savoir si une évaluation payante pour célibataires vaut la peine d'être faite, et ce qu'elle devrait contenir ; prévenir, une seule fois, ceux qui le demandent le jour où elle sort.
- **Données** (`bilan_celib`, action `celib` de la fonction `bilan`) :
  - les sujets cochés parmi huit, une idée en texte libre (300 signes au plus), la langue du site et la date ;
  - l'adresse e-mail, facultative, une seule ligne par adresse (une nouvelle réponse remplace l'ancienne), et la date de l'accord ;
  - la date de l'e-mail qui annonce l'évaluation (`notifie_le`), une fois envoyé.
  - Pas de prénom, pas d'adresse IP enregistrée (la limite de dix réponses par heure et par connexion vit en mémoire de la fonction, avec quatre cents par jour en tout).
- **Base légale** : le consentement pour l'adresse (case « J'ai 15 ans ou plus et j'accepte de recevoir un e-mail de Quiz Couple le jour où l'évaluation pour célibataires sera prête »), qui ne vaut que pour cet e-mail-là : l'adresse ne va ni dans les abonnés ni dans le parcours e-mail. Le reste de l'enquête est anonyme.
- **Durée** (`rgpd_menage`) :
  - l'adresse et la date de l'accord sont effacées 30 jours après l'e-mail de l'annonce ;
  - la réponse entière, adresse comprise, est effacée un an après la dernière réponse (`maj_le`).
- **Qui la voit** : l'onglet Évaluation de l'admin montre les comptes et les idées, jamais une adresse (`get_bilan_celib`).
- **La carte des tests célibataires** (du 4 novembre au 23 décembre 2026, `js/celib-bientot.js`, retirée le 24 décembre) : la même enquête, à l'écran de résultat des seize tests célibataires. La réponse garde en plus la page du test (`source`) et la situation choisie (`situation` : jamais en couple, rupture de moins d'un an, histoires qui se répètent, autre). Les vues et les clics de la carte ne sont que des compteurs par page et par jour (`celib_carte_vue`, `celib_carte_clic`) ; l'appareil garde trente jours la date de sa réponse (`qc-celib-repondu`, localStorage) pour ne plus montrer la carte, et une marque par page dans sessionStorage pour ne compter qu'une vue et un clic. Mêmes durées, même case pour l'adresse (16 ans en néerlandais, 15 ailleurs).

### 14. Le bilan célibataire (24 décembre 2026)

- **Finalité** : établir et fournir un rapport à une personne célibataire qui répond à quarante questions.
- **Données** (table `bilans`, `formule = 'celib'`) : le prénom, le genre s'il est donné, les quarante réponses (âge par tranche, situation, envies, caractère, attachement, freins, confiance, rencontres), l'adresse e-mail du rapport, ce que Stripe renvoie du paiement. Aucune question sur la sexualité, l'orientation, la santé, la religion ni la politique.
- **Base légale** : le consentement explicite donné avant la première question (case « J'ai 18 ans ou plus et j'accepte... »), par prudence, les réponses étant intimes ; l'exécution du contrat pour le paiement et l'envoi.
- **Destinataires** : la personne seule, par son lien personnel. Sous-traitants : ceux de l'évaluation (Supabase, Stripe, Resend).
- **Durée** : 60 jours après la dernière réponse sans paiement, six mois après le paiement, PDF et adresse compris (le ménage de l'évaluation) ; suppression immédiate depuis la page. Il ne reste que des compteurs anonymes par jour (âge, situation, profil, frein le plus lourd, parties, entrées, ventes).

### Le thème astral de couple (24 novembre 2026)

- **Finalité** : calculer et afficher le rapport d'astrologie d'un couple, et envoyer une fois son lien par e-mail.
- **Personnes** : les deux personnes du couple.
- **Données** (`astro_rapports`) :
  - les deux prénoms et le genre de chacun ;
  - les deux dates de naissance, les heures si elles sont données, le fuseau du navigateur ;
  - ce que Stripe renvoie du paiement : session, paiement, montant, adresse e-mail ;
  - l'empreinte du lien personnel du rapport.
- **Base légale** : l'exécution du contrat (l'achat du rapport). L'âge de 18 ans est exigé.
- **Destinataires** : les personnes qui ont le lien du rapport. Aucun autre.
- **Durée** :
  - trente jours pour une commande pas payée ;
  - six mois après le paiement (`astro_menage`, pg_cron `astro-menage` chaque nuit) ;
  - suppression immédiate possible depuis le rapport.
  - Seuls des compteurs anonymes restent (`astro_compteurs`, 400 jours).
- **Sécurité** : table fermée à la clé publique, écrite par la fonction `astro` avec la clé de service ; lien tiré au hasard, gardé en empreinte ; l'aperçu gratuit se calcule dans le navigateur, sans rien envoyer.

## Ce qui reste à faire

- **L'analyse d'impact de l'évaluation de couple** est dans `docs/rgpd/AIPD-evaluation.md`, avec son plan d'action. Thomas la valide en la signant.
- **Les accords de sous-traitance** de Supabase, Stripe et Resend, à télécharger et à garder avec ce registre.
- **La région du projet Supabase**, à vérifier dans le tableau de bord (Project Settings, General).
- **L'e-mail des célibataires** : le bilan célibataire est sorti le 24 décembre 2026. Les adresses de `bilan_celib` (et celles-là seulement) reçoivent un seul e-mail (`bilan-celib-sortie.yml`, action `prevenir_celib`, cinquante par jour au plus ; toutes prévenues le 26 décembre 2026), puis `notifie_le` est posé et `rgpd_menage` les efface trente jours après. Aucune adresse ne sort de la base ni ne s'écrit dans un journal.
- **Les envois aux abonnés** : Brevo est nommé dans la politique (24 octobre 2026). Garder son accord de sous-traitance avec ce registre, et vérifier dans Brevo que le suivi des ouvertures et des clics est anonymisé pour les contacts sans consentement.
