import type {
  AnimationSpeed,
  CardEnhancement,
  ScholarRarity,
  Suit,
} from '@/types/game';

export const COLORS = {
  midnightPurple: '#171326',
  deepNavy: '#101521',
  darkPlum: '#292039',
  vintageIvory: '#F2E8D5',
  electricViolet: '#9B6DFF',
  neonCyan: '#55DDE0',
  goldenYellow: '#F5C451',
  coralRed: '#EF6461',
  emeraldGreen: '#65D6A6',
} as const;

export const ANIMATION_SPEED_MS: Record<AnimationSpeed, number> = {
  normal: 280,
  fast: 150,
  turbo: 75,
  instant: 0,
};

export const SUIT_THEMES: Record<
  Suit,
  {
    label: string;
    motif: string;
    onLightClass: string;
    onDarkClass: string;
    hexOnLight: string;
    hexOnDark: string;
  }
> = {
  hearts: {
    label: 'Hearts',
    motif: 'Ornamental Pulse',
    onLightClass: 'text-[#D64240]',
    onDarkClass: 'text-[#EF6461]',
    hexOnLight: '#D64240',
    hexOnDark: '#EF6461',
  },
  diamonds: {
    label: 'Diamonds',
    motif: 'Geometric Facet',
    onLightClass: 'text-[#B87B0E]',
    onDarkClass: 'text-[#F5C451]',
    hexOnLight: '#B87B0E',
    hexOnDark: '#F5C451',
  },
  clubs: {
    label: 'Clubs',
    motif: 'Botanical Flourish',
    onLightClass: 'text-[#1E825E]',
    onDarkClass: 'text-[#65D6A6]',
    hexOnLight: '#1E825E',
    hexOnDark: '#65D6A6',
  },
  spades: {
    label: 'Spades',
    motif: 'Celestial Arcane',
    onLightClass: 'text-[#6236C9]',
    onDarkClass: 'text-[#9B6DFF]',
    hexOnLight: '#6236C9',
    hexOnDark: '#9B6DFF',
  },
};

export const RARITY_THEMES: Record<
  ScholarRarity,
  {
    label: string;
    badgeClass: string;
    frameClass: string;
    accentHex: string;
  }
> = {
  common: {
    label: 'Common',
    badgeClass: 'border-[#7c7299] bg-[#292039] text-[#F2E8D5]',
    frameClass: 'scholar-frame-common',
    accentHex: '#B8B0CE',
  },
  uncommon: {
    label: 'Uncommon',
    badgeClass: 'border-[#55DDE0]/70 bg-[#55DDE0]/15 text-[#55DDE0]',
    frameClass: 'scholar-frame-uncommon',
    accentHex: '#55DDE0',
  },
  rare: {
    label: 'Rare',
    badgeClass: 'border-[#9B6DFF]/80 bg-[#9B6DFF]/20 text-[#C8AEFF]',
    frameClass: 'scholar-frame-rare',
    accentHex: '#9B6DFF',
  },
  legendary: {
    label: 'Legendary',
    badgeClass: 'border-[#F5C451] bg-[#F5C451]/20 text-[#F5C451]',
    frameClass: 'scholar-frame-legendary',
    accentHex: '#F5C451',
  },
};

export const ENHANCEMENT_META: Record<
  CardEnhancement,
  {
    label: string;
    shortTag: string;
    summary: string;
    cssClass: string;
    badgeClass: string;
  }
> = {
  none: {
    label: 'Standard',
    shortTag: '',
    summary: 'Unmodified vintage flashcard stock.',
    cssClass: '',
    badgeClass: '',
  },
  foil: {
    label: 'Foil',
    shortTag: 'FOIL',
    summary: 'Metallic reflective surface (+30 Knowledge Pts).',
    cssClass: 'enh-foil',
    badgeClass: 'border border-[#7DD3FC] bg-[#0C2D48]/95 text-[#BAE6FD]',
  },
  holographic: {
    label: 'Holographic',
    shortTag: 'HOLO',
    summary: 'Animated prism reflection (+4 Mult).',
    cssClass: 'enh-holographic',
    badgeClass: 'border border-[#D8B4FE] bg-[#2E1065]/95 text-[#F5D0FE]',
  },
  golden: {
    label: 'Golden',
    shortTag: 'GOLD',
    summary: 'Gilded stock that mints +$3 when played.',
    cssClass: 'enh-golden',
    badgeClass: 'border border-[#FDE047] bg-[#451A03]/95 text-[#FEF08A]',
  },
  glass: {
    label: 'Glass',
    shortTag: 'GLASS',
    summary: 'Translucent x2 Mult lens with break risk.',
    cssClass: 'enh-glass',
    badgeClass: 'border border-[#67E8F9] bg-[#083344]/90 text-[#CFFAFE]',
  },
  lucky: {
    label: 'Lucky',
    shortTag: 'LUCKY',
    summary: 'Star-flecked stock with bonus Knowledge/Cash odds.',
    cssClass: 'enh-lucky',
    badgeClass: 'border border-[#6EE7B7] bg-[#064E3B]/95 text-[#A7F3D0]',
  },
  reinforced: {
    label: 'Reinforced',
    shortTag: 'STEEL',
    summary: 'Thick riveted metallic frame; immune to destruction.',
    cssClass: 'enh-reinforced',
    badgeClass: 'border border-[#CBD5E1] bg-[#1E293B]/95 text-[#E2E8F0]',
  },
  echo: {
    label: 'Echo',
    shortTag: 'ECHO',
    summary: 'Ghost duplicate silhouette; retriggers card once.',
    cssClass: 'enh-echo',
    badgeClass: 'border border-[#A78BFA] bg-[#1E1B4B]/95 text-[#DDD6FE]',
  },
  blank: {
    label: 'Blank',
    shortTag: 'BLANK',
    summary: 'Minimalist veil with shifting arcane symbols.',
    cssClass: 'enh-blank',
    badgeClass: 'border border-[#C4B5FD] bg-[#1F1638]/95 text-[#EDE9FE]',
  },
};
