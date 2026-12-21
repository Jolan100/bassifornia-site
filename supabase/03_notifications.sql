-- =====================================================================
-- BASSIFORNIA · Étape 3 : notifications push
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run,
-- après 01_comptes.sql. Peut être relancé sans rien casser.
-- =====================================================================

-- 1. La paire de clés qui signe nos notifications (une seule ligne).
--    Elle est créée depuis la page Administration du site.
--    La clé privée n'est lisible que par un admin.
create table if not exists public.push_cles (
  id        int primary key default 1 check (id = 1),
  publique  text not null,
  privee    text not null,
  creee_le  timestamptz not null default now()
);

alter table public.push_cles enable row level security;

drop policy if exists "Admin : lire les clés" on public.push_cles;
create policy "Admin : lire les clés" on public.push_cles
  for select to authenticated using (public.est_admin());

drop policy if exists "Admin : créer les clés" on public.push_cles;
create policy "Admin : créer les clés" on public.push_cles
  for insert to authenticated with check (public.est_admin());

-- Ni modification ni suppression : changer de clés désabonnerait tout le monde.
revoke all on public.push_cles from anon, authenticated;
grant select, insert on public.push_cles to authenticated;

-- La clé publique, elle, est nécessaire à chaque étudiant pour s'abonner.
create or replace function public.cle_push_publique()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select publique from public.push_cles where id = 1;
$$;
revoke execute on function public.cle_push_publique() from public, anon;
grant execute on function public.cle_push_publique() to authenticated;

-- 2. Les téléphones et ordinateurs abonnés (un étudiant peut en avoir plusieurs).
--    Supprimés automatiquement avec le compte.
create table if not exists public.push_appareils (
  -- Adresse donnée par le navigateur. Seuls les services officiels sont acceptés
  -- (Google, Apple, Mozilla, Microsoft) : notre serveur n'écrit jamais ailleurs.
  endpoint  text primary key check (
    char_length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'
  ),
  p256dh    text not null check (char_length(p256dh) between 80 and 100),
  auth      text not null check (char_length(auth) between 16 and 40),
  user_id   uuid not null references auth.users (id) on delete cascade,
  maj_le    timestamptz not null default now()
);
create index if not exists push_appareils_user on public.push_appareils (user_id);

alter table public.push_appareils enable row level security;

drop policy if exists "Lire ses appareils" on public.push_appareils;
create policy "Lire ses appareils" on public.push_appareils
  for select to authenticated
  using (user_id = (select auth.uid()) or public.est_admin());

drop policy if exists "Retirer ses appareils" on public.push_appareils;
create policy "Retirer ses appareils" on public.push_appareils
  for delete to authenticated
  using (user_id = (select auth.uid()) or public.est_admin());

-- L'ajout passe uniquement par la fonction ci-dessous.
revoke all on public.push_appareils from anon, authenticated;
grant select, delete on public.push_appareils to authenticated;

-- 3. Abonner l'appareil au compte connecté. Si quelqu'un d'autre se connecte
--    sur le même téléphone, l'appareil change simplement de propriétaire.
create or replace function public.enregistrer_appareil(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    raise exception 'Connexion requise';
  end if;

  insert into public.push_appareils (endpoint, p256dh, auth, user_id)
  values (p_endpoint, p_p256dh, p_auth, moi)
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, user_id = moi, maj_le = now();

  -- 5 appareils maximum par compte : on garde les plus récents.
  delete from public.push_appareils
  where user_id = moi and endpoint not in (
    select endpoint from public.push_appareils
    where user_id = moi order by maj_le desc, (endpoint = p_endpoint) desc limit 5
  );
end;
$$;
revoke execute on function public.enregistrer_appareil(text, text, text) from public, anon;
grant execute on function public.enregistrer_appareil(text, text, text) to authenticated;
