-- Les compteurs d'achats des pages de vente (28 novembre 2026, Thomas :
-- « sur les pages de vente il faut de la réassurance. Actuellement on n'a ni
-- avis ni truc qui prouve que des gens ont achetés nos produits [...] Quand
-- un test a été payé en mode duo, il faut faire x2 sur le nombre de
-- personnes [...] ça doit se mettre à jour tout seul »).
--
-- get_preuves_achats() rend quatre nombres (le bilan célibataire depuis le
-- 24 décembre 2026), et rien d'autre :
--   evaluation : les personnes qui ont débloqué leur rapport d'évaluation. Une
--     évaluation à deux payée compte deux personnes (le paiement débloque le
--     rapport des deux), une évaluation seul(e) ou un « point sur ma
--     relation » une personne. Les remboursements sont retirés, chacun comme
--     s'il était à deux (bilan_compteurs ne dit pas la façon d'un
--     remboursement) : le compte peut être un peu bas, jamais trop haut.
--   seul : parmi elles, celles qui l'ont fait seules (le point sur ma
--     relation, et l'ancien seul(e)), pour les encarts du point ; tous les
--     remboursements retirés, pour la même raison.
--   theme : les couples qui ont débloqué leur thème astral, remboursements
--     retirés.
-- La sonde de « Évaluation de couple · santé » (source « sonde ») ne paie
-- jamais ; elle est écartée quand même. Une évaluation de test retirée par
-- bilan-retrait.yml n'est déjà plus dans les compteurs.
--
-- Les compteurs plutôt que les lignes : une évaluation ou une commande payée
-- est effacée six mois après le paiement, le compteur reste (bilan_compteurs
-- n'est jamais vidé ; le ménage du thème astral garde les jours de paiement
-- et de remboursement, astro_menage dans 20261124120000_astro_rapports.sql).
--
-- Lue par le site à chaque construction (generate.js, fetchPreuvesAchats)
-- avec la clé publique : elle ne rend que ces trois nombres, ceux que les
-- pages affichent au-dessus de leur seuil. Idempotente ; appliquée par
-- astro-base.yml, après 20261124120000_astro_rapports.sql. Le journal du
-- workflow est public : la dernière requête ne dit que si la fonction est en
-- place, jamais un compte.

CREATE OR REPLACE FUNCTION public.get_preuves_achats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH e AS (
    SELECT
      COALESCE(sum(n) FILTER (WHERE evenement = 'paye'), 0) AS payes,
      COALESCE(sum(n) FILTER (WHERE evenement = 'paye_solo'), 0) AS payes_seul,
      COALESCE(sum(n) FILTER (WHERE evenement = 'rembourse'), 0) AS rembourses,
      COALESCE(sum(n) FILTER (WHERE evenement = 'paye_celib'), 0) AS payes_celib,
      COALESCE(sum(n) FILTER (WHERE evenement = 'rembourse_celib'), 0) AS rembourses_celib
    FROM public.bilan_compteurs
    WHERE evenement IN ('paye', 'paye_solo', 'rembourse', 'paye_celib', 'rembourse_celib') AND cle <> 'sonde'
  ), t AS (
    SELECT
      COALESCE(sum(n) FILTER (WHERE etape = 'paye'), 0) AS payes,
      COALESCE(sum(n) FILTER (WHERE etape = 'rembourse'), 0) AS rembourses
    FROM public.astro_compteurs
    WHERE etape IN ('paye', 'rembourse')
  )
  SELECT jsonb_build_object(
    'evaluation', greatest(0, 2 * (e.payes - e.payes_seul) + e.payes_seul - 2 * e.rembourses)::integer,
    'seul', greatest(0, e.payes_seul - e.rembourses)::integer,
    -- Le bilan célibataire (24 décembre 2026) : une personne par vente.
    'celib', greatest(0, e.payes_celib - e.rembourses_celib)::integer,
    'theme', greatest(0, t.payes - t.rembourses)::integer
  )
  FROM e, t;
$$;
REVOKE EXECUTE ON FUNCTION public.get_preuves_achats() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_preuves_achats() TO anon, authenticated, service_role;

-- PostgREST relit son schéma pour exposer la fonction tout de suite.
NOTIFY pgrst, 'reload schema';

-- Ce que la migration laisse derrière elle, pour le journal : la fonction et
-- son droit, pas les nombres.
SELECT to_regprocedure('public.get_preuves_achats()') IS NOT NULL AS fonction_ok,
       has_function_privilege('anon', 'public.get_preuves_achats()', 'execute') AS anon_lit;
