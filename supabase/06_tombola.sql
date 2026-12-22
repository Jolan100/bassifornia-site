-- =====================================================================
-- BASSIFORNIA · Étape 6 : tombola
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run,
-- après 01_comptes.sql. Peut être relancé sans effacer les tickets.
--
-- Règle : un ticket par personne et par jour Bassifornia, pris en cliquant.
-- =====================================================================

-- 1. Les jours de tombola. Pour en changer, modifie la liste (Table Editor >
--    tombola_jours) : la relance du script n'efface pas tes changements.
do $$ begin
  if to_regclass('public.tombola_jours') is null then
    create table public.tombola_jours (jour date primary key);
    insert into public.tombola_jours values
      ('2027-02-09'), ('2027-02-11'), ('2027-02-15'), ('2027-02-17');
  end if;
end $$;

-- 2. Les tickets, numérotés à partir de 1 chaque jour. Un ticket pris un autre jour
--    qu'un jour de tombola est un essai d'admin.
create table if not exists public.tombola_tickets (
  jour     date not null,
  numero   int  not null,
  user_id  uuid not null references auth.users (id) on delete cascade,
  pris_le  timestamptz not null default now(),
  primary key (jour, numero),
  unique (user_id, jour)
);

-- Tout le monde lit les dates, chacun ne lit que ses tickets, l'admin les lit tous.
alter table public.tombola_jours enable row level security;
alter table public.tombola_tickets enable row level security;
revoke all on public.tombola_jours, public.tombola_tickets from anon, authenticated;
grant select on public.tombola_jours to anon, authenticated;
grant select on public.tombola_tickets to authenticated;
drop policy if exists "Lire les jours de tombola" on public.tombola_jours;
create policy "Lire les jours de tombola" on public.tombola_jours
  for select to anon, authenticated using (true);
drop policy if exists "Lire ses tickets" on public.tombola_tickets;
create policy "Lire ses tickets" on public.tombola_tickets
  for select to authenticated using (user_id = (select auth.uid()) or public.est_admin());

-- 3. Prendre son ticket du jour (heure de Paris). Cliquer deux fois redonne le même.
create or replace function public.tombola_prendre()
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  aujourdhui date := (now() at time zone 'Europe/Paris')::date;
  n int;
begin
  if not exists (
    select 1 from public.profils
    where id = auth.uid() and pseudo is not null and specialite is not null
  ) then
    raise exception 'Profil à compléter';
  end if;
  if not public.est_admin()
     and not exists (select 1 from public.tombola_jours where jour = aujourdhui) then
    raise exception 'Pas de tombola aujourd''hui';
  end if;
  -- Un ticket à la fois : deux personnes ne peuvent pas recevoir le même numéro.
  perform pg_advisory_xact_lock(hashtext('tombola_prendre'));
  select numero into n from public.tombola_tickets where user_id = auth.uid() and jour = aujourdhui;
  if n is null then
    insert into public.tombola_tickets (jour, numero, user_id)
    select aujourdhui, coalesce(max(numero), 0) + 1, auth.uid()
    from public.tombola_tickets where jour = aujourdhui
    returning numero into n;
  end if;
  return n;
end;
$$;

-- 4. Admin : les participants d'un jour, avec leur e-mail pour joindre le gagnant.
create or replace function public.tombola_participants(p_jour date)
returns table (numero int, pseudo text, specialite text, email text, pris_le timestamptz)
language sql stable security definer set search_path = ''
as $$
  select t.numero, public.nom_public(t.user_id), p.specialite, u.email::text, t.pris_le
  from public.tombola_tickets t
  join public.profils p on p.id = t.user_id
  join auth.users u on u.id = t.user_id
  where t.jour = p_jour and public.est_admin()
  order by t.numero;
$$;

revoke execute on function public.tombola_prendre(), public.tombola_participants(date) from public, anon;
grant execute on function public.tombola_prendre(), public.tombola_participants(date) to authenticated;
