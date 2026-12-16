import { create } from 'zustand';
import balance from '@/data/balance.json';
import coreQuestionsRaw from '@/data/questions/coreQuestions.json';
import { applyConsumableEffect } from '@/engine/consumableEngine';
import {
  pickDisabledScholarId,
  selectBossForAnte,
} from '@/engine/bossEngine';
import { createStartingDeck, sortCards } from '@/engine/deckEngine';
import {
  discardAndRedraw,
  drawAnswerAwareHand,
  selectCompatibleQuestion,
} from '@/engine/drawEngine';
import {
  createTimeoutScoringResult,
  getEntityTimerSeconds,
  getProctorScoreMultiplier,
  processTabSwitch,
} from '@/engine/entityEngine';
import {
  calculateRoundReward,
  getNextRoundPosition,
  getRoundConfig,
} from '@/engine/progressionEngine';
import { generateRandomSeedString, SeededRNG } from '@/engine/randomEngine';
import { evaluateAnswerScore } from '@/engine/scoringEngine';
import {
  canPurchaseCard,
  canPurchaseConsumable,
  canPurchaseScholar,
  cloneConsumableInstance,
  generateShopInventory,
  getConsumableSellValue,
} from '@/engine/shopEngine';
import {
  type CosmeticUnlockNotice,
  getNewlyUnlockedCosmetics,
} from '@/theme/cosmetics';
import type {
  ActiveRunState,
  AnswerCard,
  GameSettings,
  HandSortMode,
  PersistedSaveData,
  RoundConfig,
  RunPhase,
  RunStatistics,
  TriviaCategory,
  TriviaQuestion,
} from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';
import {
  clearAllSavedData,
  DEFAULT_STATS,
  loadActiveRun,
  loadSettings,
  loadStatistics,
  SAVE_VERSION,
  saveActiveRun,
  saveSettings,
  saveStatistics,
} from '@/utilities/storage';

const QUESTIONS = coreQuestionsRaw as TriviaQuestion[];

interface RoundDealResult {
  hand: AnswerCard[];
  drawPile: AnswerCard[];
  discardPile: AnswerCard[];
  question: TriviaQuestion | null;
  usedQuestionIds: string[];
  rngState: number;
}

function dealQuestionAndHand(params: {
  permanentDeck: readonly AnswerCard[];
  drawPile: readonly AnswerCard[];
  discardPile: readonly AnswerCard[];
  usedQuestionIds: readonly string[];
  roundConfig: RoundConfig;
  sortMode: HandSortMode;
  rngState: number;
  bossId?: string | null;
  excludeCategory?: TriviaCategory | null;
}): RoundDealResult {
  const rng = SeededRNG.fromState(params.rngState);
  const handSize = balance.roundDefaults.handSize;
  const activeBossId = params.bossId ?? params.roundConfig.bossId ?? null;
  const disableWildcards = activeBossId === 'the_librarian';

  const question = selectCompatibleQuestion(
    QUESTIONS,
    params.permanentDeck,
    params.usedQuestionIds,
    params.roundConfig.difficultyWeights,
    handSize,
    rng,
    {
      numericalOnly: activeBossId === 'the_mathematician',
      excludeCategory:
        activeBossId === 'the_final_exam' ? params.excludeCategory : null,
      disableWildcards,
    }
  );

  if (!question) {
    return {
      hand: [],
      drawPile: [...params.drawPile],
      discardPile: [...params.discardPile],
      question: null,
      usedQuestionIds: [...params.usedQuestionIds],
      rngState: rng.getState(),
    };
  }

  const dealt = drawAnswerAwareHand({
    drawPile: params.drawPile,
    discardPile: params.discardPile,
    question,
    handSize,
    rng,
    disableWildcards,
  });

  // Track used question; if all questions were exhausted, reset pool except the one just drawn
  const allUsed = params.usedQuestionIds.includes(question.id)
    ? [question.id]
    : [...params.usedQuestionIds, question.id];
  const nextUsed =
    allUsed.length >= QUESTIONS.length ? [question.id] : allUsed;

  return {
    hand: sortCards(dealt.hand, params.sortMode),
    drawPile: dealt.drawPile,
    discardPile: dealt.discardPile,
    question,
    usedQuestionIds: nextUsed,
    rngState: rng.getState(),
  };
}

let pendingPersistTimer: number | null = null;
let pendingPersistArgs: { phase: RunPhase; run: ActiveRunState | null } | null =
  null;
let unloadFlushHooked = false;

function writePersistNow(phase: RunPhase, run: ActiveRunState | null): void {
  if (!run || phase === 'main_menu' || phase === 'deck_select') {
    if (!run) saveActiveRun(null);
    return;
  }
  const payload: PersistedSaveData = {
    version: SAVE_VERSION,
    phase,
    run,
    savedAt: new Date().toISOString(),
  };
  saveActiveRun(payload);
}

function flushPendingPersist(): void {
  if (pendingPersistTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingPersistTimer);
    pendingPersistTimer = null;
  }
  if (pendingPersistArgs) {
    const { phase, run } = pendingPersistArgs;
    pendingPersistArgs = null;
    writePersistNow(phase, run);
  }
}

function cancelPendingPersist(): void {
  if (pendingPersistTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingPersistTimer);
    pendingPersistTimer = null;
  }
  pendingPersistArgs = null;
}

function persistState(
  phase: RunPhase,
  run: ActiveRunState | null,
  immediate = false
): void {
  if (typeof window !== 'undefined' && !unloadFlushHooked) {
    unloadFlushHooked = true;
    window.addEventListener('pagehide', flushPendingPersist);
    window.addEventListener('beforeunload', flushPendingPersist);
  }

  if (immediate || typeof window === 'undefined') {
    cancelPendingPersist();
    writePersistNow(phase, run);
    return;
  }

  pendingPersistArgs = { phase, run };
  if (pendingPersistTimer !== null) {
    window.clearTimeout(pendingPersistTimer);
  }
  pendingPersistTimer = window.setTimeout(() => {
    flushPendingPersist();
  }, 250);
}

interface GameStoreState {
  phase: RunPhase;
  run: ActiveRunState | null;
  hasSavedRun: boolean;
  settings: GameSettings;
  stats: RunStatistics;
  recentUnlocks: CosmeticUnlockNotice[];
  itemToast: string | null;

  // Navigation & Setup
  goToMainMenu: () => void;
  goToDeckSelection: () => void;
  startNewRun: (deckId: string, customSeed?: string) => void;
  resumeSavedRun: () => void;

  // Card Selection & Ordering
  toggleCardSelection: (cardId: string) => void;
  selectFirstMatchingCardByChar: (char: string) => boolean;
  removeLastSelectedCard: () => void;
  clearSelection: () => void;
  moveSelectedCard: (fromIndex: number, toIndex: number) => void;
  setHandSortMode: (mode: HandSortMode) => void;

  // Gameplay Actions
  submitAnswer: () => void;
  continueAfterScoring: () => void;
  discardSelectedCards: () => void;
  skipCurrentQuestion: () => void;
  proceedToNextRound: () => void;

  // Anti-cheat Entity & Boss Actions
  recordTabSwitch: () => void;
  acknowledgeEntityAwakening: () => void;
  acknowledgeBossEncounter: () => void;
  expireQuestionTimer: () => void;

  // Broadcast Store & Inventory Actions
  openShop: () => void;
  buyShopScholar: (offerId: string) => void;
  buyShopConsumable: (offerId: string) => void;
  buyShopCard: (offerId: string) => void;
  rerollShop: () => void;
  sellScholar: (scholarIndex: number) => void;
  moveScholar: (fromIndex: number, toIndex: number) => void;
  sellConsumable: (consumableIndex: number) => void;
  useConsumable: (
    consumableIndex: number,
    targetCardId?: string,
    replacementLetter?: string
  ) => void;
  clearItemToast: () => void;

  // Settings & Stats
  updateSettings: (partial: Partial<GameSettings>) => void;
  dismissUnlock: (id: string) => void;
  resetAllProgress: () => void;
}

const initialSettings = loadSettings();
audioEngine.setSettings(
  initialSettings.sfxVolume,
  initialSettings.muted,
  initialSettings.musicVolume
);
const initialSaved = loadActiveRun();

export const useGameStore = create<GameStoreState>((set, get) => ({
  phase: 'main_menu',
  run: null,
  hasSavedRun: Boolean(initialSaved?.run),
  settings: initialSettings,
  stats: loadStatistics(),
  recentUnlocks: [],
  itemToast: null,

  goToMainMenu: () => {
    flushPendingPersist();
    const saved = loadActiveRun();
    audioEngine.playButtonClick();
    set({
      phase: 'main_menu',
      hasSavedRun: Boolean(saved?.run),
    });
  },

  goToDeckSelection: () => {
    audioEngine.playButtonClick();
    set({ phase: 'deck_select' });
  },

  startNewRun: (deckId, customSeed) => {
    const seed =
      customSeed?.trim().toUpperCase() || generateRandomSeedString();
    const rng = new SeededRNG(seed);
    const permanentDeck = createStartingDeck(deckId, rng);
    const firstBoss = selectBossForAnte(1, [], rng);
    const roundConfig = getRoundConfig(1, 0);
    const sortMode: HandSortMode = 'dealt';

    const deal = dealQuestionAndHand({
      permanentDeck,
      drawPile: permanentDeck,
      discardPile: [],
      usedQuestionIds: [],
      roundConfig,
      sortMode,
      rngState: rng.getState(),
    });

    const newRun: ActiveRunState = {
      runId: `run_${Date.now()}`,
      seed,
      rngState: deal.rngState,
      deckId,
      ante: 1,
      roundIndex: 0,
      roundConfig,
      roundScore: 0,
      totalRunScore: 0,
      handsRemaining: balance.roundDefaults.hands,
      discardsRemaining: balance.roundDefaults.discards,
      skipsRemaining: balance.roundDefaults.skipsPerRound,
      currency: 0,
      streak: 0,
      questionsAnsweredInRun: 0,
      correctInRun: 0,
      permanentDeck,
      drawPile: deal.drawPile,
      discardPile: deal.discardPile,
      hand: deal.hand,
      selectedCardIds: [],
      currentQuestion: deal.question,
      usedQuestionIds: deal.usedQuestionIds,
      hintsUsedThisQuestion: false,
      combinationLevels: {},
      scholars: [],
      consumables: [],
      sortMode,
      lastPlayedCardIds: [],
      lastScoringResult: null,
      lastRewardBreakdown: null,
      shop: null,
      revealedHint: null,
      revealedClue: null,
      tabSwitchCount: 0,
      entityAwakened: false,
      entityJustAwakened: false,
      corruptionLevel: 0,
      anteBossId: firstBoss.id,
      encounteredBossIds: [],
      bossJustRevealed: false,
      disabledScholarId: null,
      lastQuestionCategory: deal.question?.category ?? null,
    };

    const nextStats: RunStatistics = {
      ...get().stats,
      totalRuns: get().stats.totalRuns + 1,
    };
    saveStatistics(nextStats);
    persistState('playing', newRun, true);
    audioEngine.playCardDeal(deal.hand.length);

    set({
      phase: 'playing',
      run: newRun,
      hasSavedRun: true,
      stats: nextStats,
    });
  },

  resumeSavedRun: () => {
    flushPendingPersist();
    const saved = loadActiveRun();
    if (!saved || !saved.run) {
      set({ hasSavedRun: false });
      return;
    }
    audioEngine.playButtonClick();
    const resumePhase: RunPhase =
      saved.phase === 'main_menu' || saved.phase === 'deck_select'
        ? 'playing'
        : saved.phase;
    const normalizedRun: ActiveRunState = {
      ...saved.run,
      scholars: saved.run.scholars ?? [],
      consumables: saved.run.consumables ?? [],
      combinationLevels: saved.run.combinationLevels ?? {},
      shop: saved.run.shop ?? null,
      revealedHint: saved.run.revealedHint ?? null,
      revealedClue: saved.run.revealedClue ?? null,
      tabSwitchCount: saved.run.tabSwitchCount ?? 0,
      entityAwakened: saved.run.entityAwakened ?? false,
      entityJustAwakened: saved.run.entityJustAwakened ?? false,
      corruptionLevel: saved.run.corruptionLevel ?? 0,
      anteBossId: saved.run.anteBossId ?? null,
      encounteredBossIds: saved.run.encounteredBossIds ?? [],
      bossJustRevealed: saved.run.bossJustRevealed ?? false,
      disabledScholarId: saved.run.disabledScholarId ?? null,
      lastQuestionCategory: saved.run.lastQuestionCategory ?? null,
    };
    set({
      phase: resumePhase,
      run: normalizedRun,
      hasSavedRun: true,
      itemToast: null,
    });
  },

  toggleCardSelection: (cardId) => {
    const { run, phase } = get();
    if (!run || phase !== 'playing') return;

    const exists = run.selectedCardIds.includes(cardId);
    const targetCard = run.hand.find((c) => c.id === cardId);
    if (
      !exists &&
      run.roundConfig.bossId === 'the_librarian' &&
      targetCard?.kind === 'wildcard'
    ) {
      audioEngine.playIncorrect();
      set({
        itemToast: 'The Librarian disabled Wildcards for this Final Exam!',
      });
      return;
    }

    const nextSelected = exists
      ? run.selectedCardIds.filter((id) => id !== cardId)
      : [...run.selectedCardIds, cardId];

    if (exists) {
      audioEngine.playCardDeselect();
    } else {
      audioEngine.playCardSelect(nextSelected.length);
    }

    const updatedRun: ActiveRunState = {
      ...run,
      selectedCardIds: nextSelected,
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
  },

  selectFirstMatchingCardByChar: (char) => {
    const { run, phase } = get();
    if (!run || phase !== 'playing') return false;
    const upper = char.toUpperCase();
    const selectedSet = new Set(run.selectedCardIds);
    const match = run.hand.find(
      (c) => !selectedSet.has(c.id) && c.value.toUpperCase() === upper
    );
    if (!match) return false;

    const nextSelected = [...run.selectedCardIds, match.id];
    audioEngine.playCardSelect(nextSelected.length);
    const updatedRun: ActiveRunState = {
      ...run,
      selectedCardIds: nextSelected,
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
    return true;
  },

  removeLastSelectedCard: () => {
    const { run, phase } = get();
    if (!run || phase !== 'playing' || run.selectedCardIds.length === 0) return;

    audioEngine.playCardDeselect();
    const updatedRun: ActiveRunState = {
      ...run,
      selectedCardIds: run.selectedCardIds.slice(0, -1),
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
  },

  clearSelection: () => {
    const { run, phase } = get();
    if (!run || phase !== 'playing' || run.selectedCardIds.length === 0) return;
    audioEngine.playCardDeselect();
    const updatedRun: ActiveRunState = {
      ...run,
      selectedCardIds: [],
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
  },

  moveSelectedCard: (fromIndex, toIndex) => {
    const { run, phase } = get();
    if (!run || phase !== 'playing') return;
    const list = [...run.selectedCardIds];
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= list.length ||
      toIndex >= list.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    audioEngine.playCardReorder();

    const updatedRun: ActiveRunState = {
      ...run,
      selectedCardIds: list,
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
  },

  setHandSortMode: (mode) => {
    const { run, phase } = get();
    if (!run) return;
    audioEngine.playButtonClick();
    const updatedRun: ActiveRunState = {
      ...run,
      sortMode: mode,
      hand: sortCards(run.hand, mode),
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
  },

  submitAnswer: () => {
    const { run, phase, stats } = get();
    if (
      !run ||
      phase !== 'playing' ||
      !run.currentQuestion ||
      run.selectedCardIds.length === 0 ||
      run.handsRemaining <= 0
    ) {
      return;
    }

    const cardMap = new Map(run.hand.map((c) => [c.id, c]));
    const selectedCards = run.selectedCardIds
      .map((id) => cardMap.get(id))
      .filter((c): c is AnswerCard => Boolean(c));

    if (selectedCards.length === 0) return;

    const rng = SeededRNG.fromState(run.rngState);
    const enhancedCardsInDeck = run.permanentDeck.filter(
      (c) => c.enhancement !== 'none'
    ).length;
    const proctorMultiplier = getProctorScoreMultiplier(
      Boolean(run.entityAwakened),
      run.corruptionLevel ?? 0
    );
    const result = evaluateAnswerScore({
      selectedCards,
      question: run.currentQuestion,
      handSize: run.hand.length,
      hintsUsed: run.hintsUsedThisQuestion,
      combinationLevels: run.combinationLevels,
      scholars: run.scholars,
      handsRemainingBeforePlay: run.handsRemaining,
      discardsRemaining: run.discardsRemaining,
      enhancedCardsInDeck,
      proctorMultiplier,
      proctorCorruptionLevel: run.corruptionLevel ?? 0,
      bossId: run.roundConfig.bossId,
      disabledScholarId: run.disabledScholarId,
      rng,
    });

    if (result.isCorrect) {
      audioEngine.playCardSelect(selectedCards.length + 2);
    } else {
      audioEngine.playIncorrect();
    }

    const missPenalty =
      !result.isCorrect && run.roundConfig.bossId === 'the_professor' ? 2 : 1;
    const nextHands = Math.max(
      0,
      run.handsRemaining - (result.isCorrect ? 1 : missPenalty)
    );
    const nextRoundScore = run.roundScore + result.finalScore;
    const nextTotalRunScore = run.totalRunScore + result.finalScore;
    const nextStreak = result.isCorrect ? run.streak + 1 : 0;

    // Update streak-scaling Scholars (e.g. The Perfectionist)
    const updatedScholars = run.scholars.map((s) => {
      if (s.condition !== 'streak_scaling') return s;
      const nextStored = result.isCorrect
        ? Number(((s.storedValue ?? 1) + s.effectValue).toFixed(2))
        : 1;
      return { ...s, storedValue: nextStored };
    });

    // Remove shattered glass cards from permanentDeck (reinforced cards cannot break)
    const brokenSet = new Set(result.brokenCardIds);
    const updatedPermanentDeck =
      brokenSet.size > 0
        ? run.permanentDeck.filter(
            (c) => !brokenSet.has(c.id) || c.enhancement === 'reinforced'
          )
        : run.permanentDeck;

    // Move played non-temporary cards to discardPile; discard remaining non-temp cards on correct answer
    // Wait: on incorrect answer, keep hand intact (just deselect)? Or recycle played cards and redraw?
    // Better UX & deckbuilder feel: on incorrect answer, keep the hand intact and simply clear selection so player can fix their answer or adjust; on correct answer, played + remaining hand cards cycle to discard for the next question!
    // Actually, let's check Section 3:
    // "9. If correct, calculate the score... 10. If incorrect, consume one available hand without awarding points. 11. Draw cards and present another question."
    // Drawing fresh cards and presenting another question on both correct/incorrect (or refreshing hand) keeps every hand exciting and prevents getting stuck on an unknown question!
    // Let's recycle non-temporary hand cards to discardPile and clear selection, waiting for user to click "Next Question" in scoring_feedback!
    const cat = run.currentQuestion.category;
    const nextStats: RunStatistics = {
      ...stats,
      highestScore: Math.max(stats.highestScore, nextTotalRunScore),
      highestSingleAnswer: Math.max(
        stats.highestSingleAnswer,
        result.finalScore
      ),
      highestAnte: Math.max(stats.highestAnte, run.ante),
      totalCorrect: stats.totalCorrect + (result.isCorrect ? 1 : 0),
      totalIncorrect: stats.totalIncorrect + (result.isCorrect ? 0 : 1),
      longestStreak: Math.max(stats.longestStreak, nextStreak),
      categoryTotal: {
        ...stats.categoryTotal,
        [cat]: (stats.categoryTotal[cat] ?? 0) + 1,
      },
      categoryCorrect: {
        ...stats.categoryCorrect,
        [cat]: (stats.categoryCorrect[cat] ?? 0) + (result.isCorrect ? 1 : 0),
      },
    };
    saveStatistics(nextStats);
    const newlyUnlocked = getNewlyUnlockedCosmetics(stats, nextStats);

    const updatedRun: ActiveRunState = {
      ...run,
      rngState: rng.getState(),
      roundScore: nextRoundScore,
      totalRunScore: nextTotalRunScore,
      handsRemaining: nextHands,
      streak: nextStreak,
      questionsAnsweredInRun: run.questionsAnsweredInRun + 1,
      correctInRun: run.correctInRun + (result.isCorrect ? 1 : 0),
      currency: run.currency + result.currencyEarned,
      permanentDeck: updatedPermanentDeck,
      scholars: updatedScholars,
      selectedCardIds: [],
      lastPlayedCardIds: [...run.selectedCardIds],
      lastScoringResult: result,
    };

    persistState('scoring_feedback', updatedRun, true);
    set({
      phase: 'scoring_feedback',
      run: updatedRun,
      stats: nextStats,
      recentUnlocks:
        newlyUnlocked.length > 0
          ? [...get().recentUnlocks, ...newlyUnlocked]
          : get().recentUnlocks,
    });
  },

  continueAfterScoring: () => {
    const { run, phase, stats } = get();
    if (!run || phase !== 'scoring_feedback') return;

    // 1. Check Round Victory
    if (run.roundScore >= run.roundConfig.targetScore) {
      const reward = calculateRoundReward(
        run.roundConfig,
        run.handsRemaining,
        run.streak
      );
      const nextPos = getNextRoundPosition(run.ante, run.roundIndex);
      const updatedRun: ActiveRunState = {
        ...run,
        currency: run.currency + reward.total,
        lastRewardBreakdown: reward,
      };

      if (nextPos.isRunComplete) {
        audioEngine.playRoundWin();
        const victoryStats: RunStatistics = {
          ...stats,
          victories: stats.victories + 1,
          highestAnte: Math.max(stats.highestAnte, run.ante),
        };
        saveStatistics(victoryStats);
        cancelPendingPersist();
        saveActiveRun(null);
        set({
          phase: 'run_victory',
          run: updatedRun,
          hasSavedRun: false,
          stats: victoryStats,
        });
        return;
      }

      audioEngine.playRoundWin();
      persistState('round_won', updatedRun, true);
      set({
        phase: 'round_won',
        run: updatedRun,
      });
      return;
    }

    // 2. Check Round Loss (out of hands before reaching target)
    if (run.handsRemaining <= 0) {
      audioEngine.playRoundLoss();
      cancelPendingPersist();
      saveActiveRun(null);
      set({
        phase: 'round_lost',
        run,
        hasSavedRun: false,
      });
      return;
    }

    // 3. Otherwise cycle hand into discardPile and deal next question + hand
    const nonTempHand = run.hand.filter((c) => !c.isTemporary);
    const nextDiscardPile = [...run.discardPile, ...nonTempHand];
    const deal = dealQuestionAndHand({
      permanentDeck: run.permanentDeck,
      drawPile: run.drawPile,
      discardPile: nextDiscardPile,
      usedQuestionIds: run.usedQuestionIds,
      roundConfig: run.roundConfig,
      sortMode: run.sortMode,
      rngState: run.rngState,
      bossId: run.roundConfig.bossId,
      excludeCategory: run.currentQuestion?.category ?? null,
    });

    const postDealRng = SeededRNG.fromState(deal.rngState);
    const nextDisabledScholar = pickDisabledScholarId(
      run.roundConfig.bossId,
      run.scholars,
      postDealRng
    );

    audioEngine.playCardDeal(deal.hand.length);
    const updatedRun: ActiveRunState = {
      ...run,
      rngState: postDealRng.getState(),
      drawPile: deal.drawPile,
      discardPile: deal.discardPile,
      hand: deal.hand,
      selectedCardIds: [],
      lastPlayedCardIds: [],
      currentQuestion: deal.question,
      usedQuestionIds: deal.usedQuestionIds,
      hintsUsedThisQuestion: false,
      revealedHint: null,
      revealedClue: null,
      lastScoringResult: null,
      disabledScholarId: nextDisabledScholar,
      lastQuestionCategory: deal.question?.category ?? null,
    };

    persistState('playing', updatedRun, true);
    set({
      phase: 'playing',
      run: updatedRun,
    });
  },

  discardSelectedCards: () => {
    const { run, phase } = get();
    if (
      !run ||
      phase !== 'playing' ||
      !run.currentQuestion ||
      run.discardsRemaining <= 0 ||
      run.selectedCardIds.length === 0
    ) {
      return;
    }

    const toDiscard = run.selectedCardIds.slice(
      0,
      balance.roundDefaults.maxDiscardSelection
    );
    const rng = SeededRNG.fromState(run.rngState);

    const redrawn = discardAndRedraw({
      currentHand: run.hand,
      selectedCardIds: toDiscard,
      drawPile: run.drawPile,
      discardPile: run.discardPile,
      question: run.currentQuestion,
      handSize: balance.roundDefaults.handSize,
      rng,
      disableWildcards: run.roundConfig.bossId === 'the_librarian',
    });

    audioEngine.playDiscard(toDiscard.length);
    const updatedRun: ActiveRunState = {
      ...run,
      rngState: rng.getState(),
      hand: sortCards(redrawn.hand, run.sortMode),
      drawPile: redrawn.drawPile,
      discardPile: redrawn.discardPile,
      selectedCardIds: [],
      discardsRemaining: run.discardsRemaining - 1,
    };

    persistState('playing', updatedRun, true);
    set({ run: updatedRun });
  },

  skipCurrentQuestion: () => {
    const { run, phase } = get();
    if (!run || phase !== 'playing' || run.skipsRemaining <= 0) return;

    const nonTempHand = run.hand.filter((c) => !c.isTemporary);
    const nextDiscardPile = [...run.discardPile, ...nonTempHand];
    const deal = dealQuestionAndHand({
      permanentDeck: run.permanentDeck,
      drawPile: run.drawPile,
      discardPile: nextDiscardPile,
      usedQuestionIds: run.usedQuestionIds,
      roundConfig: run.roundConfig,
      sortMode: run.sortMode,
      rngState: run.rngState,
      bossId: run.roundConfig.bossId,
      excludeCategory: run.currentQuestion?.category ?? null,
    });

    const postDealRng = SeededRNG.fromState(deal.rngState);
    const nextDisabledScholar = pickDisabledScholarId(
      run.roundConfig.bossId,
      run.scholars,
      postDealRng
    );

    audioEngine.playCardDeal(deal.hand.length);
    const updatedRun: ActiveRunState = {
      ...run,
      rngState: postDealRng.getState(),
      drawPile: deal.drawPile,
      discardPile: deal.discardPile,
      hand: deal.hand,
      selectedCardIds: [],
      currentQuestion: deal.question,
      usedQuestionIds: deal.usedQuestionIds,
      hintsUsedThisQuestion: false,
      revealedHint: null,
      revealedClue: null,
      skipsRemaining: run.skipsRemaining - 1,
      disabledScholarId: nextDisabledScholar,
      lastQuestionCategory: deal.question?.category ?? null,
    };

    persistState('playing', updatedRun, true);
    set({ run: updatedRun });
  },

  proceedToNextRound: () => {
    const { run, phase, stats } = get();
    if (!run || (phase !== 'round_won' && phase !== 'shop')) return;

    const nextPos = getNextRoundPosition(run.ante, run.roundIndex);
    const rng = SeededRNG.fromState(run.rngState);
    const encountered = run.encounteredBossIds ?? [];
    const isNewAnte = nextPos.ante > run.ante;
    const anteBossId = isNewAnte
      ? selectBossForAnte(nextPos.ante, encountered, rng).id
      : run.anteBossId ??
        selectBossForAnte(nextPos.ante, encountered, rng).id;
    const isFinalExam = nextPos.roundIndex === 2;
    const activeBossId = isFinalExam ? anteBossId : null;
    const nextEncountered =
      activeBossId && !encountered.includes(activeBossId)
        ? [...encountered, activeBossId]
        : encountered;

    const nextRoundConfig = getRoundConfig(
      nextPos.ante,
      nextPos.roundIndex,
      activeBossId
    );
    const freshDrawPile = rng.shuffle(run.permanentDeck);

    const deal = dealQuestionAndHand({
      permanentDeck: run.permanentDeck,
      drawPile: freshDrawPile,
      discardPile: [],
      usedQuestionIds: run.usedQuestionIds,
      roundConfig: nextRoundConfig,
      sortMode: run.sortMode,
      rngState: rng.getState(),
      bossId: activeBossId,
      excludeCategory: run.currentQuestion?.category ?? null,
    });

    const postDealRng = SeededRNG.fromState(deal.rngState);
    const nextDisabledScholar = pickDisabledScholarId(
      activeBossId,
      run.scholars,
      postDealRng
    );

    const nextStats: RunStatistics = {
      ...stats,
      highestAnte: Math.max(stats.highestAnte, nextPos.ante),
    };
    saveStatistics(nextStats);
    const newlyUnlocked = getNewlyUnlockedCosmetics(stats, nextStats);
    if (isFinalExam) {
      audioEngine.playBossEncounter();
    } else {
      audioEngine.playCardDeal(deal.hand.length);
    }

    const updatedRun: ActiveRunState = {
      ...run,
      rngState: postDealRng.getState(),
      ante: nextPos.ante,
      roundIndex: nextPos.roundIndex,
      roundConfig: nextRoundConfig,
      roundScore: 0,
      handsRemaining: balance.roundDefaults.hands,
      discardsRemaining: balance.roundDefaults.discards,
      skipsRemaining: balance.roundDefaults.skipsPerRound,
      drawPile: deal.drawPile,
      discardPile: [],
      hand: deal.hand,
      selectedCardIds: [],
      lastPlayedCardIds: [],
      currentQuestion: deal.question,
      usedQuestionIds: deal.usedQuestionIds,
      hintsUsedThisQuestion: false,
      revealedHint: null,
      revealedClue: null,
      lastScoringResult: null,
      lastRewardBreakdown: null,
      shop: null,
      anteBossId,
      encounteredBossIds: nextEncountered,
      bossJustRevealed: isFinalExam,
      disabledScholarId: nextDisabledScholar,
      lastQuestionCategory: deal.question?.category ?? null,
    };

    persistState('playing', updatedRun, true);
    set({
      phase: 'playing',
      run: updatedRun,
      stats: nextStats,
      itemToast: null,
      recentUnlocks:
        newlyUnlocked.length > 0
          ? [...get().recentUnlocks, ...newlyUnlocked]
          : get().recentUnlocks,
    });
  },

  openShop: () => {
    const { run, phase } = get();
    if (!run || phase !== 'round_won') return;
    const rng = SeededRNG.fromState(run.rngState);
    const shop = generateShopInventory(rng, run.scholars, run.ante, 0);
    const updatedRun: ActiveRunState = {
      ...run,
      rngState: rng.getState(),
      shop,
    };
    audioEngine.playButtonClick();
    persistState('shop', updatedRun, true);
    set({
      phase: 'shop',
      run: updatedRun,
      itemToast: null,
    });
  },

  buyShopScholar: (offerId) => {
    const { run, phase } = get();
    if (!run || phase !== 'shop' || !run.shop) return;
    const offer = run.shop.scholars.find((o) => o.offerId === offerId);
    if (!offer) return;
    const check = canPurchaseScholar(run.currency, run.scholars, offer);
    if (!check.ok) return;

    audioEngine.playShopBuy();
    const updatedRun: ActiveRunState = {
      ...run,
      currency: run.currency - offer.price,
      scholars: [...run.scholars, { ...offer.scholar }],
      shop: {
        ...run.shop,
        scholars: run.shop.scholars.map((o) =>
          o.offerId === offerId ? { ...o, sold: true } : o
        ),
      },
    };
    persistState('shop', updatedRun, true);
    set({
      run: updatedRun,
      itemToast: `Hired ${offer.scholar.name}!`,
    });
  },

  buyShopConsumable: (offerId) => {
    const { run, phase } = get();
    if (!run || phase !== 'shop' || !run.shop) return;
    const offer = run.shop.consumables.find((o) => o.offerId === offerId);
    if (!offer) return;
    const check = canPurchaseConsumable(run.currency, run.consumables, offer);
    if (!check.ok) return;

    const rng = SeededRNG.fromState(run.rngState);
    const instance = cloneConsumableInstance(offer.consumable, rng);
    audioEngine.playShopBuy();

    const updatedRun: ActiveRunState = {
      ...run,
      rngState: rng.getState(),
      currency: run.currency - offer.price,
      consumables: [...run.consumables, instance],
      shop: {
        ...run.shop,
        consumables: run.shop.consumables.map((o) =>
          o.offerId === offerId ? { ...o, sold: true } : o
        ),
      },
    };
    persistState('shop', updatedRun, true);
    set({
      run: updatedRun,
      itemToast: `Purchased ${offer.consumable.name}!`,
    });
  },

  buyShopCard: (offerId) => {
    const { run, phase } = get();
    if (!run || phase !== 'shop' || !run.shop) return;
    const offer = run.shop.cards.find((o) => o.offerId === offerId);
    if (!offer) return;
    const check = canPurchaseCard(run.currency, offer);
    if (!check.ok) return;

    audioEngine.playShopBuy();
    const updatedRun: ActiveRunState = {
      ...run,
      currency: run.currency - offer.price,
      permanentDeck: [...run.permanentDeck, { ...offer.card }],
      shop: {
        ...run.shop,
        cards: run.shop.cards.map((o) =>
          o.offerId === offerId ? { ...o, sold: true } : o
        ),
      },
    };
    persistState('shop', updatedRun, true);
    set({
      run: updatedRun,
      itemToast: `Added "${offer.card.value}" (${offer.card.enhancement}) to deck!`,
    });
  },

  rerollShop: () => {
    const { run, phase } = get();
    if (!run || phase !== 'shop' || !run.shop) return;
    if (run.currency < run.shop.rerollCost) return;

    const rng = SeededRNG.fromState(run.rngState);
    const nextRerolls = run.shop.rerollsUsed + 1;
    const nextShop = generateShopInventory(
      rng,
      run.scholars,
      run.ante,
      nextRerolls
    );

    audioEngine.playShopReroll();
    const updatedRun: ActiveRunState = {
      ...run,
      rngState: rng.getState(),
      currency: run.currency - run.shop.rerollCost,
      shop: nextShop,
    };
    persistState('shop', updatedRun, true);
    set({
      run: updatedRun,
      itemToast: 'Rerolled store shelves!',
    });
  },

  sellScholar: (scholarIndex) => {
    const { run, phase } = get();
    if (!run || (phase !== 'shop' && phase !== 'playing')) return;
    const target = run.scholars[scholarIndex];
    if (!target) return;

    audioEngine.playShopSell();
    const updatedRun: ActiveRunState = {
      ...run,
      currency: run.currency + target.sellValue,
      scholars: run.scholars.filter((_, idx) => idx !== scholarIndex),
    };
    persistState(phase, updatedRun, true);
    set({
      run: updatedRun,
      itemToast: `Sold ${target.name} for +$${target.sellValue}.`,
    });
  },

  moveScholar: (fromIndex, toIndex) => {
    const { run, phase } = get();
    if (!run || (phase !== 'shop' && phase !== 'playing')) return;
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= run.scholars.length ||
      toIndex >= run.scholars.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const list = [...run.scholars];
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    audioEngine.playCardReorder();

    const updatedRun: ActiveRunState = {
      ...run,
      scholars: list,
    };
    persistState(phase, updatedRun, true);
    set({ run: updatedRun });
  },

  sellConsumable: (consumableIndex) => {
    const { run, phase } = get();
    if (!run || (phase !== 'shop' && phase !== 'playing')) return;
    const target = run.consumables[consumableIndex];
    if (!target) return;

    const value = getConsumableSellValue(target);
    audioEngine.playShopSell();
    const updatedRun: ActiveRunState = {
      ...run,
      currency: run.currency + value,
      consumables: run.consumables.filter((_, idx) => idx !== consumableIndex),
    };
    persistState(phase, updatedRun, true);
    set({
      run: updatedRun,
      itemToast: `Sold ${target.name} for +$${value}.`,
    });
  },

  useConsumable: (consumableIndex, targetCardId, replacementLetter) => {
    const { run, phase } = get();
    if (!run || (phase !== 'playing' && phase !== 'shop')) return;
    const item = run.consumables[consumableIndex];
    if (!item) return;

    const rng = SeededRNG.fromState(run.rngState);
    const result = applyConsumableEffect({
      consumable: item,
      targetCardId,
      replacementLetter,
      hand: run.hand,
      permanentDeck: run.permanentDeck,
      drawPile: run.drawPile,
      discardPile: run.discardPile,
      selectedCardIds: run.selectedCardIds,
      currentQuestion: phase === 'playing' ? run.currentQuestion : null,
      combinationLevels: run.combinationLevels,
      bossId: phase === 'playing' ? run.roundConfig.bossId : null,
      rng,
    });

    if (!result.ok) {
      set({ itemToast: result.message });
      return;
    }

    audioEngine.playItemUse();
    const remainingConsumables = run.consumables.filter(
      (_, idx) => idx !== consumableIndex
    );

    if (result.shouldReplaceQuestion && phase === 'playing') {
      const nonTempHand = result.hand.filter((c) => !c.isTemporary);
      const nextDiscardPile = [...result.discardPile, ...nonTempHand];
      const deal = dealQuestionAndHand({
        permanentDeck: result.permanentDeck,
        drawPile: result.drawPile,
        discardPile: nextDiscardPile,
        usedQuestionIds: run.usedQuestionIds,
        roundConfig: run.roundConfig,
        sortMode: run.sortMode,
        rngState: rng.getState(),
        bossId: run.roundConfig.bossId,
        excludeCategory: run.currentQuestion?.category ?? null,
      });
      const updatedRun: ActiveRunState = {
        ...run,
        rngState: deal.rngState,
        permanentDeck: result.permanentDeck,
        drawPile: deal.drawPile,
        discardPile: deal.discardPile,
        hand: deal.hand,
        selectedCardIds: [],
        combinationLevels: result.combinationLevels,
        consumables: remainingConsumables,
        currentQuestion: deal.question,
        usedQuestionIds: deal.usedQuestionIds,
        hintsUsedThisQuestion: false,
        revealedHint: null,
        revealedClue: null,
      };
      persistState(phase, updatedRun, true);
      set({
        run: updatedRun,
        itemToast: result.message,
      });
      return;
    }

    const updatedRun: ActiveRunState = {
      ...run,
      rngState: rng.getState(),
      permanentDeck: result.permanentDeck,
      hand: result.hand,
      drawPile: result.drawPile,
      discardPile: result.discardPile,
      selectedCardIds: result.selectedCardIds,
      combinationLevels: result.combinationLevels,
      consumables: remainingConsumables,
      hintsUsedThisQuestion:
        result.hintsUsedThisQuestion ?? run.hintsUsedThisQuestion,
      revealedHint: result.revealedHint ?? run.revealedHint,
      revealedClue: result.revealedClue ?? run.revealedClue,
    };
    persistState(phase, updatedRun, true);
    set({
      run: updatedRun,
      itemToast: result.message,
    });
  },

  clearItemToast: () => set({ itemToast: null }),

  recordTabSwitch: () => {
    const { run, phase } = get();
    if (!run || phase !== 'playing') return;

    const outcome = processTabSwitch(
      run.tabSwitchCount ?? 0,
      Boolean(run.entityAwakened),
      run.corruptionLevel ?? 0
    );

    let nextToast = get().itemToast;
    if (outcome.justAwakened) {
      audioEngine.playEntityAwaken();
      audioEngine.setMusicMode('proctor', outcome.nextCorruption);
    } else if (outcome.corruptionIncreased) {
      audioEngine.playCorruptionSpike(outcome.nextCorruption);
      audioEngine.setMusicMode('proctor', outcome.nextCorruption);
      const nextSecs = getEntityTimerSeconds(outcome.nextCorruption);
      const nextMult = getProctorScoreMultiplier(true, outcome.nextCorruption);
      nextToast = `CORRUPTION LV.${outcome.nextCorruption}/5 — Clock cut to ${nextSecs}s • Proctor Bonus ×${nextMult}`;
    }

    const updatedRun: ActiveRunState = {
      ...run,
      tabSwitchCount: outcome.nextCount,
      entityAwakened: outcome.awakened,
      entityJustAwakened: outcome.justAwakened || run.entityJustAwakened,
      corruptionLevel: outcome.nextCorruption,
    };
    persistState(phase, updatedRun);
    set({
      run: updatedRun,
      itemToast: nextToast,
    });
  },

  acknowledgeEntityAwakening: () => {
    const { run, phase } = get();
    if (!run || !run.entityJustAwakened) return;
    const updatedRun: ActiveRunState = {
      ...run,
      entityJustAwakened: false,
    };
    persistState(phase, updatedRun);
    set({ run: updatedRun });
  },

  acknowledgeBossEncounter: () => {
    const { run, phase } = get();
    if (!run || !run.bossJustRevealed) return;
    const updatedRun: ActiveRunState = {
      ...run,
      bossJustRevealed: false,
    };
    persistState(phase, updatedRun, true);
    set({ run: updatedRun });
  },

  expireQuestionTimer: () => {
    const { run, phase, stats } = get();
    const isBossClock = run?.roundConfig.bossId === 'the_clock';
    if (
      !run ||
      phase !== 'playing' ||
      (!run.entityAwakened && !isBossClock) ||
      !run.currentQuestion
    ) {
      return;
    }

    const entityTimer = run.entityAwakened
      ? getEntityTimerSeconds(run.corruptionLevel ?? 0)
      : 999;
    const bossTimer = isBossClock ? 20 : 999;
    const timerSeconds = Math.min(entityTimer, bossTimer);
    const result = createTimeoutScoringResult(
      run.currentQuestion,
      timerSeconds
    );
    audioEngine.playIncorrect();

    const penalty = run.roundConfig.bossId === 'the_professor' ? 2 : 1;
    const nextHands = Math.max(0, run.handsRemaining - penalty);
    const updatedScholars = run.scholars.map((s) =>
      s.condition === 'streak_scaling' ? { ...s, storedValue: 1 } : s
    );

    const cat = run.currentQuestion.category;
    const nextStats: RunStatistics = {
      ...stats,
      totalIncorrect: stats.totalIncorrect + 1,
      categoryTotal: {
        ...stats.categoryTotal,
        [cat]: (stats.categoryTotal[cat] ?? 0) + 1,
      },
    };
    saveStatistics(nextStats);

    const updatedRun: ActiveRunState = {
      ...run,
      handsRemaining: nextHands,
      streak: 0,
      questionsAnsweredInRun: run.questionsAnsweredInRun + 1,
      scholars: updatedScholars,
      selectedCardIds: [],
      lastPlayedCardIds: [],
      lastScoringResult: result,
    };

    persistState('scoring_feedback', updatedRun, true);
    set({
      phase: 'scoring_feedback',
      run: updatedRun,
      stats: nextStats,
    });
  },

  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial };
    audioEngine.setSettings(next.sfxVolume, next.muted, next.musicVolume);
    if (!next.muted && next.musicVolume > 0.001) {
      audioEngine.startAmbientMusic();
    }
    saveSettings(next);
    set({ settings: next });
  },

  dismissUnlock: (id) => {
    set({
      recentUnlocks: get().recentUnlocks.filter((u) => u.id !== id),
    });
  },

  resetAllProgress: () => {
    cancelPendingPersist();
    clearAllSavedData();
    set({
      hasSavedRun: false,
      stats: { ...DEFAULT_STATS },
      recentUnlocks: [],
    });
  },
}));
