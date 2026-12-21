-- L'offre personnelle de l'évaluation arrêtée (21 décembre 2026, Thomas :
-- « Arrêter l'offre ») : 15 offres ouvertes du 7 au 20 décembre, aucune payée
-- (docs/bilan/CONCEPTION.md, « Le bilan du 21 décembre »). serveur.mjs met
-- OFFRES_ACTIVES et OFFRE_AU_RETOUR à false ; ici, bilan_relances_dues() ne
-- compte plus rien, pour que pg_cron (« bilan-relance ») ne lance plus
-- bilan-relance.yml pour une offre qui ne partira pas. Le rappel et la
-- reprise restaient arrêtés (20261122130000_bilan_sans_rappel.sql).
--
-- Les colonnes de l'offre, get_bilan_offres() et le déclencheur qui compte
-- les ventes avec l'offre restent : une offre déjà ouverte garde son prix
-- jusqu'à sa fin, et l'admin garde ses chiffres.
--
-- Fermée à la clé publique. Idempotente ; appliquée par bilan-base.yml en
-- dernier, après 20261130120000_bilan_offre.sql, dont elle remplace le corps
-- de bilan_relances_dues(). Pour remettre l'offre par e-mail : reprendre le
-- corps de 20261130120000_bilan_offre.sql dans une nouvelle migration.

CREATE OR REPLACE FUNCTION public.bilan_relances_dues()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 0;
$$;
REVOKE EXECUTE ON FUNCTION public.bilan_relances_dues() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bilan_relances_dues() TO service_role;
