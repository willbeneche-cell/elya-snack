import type { Localized } from "@/i18n/config";

/**
 * ELYA catalogue. Fictional products: prices, weights, nutrition and
 * ingredients come from the brief and from the Brand Kit pack backs.
 * Prices are stored in euro cents (integers) to avoid rounding errors.
 */

export const productSlugs = [
  "gummies",
  "rings",
  "bears",
  "choco-bites",
  "crunch",
  "sour-blast",
  "sour-strips",
  "extreme",
] as const;
export type ProductSlug = (typeof productSlugs)[number];

export const categories = ["gummies", "choco", "sour"] as const;
export type Category = (typeof categories)[number];

export type Nutrition = {
  energyKj: number;
  energyKcal: number;
  fat: number;
  saturates: number;
  carbs: number;
  sugars: number;
  protein: number;
  salt: number;
};

export type Product = {
  slug: ProductSlug;
  name: string; // "ELYA Gummies" — brand names are not translated
  shortName: string; // "Gummies"
  category: Category;
  priceCents: number;
  weightGrams: number;
  /** Sticker printed on the pack ("Fruity Flavour"), kept in English like the pack. */
  sticker: string;
  tagline: Localized;
  description: Localized;
  ingredients: Localized;
  allergens: Localized;
  nutrition: Nutrition;
  /** 0 = not sour, 5 = maximum. */
  acidity: 0 | 1 | 2 | 3 | 4 | 5;
  /** Colours measured on the Brand Kit packs. */
  theme: { bg: string; ink: string; accent: string };
  tags: string[];
  featuredRank: number;
  isNew?: boolean;
};

const gummyIngredients: Localized = {
  fr: "Sirop de glucose, sucre, eau, gélatine, correcteur d'acidité (acide citrique), arômes naturels, concentrés de fruits et de légumes (couleur).",
  en: "Glucose syrup, sugar, water, gelatine, acidity regulator (citric acid), natural flavours, fruit and vegetable concentrates (colour).",
};
const traceMilk: Localized = { fr: "Peut contenir des traces de lait.", en: "May contain traces of milk." };

export const products: Product[] = [
  {
    slug: "gummies",
    name: "ELYA Gummies",
    shortName: "Gummies",
    category: "gummies",
    priceCents: 290,
    weightGrams: 120,
    sticker: "Fruity Flavour",
    tagline: { fr: "Une explosion de bonheur fruité.", en: "A burst of fruity happiness!" },
    description: {
      fr: "Le mix fruité qui a lancé ELYA. Des gommes tendres, des couleurs qui claquent et ce goût de fruit qui revient à chaque poignée.",
      en: "The fruity mix that started ELYA. Soft gums, loud colours and a fruit hit that comes back with every handful.",
    },
    ingredients: gummyIngredients,
    allergens: traceMilk,
    nutrition: { energyKj: 1440, energyKcal: 339, fat: 0.5, saturates: 0.1, carbs: 78, sugars: 62, protein: 6.1, salt: 0.03 },
    acidity: 1,
    theme: { bg: "#8421CD", ink: "#FDE9D3", accent: "#FFD23F" },
    tags: ["fruit", "fruité", "fruity", "gomme", "gum", "classique", "classic"],
    featuredRank: 1,
  },
  {
    slug: "rings",
    name: "ELYA Rings",
    shortName: "Rings",
    category: "gummies",
    priceCents: 290,
    weightGrams: 120,
    sticker: "Tangy Taste",
    tagline: { fr: "Une explosion de bonheur acidulé.", en: "A burst of tangy happiness!" },
    description: {
      fr: "Des anneaux enrobés de sucre, moelleux dedans, acidulés dehors. Parfaits à enfiler sur les doigts, personne ne juge.",
      en: "Sugar-coated rings, soft inside, tangy outside. Perfect on your fingers, nobody's judging.",
    },
    ingredients: {
      fr: "Sirop de glucose, sucre, gélatine, correcteur d'acidité (acide citrique), arômes naturels, concentrés de fruits et de légumes (couleur).",
      en: "Glucose syrup, sugar, gelatine, acidity regulator (citric acid), natural flavours, fruit and vegetable concentrates (colour).",
    },
    allergens: traceMilk,
    nutrition: { energyKj: 1480, energyKcal: 349, fat: 0.5, saturates: 0.1, carbs: 77, sugars: 60, protein: 6.1, salt: 0.03 },
    acidity: 2,
    theme: { bg: "#FE730E", ink: "#35016D", accent: "#FFD23F" },
    tags: ["anneau", "ring", "pêche", "peach", "acidulé", "tangy", "sucre"],
    featuredRank: 4,
  },
  {
    slug: "bears",
    name: "ELYA Bears",
    shortName: "Bears",
    category: "gummies",
    priceCents: 290,
    weightGrams: 120,
    sticker: "Soft & Chewy",
    tagline: { fr: "Une explosion de bonheur fruité.", en: "A burst of fruity happiness!" },
    description: {
      fr: "Le crew d'oursons le plus coloré du quartier. Tendres, élastiques, impossibles à partager équitablement.",
      en: "The most colourful bear crew in the neighbourhood. Soft, chewy and impossible to share fairly.",
    },
    ingredients: {
      fr: "Sirop de glucose, sucre, gélatine, correcteur d'acidité (acide citrique), arômes naturels, concentrés de fruits et de légumes (couleur).",
      en: "Glucose syrup, sugar, gelatine, acidity regulator (citric acid), natural flavours, fruit and vegetable concentrates (colour).",
    },
    allergens: traceMilk,
    nutrition: { energyKj: 1420, energyKcal: 335, fat: 0.5, saturates: 0.1, carbs: 78, sugars: 62, protein: 6.1, salt: 0.03 },
    acidity: 1,
    // The Bears pack is lime + violet like Sour Strips: the site leans on the violet to tell them apart.
    theme: { bg: "#B426EE", ink: "#FDE9D3", accent: "#E5FC2B" },
    tags: ["ourson", "bear", "gomme", "gum", "fruit", "chewy", "moelleux"],
    featuredRank: 3,
  },
  {
    slug: "choco-bites",
    name: "ELYA Choco Bites",
    shortName: "Choco Bites",
    category: "choco",
    priceCents: 390,
    weightGrams: 130,
    sticker: "Choco Love",
    tagline: { fr: "Choco. Croustillant. Délicieux.", en: "Choco. Crispy. Delicious." },
    description: {
      fr: "Des billes de chocolat au lait au cœur fondant et croustillant. Une petite bouchée de bonheur, puis une autre.",
      en: "Milk chocolate bites with a smooth, crispy heart. A little bite of happiness, then another one.",
    },
    ingredients: {
      fr: "Chocolat au lait (sucre, beurre de cacao, pâte de cacao, lait écrémé en poudre, lactosérum en poudre, émulsifiant : lécithine de soja), céréale croustillante (farine de blé, sucre, sirop de glucose, sel).",
      en: "Milk chocolate (sugar, cocoa butter, cocoa mass, skimmed milk powder, whey powder, emulsifier: soya lecithin), crisp cereal (wheat flour, sugar, glucose syrup, salt).",
    },
    allergens: { fr: "Contient du blé, du lait et du soja.", en: "Contains wheat, milk and soya." },
    nutrition: { energyKj: 2180, energyKcal: 522, fat: 28, saturates: 16, carbs: 57, sugars: 45, protein: 6, salt: 0.2 },
    acidity: 0,
    theme: { bg: "#752306", ink: "#FDE9D3", accent: "#FDE9D3" },
    tags: ["chocolat", "chocolate", "choco", "lait", "milk", "croustillant", "crispy"],
    featuredRank: 5,
  },
  {
    slug: "crunch",
    name: "ELYA Crunch",
    shortName: "Crunch",
    category: "choco",
    priceCents: 390,
    weightGrams: 130,
    sticker: "Ultra Crunchy",
    tagline: { fr: "Une explosion de bonheur croquant.", en: "A burst of crunchy happiness!" },
    description: {
      fr: "Du riz soufflé enrobé de chocolat au lait. Le bruit fait partie du goût : à éviter en salle de classe.",
      en: "Puffed rice coated in milk chocolate. The noise is part of the taste: avoid during class.",
    },
    ingredients: {
      fr: "Chocolat au lait (sucre, beurre de cacao, lait entier en poudre, pâte de cacao), riz croustillant (farine de riz, sucre, extrait de malt d'orge).",
      en: "Milk chocolate (sugar, cocoa butter, whole milk powder, cocoa mass), crisp rice (rice flour, sugar, barley malt extract).",
    },
    allergens: { fr: "Contient du lait et de l'orge. Peut contenir des traces de fruits à coque.", en: "Contains milk and barley. May contain traces of nuts." },
    nutrition: { energyKj: 2085, energyKcal: 498, fat: 24, saturates: 12, carbs: 64, sugars: 48, protein: 6.8, salt: 0.3 },
    acidity: 0,
    theme: { bg: "#0294FD", ink: "#35016D", accent: "#E5FC2B" },
    tags: ["chocolat", "chocolate", "riz soufflé", "crispy", "croquant", "crunchy"],
    featuredRank: 6,
  },
  {
    slug: "sour-blast",
    name: "ELYA Sour Blast",
    shortName: "Sour Blast",
    category: "sour",
    priceCents: 320,
    weightGrams: 120,
    sticker: "Extra Sour",
    tagline: { fr: "Une explosion d'acidité extrême.", en: "A burst of extreme sourness!" },
    description: {
      fr: "Des gommes enrobées de sucre acide qui piquent d'abord et fondent ensuite. La porte d'entrée de la Sour Squad.",
      en: "Gums coated in sour sugar that sting first and melt after. The entry ticket to the Sour Squad.",
    },
    ingredients: gummyIngredients,
    allergens: traceMilk,
    nutrition: { energyKj: 1420, energyKcal: 334, fat: 0.5, saturates: 0.1, carbs: 78, sugars: 62, protein: 6.1, salt: 0.03 },
    acidity: 3,
    theme: { bg: "#FC1E9A", ink: "#35016D", accent: "#E5FC2B" },
    tags: ["acide", "sour", "acidulé", "gomme", "gum", "piquant"],
    featuredRank: 2,
    isNew: true,
  },
  {
    slug: "sour-strips",
    name: "ELYA Sour Strips",
    shortName: "Sour Strips",
    category: "sour",
    priceCents: 320,
    weightGrams: 120,
    sticker: "Wildly Sour",
    tagline: { fr: "Acide. Moelleux. Inoubliable.", en: "Sour. Chewy. Unforgettable." },
    description: {
      fr: "Des rubans arc-en-ciel couverts de sucre acide. À partager en théorie, à garder en pratique.",
      en: "Rainbow ribbons covered in sour sugar. Made to share in theory, kept to yourself in practice.",
    },
    ingredients: {
      fr: "Sirop de glucose, sucre, farine de blé, acide citrique, arômes naturels et artificiels, colorants (E100, E120, E133).",
      en: "Glucose syrup, sugar, wheat flour, citric acid, natural and artificial flavours, colours (E100, E120, E133).",
    },
    allergens: { fr: "Contient du blé.", en: "Contains wheat." },
    nutrition: { energyKj: 1530, energyKcal: 360, fat: 0, saturates: 0, carbs: 86, sugars: 64, protein: 0, salt: 0.02 },
    acidity: 4,
    theme: { bg: "#B9F604", ink: "#35016D", accent: "#8424CB" },
    tags: ["ruban", "strip", "arc-en-ciel", "rainbow", "acide", "sour"],
    featuredRank: 7,
    isNew: true,
  },
  {
    slug: "extreme",
    name: "ELYA Extreme",
    shortName: "Extreme",
    category: "sour",
    priceCents: 350,
    weightGrams: 150,
    sticker: "Next Level",
    tagline: { fr: "Plus de goût. Plus d'intensité.", en: "More flavour. More intensity." },
    description: {
      fr: "Le niveau final. Des gommes au goût audacieux et à l'acidité intense, pour ceux qui ont déjà tout essayé.",
      en: "The final level. Bold-flavoured gums with intense sourness, for those who have tried everything else.",
    },
    ingredients: {
      fr: "Sirop de glucose, sucre, farine de blé, acide citrique, arômes naturels et artificiels, colorants (E129, E133, E160).",
      en: "Glucose syrup, sugar, wheat flour, citric acid, natural and artificial flavours, colours (E129, E133, E160).",
    },
    allergens: { fr: "Contient du blé. Acidité très intense (mention fictive).", en: "Contains wheat. Very intense sourness (fictional notice)." },
    nutrition: { energyKj: 1480, energyKcal: 350, fat: 0, saturates: 0, carbs: 87, sugars: 65, protein: 0, salt: 0.02 },
    acidity: 5,
    theme: { bg: "#150A0C", ink: "#FDE9D3", accent: "#E80E08" },
    tags: ["extrême", "extreme", "acide", "sour", "intense", "piquant"],
    featuredRank: 8,
  },
];

export const productsBySlug: Record<ProductSlug, Product> = Object.fromEntries(
  products.map((p) => [p.slug, p]),
) as Record<ProductSlug, Product>;

export function isProductSlug(value: string): value is ProductSlug {
  return (productSlugs as readonly string[]).includes(value);
}

export function getProduct(slug: string): Product | undefined {
  return isProductSlug(slug) ? productsBySlug[slug] : undefined;
}

export function productImage(slug: ProductSlug, side: "front" | "back" = "front"): string {
  return `/products/${slug}/${side}.webp`;
}

/** Image sizes of the extracted Brand Kit faces (all about 0.75 width/height). */
export const PACK_RATIO = 0.75;
