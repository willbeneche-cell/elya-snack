# Banc de prévisualisation (hors Next.js)

Sert uniquement à tester et capturer les vrais composants du site dans un environnement
où Next.js n'est pas installé. Il remplace `next/link`, `next/image`, `next/navigation`
et `next/font/google` par de petites doublures (dossier `shims/`). Le site réel se lance avec `npm run dev`.
Les polices de la marque (Lilita One, Bricolage Grotesque, Caveat Brush) sont remplacées ici par des polices locales.
