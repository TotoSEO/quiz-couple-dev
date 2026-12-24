# Bilan de couple : brancher Stripe, l'envoi des rapports et ouvrir la vente

Ce guide dit, dans l'ordre, tout ce qu'il faut faire pour que le bilan se
vende. Le code est prêt : il manque un compte Stripe, un compte Resend (pour
envoyer le rapport PDF par e-mail), leurs clés, et l'adresse du vendeur.
Compter une heure, plus le délai de vérification de Stripe (souvent quelques
minutes, parfois un ou deux jours).

Tant que rien n'est fait, rien ne se passe : la page du bilan existe mais
n'est pas indexée, aucun lien du site n'y mène, et l'écran de paiement dit
que le paiement « ouvre très bientôt ».

## 1. Ce qui se déploie tout seul à la fusion

- `bilan-base.yml` applique la migration `20261018120000_bilan_couple.sql` :
  table `bilans`, compteurs de l'entonnoir (`bilan_compteurs`), espace de
  stockage privé `bilan-rapports` pour les PDF, ménage de chaque nuit,
  déclenchement de la fabrique des rapports, `get_bilan_tableau` pour
  l'admin.
- `deploy-functions.yml` déploie les fonctions `bilan` (l'application) et
  `bilan-stripe` (le webhook), sans vérification de JWT
  (`supabase/config.toml`), et `admin-stats` avec `get_bilan_tableau`.
- `bilan-rapport.yml` (la fabrique des PDF) est lancé par la base elle-même,
  avec le jeton GitHub déjà rangé dans le Vault pour l'horloge des réseaux
  sociaux, et utilise les secrets `SUPABASE_ACCESS_TOKEN` et
  `SUPABASE_PROJECT_REF` déjà présents dans le dépôt.

Rien à faire à la main pour ces points. Relancer un workflow (« Run
workflow ») est toujours sans risque.

## 2. L'envoi des e-mails (Resend)

Le rapport part en PDF, en pièce jointe, depuis `noreply@quiz-couple.com`,
réponses vers `infoquizcouple@gmail.com`. Sans clé Resend, tout marche sauf
l'e-mail : le rapport reste téléchargeable sur la page.

1. Créer un compte sur resend.com (l'offre gratuite suffit : 3 000 e-mails
   par mois, 100 par jour).
2. Domains > Add domain : `quiz-couple.com`. Resend donne trois ou quatre
   enregistrements DNS (SPF, DKIM, et un MX pour le sous-domaine d'envoi) à
   ajouter chez le registraire du domaine. Attendre que le domaine passe
   « Verified » : sans ça, les e-mails partent en indésirables ou pas du
   tout.
3. API Keys > Create API key, droit « Sending access » sur ce domaine.
4. Supabase > Project Settings > Edge Functions > Secrets : ajouter
   `RESEND_API_KEY` = la clé `re_...`.

## 3. Le compte Stripe

1. Créer le compte sur stripe.com, pays France, type d'entreprise
   « Entreprise individuelle », nom Visibilitea, SIRET 940 106 800 00011,
   avec l'IBAN du compte où recevoir les virements et une pièce d'identité.
2. Paramètres > Informations publiques sur l'entreprise :
   - nom public : Quiz Couple ;
   - libellé sur les relevés bancaires : `QUIZ COUPLE` (c'est ce que la
     personne verra sur son relevé ; un libellé inconnu fait des
     contestations) ;
   - e-mail et site du support : infoquizcouple@gmail.com et
     https://quiz-couple.com/contact/.
3. Paramètres > E-mails clients : cocher « Paiements réussis » et
   « Remboursements ». Le reçu de Stripe est la confirmation de commande
   « sur un support durable » qu'exige la loi : les conditions de vente le
   disent, il doit donc partir.
4. Paramètres > Moyens de paiement : carte, Apple Pay et Google Pay sont
   actifs par défaut. Rien d'autre à activer. La page de paiement est
   hébergée par Stripe : pas de domaine à faire vérifier pour Apple Pay.

La TVA ne s'applique pas (franchise en base, article 293 B du CGI) : ne rien
configurer dans Stripe Tax.

## 4. Essayer d'abord en mode test

Stripe a un mode test (interrupteur en haut à droite du tableau de bord),
avec ses propres clés. Les paiements y sont faux. **Avec une clé de test, le
paiement s'ouvre sur la page du bilan même tant qu'elle n'est pas publique**
(la fonction prévient la page, `paiementTest`) : on peut tout essayer sur le
vrai site, sans que personne d'autre ne le voie.

1. Développeurs > Clés API (mode test) : copier la clé secrète `sk_test_...`.
2. Supabase > Project Settings > Edge Functions > Secrets : ajouter
   `STRIPE_SECRET_KEY` = la clé `sk_test_...`.
3. Développeurs > Webhooks (mode test) > Ajouter une destination :
   - URL : `https://<projet>.supabase.co/functions/v1/bilan-stripe`
     (`<projet>` est l'identifiant du projet Supabase, celui de
     `SUPABASE_PROJECT_REF`) ;
   - événements : `checkout.session.completed`,
     `checkout.session.async_payment_succeeded` et `charge.refunded` (ce
     dernier fait apparaître les remboursements dans l'admin) ;
   - une fois créée, afficher sa « clé secrète de signature » `whsec_...` et
     la mettre dans le secret Supabase `STRIPE_WEBHOOK_SECRET`.
4. Faire une évaluation à deux sur https://quiz-couple.com/evaluation-de-couple/ (deux
   téléphones, ou deux navigateurs). Le premier qui a fini ses réponses voit
   l'offre : y mettre son adresse e-mail, cocher la case et payer avec la
   carte de test `4242 4242 4242 4242`, n'importe quelle date future,
   n'importe quel code. Puis finir les réponses du second.
5. Vérifier :
   - au retour de Stripe, la page dit que le rapport est réglé et qu'il
     arrivera dès que l'autre aura fini ;
   - dans Stripe > Webhooks, l'événement est marqué « 200 » ;
   - quand le second a fini, dans les dix minutes : GitHub > Actions >
     « Bilan de couple · rapports PDF » a tourné, l'e-mail est arrivé avec
     le PDF, et la page des deux montre le rapport et le bouton « Télécharger
     le PDF » ;
   - dans l'admin, onglet Bilan : une vente, un PDF envoyé.
6. Rembourser ce paiement de test dans Stripe : l'admin le compte dans
   « remboursé » au prochain chargement.

Le retour sur la page débloque le paiement à lui seul (la page relit la
session de paiement chez Stripe) ; le webhook est le filet de sécurité quand
la personne ferme l'onglet avant de revenir. Les deux doivent marcher.

## 5. Les mentions légales du vendeur

Dans `static-site/build/config.js`, objet `VENDEUR` : le nom (Visibilitea),
le statut (entreprise individuelle de Thomas Owaller), le SIRET et, depuis le
19 octobre 2026, l'adresse (4 rue de Bruges, 67000 Strasbourg) sont remplis.
Les mentions légales et les conditions de vente les affichent ; le build
prévient (« bilan ouvert sans SIRET ou sans adresse ») si l'un des deux
manque.

Pas de médiateur de la consommation (choix de Thomas, 18 octobre 2026) : la
section « Réclamations » des conditions de vente s'écrit sans. La loi
(article L612-1 du Code de la consommation) en demande un à tout vendeur à
des particuliers ; pour en ajouter un plus tard, il suffit de déclarer
`mediateur: { nom, site }` dans `VENDEUR`, et la phrase revient d'elle-même
dans les cinq langues.

## 6. Passer en réel et ouvrir

1. Stripe, mode réel : Développeurs > Clés API > clé secrète `sk_live_...`
   dans le secret Supabase `STRIPE_SECRET_KEY` (elle remplace la clé de
   test).
2. Stripe, mode réel : refaire le webhook du point 4 (les webhooks du mode
   test ne servent pas en réel) et mettre sa nouvelle clé `whsec_...` dans
   `STRIPE_WEBHOOK_SECRET`.
3. Vérifier que tout est en place sans rien créer : GitHub > Actions >
   « Évaluation de couple · santé » > « Run workflow » (`bilan-sante.yml`).
   Il liste les noms des secrets posés chez Supabase (jamais leurs valeurs)
   et échoue si `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` ou
   `RESEND_API_KEY` manque, vérifie que les fonctions `bilan`,
   `bilan-stripe` et `lead-capture` répondent, que le webhook refuse un
   événement sans signature, joue une évaluation fictive jusqu'à la page de
   paiement (`_shared/bilan/sonde-vente.mjs` : créée, remplie d'un coup,
   paiement demandé comme le fait la page, adresse `checkout.stripe.com`
   attendue, puis supprimée ; rien n'est payé, la session Stripe expire
   seule en 24 heures ; elle laisse une évaluation « sonde » dans les
   compteurs du jour de l'admin, jamais une vente), et dit si la page de
   vente publiée est ouverte ou fermée. À relancer après tout changement de
   clé, et dès que des évaluations finissent sans qu'aucun paiement ne
   s'ouvre : quand Stripe refuse de créer la session (compte pas encore
   activé pour les paiements réels, clé révoquée), la page écrit « erreur
   serveur » et l'admin ne compte rien, la sonde est le seul moyen de le
   voir.
4. `static-site/build/config.js` : `BILAN_OUVERT = true`. À la publication
   suivante :
   - la page est indexée et entre dans le plan du site, en tête des tests de
     couple du menu, de l'accueil et du pied de page ;
   - l'encart du bilan apparaît sous le résultat des dix-neuf tests de
     `BILAN_ENTREES` (config.js), et sa bannière au-dessus des cartes « À
     faire ensuite » de ces pages ;
   - le pied de page gagne le lien vers les conditions de vente, la
     politique de confidentialité sa section sur le bilan.

Avec la clé réelle, le paiement n'est proposé que sur une page construite
ouverte : on ne peut pas vendre par erreur avant l'étape 4. Et la vraie
preuve que tout marche reste un achat réel à 9,90 € fait par Thomas
lui-même, remboursé ensuite depuis Stripe (les frais Stripe, une trentaine
de centimes, ne reviennent pas) : page de vente, cent questions, paiement,
retour sur la page, e-mail du rapport avec le PDF, vente comptée dans
l'admin.

Le bilan célibataire (24 décembre 2026) passe par le même compte, la même
fonction et le même webhook : rien à créer dans Stripe. Son nom et sa description
sur la page de paiement sont dans `PRODUIT_CELIB` (serveur.mjs), son prix dans
`PRIX_CELIB_CENTIMES` et `PRIX_CELIB_REGIONS` (coeur.mjs), et « Évaluation de couple
· santé » joue sa vente jusqu'à la page Stripe.

## 7. Ensuite

- **Suivre** : onglet Bilan de l'admin. Visites de la page, bilans démarrés,
  ventes et conversion ; les ventes jour par jour ; l'entonnoir de la visite
  au paiement ; les domaines où les gens s'arrêtent ; la source de chaque
  visite (encart sous le résultat de tel test, bannière du bas de page,
  menu, accueil, direct) avec ses ventes ; les délais ; l'état des PDF et
  leurs erreurs ; les rapports payés dont le partenaire n'a pas fini.
- **Un PDF en erreur** : la fabrique refuse d'envoyer un rapport dont un
  texte sortirait de sa boîte. Le workflow échoue (GitHub prévient par
  e-mail) et l'erreur s'affiche dans l'admin. Le rapport reste lisible sur
  la page. Après correction, relancer le workflow : il reprend les rapports
  en erreur (trois essais).
- **Rembourser** (une rétractation avant la fourniture du rapport, un
  partenaire qui ne finit jamais, un défaut de conformité, ou un geste
  commercial : il n'y a plus de garantie « satisfait ou remboursé », voir
  CONCEPTION.md) : Stripe > Paiements > le paiement >
  Rembourser. Le rapport reste ouvert : le but est de garder la confiance,
  pas de reprendre l'accès.
- **Facture** : si quelqu'un en demande une, Stripe > Paiements > le
  paiement > « Envoyer le reçu » suffit le plus souvent ; sinon une facture
  faite à la main, avec la mention de la TVA.
- **Changer le prix** : `PRIX_CENTIMES` dans
  `supabase/functions/_shared/bilan/coeur.mjs`. Le serveur et le site le
  lisent au même endroit (le site à la construction, la fonction au
  déploiement).
- **Le prix depuis le 10 novembre 2026** : 7,90 € pour les deux
  (`PRIX_CENTIMES = 790`), sans réduction (`PROMO_POURCENT = 0`). LOVE20
  s'appliquait d'office à tout le monde depuis le 20 octobre et sans date de
  fin : 9,90 € n'avait été payé par personne. La page de paiement n'a plus de
  champ des codes, donc personne ne peut en taper un. Depuis le 12 novembre
  2026 (Thomas : « oui désactive love 20 »), le site ne déclare plus LOVE20
  (`PROMO_CODE` et `PROMO_STRIPE` vides) : sans identifiant de code, aucune
  réduction ne s'affiche ni ne s'applique, quel que soit `PROMO_POURCENT`.
  Le code est arrêté chez Stripe depuis ce jour-là, 16 h 03 à Paris, par le
  workflow ci-dessous (« actif avant, arrêté maintenant », puis relu
  « arrêté ») ; il n'avait pas de date de fin. Son coupon (`love20`) reste
  dans Stripe, sans code qui s'en serve. Une prochaine réduction prend un
  nouveau code.
- **Arrêter ou rouvrir un code chez Stripe, sans ouvrir Stripe** : le workflow
  « Évaluation de couple · code de promotion » (`bilan-code-promo.yml`, à
  lancer à la main dans GitHub Actions) prend une action (`lire`, qui ne
  change rien, `desactiver` ou `reactiver`) et l'identifiant `promo_...` du
  code de promotion, pas celui du coupon (LOVE20 :
  `promo_1UShjWCqyRKQqXWFyb4ADMbH`). Il appelle l'action interne `code_promo`
  de la fonction `bilan`, la seule à tenir la clé Stripe
  (`bilan/code-promo.mjs`, clé de service). Le journal dit le nom du code,
  s'il est actif, sa date de fin et son coupon, jamais le nombre
  d'utilisations (le dépôt et ses journaux sont publics). La fonction refuse
  d'arrêter le code de la réduction en cours (409) : on arrête d'abord la
  réduction, sinon le site afficherait un prix que Stripe refuse. Un code
  arrêté ne supprime pas son coupon, et Stripe ne rouvre un code que si son
  coupon est encore valide. Si la clé Stripe de la fonction est une clé
  restreinte sans le droit d'écrire les codes de promotion, le workflow
  échoue avec le refus de Stripe, et le code s'arrête alors à la main dans
  Stripe (Produits > Coupons).
- **Une réduction** (LOVE20, -20 %, du 20 octobre au 10 novembre 2026) : créer le
  code dans Stripe (Produits > Coupons, un coupon en pourcentage, puis un
  code de promotion), puis écrire ses quatre valeurs dans `coeur.mjs` :
  `PROMO_CODE` (le code lisible), `PROMO_STRIPE` (l'identifiant `promo_...`
  du code de promotion), `PROMO_POURCENT` (le même pourcentage que le
  coupon) et `PROMO_FIN` (le dernier jour, heure de Paris, ou `''` sans
  fin). La fonction applique le code d'office à la page de paiement
  (`discounts`) : personne n'a rien à taper, et Stripe montre 9,90 €, la
  ligne « LOVE20 » et le total réduit. Le site affiche la pastille
  « -20 % en ce moment » et le prix barré sur la page de vente, l'offre de
  fin d'évaluation, les encarts des tests, la bannière et l'accueil.
  Le coupon ne doit pas être limité à un produit : la page de paiement
  crée son produit à chaque vente (`price_data`), un coupon réservé à un
  produit du catalogue serait refusé. Si Stripe refuse le code (expiré,
  désactivé, plafond d'utilisations atteint), la vente n'est jamais
  bloquée : la page de paiement s'ouvre au prix plein, avec le champ des
  codes, et l'erreur part au journal de la fonction `bilan`. Pour le
  vérifier après chaque changement : le bouton « Ouvrir la page Stripe »
  de l'onglet Évaluation de l'admin (ci-dessous), qui écrit le montant que
  Stripe demande, ou « Évaluation de couple · santé » (`bilan-sante.yml`),
  dont la sonde échoue si la réduction affichée n'est pas appliquée ou si
  le montant calculé par Stripe n'est pas le prix réduit. Pour arrêter : `PROMO_POURCENT = 0` ou une date dans
  `PROMO_FIN` (la reconstruction programmée de 2 h UTC retire l'affichage
  dans la nuit qui suit ; le serveur garde la réduction douze heures de
  plus) ; une fois la réduction arrêtée, vider `PROMO_CODE` et
  `PROMO_STRIPE`, et arrêter le code chez Stripe par le workflow ci-dessus.
  Garder la
  date d'expiration du code dans Stripe au moins un jour après `PROMO_FIN`.
  Le prix barré doit être un prix vraiment pratiqué : le plus bas des
  trente jours qui précèdent la réduction (article L112-1-1 du Code de la
  consommation). 9,90 € l'était à l'ouverture ; depuis le 10 novembre 2026,
  c'est 7,90 € : une prochaine réduction se calcule depuis 7,90 € tant que
  le site n'a pas passé trente jours à un autre prix, et a toujours une date
  de fin (`PROMO_FIN`), sans quoi le prix réduit devient le vrai prix et le
  prix barré un prix de référence trompeur. Sans réduction, la page de
  paiement n'a pas de champ des codes (`champCodes` dans serveur.mjs) : un
  champ vide fait chercher un code ailleurs.
- **Le prix d'une région** (27 octobre 2026) : `PRIX_REGIONS` dans
  `coeur.mjs` (`{ latam: 398 }`), montré sur l'écran « rapport prêt » quand
  le fuseau horaire du téléphone est en Amérique latine (`zoneDuFuseau`).
  Rien à créer dans Stripe : la page de paiement est créée à ce montant
  (`price_data`), sans réduction ni champ des codes, avec `zone` en
  métadonnée. Pour changer le montant, changer le nombre (pair, pour que les
  deux moitiés de l'écran fassent le total) ; pour arrêter, retirer la ligne
  `latam` (la page et la fonction ne montrent alors plus que le prix
  habituel). L'aperçu de l'admin a le choix « Amérique latine ».
- **Adaptive Pricing** (proposé le 27 octobre 2026, à activer par Thomas) :
  la page de paiement affiche le montant dans la monnaie du client (pesos,
  réais…) au lieu de l'euro. Réglage : dashboard.stripe.com/settings/adaptive-pricing.
  D'après la documentation de Stripe, le client paie 2 à 4 % dans le taux de
  change, le vendeur rien, et l'argent arrive toujours en euros ; les prix
  créés à la volée (`price_data`), ceux de la fonction, sont compris. Rien à
  changer dans le code.
- **Voir la page de paiement sans faire le test** (21 octobre 2026) : onglet
  Évaluation de l'admin, « Ouvrir la page Stripe », avec la langue et la
  façon (à deux ou seul(e)). C'est la même page qu'un client (prix, réduction,
  textes, moyens de paiement), créée par l'action `apercu_paiement` de la
  fonction `bilan`, qui demande le jeton de l'admin. Aucune évaluation n'est
  créée : rien n'entre dans les compteurs ni dans l'entonnoir de l'onglet. La
  ligne sous le bouton écrit le montant que Stripe demande (7,90 € depuis le
  10 novembre 2026 ; 7,92 € au lieu de 9,90 €, code LOVE20 appliqué, avant). Stripe garde la session dans « Paiements
  incomplets » jusqu'à son expiration, 24 heures plus tard. Payer sur cette
  page serait un vrai paiement, rattaché à aucune évaluation (le webhook
  l'ignore) : à rembourser depuis Stripe.
- **Contestation** (chargeback) : Stripe prévient par e-mail. Répondre avec
  l'heure du paiement (dans Stripe) et la case de renonciation cochée avant
  de payer : sa date est dans `renonciation_le`, table `bilans`, tant que le
  bilan n'a pas été supprimé.
