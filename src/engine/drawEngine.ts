import type {
  AnswerCard,
  Difficulty,
  TriviaCategory,
  TriviaQuestion,
} from '@/types/game';
import {
  getAllValidNormalizedAnswers,
  normalizeAnswer,
} from './answerValidator';
import {
  ALL_SUITS,
  createTemporaryFallbackCard,
  getCardEffectiveValue,
} from './cardEngine';
import { SeededRNG } from './randomEngine';

function getCardTokens(card: AnswerCard): string[] {
  if (card.kind === 'wildcard') {
    return ['*'];
  }
  const norm = normalizeAnswer(card.value);
  return norm ? [norm] : [];
}

/**
 * Checks whether a subset of `cards` (each used at most once) can concatenate
 * to form `normalizedTarget` (which must already be uppercase A-Z0-9).
 * Supports single letters/digits, compound cards, word cards, and wildcards.
 */
export function canConstructTarget(
  cards: readonly AnswerCard[],
  normalizedTarget: string,
  disableWildcards = false
): boolean {
  if (!normalizedTarget) return false;
  if (cards.length === 0) return false;

  const memo = new Set<string>();

  // Group cards by token to dramatically prune duplicate search branches
  const tokenCounts = new Map<string, number>();
  for (const card of cards) {
    if (disableWildcards && card.kind === 'wildcard') continue;
    for (const token of getCardTokens(card)) {
      tokenCounts.set(token, (tokenCounts.get(token) ?? 0) + 1);
    }
  }
  const uniqueTokens = Array.from(tokenCounts.keys());

  const dfs = (pos: number): boolean => {
    if (pos === normalizedTarget.length) return true;

    const remainingKey = `${pos}|${uniqueTokens
      .map((t) => `${t}:${tokenCounts.get(t) ?? 0}`)
      .join(',')}`;
    if (memo.has(remainingKey)) return false;

    for (const token of uniqueTokens) {
      const count = tokenCounts.get(token) ?? 0;
      if (count <= 0) continue;

      if (token === '*') {
        // Wildcard matches 1 character
        tokenCounts.set(token, count - 1);
        if (dfs(pos + 1)) return true;
        tokenCounts.set(token, count);
      } else if (normalizedTarget.startsWith(token, pos)) {
        tokenCounts.set(token, count - 1);
        if (dfs(pos + token.length)) return true;
        tokenCounts.set(token, count);
      }
    }

    memo.add(remainingKey);
    return false;
  };

  return dfs(0);
}

export function canConstructAnyValidAnswer(
  cards: readonly AnswerCard[],
  question: TriviaQuestion,
  disableWildcards = false
): boolean {
  const targets = getAllValidNormalizedAnswers(question);
  return targets.some((target) =>
    canConstructTarget(cards, target, disableWildcards)
  );
}

export interface SubsetMatchResult {
  matched: AnswerCard[];
  remainingPool: AnswerCard[];
  missingChars: string[];
}

/**
 * Finds real cards in `pool` (preferring shuffled order so suits/enhancements vary)
 * to cover `normalizedTarget`, using compound/word/wildcard/single cards.
 * Returns matched cards, unchosen pool cards, and any missing single characters.
 */
export function findConstructibleSubset(
  pool: readonly AnswerCard[],
  normalizedTarget: string,
  rng: SeededRNG,
  disableWildcards = false
): SubsetMatchResult {
  const candidates = rng.shuffle(pool);
  const usedIndices = new Set<number>();
  const matched: AnswerCard[] = [];
  const missingChars: string[] = [];

  let pos = 0;
  while (pos < normalizedTarget.length) {
    // 1. Try longest exact non-wildcard token match first (compounds/words)
    let chosenIdx = -1;
    let chosenAdvance = 0;

    for (let i = 0; i < candidates.length; i++) {
      if (usedIndices.has(i)) continue;
      const card = candidates[i];
      if (card.kind === 'wildcard') continue;
      const val = normalizeAnswer(getCardEffectiveValue(card));
      if (!val) continue;
      if (normalizedTarget.startsWith(val, pos) && val.length > chosenAdvance) {
        chosenIdx = i;
        chosenAdvance = val.length;
        if (chosenAdvance === normalizedTarget.length - pos) break;
      }
    }

    // 2. Fallback to wildcard in pool if no exact token matches (unless disabled by boss)
    if (chosenIdx === -1 && !disableWildcards) {
      for (let i = 0; i < candidates.length; i++) {
        if (usedIndices.has(i)) continue;
        if (candidates[i].kind === 'wildcard') {
          chosenIdx = i;
          chosenAdvance = 1;
          break;
        }
      }
    }

    if (chosenIdx !== -1) {
      usedIndices.add(chosenIdx);
      matched.push(candidates[chosenIdx]);
      pos += chosenAdvance;
    } else {
      missingChars.push(normalizedTarget[pos]);
      pos += 1;
    }
  }

  const remainingPool = candidates.filter((_, idx) => !usedIndices.has(idx));
  return { matched, remainingPool, missingChars };
}

function drawFromPiles(
  drawPile: AnswerCard[],
  discardPile: AnswerCard[],
  count: number,
  rng: SeededRNG,
  preferNumerical?: boolean
): { drawn: AnswerCard[]; drawPile: AnswerCard[]; discardPile: AnswerCard[] } {
  let activeDraw = [...drawPile];
  let activeDiscard = [...discardPile];
  const drawn: AnswerCard[] = [];

  const pullOne = (): AnswerCard | null => {
    if (activeDraw.length === 0) {
      if (activeDiscard.length === 0) return null;
      activeDraw = rng.shuffle(activeDiscard);
      activeDiscard = [];
    }

    if (preferNumerical !== undefined && activeDraw.length > 1) {
      // Bias distractors toward the question's card family ~70% of the time
      const wantKind = preferNumerical ? 'number' : 'letter';
      if (rng.next() < 0.7) {
        const matchIdx = activeDraw.findIndex((c) => c.kind === wantKind);
        if (matchIdx !== -1) {
          const [card] = activeDraw.splice(matchIdx, 1);
          return card;
        }
      }
    }

    const card = activeDraw.shift();
    return card ?? null;
  };

  for (let i = 0; i < count; i++) {
    const card = pullOne();
    if (!card) break;
    drawn.push(card);
  }

  return { drawn, drawPile: activeDraw, discardPile: activeDiscard };
}

export interface QuestionSelectionOptions {
  numericalOnly?: boolean;
  excludeCategory?: TriviaCategory | null;
  disableWildcards?: boolean;
}

export function selectCompatibleQuestion(
  questions: readonly TriviaQuestion[],
  permanentDeck: readonly AnswerCard[],
  usedQuestionIds: readonly string[],
  difficultyWeights: Record<Difficulty, number>,
  handSize: number,
  rng: SeededRNG,
  options: QuestionSelectionOptions = {}
): TriviaQuestion | null {
  if (questions.length === 0) return null;

  let baseQuestions = [...questions];
  if (options.numericalOnly) {
    const numFiltered = baseQuestions.filter(
      (q) => q.type === 'numerical' || q.type === 'math'
    );
    if (numFiltered.length > 0) baseQuestions = numFiltered;
  }
  if (options.excludeCategory) {
    const catFiltered = baseQuestions.filter(
      (q) => q.category !== options.excludeCategory
    );
    if (catFiltered.length > 0) baseQuestions = catFiltered;
  }

  const usedSet = new Set(usedQuestionIds);
  const unused = baseQuestions.filter((q) => !usedSet.has(q.id));
  const pool = unused.length > 0 ? unused : baseQuestions;

  // Prefer questions whose shortest valid answer fits in handSize
  const fitting = pool.filter((q) => {
    const targets = getAllValidNormalizedAnswers(q);
    return targets.some((t) => t.length > 0 && t.length <= handSize);
  });
  const candidates = fitting.length > 0 ? fitting : pool;

  // Prefer questions constructible using the permanent deck directly
  const constructible = candidates.filter((q) =>
    canConstructAnyValidAnswer(permanentDeck, q, options.disableWildcards)
  );
  const weightedPool = constructible.length > 0 ? constructible : candidates;

  // Group by difficulty and sample via weights
  const availableDiffs = (['easy', 'medium', 'hard'] as Difficulty[]).filter(
    (d) =>
      (difficultyWeights[d] ?? 0) > 0 &&
      weightedPool.some((q) => q.difficulty === d)
  );

  if (availableDiffs.length > 0) {
    const totalWeight = availableDiffs.reduce(
      (sum, d) => sum + (difficultyWeights[d] ?? 0),
      0
    );
    let roll = rng.next() * totalWeight;
    let chosenDiff = availableDiffs[0];
    for (const d of availableDiffs) {
      roll -= difficultyWeights[d] ?? 0;
      if (roll <= 0) {
        chosenDiff = d;
        break;
      }
    }
    const diffCandidates = weightedPool.filter(
      (q) => q.difficulty === chosenDiff
    );
    if (diffCandidates.length > 0) {
      return rng.pick(diffCandidates);
    }
  }

  return rng.pick(weightedPool);
}

export interface DrawHandParams {
  drawPile: readonly AnswerCard[];
  discardPile: readonly AnswerCard[];
  question: TriviaQuestion;
  handSize: number;
  rng: SeededRNG;
  disableWildcards?: boolean;
}

export interface DrawHandResult {
  hand: AnswerCard[];
  drawPile: AnswerCard[];
  discardPile: AnswerCard[];
  usedFallbackCount: number;
}

/**
 * Draws a randomized hand of `handSize` cards guaranteed to construct `question.answer`.
 * Uses real deck cards first (reshuffling discardPile if needed), only falling back
 * to clearly flagged temporary cards when the deck itself lacks required characters.
 */
export function drawAnswerAwareHand({
  drawPile,
  discardPile,
  question,
  handSize,
  rng,
  disableWildcards = false,
}: DrawHandParams): DrawHandResult {
  const normalizedTarget = normalizeAnswer(question.answer);
  let activeDraw = [...drawPile];
  let activeDiscard = [...discardPile];

  // Step 1: Match as many required cards as possible from activeDraw
  const pass1 = findConstructibleSubset(
    activeDraw,
    normalizedTarget,
    rng,
    disableWildcards
  );
  const requiredCards: AnswerCard[] = [...pass1.matched];
  activeDraw = pass1.remainingPool;
  let missingChars = pass1.missingChars;

  // Step 2: If characters are still missing and discardPile has cards, reshuffle discard into draw
  if (missingChars.length > 0 && activeDiscard.length > 0) {
    activeDraw = rng.shuffle([...activeDraw, ...activeDiscard]);
    activeDiscard = [];
    const pass2 = findConstructibleSubset(
      activeDraw,
      missingChars.join(''),
      rng,
      disableWildcards
    );
    requiredCards.push(...pass2.matched);
    activeDraw = pass2.remainingPool;
    missingChars = pass2.missingChars;
  }

  // Step 3: If deck still lacks characters, mint clearly flagged temporary fallback cards
  let usedFallbackCount = 0;
  for (const ch of missingChars) {
    usedFallbackCount += 1;
    requiredCards.push(
      createTemporaryFallbackCard(ch, rng.pick(ALL_SUITS), `${usedFallbackCount}`)
    );
  }

  // If answer + required cards somehow exceed handSize, slice safely (questions are <= 9 chars)
  const boundedRequired = requiredCards.slice(0, handSize);

  // Step 4: Fill remaining slots with blended distractors from drawPile
  const slotsLeft = Math.max(0, handSize - boundedRequired.length);
  const isNumericalQuestion = /^[0-9]+$/.test(normalizedTarget);
  const distractorResult = drawFromPiles(
    activeDraw,
    activeDiscard,
    slotsLeft,
    rng,
    isNumericalQuestion
  );
  activeDraw = distractorResult.drawPile;
  activeDiscard = distractorResult.discardPile;

  const combinedHand = [...boundedRequired, ...distractorResult.drawn];
  const shuffledHand = rng.shuffle(combinedHand);

  return {
    hand: shuffledHand,
    drawPile: activeDraw,
    discardPile: activeDiscard,
    usedFallbackCount,
  };
}

export interface DiscardParams {
  currentHand: readonly AnswerCard[];
  selectedCardIds: readonly string[];
  drawPile: readonly AnswerCard[];
  discardPile: readonly AnswerCard[];
  question: TriviaQuestion;
  handSize: number;
  rng: SeededRNG;
  disableWildcards?: boolean;
}

export interface DiscardResult {
  hand: AnswerCard[];
  drawPile: AnswerCard[];
  discardPile: AnswerCard[];
  recoveredWithFallback: boolean;
}

/**
 * Discards selected cards, draws replacements, and verifies the resulting hand
 * can still construct at least one valid answer for `question`.
 * If discarding broke constructibility, recovers via drawPile/discardPile or temporary fallback.
 */
export function discardAndRedraw({
  currentHand,
  selectedCardIds,
  drawPile,
  discardPile,
  question,
  handSize,
  rng,
  disableWildcards = false,
}: DiscardParams): DiscardResult {
  const selectedSet = new Set(selectedCardIds);
  const keptHand = currentHand.filter((c) => !selectedSet.has(c.id));
  const discardedNonTemp = currentHand.filter(
    (c) => selectedSet.has(c.id) && !c.isTemporary
  );

  let activeDraw = [...drawPile];
  let activeDiscard = [...discardPile, ...discardedNonTemp];

  const neededCount = Math.max(0, handSize - keptHand.length);
  const isNumericalQuestion = /^[0-9]+$/.test(normalizeAnswer(question.answer));

  const replacementDraw = drawFromPiles(
    activeDraw,
    activeDiscard,
    neededCount,
    rng,
    isNumericalQuestion
  );
  activeDraw = replacementDraw.drawPile;
  activeDiscard = replacementDraw.discardPile;

  const newReplacements = [...replacementDraw.drawn];
  let candidateHand = [...keptHand, ...newReplacements];
  let recoveredWithFallback = false;

  // Verify constructibility; recover if the player discarded critical cards
  if (!canConstructAnyValidAnswer(candidateHand, question, disableWildcards)) {
    const normalizedTarget = normalizeAnswer(question.answer);

    // Figure out which characters of normalizedTarget are NOT yet covered by keptHand
    const keptMatch = findConstructibleSubset(
      keptHand,
      normalizedTarget,
      rng,
      disableWildcards
    );
    const neededChars = keptMatch.missingChars;

    // Pull needed cards from activeDraw (reshuffling activeDiscard if needed)
    let recoveredCards: AnswerCard[] = [];
    let stillMissing = [...neededChars];

    if (stillMissing.length > 0) {
      const pull1 = findConstructibleSubset(
        activeDraw,
        stillMissing.join(''),
        rng,
        disableWildcards
      );
      recoveredCards.push(...pull1.matched);
      activeDraw = pull1.remainingPool;
      stillMissing = pull1.missingChars;
    }

    if (stillMissing.length > 0 && activeDiscard.length > 0) {
      activeDraw = rng.shuffle([...activeDraw, ...activeDiscard]);
      activeDiscard = [];
      const pull2 = findConstructibleSubset(
        activeDraw,
        stillMissing.join(''),
        rng,
        disableWildcards
      );
      recoveredCards.push(...pull2.matched);
      activeDraw = pull2.remainingPool;
      stillMissing = pull2.missingChars;
    }

    for (let i = 0; i < stillMissing.length; i++) {
      recoveredWithFallback = true;
      recoveredCards.push(
        createTemporaryFallbackCard(
          stillMissing[i],
          rng.pick(ALL_SUITS),
          `rec_${i}`
        )
      );
    }

    // Swap out newly drawn distractors (returning non-temp ones to activeDraw) to preserve handSize
    const swapCount = Math.min(recoveredCards.length, newReplacements.length);
    const removedReplacements = newReplacements.splice(
      newReplacements.length - swapCount,
      swapCount
    );
    for (const r of removedReplacements) {
      if (!r.isTemporary) {
        activeDraw.push(r);
      }
    }
    activeDraw = rng.shuffle(activeDraw);

    const finalReplacements = rng.shuffle([
      ...newReplacements,
      ...recoveredCards.slice(0, handSize - keptHand.length),
    ]);
    candidateHand = [...keptHand, ...finalReplacements];
  }

  return {
    hand: candidateHand,
    drawPile: activeDraw,
    discardPile: activeDiscard,
    recoveredWithFallback,
  };
}
