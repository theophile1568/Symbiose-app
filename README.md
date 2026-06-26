# SymbiOse — Prototype interactif

Plateforme B2B de gestion circulaire des déchets logistiques.  
Prototype conçu pour la **finale du Défi TRACE — 29 juin 2026**.

## Lancer en local

**Option 1 — Double-clic :** ouvrir `index.html` dans Chrome/Edge/Firefox.

**Option 2 — Serveur local (recommandé) :**
```bash
cd symbiose-app
python -m http.server 8080
```
→ Ouvrir `http://localhost:8080`

## Scénario de démonstration (10 min)

1. **Landing** → Cliquer « Voir la démo (cas d'étude) » — connexion immédiate
2. **Tableau de bord** → Montrer la jauge 92%, les économies, le comparatif carton
3. **Prévention** → Carton évité, amortissement des bacs, détail économique
4. **Valorisation** → Matching automatique, accepter une mise en relation
5. **Carte** → Réseau de proximité, cliquer sur les nœuds
6. **Simulateur** → Bouger les sliders en direct (recalcul instantané)
7. **Conformité** → 3 badges AGEC / EGalim / 7 flux
8. **Retour landing** → « Tester avec mes propres données » pour montrer le diagnostic personnalisé

## Données dynamiques

Toutes les données sont calculées à partir des saisies utilisateur. Les formules sont dans `js/data.js`.  
Modifier un paramètre à l'onboarding change **tous** les chiffres de l'application.

## Structure

```
symbiose-app/
├── index.html          — Point d'entrée
├── css/styles.css      — Design system
├── js/data.js          — Moteur de calcul + données
├── js/app.js           — Interface + routing + pages
├── assets/logo.jpg     — Logo SymbiOse
└── README.md
```

## Stack

HTML / CSS / JS pur — Chart.js (CDN) — Leaflet + OpenStreetMap (CDN) — Google Fonts Inter
