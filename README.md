# Kandid

Suivi de candidatures d'emploi, de bourse et de programme, avec un assistant IA.
Application frontend uniquement : aucune base de données, aucun appel réseau, aucune vraie authentification.

## Fonctionnalités

- Tableau de bord : statistiques animées, graphique des envois sur 6 mois, relances et échéances.
- Candidatures : liste et kanban, recherche, filtres par statut et par type, ajout, modification, suppression.
- Assistant IA : lettres de motivation, préparation d'entretien et analyse d'offre, générées par des règles locales.
- Paramètres : profil, thème clair ou sombre, notifications, déconnexion.
- Données de démonstration réalistes, conservées dans `localStorage`.

## Stack

Next.js 15 (App Router), React 19, TypeScript strict, Framer Motion, Geist, CSS avec variables de thème.

## Lancer le projet

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000

## Build

```bash
npm run build
```

## Routes

| Route | Contenu |
| --- | --- |
| `/` | Accueil public |
| `/connexion` | Connexion de démonstration |
| `/inscription` | Création de compte de démonstration |
| `/dashboard` | Tableau de bord |
| `/dashboard/candidatures` | Suivi des candidatures |
| `/dashboard/assistant` | Assistant IA simulé |
| `/dashboard/parametres` | Profil et préférences |

## Ce qui est simulé

La connexion, les réponses de l'assistant et les notifications. Les données restent dans le navigateur.
