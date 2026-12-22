# BASSIFORNIA — site de campagne BDE (INSA Strasbourg)

Site de la liste BASSIFORNIA, fait avec **Next.js** (TypeScript) et **Tailwind CSS**, pensé d'abord pour le téléphone.

## Lancer le site en local

Il faut [Node.js](https://nodejs.org) 20 ou plus.

```bash
npm install      # installe les dépendances (une seule fois)
npm run dev      # lance le site sur http://localhost:3000
```

Autres commandes : `npm run build` (vérifie que le site compile), `npm run lint` (vérifie le code).

## Organisation

| Dossier | Contenu |
|---|---|
| `src/app/` | Une page par dossier : `programme/` (programmes, mot de la présidente, équipe), `defis/`, `chanson/`, `fil-bleu/`, `connexion/`. L'accueil, avec la tombola, est `src/app/page.tsx`. |
| `src/components/` | Éléments réutilisés : en-tête, pied de page, cartes, filtres. |
| `src/lib/navigation.ts` | La liste des rubriques du menu. |
| `src/data/demo.ts` | **Contenu de démo** (marqué d'un badge sur le site). Il sera remplacé par la base de données. |
| `src/app/globals.css` | Couleurs de la charte et polices. |
| `public/` | Images (logo HD). L'icône d'onglet est `src/app/icon.png`. |

## L'appli (PWA)

Le site s'installe sur téléphone sans passer par un store (page `/application`).

| Fichier | Rôle |
|---|---|
| `src/app/manifest.ts`, `public/icones/` | Nom, couleurs et icônes de l'appli. |
| `public/sw.js`, `public/hors-ligne.html` | Réception des notifications et page « Pas de réseau ». Actifs seulement après `npm run build && npm start`, pas avec `npm run dev`. |
| `src/components/appli/` | Bandeau d'accueil, guide d'installation, bouton des notifs, formulaire admin. |
| `src/lib/notifs.ts` | Envoi des notifications (réutilisable pour le Bassi Real). |

Mise en route des notifications : étape 5 de `supabase/README.md`.

## Charte graphique

- Bleu principal **Blue Atoll Pure `#00B1D2`** (`bg-atoll`, `text-atoll`). Des nuances plus foncées (`atoll-700`, `atoll-900`) servent au texte et aux boutons, car le bleu pur n'est pas assez contrasté avec le blanc : sur fond bleu, on écrit en bleu très foncé.
- Titres : **LT Blindfold** (LyonsType, licence libre SIL OFL 1.1, voir `src/fonts/LTBlindfold-OFL.txt`), chargée depuis `src/fonts/`. **Bebas Neue** sert de police de secours.
- **Damion** (police manuscrite) est réservée au décoratif (slogan, accroches) : elle est trop peu lisible pour du texte courant. Le texte courant est en **Inter**.

## Prochaines étapes

1. Authentification et base de données (Supabase).
2. Défis : envoi de photos/vidéos, modération, classement.
3. Tombola : fait (numéro affiché sur le site, voir `supabase/06_tombola.sql`).
4. Tableau de bord administrateur.
5. Mise en ligne sur Vercel + nom de domaine.
