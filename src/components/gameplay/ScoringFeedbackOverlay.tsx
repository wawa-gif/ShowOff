import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  AnswerCardView,
  type CardScoringBadge,
} from '@/components/cards/AnswerCardView';
import { getPlaymat } from '@/theme/cosmetics';
import { ANIMATION_SPEED_MS } from '@/theme/tokens';
import type {
  AnimationSpeed,
  AnswerCard,
  CardSetId,
  PlaymatId,
  ScoringResult,
  ScoringStep,
  TriviaQuestion,
} from '@/types/game';
import { audioEngine, type ScorePopKind } from '@/utilities/audioEngine';

interface ScoringFeedbackOverlayProps {
  result: ScoringResult;
  playedCards: AnswerCard[];
  question: TriviaQuestion;
  targetScore: number;
  roundScore: number;
  handsRemaining: number;
  playmatId: PlaymatId;
  cardSetId: CardSetId;
  reducedMotion: boolean;
  animationSpeed: AnimationSpeed;
  onHighScoreHit?: () => void;
  onContinue: () => void;
}

function getSoundKindForStep(step: ScoringStep): ScorePopKind {
  if (step.kind === 'combination') return 'combo';
  if (step.kind === 'final') return 'final';
  if (
    step.kind === 'card_enhancement' ||
    step.kind === 'scholar' ||
    step.kind === 'proctor'
  ) {
    return step.deltaMult || step.multiplyMult ? 'mult' : 'points';
  }
  return 'points';
}

function getBadgeForStep(step: ScoringStep): CardScoringBadge | null {
  if (step.deltaKnowledge) {
    return { text: `+${step.deltaKnowledge}`, tone: 'knowledge' };
  }
  if (step.deltaMult) {
    return { text: `+${step.deltaMult}×`, tone: 'mult' };
  }
  if (step.multiplyMult) {
    return { text: `×${step.multiplyMult}`, tone: 'mult' };
  }
  return null;
}

export function ScoringFeedbackOverlay({
  result,
  playedCards,
  question,
  targetScore,
  roundScore,
  handsRemaining,
  playmatId,
  cardSetId,
  reducedMotion,
  animationSpeed,
  onHighScoreHit,
  onContinue,
}: ScoringFeedbackOverlayProps) {
  const playmat = getPlaymat(playmatId);
  const stepMs = reducedMotion ? 0 : ANIMATION_SPEED_MS[animationSpeed];
  const [visibleCount, setVisibleCount] = useState(
    stepMs === 0 ? result.steps.length : 1
  );

  useEffect(() => {
    if (stepMs === 0) {
      setVisibleCount(result.steps.length);
      if (result.isCorrect) {
        audioEngine.playCardScorePop(0, 'final');
        if (result.finalScore >= 400) onHighScoreHit?.();
      }
      return;
    }

    setVisibleCount(1);
    if (result.steps.length <= 1) return;

    let current = 1;
    let pointTick = 0;

    const timer = window.setInterval(() => {
      current += 1;
      setVisibleCount(current);

      const step = result.steps[current - 1];
      if (result.isCorrect && step) {
        const popKind = getSoundKindForStep(step);
        audioEngine.playCardScorePop(pointTick, popKind);
        if (popKind === 'points') pointTick += 1;
        if (popKind === 'final' && result.finalScore >= 400) {
          onHighScoreHit?.();
        }
      }

      if (current >= result.steps.length) {
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [result, stepMs, onHighScoreHit]);

  const roundCleared = roundScore >= targetScore;
  const outOfHands = !roundCleared && handsRemaining <= 0;

  const ctaLabel = roundCleared
    ? 'Claim Round Reward'
    : outOfHands
      ? 'View Final Results'
      : 'Next Question';

  const currentStep =
    result.steps[Math.min(visibleCount - 1, result.steps.length - 1)] ??
    result.steps[0];
  const activeCardId = currentStep?.cardId;
  const activeCardBadge = currentStep ? getBadgeForStep(currentStep) : null;
  const isSequenceFinished = visibleCount >= result.steps.length;

  const liveTally = !result.isCorrect
    ? 0
    : isSequenceFinished
      ? result.finalScore
      : Math.round(
          (currentStep?.knowledgeTotal ?? 0) *
            (currentStep?.multiplierTotal ?? 1)
        );

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="broadcast-panel flex-1 rounded-[8px] p-3.5 sm:p-6"
    >
      {/* Result Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--season-panel-border)] pb-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {result.isCorrect ? (
            <CheckCircle2 className="h-7 w-7 sm:h-8 sm:w-8 text-[#65D6A6]" />
          ) : (
            <XCircle className="h-7 w-7 sm:h-8 sm:w-8 text-[#EF6461]" />
          )}
          <div>
            <h2
              className={`font-marquee text-2xl sm:text-4xl leading-none uppercase ${
                result.isCorrect ? 'text-[#65D6A6]' : 'text-[#EF6461]'
              }`}
            >
              {result.isCorrect ? 'CORRECT!' : 'INCORRECT'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#D8CEE8]">
              Played{' '}
              <span className="font-mono-num font-bold text-[#F2E8D5]">
                {result.submittedAnswer || '—'}
              </span>{' '}
              • Answer:{' '}
              <span className="font-mono-num font-bold text-[#F5C451]">
                {result.canonicalAnswer}
              </span>
            </p>
          </div>
        </div>

        {/* Live Final Score Badge */}
        <motion.div
          key={isSequenceFinished ? 'final' : visibleCount}
          animate={
            !reducedMotion && isSequenceFinished && result.isCorrect
              ? { scale: [1, 1.12, 1] }
              : undefined
          }
          transition={{ type: 'spring', stiffness: 460, damping: 18 }}
          className="broadcast-screen rounded-[4px] border-[#F5C451]/60 px-4 py-2 text-right"
        >
          <div className="font-mono-num text-[10px] font-semibold tracking-widest uppercase text-[#B8AED1]">
            {isSequenceFinished || !result.isCorrect
              ? 'Points Awarded'
              : 'Tallying Signal'}
          </div>
          <div className="font-marquee text-3xl sm:text-4xl leading-none text-[#F5C451]">
            +{liveTally.toLocaleString()}
          </div>
        </motion.div>
      </div>

      {/* Played Cards Showcase on Equipped Playmat Felt with Balatro Pop Cascade */}
      {playedCards.length > 0 && (
        <div
          className={`${playmat.feltClass} mt-4 flex flex-wrap items-end justify-center gap-1.5 sm:gap-2 rounded-[6px] px-3 pt-7 pb-3`}
        >
          {playedCards.map((card, idx) => {
            const isScoringNow = result.isCorrect && activeCardId === card.id;
            const mid = (playedCards.length - 1) / 2;
            const tilt = Number(((idx - mid) * 2).toFixed(2));

            return (
              <AnswerCardView
                key={card.id}
                card={card}
                cardSetId={cardSetId}
                compact
                disabled
                fanRotate={tilt}
                zIndex={isScoringNow ? 40 : idx + 1}
                dealIndex={0}
                scoringActive={isScoringNow}
                scoringBadge={isScoringNow ? activeCardBadge : null}
                reducedMotion={reducedMotion}
              />
            );
          })}
        </div>
      )}

      {/* Animated Scoring Cascade */}
      {result.isCorrect && (
        <div className="mt-4 space-y-3">
          <div className="broadcast-screen flex flex-wrap items-center justify-between gap-2 rounded-[4px] px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <motion.span
                key={`k_${currentStep?.knowledgeTotal}`}
                initial={reducedMotion ? false : { scale: 1.15 }}
                animate={{ scale: 1 }}
                className="font-marquee text-2xl leading-none text-[#55DDE0]"
              >
                {currentStep?.knowledgeTotal ?? 0} PTS
              </motion.span>
              <span className="font-marquee text-xl text-[#F5C451]">×</span>
              <motion.span
                key={`m_${currentStep?.multiplierTotal}`}
                initial={reducedMotion ? false : { scale: 1.18 }}
                animate={{ scale: 1 }}
                className="font-marquee text-2xl leading-none text-[#EF6461]"
              >
                {currentStep?.multiplierTotal ?? 1}×
              </motion.span>
            </div>
            {result.bestCombination && (
              <span className="flex items-center gap-1.5 rounded-[3px] border border-[#F5C451]/60 bg-[#292039] px-2.5 py-0.5 font-pixel text-xs font-bold uppercase text-[#F5C451]">
                <Sparkles className="h-3.5 w-3.5 text-[#9B6DFF]" />
                {result.isSynergyCombo &&
                result.bestTriviaCombination &&
                result.bestPokerCombination
                  ? `${result.bestTriviaCombination.name} (${result.bestTriviaCombination.multiplier}×) × ${result.bestPokerCombination.name} (${result.bestPokerCombination.multiplier}×) = ${result.baseMultiplier}×`
                  : `${result.bestCombination.name} (${result.baseMultiplier}×)`}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {result.steps.slice(0, visibleCount).map((step) => (
              <motion.div
                key={step.id}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.88, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className={`rounded-[3px] border px-2.5 py-1.5 text-xs ${
                  step.kind === 'proctor'
                    ? 'border-[#EF4444] bg-[#2D070C]'
                    : step.id === currentStep?.id
                      ? 'border-[#55DDE0] bg-[#1C2A3D]'
                      : 'border-[#413363] bg-[#101521]'
                }`}
              >
                <div
                  className={`font-semibold ${
                    step.kind === 'proctor' ? 'text-[#FEE2E2]' : 'text-[#F2E8D5]'
                  }`}
                >
                  {step.label}
                </div>
                {step.detail && (
                  <div
                    className={`font-mono-num text-[11px] ${
                      step.kind === 'proctor' ? 'text-[#F5C451]' : 'text-[#55DDE0]'
                    }`}
                  >
                    {step.detail}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Trivia Explanation */}
      <div className="mt-4 rounded-[4px] border border-[#413363] bg-[#101521] p-3.5 text-sm">
        <div className="font-mono-num text-[11px] font-bold tracking-wider uppercase text-[#55DDE0]">
          Show Archive Notes
        </div>
        <p className="mt-1 text-[#F2E8D5]/90 leading-relaxed">
          {question.explanation}
        </p>
        <p className="mt-1 font-mono-num text-[11px] text-[#B8AED1]">
          Source: {question.source}
        </p>
      </div>

      {/* Continue Action */}
      <div className="mt-4 sm:mt-5 flex items-center justify-end">
        <button
          type="button"
          onClick={onContinue}
          className="arcade-btn touch-manipulation-safe w-full sm:w-auto rounded-[4px] border-2 border-[#F5C451] bg-[#F5C451] px-6 py-3 sm:py-2.5 font-pixel text-sm sm:text-base font-bold tracking-wider uppercase text-[#171326] shadow-[0_4px_0_#946809] hover:brightness-105 cursor-pointer"
        >
          {ctaLabel} (Enter)
        </button>
      </div>
    </motion.div>
  );
}
