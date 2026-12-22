-- Réseaux sociaux, 22 décembre 2026 dans la nuit : la grille de Quiz Couple
-- rouvre pour les nouveaux reels « émotion » (reseaux/emotion/reels), de vraies
-- images étalonnées avec la voix choisie par Thomas et une chanson d'Instagram.
-- Il les a vus et approuvés (« c'est vraiment pas mal »).
--
-- La même grille que MELANGE_DEFAUT (reseaux/automates/lib/calendrier.mjs,
-- comparée par test/sujets.test.mjs) : le matin fermé, le midi et le soir en
-- « emotion ». L'heure exacte est écrite dans chaque post (publier_a).
-- Idempotente, appliquée en dernier par social-base.yml.

update public.social_reglages
set valeur = '{"matin": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null}, "midi": "emotion", "soir": "emotion"}'::jsonb,
    updated_at = now()
where cle = 'melange';

select 'reels_emotion_rouverts' as migration, valeur as grille from public.social_reglages where cle = 'melange';
