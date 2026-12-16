import balance from '@/data/balance.json';
import type {
  AnswerCard,
  CombinationType,
  ScholarCard,
  ScoringResult,
  ScoringStep,
  TriviaQuestion,
} from '@/types/game';
import { validateAnswer } from './answerValidator';
import { getCardEffectiveValue, isVowelCard } from './cardEngine';
import { detectCombinations } from './combinationEngine';
import { SeededRNG } from './randomEngine';

export interface EvaluateScoreParams {
  selectedCards: readonly AnswerCard[];
  question: TriviaQuestion;
  handSize: number;
  hintsUsed?: boolean;
  combinationLevels?: Partial<Record<CombinationType, number>>;
  scholars?: readonly ScholarCard[];
  bonusQuestionPoints?: number;
  handsRemainingBeforePlay?: number;
  discardsRemaining?: number;
  enhancedCardsInDeck?: number;
  proctorMultiplier?: number;
  proctorCorruptionLevel?: number;
  bossId?: string | null;
  disabledScholarId?: string | null;
  rng?: SeededRNG;
}

/**
 * Deterministic Balatro-inspired scoring engine.
 * Evaluation order:
 * 1. Answer validation (0 points on miss)
 * 2. Base question points
 * 3. Individual card activation (base points + enhancements + retriggers)
 * 4. Highest Answer Combination multiplier
 * 5. Passive Scholar modifiers
 * 6. Final score = round(knowledgePoints * multiplier)
 */
export function evaluateAnswerScore({
  selectedCards,
  question,
  handSize,
  hintsUsed = false,
  combinationLevels,
  scholars = [],
  bonusQuestionPoints = 0,
  handsRemainingBeforePlay = 1,
  discardsRemaining = 0,
  enhancedCardsInDeck = 0,
  proctorMultiplier = 1,
  proctorCorruptionLevel = 0,
  bossId = null,
  disabledScholarId = null,
  rng,
}: EvaluateScoreParams): ScoringResult {
  const activeScholars = disabledScholarId
    ? scholars.filter((s) => s.id !== disabledScholarId)
    : scholars;
  const validation = validateAnswer(selectedCards, question);
  const comboEval = detectCombinations(selectedCards, {
    handSize,
    hintsUsed,
    combinationLevels,
  });

  const steps: ScoringStep[] = [];
  const brokenCardIds: string[] = [];
  let currencyEarned = 0;

  if (!validation.isValid) {
    steps.push({
      id: 'step_validation',
      kind: 'validation',
      label: 'Incorrect Answer',
      detail: `Submitted "${validation.submittedNormalized || '—'}" (Expected ${question.answer})`,
      knowledgeTotal: 0,
      multiplierTotal: 0,
    });

    return {
      isCorrect: false,
      submittedAnswer: validation.submittedNormalized,
      canonicalAnswer: question.answer,
      baseQuestionPoints: 0,
      cardPointsTotal: 0,
      knowledgePoints: 0,
      baseMultiplier: 0,
      finalMultiplier: 0,
      finalScore: 0,
      bestCombination: comboEval.best,
      bestPokerCombination: comboEval.bestPoker,
      bestTriviaCombination: comboEval.bestTrivia,
      isSynergyCombo: comboEval.isSynergy,
      allCombinations: comboEval.all,
      steps,
      brokenCardIds,
      currencyEarned: 0,
    };
  }

  let knowledgePoints = 0;
  let multiplier = 1;

  // 1. Validation confirmed
  steps.push({
    id: 'step_validation',
    kind: 'validation',
    label: 'Answer Verified',
    detail: `"${validation.submittedNormalized}" matched!`,
    knowledgeTotal: knowledgePoints,
    multiplierTotal: multiplier,
  });

  // 2. Base Question Points
  const baseQ = question.basePoints + bonusQuestionPoints;
  knowledgePoints += baseQ;
  steps.push({
    id: 'step_base_q',
    kind: 'base_question',
    label: `${question.difficulty.toUpperCase()} Question`,
    detail: `+${baseQ} Knowledge`,
    deltaKnowledge: baseQ,
    knowledgeTotal: knowledgePoints,
    multiplierTotal: multiplier,
  });

  // 3. Individual Card Activation (in play order)
  let cardPointsTotal = 0;
  const hasRetriggerAll = activeScholars.some(
    (s) => s.effectType === 'retrigger_card'
  );
  const vowelsWorthZero = bossId === 'the_linguist';

  for (let i = 0; i < selectedCards.length; i++) {
    const card = selectedCards[i];
    const triggers =
      1 + (card.enhancement === 'echo' ? 1 : 0) + (hasRetriggerAll ? 1 : 0);

    for (let t = 0; t < triggers; t++) {
      const labelPrefix = t > 0 ? 'Retrigger ' : '';
      const val = getCardEffectiveValue(card) || '?';
      const effectivePoints =
        vowelsWorthZero && isVowelCard(card) ? 0 : card.points;
      knowledgePoints += effectivePoints;
      cardPointsTotal += effectivePoints;

      steps.push({
        id: `step_card_${i}_${t}`,
        kind: 'card_points',
        label: `${labelPrefix}Card "${val}"`,
        detail:
          vowelsWorthZero && isVowelCard(card)
            ? '0 Knowledge (The Linguist)'
            : `+${effectivePoints} Knowledge`,
        cardId: card.id,
        deltaKnowledge: effectivePoints,
        knowledgeTotal: knowledgePoints,
        multiplierTotal: multiplier,
      });

      // Enhancements
      if (card.enhancement === 'foil') {
        const bonus = balance.enhancements.foil.bonusKnowledge;
        knowledgePoints += bonus;
        steps.push({
          id: `step_enh_${i}_${t}`,
          kind: 'card_enhancement',
          label: `Foil "${val}"`,
          detail: `+${bonus} Knowledge`,
          cardId: card.id,
          deltaKnowledge: bonus,
          knowledgeTotal: knowledgePoints,
          multiplierTotal: multiplier,
        });
      } else if (card.enhancement === 'holographic') {
        const bonusMult = balance.enhancements.holographic.bonusMult;
        multiplier += bonusMult;
        steps.push({
          id: `step_enh_${i}_${t}`,
          kind: 'card_enhancement',
          label: `Holographic "${val}"`,
          detail: `+${bonusMult} Mult`,
          cardId: card.id,
          deltaMult: bonusMult,
          knowledgeTotal: knowledgePoints,
          multiplierTotal: multiplier,
        });
      } else if (card.enhancement === 'glass') {
        const factor = balance.enhancements.glass.multiplyMult;
        multiplier *= factor;
        steps.push({
          id: `step_enh_${i}_${t}`,
          kind: 'card_enhancement',
          label: `Glass "${val}"`,
          detail: `x${factor} Mult`,
          cardId: card.id,
          multiplyMult: factor,
          knowledgeTotal: knowledgePoints,
          multiplierTotal: multiplier,
        });
        if (
          t === 0 &&
          rng &&
          rng.next() < balance.enhancements.glass.breakChance
        ) {
          brokenCardIds.push(card.id);
        }
      } else if (card.enhancement === 'golden' && t === 0) {
        currencyEarned += balance.enhancements.golden.bonusCurrency;
      }

      // Per-card Scholar hooks
      for (const scholar of activeScholars) {
        if (scholar.timing !== 'on_card_scored') continue;
        const matchesCondition =
          (scholar.condition === 'is_vowel' && isVowelCard(card)) ||
          (scholar.condition === 'is_number' && card.kind === 'number');
        if (matchesCondition) {
          multiplier += scholar.effectValue;
          steps.push({
            id: `step_sch_${scholar.id}_${i}_${t}`,
            kind: 'scholar',
            label: scholar.name,
            detail: `+${scholar.effectValue} Mult`,
            scholarId: scholar.id,
            deltaMult: scholar.effectValue,
            knowledgeTotal: knowledgePoints,
            multiplierTotal: multiplier,
          });
        }
      }
    }
  }

  // 4. Answer Combination Multiplier (with Poker/Suit × Trivia synergy support)
  const baseMultiplier =
    comboEval.combinedMultiplier > 0 ? comboEval.combinedMultiplier : 2;
  let additiveBonusMult = 0;
  let multiplicativeFactor = 1;
  for (const s of steps) {
    if (s.deltaMult) additiveBonusMult += s.deltaMult;
    if (s.multiplyMult) multiplicativeFactor *= s.multiplyMult;
  }
  multiplier = (baseMultiplier + additiveBonusMult) * multiplicativeFactor;

  steps.push({
    id: 'step_combination',
    kind: 'combination',
    label:
      comboEval.displayName || comboEval.best?.name || 'Standard Answer',
    detail:
      comboEval.isSynergy && comboEval.bestTrivia && comboEval.bestPoker
        ? `${comboEval.bestTrivia.multiplier}× × ${comboEval.bestPoker.multiplier}× = ${baseMultiplier}× Synergy`
        : `${baseMultiplier}× Base Mult`,
    knowledgeTotal: knowledgePoints,
    multiplierTotal: multiplier,
  });

  // 5. Passive Scholar Modifiers (on_final_score)
  for (const scholar of activeScholars) {
    if (scholar.timing !== 'on_final_score') continue;
    let applies = false;
    let scaleCount = 1;

    if (scholar.condition === 'always') {
      applies = true;
    } else if (
      scholar.condition.startsWith('category:') &&
      question.category === scholar.condition.slice('category:'.length)
    ) {
      applies = true;
    } else if (
      scholar.condition === 'final_hand' &&
      handsRemainingBeforePlay === 1
    ) {
      applies = true;
    } else if (scholar.condition.startsWith('max_cards:')) {
      const limit = Number(scholar.condition.slice('max_cards:'.length));
      if (!Number.isNaN(limit) && selectedCards.length <= limit) {
        applies = true;
      }
    } else if (scholar.condition === 'no_hints' && !hintsUsed) {
      applies = true;
    } else if (
      scholar.condition === 'per_remaining_discard' &&
      discardsRemaining > 0
    ) {
      applies = true;
      scaleCount = discardsRemaining;
    } else if (
      scholar.condition === 'per_enhanced_in_deck' &&
      enhancedCardsInDeck > 0
    ) {
      applies = true;
      scaleCount = enhancedCardsInDeck;
    } else if (
      scholar.condition === 'streak_scaling' &&
      (scholar.storedValue ?? 1) > 1
    ) {
      applies = true;
    }

    if (!applies) continue;

    if (scholar.effectType === 'add_knowledge') {
      const bonusKnowledge = scholar.effectValue * scaleCount;
      knowledgePoints += bonusKnowledge;
      steps.push({
        id: `step_sch_${scholar.id}`,
        kind: 'scholar',
        label: scholar.name,
        detail: `+${bonusKnowledge} Knowledge`,
        scholarId: scholar.id,
        deltaKnowledge: bonusKnowledge,
        knowledgeTotal: knowledgePoints,
        multiplierTotal: multiplier,
      });
    } else if (scholar.effectType === 'add_mult') {
      const bonusMult = scholar.effectValue * scaleCount;
      additiveBonusMult += bonusMult;
      multiplier = (baseMultiplier + additiveBonusMult) * multiplicativeFactor;
      steps.push({
        id: `step_sch_${scholar.id}`,
        kind: 'scholar',
        label: scholar.name,
        detail: `+${bonusMult} Mult`,
        scholarId: scholar.id,
        deltaMult: bonusMult,
        knowledgeTotal: knowledgePoints,
        multiplierTotal: multiplier,
      });
    } else if (scholar.effectType === 'multiply_mult') {
      multiplicativeFactor *= scholar.effectValue;
      multiplier = (baseMultiplier + additiveBonusMult) * multiplicativeFactor;
      steps.push({
        id: `step_sch_${scholar.id}`,
        kind: 'scholar',
        label: scholar.name,
        detail: `x${scholar.effectValue} Mult`,
        scholarId: scholar.id,
        multiplyMult: scholar.effectValue,
        knowledgeTotal: knowledgePoints,
        multiplierTotal: multiplier,
      });
    } else if (scholar.effectType === 'multiply_mult_stored') {
      const factor = Number((scholar.storedValue ?? 1).toFixed(2));
      multiplicativeFactor *= factor;
      multiplier = (baseMultiplier + additiveBonusMult) * multiplicativeFactor;
      steps.push({
        id: `step_sch_${scholar.id}`,
        kind: 'scholar',
        label: scholar.name,
        detail: `x${factor} Mult`,
        scholarId: scholar.id,
        multiplyMult: factor,
        knowledgeTotal: knowledgePoints,
        multiplierTotal: multiplier,
      });
    }
  }

  // 5b. Proctor Symbiote Risk-Reward Bonus
  if (proctorMultiplier > 1) {
    multiplicativeFactor *= proctorMultiplier;
    multiplier = Number(
      ((baseMultiplier + additiveBonusMult) * multiplicativeFactor).toFixed(2)
    );
    steps.push({
      id: 'step_proctor_gaze',
      kind: 'proctor',
      label:
        proctorCorruptionLevel > 0
          ? `Proctor Corruption Lv.${proctorCorruptionLevel}`
          : "The Proctor's Gaze",
      detail: `x${proctorMultiplier} Mult`,
      multiplyMult: proctorMultiplier,
      knowledgeTotal: knowledgePoints,
      multiplierTotal: multiplier,
    });
  }

  // 6. Final Score
  const finalScore = Math.round(knowledgePoints * multiplier);
  steps.push({
    id: 'step_final',
    kind: 'final',
    label: 'Final Answer Score',
    detail: `${knowledgePoints} x ${multiplier} = ${finalScore}`,
    knowledgeTotal: knowledgePoints,
    multiplierTotal: multiplier,
  });

  return {
    isCorrect: true,
    submittedAnswer: validation.submittedNormalized,
    canonicalAnswer: question.answer,
    baseQuestionPoints: baseQ,
    cardPointsTotal,
    knowledgePoints,
    baseMultiplier,
    finalMultiplier: multiplier,
    finalScore,
    bestCombination: comboEval.best,
    bestPokerCombination: comboEval.bestPoker,
    bestTriviaCombination: comboEval.bestTrivia,
    isSynergyCombo: comboEval.isSynergy,
    allCombinations: comboEval.all,
    steps,
    brokenCardIds,
    currencyEarned,
  };
}
