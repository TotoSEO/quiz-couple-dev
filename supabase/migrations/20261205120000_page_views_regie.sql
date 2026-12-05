-- ============================================================
-- LE GROUPE DU TEST PUBLICITAIRE DANS LA MESURE D'AUDIENCE
-- (5 décembre 2026)
--
-- Quiz Couple compare The Moneytizer et Google AdSense : chaque appareil
-- est tiré au sort pour l'une des deux régies et garde ce tirage sept jours
-- (clé qc-regie du localStorage, tirée par le script en tête des pages à
-- publicité, base.ejs). Pour savoir laquelle rapporte le plus pour mille
-- pages vues, et si l'une fait quitter le site plus vite que l'autre
-- (les vignettes pleine page d'AdSense s'ouvrent entre deux pages), chaque
-- page vue porte le groupe de son appareil : « adsense » ou « regie ».
--
-- Rien d'autre : pas d'identifiant, la valeur est la même pour des milliers
-- d'appareils, et elle n'est écrite que pendant un essai (audience.js
-- n'envoie rien tant que l'appareil n'a pas été tiré au sort, et rien pour
-- un appareil forcé par ?qc-regie=). La politique de confidentialité le
-- dit (section 2.4).
--
-- Les lignes brutes vivent 35 jours (trafic_jours_bruts()) : l'essai se lit
-- dans ce délai, par trafic-chiffres.yml (entrée « regie »). Les agrégats
-- quotidiens (trafic_jour*) ne gardent pas le groupe.
--
-- Appliquée par trafic-base.yml à la fusion. Idempotente.
-- ============================================================

ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS regie text;

-- Deux valeurs possibles, ou rien. NOT VALID : les lignes déjà là (toutes
-- à NULL) ne sont pas relues, seules les nouvelles sont contrôlées.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'page_views_regie_valeur'
      AND conrelid = 'public.page_views'::regclass
  ) THEN
    ALTER TABLE public.page_views
      ADD CONSTRAINT page_views_regie_valeur
      CHECK (regie IS NULL OR regie IN ('adsense', 'regie')) NOT VALID;
  END IF;
END $$;

-- PostgREST relit le schéma : sans ça, une page vue qui porte le groupe
-- pourrait être refusée (« column not found ») le temps qu'il s'en aperçoive.
NOTIFY pgrst, 'reload schema';
