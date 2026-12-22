-- =====================================================================
-- BASSIFORNIA · Étape 5 : scores et classements des mini-jeux
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run,
-- après 01_comptes.sql. Peut être relancé sans effacer les scores.
-- =====================================================================

-- 1. Le meilleur score de chaque personne, par jeu et par jour (heure de Paris).
--    Aucun accès direct : tout passe par les fonctions plus bas.
create table if not exists public.jeux_scores (
  user_id     uuid not null references auth.users (id) on delete cascade,
  jeu         text not null check (jeu in ('flappy', 'galerie')),
  jour        date not null,
  score       int  not null check (score > 0),
  atteint_le  timestamptz not null default now(),
  primary key (user_id, jeu, jour)
);
create index if not exists jeux_scores_classement on public.jeux_scores (jeu, jour, score desc);

-- La partie en cours de chaque personne : sert à vérifier qu'un score est possible.
create table if not exists public.jeux_parties (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  jeu       text not null check (jeu in ('flappy', 'galerie')),
  debut_le  timestamptz not null default now()
);

alter table public.jeux_scores enable row level security;
alter table public.jeux_parties enable row level security;
revoke all on public.jeux_scores, public.jeux_parties from anon, authenticated;

-- 2. Début d'une partie : on note l'heure de la base.
create or replace function public.jeux_demarrer(p_jeu text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Connexion obligatoire';
  end if;
  insert into public.jeux_parties (user_id, jeu, debut_le)
  values (auth.uid(), p_jeu, now())
  on conflict (user_id) do update set jeu = excluded.jeu, debut_le = excluded.debut_le;
end;
$$;

-- 3. Fin d'une partie : garde le score s'il bat celui du jour. Renvoie false s'il est refusé.
--    Au plus vite, on gagne 2 points par seconde (bonus ×2 compris). La marge de 10 points
--    couvre une connexion lente. Ça bloque les scores inventés grossièrement, pas un robot patient.
create or replace function public.jeux_terminer(p_jeu text, p_score int)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  debut timestamptz;
begin
  -- La partie est supprimée : elle ne peut servir qu'une fois.
  delete from public.jeux_parties
  where user_id = auth.uid() and jeu = p_jeu
  returning debut_le into debut;
  if debut is null or p_score is null or p_score <= 0
     or p_score > 10 + 2 * extract(epoch from now() - debut) then
    return false;
  end if;
  insert into public.jeux_scores as s (user_id, jeu, jour, score)
  values (auth.uid(), p_jeu, (now() at time zone 'Europe/Paris')::date, p_score)
  on conflict (user_id, jeu, jour) do update
    set score = excluded.score, atteint_le = excluded.atteint_le
    where excluded.score > s.score;
  return true;
end;
$$;

-- 4. Le classement du jour ou général : les 10 premiers, plus la personne connectée si
--    elle est plus loin. Prénom + initiale seulement. À égalité, le premier arrivé est devant.
create or replace function public.jeux_classement(p_jeu text, p_general boolean)
returns table (rang int, nom text, score int, moi boolean)
language sql stable security definer set search_path = ''
as $$
  with meilleurs as (
    select distinct on (s.user_id) s.user_id, s.score, s.atteint_le
    from public.jeux_scores s
    where s.jeu = p_jeu
      and (p_general or s.jour = (now() at time zone 'Europe/Paris')::date)
    order by s.user_id, s.score desc, s.atteint_le
  ), classes as (
    select m.user_id, m.score,
           (row_number() over (order by m.score desc, m.atteint_le, m.user_id))::int as rang
    from meilleurs m
  )
  select c.rang,
         p.prenom || coalesce(' ' || nullif(upper(left(trim(p.nom), 1)), '') || '.', ''),
         c.score,
         c.user_id is not distinct from auth.uid()
  from classes c
  join public.profils p on p.id = c.user_id
  where c.rang <= 10 or c.user_id = auth.uid()
  order by c.rang;
$$;

-- 5. Tout le monde lit le classement, seuls les comptes connectés jouent pour de vrai.
revoke execute on function public.jeux_demarrer(text), public.jeux_terminer(text, int),
  public.jeux_classement(text, boolean) from public, anon;
grant execute on function public.jeux_demarrer(text), public.jeux_terminer(text, int) to authenticated;
grant execute on function public.jeux_classement(text, boolean) to anon, authenticated;
