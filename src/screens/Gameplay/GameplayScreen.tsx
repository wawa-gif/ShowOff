import {
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Home,
  Palette,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScholarCardView } from '@/components/cards/ScholarCardView';
import { Modal } from '@/components/common/Modal';
import { AnswerTray } from '@/components/gameplay/AnswerTray';
import { BossEncounterOverlay } from '@/components/gameplay/BossEncounterOverlay';
import { EntityAwakenOverlay } from '@/components/gameplay/DealerEntity';
import { DeckInspectorModal } from '@/components/gameplay/DeckInspectorModal';
import { HandDock } from '@/components/gameplay/HandDock';
import { MobileHudBar } from '@/components/gameplay/MobileHudBar';
import { QuestionDisplay } from '@/components/gameplay/QuestionDisplay';
import { ScoreboardPanel } from '@/components/gameplay/ScoreboardPanel';
import { ScoringFeedbackOverlay } from '@/components/gameplay/ScoringFeedbackOverlay';
import { StageHeader } from '@/components/gameplay/StageHeader';
import { UseConsumableModal } from '@/components/gameplay/UseConsumableModal';
import { InteractiveTutorial } from '@/components/tutorial/InteractiveTutorial';
import { BOSS_CLOCK_TIMER_SECONDS, getBossById } from '@/engine/bossEngine';
import { isVowelCard } from '@/engine/cardEngine';
import { detectCombinations } from '@/engine/combinationEngine';
import { getEntityTimerSeconds } from '@/engine/entityEngine';
import { RoundTransitionModal } from '@/screens/Results/RoundTransitionModal';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type {
  ActiveRunState,
  AnswerCard,
  ConsumableCard,
  GameSettings,
  HandSortMode,
  RunPhase,
} from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';

interface GameplayScreenProps {
  phase: RunPhase;
  run: ActiveRunState;
  settings: GameSettings;
  seasonTheme: SeasonThemeConfig;
  isAppModalOpen?: boolean;
  itemToast: string | null;
  onClearItemToast: () => void;
  onToggleCard: (cardId: string) => void;
  onSelectByChar: (char: string) => boolean;
  onRemoveLast: () => void;
  onClearSelection: () => void;
  onMoveSelected: (fromIndex: number, toIndex: number) => void;
  onChangeSort: (mode: HandSortMode) => void;
  onSubmitAnswer: () => void;
  onContinueAfterScoring: () => void;
  onDiscard: () => void;
  onSkipQuestion: () => void;
  onEnterShop: () => void;
  onNextRound: () => void;
  onUseConsumable: (
    index: number,
    targetCardId?: string,
    replacementLetter?: string
  ) => void;
  onSellScholar: (index: number) => void;
  onMoveScholar: (fromIndex: number, toIndex: number) => void;
  onRecordTabSwitch: () => void;
  onAcknowledgeEntity: () => void;
  onAcknowledgeBoss: () => void;
  onExpireQuestionTimer: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenWardrobe: () => void;
  onRestartRun: () => void;
  onExitToMenu: () => void;
  onHighScoreHit?: () => void;
  onCompleteTutorial: () => void;
  onReplayTutorial: () => void;
}

export function GameplayScreen({
  phase,
  run,
  settings,
  seasonTheme,
  isAppModalOpen = false,
  itemToast,
  onClearItemToast,
  onToggleCard,
  onSelectByChar,
  onRemoveLast,
  onClearSelection,
  onMoveSelected,
  onChangeSort,
  onSubmitAnswer,
  onContinueAfterScoring,
  onDiscard,
  onSkipQuestion,
  onEnterShop,
  onNextRound,
  onUseConsumable,
  onSellScholar,
  onMoveScholar,
  onRecordTabSwitch,
  onAcknowledgeEntity,
  onAcknowledgeBoss,
  onExpireQuestionTimer,
  onToggleMute,
  onOpenSettings,
  onOpenWardrobe,
  onRestartRun,
  onExitToMenu,
  onHighScoreHit,
  onCompleteTutorial,
  onReplayTutorial,
}: GameplayScreenProps) {
  const [deckModalOpen, setDeckModalOpen] = useState(false);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pendingItemIndex, setPendingItemIndex] = useState<number | null>(null);
  const [inspectedScholarIndex, setInspectedScholarIndex] = useState<
    number | null
  >(null);
  const corruptionLevel = run.corruptionLevel ?? 0;
  const isClockBoss = run.roundConfig.bossId === 'the_clock';
  const activeBoss = getBossById(run.roundConfig.bossId);
  const entityTimerMax = getEntityTimerSeconds(corruptionLevel);
  const activeTimerMax =
    run.entityAwakened && isClockBoss
      ? Math.min(entityTimerMax, BOSS_CLOCK_TIMER_SECONDS)
      : isClockBoss
        ? BOSS_CLOCK_TIMER_SECONDS
        : entityTimerMax;
  const timerActive = Boolean(run.entityAwakened || isClockBoss);
  const [secondsLeft, setSecondsLeft] = useState(activeTimerMax);

  const leftTabAtRef = useRef<number | null>(null);
  const lastTabCountedAtRef = useRef<number>(0);
  const expiredKeyRef = useRef<string | null>(null);

  const consumables = run.consumables ?? [];
  const pendingItem: ConsumableCard | null =
    pendingItemIndex !== null ? consumables[pendingItemIndex] ?? null : null;
  const inspectedScholar =
    inspectedScholarIndex !== null
      ? run.scholars[inspectedScholarIndex] ?? null
      : null;

  const selectedCards = useMemo(() => {
    const map = new Map(run.hand.map((c) => [c.id, c]));
    return run.selectedCardIds
      .map((id) => map.get(id))
      .filter((c): c is AnswerCard => Boolean(c));
  }, [run.hand, run.selectedCardIds]);

  const playedCards = useMemo(() => {
    const ids = run.lastPlayedCardIds ?? [];
    if (ids.length === 0) return [];
    const map = new Map(run.hand.map((c) => [c.id, c]));
    return ids
      .map((id) => map.get(id))
      .filter((c): c is AnswerCard => Boolean(c));
  }, [run.hand, run.lastPlayedCardIds]);

  const comboPreview = useMemo(
    () =>
      detectCombinations(selectedCards, {
        handSize: run.hand.length,
        hintsUsed: run.hintsUsedThisQuestion,
        combinationLevels: run.combinationLevels,
      }),
    [selectedCards, run.hand.length, run.hintsUsedThisQuestion, run.combinationLevels]
  );

  const previewKnowledge = useMemo(() => {
    if (selectedCards.length === 0 || !run.currentQuestion) return 0;
    const vowelsZero = run.roundConfig.bossId === 'the_linguist';
    const cardPts = selectedCards.reduce(
      (sum, c) => sum + (vowelsZero && isVowelCard(c) ? 0 : c.points),
      0
    );
    return run.currentQuestion.basePoints + cardPts;
  }, [selectedCards, run.currentQuestion, run.roundConfig.bossId]);

  // Keyboard interaction for fast card construction
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        deckModalOpen ||
        pauseModalOpen ||
        pendingItem !== null ||
        inspectedScholar !== null ||
        run.entityJustAwakened ||
        run.bossJustRevealed
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (phase === 'scoring_feedback') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onContinueAfterScoring();
        }
        return;
      }

      if (phase !== 'playing') return;

      if (e.key === 'Enter') {
        if (run.selectedCardIds.length > 0 && run.handsRemaining > 0) {
          e.preventDefault();
          onSubmitAnswer();
        }
        return;
      }

      if (e.key === 'Backspace') {
        if (run.selectedCardIds.length > 0) {
          e.preventDefault();
          onRemoveLast();
        }
        return;
      }

      if (e.key === 'Escape') {
        onClearSelection();
        return;
      }

      if (/^[a-zA-Z0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        onSelectByChar(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    phase,
    deckModalOpen,
    pauseModalOpen,
    pendingItem,
    inspectedScholar,
    run.entityJustAwakened,
    run.bossJustRevealed,
    run.selectedCardIds.length,
    run.handsRemaining,
    onSelectByChar,
    onRemoveLast,
    onClearSelection,
    onSubmitAnswer,
    onContinueAfterScoring,
  ]);

  // Tab-switch & window-blur anomaly detection for The Proctor
  // Defer onRecordTabSwitch slightly on return so Chromium paints the restored tab before mutating state/DOM/audio.
  useEffect(() => {
    if (phase !== 'playing') {
      leftTabAtRef.current = null;
      return;
    }

    let rafId: number | null = null;
    let timerId: number | null = null;

    const clearPendingReturn = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const markDeparture = () => {
      clearPendingReturn();
      if (leftTabAtRef.current === null) {
        leftTabAtRef.current = Date.now();
      }
    };

    const markReturn = () => {
      const leftAt = leftTabAtRef.current;
      if (leftAt === null) return;
      leftTabAtRef.current = null;
      const now = Date.now();
      if (now - leftAt >= 350 && now - lastTabCountedAtRef.current >= 1200) {
        lastTabCountedAtRef.current = now;
        clearPendingReturn();
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          timerId = window.setTimeout(() => {
            timerId = null;
            onRecordTabSwitch();
          }, 80);
        });
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        markDeparture();
      } else if (document.visibilityState === 'visible') {
        markReturn();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', markDeparture);
    window.addEventListener('focus', markReturn);
    return () => {
      clearPendingReturn();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', markDeparture);
      window.removeEventListener('focus', markReturn);
    };
  }, [phase, onRecordTabSwitch]);

  // Reset countdown whenever question changes, entity awakens, or boss clock starts
  useEffect(() => {
    setSecondsLeft(activeTimerMax);
    expiredKeyRef.current = null;
  }, [
    run.currentQuestion?.id,
    run.entityAwakened,
    isClockBoss,
    run.handsRemaining,
  ]);

  // Immediately tighten active countdown if Corruption escalates mid-question
  useEffect(() => {
    setSecondsLeft((prev) => Math.min(prev, activeTimerMax));
  }, [activeTimerMax]);

  // Per-question countdown timer (when Proctor is awakened or The Clock boss is active)
  useEffect(() => {
    if (
      !timerActive ||
      phase !== 'playing' ||
      run.entityJustAwakened ||
      run.bossJustRevealed ||
      deckModalOpen ||
      pauseModalOpen ||
      pendingItem !== null ||
      inspectedScholar !== null ||
      isAppModalOpen
    ) {
      return;
    }

    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setSecondsLeft((prev) => {
        if (prev <= 1) return 0;
        const next = prev - 1;
        if (next <= 10) {
          audioEngine.playEntityTick(next);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [
    timerActive,
    run.entityJustAwakened,
    run.bossJustRevealed,
    phase,
    deckModalOpen,
    pauseModalOpen,
    pendingItem,
    inspectedScholar,
    isAppModalOpen,
  ]);

  // Claim hand once countdown reaches zero
  useEffect(() => {
    if (!timerActive || phase !== 'playing' || !run.currentQuestion) {
      return;
    }
    if (secondsLeft > 0) return;

    const key = `${run.currentQuestion.id}_${run.handsRemaining}`;
    if (expiredKeyRef.current === key) return;
    expiredKeyRef.current = key;
    onExpireQuestionTimer();
  }, [
    secondsLeft,
    timerActive,
    phase,
    run.currentQuestion,
    run.handsRemaining,
    onExpireQuestionTimer,
  ]);

  const handleOpenPause = useCallback(() => setPauseModalOpen(true), []);
  const handleInspectDeck = useCallback(() => setDeckModalOpen(true), []);
  const handleClickScholar = useCallback(
    (idx: number) => setInspectedScholarIndex(idx),
    []
  );
  const handleUseConsumableClick = useCallback(
    (idx: number) => {
      if (phase !== 'playing') return;
      const item = consumables[idx];
      if (!item) return;
      if (item.requiresTargetCard) {
        setPendingItemIndex(idx);
        return;
      }
      onUseConsumable(idx);
    },
    [phase, consumables, onUseConsumable]
  );

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[1680px] flex-col lg:flex-row gap-2.5 sm:gap-3.5 lg:gap-4 p-2 sm:p-4 safe-pb">
      {/* Compact Mobile/Tablet Studio HUD */}
      <MobileHudBar
        run={run}
        previewKnowledge={previewKnowledge}
        previewMultiplier={comboPreview.combinedMultiplier}
        previewCombo={comboPreview.best}
        previewAllCombos={comboPreview.all}
        settings={settings}
        seasonTheme={seasonTheme}
        onToggleMute={onToggleMute}
        onOpenSettings={onOpenSettings}
        onOpenPause={handleOpenPause}
      />

      {/* Desktop Left Scoreboard Panel */}
      <ScoreboardPanel
        run={run}
        previewKnowledge={previewKnowledge}
        previewMultiplier={comboPreview.combinedMultiplier}
        previewCombo={comboPreview.best}
        previewAllCombos={comboPreview.all}
        settings={settings}
        seasonTheme={seasonTheme}
        onToggleMute={onToggleMute}
        onOpenSettings={onOpenSettings}
        onOpenPause={handleOpenPause}
      />

      {/* Right Main Stage */}
      <main className="flex flex-1 flex-col gap-2 sm:gap-3.5 min-w-0">
        <StageHeader
          run={run}
          seasonTheme={seasonTheme}
          reducedMotion={settings.reducedMotion}
          onInspectDeck={handleInspectDeck}
          onClickScholar={handleClickScholar}
          onUseConsumable={handleUseConsumableClick}
        />

        {itemToast && (
          <div className="flex items-center justify-between gap-2 rounded-[5px] border border-[#55DDE0]/70 bg-[#102536]/95 px-3.5 py-2 text-xs font-mono-num text-[#F2E8D5]">
            <span className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#55DDE0]" />
              {itemToast}
            </span>
            <button
              type="button"
              onClick={onClearItemToast}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[#B8AED1] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {run.currentQuestion && (
          <QuestionDisplay
            question={run.currentQuestion}
            questionNumber={Math.max(1, run.usedQuestionIds.length)}
            streak={run.streak}
            skipsRemaining={run.skipsRemaining}
            canSkip={phase === 'playing'}
            revealedHint={run.revealedHint}
            revealedClue={run.revealedClue}
            entityAwakened={Boolean(run.entityAwakened)}
            entitySecondsLeft={secondsLeft}
            entityTimerMax={activeTimerMax}
            corruptionLevel={corruptionLevel}
            activeBoss={activeBoss}
            clockActive={isClockBoss}
            reducedMotion={settings.reducedMotion}
            onSkipQuestion={onSkipQuestion}
          />
        )}

        {phase === 'scoring_feedback' &&
        run.lastScoringResult &&
        run.currentQuestion ? (
          <ScoringFeedbackOverlay
            result={run.lastScoringResult}
            playedCards={playedCards}
            question={run.currentQuestion}
            targetScore={run.roundConfig.targetScore}
            roundScore={run.roundScore}
            handsRemaining={run.handsRemaining}
            playmatId={settings.equippedPlaymat}
            cardSetId={settings.equippedCardSet}
            reducedMotion={settings.reducedMotion}
            animationSpeed={settings.animationSpeed}
            onHighScoreHit={onHighScoreHit}
            onContinue={onContinueAfterScoring}
          />
        ) : (
          <AnswerTray
            selectedCards={selectedCards}
            bestCombination={comboPreview.best}
            bestPoker={comboPreview.bestPoker}
            bestTrivia={comboPreview.bestTrivia}
            isSynergy={comboPreview.isSynergy}
            combinedMultiplier={comboPreview.combinedMultiplier}
            allCombinations={comboPreview.all}
            playmatId={settings.equippedPlaymat}
            cardSetId={settings.equippedCardSet}
            reducedMotion={settings.reducedMotion}
            entityAwakened={Boolean(run.entityAwakened)}
            entitySecondsLeft={secondsLeft}
            tabSwitchCount={run.tabSwitchCount ?? 0}
            corruptionLevel={corruptionLevel}
            onRemoveCard={onToggleCard}
            onMoveCard={onMoveSelected}
          />
        )}

        <HandDock
          hand={run.hand}
          selectedCardIds={run.selectedCardIds}
          handsRemaining={run.handsRemaining}
          discardsRemaining={run.discardsRemaining}
          skipsRemaining={run.skipsRemaining}
          sortMode={run.sortMode}
          playmatId={settings.equippedPlaymat}
          cardSetId={settings.equippedCardSet}
          disabled={phase !== 'playing'}
          reducedMotion={settings.reducedMotion}
          entityAwakened={Boolean(run.entityAwakened)}
          corruptionLevel={corruptionLevel}
          onToggleCard={onToggleCard}
          onSubmitAnswer={onSubmitAnswer}
          onDiscard={onDiscard}
          onClear={onClearSelection}
          onSkipQuestion={onSkipQuestion}
          onChangeSort={onChangeSort}
          onInspectDeck={handleInspectDeck}
          onOpenWardrobe={onOpenWardrobe}
        />
      </main>

      {/* Modals */}
      <DeckInspectorModal
        open={deckModalOpen}
        run={run}
        onClose={() => setDeckModalOpen(false)}
      />

      <RoundTransitionModal
        open={phase === 'round_won'}
        run={run}
        onEnterShop={onEnterShop}
        onNextRound={onNextRound}
      />

      <UseConsumableModal
        open={Boolean(pendingItem)}
        consumable={pendingItem}
        candidateCards={run.hand}
        initialSelectedCardIds={run.selectedCardIds}
        cardSetId={settings.equippedCardSet}
        reducedMotion={settings.reducedMotion}
        onConfirm={(targetCardId, replacementLetter) => {
          if (pendingItemIndex !== null) {
            onUseConsumable(pendingItemIndex, targetCardId, replacementLetter);
          }
          setPendingItemIndex(null);
        }}
        onClose={() => setPendingItemIndex(null)}
      />

      <Modal
        open={inspectedScholar !== null}
        onClose={() => setInspectedScholarIndex(null)}
        title={inspectedScholar?.name ?? 'Scholar'}
        subtitle="Manage Scholar position or sell for currency"
        maxWidthClass="max-w-sm"
      >
        {inspectedScholar && inspectedScholarIndex !== null && (
          <div className="space-y-4">
            <ScholarCardView
              scholar={inspectedScholar}
              reducedMotion={settings.reducedMotion}
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={inspectedScholarIndex === 0}
                  onClick={() => {
                    onMoveScholar(
                      inspectedScholarIndex,
                      inspectedScholarIndex - 1
                    );
                    setInspectedScholarIndex(inspectedScholarIndex - 1);
                  }}
                  aria-label="Move Scholar left"
                  className="seasonal-well-cell flex items-center gap-1 rounded-[4px] px-2.5 py-2 font-mono-num text-xs font-bold text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Left
                </button>
                <button
                  type="button"
                  disabled={inspectedScholarIndex >= run.scholars.length - 1}
                  onClick={() => {
                    onMoveScholar(
                      inspectedScholarIndex,
                      inspectedScholarIndex + 1
                    );
                    setInspectedScholarIndex(inspectedScholarIndex + 1);
                  }}
                  aria-label="Move Scholar right"
                  className="seasonal-well-cell flex items-center gap-1 rounded-[4px] px-2.5 py-2 font-mono-num text-xs font-bold text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  Right
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSellScholar(inspectedScholarIndex);
                  setInspectedScholarIndex(null);
                }}
                className="rounded-[4px] border-2 border-[#EF6461] bg-[#2D1016] px-3 py-2 font-pixel text-xs font-bold uppercase text-[#F5C451] hover:bg-[#4A1721] cursor-pointer"
              >
                Sell +${inspectedScholar.sellValue}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        title="Show Paused"
        subtitle={`Ante ${run.ante} • ${run.roundConfig.title}`}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setPauseModalOpen(false)}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border-2 border-[#65D6A6] bg-[#65D6A6] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#0E291F] cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Resume Show
          </button>
          <button
            type="button"
            onClick={() => {
              setPauseModalOpen(false);
              onOpenWardrobe();
            }}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#9B6DFF]/60 bg-[#23193E] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#C8AEFF] cursor-pointer"
          >
            <Palette className="h-4 w-4" />
            Playmats &amp; Card Sets
          </button>
          <button
            type="button"
            onClick={() => {
              setPauseModalOpen(false);
              onReplayTutorial();
            }}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#55DDE0]/60 bg-[#142333] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#55DDE0] cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            Replay Tutorial
          </button>
          <button
            type="button"
            onClick={() => {
              setPauseModalOpen(false);
              onRestartRun();
            }}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#F5C451]/60 bg-[#292039] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#F5C451] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Restart New Run
          </button>
          <button
            type="button"
            onClick={() => {
              setPauseModalOpen(false);
              onExitToMenu();
            }}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#413363] bg-[#101521] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#F2E8D5] cursor-pointer"
          >
            <Home className="h-4 w-4" />
            Save &amp; Main Menu
          </button>
        </div>
      </Modal>

      <InteractiveTutorial
        open={
          !settings.tutorialCompleted &&
          phase === 'playing' &&
          !deckModalOpen &&
          !pauseModalOpen &&
          !pendingItem &&
          !inspectedScholar &&
          !run.entityJustAwakened &&
          !run.bossJustRevealed
        }
        selectedCount={run.selectedCardIds.length}
        reducedMotion={settings.reducedMotion}
        onComplete={onCompleteTutorial}
      />

      <BossEncounterOverlay
        open={Boolean(run.bossJustRevealed)}
        boss={activeBoss}
        ante={run.ante}
        targetScore={run.roundConfig.targetScore}
        reducedMotion={settings.reducedMotion}
        onAcknowledge={onAcknowledgeBoss}
      />

      <EntityAwakenOverlay
        open={Boolean(run.entityJustAwakened)}
        tabSwitchCount={run.tabSwitchCount ?? 5}
        timerSeconds={entityTimerMax}
        onAcknowledge={onAcknowledgeEntity}
      />
    </div>
  );
}
