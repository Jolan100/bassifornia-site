-- =====================================================================
-- BASSIFORNIA · Étape 1 : comptes étudiants, pseudos et rôles
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run.
-- Le script peut être relancé sans casser ce qui existe déjà.
-- =====================================================================

-- 1. Les rôles possibles
do $$ begin
  create type public.role_compte as enum ('etudiant', 'admin');
exception when duplicate_object then null;
end $$;

-- 2. Les spécialités acceptées. Même liste que dans src/lib/profil.ts : pour en
--    ajouter une, change les deux puis relance ce script.
create or replace function public.specialites()
returns text[]
language sql immutable set search_path = ''
as $$ select array['MIQ', 'GC', 'GT2E', 'STH', 'AI', 'GT', 'GE', 'GM', 'PL']; $$;

-- Pseudo mis au propre : pas d'espaces au début, à la fin ou en double.
create or replace function public.pseudo_propre(p_pseudo text)
returns text
language sql immutable set search_path = ''
as $$ select btrim(regexp_replace(normalize(p_pseudo, NFC), '\s+', ' ', 'g')); $$;

-- Ce qui sert à comparer deux pseudos : « La Truite », « la truite » et « LaTruite »
-- sont le même, et les caractères invisibles ne comptent pas.
create or replace function public.pseudo_cle(p_pseudo text)
returns text
language sql immutable set search_path = ''
as $$
  select lower(regexp_replace(
    normalize(p_pseudo, NFKC),
    E'[\\s\u00AD\u115F\u1160\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF]', '', 'g'));
$$;

-- 3. Le profil de chaque compte (les e-mails et mots de passe restent
--    dans la table auth.users gérée par Supabase, jamais ici).
create table if not exists public.profils (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.role_compte not null default 'etudiant',
  cree_le     timestamptz not null default now()
);

-- Vides tant que la personne ne les a pas choisis : le site les demande alors.
alter table public.profils add column if not exists pseudo text;
alter table public.profils add column if not exists specialite text;
-- Pseudo changé par un admin : la personne ne peut plus le modifier elle-même.
alter table public.profils add column if not exists pseudo_bloque boolean not null default false;

-- Anciens comptes : prénom et nom ne sont plus demandés. Ils servent encore de nom
-- affiché (prénom + initiale) tant que la personne n'a pas choisi son pseudo.
alter table public.profils add column if not exists prenom text;
alter table public.profils add column if not exists nom text;
alter table public.profils alter column prenom drop not null;
alter table public.profils alter column nom drop not null;

alter table public.profils drop constraint if exists profils_pseudo_valide;
alter table public.profils add constraint profils_pseudo_valide check (
  char_length(pseudo) between 2 and 20
  and pseudo = public.pseudo_propre(pseudo)
  and public.pseudo_cle(pseudo) <> ''
  -- Ni caractères de contrôle, ni caractères qui inversent le sens du texte.
  and pseudo !~ E'[\\x01-\\x1F\\x7F-\\x9F\u202A-\u202E\u2066-\u2069]'
);
alter table public.profils drop constraint if exists profils_specialite_valide;
alter table public.profils add constraint profils_specialite_valide
  check (specialite = any (public.specialites()));
create unique index if not exists profils_pseudo_unique on public.profils (public.pseudo_cle(pseudo));

-- Le nom montré aux autres dans les classements et le Be Real.
create or replace function public.nom_public(p_user uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    pseudo,
    prenom || coalesce(' ' || nullif(upper(left(trim(nom), 1)), '') || '.', ''),
    'Sans pseudo')
  from public.profils where id = p_user;
$$;

-- Un pseudo n'est réservé qu'une fois l'e-mail confirmé. Sinon, quelqu'un qui se trompe
-- d'adresse à l'inscription ne pourrait plus reprendre son propre pseudo.
create or replace function public.pseudo_disponible(p_pseudo text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select not exists (
    select 1 from public.profils p join auth.users u on u.id = p.id
    where public.pseudo_cle(p.pseudo) = public.pseudo_cle(p_pseudo)
      and u.email_confirmed_at is not null
      and p.id is distinct from auth.uid()
  );
$$;

create or replace function public.pseudo_liberer(p_pseudo text)
returns void
language sql security definer set search_path = ''
as $$
  update public.profils p set pseudo = null
  from auth.users u
  where u.id = p.id and u.email_confirmed_at is null
    and public.pseudo_cle(p.pseudo) = public.pseudo_cle(p_pseudo);
$$;

-- 4. Création automatique du profil à l'inscription.
--    Le rôle n'est JAMAIS lu depuis le formulaire : toujours « etudiant ».
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pseudo text := public.pseudo_propre(new.raw_user_meta_data ->> 'pseudo');
  v_spe text := new.raw_user_meta_data ->> 'specialite';
begin
  if not coalesce(v_spe = any (public.specialites()), false) then
    v_spe := null;
  end if;
  begin
    perform public.pseudo_liberer(v_pseudo);
    insert into public.profils (id, pseudo, specialite) values (new.id, v_pseudo, v_spe)
    on conflict (id) do nothing;
  exception when unique_violation or check_violation then
    -- Pseudo pris entre-temps : le compte est créé quand même, le site en redemandera un.
    insert into public.profils (id, specialite) values (new.id, v_spe)
    on conflict (id) do nothing;
  end;
  return new;
end;
$$;

drop trigger if exists apres_inscription on auth.users;
create trigger apres_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();

-- Seules les adresses de l'INSA peuvent créer un compte. Les « + » sont refusés :
-- prenom+1@… et prenom+2@… arrivent dans la même boîte, donc plusieurs comptes par personne.
-- Les comptes déjà créés avec une autre adresse continuent de marcher.
-- Même règle que emailInsa() dans src/lib/profil.ts : change les deux ensemble.
create or replace function public.verifier_email_insa()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if lower(coalesce(new.email, '')) !~ '^[^@+[:space:]]+@insa-strasbourg\.fr$' then
    raise exception 'Adresse e-mail INSA obligatoire';
  end if;
  return new;
end;
$$;

drop trigger if exists email_insa_inscription on auth.users;
create trigger email_insa_inscription
  before insert on auth.users
  for each row execute function public.verifier_email_insa();
drop trigger if exists email_insa_changement on auth.users;
create trigger email_insa_changement
  before update of email on auth.users
  for each row when (new.email is distinct from old.email)
  execute function public.verifier_email_insa();

-- 5. Petite fonction « est-ce que la personne connectée est admin ? »,
--    réutilisée par toutes les règles de sécurité des prochaines tables.
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profils
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- 6. Sécurité (Row Level Security) : par défaut, personne ne voit rien.
alter table public.profils enable row level security;

drop policy if exists "Lire son propre profil" on public.profils;
create policy "Lire son propre profil" on public.profils
  for select to authenticated
  using (id = (select auth.uid()) or public.est_admin());

-- Aucune modification directe : tout passe par les deux fonctions ci-dessous.
drop policy if exists "Modifier son propre profil" on public.profils;
revoke all on public.profils from anon, authenticated;
grant select on public.profils to authenticated;

-- 7. Choisir ou changer son pseudo et sa spécialité (jamais son rôle).
create or replace function public.profil_enregistrer(p_pseudo text, p_specialite text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_pseudo text := public.pseudo_propre(p_pseudo);
begin
  if auth.uid() is null then
    raise exception 'Connexion obligatoire';
  end if;
  if v_pseudo is null or p_specialite is null then
    raise exception 'Pseudo et spécialité obligatoires' using errcode = 'check_violation';
  end if;
  if exists (
    select 1 from public.profils
    where id = auth.uid() and pseudo_bloque and pseudo is distinct from v_pseudo
  ) then
    raise exception 'Pseudo bloqué' using errcode = 'P0403';
  end if;
  perform public.pseudo_liberer(v_pseudo);
  update public.profils set pseudo = v_pseudo, specialite = p_specialite where id = auth.uid();
end;
$$;

-- 8. Admin : remplacer un pseudo déplacé. Renvoie false si l'ancien pseudo n'existe pas.
create or replace function public.pseudo_remplacer(p_ancien text, p_nouveau text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
  v_nouveau text := public.pseudo_propre(p_nouveau);
begin
  if not public.est_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  if v_nouveau is null then
    raise exception 'Pseudo obligatoire' using errcode = 'check_violation';
  end if;
  select id into v_id from public.profils
  where public.pseudo_cle(pseudo) = public.pseudo_cle(p_ancien);
  if v_id is null then
    return false;
  end if;
  perform public.pseudo_liberer(v_nouveau);
  update public.profils set pseudo = v_nouveau, pseudo_bloque = true where id = v_id;
  return true;
end;
$$;

revoke execute on function public.nom_public(uuid), public.pseudo_liberer(text),
  public.pseudo_disponible(text), public.profil_enregistrer(text, text),
  public.pseudo_remplacer(text, text) from public, anon, authenticated;
grant execute on function public.pseudo_disponible(text) to anon, authenticated;
grant execute on function public.profil_enregistrer(text, text), public.pseudo_remplacer(text, text)
  to authenticated;

-- 9. Profils des comptes créés avant ce script (au cas où).
insert into public.profils (id)
select id from auth.users
on conflict (id) do nothing;
