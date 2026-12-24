-- « Le bilan célibataire » (24 décembre 2026, Thomas : « si on a mis en place
-- un système qui permettrait d'intéresser les gens, bah, vas-y, développe la
-- page et puis la configuration Stripe et tout ce qui va avec »). La carte
-- « bientôt » des tests célibataires avait reçu 1 516 réponses. Conception :
-- docs/bilan/CONCEPTION.md, section du 24 décembre 2026.
--
-- Il vit dans la table bilans (formule 'celib', mode solo : contrainte et
-- compteurs dans 20261104120000_evaluation_point.sql, qui se rejoue à chaque
-- passage), avec ses propres événements dans bilan_compteurs : vue_celib,
-- cta_celib, depart_celib, cree_celib, commence_celib, fini_celib,
-- offre_vue_celib, paiement_ouvert_celib, paye_celib...
--
-- get_bilan_celibataire(p_jours) : ce que l'onglet « Bilan célibataire » de
-- l'admin montre (par admin-stats). Que des comptes, jamais une adresse ni
-- une réponse. Idempotente ; appliquée en dernier par bilan-base.yml.

CREATE OR REPLACE FUNCTION public.get_bilan_celibataire(p_jours integer DEFAULT 30)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  n_jours integer := LEAST(GREATEST(COALESCE(p_jours, 30), 1), 400);
  fin date := (now() AT TIME ZONE 'Europe/Paris')::date;
  debut date := (now() AT TIME ZONE 'Europe/Paris')::date - (LEAST(GREATEST(COALESCE(p_jours, 30), 1), 400) - 1);
  resultat jsonb;
BEGIN
  WITH jours AS (
    SELECT generate_series(debut, fin, interval '1 day')::date AS jour
  ),
  c AS (
    SELECT * FROM public.bilan_compteurs WHERE jour BETWEEN debut AND fin AND cle <> 'sonde'
  ),
  serie AS (
    SELECT j.jour,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'vue_celib'), 0)::integer AS vues,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'cta_celib'), 0)::integer AS ctas,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'cree_celib'), 0)::integer AS crees,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'commence_celib'), 0)::integer AS commences,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'email_vue_celib'), 0)::integer AS emails_vus,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'fini_celib'), 0)::integer AS finis,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'offre_vue_celib'), 0)::integer AS offres_vues,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'paiement_ouvert_celib'), 0)::integer AS paiements_ouverts,
      COALESCE(sum(c.n) FILTER (WHERE c.evenement = 'paye_celib'), 0)::integer AS payes,
      COALESCE(sum(c.montant) FILTER (WHERE c.evenement = 'paye_celib'), 0)::integer AS revenu
    FROM jours j LEFT JOIN c ON c.jour = j.jour
    GROUP BY j.jour
  ),
  par_cle AS (
    SELECT c.evenement, c.cle, sum(c.n)::integer AS n
    FROM c
    WHERE c.evenement IN ('celib_age', 'celib_situation', 'celib_priorite', 'celib_profil', 'celib_frein',
                          'celib_partie_entree', 'celib_partie_finie', 'depart_erreur_celib')
    GROUP BY c.evenement, c.cle
  ),
  sources AS (
    SELECT cle AS src,
      COALESCE(sum(n) FILTER (WHERE evenement = 'vue_celib'), 0)::integer AS vues,
      COALESCE(sum(n) FILTER (WHERE evenement = 'cree_celib'), 0)::integer AS crees,
      COALESCE(sum(n) FILTER (WHERE evenement = 'fini_celib'), 0)::integer AS finis,
      COALESCE(sum(n) FILTER (WHERE evenement = 'paiement_ouvert_celib'), 0)::integer AS paiements_ouverts,
      COALESCE(sum(n) FILTER (WHERE evenement = 'paye_celib'), 0)::integer AS payes,
      COALESCE(sum(montant) FILTER (WHERE evenement = 'paye_celib'), 0)::integer AS revenu
    FROM c
    WHERE evenement IN ('vue_celib', 'cree_celib', 'fini_celib', 'paiement_ouvert_celib', 'paye_celib')
    GROUP BY cle
  )
  SELECT jsonb_build_object(
    'jours', n_jours,
    'serie', (SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s.jour), '[]'::jsonb) FROM serie s),
    'cles', (
      SELECT COALESCE(jsonb_object_agg(e.evenement, e.cles), '{}'::jsonb)
      FROM (SELECT p.evenement, jsonb_object_agg(p.cle, p.n) AS cles FROM par_cle p GROUP BY p.evenement) e
    ),
    'sources', (SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s.payes DESC, s.crees DESC, s.vues DESC, s.src), '[]'::jsonb) FROM sources s),
    'langues', (
      SELECT COALESCE(jsonb_object_agg(l.lang, l.n), '{}'::jsonb)
      FROM (SELECT b.lang, count(*)::integer AS n FROM public.bilans b
            WHERE b.formule = 'celib' AND b.src IS DISTINCT FROM 'sonde' AND b.cree_le >= (debut::timestamp AT TIME ZONE 'Europe/Paris') GROUP BY b.lang) l
    ),
    'attente', (SELECT count(*) FROM public.bilan_celib WHERE email IS NOT NULL AND notifie_le IS NULL),
    'prevenus', (SELECT count(*) FROM public.bilan_celib WHERE notifie_le IS NOT NULL),
    'total_payes', (SELECT COALESCE(sum(n), 0)::integer FROM public.bilan_compteurs WHERE evenement = 'paye_celib' AND cle <> 'sonde'),
    'total_revenu', (SELECT COALESCE(sum(montant), 0)::integer FROM public.bilan_compteurs WHERE evenement = 'paye_celib' AND cle <> 'sonde')
  ) INTO resultat;
  RETURN resultat;
END
$$;
REVOKE EXECUTE ON FUNCTION public.get_bilan_celibataire(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_bilan_celibataire(integer) TO service_role;

NOTIFY pgrst, 'reload schema';

SELECT 'bilan_celibataire' AS migration,
       to_regprocedure('public.get_bilan_celibataire(integer)') IS NOT NULL AS fonction_ok,
       has_function_privilege('anon', 'public.get_bilan_celibataire(integer)', 'execute') AS anon_execute;
