import balance from '@/data/balance.json';
import { normalizeAnswer } from '@/engine/answerValidator';
import { getLetterBasePoints } from '@/engine/cardEngine';
import type { SeededRNG } from '@/engine/randomEngine';
import type {
  AnswerCard,
  CardEnhancement,
  CombinationDefinition,
  CombinationType,
  ConsumableCard,
  TriviaQuestion,
} from '@/types/game';

export const MIN_PERMANENT_DECK_SIZE = 15;

export interface ConsumableExecutionContext {
  consumable: ConsumableCard;
  targetCardId?: string;
  replacementLetter?: string;
  hand: readonly AnswerCard[];
  permanentDeck: readonly AnswerCard[];
  drawPile: readonly AnswerCard[];
  discardPile: readonly AnswerCard[];
  selectedCardIds: readonly string[];
  currentQuestion: TriviaQuestion | null;
  combinationLevels: Partial<Record<CombinationType, number>>;
  bossId?: string | null;
  rng: SeededRNG;
}

export interface ConsumableExecutionResult {
  ok: boolean;
  message: string;
  hand: AnswerCard[];
  permanentDeck: AnswerCard[];
  drawPile: AnswerCard[];
  discardPile: AnswerCard[];
  selectedCardIds: string[];
  combinationLevels: Partial<Record<CombinationType, number>>;
  revealedHint?: string;
  revealedClue?: string;
  hintsUsedThisQuestion?: boolean;
  shouldReplaceQuestion?: boolean;
}

export function isConsumableUsableInShop(item: ConsumableCard): boolean {
  return (
    item.effectType !== 'reveal_hint' &&
    item.effectType !== 'reveal_letter' &&
    item.effectType !== 'replace_question'
  );
}

function mapCardAcrossPiles(
  ctx: ConsumableExecutionContext,
  targetId: string,
  updater: (card: AnswerCard) => AnswerCard
) {
  return {
    permanentDeck: ctx.permanentDeck.map((c) =>
      c.id === targetId ? updater(c) : c
    ),
    hand: ctx.hand.map((c) => (c.id === targetId ? updater(c) : c)),
    drawPile: ctx.drawPile.map((c) => (c.id === targetId ? updater(c) : c)),
    discardPile: ctx.discardPile.map((c) =>
      c.id === targetId ? updater(c) : c
    ),
  };
}

function findCardById(
  ctx: ConsumableExecutionContext,
  cardId: string
): AnswerCard | undefined {
  return (
    ctx.hand.find((c) => c.id === cardId) ??
    ctx.permanentDeck.find((c) => c.id === cardId) ??
    ctx.drawPile.find((c) => c.id === cardId) ??
    ctx.discardPile.find((c) => c.id === cardId)
  );
}

export function applyConsumableEffect(
  ctx: ConsumableExecutionContext
): ConsumableExecutionResult {
  const basePassThrough = {
    hand: [...ctx.hand],
    permanentDeck: [...ctx.permanentDeck],
    drawPile: [...ctx.drawPile],
    discardPile: [...ctx.discardPile],
    selectedCardIds: [...ctx.selectedCardIds],
    combinationLevels: { ...ctx.combinationLevels },
  };

  switch (ctx.consumable.effectType) {
    case 'reveal_hint': {
      if (ctx.bossId === 'the_examiner') {
        return {
          ...basePassThrough,
          ok: false,
          message:
            'Blocked by The Examiner: hints cannot be used during this Final Exam.',
        };
      }
      if (!ctx.currentQuestion) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Use Encyclopedia during an active trivia question.',
        };
      }
      const hintText =
        ctx.currentQuestion.hint?.trim() ||
        'Think carefully about the category clues.';
      return {
        ...basePassThrough,
        ok: true,
        message: `Hint revealed: ${hintText}`,
        revealedHint: hintText,
        hintsUsedThisQuestion: true,
      };
    }

    case 'reveal_letter': {
      if (ctx.bossId === 'the_examiner') {
        return {
          ...basePassThrough,
          ok: false,
          message:
            'Blocked by The Examiner: clues cannot be used during this Final Exam.',
        };
      }
      if (!ctx.currentQuestion) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Use Cheat Sheet during an active trivia question.',
        };
      }
      const norm = normalizeAnswer(ctx.currentQuestion.answer);
      const firstChar = norm[0] ?? '?';
      const clue = `Starts with "${firstChar}" • ${norm.length} characters`;
      return {
        ...basePassThrough,
        ok: true,
        message: `Clue revealed: ${clue}`,
        revealedClue: clue,
        hintsUsedThisQuestion: true,
      };
    }

    case 'replace_question': {
      if (!ctx.currentQuestion) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Use Time Machine during an active trivia question.',
        };
      }
      return {
        ...basePassThrough,
        ok: true,
        message: 'Time Machine activated — spinning a fresh question!',
        shouldReplaceQuestion: true,
      };
    }

    case 'upgrade_combo': {
      const combos = balance.combinations as CombinationDefinition[];
      const picked = ctx.rng.pick(combos);
      const prevLevel = ctx.combinationLevels[picked.id] ?? 1;
      const nextLevel = prevLevel + 1;
      const nextMult =
        picked.baseMultiplier + (nextLevel - 1) * picked.upgradeIncrement;
      return {
        ...basePassThrough,
        ok: true,
        combinationLevels: {
          ...ctx.combinationLevels,
          [picked.id]: nextLevel,
        },
        message: `Upgraded ${picked.name} to Lv.${nextLevel} (${nextMult}×)!`,
      };
    }

    case 'transform_letter': {
      if (!ctx.targetCardId) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Select a letter card to transform.',
        };
      }
      const target = findCardById(ctx, ctx.targetCardId);
      if (!target || target.isTemporary || target.kind !== 'letter') {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Dictionary requires a permanent letter card.',
        };
      }
      const nextLetter = (ctx.replacementLetter ?? '').trim().toUpperCase();
      if (!/^[A-Z]$/.test(nextLetter)) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Choose a valid A–Z replacement letter.',
        };
      }
      const prevLetter = target.value;
      const nextPoints = getLetterBasePoints(nextLetter);
      const updated = mapCardAcrossPiles(ctx, target.id, (c) => ({
        ...c,
        value: nextLetter,
        points: nextPoints,
      }));
      return {
        ...basePassThrough,
        ...updated,
        ok: true,
        message: `Transformed "${prevLetter}" into "${nextLetter}" (+${nextPoints} KP).`,
      };
    }

    case 'remove_card': {
      if (!ctx.targetCardId) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Select a card to erase from your deck.',
        };
      }
      const target = findCardById(ctx, ctx.targetCardId);
      if (!target || target.isTemporary) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Cannot erase temporary fallback cards.',
        };
      }
      if (ctx.permanentDeck.length <= MIN_PERMANENT_DECK_SIZE) {
        return {
          ...basePassThrough,
          ok: false,
          message: `Deck must keep at least ${MIN_PERMANENT_DECK_SIZE} cards.`,
        };
      }
      return {
        ...basePassThrough,
        ok: true,
        permanentDeck: ctx.permanentDeck.filter((c) => c.id !== target.id),
        hand: ctx.hand.filter((c) => c.id !== target.id),
        drawPile: ctx.drawPile.filter((c) => c.id !== target.id),
        discardPile: ctx.discardPile.filter((c) => c.id !== target.id),
        selectedCardIds: ctx.selectedCardIds.filter((id) => id !== target.id),
        message: `Erased "${target.value}" from your deck.`,
      };
    }

    case 'duplicate_card': {
      if (!ctx.targetCardId) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Select a card to duplicate.',
        };
      }
      const target = findCardById(ctx, ctx.targetCardId);
      if (!target || target.isTemporary) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Photocopier requires a permanent deck card.',
        };
      }
      const copy: AnswerCard = {
        ...target,
        id: `${target.id}_copy_${ctx.rng.nextInt(1000, 999999)}`,
      };
      const addToHand =
        ctx.currentQuestion !== null &&
        ctx.hand.length < balance.roundDefaults.handSize;

      return {
        ...basePassThrough,
        ok: true,
        permanentDeck: [...ctx.permanentDeck, copy],
        hand: addToHand ? [...ctx.hand, copy] : [...ctx.hand],
        discardPile: addToHand
          ? [...ctx.discardPile]
          : [...ctx.discardPile, copy],
        message: `Duplicated "${target.value}" (${target.suit}) into your deck!`,
      };
    }

    case 'enhance_foil':
    case 'enhance_holo': {
      if (!ctx.targetCardId) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Select a card to enhance.',
        };
      }
      const target = findCardById(ctx, ctx.targetCardId);
      if (!target || target.isTemporary) {
        return {
          ...basePassThrough,
          ok: false,
          message: 'Cannot enhance temporary fallback cards.',
        };
      }
      const enhancement: CardEnhancement =
        ctx.consumable.effectType === 'enhance_foil' ? 'foil' : 'holographic';
      const label = enhancement === 'foil' ? 'Foil (+30 KP)' : 'Holographic (+4 Mult)';
      const updated = mapCardAcrossPiles(ctx, target.id, (c) => ({
        ...c,
        enhancement,
      }));
      return {
        ...basePassThrough,
        ...updated,
        ok: true,
        message: `Applied ${label} to "${target.value}" (${target.suit})!`,
      };
    }

    default:
      return {
        ...basePassThrough,
        ok: false,
        message: `Unsupported item effect: ${ctx.consumable.effectType}`,
      };
  }
}
