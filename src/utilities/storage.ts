import type {
  GameSettings,
  PersistedSaveData,
  RunStatistics,
} from '@/types/game';

export const SAVE_VERSION = 1;

const RUN_STORAGE_KEY = 'showoff_run_v1';
const SETTINGS_STORAGE_KEY = 'showoff_settings_v1';
const STATS_STORAGE_KEY = 'showoff_stats_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  sfxVolume: 0.65,
  musicVolume: 0.3,
  muted: false,
  crtEnabled: true,
  reducedMotion: false,
  animationSpeed: 'normal',
  screenShake: true,
  flashingEffects: true,
  backgroundAnimations: true,
  seasonTheme: 'auto',
  tutorialCompleted: false,
  equippedPlaymat: 'emerald_baize',
  equippedCardSet: 'vintage_ivory',
};

export const DEFAULT_STATS: RunStatistics = {
  totalRuns: 0,
  victories: 0,
  highestScore: 0,
  highestSingleAnswer: 0,
  highestAnte: 1,
  totalCorrect: 0,
  totalIncorrect: 0,
  longestStreak: 0,
  categoryCorrect: {},
  categoryTotal: {},
};

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export function saveActiveRun(data: PersistedSaveData | null): void {
  if (!hasStorage()) return;
  try {
    if (!data || !data.run) {
      window.localStorage.removeItem(RUN_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota/storage errors gracefully
  }
}

export function loadActiveRun(): PersistedSaveData | null {
  if (!hasStorage()) return null;
  try {
    const raw = window.localStorage.getItem(RUN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSaveData;
    if (!parsed || parsed.version !== SAVE_VERSION || !parsed.run) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveSettings(settings: GameSettings): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): GameSettings {
  if (!hasStorage()) return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveStatistics(stats: RunStatistics): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function loadStatistics(): RunStatistics {
  if (!hasStorage()) return { ...DEFAULT_STATS };
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<RunStatistics>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      categoryCorrect: parsed.categoryCorrect ?? {},
      categoryTotal: parsed.categoryTotal ?? {},
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function clearAllSavedData(): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.removeItem(RUN_STORAGE_KEY);
    window.localStorage.removeItem(STATS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
