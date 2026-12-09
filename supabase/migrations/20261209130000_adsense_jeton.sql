-- AdSense dans l'admin (9 décembre 2026) : le jeton de renouvellement que
-- Google rend quand Thomas connecte AdSense (bouton « Connecter AdSense » de
-- l'onglet AdSense). Il donne, à chaque besoin, un jeton d'accès d'une heure
-- en lecture seule (portée adsense.readonly) : c'est un secret, rangé dans le
-- Vault de Supabase sous le nom adsense_refresh_token, jamais dans une table.
--
-- Trois fonctions, réservées à la clé de service (la fonction admin-adsense) :
-- l'écrire (à la connexion), le lire (à chaque lecture des chiffres),
-- l'effacer (« Déconnecter »). Appliquée par adsense-base.yml ; idempotente.

create or replace function public.adsense_jeton_ecrire(p_jeton text)
returns void
language plpgsql
security definer
set search_path = public
as $f$
declare
  v_id uuid;
begin
  if p_jeton is null or length(p_jeton) < 20 or length(p_jeton) > 2048 or p_jeton ~ '\s' then
    raise exception 'jeton de renouvellement attendu';
  end if;
  select id into v_id from vault.secrets where name = 'adsense_refresh_token' limit 1;
  if v_id is null then
    perform vault.create_secret(p_jeton, 'adsense_refresh_token', 'Jeton de renouvellement Google AdSense (fonction admin-adsense)');
  else
    perform vault.update_secret(v_id, p_jeton);
  end if;
end
$f$;

-- Rend null quand AdSense n'est pas connecté. « - » est la valeur d'un jeton
-- effacé quand le Vault ne permet pas de supprimer la ligne.
create or replace function public.adsense_jeton_lire()
returns text
language sql
stable
security definer
set search_path = public
as $f$
  select nullif(nullif(decrypted_secret, ''), '-')
    from vault.decrypted_secrets
   where name = 'adsense_refresh_token'
   limit 1;
$f$;

create or replace function public.adsense_jeton_effacer()
returns void
language plpgsql
security definer
set search_path = public
as $f$
declare
  v_id uuid;
begin
  begin
    delete from vault.secrets where name = 'adsense_refresh_token';
  exception when insufficient_privilege then
    select id into v_id from vault.secrets where name = 'adsense_refresh_token' limit 1;
    if v_id is not null then
      perform vault.update_secret(v_id, '-');
    end if;
  end;
end
$f$;

comment on function public.adsense_jeton_ecrire(text) is
  'Range ou remplace, dans le Vault (adsense_refresh_token), le jeton de renouvellement Google AdSense ; appelée par la fonction admin-adsense au retour de Google';
comment on function public.adsense_jeton_lire() is
  'Le jeton de renouvellement Google AdSense, ou null ; lu par la fonction admin-adsense';
comment on function public.adsense_jeton_effacer() is
  'Efface le jeton de renouvellement Google AdSense (« Déconnecter » dans l''admin)';

revoke all on function public.adsense_jeton_ecrire(text) from public, anon, authenticated;
revoke all on function public.adsense_jeton_lire() from public, anon, authenticated;
revoke all on function public.adsense_jeton_effacer() from public, anon, authenticated;
grant execute on function public.adsense_jeton_ecrire(text) to service_role;
grant execute on function public.adsense_jeton_lire() to service_role;
grant execute on function public.adsense_jeton_effacer() to service_role;
