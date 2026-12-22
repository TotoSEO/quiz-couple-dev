-- Réseaux sociaux, 22 décembre 2026 au soir : les 60 reels « émotion » écrits
-- le jour même ne partent pas. Thomas, après les avoir vus : « je déteste les
-- reels que tu as créés [...] Tu vas devoir tout refaire. »
--
-- 1. La grille de Quiz Couple est fermée partout : rien ne part tant qu'une
--    migration ne la rouvre pas pour les nouveaux reels.
-- 2. Les posts « émotion » pas encore publiés sont annulés (annule_par
--    synchro : un nouveau fichier au même créneau fait revivre la place). Les
--    fichiers déjà fabriqués sont effacés par l'entretien.
--
-- Bornée aux vidéos de la première version (e01 à e60) : les nouveaux reels
-- (r01, r02...) reprennent les mêmes lignes, et la rejouer (social-base.yml
-- rejoue tout) ne doit pas les annuler. Les mipaps (compte fr) ne
-- sont pas concernés. Suivie de 20261222230000, qui rouvre la grille.

update public.social_reglages
set valeur = '{"matin": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "midi": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "soir": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}}'::jsonb,
    updated_at = now()
where cle = 'melange';

update public.social_variantes v
set statut = 'echec', erreur = 'reels émotion du 22 décembre 2026 annulés, à refaire', essais = 3, ig_conteneur_id = null
from public.social_posts p
where p.id = v.post_id
  and p.langue = 'en'
  and p.categorie = 'emotion'
  and v.recette->>'video' like 'e%'
  and v.publie_le is null
  and v.statut <> 'publie';

update public.social_posts p
set statut = 'annule', notes = coalesce(p.notes, '{}'::jsonb) || '{"annule_par": "synchro"}'::jsonb
where p.langue = 'en'
  and p.categorie = 'emotion'
  and p.statut = 'valide'
  and exists (select 1 from public.social_variantes v where v.post_id = p.id and v.recette->>'video' like 'e%')
  and not exists (select 1 from public.social_variantes v where v.post_id = p.id and (v.publie_le is not null or v.statut = 'publie'));

select 'reels_emotion_annules' as migration,
  (select count(*) from public.social_posts where langue = 'en' and statut = 'valide' and jour >= current_date) as posts_a_venir;
