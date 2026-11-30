-- Le thème astral de couple (supabase/functions/astro, page
-- /theme-astral-couple/) : une commande par couple, et les compteurs de la
-- page et des ventes. Appliquée par .github/workflows/astro-base.yml ;
-- idempotente.
--
-- Une vente est comptée par la base elle-même, une seule fois, au moment où
-- la commande passe à payée (astro_compte_vente, depuis le 30 novembre 2026),
-- avec son montant, son entrée, sa langue et sa zone. Toutes les lectures
-- prennent ce compte : l'onglet Thème astral de l'admin (get_astro_tableau),
-- les Revenus globaux (get_revenus_globaux) et les pages de vente
-- (get_preuves_achats). Jusque-là, la fonction astro comptait la vente après
-- avoir mis la commande à jour, et l'onglet comptait les commandes payées
-- encore en base : le 30 novembre 2026, Stripe avait quatre ventes, les
-- Revenus globaux quatre, l'onglet trois, un acheteur ayant supprimé son
-- rapport (bouton « Supprimer », le droit à l'effacement), commande comprise.
--
-- Ce qu'une commande garde : deux prénoms, deux genres, deux dates et heures
-- de naissance, le fuseau du navigateur, et ce que Stripe renvoie du
-- paiement (l'adresse e-mail sert au seul envoi du lien du rapport). Les
-- jetons qui ouvrent le rapport ne sont gardés qu'en empreinte (SHA-256) :
-- celui de la page (jeton_hash) et celui que le webhook de Stripe tire pour
-- l'e-mail du lien quand l'acheteur ne revient pas sur la page
-- (jeton_mail_hash). Fermée à la clé publique : seules les fonctions astro et
-- bilan-stripe l'écrivent, avec la clé de service.
create table if not exists public.astro_rapports (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  lang text not null default 'fr',
  jeton_hash text not null,
  jeton_mail_hash text,
  a_prenom text not null,
  a_genre text not null,
  a_date date not null,
  a_heure text,
  a_fuseau text not null default 'Europe/Paris',
  b_prenom text not null,
  b_genre text not null,
  b_date date not null,
  b_heure text,
  b_fuseau text not null default 'Europe/Paris',
  source text not null default 'direct',
  zone text,
  renonciation_le timestamptz,
  paiement_session text,
  paye_le timestamptz,
  paiement_intent text,
  paiement_montant integer,
  paiement_email text,
  lien_envoye_le timestamptz,
  rembourse_le timestamptz
);

alter table public.astro_rapports add column if not exists jeton_mail_hash text;

alter table public.astro_rapports drop constraint if exists astro_rapports_bornes;
alter table public.astro_rapports add constraint astro_rapports_bornes check (
  lang in ('fr', 'en', 'es', 'de', 'it', 'nl')
  and char_length(jeton_hash) = 64
  and (jeton_mail_hash is null or char_length(jeton_mail_hash) = 64)
  and char_length(a_prenom) between 1 and 30 and char_length(b_prenom) between 1 and 30
  and a_genre in ('f', 'm') and b_genre in ('f', 'm')
  and (a_heure is null or a_heure ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
  and (b_heure is null or b_heure ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
  and char_length(a_fuseau) <= 64 and char_length(b_fuseau) <= 64
  and source in ('test', 'date', 'chinois', 'article', 'direct')
  and (zone is null or zone in ('latam'))
  and (paiement_session is null or char_length(paiement_session) <= 255)
  and (paiement_intent is null or char_length(paiement_intent) <= 255)
  and (paiement_email is null or char_length(paiement_email) <= 254)
);

create index if not exists astro_rapports_intent on public.astro_rapports (paiement_intent) where paiement_intent is not null;
create index if not exists astro_rapports_cree on public.astro_rapports (cree_le);
create index if not exists astro_rapports_paye on public.astro_rapports (paye_le) where paye_le is not null;

revoke all on table public.astro_rapports from public, anon, authenticated;
grant all on table public.astro_rapports to service_role;
alter table public.astro_rapports enable row level security;

-- Les compteurs de la page et des ventes, par jour (heure de Paris), sans
-- rien de personnel.
create table if not exists public.astro_compteurs (
  jour date not null,
  etape text not null,
  n integer not null default 0,
  primary key (jour, etape)
);
-- Le montant des ventes et des remboursements, en centimes (29 novembre
-- 2026 ; écrit par astro_compte_vente, plus bas).
alter table public.astro_compteurs add column if not exists montant integer not null default 0;
revoke all on table public.astro_compteurs from public, anon, authenticated;
grant all on table public.astro_compteurs to service_role;
alter table public.astro_compteurs enable row level security;

-- Les étapes de la page, comptées par la fonction astro (une fois par page
-- chargée). Une vente ou un remboursement n'y passe plus : la base les compte
-- elle-même (astro_compte_vente), et un appel 'paye' ou 'rembourse' venu
-- d'une fonction astro d'avant le 30 novembre 2026 est ignoré.
create or replace function public.astro_compte(p_etape text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.astro_compteurs (jour, etape, n)
  select (now() at time zone 'Europe/Paris')::date, e, 1
  from (select left(coalesce(p_etape, ''), 40) as e) x
  where e not in ('paye', 'rembourse') and e not like 'paye\_%' and e not like 'rembourse\_%'
  on conflict (jour, etape) do update set n = astro_compteurs.n + 1;
$$;
revoke all on function public.astro_compte(text) from public, anon, authenticated;
grant execute on function public.astro_compte(text) to service_role;

-- La vente, comptée par la base au moment où la commande passe à payée :
-- une seule fois, même quand la page (au retour de Stripe) et le webhook de
-- Stripe la marquent en même temps, puisque la seconde mise à jour trouve la
-- commande déjà payée. Une ligne par jour (heure de Paris) pour le total
-- ('paye', nombre et montant en centimes), et une par entrée
-- ('paye_src_<source>'), par langue de la page ('paye_lang_<langue>') et par
-- zone de prix ('paye_zone_<zone>'). Rien de personnel : ces lignes restent
-- quand l'acheteur supprime son rapport, et quand le ménage efface la
-- commande six mois après. Le remboursement de même ('rembourse').
create or replace function public.astro_compte_vente()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  montant_vente integer := coalesce(new.paiement_montant, 0);
begin
  if old.paye_le is null and new.paye_le is not null then
    insert into public.astro_compteurs (jour, etape, n, montant)
    select (new.paye_le at time zone 'Europe/Paris')::date, e, 1, montant_vente
    from unnest(array[
      'paye',
      'paye_src_' || coalesce(new.source, 'direct'),
      'paye_lang_' || coalesce(new.lang, 'fr'),
      case when new.zone is not null then 'paye_zone_' || new.zone end
    ]) as e
    where e is not null
    on conflict (jour, etape) do update set n = astro_compteurs.n + 1, montant = astro_compteurs.montant + excluded.montant;
  end if;
  if old.rembourse_le is null and new.rembourse_le is not null and new.paye_le is not null then
    insert into public.astro_compteurs (jour, etape, n, montant)
    values ((new.rembourse_le at time zone 'Europe/Paris')::date, 'rembourse', 1, montant_vente)
    on conflict (jour, etape) do update set n = astro_compteurs.n + 1, montant = astro_compteurs.montant + excluded.montant;
  end if;
  return new;
end
$$;
revoke all on function public.astro_compte_vente() from public, anon, authenticated;

-- Le déclencheur du 29 novembre 2026 (20261129120000_admin_revenus.sql), qui
-- n'ajoutait que le montant, laisse la place.
drop trigger if exists astro_rapports_montant on public.astro_rapports;
drop function if exists public.astro_compte_montant();
drop trigger if exists astro_rapports_vente on public.astro_rapports;
create trigger astro_rapports_vente
  after update of paye_le, rembourse_le on public.astro_rapports
  for each row execute function public.astro_compte_vente();

-- Deux reprises, le 30 novembre 2026, sans effet quand on rejoue la migration.
-- Le montant des ventes faites jusqu'au 29 novembre 2026 : la base n'a gardé
-- le montant d'une vente qu'à partir de la nuit du 29 au 30 novembre (0 h 07,
-- heure de Paris) ; celui des ventes d'avant avait été repris des commandes
-- encore en base, et une commande supprimée par son acheteur n'avait laissé
-- que son nombre. Les ventes du thème astral jusqu'au 29 novembre 2026 inclus
-- étaient toutes à 4,90 € (Stripe, relu le 30 novembre 2026 à 0 h 18 : quatre
-- ventes, aucune au prix latino-américain).
update public.astro_compteurs set montant = n * 490
where etape = 'paye' and jour < date '2026-11-30' and montant <> n * 490;
-- L'entrée, la langue et la zone des ventes d'avant le déclencheur, lues sur
-- les commandes encore en base, une seule fois (tant qu'aucune ligne n'en a
-- été écrite). Une vente dont la commande a été supprimée avant n'a ni entrée
-- ni langue : get_astro_tableau la montre à part (« inconnue »).
do $$
begin
  if not exists (select 1 from public.astro_compteurs where etape like 'paye\_%') then
    insert into public.astro_compteurs (jour, etape, n, montant)
    select (r.paye_le at time zone 'Europe/Paris')::date, e, count(*), sum(coalesce(r.paiement_montant, 0))
    from public.astro_rapports r
    cross join lateral unnest(array[
      'paye_src_' || coalesce(r.source, 'direct'),
      'paye_lang_' || coalesce(r.lang, 'fr'),
      case when r.zone is not null then 'paye_zone_' || r.zone end
    ]) as e
    where r.paye_le is not null and e is not null
    group by 1, 2
    on conflict (jour, etape) do nothing;
  end if;
end $$;

-- Le ménage, chaque nuit : une commande jamais payée part au bout de 30
-- jours, une commande payée six mois après le paiement, comme l'évaluation de
-- couple ; les compteurs au bout de 400 jours, sauf ceux des ventes et des
-- remboursements (des comptes par jour, sans rien de personnel), que les
-- pages de vente et l'admin additionnent depuis le premier jour
-- (get_preuves_achats, 20261128150000_preuves_achats.sql ;
-- get_revenus_globaux, 20261129120000_admin_revenus.sql).
create or replace function public.astro_menage()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.astro_rapports where paye_le is null and cree_le < now() - interval '30 days';
  delete from public.astro_rapports where paye_le is not null and paye_le < now() - interval '6 months';
  delete from public.astro_compteurs where jour < (now() - interval '400 days')::date
    and etape not in ('paye', 'rembourse') and etape not like 'paye\_%' and etape not like 'rembourse\_%';
$$;
revoke all on function public.astro_menage() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'astro-menage';
    perform cron.schedule('astro-menage', '47 2 * * *', 'select public.astro_menage()');
  end if;
end $$;

-- La lecture de l'admin (onglet Thème astral, par admin-stats et la clé de
-- service) : les compteurs jour par jour, sans prénom ni adresse. Les ventes
-- et le revenu sont ceux que la base a comptés au paiement (astro_compte_vente),
-- les mêmes que dans les Revenus globaux : une commande supprimée par son
-- acheteur, ou effacée par le ménage, reste vendue. Par entrée (source :
-- test, date, chinois, article ou direct) : par_source ; par langue de la
-- page : par_langue ; une vente d'avant le 30 novembre 2026 dont la commande
-- avait été supprimée y est à part, sous « inconnue ». Les commandes créées
-- sont celles encore en base, plus une par vente dont la commande n'y est
-- plus.
create or replace function public.get_astro_tableau(p_jours integer default 30)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with bornes as (
    select greatest(1, least(coalesce(p_jours, 30), 400)) as nb,
           (now() at time zone 'Europe/Paris')::date as aujourdhui
  ),
  jours as (
    select generate_series(b.aujourdhui - (b.nb - 1), b.aujourdhui, interval '1 day')::date as jour from bornes b
  ),
  c as (
    select a.jour, a.etape, a.n, a.montant from public.astro_compteurs a, bornes b where a.jour > b.aujourdhui - b.nb
  ),
  vt as (
    select coalesce(sum(n) filter (where etape = 'paye'), 0) as n,
           coalesce(sum(montant) filter (where etape = 'paye'), 0) as montant,
           coalesce(sum(n) filter (where etape = 'rembourse'), 0) as rembourses,
           coalesce(sum(montant) filter (where etape = 'rembourse'), 0) as montant_rembourse,
           coalesce(sum(n) filter (where etape = 'paye_src_test'), 0) as depuis_test,
           coalesce(sum(n) filter (where etape = 'paye_zone_latam'), 0) as latam
    from c
  ),
  r as (
    select r.source, r.lang,
           (r.cree_le at time zone 'Europe/Paris')::date > b.aujourdhui - b.nb as creee,
           r.paye_le is not null and (r.paye_le at time zone 'Europe/Paris')::date > b.aujourdhui - b.nb as payee
    from public.astro_rapports r, bornes b
  ),
  par_source as (
    select coalesce(x.cle, y.cle) as cle,
           coalesce(y.commandes, 0) + greatest(0, coalesce(x.ventes, 0) - coalesce(y.payees, 0)) as commandes,
           coalesce(x.ventes, 0) as ventes, coalesce(x.montant, 0) as montant
    from (select substr(etape, 10) as cle, sum(n) as ventes, sum(montant) as montant
          from c where etape like 'paye\_src\_%' group by 1) x
    full join (select source as cle, count(*) filter (where creee) as commandes, count(*) filter (where payee) as payees
               from r group by 1) y on y.cle = x.cle
  ),
  par_langue as (
    select coalesce(x.cle, y.cle) as cle,
           coalesce(y.commandes, 0) + greatest(0, coalesce(x.ventes, 0) - coalesce(y.payees, 0)) as commandes,
           coalesce(x.ventes, 0) as ventes, coalesce(x.montant, 0) as montant
    from (select substr(etape, 11) as cle, sum(n) as ventes, sum(montant) as montant
          from c where etape like 'paye\_lang\_%' group by 1) x
    full join (select lang as cle, count(*) filter (where creee) as commandes, count(*) filter (where payee) as payees
               from r group by 1) y on y.cle = x.cle
  ),
  inconnues as (
    select greatest(0, vt.n - coalesce((select sum(ventes) from par_source), 0)) as src_n,
           greatest(0, vt.montant - coalesce((select sum(montant) from par_source), 0)) as src_m,
           greatest(0, vt.n - coalesce((select sum(ventes) from par_langue), 0)) as lang_n,
           greatest(0, vt.montant - coalesce((select sum(montant) from par_langue), 0)) as lang_m
    from vt
  )
  select jsonb_build_object(
    'jours', (select nb from bornes),
    'totaux', coalesce((select jsonb_object_agg(etape, s) from (
                select etape, sum(n) as s from c where etape not like 'paye\_%' and etape not like 'rembourse\_%' group by etape
              ) t), '{}'::jsonb),
    'ventes', (select jsonb_build_object(
      'n', n, 'montant', montant, 'rembourses', rembourses, 'montant_rembourse', montant_rembourse,
      'depuis_test', depuis_test, 'latam', latam
    ) from vt),
    'commandes', (select count(*) from r where creee) + greatest(0, (select n from vt) - (select count(*) from r where payee)),
    'par_source', coalesce((select jsonb_object_agg(cle, jsonb_build_object('commandes', commandes, 'ventes', ventes, 'montant', montant)) from (
                    select cle, commandes, ventes, montant from par_source where commandes > 0 or ventes > 0
                    union all select 'inconnue', src_n, src_n, src_m from inconnues where src_n > 0
                  ) t), '{}'::jsonb),
    'par_langue', coalesce((select jsonb_object_agg(cle, jsonb_build_object('commandes', commandes, 'ventes', ventes, 'montant', montant)) from (
                    select cle, commandes, ventes, montant from par_langue where commandes > 0 or ventes > 0
                    union all select 'inconnue', lang_n, lang_n, lang_m from inconnues where lang_n > 0
                  ) t), '{}'::jsonb),
    'serie', coalesce((
      select jsonb_agg(jsonb_build_object(
        'jour', j.jour,
        'vues', coalesce((select sum(n) from c where c.jour = j.jour and left(c.etape, 8) = 'page_vue'), 0),
        'ciel', coalesce((select n from c where c.jour = j.jour and c.etape = 'ciel_vu'), 0),
        'clics', coalesce((select n from c where c.jour = j.jour and c.etape = 'paiement_clic'), 0),
        'ventes', coalesce((select n from c where c.jour = j.jour and c.etape = 'paye'), 0),
        'montant', coalesce((select montant from c where c.jour = j.jour and c.etape = 'paye'), 0)
      ) order by j.jour)
      from jours j
    ), '[]'::jsonb)
  );
$$;
revoke all on function public.get_astro_tableau(integer) from public, anon, authenticated;
grant execute on function public.get_astro_tableau(integer) to service_role;
