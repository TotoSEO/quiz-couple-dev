-- L'admin, le 29 novembre 2026 (Thomas : « une page revenus globaux qui
-- comprend l'evaluation des revenus UNIQUEMENT du bilan duo bilan solo et
-- thème astral [...] une courbe sympa avec le nombre de vente total de chacun
-- avec un sélecteur de date : 30 jours 90 180 et all Time », puis « vérifie
-- que quand je vais sur une slide de mon admin ça ne charge que cette
-- dernière »). Trois choses, appliquées par admin-base.yml ; idempotente.
--
-- 1. Le montant des ventes du thème astral dans ses compteurs. Jusque-là,
--    astro_compteurs ne gardait que le nombre de ventes, et le montant se
--    lisait sur les commandes, qu'astro_menage efface six mois après le
--    paiement : le revenu de l'onglet aurait fondu à partir de mai 2027. Un
--    déclencheur ajoute désormais le montant payé (puis remboursé) à la ligne
--    du jour, sans toucher au nombre, que la fonction astro compte elle-même
--    (astro_compte, appelée juste après la mise à jour de la commande). Les
--    ventes d'avant sont reprises une fois, sur les lignes qui n'ont encore
--    aucun montant : rejouer la migration après le ménage ne retire rien.
--
-- 2. get_revenus_globaux() : les ventes jour par jour de l'évaluation à deux,
--    de l'évaluation seul(e) (le point sur ma relation et l'ancien seul(e))
--    et du thème astral, avec leurs montants en centimes et les
--    remboursements, depuis la première vente. Lue par l'onglet « Revenus
--    globaux » de l'admin, par admin-stats. Les compteurs plutôt que les
--    lignes, comme get_preuves_achats : une évaluation supprimée par ses
--    auteurs reste comptée. Un remboursement de l'évaluation ne dit pas sa
--    façon (à deux ou seul(e)) : il est rendu à part.
--
-- 3. get_admin_pastilles(p_leads_depuis) : les trois nombres des pastilles du
--    menu de l'admin (avis à modérer, messages non lus, demandes de l'e-book
--    depuis la dernière visite de l'onglet), en une lecture. Jusque-là, chaque
--    ouverture de l'admin lisait les avis, toutes les demandes, tous les
--    messages, le tableau des abonnés et celui des e-mails pour les allumer.
--
-- Les deux fonctions sont réservées à la clé de service (admin-stats). Le
-- journal du workflow est public : la dernière requête ne dit que si tout est
-- en place, jamais un compte.

-- ── 1. Le montant des ventes du thème astral ────────────────────────────
alter table public.astro_compteurs add column if not exists montant integer not null default 0;

create or replace function public.astro_compte_montant()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jour_paris date := (now() at time zone 'Europe/Paris')::date;
begin
  if old.paye_le is null and new.paye_le is not null and coalesce(new.paiement_montant, 0) > 0 then
    insert into public.astro_compteurs (jour, etape, n, montant)
    values (jour_paris, 'paye', 0, new.paiement_montant)
    on conflict (jour, etape) do update set montant = astro_compteurs.montant + excluded.montant;
  end if;
  if old.rembourse_le is null and new.rembourse_le is not null and coalesce(new.paiement_montant, 0) > 0 then
    insert into public.astro_compteurs (jour, etape, n, montant)
    values (jour_paris, 'rembourse', 0, new.paiement_montant)
    on conflict (jour, etape) do update set montant = astro_compteurs.montant + excluded.montant;
  end if;
  return new;
end
$$;
revoke all on function public.astro_compte_montant() from public, anon, authenticated;

drop trigger if exists astro_rapports_montant on public.astro_rapports;
create trigger astro_rapports_montant
  after update of paye_le, rembourse_le on public.astro_rapports
  for each row execute function public.astro_compte_montant();

-- Les ventes et les remboursements d'avant le déclencheur, une seule fois.
update public.astro_compteurs c set montant = s.m
from (
  select (paye_le at time zone 'Europe/Paris')::date as jour, sum(coalesce(paiement_montant, 0)) as m
  from public.astro_rapports where paye_le is not null group by 1
) s
where c.etape = 'paye' and c.jour = s.jour and c.montant = 0 and s.m > 0;

update public.astro_compteurs c set montant = s.m
from (
  select (rembourse_le at time zone 'Europe/Paris')::date as jour, sum(coalesce(paiement_montant, 0)) as m
  from public.astro_rapports where rembourse_le is not null group by 1
) s
where c.etape = 'rembourse' and c.jour = s.jour and c.montant = 0 and s.m > 0;

-- ── 2. Les ventes jour par jour ─────────────────────────────────────────
create or replace function public.get_revenus_globaux()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with b as (
    select jour,
           coalesce(sum(n) filter (where evenement = 'paye'), 0) as payes,
           coalesce(sum(n) filter (where evenement = 'paye_solo'), 0) as payes_solo,
           coalesce(sum(montant) filter (where evenement = 'paye'), 0) as m_payes,
           coalesce(sum(montant) filter (where evenement = 'paye_solo'), 0) as m_solo,
           coalesce(sum(n) filter (where evenement = 'rembourse'), 0) as remb,
           coalesce(sum(montant) filter (where evenement = 'rembourse'), 0) as m_remb
    from public.bilan_compteurs
    where evenement in ('paye', 'paye_solo', 'rembourse') and cle <> 'sonde'
    group by jour
  ), a as (
    select jour,
           coalesce(sum(n) filter (where etape = 'paye'), 0) as payes,
           coalesce(sum(montant) filter (where etape = 'paye'), 0) as m_payes,
           coalesce(sum(n) filter (where etape = 'rembourse'), 0) as remb,
           coalesce(sum(montant) filter (where etape = 'rembourse'), 0) as m_remb
    from public.astro_compteurs
    where etape in ('paye', 'rembourse')
    group by jour
  ), j as (
    select coalesce(b.jour, a.jour) as jour,
           greatest(0, coalesce(b.payes, 0) - coalesce(b.payes_solo, 0))::integer as duo,
           greatest(0, coalesce(b.m_payes, 0) - coalesce(b.m_solo, 0))::integer as duo_montant,
           coalesce(b.payes_solo, 0)::integer as solo,
           coalesce(b.m_solo, 0)::integer as solo_montant,
           coalesce(a.payes, 0)::integer as astro,
           coalesce(a.m_payes, 0)::integer as astro_montant,
           coalesce(b.remb, 0)::integer as bilan_rembourses,
           coalesce(b.m_remb, 0)::integer as bilan_rembourse_montant,
           coalesce(a.remb, 0)::integer as astro_rembourses,
           coalesce(a.m_remb, 0)::integer as astro_rembourse_montant
    from b full join a on a.jour = b.jour
  )
  select jsonb_build_object(
    'aujourdhui', (now() at time zone 'Europe/Paris')::date,
    'premiere_vente', (select min(jour) from b where payes > 0),
    'jours', coalesce((
      select jsonb_agg(to_jsonb(j) order by j.jour) from j
      where j.duo + j.solo + j.astro + j.bilan_rembourses + j.astro_rembourses > 0
    ), '[]'::jsonb)
  );
$$;
revoke all on function public.get_revenus_globaux() from public, anon, authenticated;
grant execute on function public.get_revenus_globaux() to service_role;

-- ── 3. Les pastilles du menu ────────────────────────────────────────────
create or replace function public.get_admin_pastilles(p_leads_depuis timestamptz default null)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'avis_attente', (select count(*) from public.reviews where is_approved is not true),
    'messages_nouveaux', (select count(*) from public.messages where status = 'new'),
    'leads_nouveaux', (select count(*) from public.leads where created_at > coalesce(p_leads_depuis, '-infinity'::timestamptz))
  );
$$;
revoke all on function public.get_admin_pastilles(timestamptz) from public, anon, authenticated;
grant execute on function public.get_admin_pastilles(timestamptz) to service_role;

-- PostgREST relit son schéma pour exposer les fonctions tout de suite.
notify pgrst, 'reload schema';

-- Pour le journal : ce qui est en place, sans un seul compte.
select to_regprocedure('public.get_revenus_globaux()') is not null as revenus_ok,
       to_regprocedure('public.get_admin_pastilles(timestamptz)') is not null as pastilles_ok,
       has_function_privilege('anon', 'public.get_revenus_globaux()', 'execute') as anon_revenus,
       has_function_privilege('anon', 'public.get_admin_pastilles(timestamptz)', 'execute') as anon_pastilles,
       (select count(*) from pg_trigger where tgname = 'astro_rapports_montant') as declencheur;
