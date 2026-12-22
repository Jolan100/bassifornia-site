-- =====================================================================
-- BASSIFORNIA · Étape 4 : Be Real (la photo du moment)
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run,
-- après 01_comptes.sql. Peut être relancé sans rien casser.
--
-- Règle principale : « pas de photo envoyée, pas de photos des autres ».
-- Elle est appliquée ICI, dans la base : même quelqu'un qui contourne le
-- site ne peut pas voir les photos sans avoir posté la sienne.
-- =====================================================================

-- 0. Les réglages, à modifier ici puis relancer le script.
--    (Le texte « pendant 24 h » du site est dans src/components/be-real/EnvoiPhoto.tsx.)
create or replace function public.be_real_reglages(
  out minutes_pour_poster int,   -- au-delà, la photo est affichée « en retard »
  out heures_visible int         -- au-delà, plus personne ne voit les photos
)
language sql immutable set search_path = ''
as $$ select 3, 24; $$;

-- 1. Les tables. Aucun accès direct pour les étudiants : tout passe par les
--    fonctions plus bas.
create table if not exists public.be_real_lancements (
  id         uuid primary key default gen_random_uuid(),
  lance_le   timestamptz not null default now(),
  limite_le  timestamptz not null,
  fin_le     timestamptz not null,
  -- Lancement d'essai : visible seulement par les admins.
  essai      boolean not null default false
);
create index if not exists be_real_lancements_date on public.be_real_lancements (lance_le desc);

create table if not exists public.be_real_photos (
  id            uuid primary key default gen_random_uuid(),
  lancement_id  uuid not null references public.be_real_lancements (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  envoyee_le    timestamptz not null default now(),
  -- Retirée par un admin : la personne ne peut pas reposter sur ce lancement.
  retiree       boolean not null default false,
  -- Vérifiée par un admin : ses signalements ne comptent plus.
  gardee        boolean not null default false,
  unique (lancement_id, user_id)
);

-- La photo de devant peut être accompagnée d'un selfie (fichier « …-selfie.jpg »).
alter table public.be_real_photos add column if not exists selfie boolean not null default false;

create table if not exists public.be_real_signalements (
  photo_id  uuid not null references public.be_real_photos (id) on delete cascade,
  user_id   uuid not null references auth.users (id) on delete cascade,
  cree_le   timestamptz not null default now(),
  primary key (photo_id, user_id)
);

alter table public.be_real_lancements enable row level security;
alter table public.be_real_photos enable row level security;
alter table public.be_real_signalements enable row level security;
revoke all on public.be_real_lancements, public.be_real_photos, public.be_real_signalements
  from anon, authenticated;

-- L'admin peut lire les lancements et effacer ceux qui sont terminés (ménage).
grant select, delete on public.be_real_lancements to authenticated;
drop policy if exists "Admin : lire les lancements" on public.be_real_lancements;
create policy "Admin : lire les lancements" on public.be_real_lancements
  for select to authenticated using (public.est_admin());
drop policy if exists "Admin : effacer les lancements terminés" on public.be_real_lancements;
create policy "Admin : effacer les lancements terminés" on public.be_real_lancements
  for delete to authenticated using (public.est_admin() and fin_le < now());

-- 2. Le lancement en cours pour la personne connectée (le plus récent).
create or replace function public.be_real_en_cours()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select id from public.be_real_lancements
  where auth.uid() is not null and fin_le > now() and (not essai or public.est_admin())
  order by lance_le desc limit 1;
$$;

-- 3. A-t-on le droit de voir les photos de ce lancement ?
--    Oui si on a posté (et que la photo n'a pas été retirée), ou si on est admin.
create or replace function public.be_real_acces(p_lancement uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and (
    public.est_admin()
    or exists (
      select 1
      from public.be_real_photos p
      join public.be_real_lancements l on l.id = p.lancement_id
      where p.lancement_id = p_lancement and p.user_id = auth.uid()
        and not p.retiree and l.fin_le > now()
    )
  );
$$;

-- 4. Une photo précise est-elle visible par la personne connectée ?
create or replace function public.be_real_visible(p_photo uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.be_real_photos p
    where p.id = p_photo and not p.retiree and public.be_real_acces(p.lancement_id)
      and (
        public.est_admin()
        -- Une photo que j'ai signalée disparaît pour moi. Pour les autres, elle reste
        -- affichée : c'est l'admin qui décide de la retirer.
        or not exists (
          select 1 from public.be_real_signalements s
          where s.photo_id = p.id and s.user_id = auth.uid()
        )
      )
  );
$$;

-- 5. Ce qu'affiche le haut de l'onglet (0 ligne si rien n'est en cours).
create or replace function public.be_real_etat()
returns table (
  lancement_id uuid, lance_le timestamptz, limite_le timestamptz, fin_le timestamptz,
  essai boolean, maintenant timestamptz, nb_photos int,
  ma_photo uuid, ma_photo_retiree boolean
)
language sql stable security definer set search_path = ''
as $$
  select l.id, l.lance_le, l.limite_le, l.fin_le, l.essai, now(),
         (select count(*)::int from public.be_real_photos p where p.lancement_id = l.id and not p.retiree),
         moi.id, coalesce(moi.retiree, false)
  from public.be_real_lancements l
  left join public.be_real_photos moi on moi.lancement_id = l.id and moi.user_id = auth.uid()
  where l.id = public.be_real_en_cours();
$$;

-- 6. Le fil : prénom + initiale seulement, comme dans les classements.
--    Le nombre de signalements n'est donné qu'à l'admin.
--    (« drop » : nécessaire pour ajouter une colonne au résultat, aucune donnée effacée.)
drop function if exists public.be_real_fil(uuid);
create function public.be_real_fil(p_lancement uuid)
returns table (
  id uuid, prenom text, initiale text, envoyee_le timestamptz, retard_s int,
  a_moi boolean, signalements int, selfie boolean
)
language sql stable security definer set search_path = ''
as $$
  select p.id, pr.prenom, upper(left(trim(pr.nom), 1)), p.envoyee_le,
         greatest(0, extract(epoch from p.envoyee_le - l.limite_le))::int,
         p.user_id = auth.uid(),
         case when public.est_admin() and not p.gardee
           then (select count(*)::int from public.be_real_signalements s where s.photo_id = p.id)
           else 0 end,
         p.selfie
  from public.be_real_photos p
  join public.be_real_lancements l on l.id = p.lancement_id
  join public.profils pr on pr.id = p.user_id
  where p.lancement_id = p_lancement and public.be_real_visible(p.id)
  order by p.envoyee_le desc;
$$;

-- 7. Le fichier d'une photo, si on a le droit de la voir. Celui du selfie a le même
--    nom avec « -selfie » avant « .jpg ».
create or replace function public.be_real_chemin(p_photo uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select p.lancement_id || '/' || p.user_id || '.jpg'
  from public.be_real_photos p
  where p.id = p_photo and public.be_real_visible(p.id);
$$;

-- 8. Publier : le fichier doit déjà être arrivé dans le stockage. L'heure est
--    celle de la base, impossible de tricher sur le retard.
create or replace function public.be_real_publier(p_lancement uuid)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  nouvelle uuid;
begin
  if auth.uid() is null or p_lancement is distinct from public.be_real_en_cours() then
    raise exception 'Ce Be Real est terminé';
  end if;
  if not exists (
    select 1 from storage.objects
    where bucket_id = 'be-real' and name = p_lancement || '/' || auth.uid() || '.jpg'
  ) then
    raise exception 'Photo manquante';
  end if;
  insert into public.be_real_photos (lancement_id, user_id, selfie)
  values (p_lancement, auth.uid(), exists (
    select 1 from storage.objects
    where bucket_id = 'be-real' and name = p_lancement || '/' || auth.uid() || '-selfie.jpg'
  ))
  returning id into nouvelle;
  return nouvelle;
end;
$$;

-- 9. Effacer sa propre photo. On perd l'accès au fil, mais on peut reposter.
create or replace function public.be_real_effacer(p_photo uuid)
returns text
language sql security definer set search_path = ''
as $$
  delete from public.be_real_photos
  where id = p_photo and user_id = auth.uid() and not retiree
  returning lancement_id || '/' || user_id || '.jpg';
$$;

-- 10. Signaler une photo qu'on voit (une fois par personne, jamais la sienne).
create or replace function public.be_real_signaler(p_photo uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.be_real_visible(p_photo) then
    raise exception 'Photo introuvable';
  end if;
  insert into public.be_real_signalements (photo_id, user_id)
  select p.id, auth.uid() from public.be_real_photos p
  where p.id = p_photo and p.user_id <> auth.uid()
  on conflict do nothing;
end;
$$;

-- 11. Admin : lancer un Be Real.
create or replace function public.be_real_lancer(p_essai boolean)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  r record := public.be_real_reglages();
  nouveau uuid;
begin
  if not public.est_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  -- Un seul lancement à la fois, et pas de double envoi si on appuie deux fois.
  perform pg_advisory_xact_lock(hashtext('be_real_lancer'));
  if not p_essai and exists (
    select 1 from public.be_real_lancements
    where not essai and lance_le > now() - interval '10 minutes'
  ) then
    raise exception 'Déjà lancé' using errcode = 'P0429';
  end if;
  insert into public.be_real_lancements (essai, limite_le, fin_le)
  values (
    p_essai,
    now() + make_interval(mins => r.minutes_pour_poster),
    -- Un essai dure 15 min, pour ne pas cacher longtemps le vrai Be Real à l'admin.
    now() + case when p_essai then interval '15 minutes' else make_interval(hours => r.heures_visible) end
  )
  returning id into nouveau;
  return nouveau;
end;
$$;

-- 12. Admin : retirer une photo (renvoie le fichier à effacer) ou la garder.
create or replace function public.be_real_moderer(p_photo uuid, p_retirer boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  chemin text;
begin
  if not public.est_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  update public.be_real_photos
  set retiree = p_retirer, gardee = not p_retirer
  where id = p_photo and not retiree
  returning lancement_id || '/' || user_id || '.jpg' into chemin;
  return chemin;
end;
$$;

-- 13. Le stockage : un dossier privé, photos JPEG de 400 Ko maximum.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('be-real', 'be-real', false, 400000, array['image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Est-ce le fichier de la personne connectée, sur le lancement en cours,
-- et pas encore publié ? (Une photo publiée ne peut plus être remplacée.)
create or replace function public.be_real_fichier_modifiable(p_nom text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_nom in (
      public.be_real_en_cours() || '/' || auth.uid() || '.jpg',
      public.be_real_en_cours() || '/' || auth.uid() || '-selfie.jpg'
    )
    and not exists (
      select 1 from public.be_real_photos
      where lancement_id = public.be_real_en_cours() and user_id = auth.uid()
    );
$$;

create or replace function public.be_real_fichier_lisible(p_nom text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.est_admin()
    or public.be_real_fichier_modifiable(p_nom)
    or exists (
      select 1 from public.be_real_photos p
      where p.lancement_id::text = split_part(p_nom, '/', 1)
        and split_part(p_nom, '/', 2) in (p.user_id || '.jpg', p.user_id || '-selfie.jpg')
        and public.be_real_visible(p.id)
    );
$$;

drop policy if exists "Be Real : voir" on storage.objects;
create policy "Be Real : voir" on storage.objects
  for select to authenticated
  using (bucket_id = 'be-real' and public.be_real_fichier_lisible(name));

drop policy if exists "Be Real : envoyer" on storage.objects;
create policy "Be Real : envoyer" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'be-real' and public.be_real_fichier_modifiable(name));

drop policy if exists "Be Real : effacer" on storage.objects;
create policy "Be Real : effacer" on storage.objects
  for delete to authenticated
  using (bucket_id = 'be-real' and (public.est_admin() or public.be_real_fichier_modifiable(name)));

-- 14. Fonctions réservées aux comptes connectés.
do $$
declare
  f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname like 'be\_real\_%'
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
