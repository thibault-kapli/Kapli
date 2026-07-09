# Kapli — Voyance & Guidance

Application web de prise de rendez-vous pour consultations de voyance, hébergée sur GitHub Pages.

**Site en ligne :** https://thibault-kapli.github.io/Kapli/

## Fonctionnalités

### Site public (SEO)
- Page d'accueil optimisée pour le référencement (meta tags, Open Graph, données structurées Schema.org)
- Présentation des deux formules de consultation
- FAQ et informations de contact
- `sitemap.xml` et `robots.txt`

### Réservation en ligne
- **Consultation 30 minutes** — 50 €
- **Consultation 45 minutes** — 70 €
- Sélection du créneau en temps réel selon les disponibilités
- Choix du mode : visioconférence ou cabinet
- Formulaire client avec confirmation

### Administration (`/admin/`)
- Tableau de bord (statistiques, prochains RDV)
- Gestion des rendez-vous (confirmer, annuler, terminer, supprimer)
- Blocage de dates ou créneaux
- Configuration des horaires et jours travaillés
- Export / import JSON des données
- Mot de passe administrateur (défaut : `kapli2026`)

## Structure du projet

```
/
├── index.html          # Page d'accueil
├── reservation.html    # Prise de rendez-vous
├── admin/index.html    # Panneau d'administration
├── css/styles.css      # Styles
├── js/
│   ├── config.js       # Tarifs, horaires, configuration
│   ├── storage.js      # Persistance (localStorage)
│   ├── booking.js      # Logique de réservation
│   ├── reservation.js  # Interface de réservation
│   ├── admin.js        # Interface d'administration
│   └── site.js         # Header, footer, SEO
├── robots.txt
├── sitemap.xml
└── legacy/             # Ancien plugin Glide HTML-to-PDF
```

## Déploiement GitHub Pages

1. Poussez le code sur la branche `main`
2. Dans les paramètres du dépôt GitHub → Pages → source : `main` / racine
3. Le site sera accessible à `https://thibault-kapli.github.io/Kapli/`

## Configuration

Modifiez `js/config.js` pour personnaliser :
- Tarifs et descriptions des consultations
- Coordonnées (e-mail, téléphone)
- Horaires par défaut et délai minimum de réservation
- URL canonique du site

## Notes techniques

Les rendez-vous sont stockés dans le **localStorage** du navigateur. Cela convient pour une démonstration ou un usage mono-appareil. Pour une mise en production multi-utilisateurs, connectez un backend (Firebase, Supabase, API REST) en adaptant `js/storage.js`.

## Ancien contenu

Le plugin Glide « HTML to PDF » est conservé dans le dossier `legacy/`.
