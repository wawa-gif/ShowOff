import type { CardSetId, PlaymatId, RunStatistics, Suit } from '@/types/game';

export type CosmeticCategory = 'classic' | 'seasonal' | 'effects' | 'novelty';

export interface CosmeticBase {
  name: string;
  tagline: string;
  description: string;
  category: CosmeticCategory;
  challengeLabel: string;
  requirementTarget: number;
  evaluateProgress: (stats: RunStatistics) => number;
}

export interface PlaymatDefinition extends CosmeticBase {
  id: PlaymatId;
  railClass: string;
  feltClass: string;
  accentHex: string;
  previewBg: string;
  previewRail: string;
}

export interface CardSetDefinition extends CosmeticBase {
  id: CardSetId;
  cardClass: string;
  selectedClass: string;
  isDarkSurface: boolean;
  inkClass: string;
  subInkClass: string;
  ruleClass: string;
  fontClass: string;
  pointsBadgeClass: string;
  previewBg: string;
  previewBorder: string;
  suitSurfaceClasses?: Partial<Record<Suit, string>>;
  suitInkClasses?: Partial<Record<Suit, string>>;
  suitSubInkClasses?: Partial<Record<Suit, string>>;
  suitDarkMap?: Partial<Record<Suit, boolean>>;
  hideDefaultRules?: boolean;
}

function countCategoriesCleared(stats: RunStatistics): number {
  return Object.values(stats.categoryCorrect ?? {}).filter(
    (count) => (count ?? 0) > 0
  ).length;
}

export const PLAYMAT_DEFINITIONS: PlaymatDefinition[] = [
  {
    id: 'emerald_baize',
    name: 'Classic Casino Baize',
    tagline: 'Monte Carlo house felt',
    description:
      'Woven emerald baize bordered by stitched mahogany leather and brass corner rivets.',
    category: 'classic',
    challengeLabel: 'Unlocked by default',
    requirementTarget: 0,
    evaluateProgress: () => 0,
    railClass: 'playmat-rail-mahogany',
    feltClass: 'playmat-emerald',
    accentHex: '#F5C451',
    previewBg: '#0A442F',
    previewRail: '#381F15',
  },
  {
    id: 'velvet_ribbon',
    name: 'Rose Satin Parlor',
    tagline: 'Quilted pink & satin bows',
    description:
      'Flush-pink tufted satin table framed by cream lace trim and warm rosewood brass.',
    category: 'novelty',
    challengeLabel: 'Unlocked by default',
    requirementTarget: 0,
    evaluateProgress: () => 0,
    railClass: 'playmat-rail-rosewood',
    feltClass: 'playmat-ribbon',
    accentHex: '#FBCFE8',
    previewBg: '#6B2145',
    previewRail: '#4A1830',
  },
  {
    id: 'velvet_crimson',
    name: 'High-Roller Velvet',
    tagline: 'VIP salon felt',
    description:
      'Rich burgundy casino velvet trimmed with polished brass for high-stakes rounds.',
    category: 'classic',
    challengeLabel: 'Answer 3 questions correctly',
    requirementTarget: 3,
    evaluateProgress: (stats) => stats.totalCorrect,
    railClass: 'playmat-rail-ebony',
    feltClass: 'playmat-crimson',
    accentHex: '#F5C451',
    previewBg: '#581224',
    previewRail: '#1E1518',
  },
  {
    id: 'royal_sapphire',
    name: 'Midnight Sapphire',
    tagline: 'Late-night baccarat table',
    description:
      'Deep cobalt baize lit by cool studio spotlights and silvered filigree lines.',
    category: 'classic',
    challengeLabel: 'Reach a 3-answer streak',
    requirementTarget: 3,
    evaluateProgress: (stats) => stats.longestStreak,
    railClass: 'playmat-rail-steel',
    feltClass: 'playmat-sapphire',
    accentHex: '#55DDE0',
    previewBg: '#0F2E59',
    previewRail: '#1B2538',
  },
  {
    id: 'cyber_obsidian',
    name: 'Neon Underground',
    tagline: 'Channel 88 backroom mat',
    description:
      'Matte obsidian weave etched with glowing cyan-violet table telemetry lines.',
    category: 'effects',
    challengeLabel: 'Score 500+ in a single answer',
    requirementTarget: 500,
    evaluateProgress: (stats) => stats.highestSingleAnswer,
    railClass: 'playmat-rail-neon',
    feltClass: 'playmat-obsidian',
    accentHex: '#55DDE0',
    previewBg: '#101626',
    previewRail: '#231942',
  },
  {
    id: 'gilded_artdeco',
    name: 'Art Deco Grand',
    tagline: '1920s parlor prestige',
    description:
      'Charcoal-bronze felt with shimmering sunburst gold inlays for veteran contestants.',
    category: 'classic',
    challengeLabel: 'Reach Ante 2',
    requirementTarget: 2,
    evaluateProgress: (stats) => stats.highestAnte,
    railClass: 'playmat-rail-brass',
    feltClass: 'playmat-artdeco',
    accentHex: '#F5C451',
    previewBg: '#272116',
    previewRail: '#4A3815',
  },
  {
    id: 'astral_plum',
    name: 'Dimension 88 Astral',
    tagline: 'Otherworldly broadcast felt',
    description:
      'Deep plum starfield baize pulsing softly with violet dimensional energy.',
    category: 'effects',
    challengeLabel: 'Reach 1,500+ High Score',
    requirementTarget: 1500,
    evaluateProgress: (stats) => stats.highestScore,
    railClass: 'playmat-rail-astral',
    feltClass: 'playmat-astral',
    accentHex: '#9B6DFF',
    previewBg: '#26143D',
    previewRail: '#181029',
  },
  {
    id: 'meadow_spring',
    name: 'Blossom Garden Mat',
    tagline: 'Spring petal tapestry',
    description:
      'Soft mossy sage and petal-pink botanical felt woven for sunny trivia afternoons.',
    category: 'seasonal',
    challengeLabel: 'Answer 2 questions correctly',
    requirementTarget: 2,
    evaluateProgress: (stats) => stats.totalCorrect,
    railClass: 'playmat-rail-bamboo',
    feltClass: 'playmat-spring',
    accentHex: '#F9A8D4',
    previewBg: '#1D473C',
    previewRail: '#3A5A3F',
  },
  {
    id: 'solstice_summer',
    name: 'Sunset Boardwalk Mat',
    tagline: 'Tropical arcade dusk',
    description:
      'Warm coral-to-teal twilight gradient felt with crisp golden sun-horizon lines.',
    category: 'seasonal',
    challengeLabel: 'Score 350+ in a single answer',
    requirementTarget: 350,
    evaluateProgress: (stats) => stats.highestSingleAnswer,
    railClass: 'playmat-rail-teak',
    feltClass: 'playmat-summer',
    accentHex: '#F5C451',
    previewBg: '#155063',
    previewRail: '#6B3419',
  },
  {
    id: 'cassette_booth',
    name: 'Late-Night Soundboard',
    tagline: 'Studio mixing desk',
    description:
      'Brushed gunmetal console surface etched with retro equalizer tracks and chrome switches.',
    category: 'novelty',
    challengeLabel: 'Answer correctly in 2 categories',
    requirementTarget: 2,
    evaluateProgress: countCategoriesCleared,
    railClass: 'playmat-rail-chrome',
    feltClass: 'playmat-cassette',
    accentHex: '#55DDE0',
    previewBg: '#1A202C',
    previewRail: '#4A5568',
  },
  {
    id: 'harvest_autumn',
    name: 'Amber Orchard Mat',
    tagline: 'Crushed spice & maple felt',
    description:
      'Rich burnt-sienna plaid weave accented by burnished copper leaf highlights.',
    category: 'seasonal',
    challengeLabel: 'Answer 6 questions correctly',
    requirementTarget: 6,
    evaluateProgress: (stats) => stats.totalCorrect,
    railClass: 'playmat-rail-chestnut',
    feltClass: 'playmat-autumn',
    accentHex: '#F59E0B',
    previewBg: '#5C2612',
    previewRail: '#3B1A0D',
  },
  {
    id: 'aurora_prism',
    name: 'Northern Aurora Felt',
    tagline: 'Shifting celestial curtain',
    description:
      'Live shimmering aurora ribbons drifting across midnight permafrost weave.',
    category: 'effects',
    challengeLabel: 'Reach a 4-answer streak',
    requirementTarget: 4,
    evaluateProgress: (stats) => stats.longestStreak,
    railClass: 'playmat-rail-prism',
    feltClass: 'playmat-aurora',
    accentHex: '#65D6A6',
    previewBg: '#0E2E3B',
    previewRail: '#1E1B4B',
  },
  {
    id: 'frost_winter',
    name: 'Glacial Crystal Mat',
    tagline: 'Crystalline frost tabletop',
    description:
      'Frosted glacier-blue felt traced with crisp geometric ice lattices and silver trim.',
    category: 'seasonal',
    challengeLabel: 'Reach 1,000+ High Score',
    requirementTarget: 1000,
    evaluateProgress: (stats) => stats.highestScore,
    railClass: 'playmat-rail-frost',
    feltClass: 'playmat-winter',
    accentHex: '#BAE6FD',
    previewBg: '#123456',
    previewRail: '#1E3A5F',
  },
  {
    id: 'tarot_altar',
    name: 'Celestial Tarot Cloth',
    tagline: 'Velvet arcane table',
    description:
      'Midnight-indigo ritual cloth stamped with golden lunar phases and compass arcs.',
    category: 'novelty',
    challengeLabel: 'Reach Ante 3 (or win a run)',
    requirementTarget: 3,
    evaluateProgress: (stats) => (stats.victories > 0 ? 3 : stats.highestAnte),
    railClass: 'playmat-rail-arcane',
    feltClass: 'playmat-tarot',
    accentHex: '#F5C451',
    previewBg: '#1B1136',
    previewRail: '#2D1D4E',
  },
];

export const CARD_SET_DEFINITIONS: CardSetDefinition[] = [
  {
    id: 'vintage_ivory',
    name: 'Vintage Flashcard',
    tagline: 'Studio archive stock',
    description:
      'Warm ivory paper cards with bold printed serif glyphs and worn double-rule ink borders.',
    category: 'classic',
    challengeLabel: 'Unlocked by default',
    requirementTarget: 0,
    evaluateProgress: () => 0,
    cardClass: 'cardset-vintage',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: false,
    inkClass: 'text-[#1E1611]',
    subInkClass: 'text-[#7A6B57]',
    ruleClass: 'border-[#B9A788]/70',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#171326] text-[#55DDE0]',
    previewBg: '#F4EBD7',
    previewBorder: '#35291E',
  },
  {
    id: 'ribbon_blush',
    name: 'Coquette Ribbon',
    tagline: 'Pink silk & tied bows',
    description:
      'Delicate strawberry-milk, sakura-pink, and peach silk cards tied with glossy satin ribbons.',
    category: 'novelty',
    challengeLabel: 'Unlocked by default',
    requirementTarget: 0,
    evaluateProgress: () => 0,
    cardClass: 'cardset-ribbon-hearts',
    selectedClass: 'cardset-selected-pink',
    isDarkSurface: false,
    inkClass: 'text-[#6B1237]',
    subInkClass: 'text-[#9D174D]',
    ruleClass: 'border-[#F472B6]/60',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#831843] text-[#FCE7F3]',
    previewBg: '#FCE7F3',
    previewBorder: '#EC4899',
    suitSurfaceClasses: {
      hearts: 'cardset-ribbon-hearts',
      diamonds: 'cardset-ribbon-diamonds',
      clubs: 'cardset-ribbon-clubs',
      spades: 'cardset-ribbon-spades',
    },
  },
  {
    id: 'season_spring',
    name: 'Spring Meadow',
    tagline: 'Multi-color blooms per suit',
    description:
      'Four pastel meadow hues blooming with sakura blossoms, daffodils, emerald tulips, and lilac petals.',
    category: 'seasonal',
    challengeLabel: 'Unlocked by default',
    requirementTarget: 0,
    evaluateProgress: () => 0,
    cardClass: 'cardset-spring-hearts',
    selectedClass: 'cardset-selected-pink',
    isDarkSurface: false,
    inkClass: 'text-[#1E2923]',
    subInkClass: 'text-[#3F594A]',
    ruleClass: 'border-white/55',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#1D4033] text-[#FBCFE8]',
    previewBg: '#FDE2E9',
    previewBorder: '#65D6A6',
    suitSurfaceClasses: {
      hearts: 'cardset-spring-hearts',
      diamonds: 'cardset-spring-diamonds',
      clubs: 'cardset-spring-clubs',
      spades: 'cardset-spring-spades',
    },
    suitInkClasses: {
      hearts: 'text-[#701A3C]',
      diamonds: 'text-[#713F12]',
      clubs: 'text-[#064E3B]',
      spades: 'text-[#4C1D95]',
    },
    suitSubInkClasses: {
      hearts: 'text-[#9D174D]',
      diamonds: 'text-[#A16207]',
      clubs: 'text-[#047857]',
      spades: 'text-[#6D28D9]',
    },
  },
  {
    id: 'vegas_noir',
    name: 'Vegas Noir',
    tagline: 'Obsidian & gold foil',
    description:
      'Sleek matte-black casino cards stamped with warm champagne-gold serif typography.',
    category: 'classic',
    challengeLabel: 'Answer 2 questions correctly',
    requirementTarget: 2,
    evaluateProgress: (stats) => stats.totalCorrect,
    cardClass: 'cardset-noir',
    selectedClass: 'cardset-selected-cyan',
    isDarkSurface: true,
    inkClass: 'text-[#F5C451]',
    subInkClass: 'text-[#B8AED1]',
    ruleClass: 'border-[#C89B3C]/45',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#F5C451] text-[#171326]',
    previewBg: '#161621',
    previewBorder: '#C89B3C',
  },
  {
    id: 'royal_gilded',
    name: 'Royal Gilded',
    tagline: 'Sovereign bullion deck',
    description:
      'Sunlit golden-parchment cards framed by deep bronze edges for high-scoring hands.',
    category: 'classic',
    challengeLabel: 'Score 400+ in a single answer',
    requirementTarget: 400,
    evaluateProgress: (stats) => stats.highestSingleAnswer,
    cardClass: 'cardset-gilded',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: false,
    inkClass: 'text-[#2D1A06]',
    subInkClass: 'text-[#6E4911]',
    ruleClass: 'border-[#8C5B0B]/55',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#2D1A06] text-[#F5C451]',
    previewBg: '#F7D87C',
    previewBorder: '#7D5406',
  },
  {
    id: 'polaroid_film',
    name: 'Instant Polaroid',
    tagline: 'Analog photo snapshot',
    description:
      'Wide cream photo frames holding dark developing film tiles—not a playing card in sight.',
    category: 'novelty',
    challengeLabel: 'Answer 4 questions correctly',
    requirementTarget: 4,
    evaluateProgress: (stats) => stats.totalCorrect,
    cardClass: 'cardset-polaroid',
    selectedClass: 'cardset-selected-cyan',
    isDarkSurface: true,
    inkClass: 'text-[#F2E8D5]',
    subInkClass: 'text-[#94A3B8]',
    ruleClass: 'border-transparent',
    fontClass: 'font-mono-num',
    pointsBadgeClass: 'bg-[#F5C451] text-[#171326]',
    previewBg: '#FAF6EE',
    previewBorder: '#1E293B',
    hideDefaultRules: true,
  },
  {
    id: 'arcade_crt',
    name: 'Phosphor Terminal',
    tagline: 'Monochrome CRT phosphor',
    description:
      'Dark glass terminal cards glowing with crisp cyan-emerald monospace characters.',
    category: 'effects',
    challengeLabel: 'Answer 5 questions correctly',
    requirementTarget: 5,
    evaluateProgress: (stats) => stats.totalCorrect,
    cardClass: 'cardset-crt',
    selectedClass: 'cardset-selected-cyan',
    isDarkSurface: true,
    inkClass: 'text-[#55DDE0]',
    subInkClass: 'text-[#65D6A6]',
    ruleClass: 'border-[#55DDE0]/45',
    fontClass: 'font-mono-num',
    pointsBadgeClass: 'bg-[#55DDE0] text-[#081C21]',
    previewBg: '#091A22',
    previewBorder: '#55DDE0',
  },
  {
    id: 'blueprint_study',
    name: "Scholar's Blueprint",
    tagline: 'Technical drafting card',
    description:
      'Prussian-blue drafting grid cards inked in crisp chalk white for polymaths.',
    category: 'classic',
    challengeLabel: 'Answer correctly in 3 categories',
    requirementTarget: 3,
    evaluateProgress: countCategoriesCleared,
    cardClass: 'cardset-blueprint',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: true,
    inkClass: 'text-[#F2E8D5]',
    subInkClass: 'text-[#93C5FD]',
    ruleClass: 'border-[#93C5FD]/45',
    fontClass: 'font-mono-num',
    pointsBadgeClass: 'bg-[#F2E8D5] text-[#0F2A4D]',
    previewBg: '#0E294D',
    previewBorder: '#93C5FD',
  },
  {
    id: 'imperial_crimson',
    name: 'Imperial Lacquer',
    tagline: 'Grandmaster crimson seal',
    description:
      'Deep lacquered ruby cards trimmed in ceremonial gold for streak legends.',
    category: 'classic',
    challengeLabel: 'Reach a 5-answer streak (or win a run)',
    requirementTarget: 5,
    evaluateProgress: (stats) =>
      stats.victories > 0 ? 5 : stats.longestStreak,
    cardClass: 'cardset-imperial',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: true,
    inkClass: 'text-[#FFF1D6]',
    subInkClass: 'text-[#F5C451]',
    ruleClass: 'border-[#F5C451]/45',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#F5C451] text-[#3B0B14]',
    previewBg: '#4A0E1B',
    previewBorder: '#F5C451',
  },
  {
    id: 'cassette_tape',
    name: 'Mixtape Cassette',
    tagline: '90s magnetic cassette shell',
    description:
      'Retro studio audiocassettes with corner screws, stripe labels, and twin tape reels.',
    category: 'novelty',
    challengeLabel: 'Answer correctly in 4 categories',
    requirementTarget: 4,
    evaluateProgress: countCategoriesCleared,
    cardClass: 'cardset-cassette',
    selectedClass: 'cardset-selected-cyan',
    isDarkSurface: true,
    inkClass: 'text-[#FFF7E6]',
    subInkClass: 'text-[#55DDE0]',
    ruleClass: 'border-transparent',
    fontClass: 'font-pixel',
    pointsBadgeClass: 'bg-[#EF6461] text-[#FFF7E6]',
    previewBg: '#1F2433',
    previewBorder: '#55DDE0',
    hideDefaultRules: true,
  },
  {
    id: 'season_summer',
    name: 'Summer Solstice',
    tagline: 'Vibrant tropical hues per suit',
    description:
      'Sun-drenched coral hibiscus, mango suns, lagoon surf, and twilight bursts across every suit.',
    category: 'seasonal',
    challengeLabel: 'Reach 600+ High Score',
    requirementTarget: 600,
    evaluateProgress: (stats) => stats.highestScore,
    cardClass: 'cardset-summer-hearts',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: false,
    inkClass: 'text-[#431407]',
    subInkClass: 'text-[#9A3412]',
    ruleClass: 'border-[#F5C451]/65',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#164E63] text-[#FDE047]',
    previewBg: '#FED7AA',
    previewBorder: '#FB923C',
    suitSurfaceClasses: {
      hearts: 'cardset-summer-hearts',
      diamonds: 'cardset-summer-diamonds',
      clubs: 'cardset-summer-clubs',
      spades: 'cardset-summer-spades',
    },
    suitDarkMap: {
      hearts: false,
      diamonds: false,
      clubs: false,
      spades: true,
    },
    suitInkClasses: {
      hearts: 'text-[#7C2D12]',
      diamonds: 'text-[#713F12]',
      clubs: 'text-[#083344]',
      spades: 'text-[#FEF08A]',
    },
    suitSubInkClasses: {
      hearts: 'text-[#C2410C]',
      diamonds: 'text-[#B45309]',
      clubs: 'text-[#0E7490]',
      spades: 'text-[#55DDE0]',
    },
  },
  {
    id: 'prism_aurora',
    name: 'Aurora Prism',
    tagline: 'Animated cosmic shimmer',
    description:
      'Iridescent northern lights flow continuously across crystalline glass cards with twinkling stars.',
    category: 'effects',
    challengeLabel: 'Score 650+ in a single answer',
    requirementTarget: 650,
    evaluateProgress: (stats) => stats.highestSingleAnswer,
    cardClass: 'cardset-aurora',
    selectedClass: 'cardset-selected-cyan',
    isDarkSurface: true,
    inkClass: 'text-[#F0FDFA]',
    subInkClass: 'text-[#A5F3FC]',
    ruleClass: 'border-[#55DDE0]/55',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#65D6A6] text-[#042F2E]',
    previewBg: '#164E63',
    previewBorder: '#65D6A6',
  },
  {
    id: 'season_autumn',
    name: 'Autumn Harvest',
    tagline: 'Foliage & orchard palette',
    description:
      'Rich maple crimson, golden ginkgo ochre, sage oak, and spiced plum tiles speckled with leaves.',
    category: 'seasonal',
    challengeLabel: 'Answer 8 questions correctly',
    requirementTarget: 8,
    evaluateProgress: (stats) => stats.totalCorrect,
    cardClass: 'cardset-autumn-hearts',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: true,
    inkClass: 'text-[#FEF3C7]',
    subInkClass: 'text-[#FCD34D]',
    ruleClass: 'border-[#F59E0B]/55',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#F59E0B] text-[#291206]',
    previewBg: '#7C2D12',
    previewBorder: '#F59E0B',
    suitSurfaceClasses: {
      hearts: 'cardset-autumn-hearts',
      diamonds: 'cardset-autumn-diamonds',
      clubs: 'cardset-autumn-clubs',
      spades: 'cardset-autumn-spades',
    },
    suitDarkMap: {
      hearts: true,
      diamonds: false,
      clubs: true,
      spades: true,
    },
    suitInkClasses: {
      hearts: 'text-[#FFE4D6]',
      diamonds: 'text-[#451A03]',
      clubs: 'text-[#ECFDF5]',
      spades: 'text-[#FDE68A]',
    },
    suitSubInkClasses: {
      hearts: 'text-[#FDBA74]',
      diamonds: 'text-[#92400E]',
      clubs: 'text-[#A7F3D0]',
      spades: 'text-[#F59E0B]',
    },
  },
  {
    id: 'season_winter',
    name: 'Winter Frost',
    tagline: 'Holly, snow & polar ice',
    description:
      'Crisp frosted cards shifting across berry crimson, glacier white, pine evergreen, and polar indigo.',
    category: 'seasonal',
    challengeLabel: 'Reach a 4-answer streak',
    requirementTarget: 4,
    evaluateProgress: (stats) => stats.longestStreak,
    cardClass: 'cardset-winter-hearts',
    selectedClass: 'cardset-selected-cyan',
    isDarkSurface: true,
    inkClass: 'text-[#E0F2FE]',
    subInkClass: 'text-[#BAE6FD]',
    ruleClass: 'border-[#BAE6FD]/55',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#BAE6FD] text-[#082F49]',
    previewBg: '#0C4A6E',
    previewBorder: '#BAE6FD',
    suitSurfaceClasses: {
      hearts: 'cardset-winter-hearts',
      diamonds: 'cardset-winter-diamonds',
      clubs: 'cardset-winter-clubs',
      spades: 'cardset-winter-spades',
    },
    suitDarkMap: {
      hearts: true,
      diamonds: false,
      clubs: true,
      spades: true,
    },
    suitInkClasses: {
      hearts: 'text-[#FFF1F2]',
      diamonds: 'text-[#0C4A6E]',
      clubs: 'text-[#ECFDF5]',
      spades: 'text-[#E0F2FE]',
    },
    suitSubInkClasses: {
      hearts: 'text-[#FECDD3]',
      diamonds: 'text-[#0284C7]',
      clubs: 'text-[#A7F3D0]',
      spades: 'text-[#55DDE0]',
    },
  },
  {
    id: 'tarot_relic',
    name: 'Arcane Tarot Slab',
    tagline: 'Carved celestial relic',
    description:
      'Stone-and-gold Major Arcana tablets etched with cathedral arches and crescent moons.',
    category: 'novelty',
    challengeLabel: 'Reach Ante 2',
    requirementTarget: 2,
    evaluateProgress: (stats) => stats.highestAnte,
    cardClass: 'cardset-tarot',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: true,
    inkClass: 'text-[#F5C451]',
    subInkClass: 'text-[#DDD6FE]',
    ruleClass: 'border-transparent',
    fontClass: 'font-card-serif',
    pointsBadgeClass: 'bg-[#F5C451] text-[#1E1035]',
    previewBg: '#1F133A',
    previewBorder: '#F5C451',
    hideDefaultRules: true,
  },
  {
    id: 'ember_forge',
    name: 'Ember Forge',
    tagline: 'Animated volcanic magma',
    description:
      'Cracked volcanic basalt glowing with pulsing molten fissures and fiery sparks.',
    category: 'effects',
    challengeLabel: 'Reach 2,000+ High Score',
    requirementTarget: 2000,
    evaluateProgress: (stats) => stats.highestScore,
    cardClass: 'cardset-ember',
    selectedClass: 'cardset-selected-gold',
    isDarkSurface: true,
    inkClass: 'text-[#FED7AA]',
    subInkClass: 'text-[#FB923C]',
    ruleClass: 'border-[#EA580C]/60',
    fontClass: 'font-pixel',
    pointsBadgeClass: 'bg-[#F97316] text-[#1C0802]',
    previewBg: '#2B0D06',
    previewBorder: '#F97316',
  },
];

export function getPlaymat(id: PlaymatId): PlaymatDefinition {
  return (
    PLAYMAT_DEFINITIONS.find((p) => p.id === id) ?? PLAYMAT_DEFINITIONS[0]
  );
}

export function getCardSet(id: CardSetId): CardSetDefinition {
  return (
    CARD_SET_DEFINITIONS.find((c) => c.id === id) ?? CARD_SET_DEFINITIONS[0]
  );
}

export function isCosmeticUnlocked(
  item: CosmeticBase,
  stats: RunStatistics
): boolean {
  if (item.requirementTarget <= 0) return true;
  return item.evaluateProgress(stats) >= item.requirementTarget;
}

export function getCosmeticProgress(
  item: CosmeticBase,
  stats: RunStatistics
): { current: number; target: number; pct: number; unlocked: boolean } {
  const target = Math.max(1, item.requirementTarget);
  const current =
    item.requirementTarget <= 0
      ? 1
      : Math.min(target, Math.max(0, item.evaluateProgress(stats)));
  const unlocked = isCosmeticUnlocked(item, stats);
  return {
    current,
    target,
    pct: unlocked ? 100 : Math.round((current / target) * 100),
    unlocked,
  };
}

export interface CosmeticUnlockNotice {
  kind: 'playmat' | 'card_set';
  id: string;
  name: string;
}

export function getNewlyUnlockedCosmetics(
  prevStats: RunStatistics,
  nextStats: RunStatistics
): CosmeticUnlockNotice[] {
  const unlocked: CosmeticUnlockNotice[] = [];

  for (const pm of PLAYMAT_DEFINITIONS) {
    if (!isCosmeticUnlocked(pm, prevStats) && isCosmeticUnlocked(pm, nextStats)) {
      unlocked.push({ kind: 'playmat', id: pm.id, name: pm.name });
    }
  }

  for (const cs of CARD_SET_DEFINITIONS) {
    if (!isCosmeticUnlocked(cs, prevStats) && isCosmeticUnlocked(cs, nextStats)) {
      unlocked.push({ kind: 'card_set', id: cs.id, name: cs.name });
    }
  }

  return unlocked;
}
