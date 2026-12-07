# 🚑 Restauration après suppression du projet Supabase

> Reconstruction suite à la suppression de l'organisation Supabase
> (projet `lojvajnnvhatfplevyvy`) qui hébergeait la base de données, le storage et
> les edge functions de Quiz Couple.

## Décisions retenues

- **Support Supabase : non contacté** (choix assumé). Conséquence : les avis postés
  après le 28/02/2026 sont définitivement perdus. Aucun lead à récupérer (il n'y en avait pas).
- **Blog + images : sortis de la base**, désormais servis depuis le repo
  (`data/blog/**/*.ts` et `public/blog/`). Plus de dépendance Supabase pour le blog.
- **6 images d'articles manquantes : recréées en SVG** (voir §7). ✅ fait.
- **Nouvelle base minimale** limitée aux fonctionnalités conservées :
  `leads`, `messages`, `reviews` (`quiz_ado_sessions` en est sortie le
  11 octobre 2026 : le quiz ado passe par des canaux Realtime, sans table ;
  `activity_validations` le 17 octobre 2026, avec la page des activités). Script de départ : **`supabase/RESTORE.sql`**, puis les
  migrations venues depuis (§2).

---

## 📊 Ce qui est récupérable vs perdu

| Élément | État | Source |
|---|---|---|
| **Schéma de la base** (4 tables de départ, RLS, triggers, cron) | ✅ | `supabase/RESTORE.sql` puis `supabase/migrations/` |
| **Edge functions conservées** (10) | ✅ | `supabase/functions/` |
| **Contenu des articles** (FR/EN/ES/DE/IT) | ✅ à jour | `data/blog/**/*.ts` |
| **Images d'articles** | ✅ dans le repo | `public/blog/` (dont les 6 SVG recréés) |
| **Images quiz / auteurs** | ✅ dans le repo | `public/quiz`, `public/authors` |
| **E-book PDF** | ✅ dans le repo | `assets/ebook-astrologie.pdf` |
| **Avis clients** | ⚠️ 11 avis | réinjectés par `RESTORE.sql` (figés au 28/02/2026) |
| **Avis postés après le 01/03/2026** | ❌ perdu | uniquement en base, pas de sauvegarde |
| **Leads / e-mails collectés** | — | il n'y en avait aucun |
| **Clé API Resend** | 🔄 à régénérer | nouvelle clé + re-vérif du domaine (voir §5) |
| **URL projet + clé anon Supabase** | 🔄 nouvelles valeurs | à mettre à jour dans le repo (voir §4) |

---

## 1. Créer un nouveau projet Supabase

1. https://supabase.com/dashboard → **New project** (même région qu'avant si possible).
2. Note la nouvelle **URL du projet** (`https://<nouveau-ref>.supabase.co`) et la nouvelle
   **clé `anon` publique** (Project Settings → API) → nécessaires à l'étape 4.
3. Récupère aussi la **`service_role` key** (Settings → API) pour les secrets des edge functions.

---

## 2. Restaurer la base de données

Dans **Dashboard → SQL Editor → New Query** : colle l'intégralité de
**`supabase/RESTORE.sql`**, puis **Run**.

Ce script crée les 4 tables de juillet 2026, leurs RLS, les triggers, les cron jobs, et
réinjecte les 11 vrais avis (plus de tables blog ni de bucket storage : le blog est dans le repo).

Vérification (incluse en fin de script) :
```sql
select table_name from information_schema.tables where table_schema='public' order by 1;
-- attendu : leads, messages, reviews
select count(*) from reviews where is_approved;   -- attendu : 11
```

Puis, de la même façon, **`supabase/dilemme_votes.sql`** : la table des votes
du jeu des dilemmes et ses deux fonctions de lecture (`get_dilemme_counts`,
`get_dilemme_total`), créées en août 2026 en dehors des migrations, avant
les trois migrations qui y posent des bornes, un frein et des droits.

**Ensuite, tout ce qui est venu après juillet 2026** (mesure d'audience, quiz
personnalisés, votes, mode à distance, réseaux sociaux, sécurité) : coller dans
le SQL Editor, dans l'ordre des noms, chaque migration de `supabase/migrations/`
à partir de `20260731120000_create_custom_quizzes.sql`, puis lancer à la main
(« Run workflow ») les workflows **Réseaux · base Supabase** et **Sécurité · base
Supabase**. Ce dernier referme ce que les anciennes migrations ouvrent à la clé
publique (statistiques de l'admin, purges).

> ⚠️ **Les droits des tables ne viennent plus tout seuls.** Depuis le 30 octobre
> 2026, un projet Supabase n'accorde plus l'accès API (select, insert, update,
> delete pour `anon`, `authenticated` et `service_role`) aux tables créées dans
> le schéma `public` : sur un projet neuf, RESTORE.sql et les migrations
> recréent toutes les tables **sans aucun droit**, et le site comme l'admin
> répondent « permission denied for table » (code 42501). La dernière
> migration de la liste, `20261020180000_droits_explicites.sql`, écrit les
> droits de chaque table telle qu'elle les avait en production : elle doit
> passer en dernier (c'est son nom qui l'y place), et toute migration écrite
> après elle qui crée une table porte ses propres GRANT (règle dans
> CLAUDE.md, « Sécurité de la base »). Le workflow **Sécurité · droits
> explicites des tables** la rejoue sur demande.

> ⚠️ Un objet a été créé à la main dans le tableau de bord et n'est dans
> **aucun fichier du dépôt** : la table `quiz_completions` (les parties
> finies : `id`, `quiz_slug`, `lang`, `visite_id`, `created_at`). Avant toute
> restauration, relever sa définition sur la base en place (`pg_dump
> --schema-only`) et la recréer avant les migrations, sinon le compteur de
> parties n'aura plus rien à lire. Ses fonctions `get_quiz_counts` et
> `get_quiz_total` sont écrites depuis le 7 décembre 2026 dans
> `20261207120000_compteurs_tenus.sql`, qui demande `quiz_completions` et
> `dilemme_votes` (ci-dessus) déjà là. Celle-là ne se colle pas d'un seul
> envoi pendant que le site écrit (elle tomberait sur un interblocage et
> serait annulée, sans rien abîmer) : elle passe par le workflow **Base ·
> compteurs tenus à jour**, qui l'envoie en morceaux et recompte tout depuis
> les lignes.

---

## 3. Redéployer les edge functions + secrets

Avec la CLI Supabase :
```bash
supabase link --project-ref <nouveau-ref>
supabase functions deploy <nom>   # une par une, ou toutes celles à garder
```

**Fonctions à déployer** : toutes celles de `supabase/functions/` (le workflow
« Deploy Supabase Edge Functions » les déploie toutes d'un coup, avec les réglages
de `supabase/config.toml`).

**Fonctions retirées du dépôt le 7 octobre 2026** (le blog est dans le repo, l'admin n'a plus d'éditeur d'articles) : `admin-blog`, `blog-og`, `trigger-deploy`. **Le 11 octobre 2026** : `manage-ado-session` (le quiz ado n'a plus de table). Le workflow de déploiement les supprime aussi chez Supabase.

Puis configure les **secrets** (Dashboard → Edge Functions → Secrets, ou CLI) :

| Secret | Utilisé par | Valeur |
|---|---|---|
| `SUPABASE_URL` | toutes | fourni automatiquement par Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | toutes (accès admin) | fourni automatiquement par Supabase |
| `ADMIN_PASSWORD` | `verify-admin`, `admin-*` | **redéfinir** un mot de passe admin |
| `RESEND_API_KEY` | `ebook-verify` | **nouvelle clé Resend** (voir §5) |

```bash
supabase secrets set ADMIN_PASSWORD='…' RESEND_API_KEY='…'
```

---

## 4. Mettre à jour l'URL + la clé anon dans le repo

Remplace l'ancien projet `lojvajnnvhatfplevyvy` par les **nouvelles** valeurs dans **4 fichiers** :

| Fichier | Ligne | À changer |
|---|---|---|
| `static-site/build/config.js` | ~98–99 | `SUPABASE_URL` **et** `SUPABASE_ANON_KEY` |
| `static-site/js/quiz-engine-core.js` | ~18 | `SUPABASE_URL` (URL en dur) |
| `static-site/js/questions-couple.js` | ~11 | `SUPABASE_URL` (URL en dur) |
| `static-site/js/quiz-ado-multiplayer.js` | ~10 | `SUPABASE_URL` (URL en dur) |

> `reviews.js`, `admin.js` et `activities.js` reçoivent l'URL/clé via `config.js` au build
> (attributs `data-*`) → corriger `config.js` suffit pour eux.

> 💡 Le template pose aussi un `dns-prefetch` vers l'ancien projet (via `SUPABASE_URL` de
> `config.js`) → corrigé automatiquement dès que tu mets à jour `config.js` puis rebuild.

---

## 5. Régénérer la clé Resend (envoi de l'e-book)

1. Compte Resend → **API Keys → Create**.
2. **Domains → Add `quiz-couple.com`** → ajoute les enregistrements **DNS** (SPF/DKIM/DMARC)
   fournis par Resend chez ton registrar, attends la vérification.
   *(L'expéditeur est `noreply@quiz-couple.com`, cf. `supabase/functions/ebook-verify/index.ts`.)*
3. Mets la nouvelle clé dans le secret `RESEND_API_KEY` (étape 3).

Le PDF de l'e-book est déjà dans le repo (`assets/ebook-astrologie.pdf`), rien à refaire.

---

## 6. Rebuild + redéploiement + vérifications

```bash
cd static-site
npm ci
npm run build
```

Puis pousse (le workflow GitHub Pages redéploie le site). À vérifier en prod :

- [ ] Les **avis** s'affichent (accueil / bloc avis) et la note (étoiles) revient ; on peut en soumettre un.
- [ ] Le **formulaire de contact** enregistre bien (table `messages`).
- [ ] Le **quiz ado multijoueur** crée/rejoint une partie (canal Realtime `ado-<code>`, sans table).
- [ ] La **recherche d'activités** renvoie des résultats.
- [ ] Le **tunnel e-book** : soumission e-mail → e-mail de confirmation → lien → PDF.
- [ ] L'**admin** (`/admin`) se connecte avec le nouveau `ADMIN_PASSWORD`.

---

## 7. Les 6 images d'articles — ✅ recréées

Ces images n'existaient **que** sur le bucket Supabase supprimé (introuvables dans le repo,
dans git ou sur archive.org, CDN hors-ligne). Elles ont été **recréées en SVG minimalistes**
dans le style maison et déposées dans `public/blog/` :

| Fichier | Article |
|---|---|
| `red-flags-homme.svg` | Red flags chez un homme |
| `red-flags-femme.svg` | Red flags chez une femme |
| `dependance-affective.svg` | Dépendance affective |
| `femme-malheureuse-en-couple.svg` | Femme malheureuse en couple |
| `copain-ne-fait-pas-effort.svg` | Copain qui ne fait pas d'effort |
| `lexique-relations-2026.svg` | Lexique des relations 2026 |

Câblage : le champ `featuredImage` de ces articles pointe désormais vers `/blog/<nom>.svg`
(source : `static-site/build/config.js`). Si tu récupères un jour les images d'origine,
remplace simplement le `.svg` par le fichier voulu dans `public/blog/` et ajuste `config.js`.
