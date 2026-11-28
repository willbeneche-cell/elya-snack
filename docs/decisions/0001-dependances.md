# 0001 — Dépendances de la v0.1

Date : 28 novembre 2026

## Décision
Seulement Next.js, React et Tailwind CSS en dépendances d'exécution pour la v0.1.

- **État** : un store maison de 40 lignes (`src/lib/create-store.ts`, basé sur `useSyncExternalStore`) au lieu de Zustand. Même usage, testable sans dépendance.
- **Langues** : dictionnaires typés et réécritures d'URL dans `next.config.ts` au lieu de next-intl. Suffisant pour deux langues et quelques routes.
- **Validation** : la relecture du localStorage est une fonction pure testée (`parseStoredCart`) au lieu de Zod.
- **Tests** : `node:test` lancé par `tsx` au lieu de Vitest.

## Ajouts prévus aux étapes suivantes
- three.js, @react-three/fiber, @react-three/drei : intégration des GLB Blender.
- gsap et @gsap/react : intro et transitions orchestrées.
- Zod, si le formulaire du tunnel de commande le justifie.
