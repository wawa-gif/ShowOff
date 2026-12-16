import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type BackdropMood,
  BroadcastBackdrop,
} from '@/components/atmosphere/BroadcastBackdrop';
import { UnlockToast } from '@/components/common/UnlockToast';
import { DeckSelectionScreen } from '@/screens/DeckSelection/DeckSelectionScreen';
import { GameplayScreen } from '@/screens/Gameplay/GameplayScreen';
import { MainMenuScreen } from '@/screens/MainMenu/MainMenuScreen';
import { RunEndScreen } from '@/screens/Results/RunEndScreen';
import { SettingsModal } from '@/screens/Settings/SettingsModal';
import { ShopScreen } from '@/screens/Shop/ShopScreen';
import { WardrobeModal } from '@/screens/Wardrobe/WardrobeModal';
import { useGameStore } from '@/stores/useGameStore';
import { resolveSeasonTheme } from '@/theme/seasonalThemes';
import { audioEngine } from '@/utilities/audioEngine';

export function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [shaking, setShaking] = useState(false);

  const phase = useGameStore((s) => s.phase);
  const run = useGameStore((s) => s.run);
  const hasSavedRun = useGameStore((s) => s.hasSavedRun);
  const settings = useGameStore((s) => s.settings);
  const stats = useGameStore((s) => s.stats);
  const recentUnlocks = useGameStore((s) => s.recentUnlocks);
  const itemToast = useGameStore((s) => s.itemToast);

  const goToMainMenu = useGameStore((s) => s.goToMainMenu);
  const goToDeckSelection = useGameStore((s) => s.goToDeckSelection);
  const startNewRun = useGameStore((s) => s.startNewRun);
  const resumeSavedRun = useGameStore((s) => s.resumeSavedRun);
  const toggleCardSelection = useGameStore((s) => s.toggleCardSelection);
  const selectFirstMatchingCardByChar = useGameStore(
    (s) => s.selectFirstMatchingCardByChar
  );
  const removeLastSelectedCard = useGameStore((s) => s.removeLastSelectedCard);
  const clearSelection = useGameStore((s) => s.clearSelection);
  const moveSelectedCard = useGameStore((s) => s.moveSelectedCard);
  const setHandSortMode = useGameStore((s) => s.setHandSortMode);
  const submitAnswer = useGameStore((s) => s.submitAnswer);
  const continueAfterScoring = useGameStore((s) => s.continueAfterScoring);
  const discardSelectedCards = useGameStore((s) => s.discardSelectedCards);
  const skipCurrentQuestion = useGameStore((s) => s.skipCurrentQuestion);
  const proceedToNextRound = useGameStore((s) => s.proceedToNextRound);
  const openShop = useGameStore((s) => s.openShop);
  const buyShopScholar = useGameStore((s) => s.buyShopScholar);
  const buyShopConsumable = useGameStore((s) => s.buyShopConsumable);
  const buyShopCard = useGameStore((s) => s.buyShopCard);
  const rerollShop = useGameStore((s) => s.rerollShop);
  const sellScholar = useGameStore((s) => s.sellScholar);
  const moveScholar = useGameStore((s) => s.moveScholar);
  const sellConsumable = useGameStore((s) => s.sellConsumable);
  const useConsumable = useGameStore((s) => s.useConsumable);
  const clearItemToast = useGameStore((s) => s.clearItemToast);
  const recordTabSwitch = useGameStore((s) => s.recordTabSwitch);
  const acknowledgeEntityAwakening = useGameStore(
    (s) => s.acknowledgeEntityAwakening
  );
  const acknowledgeBossEncounter = useGameStore(
    (s) => s.acknowledgeBossEncounter
  );
  const expireQuestionTimer = useGameStore((s) => s.expireQuestionTimer);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const dismissUnlock = useGameStore((s) => s.dismissUnlock);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);

  const activeSeasonTheme = useMemo(
    () => resolveSeasonTheme(settings.seasonTheme),
    [settings.seasonTheme]
  );

  const isInActiveRun =
    phase === 'playing' ||
    phase === 'scoring_feedback' ||
    phase === 'round_won' ||
    phase === 'shop';
  const entityActive = Boolean(isInActiveRun && run?.entityAwakened);
  const entityCorruption = run?.corruptionLevel ?? 0;

  useEffect(() => {
    const syncVisibilityAttr = () => {
      document.documentElement.dataset.tabHidden = document.hidden
        ? 'true'
        : 'false';
    };
    syncVisibilityAttr();
    document.addEventListener('visibilitychange', syncVisibilityAttr);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibilityAttr);
      delete document.documentElement.dataset.tabHidden;
    };
  }, []);

  useEffect(() => {
    audioEngine.setMusicMode(
      entityActive ? 'proctor' : 'ambient',
      entityCorruption
    );
  }, [entityActive, entityCorruption]);

  const lastScoringResult = run?.lastScoringResult;
  const currentRoundType = run?.roundConfig.roundType;

  const backdropMood: BackdropMood = useMemo(() => {
    if (phase === 'run_victory' || phase === 'round_won') return 'victory';
    if (phase === 'round_lost') return 'gameover';
    if (entityActive) return 'entity';
    if (phase === 'scoring_feedback' && lastScoringResult) {
      if (!lastScoringResult.isCorrect) return 'incorrect';
      if (lastScoringResult.finalScore >= 400) return 'high_score';
      return 'correct';
    }
    if (currentRoundType === 'final_exam') return 'boss';
    return 'idle';
  }, [phase, lastScoringResult, currentRoundType, entityActive]);

  const handleToggleMute = useCallback(() => {
    updateSettings({ muted: !settings.muted });
  }, [updateSettings, settings.muted]);

  const handleOpenSettings = useCallback(() => setSettingsOpen(true), []);
  const handleCloseSettings = useCallback(() => setSettingsOpen(false), []);
  const handleOpenWardrobe = useCallback(() => setWardrobeOpen(true), []);
  const handleCloseWardrobe = useCallback(() => setWardrobeOpen(false), []);
  const handleCompleteTutorial = useCallback(
    () => updateSettings({ tutorialCompleted: true }),
    [updateSettings]
  );
  const handleReplayTutorial = useCallback(
    () => updateSettings({ tutorialCompleted: false }),
    [updateSettings]
  );

  const handleHighScoreHit = useCallback(() => {
    if (!settings.screenShake || settings.reducedMotion) return;
    setShaking(true);
    window.setTimeout(() => setShaking(false), 380);
  }, [settings.screenShake, settings.reducedMotion]);

  const handleStartTutorial = useCallback(() => {
    updateSettings({ tutorialCompleted: false });
    if (hasSavedRun) {
      resumeSavedRun();
    } else {
      startNewRun('standard');
    }
  }, [updateSettings, hasSavedRun, resumeSavedRun, startNewRun]);

  return (
    <div
      data-season={activeSeasonTheme.id}
      data-entity={entityActive ? 'active' : undefined}
      data-corruption={entityActive ? String(entityCorruption) : undefined}
      className={`relative min-h-[100dvh] w-full overflow-x-clip text-[#F2E8D5] ${
        shaking ? 'screen-shake-active' : ''
      }`}
    >
      <BroadcastBackdrop
        mood={backdropMood}
        seasonTheme={activeSeasonTheme}
        settings={settings}
      />

      <div className="relative z-10">
        {phase === 'main_menu' && (
          <MainMenuScreen
            hasSavedRun={hasSavedRun}
            stats={stats}
            settings={settings}
            seasonTheme={activeSeasonTheme}
            onNewRun={goToDeckSelection}
            onContinueRun={resumeSavedRun}
            onStartTutorial={handleStartTutorial}
            onOpenSettings={handleOpenSettings}
            onOpenWardrobe={handleOpenWardrobe}
          />
        )}

        {phase === 'deck_select' && (
          <DeckSelectionScreen
            onBack={goToMainMenu}
            onStartRun={startNewRun}
          />
        )}

        {(phase === 'playing' ||
          phase === 'scoring_feedback' ||
          phase === 'round_won') &&
          run && (
            <GameplayScreen
              phase={phase}
              run={run}
              settings={settings}
              seasonTheme={activeSeasonTheme}
              isAppModalOpen={settingsOpen || wardrobeOpen}
              itemToast={itemToast}
              onClearItemToast={clearItemToast}
              onToggleCard={toggleCardSelection}
              onSelectByChar={selectFirstMatchingCardByChar}
              onRemoveLast={removeLastSelectedCard}
              onClearSelection={clearSelection}
              onMoveSelected={moveSelectedCard}
              onChangeSort={setHandSortMode}
              onSubmitAnswer={submitAnswer}
              onContinueAfterScoring={continueAfterScoring}
              onDiscard={discardSelectedCards}
              onSkipQuestion={skipCurrentQuestion}
              onEnterShop={openShop}
              onNextRound={proceedToNextRound}
              onUseConsumable={useConsumable}
              onSellScholar={sellScholar}
              onMoveScholar={moveScholar}
              onRecordTabSwitch={recordTabSwitch}
              onAcknowledgeEntity={acknowledgeEntityAwakening}
              onAcknowledgeBoss={acknowledgeBossEncounter}
              onExpireQuestionTimer={expireQuestionTimer}
              onToggleMute={handleToggleMute}
              onOpenSettings={handleOpenSettings}
              onOpenWardrobe={handleOpenWardrobe}
              onRestartRun={goToDeckSelection}
              onExitToMenu={goToMainMenu}
              onHighScoreHit={handleHighScoreHit}
              onCompleteTutorial={handleCompleteTutorial}
              onReplayTutorial={handleReplayTutorial}
            />
          )}

        {phase === 'shop' && run && (
          <ShopScreen
            run={run}
            settings={settings}
            seasonTheme={activeSeasonTheme}
            itemToast={itemToast}
            onClearItemToast={clearItemToast}
            onBuyScholar={buyShopScholar}
            onBuyConsumable={buyShopConsumable}
            onBuyCard={buyShopCard}
            onReroll={rerollShop}
            onSellScholar={sellScholar}
            onMoveScholar={moveScholar}
            onSellConsumable={sellConsumable}
            onUseConsumable={useConsumable}
            onProceedNextRound={proceedToNextRound}
            onExitToMenu={goToMainMenu}
          />
        )}

        {(phase === 'round_lost' || phase === 'run_victory') && run && (
          <RunEndScreen
            victory={phase === 'run_victory'}
            run={run}
            reducedMotion={settings.reducedMotion}
            onPlayAgain={goToDeckSelection}
            onMainMenu={goToMainMenu}
          />
        )}
      </div>

      <UnlockToast
        unlocks={recentUnlocks}
        reducedMotion={settings.reducedMotion}
        onOpenWardrobe={handleOpenWardrobe}
        onDismiss={dismissUnlock}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onUpdate={updateSettings}
        onResetProgress={resetAllProgress}
        onClose={handleCloseSettings}
      />

      <WardrobeModal
        open={wardrobeOpen}
        settings={settings}
        stats={stats}
        onSelectPlaymat={(id) => updateSettings({ equippedPlaymat: id })}
        onSelectCardSet={(id) => updateSettings({ equippedCardSet: id })}
        onClose={handleCloseWardrobe}
      />
    </div>
  );
}

export default App;
