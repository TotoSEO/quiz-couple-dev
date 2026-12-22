-- Réseaux sociaux, 22 décembre 2026 : le compte Quiz Couple rouvre avec un seul
-- format, les reels « émotion » (reseaux/emotion), deux par jour. Thomas :
-- « Quiz couple Instagram va désormais publier uniquement des réels
-- inspiration / emotionnel [...] les planifier à raison de 2 par jours. »
--
-- La grille (réglage « melange ») : le matin fermé, le midi et le soir en
-- « emotion ». La même que MELANGE_DEFAUT (reseaux/automates/lib/calendrier.mjs,
-- comparée par test/sujets.test.mjs). L'heure exacte de chaque reel est écrite
-- dans son fichier (publier_a). Appliquée par social-base.yml, en dernier :
-- 20261222010000 ferme la grille, celle-ci la rouvre. Idempotente. Les mipaps
-- ont leur propre grille et ne sont pas concernés.

update public.social_reglages
set valeur = '{"matin": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "midi": "emotion", "soir": "emotion"}'::jsonb,
    updated_at = now()
where cle = 'melange';

-- Une idée de Thomas peut viser la nouvelle catégorie. NOT VALID : la contrainte
-- vaut pour toute idée écrite ou modifiée, le rejeu ne bute sur aucune ligne.
alter table public.social_idees drop constraint if exists social_idees_categorie_check;
alter table public.social_idees add constraint social_idees_categorie_check
  check (categorie is null or categorie in ('emotion', 'pov', 'connais-tu', 'tu-preferes', 'statique', 'phrase', 'coquin', 'carrousel', 'bd', 'dix-mais', 'baton', 'mipaps-anime', 'mipaps-statique', 'mipaps-histoire', 'mipaps-post')) not valid;

select 'reels_emotion' as migration, valeur as grille from public.social_reglages where cle = 'melange';
