-- Réseaux sociaux, 28 décembre 2026 : plus aucune publication sur le compte
-- Instagram de Quiz Couple. Thomas, après une semaine de reels « émotion » :
-- « Les publi insta ne marchent pas laisse tomber ».
--
-- 1. La grille de Quiz Couple est fermée partout, comme MELANGE_DEFAUT
--    (reseaux/automates/lib/calendrier.mjs, comparée par test/sujets.test.mjs).
-- 2. Les reels pas encore partis sont retenus avec le motif d'un créneau
--    fermé, celui que pose la synchro : elle n'y touche plus, l'entretien
--    efface les vidéos déjà fabriquées sept jours après. Ce qui est publié ne
--    bouge pas.
-- 3. Le compte passe en pause (« Publication active » décochée dans l'admin) :
--    l'entretien n'alerte plus par e-mail sur son jeton Meta.
--
-- Pour reprendre : une nouvelle migration qui rouvre la grille et remet
-- actif à vrai, avec MELANGE_DEFAUT ; la synchro fait alors revivre les reels
-- dont la date n'est pas passée. Les mipaps (compte fr) ne sont pas concernés.
-- Idempotente, appliquée en dernier par social-base.yml.

update public.social_reglages
set valeur = '{"matin": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "midi": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "soir": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}}'::jsonb,
    updated_at = now()
where cle = 'melange';

update public.social_variantes v
set statut = 'echec',
    erreur = 'créneau fermé par la grille (huit reels par semaine depuis le 26 octobre 2026) : rien n''y part',
    essais = 3,
    ig_conteneur_id = null
from public.social_posts p
where p.id = v.post_id
  and p.langue = 'en'
  and v.publie_le is null
  and v.statut in ('a_rendre', 'rendu', 'conteneur');

update public.social_comptes set actif = false, updated_at = now() where langue = 'en';

select 'arret_instagram_quiz_couple' as migration,
  (select count(*) from public.social_variantes v join public.social_posts p on p.id = v.post_id
    where p.langue = 'en' and v.statut in ('a_rendre', 'rendu', 'conteneur')) as reels_encore_en_route,
  (select actif from public.social_comptes where langue = 'en') as compte_actif;
