-- Réseaux sociaux, 22 décembre 2026 : le compte Quiz Couple est vidé et
-- arrêté. Thomas : « Actuellement, aucun post ne fonctionne. On dégage tout,
-- fait une vidange, supprime tout ce qui est à venir, on stop. À la place on
-- va complètement réaxer le compte. »
--
-- 1. La grille de Quiz Couple (réglage « melange ») est fermée partout : rien
--    ne part tant qu'une migration ne la rouvre pas pour les nouveaux reels.
-- 2. Les posts à venir des quatre formats retirés sont supprimés. Un reel déjà
--    fabriqué (fichiers dans le stockage) est annulé au lieu d'être supprimé :
--    l'entretien efface ses fichiers sept jours après, ce qu'il ne pourrait
--    plus faire sans la ligne. Ce qui a déjà été publié ne bouge pas.
--
-- Les mipaps (compte fr) ne sont pas concernés. Idempotente : elle ne vise que
-- les anciennes catégories, elle ne touchera donc jamais les nouveaux posts.
-- Appliquée par social-base.yml, après 20261123090000. La grille des nouveaux
-- reels sera posée par une migration suivante, avec MELANGE_DEFAUT (calendrier.mjs).

update public.social_reglages
set valeur = '{"matin": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "midi": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "soir": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}}'::jsonb,
    updated_at = now()
where cle = 'melange';

-- les reels déjà fabriqués et pas encore partis
update public.social_variantes v
set statut = 'echec', erreur = 'ancien format retiré le 22 décembre 2026', essais = 3, ig_conteneur_id = null
from public.social_posts p
where p.id = v.post_id
  and p.langue = 'en'
  and p.categorie in ('choisirait', 'tu-preferes', 'connais-tu', 'baton')
  and v.statut in ('rendu', 'conteneur')
  and v.publie_le is null;

update public.social_posts p
set statut = 'annule', notes = coalesce(p.notes, '{}'::jsonb) || '{"annule_par": "synchro"}'::jsonb
where p.langue = 'en'
  and p.categorie in ('choisirait', 'tu-preferes', 'connais-tu', 'baton')
  and p.statut = 'valide'
  and exists (select 1 from public.social_variantes v where v.post_id = p.id and v.erreur = 'ancien format retiré le 22 décembre 2026');

-- tout le reste de ce qui était à venir : supprimé, déclinaisons comprises
delete from public.social_posts p
where p.langue = 'en'
  and p.categorie in ('choisirait', 'tu-preferes', 'connais-tu', 'baton')
  and p.jour >= current_date
  and p.statut <> 'annule'
  and not exists (
    select 1 from public.social_variantes v
    where v.post_id = p.id and v.statut not in ('a_rendre', 'echec', 'suspendu')
  );

select 'vidange_quiz_couple' as migration,
  (select count(*) from public.social_posts where langue = 'en' and statut = 'valide' and jour > current_date) as posts_a_venir;
