-- Le japonais, septième langue du site (lot 8 du chantier japonais,
-- 9 décembre 2026 ; docs/langues/CADRAGE-JA.md, docs/langues/ja/AVANCEMENT.md).
--
-- Les mêmes contraintes que pour le néerlandais
-- (20261031130000_langue_nl.sql) bornent la langue d'une ligne aux six
-- langues d'avant : les évaluations (bilans_bornes), le sondage des
-- célibataires (bilan_celib_bornes), les abonnés (abonnes_bornes), les avis
-- (reviews_lang_valeur), les e-mails du parcours (emails_envois_bornes,
-- emails_modeles_bornes) et les quiz personnalisés
-- (custom_quizzes_lang_check). Chaque contrainte est relue dans la base
-- (pg_get_constraintdef) et seule sa liste de langues reçoit « ja », après
-- « nl » : le reste de la définition ne change pas. Une contrainte qui a
-- déjà « ja » n'est pas touchée, la migration est idempotente.
--
-- Appliquée par bilan-base.yml juste après 20261031130000_langue_nl.sql :
-- trois migrations d'avant (20261018120000_bilan_couple.sql,
-- 20261019120000_evaluation_solo.sql et 20261025140000_bilan_celib.sql)
-- recréent bilans_bornes et bilan_celib_bornes à chaque passage, et portent
-- désormais « ja » elles aussi. Une nouvelle contrainte de langue s'écrit
-- avec les sept langues. Le thème astral (astro_rapports_bornes) prend le
-- japonais avec son propre lot.
DO $$
DECLARE
  r record;
  nouvelle text;
BEGIN
  FOR r IN
    SELECT c.conrelid::regclass AS tbl, c.conname, pg_get_constraintdef(c.oid) AS def
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE c.contype = 'c'
      AND n.nspname = 'public'
      AND c.conname IN ('bilans_bornes', 'bilan_celib_bornes', 'abonnes_bornes', 'reviews_lang_valeur',
                        'emails_envois_bornes', 'emails_modeles_bornes', 'custom_quizzes_lang_check')
  LOOP
    IF position('''ja''::text' IN r.def) > 0 THEN
      CONTINUE;
    END IF;
    nouvelle := replace(r.def, '''nl''::text]', '''nl''::text, ''ja''::text]');
    IF nouvelle = r.def THEN
      RAISE NOTICE 'langue ja : % (%) sans liste de langues reconnue, laissée telle quelle', r.conname, r.tbl;
      CONTINUE;
    END IF;
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.tbl, r.conname, nouvelle);
  END LOOP;
END $$;

-- Le bilan, dans le journal du workflow : chaque contrainte et si elle
-- accepte le japonais.
SELECT c.conrelid::regclass::text AS table_, c.conname AS contrainte,
       position('''ja''::text' IN pg_get_constraintdef(c.oid)) > 0 AS accepte_ja
FROM pg_constraint c
JOIN pg_class t ON t.oid = c.conrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
WHERE c.contype = 'c' AND n.nspname = 'public'
  AND c.conname IN ('bilans_bornes', 'bilan_celib_bornes', 'abonnes_bornes', 'reviews_lang_valeur',
                    'emails_envois_bornes', 'emails_modeles_bornes', 'custom_quizzes_lang_check')
ORDER BY 1, 2;
