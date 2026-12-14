export interface Depot {
  id: string;
  city: string;
  postalCode: string;
  department: string;
  address: string;
  specialty: string;
  hours: string;
  highlight?: string;
}

export interface CoverageZone {
  departmentCode: string;
  departmentName: string;
  region: string;
  tier: 'Zone Cœur (0–35 km)' | 'Zone Proche (35–90 km)' | 'Grand Sud & France';
  estimatedDelivery: string;
  nearestDepot: string;
  cities: string[];
}

export interface JobPosting {
  id: string;
  title: string;
  contract: string;
  period: string;
  location: string;
  summary: string;
  perks: string[];
}

export interface ArtistCategory {
  title: string;
  examples: string[];
  description: string;
}

export const COMPANY_INFO = {
  brandName: 'Aérolithe & Oser',
  tagline: "Organisateurs d'Animations Ludiques & Événementielles",
  subTagline:
    'Aux frontières du Gard, du Vaucluse et des Bouches-du-Rhône — Nîmes, Avignon, Arles et toute la France',
  experienceYears: 20,
  totalCatalogCount: 175,
  phone: '06 16 84 52 19',
  phoneHref: 'tel:0616845219',
  phoneChristmas: '04 66 22 12 37',
  email: 'contact@aerolithe.net',
  recruitmentEmail: 'oser30@live.fr',
  helloAssoUrl:
    'https://www.helloasso.com/associations/association-oser/paiements/paiement/widget-bouton',
  socials: {
    facebook: 'https://www.facebook.com/aerolithe.net/',
    youtube: 'https://www.youtube.com/channel/UCUNLioB7koyfAzFQMQIfV4Q',
    instagram: 'https://www.instagram.com/aerolithe_et_oser/',
    tiktok: 'https://www.tiktok.com/@aerolithe',
  },
  legal: {
    aerolithe: {
      name: 'Aérolithe (Fabrice Ranchon)',
      address: '29 rue des Charmettes, 30390 ARAMON, France',
      siret: '788 664 167 00020',
      ape: '9329Z',
      tva: 'FR38 788664167',
      created: '10 octobre 2012 (RCS 26 juin 2015)',
    },
    oser: {
      name: 'Association OSER',
      address: '6 Impasse du Réservoir, 30390 THÉZIERS, France',
      siret: '484 148 929 00041',
      ape: '9329Z',
      tva: 'FR33 484148929',
      rna: 'W302003524',
      created: '21 juin 2005',
    },
  },
  partners: [
    { name: 'Animations Sud', url: 'https://www.animations-sud.fr' },
    { name: 'Château Gonflable', url: 'http://www.chateaugonflable.com/' },
    { name: 'Boutique Aérolithe', url: 'http://boutique.aerolithe.net/' },
    { name: 'Ludigo Loisirs (Dordogne)', url: 'https://www.ludigoloisirs.com/' },
    { name: 'Boly Animations (Haute-Savoie)', url: 'https://boly.fr/' },
  ],
};

export const DEPOTS: Depot[] = [
  {
    id: 'boulbon',
    city: 'Boulbon',
    postalCode: '13150',
    department: 'Bouches-du-Rhône (13)',
    address: '67 chemin du Breuil, 13150 Boulbon',
    specialty: 'Dépôt principal — Majorité du matériel (structures gonflables, manèges, karts)',
    hours: 'Lun – Dim · Sur rendez-vous',
    highlight: 'Dépôt principal',
  },
  {
    id: 'aramon',
    city: 'Aramon',
    postalCode: '30390',
    department: 'Gard (30)',
    address: '29 rue des Charmettes, 30390 Aramon',
    specialty: 'Siège Aérolithe & Retrait Jeux en Bois géants / Bornes',
    hours: 'Lun – Dim · Sur rendez-vous',
    highlight: 'Siège & Jeux en bois',
  },
  {
    id: 'theziers',
    city: 'Théziers',
    postalCode: '30390',
    department: 'Gard (30)',
    address: '6 impasse du Réservoir, 30390 Théziers',
    specialty: 'Siège Association OSER — Administration & Ateliers créatifs',
    hours: 'Lun, Mar, Jeu, Ven · Sur rendez-vous (Fermé Mer/Sam/Dim)',
  },
  {
    id: 'domazan',
    city: 'Domazan',
    postalCode: '30390',
    department: 'Gard (30)',
    address: "454 Route d'Estézargues, 30390 Domazan",
    specialty: 'Dépôt secondaire logistique — Matériel événementiel & sonorisation',
    hours: 'Lun – Dim · Sur rendez-vous',
  },
];

export const COVERAGE_ZONES: CoverageZone[] = [
  {
    departmentCode: '30',
    departmentName: 'Gard',
    region: 'Occitanie',
    tier: 'Zone Cœur (0–35 km)',
    estimatedDelivery: 'Livraison express · Frais réduits ou retrait gratuit',
    nearestDepot: 'Aramon / Théziers / Domazan',
    cities: [
      'Nîmes', 'Aramon', 'Théziers', 'Domazan', 'Beaucaire', 'Villeneuve-lès-Avignon',
      'Les Angles', 'Rochefort-du-Gard', 'Uzès', 'Alès', 'Bagnols-sur-Cèze', 'Remoulins',
      'Marguerittes', 'Saint-Gilles', 'Vauvert', 'Aigues-Mortes', 'Le Grau-du-Roi', 'Sommières',
    ],
  },
  {
    departmentCode: '84',
    departmentName: 'Vaucluse',
    region: 'Provence-Alpes-Côte d’Azur',
    tier: 'Zone Cœur (0–35 km)',
    estimatedDelivery: 'Livraison express · Frais réduits ou retrait Boulbon/Aramon',
    nearestDepot: 'Aramon / Boulbon',
    cities: [
      'Avignon', 'Le Pontet', 'Sorgues', 'Vedène', 'Carpentras', 'Orange',
      "L'Isle-sur-la-Sorgue", 'Cavaillon', 'Apt', 'Pertuis', 'Monteux', 'Bollène', 'Vaison-la-Romaine',
    ],
  },
  {
    departmentCode: '13',
    departmentName: 'Bouches-du-Rhône',
    region: 'Provence-Alpes-Côte d’Azur',
    tier: 'Zone Cœur (0–35 km)',
    estimatedDelivery: 'Livraison directe depuis notre dépôt principal de Boulbon',
    nearestDepot: 'Boulbon (13150)',
    cities: [
      'Boulbon', 'Tarascon', 'Arles', 'Châteaurenard', 'Saint-Rémy-de-Provence', 'Barbentane',
      'Salon-de-Provence', 'Aix-en-Provence', 'Marseille', 'Istres', 'Martigues', 'Aubagne', 'Miramas',
    ],
  },
  {
    departmentCode: '34',
    departmentName: 'Hérault',
    region: 'Occitanie',
    tier: 'Zone Proche (35–90 km)',
    estimatedDelivery: 'Livraison & installation sur devis kilométrique',
    nearestDepot: 'Aramon (30390)',
    cities: [
      'Montpellier', 'Lunel', 'Mauguio', 'Castelnau-le-Lez', 'Lattes', 'Pérols',
      'La Grande-Motte', 'Sète', 'Béziers', 'Agde', 'Frontignan', 'Clermont-l’Hérault',
    ],
  },
  {
    departmentCode: '26',
    departmentName: 'Drôme',
    region: 'Auvergne-Rhône-Alpes',
    tier: 'Zone Proche (35–90 km)',
    estimatedDelivery: 'Livraison & prestation sur devis',
    nearestDepot: 'Aramon / Domazan',
    cities: ['Montélimar', 'Pierrelatte', 'Nyons', 'Valence', 'Romans-sur-Isère', 'Die'],
  },
  {
    departmentCode: '07',
    departmentName: 'Ardèche',
    region: 'Auvergne-Rhône-Alpes',
    tier: 'Zone Proche (35–90 km)',
    estimatedDelivery: 'Livraison & prestation sur devis',
    nearestDepot: 'Aramon / Domazan',
    cities: ['Aubenas', 'Privas', 'Vallon-Pont-d’Arc', 'Bourg-Saint-Andéol', 'Annonay', 'Tournon-sur-Rhône'],
  },
  {
    departmentCode: '83',
    departmentName: 'Var',
    region: 'Provence-Alpes-Côte d’Azur',
    tier: 'Grand Sud & France',
    estimatedDelivery: 'Prestation complète & grands événements',
    nearestDepot: 'Boulbon (13150)',
    cities: ['Toulon', 'Fréjus', 'Saint-Raphaël', 'Draguignan', 'Hyères', 'Brignoles', 'Saint-Tropez'],
  },
  {
    departmentCode: '69',
    departmentName: 'Rhône & Isère (38)',
    region: 'Auvergne-Rhône-Alpes',
    tier: 'Grand Sud & France',
    estimatedDelivery: 'Prestations entreprises, collectivités & grands formats',
    nearestDepot: 'Aramon / Partenaires régionaux',
    cities: ['Lyon', 'Villeurbanne', 'Vienne', 'Grenoble', 'Bourgoin-Jallieu', 'Voiron'],
  },
  {
    departmentCode: '48',
    departmentName: 'Lozère & Aveyron (12)',
    region: 'Occitanie',
    tier: 'Grand Sud & France',
    estimatedDelivery: 'Prestations collectivités, foires & fêtes votives',
    nearestDepot: 'Aramon (30390)',
    cities: ['Mende', 'Florac', 'Millau', 'Rodez', 'Villefranche-de-Rouergue'],
  },
];

export const ARTISTS_ROSTER: ArtistCategory[] = [
  {
    title: 'Arts du Cirque & Déambulation',
    examples: ['Jongleurs lumineux', 'Échassiers costumés', 'Marionnettistes', 'Sculpteurs de ballons'],
    description: 'Des performances visuelles spectaculaires pour marchés, parades de Noël, inaugurations et festivals.',
  },
  {
    title: 'Scène, Humour & Magie',
    examples: ['Ventriloques', 'Humoristes & Comédiens', 'Transformistes', 'Charmeurs de serpents'],
    description: 'Des artistes professionnels sélectionnés pour captiver tous les publics lors de galas et soirées.',
  },
  {
    title: 'Musique, Danse & Soirées',
    examples: ['Chanteurs live', 'Danseurs & Troupes', 'DJs généralistes & thématiques', 'Animateurs micro'],
    description: 'Rythmez vos mariages, séminaires, arbres de Noël et fêtes de village avec une ambiance sur-mesure.',
  },
  {
    title: 'Animations Originales & Cocktails',
    examples: ['Caricaturistes', 'Barmans jongleurs (Flair)', 'Maquilleuses artistiques', 'Performances sur-mesure'],
    description: 'Des touches inoubliables pour surprendre vos invités durant un vin d’honneur ou un cocktail corporate.',
  },
];

export const JOB_POSTINGS: JobPosting[] = [
  {
    id: 'maitre-du-jeu-extra',
    title: 'Animateur / Maître du Jeu Événementiel',
    contract: "CDD d'Usage (Extra) · Week-ends & événements",
    period: 'Toute l’année',
    location: 'Gard / Vaucluse / Bouches-du-Rhône',
    summary:
      'Encadrez nos structures gonflables, jeux en bois, escape games, bornes photos et animations sportives auprès des familles et entreprises.',
    perks: ['Formation terrain incluse', 'Planning flexible', 'Ambiance conviviale & dynamique'],
  },
  {
    id: 'cdd-long',
    title: 'Animateur Polyvalent & Logistique',
    contract: 'CDD 6 à 12 mois',
    period: 'Démarrage rapide',
    location: 'Départ Boulbon (13) / Aramon (30)',
    summary:
      'Préparation du matériel au dépôt, livraison, installation sur site et animation d’événements pour mairies, CSE et particuliers.',
    perks: ['Permis B apprécié', 'Évolution possible', 'Équipe soudée >20 ans d’expérience'],
  },
  {
    id: 'saisonnier-noel',
    title: 'Animateur Saisonnier — Spécial Noël 2026',
    contract: 'CDD Saisonnier',
    period: 'Décembre 2026',
    location: 'Occitanie & PACA',
    summary:
      'Participez à la magie des Arbres de Noël : ateliers créatifs, boule à neige géante, parade du Père Noël, manège et spectacles.',
    perks: ['Missions variées et festives', 'Costumes & matériel fournis', 'Rémunération attractive'],
  },
  {
    id: 'auto-entrepreneur',
    title: 'Partenaires Auto-Entrepreneurs Événementiels',
    contract: 'Prestation indépendante',
    period: 'Saison haute & week-ends',
    location: 'Sud-Est & France',
    summary:
      'Vous êtes animateur indépendant, DJ, technicien ou encadrant ? Rejoignez notre réseau de prestataires de confiance.',
    perks: ['Missions régulières', 'Briefing clair', 'Facturation rapide'],
  },
  {
    id: 'stages',
    title: 'Stagiaires Communication Digitale & Commerce',
    contract: 'Stage conventionné (2 à 6 mois)',
    period: '2026 / 2027',
    location: 'Aramon / Théziers (30)',
    summary:
      'Développez la visibilité d’Aérolithe & Oser (réseaux sociaux, vidéo, catalogue) ou accompagnez le développement commercial B2B/Collectivités.',
    perks: ['Projets concrets sur le terrain', 'Autonomie & mentorat', 'Immersion événementielle'],
  },
];
