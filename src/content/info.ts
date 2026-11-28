import type { Locale } from "@/i18n/config";

/**
 * Practical and legal pages. Everything between {{ }} is an administrative
 * detail that does not exist yet: it is displayed as an "À compléter" marker
 * and must be filled in by the brand owner before any real launch.
 * Nothing here describes a real company. Orders and payment are simulated.
 */

export type Block = { p: string } | { list: string[] } | { fields: [string, string][] } | { note: string };
export type InfoSection = { id: string; title: string; blocks: Block[] };
export type InfoPageContent = { title: string; lead: string; sections: InfoSection[] };
export type InfoPageKey = "legal" | "terms" | "privacy" | "cookies" | "shipping";

const fr: Record<InfoPageKey, InfoPageContent> = {
  legal: {
    title: "Mentions légales",
    lead: "Qui édite ce site, qui l'héberge, et ce qu'il faut savoir avant de le parcourir.",
    sections: [
      {
        id: "statut",
        title: "Un site de démonstration",
        blocks: [
          { note: "ELYA est une marque fictive créée pour un prototype. Les produits, prix, avis et commandes de ce site sont des données de démonstration : rien n'est vendu, payé ni expédié." },
          { p: "Les informations ci-dessous doivent être complétées par l'éditeur réel avant toute mise en ligne publique ou toute activité commerciale." },
        ],
      },
      {
        id: "editeur",
        title: "Éditeur du site",
        blocks: [
          {
            fields: [
              ["Dénomination sociale", "{{dénomination sociale}}"],
              ["Forme juridique et capital", "{{forme juridique, capital social}}"],
              ["Siège social", "{{adresse du siège}}"],
              ["Immatriculation", "{{RCS ou RNE, numéro SIREN / SIRET}}"],
              ["TVA intracommunautaire", "{{numéro de TVA}}"],
              ["Directeur de la publication", "{{nom et fonction}}"],
              ["Contact", "{{adresse e-mail et téléphone}}"],
            ],
          },
        ],
      },
      {
        id: "hebergeur",
        title: "Hébergement",
        blocks: [
          {
            fields: [
              ["Hébergeur", "{{nom de l'hébergeur}}"],
              ["Adresse", "{{adresse de l'hébergeur}}"],
              ["Contact", "{{téléphone ou site de l'hébergeur}}"],
            ],
          },
        ],
      },
      {
        id: "propriete",
        title: "Propriété intellectuelle",
        blocks: [
          { p: "Le nom ELYA, le logo, les sachets, les illustrations, les textes et les modèles 3D de ce site ont été créés pour le projet ELYA. Toute reproduction ou réutilisation sans autorisation de leur titulaire est interdite." },
          { p: "Titulaire des droits : {{titulaire des droits sur la marque et les visuels}}." },
        ],
      },
      {
        id: "responsabilite",
        title: "Responsabilité",
        blocks: [
          { p: "Les informations produits (ingrédients, allergènes, valeurs nutritionnelles) sont fictives et ne doivent pas servir à une décision de consommation. En cas d'allergie, fie-toi uniquement à l'étiquette d'un produit réel." },
        ],
      },
    ],
  },
  terms: {
    title: "Conditions générales de vente",
    lead: "Les règles qui s'appliqueraient aux commandes passées sur la boutique ELYA.",
    sections: [
      {
        id: "statut",
        title: "À lire d'abord",
        blocks: [
          { note: "Aucune vente n'est conclue sur ce site : les commandes sont simulées, aucun paiement n'est demandé ni encaissé et aucun colis n'est expédié. Ces conditions sont un modèle à compléter et à faire relire par un professionnel du droit avant tout lancement commercial." },
        ],
      },
      {
        id: "champ",
        title: "1. Champ d'application",
        blocks: [
          { p: "Les présentes conditions s'appliqueraient aux ventes de confiseries conclues à distance entre {{dénomination du vendeur}} et tout consommateur passant commande sur le site." },
        ],
      },
      {
        id: "produits",
        title: "2. Produits",
        blocks: [
          { p: "Les caractéristiques essentielles (poids, ingrédients, allergènes, valeurs nutritionnelles) figurent sur chaque fiche produit. Les photos et visuels 3D sont des illustrations." },
          { p: "Les ELYA BOX regroupent 4, 8 ou 12 sachets choisis par le client ou proposés par ELYA, avec une remise de 5 %, 10 % ou 15 % sur le prix des sachets." },
        ],
      },
      {
        id: "prix",
        title: "3. Prix",
        blocks: [
          { p: "Les prix sont indiqués en euros, toutes taxes comprises. Les frais de livraison sont affichés avant la validation de la commande." },
          { list: ["Livraison standard : 3,90 €, offerte dès 35 € d'achats.", "Livraison express : 5,90 €.", "Zone de livraison : {{pays et zones desservis}}."] },
        ],
      },
      {
        id: "commande",
        title: "4. Commande",
        blocks: [
          { p: "La commande se fait en trois étapes : coordonnées, mode de livraison, puis vérification du récapitulatif et validation. Un numéro de commande (format ELY-AAAA-XXXXXX) est affiché après validation." },
          { p: "Confirmation par e-mail : {{modalités d'envoi de la confirmation}}." },
        ],
      },
      {
        id: "paiement",
        title: "5. Paiement",
        blocks: [
          { p: "Moyens de paiement acceptés : {{moyens de paiement et prestataire}}. Sur la version de démonstration, aucun moyen de paiement n'est intégré." },
        ],
      },
      {
        id: "livraison",
        title: "6. Livraison",
        blocks: [{ p: "Délais indicatifs : 2 à 4 jours ouvrés en standard, 24 h en express après expédition. Transporteur : {{transporteur}}. Le détail figure sur la page Livraison et retours." }],
      },
      {
        id: "retractation",
        title: "7. Droit de rétractation",
        blocks: [
          { p: "Le consommateur dispose en principe d'un délai de 14 jours à compter de la réception pour se rétracter, sans avoir à se justifier. Les exceptions applicables aux denrées alimentaires (produits descellés après livraison, notamment) sont à préciser : {{exceptions retenues, à valider juridiquement}}." },
          { p: "Procédure et adresse de retour : {{procédure et adresse}}." },
        ],
      },
      {
        id: "garanties",
        title: "8. Garanties légales",
        blocks: [{ p: "Les produits bénéficient de la garantie légale de conformité et de la garantie des vices cachés prévues par la loi. Modalités de mise en œuvre : {{contact et procédure}}." }],
      },
      {
        id: "donnees",
        title: "9. Données personnelles",
        blocks: [{ p: "Le traitement des données est décrit dans la Politique de confidentialité." }],
      },
      {
        id: "litiges",
        title: "10. Réclamations, médiation et droit applicable",
        blocks: [
          { p: "Service client : {{adresse e-mail et téléphone}}." },
          { p: "Médiateur de la consommation : {{nom et coordonnées du médiateur}}." },
          { p: "Droit applicable : {{droit applicable et juridiction}}." },
        ],
      },
    ],
  },
  privacy: {
    title: "Politique de confidentialité",
    lead: "Ce que le site garde, où il le garde, et ce qu'il ne collecte jamais.",
    sections: [
      {
        id: "resume",
        title: "En bref",
        blocks: [
          { note: "Cette boutique de démonstration n'envoie aucune donnée personnelle à un serveur. Les coordonnées saisies pendant la commande fictive restent dans la page et sont effacées à la validation." },
        ],
      },
      {
        id: "navigateur",
        title: "Ce qui reste dans ton navigateur",
        blocks: [
          { p: "Pour que ton panier et tes favoris survivent à un rechargement, le site écrit trois entrées dans le stockage local de ton navigateur (localStorage). Elles ne quittent pas ton appareil." },
          {
            fields: [
              ["elya:v1:cart", "Sachets et box du panier, quantités."],
              ["elya:v1:favorites", "Liste des produits mis en favoris."],
              ["elya:v1:orders", "Commandes fictives : numéro, date, contenu, totaux. Aucun nom, e-mail ni adresse."],
            ],
          },
          { p: "Tu peux les effacer à tout moment : vide le panier, retire les favoris, utilise « Effacer l'historique de démo » sur la page de suivi, ou efface les données du site dans ton navigateur." },
        ],
      },
      {
        id: "jamais",
        title: "Ce que le site ne collecte pas",
        blocks: [
          { list: ["Aucun numéro de carte bancaire : il n'existe aucun champ de paiement.", "Aucune mesure d'audience ni publicité.", "Aucun compte client.", "Aucune police, image ou script chargé depuis un service tiers pendant la visite."] },
        ],
      },
      {
        id: "responsable",
        title: "Responsable du traitement",
        blocks: [
          { p: "Si une version réelle de la boutique collecte des données (commande, livraison, service client), le responsable du traitement sera {{dénomination et coordonnées}}. Contact pour les questions de données personnelles : {{adresse e-mail dédiée}}." },
          { p: "Journaux techniques de l'hébergeur : {{nature et durée de conservation, à confirmer avec l'hébergeur}}." },
        ],
      },
      {
        id: "droits",
        title: "Tes droits",
        blocks: [
          { p: "Pour les données qu'une version réelle traiterait, tu disposerais d'un droit d'accès, de rectification, d'effacement, d'opposition, de limitation et de portabilité, en écrivant à {{adresse de contact}}. Tu peux aussi adresser une réclamation à la CNIL." },
        ],
      },
    ],
  },
  cookies: {
    title: "Politique cookies",
    lead: "Version courte : pas de cookie, pas de traceur, donc pas de bandeau.",
    sections: [
      {
        id: "aucun",
        title: "Aucun cookie déposé",
        blocks: [
          { note: "Le site ne dépose aucun cookie publicitaire, de mesure d'audience ou de réseau social. C'est pour cela qu'aucun bandeau de consentement ne s'affiche." },
        ],
      },
      {
        id: "stockage",
        title: "Le stockage local, à la place",
        blocks: [
          { p: "Le panier, les favoris et l'historique des commandes fictives sont gardés dans le stockage local de ton navigateur. Ce stockage sert uniquement au fonctionnement de la boutique que tu as demandé (garder ton panier), reste sur ton appareil et n'est lu par personne d'autre. Le détail est sur la page Politique de confidentialité." },
        ],
      },
      {
        id: "evolution",
        title: "Si cela change",
        blocks: [
          { p: "Si une version réelle ajoute un outil de mesure d'audience, un paiement ou des contenus tiers, cette page et un outil de consentement seront mis à jour avant leur activation. Outils prévus : {{liste des outils, ou « aucun »}}." },
        ],
      },
    ],
  },
  shipping: {
    title: "Livraison et retours",
    lead: "Combien ça coûte, combien de temps ça prend, et que faire si ça ne va pas.",
    sections: [
      {
        id: "demo",
        title: "Pour l'instant",
        blocks: [{ note: "Les livraisons de ce site sont simulées : aucun colis n'est préparé ni envoyé. Le suivi avance tout seul en quelques minutes pour la démonstration." }],
      },
      {
        id: "tarifs",
        title: "Tarifs et délais",
        blocks: [
          {
            fields: [
              ["Standard", "3,90 €, offerte dès 35 € d'achats. 2 à 4 jours ouvrés."],
              ["Express", "5,90 €. Livraison en 24 h après expédition."],
              ["Zones desservies", "{{pays et zones}}"],
              ["Transporteur", "{{transporteur}}"],
            ],
          },
          { p: "Les ELYA BOX comptent comme n'importe quel article : leur prix remisé entre dans le calcul de la livraison offerte." },
        ],
      },
      {
        id: "suivi",
        title: "Suivi de commande",
        blocks: [
          { p: "Après validation, tu reçois un numéro de commande au format ELY-AAAA-XXXXXX. La page Suivi de commande affiche quatre étapes : reçue, en préparation, expédiée, livrée." },
        ],
      },
      {
        id: "probleme",
        title: "Colis abîmé ou incomplet",
        blocks: [{ p: "Signale-le avec une photo dans les {{délai}} jours suivant la réception à {{adresse e-mail du service client}}." }],
      },
      {
        id: "retours",
        title: "Retours et rétractation",
        blocks: [
          { p: "Le délai de rétractation est en principe de 14 jours à compter de la réception. Pour des raisons d'hygiène, les sachets ouverts pourraient ne pas être repris : {{conditions retenues, à valider juridiquement}}." },
          { p: "Adresse de retour : {{adresse}}. Frais de retour : {{à la charge de qui}}. Remboursement sous {{délai}} jours." },
        ],
      },
    ],
  },
};

const en: Record<InfoPageKey, InfoPageContent> = {
  legal: {
    title: "Legal notice",
    lead: "Who publishes this site, who hosts it, and what to know before browsing it.",
    sections: [
      {
        id: "status",
        title: "A demo website",
        blocks: [
          { note: "ELYA is a fictional brand created for a prototype. Products, prices, reviews and orders on this site are demo data: nothing is sold, charged or shipped." },
          { p: "The details below must be filled in by the actual publisher before any public launch or commercial activity." },
        ],
      },
      {
        id: "publisher",
        title: "Publisher",
        blocks: [
          {
            fields: [
              ["Company name", "{{company name}}"],
              ["Legal form and share capital", "{{legal form, share capital}}"],
              ["Registered office", "{{registered address}}"],
              ["Registration", "{{trade register, company number}}"],
              ["VAT number", "{{VAT number}}"],
              ["Publication director", "{{name and role}}"],
              ["Contact", "{{email and phone}}"],
            ],
          },
        ],
      },
      {
        id: "hosting",
        title: "Hosting",
        blocks: [{ fields: [["Host", "{{host name}}"], ["Address", "{{host address}}"], ["Contact", "{{host phone or website}}"]] }],
      },
      {
        id: "ip",
        title: "Intellectual property",
        blocks: [
          { p: "The ELYA name, logo, bags, illustrations, texts and 3D models on this site were created for the ELYA project. Any reproduction or reuse without the rights holder's permission is forbidden." },
          { p: "Rights holder: {{owner of the brand and artwork}}." },
        ],
      },
      {
        id: "liability",
        title: "Liability",
        blocks: [{ p: "Product information (ingredients, allergens, nutrition facts) is fictional and must not be used to decide what to eat. If you have an allergy, rely only on the label of a real product." }],
      },
    ],
  },
  terms: {
    title: "Terms of sale",
    lead: "The rules that would apply to orders placed on the ELYA shop.",
    sections: [
      {
        id: "status",
        title: "Read this first",
        blocks: [{ note: "No sale is made on this site: orders are simulated, no payment is requested or taken and no parcel is shipped. These terms are a template to complete and have reviewed by a legal professional before any commercial launch." }],
      },
      { id: "scope", title: "1. Scope", blocks: [{ p: "These terms would apply to distance sales of confectionery between {{seller name}} and any consumer ordering on the site." }] },
      {
        id: "products",
        title: "2. Products",
        blocks: [
          { p: "Key characteristics (weight, ingredients, allergens, nutrition facts) are shown on each product page. Photos and 3D visuals are illustrations." },
          { p: "ELYA BOXES hold 4, 8 or 12 bags chosen by the customer or by ELYA, with 5%, 10% or 15% off the bags' price." },
        ],
      },
      {
        id: "prices",
        title: "3. Prices",
        blocks: [
          { p: "Prices are shown in euros, all taxes included. Delivery costs are shown before the order is confirmed." },
          { list: ["Standard delivery: €3.90, free from €35.", "Express delivery: €5.90.", "Delivery area: {{countries and areas served}}."] },
        ],
      },
      {
        id: "order",
        title: "4. Ordering",
        blocks: [
          { p: "Ordering takes three steps: details, delivery method, then checking the summary and confirming. An order number (ELY-YYYY-XXXXXX) is shown once confirmed." },
          { p: "Email confirmation: {{how the confirmation is sent}}." },
        ],
      },
      { id: "payment", title: "5. Payment", blocks: [{ p: "Accepted payment methods: {{payment methods and provider}}. The demo version has no payment method built in." }] },
      { id: "delivery", title: "6. Delivery", blocks: [{ p: "Estimated times: 2 to 4 working days for standard, 24 h for express after dispatch. Carrier: {{carrier}}. Details are on the Shipping and returns page." }] },
      {
        id: "withdrawal",
        title: "7. Right of withdrawal",
        blocks: [
          { p: "Consumers generally have 14 days from delivery to withdraw without giving a reason. Exceptions for food products (items unsealed after delivery, for instance) must be specified: {{exceptions kept, to be legally checked}}." },
          { p: "Return procedure and address: {{procedure and address}}." },
        ],
      },
      { id: "warranty", title: "8. Legal guarantees", blocks: [{ p: "Products are covered by the legal guarantees of conformity and against hidden defects. How to use them: {{contact and procedure}}." }] },
      { id: "data", title: "9. Personal data", blocks: [{ p: "Data processing is described in the Privacy policy." }] },
      {
        id: "disputes",
        title: "10. Complaints, mediation and governing law",
        blocks: [{ p: "Customer service: {{email and phone}}." }, { p: "Consumer mediator: {{mediator name and contact}}." }, { p: "Governing law: {{governing law and courts}}." }],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    lead: "What the site keeps, where it keeps it, and what it never collects.",
    sections: [
      { id: "summary", title: "In short", blocks: [{ note: "This demo shop sends no personal data to any server. Details typed during the fictional checkout stay on the page and are wiped when you confirm." }] },
      {
        id: "browser",
        title: "What stays in your browser",
        blocks: [
          { p: "So your bag and favourites survive a reload, the site writes three entries to your browser's local storage (localStorage). They never leave your device." },
          {
            fields: [
              ["elya:v1:cart", "Bags and boxes in your bag, quantities."],
              ["elya:v1:favorites", "List of favourite products."],
              ["elya:v1:orders", "Fictional orders: number, date, contents, totals. No name, email or address."],
            ],
          },
          { p: "You can wipe them at any time: empty the bag, remove favourites, use “Clear demo history” on the tracking page, or clear the site's data in your browser." },
        ],
      },
      {
        id: "never",
        title: "What the site doesn't collect",
        blocks: [{ list: ["No card numbers: there is no payment field.", "No analytics or advertising.", "No customer account.", "No font, image or script loaded from a third-party service while you browse."] }],
      },
      {
        id: "controller",
        title: "Data controller",
        blocks: [
          { p: "If a real version of the shop collects data (orders, delivery, customer service), the controller will be {{name and contact details}}. Contact for personal data questions: {{dedicated email}}." },
          { p: "Host technical logs: {{type and retention period, to confirm with the host}}." },
        ],
      },
      { id: "rights", title: "Your rights", blocks: [{ p: "For any data a real version would process, you would have the right to access, correct, erase, object, restrict and port it, by writing to {{contact address}}. You can also complain to your data protection authority (CNIL in France)." }] },
    ],
  },
  cookies: {
    title: "Cookie policy",
    lead: "Short version: no cookies, no trackers, so no banner.",
    sections: [
      { id: "none", title: "No cookies set", blocks: [{ note: "The site sets no advertising, analytics or social media cookies. That's why no consent banner shows up." }] },
      {
        id: "storage",
        title: "Local storage instead",
        blocks: [{ p: "Your bag, favourites and fictional order history are kept in your browser's local storage. It is only used to run the shop the way you asked (keeping your bag), stays on your device and is read by no one else. Details are on the Privacy policy page." }],
      },
      { id: "changes", title: "If this changes", blocks: [{ p: "If a real version adds analytics, payment or third-party content, this page and a consent tool will be updated before they are switched on. Planned tools: {{list of tools, or “none”}}." }] },
    ],
  },
  shipping: {
    title: "Shipping and returns",
    lead: "What it costs, how long it takes, and what to do if something's wrong.",
    sections: [
      { id: "demo", title: "For now", blocks: [{ note: "Deliveries on this site are simulated: no parcel is packed or sent. Tracking moves on by itself within a few minutes for the demo." }] },
      {
        id: "rates",
        title: "Rates and times",
        blocks: [
          { fields: [["Standard", "€3.90, free from €35. 2 to 4 working days."], ["Express", "€5.90. Delivered within 24 h of dispatch."], ["Areas served", "{{countries and areas}}"], ["Carrier", "{{carrier}}"]] },
          { p: "ELYA BOXES count like any other item: their discounted price counts toward free delivery." },
        ],
      },
      { id: "tracking", title: "Order tracking", blocks: [{ p: "Once confirmed, you get an order number in the ELY-YYYY-XXXXXX format. The Order tracking page shows four steps: received, being packed, shipped, delivered." }] },
      { id: "issue", title: "Damaged or incomplete parcel", blocks: [{ p: "Report it with a photo within {{time limit}} days of delivery to {{customer service email}}." }] },
      {
        id: "returns",
        title: "Returns and withdrawal",
        blocks: [
          { p: "The withdrawal period is generally 14 days from delivery. For hygiene reasons, opened bags may not be taken back: {{conditions kept, to be legally checked}}." },
          { p: "Return address: {{address}}. Return costs: {{paid by whom}}. Refund within {{time limit}} days." },
        ],
      },
    ],
  },
};

export function getInfoPage(locale: Locale, key: InfoPageKey): InfoPageContent {
  return (locale === "fr" ? fr : en)[key];
}

/** How many details still need the owner's input (shown at the top of each page). */
export function countTodos(page: InfoPageContent): number {
  const text = JSON.stringify(page.sections);
  return (text.match(/\{\{/g) ?? []).length;
}

export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

const faqFr: FaqGroup[] = [
  {
    id: "commande",
    title: "Commande et paiement",
    items: [
      { q: "Est-ce que je peux vraiment acheter des bonbons ELYA ?", a: "Pas encore. ELYA est une marque fictive et cette boutique est une démonstration : tu peux tout tester, mais aucune commande n'est réelle, rien n'est payé ni expédié." },
      { q: "Pourquoi on ne me demande pas de carte bancaire ?", a: "Parce que le paiement est désactivé. Le tunnel de commande s'arrête sur une validation fictive, sans aucun champ de paiement." },
      { q: "Dois-je entrer mes vraies coordonnées ?", a: "Non. Utilise le bouton « Remplir avec des données fictives ». Ce que tu tapes reste dans la page et est effacé à la validation." },
      { q: "Où retrouver ma commande ?", a: "Sur la page Suivi de commande, accessible depuis le pied de page. Les commandes fictives restent dans le navigateur où tu les as passées." },
    ],
  },
  {
    id: "livraison",
    title: "Livraison",
    items: [
      { q: "Combien coûte la livraison ?", a: "3,90 € en standard (offerte dès 35 € d'achats) et 5,90 € en express. La barre du panier t'indique combien il manque pour la livraison offerte." },
      { q: "En combien de temps ça arrive ?", a: "2 à 4 jours ouvrés en standard, 24 h en express. Sur la démo, le suivi simule le trajet en quelques minutes." },
    ],
  },
  {
    id: "box",
    title: "ELYA BOX",
    items: [
      { q: "Comment fonctionne une ELYA BOX ?", a: "Choisis une taille (Mini 4 sachets, Classic 8, Mega 12), remplis-la avec les sachets de ton choix, et la remise s'applique : 5 %, 10 % ou 15 %." },
      { q: "Je peux mettre plusieurs fois le même sachet ?", a: "Oui, autant de fois que tu veux, tant que la box n'est pas pleine." },
      { q: "Comment partager ma box ?", a: "Le bouton « Copier le lien de ma box » garde ta composition dans l'adresse de la page : la personne qui l'ouvre retrouve la même box." },
    ],
  },
  {
    id: "produits",
    title: "Produits et allergènes",
    items: [
      { q: "Où trouver les ingrédients et les allergènes ?", a: "Sur chaque fiche produit, sous la description, et au dos du sachet (bouton « Verso »). Ces informations sont fictives : en cas d'allergie, fie-toi uniquement à l'étiquette d'un vrai produit." },
      { q: "C'est quoi la jauge d'acidité ?", a: "Une note de 1 à 5 qui t'aide à choisir entre le sour doux et l'Extreme. Elle fait partie de l'univers de démonstration." },
    ],
  },
  {
    id: "donnees",
    title: "Données et compte",
    items: [
      { q: "Faut-il créer un compte ?", a: "Non, il n'y a pas de compte. Ton panier et tes favoris sont gardés dans ton navigateur." },
      { q: "Le site utilise-t-il des cookies ?", a: "Non. Il n'y a ni cookie publicitaire ni mesure d'audience. Le détail est sur la page Politique cookies." },
    ],
  },
];

const faqEn: FaqGroup[] = [
  {
    id: "order",
    title: "Orders and payment",
    items: [
      { q: "Can I actually buy ELYA sweets?", a: "Not yet. ELYA is a fictional brand and this shop is a demo: you can try everything, but no order is real and nothing is charged or shipped." },
      { q: "Why am I not asked for a card?", a: "Because payment is switched off. Checkout ends with a fictional confirmation, with no payment field at all." },
      { q: "Should I enter my real details?", a: "No. Use the “Fill in with fake details” button. What you type stays on the page and is wiped when you confirm." },
      { q: "Where can I find my order?", a: "On the Order tracking page, linked from the footer. Fictional orders stay in the browser you placed them in." },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    items: [
      { q: "How much is delivery?", a: "€3.90 standard (free from €35) and €5.90 express. The bar in your bag shows how much is left for free delivery." },
      { q: "How long does it take?", a: "2 to 4 working days standard, 24 h express. In the demo, tracking simulates the trip in a few minutes." },
    ],
  },
  {
    id: "box",
    title: "ELYA BOX",
    items: [
      { q: "How does an ELYA BOX work?", a: "Pick a size (Mini 4 bags, Classic 8, Mega 12), fill it with the bags you like, and the discount applies: 5%, 10% or 15%." },
      { q: "Can I add the same bag more than once?", a: "Yes, as many times as you like until the box is full." },
      { q: "How do I share my box?", a: "The “Copy my box link” button keeps your mix in the page address: whoever opens it gets the same box." },
    ],
  },
  {
    id: "products",
    title: "Products and allergens",
    items: [
      { q: "Where are the ingredients and allergens?", a: "On each product page, under the description, and on the back of the bag (“Back” button). This information is fictional: if you have an allergy, rely only on a real product's label." },
      { q: "What's the sourness meter?", a: "A 1 to 5 score to help you pick between mild sour and Extreme. It's part of the demo universe." },
    ],
  },
  {
    id: "data",
    title: "Data and account",
    items: [
      { q: "Do I need an account?", a: "No, there are no accounts. Your bag and favourites are kept in your browser." },
      { q: "Does the site use cookies?", a: "No. There are no advertising cookies and no analytics. Details are on the Cookie policy page." },
    ],
  },
];

export function getFaq(locale: Locale): FaqGroup[] {
  return locale === "fr" ? faqFr : faqEn;
}
