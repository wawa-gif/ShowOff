import type { CardSetId, PlaymatId, RunStatistics } from '@/types/game';

export interface CosmeticBase {
  name: string;
  tagline: string;
  description: string;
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
    id: 'velvet_crimson',
    name: 'High-Roller Velvet',
    tagline: 'VIP salon felt',
    description:
      'Rich burgundy casino velvet trimmed with polished brass for high-stakes rounds.',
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
    challengeLabel: 'Reach 1,500+ High Score',
    requirementTarget: 1500,
    evaluateProgress: (stats) => stats.highestScore,
    railClass: 'playmat-rail-astral',
    feltClass: 'playmat-astral',
    accentHex: '#9B6DFF',
    previewBg: '#26143D',
    previewRail: '#181029',
  },
];

export const CARD_SET_DEFINITIONS: CardSetDefinition[] = [
  {
    id: 'vintage_ivory',
    name: 'Vintage Flashcard',
    tagline: 'Studio archive stock',
    description:
      'Warm ivory paper cards with bold printed serif glyphs and worn double-rule ink borders.',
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
    id: 'vegas_noir',
    name: 'Vegas Noir',
    tagline: 'Obsidian & gold foil',
    description:
      'Sleek matte-black casino cards stamped with warm champagne-gold serif typography.',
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
    id: 'arcade_crt',
    name: 'Phosphor Terminal',
    tagline: 'Monochrome CRT phosphor',
    description:
      'Dark glass terminal cards glowing with crisp cyan-emerald monospace characters.',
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
