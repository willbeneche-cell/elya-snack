# ELYA — boutique de démonstration (v0.3)

Marque fictive de confiseries. Too good to be ordinary.

## Lancer le site

Prérequis : Node.js 20.9 ou plus récent.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000 (redirige vers `/fr`). Version anglaise : http://localhost:3000/en

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm test` | Tests unitaires (prix, livraison, box, commandes fictives, recherche, URLs) |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` | Build de production |
| `npm run verify` | Build, TypeScript et tests à la suite |

`npm install` copie aussi le décodeur Draco de three.js dans `public/draco` (nécessaire pour les modèles 3D compressés).

## Ce que contient la v0.3

- Accueil : hero 3D (8 sachets en anneau, React Three Fiber, version allégée sur mobile, repli en images si WebGL est absent ou si les animations sont réduites), défilé de la gamme, Sour Squad, teaser ELYA BOX, avis de démonstration.
- Boutique : recherche instantanée avec suggestions (insensible aux accents), filtres par catégorie et prix, tri, ajout rapide, favoris. Les filtres sont dans l'URL.
- Fiches produits : recto/verso du sachet, prix au kilo, quantité, ingrédients et valeurs nutritionnelles (fictives), produits similaires.
- Panier latéral persistant : quantités, sous-total, livraison standard 3,90 € offerte dès 35 €, barre de progression, synchronisation entre onglets.
- ELYA BOX (`/fr/box`) : 4 box toutes prêtes et configurateur (Mini 4 sachets −5 %, Classic 8 −10 %, Mega 12 −15 %), prix en direct, lien de partage de la composition.
- Tunnel de commande simulé (`/fr/commande`, `/en/checkout`) : coordonnées, livraison standard ou express, vérification, numéro `ELY-2026-XXXXXX`, suivi simulé (`/fr/suivi`).
- Navigation desktop et menu mobile plein écran, FR/EN avec URLs traduites (`/fr/boutique`, `/en/shop`).

### Commandes fictives : ce qui est garanti

- Aucun paiement, aucun prestataire de paiement, aucun champ de carte.
- Les coordonnées restent dans l'état de la page : elles ne sont ni envoyées ni enregistrées, et sont effacées à la validation. Un bouton remplit des données fictives (`example.com`).
- Seul le contenu de la commande (produits, box, totaux, numéro, date) est gardé dans le navigateur (`localStorage`, clé `elya:v1:orders`), effaçable depuis la page de suivi.
- Le suivi est une simulation accélérée : aucun colis n'existe.

- Pages pratiques et légales (FR/EN) : FAQ avec recherche, livraison et retours, mentions légales, CGV, confidentialité, cookies. Les informations administratives inconnues sont affichées « À compléter » (contenu dans `src/content/info.ts`, entre `{{ }}`).

### Animations

Sans dépendance ajoutée : CSS et API natives du navigateur.

- `src/lib/motion.ts` : apparitions au défilement (`data-reveal="up|pop|stamp|drop|left|right|wipe"`), inclinaison des cartes (`data-tilt`, `data-depth`, souris uniquement), léger parallaxe (`data-parallax`, ordinateur uniquement).
- `src/lib/fx.ts` : éclats ponctuels (favoris, panier, box complète, commande validée), retirés de la page à la fin.
- Entrée de l'accueil en CSS pur (`.intro-*` dans `globals.css`), transition de page via `app/[locale]/template.tsx`.
- Hero 3D : l'anneau entre en tournant, puis 7 bonbons 3D (`public/models/candies`, 8 à 23 Ko chacun) se chargent quand le navigateur est libre, ordinateur uniquement.
- « Réduire les animations » du système : tout est affiché directement, sans mouvement ni 3D animée.

## Visuels et 3D

- `public/products/<slug>/front.webp` et `back.webp` : faces des sachets extraites des maquettes du Brand Kit.
- `public/brand/logo-elya.webp` : logo officiel détouré.
- `public/models/elya-pouch.glb` (31 Ko, Draco) et `elya-pouch-lite.glb` (11 Ko) : géométrie du sachet partagée par les 8 produits, habillée par les textures WebP 768 px ou 512 px.
- Sources Blender et GLB complets : dossier `idée_design/_ELYA_3D` sur le PC (sachets des 8 produits et 6 bonbons).

## Dossier `preview/`

Banc de prévisualisation utilisé pendant le développement hors Next.js (captures et tests navigateur). Il n'est pas nécessaire pour lancer le site.
