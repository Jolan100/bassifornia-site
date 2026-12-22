-- =====================================================================
-- BASSIFORNIA · Donner le rôle administrateur à UN compte
-- 1. Crée d'abord ton compte sur le site et confirme ton e-mail.
-- 2. Remplace l'adresse ci-dessous par la tienne, puis Run.
-- Seul ce SQL Editor (réservé au propriétaire du projet Supabase) peut
-- donner ce rôle : impossible depuis le site.
-- =====================================================================
update public.profils
set role = 'admin'
where id = (select id from auth.users where email = 'TON_ADRESSE@exemple.fr');

-- Vérification : doit afficher une ligne avec role = admin
select u.email, p.pseudo, p.role
from public.profils p join auth.users u on u.id = p.id
where p.role = 'admin';
