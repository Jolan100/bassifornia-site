-- =====================================================================
-- BASSIFORNIA · Étape 1 : comptes étudiants et rôles
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run.
-- Le script peut être relancé sans casser ce qui existe déjà.
-- =====================================================================

-- 1. Les rôles possibles
do $$ begin
  create type public.role_compte as enum ('etudiant', 'admin');
exception when duplicate_object then null;
end $$;

-- 2. Le profil de chaque compte (les e-mails et mots de passe restent
--    dans la table auth.users gérée par Supabase, jamais ici).
create table if not exists public.profils (
  id          uuid primary key references auth.users (id) on delete cascade,
  prenom      text not null check (char_length(prenom) between 1 and 50),
  nom         text not null check (char_length(nom) between 1 and 50),
  role        public.role_compte not null default 'etudiant',
  cree_le     timestamptz not null default now()
);

-- 3. Création automatique du profil à l'inscription.
--    Le rôle n'est JAMAIS lu depuis le formulaire : toujours « etudiant ».
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profils (id, prenom, nom)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'prenom'), ''), 'Étudiant'), 50),
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'nom'), ''), '?'), 50)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists apres_inscription on auth.users;
create trigger apres_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();

-- 4. Petite fonction « est-ce que la personne connectée est admin ? »,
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

-- 5. Sécurité (Row Level Security) : par défaut, personne ne voit rien.
alter table public.profils enable row level security;

drop policy if exists "Lire son propre profil" on public.profils;
create policy "Lire son propre profil" on public.profils
  for select to authenticated
  using (id = (select auth.uid()) or public.est_admin());

drop policy if exists "Modifier son propre profil" on public.profils;
create policy "Modifier son propre profil" on public.profils
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Un étudiant ne peut modifier QUE son prénom et son nom, jamais son rôle.
revoke all on public.profils from anon, authenticated;
grant select on public.profils to authenticated;
grant update (prenom, nom) on public.profils to authenticated;

-- 6. Profils des comptes créés avant ce script (au cas où).
insert into public.profils (id, prenom, nom)
select id,
       left(coalesce(nullif(trim(raw_user_meta_data ->> 'prenom'), ''), 'Étudiant'), 50),
       left(coalesce(nullif(trim(raw_user_meta_data ->> 'nom'), ''), '?'), 50)
from auth.users
on conflict (id) do nothing;
