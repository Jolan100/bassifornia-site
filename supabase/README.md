# Supabase : réglages à faire une fois

Tout se passe sur https://supabase.com/dashboard, dans le projet Bassifornia.

## 1. Créer la table des profils
1. Menu de gauche **SQL Editor** > **New query**.
2. Colle tout le contenu de `01_comptes.sql`, clique **Run**.
3. Résultat attendu : « Success. No rows returned ».

## 2. Adresses du site autorisées
**Authentication** > **URL Configuration** :
- **Site URL** : l'adresse Vercel du site (ex. `https://bassifornia-site.vercel.app`).
- **Redirect URLs** > **Add URL**, ajoute :
  - `https://bassifornia-site.vercel.app/**` (ton adresse Vercel + `/**`)
  - `http://localhost:3000/**` (pour tester en local)
  - plus tard, le nom de domaine en `.fr` + `/**`.

## 3. Vérifier les réglages d'inscription
**Authentication** > **Sign In / Providers** > **Email** :
- **Enable Email provider** : activé.
- **Confirm email** : activé (obligatoire, décidé le 7 déc.).
- **Minimum password length** : 8.

## 4. Te donner le rôle admin
1. Crée ton compte sur le site (/inscription) et clique le lien reçu par e-mail.
2. **SQL Editor** > **New query** : colle `02_devenir_admin.sql`, remplace l'adresse par la tienne, **Run**.
3. Sur le site, « Mon espace » affiche alors « Tu es administrateur ».

## À savoir : les e-mails
Sans serveur d'e-mails personnel (SMTP), Supabase n'envoie les e-mails qu'aux
membres de l'équipe du projet Supabase, avec une limite de quelques e-mails par
heure. Suffisant pour tester, PAS pour la campagne : il faudra brancher un SMTP
gratuit (ex. Brevo) avant l'ouverture aux étudiants.
