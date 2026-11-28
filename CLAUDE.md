# ELYA — règles permanentes du projet

ELYA est une marque fictive de confiseries. Ce dépôt est sa boutique e-commerce de démonstration (FR/EN).
**Aucun paiement réel, aucune commande réelle, aucune donnée personnelle conservée.** Ne jamais intégrer Stripe ou un autre prestataire.

## Référence visuelle
- Le Brand Kit (dossier `idée_design` sur le PC) est la référence officielle. Règles extraites : `docs/brand-kit.md`.
- Ne pas réinterpréter le logo, les sachets, les couleurs ou les stickers définis par le Kit.
- Couleurs : uniquement les tokens de `src/app/globals.css` (`@theme`). Pas de hex en dur dans les composants, sauf les couleurs produits de `src/content/products.ts`.
- Texte courant : violet-deep sur crème, ou crème sur fonds foncés. Les couleurs vives servent de fonds, jamais de texte courant.
- Bouton d'achat : violet à texte crème, posé sur une zone crème.

## Architecture
- Next.js App Router, routes sous `src/app/[locale]`. Les URLs anglaises sont des réécritures (`next.config.ts`).
- Les pages sont des enveloppes fines : le rendu est dans `src/views/*`.
- Logique métier pure et testée dans `src/domain/*` (prix en centimes, livraison, recherche). Aucun calcul de prix dans les composants.
- État client : stores maison (`src/lib/create-store.ts`), persistance localStorage versionnée (`elya:v1:*`), lue après le premier rendu.
- Textes : `src/i18n/dictionaries.ts`. Ne jamais passer le dictionnaire en prop à un composant client (il contient des fonctions) : passer `locale` et appeler `getDictionary`.
- Dépendances : n'en ajouter qu'avec une justification écrite dans `docs/decisions/`.

## Méthode
- Avant une phase : objectifs, dépendances, fichiers touchés. Après : `npm test`, `npm run typecheck`, `npm run build`, captures desktop (1440 px) et mobile (390 px), mise à jour de la doc.
- Ne jamais annoncer qu'une fonctionnalité marche sans l'avoir testée.
- Respecter `prefers-reduced-motion`, le focus clavier visible, les cibles tactiles de 44 px.
- Toute donnée fictive affichée (avis, informations produit) porte une mention de démonstration.
