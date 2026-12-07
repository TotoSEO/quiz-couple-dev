-- ============================================================
-- Les compteurs des pages, tenus à jour par la base (7 décembre 2026)
-- ============================================================
--
-- Le 7 décembre 2026, Supabase a écrit à Thomas : « Your project is
-- depleting its Disk IO Budget ». Les fonctions de comptage relisaient toutes
-- leurs lignes à chaque appel : get_quiz_starts_counts les 640 000
-- lancements (environ 12 800 pages de 8 Ko lues en mémoire par appel, 67 ms),
-- get_quiz_counts et get_quiz_total les 310 000 parties finies,
-- get_oui_non_counts, get_pour_contre_counts et get_dilemme_counts tous les
-- votes (300 ms). Sur une instance Nano (0,5 Go de mémoire, qui vit dans sa
-- mémoire d'échange), elles dépassaient parfois le délai de la clé publique :
-- 9 constructions du site sur 51, du 4 au 7 décembre, n'ont pas eu le nombre
-- de parties, et les pages publiées le redemandaient alors à chaque vue
-- (11 259 et 11 237 appels en 24 heures, quand l'API a répondu 500 à 2 206
-- demandes).
--
-- Désormais, des déclencheurs tiennent les comptes dans deux petites tables,
-- à chaque ligne ajoutée, retirée ou modifiée, et les fonctions publiques
-- lisent ces tables : mêmes noms, mêmes colonnes, mêmes nombres, en moins
-- d'une milliseconde.
--
--   compteurs_parties : par page (quiz_slug), les lancements (quiz_starts)
--                       et les parties finies (quiz_completions) ;
--   compteurs_votes   : par jeu, question et réponse (oui_non_votes,
--                       pour_contre_votes, dilemme_votes).
--
-- Les déclencheurs travaillent par instruction (FOR EACH STATEMENT), sur les
-- lignes de l'instruction (REFERENCING NEW TABLE / OLD TABLE) : une seule
-- mise à jour par page et par instruction, même pour une suppression de
-- masse. Ils sont SECURITY DEFINER : la clé publique écrit des parties et des
-- votes, jamais dans les comptes, qui lui restent fermés.
--
-- Le fichier s'envoie en morceaux, séparés par les lignes « -- @@ », un
-- morceau par appel : c'est ce que fait le workflow compteurs-base.yml.
-- Chaque morceau qui compte une table est un seul bloc DO, donc une seule
-- transaction : la table n'y est bloquée en écriture que le temps de compter
-- ses lignes (LOCK ... IN SHARE ROW EXCLUSIVE MODE laisse lire et fait
-- attendre les ajouts, si bien qu'aucune ligne n'est comptée deux fois ni
-- oubliée entre le comptage et le déclencheur). D'un seul envoi, pendant que
-- le site écrit, il garderait chaque table bloquée jusqu'à la fin et
-- tomberait sur un interblocage avec les ajouts (essayé le 7 décembre 2026) :
-- PostgreSQL l'annule alors en entier, sans rien abîmer, et on le relance en
-- morceaux. Idempotent : chaque passage recompte tout depuis les lignes.
--
-- Il suppose les tables de parties et de votes déjà là, y compris celles
-- créées à la main en production (quiz_completions, voir RECOVERY.md) et
-- celle des dilemmes (supabase/dilemme_votes.sql).

-- @@ Les tables des comptes et les fonctions des déclencheurs

CREATE TABLE IF NOT EXISTS public.compteurs_parties (
  quiz_slug text PRIMARY KEY,
  lances bigint NOT NULL DEFAULT 0,
  finis bigint NOT NULL DEFAULT 0
);
REVOKE ALL ON TABLE public.compteurs_parties FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.compteurs_parties TO service_role;
ALTER TABLE public.compteurs_parties ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.compteurs_votes (
  jeu text NOT NULL CHECK (jeu IN ('oui_non', 'pour_contre', 'dilemme')),
  question_id smallint NOT NULL,
  choix text NOT NULL,
  n bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (jeu, question_id, choix)
);
REVOKE ALL ON TABLE public.compteurs_votes FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.compteurs_votes TO service_role;
ALTER TABLE public.compteurs_votes ENABLE ROW LEVEL SECURITY;

-- Les parties : la colonne dépend de la table (lances ou finis). Les lignes
-- de l'instruction sont regroupées par page avant d'écrire, dans l'ordre des
-- pages : deux instructions qui touchent les mêmes pages prennent leurs
-- verrous dans le même ordre.
CREATE OR REPLACE FUNCTION public.compteurs_parties_maj()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  col text := CASE TG_TABLE_NAME WHEN 'quiz_starts' THEN 'lances' WHEN 'quiz_completions' THEN 'finis' END;
BEGIN
  IF col IS NULL THEN
    RAISE EXCEPTION 'compteurs_parties_maj : table inattendue %', TG_TABLE_NAME;
  END IF;
  IF TG_OP = 'TRUNCATE' THEN
    EXECUTE format('UPDATE public.compteurs_parties SET %1$I = 0 WHERE %1$I <> 0', col);
    RETURN NULL;
  END IF;
  IF TG_OP IN ('DELETE', 'UPDATE') THEN
    EXECUTE format(
      'UPDATE public.compteurs_parties AS c SET %1$I = c.%1$I - d.n
         FROM (SELECT quiz_slug, count(*) AS n FROM anc WHERE quiz_slug IS NOT NULL GROUP BY quiz_slug) AS d
        WHERE c.quiz_slug = d.quiz_slug', col);
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    EXECUTE format(
      'INSERT INTO public.compteurs_parties AS c (quiz_slug, %1$I)
         SELECT quiz_slug, count(*) FROM nouv WHERE quiz_slug IS NOT NULL GROUP BY quiz_slug ORDER BY quiz_slug
       ON CONFLICT (quiz_slug) DO UPDATE SET %1$I = c.%1$I + excluded.%1$I', col);
  END IF;
  RETURN NULL;
END;
$$;

-- Les votes : le jeu et la colonne de la question dépendent de la table
-- (les dilemmes disent dilemme_id).
CREATE OR REPLACE FUNCTION public.compteurs_votes_maj()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  le_jeu text := CASE TG_TABLE_NAME WHEN 'oui_non_votes' THEN 'oui_non' WHEN 'pour_contre_votes' THEN 'pour_contre' WHEN 'dilemme_votes' THEN 'dilemme' END;
  qid text := CASE TG_TABLE_NAME WHEN 'dilemme_votes' THEN 'dilemme_id' ELSE 'question_id' END;
BEGIN
  IF le_jeu IS NULL THEN
    RAISE EXCEPTION 'compteurs_votes_maj : table inattendue %', TG_TABLE_NAME;
  END IF;
  IF TG_OP = 'TRUNCATE' THEN
    UPDATE public.compteurs_votes AS c SET n = 0 WHERE c.jeu = le_jeu AND c.n <> 0;
    RETURN NULL;
  END IF;
  IF TG_OP IN ('DELETE', 'UPDATE') THEN
    EXECUTE format(
      'UPDATE public.compteurs_votes AS c SET n = c.n - d.n
         FROM (SELECT %1$I AS question_id, choix, count(*) AS n FROM anc GROUP BY 1, 2) AS d
        WHERE c.jeu = $1 AND c.question_id = d.question_id AND c.choix = d.choix', qid)
      USING le_jeu;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    EXECUTE format(
      'INSERT INTO public.compteurs_votes AS c (jeu, question_id, choix, n)
         SELECT $1, %1$I, choix, count(*) FROM nouv GROUP BY 2, 3 ORDER BY 2, 3
       ON CONFLICT (jeu, question_id, choix) DO UPDATE SET n = c.n + excluded.n', qid)
      USING le_jeu;
  END IF;
  RETURN NULL;
END;
$$;

-- Une fonction de déclencheur ne se lance pas par l'API, mais Supabase donne
-- d'office le droit d'exécuter toute fonction de public à la clé publique.
-- PostgreSQL ne vérifie pas ce droit quand le déclencheur part : le retirer
-- ne gêne pas les ajouts de la clé publique.
REVOKE ALL ON FUNCTION public.compteurs_parties_maj() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.compteurs_votes_maj() FROM PUBLIC, anon, authenticated;

-- @@ Les lancements (quiz_starts)
DO $bloc$
BEGIN
  PERFORM set_config('lock_timeout', '15s', true);
  LOCK TABLE public.quiz_starts IN SHARE ROW EXCLUSIVE MODE;
  CREATE OR REPLACE TRIGGER compteurs_ajout AFTER INSERT ON public.quiz_starts
    REFERENCING NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  CREATE OR REPLACE TRIGGER compteurs_retrait AFTER DELETE ON public.quiz_starts
    REFERENCING OLD TABLE AS anc FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  CREATE OR REPLACE TRIGGER compteurs_changement AFTER UPDATE ON public.quiz_starts
    REFERENCING OLD TABLE AS anc NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  CREATE OR REPLACE TRIGGER compteurs_vidage AFTER TRUNCATE ON public.quiz_starts
    FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  UPDATE public.compteurs_parties SET lances = 0 WHERE lances <> 0;
  INSERT INTO public.compteurs_parties AS c (quiz_slug, lances)
    SELECT quiz_slug, count(*) FROM public.quiz_starts WHERE quiz_slug IS NOT NULL GROUP BY quiz_slug
  ON CONFLICT (quiz_slug) DO UPDATE SET lances = excluded.lances;
END;
$bloc$;

-- @@ Les parties finies (quiz_completions)
DO $bloc$
BEGIN
  PERFORM set_config('lock_timeout', '15s', true);
  LOCK TABLE public.quiz_completions IN SHARE ROW EXCLUSIVE MODE;
  -- quiz_completions a été créée à la main : rien ne dit que quiz_slug y est
  -- obligatoire. Une partie sans page compterait dans get_quiz_total et pas
  -- dans les comptes : on s'arrête plutôt que d'afficher un total faux.
  IF EXISTS (SELECT 1 FROM public.quiz_completions WHERE quiz_slug IS NULL) THEN
    RAISE EXCEPTION 'quiz_completions a des parties sans quiz_slug : les comptes ne seraient pas exacts';
  END IF;
  CREATE OR REPLACE TRIGGER compteurs_ajout AFTER INSERT ON public.quiz_completions
    REFERENCING NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  CREATE OR REPLACE TRIGGER compteurs_retrait AFTER DELETE ON public.quiz_completions
    REFERENCING OLD TABLE AS anc FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  CREATE OR REPLACE TRIGGER compteurs_changement AFTER UPDATE ON public.quiz_completions
    REFERENCING OLD TABLE AS anc NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  CREATE OR REPLACE TRIGGER compteurs_vidage AFTER TRUNCATE ON public.quiz_completions
    FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_parties_maj();
  UPDATE public.compteurs_parties SET finis = 0 WHERE finis <> 0;
  INSERT INTO public.compteurs_parties AS c (quiz_slug, finis)
    SELECT quiz_slug, count(*) FROM public.quiz_completions WHERE quiz_slug IS NOT NULL GROUP BY quiz_slug
  ON CONFLICT (quiz_slug) DO UPDATE SET finis = excluded.finis;
END;
$bloc$;

-- @@ Le oui ou non (oui_non_votes)
DO $bloc$
BEGIN
  PERFORM set_config('lock_timeout', '15s', true);
  LOCK TABLE public.oui_non_votes IN SHARE ROW EXCLUSIVE MODE;
  CREATE OR REPLACE TRIGGER compteurs_ajout AFTER INSERT ON public.oui_non_votes
    REFERENCING NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_retrait AFTER DELETE ON public.oui_non_votes
    REFERENCING OLD TABLE AS anc FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_changement AFTER UPDATE ON public.oui_non_votes
    REFERENCING OLD TABLE AS anc NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_vidage AFTER TRUNCATE ON public.oui_non_votes
    FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  DELETE FROM public.compteurs_votes WHERE jeu = 'oui_non';
  INSERT INTO public.compteurs_votes (jeu, question_id, choix, n)
    SELECT 'oui_non', question_id, choix, count(*) FROM public.oui_non_votes GROUP BY 2, 3;
END;
$bloc$;

-- @@ Le pour ou contre (pour_contre_votes)
DO $bloc$
BEGIN
  PERFORM set_config('lock_timeout', '15s', true);
  LOCK TABLE public.pour_contre_votes IN SHARE ROW EXCLUSIVE MODE;
  CREATE OR REPLACE TRIGGER compteurs_ajout AFTER INSERT ON public.pour_contre_votes
    REFERENCING NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_retrait AFTER DELETE ON public.pour_contre_votes
    REFERENCING OLD TABLE AS anc FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_changement AFTER UPDATE ON public.pour_contre_votes
    REFERENCING OLD TABLE AS anc NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_vidage AFTER TRUNCATE ON public.pour_contre_votes
    FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  DELETE FROM public.compteurs_votes WHERE jeu = 'pour_contre';
  INSERT INTO public.compteurs_votes (jeu, question_id, choix, n)
    SELECT 'pour_contre', question_id, choix, count(*) FROM public.pour_contre_votes GROUP BY 2, 3;
END;
$bloc$;

-- @@ Les dilemmes (dilemme_votes)
DO $bloc$
BEGIN
  PERFORM set_config('lock_timeout', '15s', true);
  LOCK TABLE public.dilemme_votes IN SHARE ROW EXCLUSIVE MODE;
  CREATE OR REPLACE TRIGGER compteurs_ajout AFTER INSERT ON public.dilemme_votes
    REFERENCING NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_retrait AFTER DELETE ON public.dilemme_votes
    REFERENCING OLD TABLE AS anc FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_changement AFTER UPDATE ON public.dilemme_votes
    REFERENCING OLD TABLE AS anc NEW TABLE AS nouv FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  CREATE OR REPLACE TRIGGER compteurs_vidage AFTER TRUNCATE ON public.dilemme_votes
    FOR EACH STATEMENT EXECUTE FUNCTION public.compteurs_votes_maj();
  DELETE FROM public.compteurs_votes WHERE jeu = 'dilemme';
  INSERT INTO public.compteurs_votes (jeu, question_id, choix, n)
    SELECT 'dilemme', dilemme_id, choix, count(*) FROM public.dilemme_votes GROUP BY 2, 3;
END;
$bloc$;

-- @@ Les fonctions publiques lisent les comptes

-- Mêmes signatures, mêmes colonnes et mêmes nombres qu'avant : CREATE OR
-- REPLACE garde les droits de chacune (la clé publique pour celles des pages,
-- le rôle de service seul pour get_quiz_starts_total). Une page sans partie
-- finie n'apparaît pas dans get_quiz_counts, une question sans vote pas dans
-- les comptes de votes, comme quand elles comptaient les lignes.

CREATE OR REPLACE FUNCTION public.get_quiz_counts()
RETURNS TABLE(quiz_slug text, total bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT c.quiz_slug, c.finis FROM public.compteurs_parties c WHERE c.finis > 0;
$$;

CREATE OR REPLACE FUNCTION public.get_quiz_total()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce(sum(c.finis), 0)::bigint FROM public.compteurs_parties c;
$$;

CREATE OR REPLACE FUNCTION public.get_quiz_starts_counts()
RETURNS TABLE(quiz_slug text, total bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT c.quiz_slug, c.lances FROM public.compteurs_parties c WHERE c.lances > 0 ORDER BY 2 DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_quiz_starts_total()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce(sum(c.lances), 0)::bigint FROM public.compteurs_parties c;
$$;

CREATE OR REPLACE FUNCTION public.get_oui_non_counts()
RETURNS TABLE(question_id smallint, oui bigint, non bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT v.question_id,
         coalesce(sum(v.n) FILTER (WHERE v.choix = 'oui'), 0)::bigint,
         coalesce(sum(v.n) FILTER (WHERE v.choix = 'non'), 0)::bigint
    FROM public.compteurs_votes v
   WHERE v.jeu = 'oui_non'
   GROUP BY v.question_id
  HAVING sum(v.n) > 0
   ORDER BY v.question_id;
$$;

CREATE OR REPLACE FUNCTION public.get_pour_contre_counts()
RETURNS TABLE(question_id smallint, pour bigint, contre bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT v.question_id,
         coalesce(sum(v.n) FILTER (WHERE v.choix = 'pour'), 0)::bigint,
         coalesce(sum(v.n) FILTER (WHERE v.choix = 'contre'), 0)::bigint
    FROM public.compteurs_votes v
   WHERE v.jeu = 'pour_contre'
   GROUP BY v.question_id
  HAVING sum(v.n) > 0
   ORDER BY v.question_id;
$$;

CREATE OR REPLACE FUNCTION public.get_pour_contre_total()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce(sum(v.n), 0)::bigint FROM public.compteurs_votes v WHERE v.jeu = 'pour_contre';
$$;

CREATE OR REPLACE FUNCTION public.get_dilemme_counts()
RETURNS TABLE(dilemme_id smallint, ok bigint, pasok bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT v.question_id,
         coalesce(sum(v.n) FILTER (WHERE v.choix = 'ok'), 0)::bigint,
         coalesce(sum(v.n) FILTER (WHERE v.choix = 'pasok'), 0)::bigint
    FROM public.compteurs_votes v
   WHERE v.jeu = 'dilemme'
   GROUP BY v.question_id
  HAVING sum(v.n) > 0
   ORDER BY v.question_id;
$$;

CREATE OR REPLACE FUNCTION public.get_dilemme_total()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce(sum(v.n), 0)::bigint FROM public.compteurs_votes v WHERE v.jeu = 'dilemme';
$$;
