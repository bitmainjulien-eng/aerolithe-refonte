import scrapedData from './scraped_aerolithe.json';

export type CategoryId =
  | 'gonflables'
  | 'jeux-en-bois'
  | 'roues'
  | 'gourmands'
  | 'bornes-photos'
  | 'escape-games'
  | 'aerospeed'
  | 'sports'
  | 'petite-enfance'
  | 'son-mousse'
  | 'ateliers'
  | 'noel'
  | 'halloween'
  | 'autres'
  | 'vehicules'
  | 'formules';

export type AudienceTag =
  | 'Petite enfance (1-6 ans)'
  | 'Enfants (6-12 ans)'
  | 'Ados & Adultes'
  | 'Tout public';

export type ServiceTier = 'location' | 'livraison' | 'animation3h' | 'animation5h';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  categories: string[];
  categoryLabel: string;
  priceTTC: number; // 0 means "Sur devis"
  originalPriceTTC?: number;
  promoLabel?: string;
  isPromo: boolean;
  isNew2026: boolean;
  isNew2025: boolean;
  isFeatured: boolean;
  audience: AudienceTag;
  environment: 'Intérieur' | 'Extérieur' | 'Intérieur & Extérieur';
  shortDesc: string;
  fullDesc: string;
  image: string;
  fallbackImage: string;
  youtubeId?: string | null;
  sourceUrl?: string;
  tiers: {
    location: number;
    livraison: number;
    animation3h: number;
    animation5h: number;
  };
}

export interface FormulaPack {
  id: string;
  name: string;
  subtitle: string;
  priceTTC: number | null;
  priceLabel: string;
  badge: string;
  target: string;
  includes: string[];
  highlight?: boolean;
  isParcEphemere?: boolean;
  image?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  pillar:
    | 'Sensations & Gonflables'
    | 'Jeux & Compétition'
    | 'Photo, Gourmand & Ateliers'
    | 'Saisons & Logistique';
  count: number;
  description: string;
}

const rawStats = scrapedData.categoryStats as Record<
  string,
  { label: string; count: number; pages: number; intro: string }
>;

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'gonflables',
    label: 'Structures Gonflables',
    pillar: 'Sensations & Gonflables',
    count: rawStats.gonflables?.count ?? 32,
    description: 'Châteaux, toboggans aquatiques, rodéos & surf mécaniques',
  },
  {
    id: 'roues',
    label: 'Animations à Roues',
    pillar: 'Sensations & Gonflables',
    count: rawStats.roues?.count ?? 11,
    description: 'Karts à pédales, AéroBoards, EzyRoller, Mario Quad',
  },
  {
    id: 'son-mousse',
    label: 'Son & Mousse',
    pillar: 'Sensations & Gonflables',
    count: rawStats['son-mousse']?.count ?? 12,
    description: 'Canons à mousse, sonos, char disco & machines à bulles',
  },
  {
    id: 'petite-enfance',
    label: 'Petite Enfance',
    pillar: 'Sensations & Gonflables',
    count: rawStats['petite-enfance']?.count ?? 16,
    description: 'Espaces sécurisés 1 à 6 ans, manège, pêche aux canards',
  },
  {
    id: 'jeux-en-bois',
    label: 'Jeux en Bois',
    pillar: 'Jeux & Compétition',
    count: rawStats['jeux-en-bois']?.count ?? 14,
    description: 'Jeux intergénérationnels, baby-foot, billard, cornhole, arcade',
  },
  {
    id: 'sports',
    label: 'Sports & Défis',
    pillar: 'Jeux & Compétition',
    count: rawStats.sports?.count ?? 32,
    description: 'Laser game, minigolf, subsoccer, tir à l’arc, coup de poing forain',
  },
  {
    id: 'aerospeed',
    label: 'AéroSpeed IPS',
    pillar: 'Jeux & Compétition',
    count: rawStats.aerospeed?.count ?? 6,
    description: 'Cibles interactives lumineuses et sonores nouvelle génération',
  },
  {
    id: 'escape-games',
    label: 'Escape Games',
    pillar: 'Jeux & Compétition',
    count: rawStats['escape-games']?.count ?? 5,
    description: 'Salles mobiles immersives & valise explosive en location',
  },
  {
    id: 'bornes-photos',
    label: 'Bornes Photos',
    pillar: 'Photo, Gourmand & Ateliers',
    count: rawStats['bornes-photos']?.count ?? 5,
    description: 'CabinePhoto, Borne Selfie, fond vert & livre d’or audio',
  },
  {
    id: 'gourmands',
    label: 'Gourmands & Mobilier',
    pillar: 'Photo, Gourmand & Ateliers',
    count: rawStats.gourmands?.count ?? 7,
    description: 'Granitas, barbes à papa, pop-corn, mange-debout & poufs',
  },
  {
    id: 'ateliers',
    label: 'Ateliers Créatifs',
    pillar: 'Photo, Gourmand & Ateliers',
    count: rawStats.ateliers?.count ?? 39,
    description: 'Ateliers encadrés tout fourni : Noël, Halloween, Monde Marin',
  },
  {
    id: 'autres',
    label: 'Autres Animations',
    pillar: 'Photo, Gourmand & Ateliers',
    count: rawStats.autres?.count ?? 50,
    description: 'Petit manège Saltimbanque, mascottes, cirque, roue de la chance',
  },
  {
    id: 'noel',
    label: 'Tout pour Noël',
    pillar: 'Saisons & Logistique',
    count: rawStats.noel?.count ?? 36,
    description: 'Boule à neige géante, renne mécanique, parade du Père Noël',
  },
  {
    id: 'halloween',
    label: 'Spécial Halloween',
    pillar: 'Saisons & Logistique',
    count: rawStats.halloween?.count ?? 28,
    description: 'Animations frissons, ateliers monstres & escape game',
  },
  {
    id: 'formules',
    label: 'Nos Formules',
    pillar: 'Saisons & Logistique',
    count: rawStats.formules?.count ?? 9,
    description: 'Packs Anniversaires, Mariages, 774 €, 1074 € & Parc Éphémère',
  },
  {
    id: 'vehicules',
    label: 'Véhicules avec Chauffeur',
    pillar: 'Saisons & Logistique',
    count: rawStats.vehicules?.count ?? 3,
    description: 'Transport 9 places & logistique événementielle avec chauffeur',
  },
];

export const TIER_LABELS: Record<ServiceTier, { label: string; short: string; desc: string }> = {
  location: {
    label: 'Location (Retrait dépôt)',
    short: 'Retrait dépôt',
    desc: 'Retrait et retour par vos soins à Boulbon ou Aramon',
  },
  livraison: {
    label: 'Livraison & Installation',
    short: 'Livré & installé',
    desc: 'Nous livrons, installons et récupérons le matériel sur votre lieu',
  },
  animation3h: {
    label: 'Prestation Animée (3h)',
    short: 'Animé 3h',
    desc: 'Livraison, installation et encadrement par notre Maître du Jeu pendant 3h',
  },
  animation5h: {
    label: 'Prestation Animée (5h)',
    short: 'Animé 5h',
    desc: 'Journée complète clé en main avec animateur dédié pendant 5h',
  },
};

const CATEGORY_LABEL_MAP: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label])
);

const PRIMARY_ORDER: CategoryId[] = [
  'gonflables',
  'aerospeed',
  'escape-games',
  'bornes-photos',
  'jeux-en-bois',
  'roues',
  'gourmands',
  'son-mousse',
  'petite-enfance',
  'sports',
  'ateliers',
  'formules',
  'vehicules',
  'noel',
  'halloween',
  'autres',
];

function getFallbackForCategory(cat: CategoryId): string {
  if (cat === 'gonflables' || cat === 'petite-enfance') return 'images/cat-inflatables.jpg';
  if (cat === 'jeux-en-bois' || cat === 'ateliers') return 'images/cat-woodgames.jpg';
  if (cat === 'aerospeed' || cat === 'bornes-photos' || cat === 'escape-games' || cat === 'son-mousse') {
    return 'images/cat-evening.jpg';
  }
  return 'images/hero-event.jpg';
}

function inferAudience(cats: string[], name: string): AudienceTag {
  const lower = name.toLowerCase();
  if (cats.includes('petite-enfance') || lower.includes('petite enfance') || lower.includes('lapin') || lower.includes('mini bus')) {
    return 'Petite enfance (1-6 ans)';
  }
  if (cats.includes('ateliers') || lower.includes('château') || lower.includes('chateau') || lower.includes('kermesse')) {
    return 'Enfants (6-12 ans)';
  }
  if (lower.includes('rodéo') || lower.includes('rodeo') || lower.includes('surf') || lower.includes('boxer') || lower.includes('coup de poing') || lower.includes('bombe')) {
    return 'Ados & Adultes';
  }
  return 'Tout public';
}

function inferEnvironment(cats: string[], name: string): 'Intérieur' | 'Extérieur' | 'Intérieur & Extérieur' {
  const lower = name.toLowerCase();
  if (lower.includes('aquatique') || lower.includes('ventre glisse') || lower.includes('mousse') || lower.includes('char') || lower.includes('parade') || cats.includes('roues')) {
    return 'Extérieur';
  }
  if (lower.includes('arcade') || lower.includes('valise') || lower.includes('livre d’or') || lower.includes("livre d'or")) {
    return 'Intérieur';
  }
  return 'Intérieur & Extérieur';
}

function makeTiers(base: number) {
  if (!base || base <= 0) {
    return { location: 0, livraison: 0, animation3h: 0, animation5h: 0 };
  }
  const deliveryDelta = base >= 300 ? 90 : base >= 120 ? 65 : 40;
  const anim3Delta = base >= 300 ? 195 : base >= 120 ? 155 : 110;
  const anim5Delta = base >= 300 ? 310 : base >= 120 ? 245 : 175;
  return {
    location: Math.round(base),
    livraison: Math.round(base + deliveryDelta),
    animation3h: Math.round(base + anim3Delta),
    animation5h: Math.round(base + anim5Delta),
  };
}

interface RawProduct {
  id: string;
  name: string;
  url: string;
  image: string;
  localImage?: string;
  priceTTC: number | null;
  originalPriceTTC: number | null;
  promoLabel: string | null;
  flags: string[];
  categories: string[];
  shortDesc?: string;
  fullDesc?: string;
  youtubeId?: string | null;
}

function cleanText(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/table\.MsoNormalTable[\s\S]*?\}/gi, ' ')
    .replace(/mso-[a-z-]+:[^;]+;?/gi, ' ')
    .replace(/@font-face\s*\{[\s\S]*?\}/gi, ' ')
    .replace(/\{[^}]*font-size[^}]*\}/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

const rawProducts = scrapedData.products as RawProduct[];

export const PRODUCTS: Product[] = rawProducts
  // Separate job listings (recrutement) out of the product catalog into the dedicated Careers section
  .filter((p) => !(p.categories.includes('recrutement') && p.categories.length <= 2))
  .map((p) => {
    const primaryCat =
      PRIMARY_ORDER.find((c) => p.categories.includes(c)) ?? 'autres';
    const priceTTC = p.priceTTC && p.priceTTC > 0 ? p.priceTTC : 0;
    const isPromo =
      Boolean(p.promoLabel) ||
      p.categories.includes('promotions') ||
      (Boolean(p.originalPriceTTC) && p.originalPriceTTC! > priceTTC);
    const isNew2026 = p.categories.includes('nouveautes-2026');
    const isNew2025 = p.categories.includes('nouveautes-2025');
    const fallbackImage = getFallbackForCategory(primaryCat);
    const cleanedShort = cleanText(p.shortDesc);
    const cleanedFull = cleanText(p.fullDesc);
    const fallbackText = `Animation événementielle ${CATEGORY_LABEL_MAP[primaryCat] ?? ''} disponible en location ou prestation clé en main.`;
    const bestShort =
      (cleanedShort.length > 15 ? cleanedShort : '') ||
      (cleanedFull.length > 15 ? cleanedFull : '') ||
      fallbackText;

    return {
      id: `prod-${p.id}`,
      name: p.name,
      category: primaryCat,
      categories: p.categories,
      categoryLabel: CATEGORY_LABEL_MAP[primaryCat] ?? 'Animations',
      priceTTC,
      originalPriceTTC: p.originalPriceTTC ?? undefined,
      promoLabel: p.promoLabel ?? (isPromo ? 'Promo' : undefined),
      isPromo,
      isNew2026,
      isNew2025,
      isFeatured: isPromo || isNew2026 || priceTTC >= 300,
      audience: inferAudience(p.categories, p.name),
      environment: inferEnvironment(p.categories, p.name),
      shortDesc: truncateWord(bestShort, 165),
      fullDesc: cleanedFull.length > 20 ? cleanedFull : bestShort,
      image: p.localImage || fallbackImage,
      fallbackImage,
      youtubeId: p.youtubeId ?? null,
      sourceUrl: p.url,
      tiers: makeTiers(priceTTC),
    };
  })
  // Put promos & priced flagship animations first by default for a great initial visual impression
  .sort((a, b) => {
    const score = (x: Product) =>
      (x.isPromo ? 40 : 0) +
      (x.isNew2026 ? 25 : 0) +
      (x.priceTTC > 0 ? 15 : 0) +
      (x.image.startsWith('media/') ? 10 : 0);
    return score(b) - score(a);
  });

export const FORMULAS: FormulaPack[] = [
  {
    id: 'formule-anniversaires',
    name: 'Formules Anniversaires (12 choix)',
    subtitle: 'Packs clés en main pour enfants & ados',
    priceTTC: 120,
    priceLabel: 'Dès 120 € TTC',
    badge: 'Best-seller Particuliers',
    target: 'Particuliers · 10 à 30 enfants',
    image: 'media/products/p-120.jpg',
    includes: [
      '1 château gonflable adapté à l’âge',
      'Option machine barbe à papa / pop-corn ou jeux en bois',
      'Retrait facile dès la veille ou livraison domicile',
      'Notice simple & soufflerie incluse',
    ],
  },
  {
    id: 'formule-mariages',
    name: 'Formules Mariages (3 choix)',
    subtitle: 'Occupez petits et grands du vin d’honneur jusqu’au bout de la nuit',
    priceTTC: 450,
    priceLabel: 'Dès 450 € TTC',
    badge: 'Coup de Cœur Mariés',
    target: 'Mariages · Vin d’honneur & Soirée',
    highlight: true,
    includes: [
      'Pack Jeux en Bois Géants intergénérationnels',
      'Espace enfants sécurisé (gonflable ou coin petite enfance)',
      'Option Borne Photo / Téléphone Livre d’Or Audio',
      'Possibilité d’animateur dédié pour libérer les parents',
    ],
  },
  {
    id: 'formule-parc-ephemere',
    name: 'Formule Parc Éphémère',
    subtitle: 'Le partenariat gagnant-gagnant pour écoles, APE & associations',
    priceTTC: null,
    priceLabel: '0 € d’avance · Partage recettes',
    badge: 'Spécial Associations & APE',
    target: 'Écoles, APE, Comités des fêtes',
    highlight: true,
    isParcEphemere: true,
    includes: [
      'Installation d’un parc indoor complet de structures & jeux',
      'L’association OSER gère les entrées (reversement % au-delà de 700 € TTC)',
      'Votre association conserve 100% des recettes buvette & restauration',
      'Zéro risque financier pour votre trésorerie',
    ],
  },
  {
    id: 'formules-774-1074',
    name: 'Formules Grand Événement (774 € / 1 074 €)',
    subtitle: 'Packs multi-animations à tarif dégressif pour collectivités & CSE',
    priceTTC: 774,
    priceLabel: '774 € ou 1 074 € TTC',
    badge: 'Spécial Mairies & CSE',
    target: 'Mairies, Entreprises, Fêtes de village',
    includes: [
      'Combinaison de 2 à 4 pôles d’animations (gonflables, sports, bois, roues)',
      'Livraison, installation et sécurisation conformes EN 14960',
      'Encadrement professionnel par nos Maîtres du Jeu',
      'Facturation administrative Chorus Pro acceptée',
    ],
  },
  {
    id: 'formule-souvenirs',
    name: 'Formule Souvenirs VIP',
    subtitle: 'Immortalisez votre événement avec photo, audio et animations',
    priceTTC: 1000,
    priceLabel: '1 000 € TTC',
    badge: 'Premium',
    target: 'Mariages, Galas, Soirées d’entreprise',
    includes: [
      'La CabinePhoto avec impressions instantanées personnalisées',
      'Téléphone Livre d’Or Audio vintage',
      'Pack Jeux en Bois ou animation interactive AéroSpeed',
      'Installation, suivi technique et galerie HD complète',
    ],
  },
  {
    id: 'formules-aines-nostalgie',
    name: 'Formules Nos Aînés & Nostalgie',
    subtitle: 'Jeux doux intergénérationnels ou packs Ados / Rétro-gaming',
    priceTTC: 120,
    priceLabel: '120 € à 150 € TTC',
    badge: 'EHPAD & Ados',
    target: 'EHPAD, Maisons de retraite, Maisons de jeunes',
    includes: [
      'Jeux d’adresse adaptés en bois ou Bornes Arcade / Baby-foot',
      'Accessible PMR et jeu assis ou debout',
      'Tarifs doux « Prix Givrés » en Janvier & Février',
      'Livraison ou retrait à Aramon',
    ],
  },
];
