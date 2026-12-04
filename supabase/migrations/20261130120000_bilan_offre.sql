-- L'offre personnelle de l'évaluation (30 novembre 2026). Thomas : « un couple
-- fait le test jusqu'à 100 questions, au paiement ils vont pas jusqu'au bout,
-- 6h plus tard ils reçoivent un mail 15% de réduction à utiliser dans les 48
-- prochaines heures sur le test », puis « Oui attention aucun bug ».
-- Conception dans docs/bilan/CONCEPTION.md, section du 30 novembre 2026 ;
-- les durées et le pourcentage dans coeur.mjs (OFFRE_*).
--
-- a_offres, b_offres : la date où chacun a coché, avec son adresse, la case
--   « J'accepte de recevoir par e-mail les offres de Quiz Couple sur ce
--   rapport » (la preuve de l'accord) ; vide sans accord, ou accord retiré.
-- offre_le, offre_fin : l'offre envoyée et sa fin (48 heures après), une
--   seule par évaluation. offre_fin égale à offre_le : l'offre fermée sans
--   être partie (adresses refusées, ou réduction pour tous en cours).
-- paiement_offre : payé avec l'offre, à son prix.
--
-- bilan_relances_dues() compte désormais les offres dues (le rappel et la
-- reprise restent arrêtés, 20261122130000_bilan_sans_rappel.sql) : la tâche
-- pg_cron « bilan-relance » (17 et 47 de chaque heure) lance alors
-- bilan-relance.yml, qui appelle l'action interne `relancer` de la fonction
-- bilan. bilan_compte_offre() compte les ventes faites avec l'offre, et
-- get_bilan_offres() rend à l'admin (admin-stats) les compteurs de l'offre.
--
-- Pour arrêter l'offre : OFFRES_ACTIVES à false dans serveur.mjs, et dans
-- une nouvelle migration un bilan_relances_dues() qui ne compte plus les
-- offres (sinon pg_cron lancerait le workflow pour rien).
--
-- Le 4 décembre 2026 (Thomas : « si tu penses que c'est le mieux qu'il y a a
-- faire vasy mais du coup pour l'envoi de la réduction faut trouver un autre
-- moyen et d'ailleurs passe à -25% »), la case n'est plus proposée et
-- l'offre, à 25 %, s'ouvre sur la page au premier retour à partir de six
-- heures après le rapport prêt (serveur.mjs, ouvrirOffre ; offre_le et
-- offre_fin posés de la même façon, sans e-mail) : get_bilan_offres() rend
-- aussi `offre_ouverte`. Les accords déjà donnés reçoivent encore l'e-mail,
-- d'où bilan_relances_dues() inchangée : elle ne compte que les offres dues à
-- une case cochée, et retombe à zéro d'elle-même.
--
-- Fermée à la clé publique. Idempotente ; appliquée par bilan-base.yml en
-- dernier, après 20261122130000_bilan_sans_rappel.sql, dont elle remplace le
-- corps de bilan_relances_dues().

ALTER TABLE public.bilans ADD COLUMN IF NOT EXISTS a_offres timestamptz;
ALTER TABLE public.bilans ADD COLUMN IF NOT EXISTS b_offres timestamptz;
ALTER TABLE public.bilans ADD COLUMN IF NOT EXISTS offre_le timestamptz;
ALTER TABLE public.bilans ADD COLUMN IF NOT EXISTS offre_fin timestamptz;
ALTER TABLE public.bilans ADD COLUMN IF NOT EXISTS paiement_offre boolean NOT NULL DEFAULT false;

-- Les offres dues : rapport prêt depuis 6 à 72 heures (les deux ont fini en
-- duo, la personne seule en solo), pas payé, pas d'arrêt demandé, aucune
-- offre partie, et une case cochée par quelqu'un qui a une adresse et a
-- accepté l'évaluation. La même règle que stockage.aOffrir
-- (stockage-rest.mjs), revérifiée ligne par ligne par le serveur (offreDue,
-- rolesOffre).
CREATE OR REPLACE FUNCTION public.bilan_relances_dues()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::integer FROM (
    SELECT b.*, CASE WHEN b.mode = 'solo' THEN b.a_fini ELSE GREATEST(b.a_fini, b.b_fini) END AS pret_le
      FROM public.bilans b
     WHERE b.paye_le IS NULL AND b.offre_le IS NULL AND NOT b.rappels_off
       AND b.a_fini IS NOT NULL AND (b.mode = 'solo' OR b.b_fini IS NOT NULL)
  ) x
   WHERE x.pret_le <= now() - interval '6 hours'
     AND x.pret_le > now() - interval '72 hours'
     AND ((x.a_offres IS NOT NULL AND x.a_email IS NOT NULL AND x.a_consent IS NOT NULL)
       OR (x.mode = 'duo' AND x.b_offres IS NOT NULL AND x.b_email IS NOT NULL AND x.b_consent IS NOT NULL));
$$;
REVOKE EXECUTE ON FUNCTION public.bilan_relances_dues() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bilan_relances_dues() TO service_role;

-- Une vente faite avec l'offre, comptée par la base au moment où le paiement
-- est noté (une seule fois, même quand la page au retour de Stripe et le
-- webhook le notent en même temps), avec son montant, par formule. Une
-- erreur ici ne bloque jamais l'enregistrement d'un paiement.
CREATE OR REPLACE FUNCTION public.bilan_compte_offre()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.paye_le IS NULL AND NEW.paye_le IS NOT NULL AND NEW.paiement_offre THEN
    PERFORM public.bilan_compte_evenement('offre_payee',
      CASE WHEN NEW.formule = 'point' THEN 'point' WHEN NEW.mode = 'solo' THEN 'solo' ELSE 'duo' END,
      COALESCE(NEW.paiement_montant, 0));
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END
$$;
REVOKE EXECUTE ON FUNCTION public.bilan_compte_offre() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS bilans_compte_offre ON public.bilans;
CREATE TRIGGER bilans_compte_offre
  AFTER UPDATE OF paye_le ON public.bilans
  FOR EACH ROW EXECUTE FUNCTION public.bilan_compte_offre();

-- Les compteurs de l'offre pour l'onglet Évaluation de l'admin et
-- bilan/chiffres.mjs : par événement et par clé (la formule), sur la période
-- et depuis le début, et le premier jour compté. Les événements :
--   offre_accord      la case cochée avec l'adresse (clé : duo, solo, point)
--   offre_envoyee     une évaluation qui a reçu l'offre par e-mail (même
--                     clé)
--   offre_ouverte     une évaluation dont l'offre s'est ouverte sur la page,
--                     au retour (même clé), depuis le 4 décembre 2026
--   offre_mail        un e-mail de l'offre parti (une évaluation à deux peut
--                     en avoir deux)
--   offre_perso_vue   l'écran « rapport prêt » vu pendant l'offre, une fois
--                     par visite (_solo et _point en plus, comme les autres
--                     écrans)
--   offre_payee       une vente faite avec l'offre, avec son montant
CREATE OR REPLACE FUNCTION public.get_bilan_offres(p_jours integer DEFAULT 30)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH borne AS (
    SELECT LEAST(GREATEST(COALESCE(p_jours, 30), 1), 400) AS jours,
           (now() AT TIME ZONE 'Europe/Paris')::date - (LEAST(GREATEST(COALESCE(p_jours, 30), 1), 400) - 1) AS debut
  ),
  c AS (
    SELECT bc.* FROM public.bilan_compteurs bc
     WHERE bc.evenement IN ('offre_accord', 'offre_envoyee', 'offre_ouverte', 'offre_mail', 'offre_perso_vue',
                            'offre_perso_vue_solo', 'offre_perso_vue_point', 'offre_payee')
  ),
  lignes AS (
    SELECT c.evenement, c.cle,
           COALESCE(sum(c.n) FILTER (WHERE c.jour >= (SELECT debut FROM borne)), 0)::integer AS n,
           COALESCE(sum(c.montant) FILTER (WHERE c.jour >= (SELECT debut FROM borne)), 0)::integer AS montant,
           COALESCE(sum(c.n), 0)::integer AS n_total,
           COALESCE(sum(c.montant), 0)::integer AS montant_total
      FROM c
     GROUP BY c.evenement, c.cle
  )
  SELECT jsonb_build_object(
    'jours', (SELECT jours FROM borne),
    'debut', (SELECT min(jour) FROM c),
    'lignes', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'evenement', l.evenement, 'cle', l.cle, 'n', l.n, 'montant', l.montant,
        'n_total', l.n_total, 'montant_total', l.montant_total) ORDER BY l.evenement, l.cle) FROM lignes l), '[]'::jsonb)
  );
$$;
REVOKE EXECUTE ON FUNCTION public.get_bilan_offres(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_bilan_offres(integer) TO service_role;

SELECT 'bilan_offre' AS migration, public.bilan_relances_dues() AS offres_dues;
