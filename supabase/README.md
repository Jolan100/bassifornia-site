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

## 5. Activer les notifications
1. **SQL Editor** > **New query** : colle tout `03_notifications.sql`, **Run**.
2. Sur le site, ouvre **/admin** et clique **Activer les notifications** (une seule fois).
3. Sur ton téléphone, installe l'appli depuis **/application**, connecte-toi et active les notifs.
4. De retour sur **/admin**, **M'envoyer un test**, puis **Envoyer à tous** quand c'est bon.

La clé privée qui signe les notifications est dans la table `push_cles`, lisible
seulement par un admin. Ne la supprime pas : tous les abonnés seraient perdus.

## 6. Ouvrir le Be Real
1. **SQL Editor** > **New query** : colle tout `04_be_real.sql`, **Run**.
2. Sur **/admin**, clique **Faire un essai** : toi seul reçois la notif et vois l'onglet s'ouvrir.
3. Quand c'est bon, **Lancer pour tous**.

Les réglages (3 min, 24 h) sont tout en haut du
script : change-les puis relance-le en entier. Le nom affiché est dans
`src/lib/be-real.ts`.

Au bout de 24 h, la base cache les photos à tout le monde. Les fichiers sont
effacés du stockage au lancement suivant ou à ta prochaine visite sur **/admin**.

Si `04_be_real.sql` change dans le dépôt, relance-le en entier : il met à jour
l'existant sans effacer les photos. Supabase affiche un avertissement à cause des
lignes « drop », c'est normal.

Quota gratuit Supabase : 1 Go stocké, 5 Go téléchargés par mois (plus 5 Go
servis par son cache). Photo et selfie pèsent au plus 200 Ko à deux, souvent moins :
100 personnes qui regardent 100 Be Real, c'est entre 1 et 2 Go. À suivre dans **Organization > Usage**, et à
déplacer vers Cloudflare R2 (téléchargements gratuits) avant la campagne.

## 7. Activer le classement des jeux
**SQL Editor** > **New query** : colle tout `05_jeux.sql`, **Run**. Les scores des
comptes connectés s'enregistrent aussitôt.

Pour tout remettre à zéro (par ex. juste avant la campagne), exécute
`delete from public.jeux_scores;`. C'est définitif.

## 8. Pseudos, adresses INSA et tombola
**SQL Editor** > **New query** : relance `01_comptes.sql`, `04_be_real.sql` et `05_jeux.sql`
(ils ont changé), puis lance `06_tombola.sql`, dans cet ordre. Aucune donnée n'est effacée.
Recolle aussi le modèle d'e-mail `confirmation-inscription.html` (il salue par le pseudo).

- **Pseudo** : unique, sans tenir compte des majuscules ni des espaces. Pour en remplacer un
  déplacé : **/admin** > **Changer un pseudo**.
- **Adresses INSA** : seules les adresses en `@insa-strasbourg.fr` peuvent créer un compte, même
  depuis le tableau de bord Supabase. Les comptes déjà créés gardent leur accès. Pour changer la
  règle : `verifier_email_insa()` dans `01_comptes.sql` et `src/lib/profil.ts`.
- **Jours de tombola** : **Table Editor** > `tombola_jours`. Les autres jours, seul un admin peut
  prendre un ticket, pour essayer.

## Les e-mails (Brevo)
Les e-mails partent par Brevo depuis `no-reply@bassifornia.fr` (domaine
authentifié chez Brevo, enregistrements DKIM/DMARC/SPF dans la zone DNS OVH).
Dans Supabase, **Authentication > Emails > SMTP Settings** : hôte
`smtp-relay.brevo.com`, port 587, identifiant et clé SMTP pris dans
Brevo > **SMTP et API**. Offre gratuite Brevo : 300 e-mails par jour.

Limites réglées dans **Authentication > Rate Limits** : 300 e-mails/heure,
100 inscriptions/connexions et 100 vérifications par 5 min et par adresse IP
(le wifi de l'INSA sort sans doute par une seule IP).

### Modèles d'e-mail en français
Les modèles sont dans `supabase/emails/`. Pour les mettre à jour :
**Authentication > Emails > Templates**, choisis le modèle, remplace le
**Subject** et colle le fichier HTML dans **Body**, puis **Save**.

| Modèle Supabase | Fichier | Sujet |
| --- | --- | --- |
| Confirm sign up | `confirmation-inscription.html` | Confirme ton inscription à BASSIFORNIA |
| Reset password | `mot-de-passe-oublie.html` | Ton nouveau mot de passe BASSIFORNIA |
| Change email address | `changement-adresse.html` | Confirme ta nouvelle adresse e-mail |

Les liens « confirmation » et « mot de passe oublié » mènent directement à
`/auth/confirm?token_hash=…` : ils marchent même si l'e-mail est ouvert sur un
autre appareil que celui de l'inscription (par ex. inscription sur PC, e-mail
lu sur téléphone).
