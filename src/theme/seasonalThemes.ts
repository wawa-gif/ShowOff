import type { SeasonThemeId, SeasonThemeMode } from '@/types/game';

export type SeasonalParticleType =
  | 'none'
  | 'snow'
  | 'petals'
  | 'leaves'
  | 'hearts'
  | 'embers'
  | 'sparkles';

export interface SeasonThemeConfig {
  id: SeasonThemeId;
  name: string;
  broadcastTag: string;
  badgeColor: string;
  bgBase: string;
  panelBorder: string;
  accentPrimary: string;
  accentSecondary: string;
  primaryConic: string;
  secondaryConic: string;
  orbColors: { a: string; b: string; c: string };
  allowHueCycle: boolean;
  particleType: SeasonalParticleType;
  particleColors: readonly string[];
  panelRibbonLabel: string;
  lightDots: readonly [string, string, string];
  slotEmptyGlyph: string;
}

export const SEASON_THEMES: Record<SeasonThemeId, SeasonThemeConfig> = {
  default: {
    id: 'default',
    name: 'Classic Studio',
    broadcastTag: 'Unknown Dimension Broadcast',
    badgeColor: '#9B6DFF',
    bgBase: '#101521',
    panelBorder: '#413363',
    accentPrimary: '#F5C451',
    accentSecondary: '#55DDE0',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #171326 0deg, #9B6DFF 58deg, #55DDE0 118deg, #292039 178deg, #EF6461 238deg, #F5C451 296deg, #171326 360deg)',
    secondaryConic:
      'conic-gradient(from 140deg at 48% 52%, transparent 0deg, rgba(85, 221, 224, 0.52) 70deg, transparent 145deg, rgba(155, 109, 255, 0.58) 230deg, transparent 300deg, rgba(239, 100, 97, 0.42) 335deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(155, 109, 255, 0.58)',
      b: 'rgba(85, 221, 224, 0.5)',
      c: 'rgba(239, 100, 97, 0.44)',
    },
    allowHueCycle: true,
    particleType: 'none',
    particleColors: ['#9B6DFF', '#55DDE0'],
    panelRibbonLabel: 'CHANNEL 88',
    lightDots: ['#9B6DFF', '#55DDE0', '#F5C451'],
    slotEmptyGlyph: '◇',
  },
  winter_holidays: {
    id: 'winter_holidays',
    name: 'Holiday Special',
    broadcastTag: 'Holiday Special Broadcast',
    badgeColor: '#65D6A6',
    bgBase: '#0E191A',
    panelBorder: '#3E5E59',
    accentPrimary: '#F5C451',
    accentSecondary: '#EF6461',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #0E1F1D 0deg, #2A9D74 58deg, #F5C451 118deg, #291522 178deg, #EF6461 240deg, #65D6A6 300deg, #0E1F1D 360deg)',
    secondaryConic:
      'conic-gradient(from 120deg at 48% 52%, transparent 0deg, rgba(245, 196, 81, 0.48) 70deg, transparent 150deg, rgba(101, 214, 166, 0.5) 235deg, transparent 305deg, rgba(239, 100, 97, 0.46) 340deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(101, 214, 166, 0.5)',
      b: 'rgba(239, 100, 97, 0.48)',
      c: 'rgba(245, 196, 81, 0.44)',
    },
    allowHueCycle: false,
    particleType: 'snow',
    particleColors: ['#F2E8D5', '#CFFAFE', '#F5C451'],
    panelRibbonLabel: 'HOLIDAY SPECIAL',
    lightDots: ['#EF6461', '#F5C451', '#65D6A6'],
    slotEmptyGlyph: '✦',
  },
  new_year: {
    id: 'new_year',
    name: 'New Year Eve',
    broadcastTag: 'Midnight Countdown Special',
    badgeColor: '#F5C451',
    bgBase: '#121226',
    panelBorder: '#57497D',
    accentPrimary: '#F5C451',
    accentSecondary: '#9B6DFF',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #101521 0deg, #F5C451 64deg, #9B6DFF 132deg, #55DDE0 198deg, #F5C451 268deg, #292039 325deg, #101521 360deg)',
    secondaryConic:
      'conic-gradient(from 90deg at 50% 50%, transparent 0deg, rgba(245, 196, 81, 0.56) 80deg, transparent 170deg, rgba(155, 109, 255, 0.54) 260deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(245, 196, 81, 0.58)',
      b: 'rgba(155, 109, 255, 0.52)',
      c: 'rgba(85, 221, 224, 0.46)',
    },
    allowHueCycle: true,
    particleType: 'sparkles',
    particleColors: ['#F5C451', '#55DDE0', '#F2E8D5'],
    panelRibbonLabel: 'NEW YEAR EVE',
    lightDots: ['#F5C451', '#55DDE0', '#9B6DFF'],
    slotEmptyGlyph: '✶',
  },
  valentines: {
    id: 'valentines',
    name: "Valentine's",
    broadcastTag: 'Heartbreak Late-Night Show',
    badgeColor: '#EF6461',
    bgBase: '#1D1021',
    panelBorder: '#693458',
    accentPrimary: '#EF6461',
    accentSecondary: '#F5C451',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #1D1021 0deg, #EF6461 62deg, #D9468F 124deg, #29162D 185deg, #9B6DFF 246deg, #F5C451 305deg, #1D1021 360deg)',
    secondaryConic:
      'conic-gradient(from 140deg at 48% 52%, transparent 0deg, rgba(239, 100, 97, 0.56) 75deg, transparent 160deg, rgba(217, 70, 143, 0.52) 250deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(239, 100, 97, 0.56)',
      b: 'rgba(217, 70, 143, 0.5)',
      c: 'rgba(155, 109, 255, 0.44)',
    },
    allowHueCycle: false,
    particleType: 'hearts',
    particleColors: ['#EF6461', '#F472B6', '#F5C451'],
    panelRibbonLabel: 'VALENTINE SPECIAL',
    lightDots: ['#EF6461', '#F472B6', '#F5C451'],
    slotEmptyGlyph: '♥',
  },
  halloween: {
    id: 'halloween',
    name: 'Halloween',
    broadcastTag: 'Haunted Signal Broadcast',
    badgeColor: '#F97316',
    bgBase: '#140E1C',
    panelBorder: '#5C375E',
    accentPrimary: '#FB923C',
    accentSecondary: '#9B6DFF',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #140E1C 0deg, #EA580C 62deg, #2B183B 128deg, #9B6DFF 195deg, #65D6A6 255deg, #F97316 315deg, #140E1C 360deg)',
    secondaryConic:
      'conic-gradient(from 110deg at 50% 50%, transparent 0deg, rgba(249, 115, 22, 0.54) 75deg, transparent 155deg, rgba(155, 109, 255, 0.55) 245deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(249, 115, 22, 0.55)',
      b: 'rgba(155, 109, 255, 0.54)',
      c: 'rgba(101, 214, 166, 0.35)',
    },
    allowHueCycle: false,
    particleType: 'embers',
    particleColors: ['#FB923C', '#9B6DFF', '#65D6A6'],
    panelRibbonLabel: 'HAUNTED SIGNAL',
    lightDots: ['#FB923C', '#9B6DFF', '#65D6A6'],
    slotEmptyGlyph: '☾',
  },
  spring: {
    id: 'spring',
    name: 'Spring Bloom',
    broadcastTag: 'Vernal Equinox Edition',
    badgeColor: '#F472B6',
    bgBase: '#131A24',
    panelBorder: '#43546B',
    accentPrimary: '#65D6A6',
    accentSecondary: '#F472B6',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #131A24 0deg, #65D6A6 62deg, #F472B6 128deg, #55DDE0 194deg, #F5C451 262deg, #9B6DFF 318deg, #131A24 360deg)',
    secondaryConic:
      'conic-gradient(from 130deg at 48% 52%, transparent 0deg, rgba(244, 114, 182, 0.5) 75deg, transparent 155deg, rgba(101, 214, 166, 0.5) 245deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(244, 114, 182, 0.5)',
      b: 'rgba(101, 214, 166, 0.5)',
      c: 'rgba(85, 221, 224, 0.45)',
    },
    allowHueCycle: true,
    particleType: 'petals',
    particleColors: ['#F9A8D4', '#FBCFE8', '#65D6A6'],
    panelRibbonLabel: 'SPRING BLOOM',
    lightDots: ['#F472B6', '#65D6A6', '#55DDE0'],
    slotEmptyGlyph: '✿',
  },
  summer: {
    id: 'summer',
    name: 'Summer Heat',
    broadcastTag: 'Solstice Neon Broadcast',
    badgeColor: '#55DDE0',
    bgBase: '#121826',
    panelBorder: '#455175',
    accentPrimary: '#F5C451',
    accentSecondary: '#55DDE0',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #121826 0deg, #F5C451 58deg, #EF6461 122deg, #55DDE0 190deg, #38BDF8 258deg, #F5C451 314deg, #121826 360deg)',
    secondaryConic:
      'conic-gradient(from 100deg at 52% 48%, transparent 0deg, rgba(245, 196, 81, 0.52) 75deg, transparent 155deg, rgba(85, 221, 224, 0.54) 245deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(245, 196, 81, 0.54)',
      b: 'rgba(85, 221, 224, 0.54)',
      c: 'rgba(239, 100, 97, 0.46)',
    },
    allowHueCycle: true,
    particleType: 'sparkles',
    particleColors: ['#F5C451', '#55DDE0', '#EF6461'],
    panelRibbonLabel: 'SUMMER HEAT',
    lightDots: ['#F5C451', '#55DDE0', '#EF6461'],
    slotEmptyGlyph: '☀',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn Harvest',
    broadcastTag: 'Equinox Harvest Broadcast',
    badgeColor: '#F59E0B',
    bgBase: '#1A1318',
    panelBorder: '#5E3D37',
    accentPrimary: '#F59E0B',
    accentSecondary: '#EF6461',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #1A1318 0deg, #D97706 62deg, #EF6461 128deg, #292039 190deg, #F5C451 255deg, #9A3412 315deg, #1A1318 360deg)',
    secondaryConic:
      'conic-gradient(from 150deg at 48% 52%, transparent 0deg, rgba(245, 158, 11, 0.52) 75deg, transparent 160deg, rgba(239, 100, 97, 0.48) 250deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(245, 158, 11, 0.54)',
      b: 'rgba(239, 100, 97, 0.48)',
      c: 'rgba(245, 196, 81, 0.42)',
    },
    allowHueCycle: false,
    particleType: 'leaves',
    particleColors: ['#F59E0B', '#EF6461', '#F5C451'],
    panelRibbonLabel: 'AUTUMN HARVEST',
    lightDots: ['#F59E0B', '#EF6461', '#F5C451'],
    slotEmptyGlyph: '❖',
  },
  winter: {
    id: 'winter',
    name: 'Winter Frost',
    broadcastTag: 'Deep Frost Broadcast',
    badgeColor: '#55DDE0',
    bgBase: '#0E1624',
    panelBorder: '#3B5278',
    accentPrimary: '#55DDE0',
    accentSecondary: '#9B6DFF',
    primaryConic:
      'conic-gradient(from 0deg at 50% 50%, #0E1624 0deg, #55DDE0 64deg, #3B82F6 132deg, #1E293B 196deg, #9B6DFF 262deg, #BAE6FD 318deg, #0E1624 360deg)',
    secondaryConic:
      'conic-gradient(from 120deg at 50% 50%, transparent 0deg, rgba(85, 221, 224, 0.54) 75deg, transparent 155deg, rgba(155, 109, 255, 0.46) 245deg, transparent 360deg)',
    orbColors: {
      a: 'rgba(85, 221, 224, 0.54)',
      b: 'rgba(96, 165, 250, 0.48)',
      c: 'rgba(155, 109, 255, 0.42)',
    },
    allowHueCycle: false,
    particleType: 'snow',
    particleColors: ['#E0F2FE', '#55DDE0', '#F2E8D5'],
    panelRibbonLabel: 'WINTER FROST',
    lightDots: ['#55DDE0', '#93C5FD', '#9B6DFF'],
    slotEmptyGlyph: '❄',
  },
};

export function detectSeasonThemeForDate(date: Date = new Date()): SeasonThemeId {
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate(); // 1..31

  // Holiday windows take priority
  if (month === 12) return 'winter_holidays';
  if (month === 1 && day <= 7) return 'new_year';
  if (month === 2 && day <= 16) return 'valentines';
  if ((month === 10 && day >= 15) || (month === 11 && day <= 2)) {
    return 'halloween';
  }

  // Meteorological seasons
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export function resolveSeasonTheme(
  mode: SeasonThemeMode = 'auto',
  date: Date = new Date()
): SeasonThemeConfig {
  const id = mode === 'auto' ? detectSeasonThemeForDate(date) : mode;
  return SEASON_THEMES[id] ?? SEASON_THEMES.default;
}

export const ALL_SEASON_THEME_LIST: SeasonThemeConfig[] = Object.values(
  SEASON_THEMES
);
