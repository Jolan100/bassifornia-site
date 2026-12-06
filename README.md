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
| `src/app/` | Une page par dossier : `presentation/`, `programme/`, `defis/`, `chanson/`, `fil-rouge/`, `tombola/`, `connexion/`. L'accueil est `src/app/page.tsx`. |
| `src/components/` | Éléments réutilisés : en-tête, pied de page, cartes, filtres. |
| `src/lib/navigation.ts` | La liste des rubriques du menu. |
| `src/data/demo.ts` | **Contenu de démo** (marqué d'un badge sur le site). Il sera remplacé par la base de données. |
| `src/app/globals.css` | Couleurs de la charte et polices. |
| `public/` | Images (logo provisoire extrait de la charte, basse résolution). |

## Charte graphique

- Bleu principal **Blue Atoll Pure `#00B1D2`** (`bg-atoll`, `text-atoll`). Des nuances plus foncées (`atoll-700`, `atoll-900`) servent au texte et aux boutons, car le bleu pur n'est pas assez contrasté avec le blanc : sur fond bleu, on écrit en bleu très foncé.
- Titres : **LT Blindfold** est une police commerciale. En attendant son fichier et une licence web, on utilise **Bebas Neue** (Google Fonts). Pour la brancher : déposer le fichier `.woff2` dans `src/fonts/` et le charger avec `next/font/local` dans `src/app/layout.tsx` sous la variable `--font-titre-local`.
- **Damion** (police manuscrite) est réservée au décoratif (slogan, accroches) : elle est trop peu lisible pour du texte courant. Le texte courant est en **Inter**.

## Prochaines étapes

1. Authentification et base de données (Supabase).
2. Défis : envoi de photos/vidéos, modération, classement.
3. Tombola : tickets PDF.
4. Tableau de bord administrateur.
5. Mise en ligne sur Vercel + nom de domaine.
