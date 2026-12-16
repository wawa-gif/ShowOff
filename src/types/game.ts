export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type CardKind = 'letter' | 'number' | 'word' | 'compound' | 'wildcard';

export type CardEnhancement =
  | 'none'
  | 'foil'
  | 'holographic'
  | 'golden'
  | 'glass'
  | 'lucky'
  | 'reinforced'
  | 'echo'
  | 'blank';

export interface AnswerCard {
  id: string;
  kind: CardKind;
  value: string;
  displayLabel?: string;
  points: number;
  suit: Suit;
  enhancement: CardEnhancement;
  isTemporary?: boolean;
  assignedValue?: string;
}

export type TriviaCategory =
  | 'General Knowledge'
  | 'Science'
  | 'History'
  | 'Geography'
  | 'Mathematics'
  | 'Technology'
  | 'Entertainment'
  | 'Literature'
  | 'Sports'
  | 'Gaming'
  | 'Pop Culture';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type QuestionType =
  | 'identification'
  | 'numerical'
  | 'math'
  | 'fill_blank'
  | 'true_false'
  | 'word_choice';

export interface TriviaQuestion {
  id: string;
  question: string;
  category: TriviaCategory;
  difficulty: Difficulty;
  type: QuestionType;
  answer: string;
  acceptedAnswers: string[];
  hint: string;
  explanation: string;
  source: string;
  basePoints: number;
}

export type CombinationCategory = 'poker' | 'trivia';

export type CombinationType =
  | 'standard'
  | 'suit_pair'
  | 'two_pair'
  | 'double_letter'
  | 'three_of_a_kind'
  | 'triple_letter'
  | 'straight'
  | 'flush'
  | 'rainbow'
  | 'full_house'
  | 'pure_knowledge'
  | 'four_of_a_kind'
  | 'five_of_a_kind'
  | 'perfect_answer'
  | 'straight_flush'
  | 'flush_five'
  | 'royal_answer';

export interface CombinationDefinition {
  id: CombinationType;
  category: CombinationCategory;
  name: string;
  description: string;
  baseMultiplier: number;
  upgradeIncrement: number;
  minCards: number;
}

export interface DetectedCombination {
  id: CombinationType;
  category: CombinationCategory;
  name: string;
  description: string;
  level: number;
  multiplier: number;
}

export type ScoringStepKind =
  | 'validation'
  | 'base_question'
  | 'card_points'
  | 'card_enhancement'
  | 'combination'
  | 'scholar'
  | 'proctor'
  | 'final';

export interface ScoringStep {
  id: string;
  kind: ScoringStepKind;
  label: string;
  detail?: string;
  cardId?: string;
  scholarId?: string;
  deltaKnowledge?: number;
  deltaMult?: number;
  multiplyMult?: number;
  knowledgeTotal: number;
  multiplierTotal: number;
}

export interface ScoringResult {
  isCorrect: boolean;
  submittedAnswer: string;
  canonicalAnswer: string;
  baseQuestionPoints: number;
  cardPointsTotal: number;
  knowledgePoints: number;
  baseMultiplier: number;
  finalMultiplier: number;
  finalScore: number;
  bestCombination: DetectedCombination | null;
  bestPokerCombination?: DetectedCombination | null;
  bestTriviaCombination?: DetectedCombination | null;
  isSynergyCombo?: boolean;
  allCombinations: DetectedCombination[];
  steps: ScoringStep[];
  brokenCardIds: string[];
  currencyEarned: number;
}

export type RoundType = 'pop_quiz' | 'midterm' | 'final_exam';

export interface RoundConfig {
  ante: number;
  roundIndex: number;
  roundType: RoundType;
  title: string;
  targetScore: number;
  baseReward: number;
  difficultyWeights: Record<Difficulty, number>;
  bossId?: string | null;
}

export type ScholarRarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export type ScholarTiming =
  | 'on_question_start'
  | 'on_card_scored'
  | 'on_combination'
  | 'on_final_score';

export interface ScholarCard {
  id: string;
  name: string;
  description: string;
  rarity: ScholarRarity;
  price: number;
  sellValue: number;
  timing: ScholarTiming;
  condition: string;
  effectType: string;
  effectValue: number;
  storedValue?: number;
}

export interface ConsumableCard {
  id: string;
  name: string;
  description: string;
  price: number;
  sellValue?: number;
  effectType: string;
  requiresTargetCard?: boolean;
  instanceId?: string;
}

export interface ShopOfferScholar {
  offerId: string;
  scholar: ScholarCard;
  price: number;
  sold: boolean;
}

export interface ShopOfferConsumable {
  offerId: string;
  consumable: ConsumableCard;
  price: number;
  sold: boolean;
}

export interface ShopOfferCard {
  offerId: string;
  card: AnswerCard;
  price: number;
  sold: boolean;
}

export interface ShopState {
  scholars: ShopOfferScholar[];
  consumables: ShopOfferConsumable[];
  cards: ShopOfferCard[];
  rerollCost: number;
  rerollsUsed: number;
}

export interface BossDefinition {
  id: string;
  name: string;
  description: string;
  restrictionType: string;
  anteMin: number;
}

export interface DeckDefinition {
  id: string;
  name: string;
  tagline: string;
  description: string;
  badgeColor: string;
  unlockedByDefault: boolean;
  unlockHint?: string;
  startingHandsDelta?: number;
  startingDiscardsDelta?: number;
  bonusQuestionPoints?: number;
}

export type RunPhase =
  | 'main_menu'
  | 'deck_select'
  | 'playing'
  | 'scoring_feedback'
  | 'round_won'
  | 'shop'
  | 'round_lost'
  | 'run_victory';

export type HandSortMode = 'dealt' | 'alpha' | 'suit' | 'points';

export type AnimationSpeed = 'normal' | 'fast' | 'turbo' | 'instant';

export type SeasonThemeId =
  | 'default'
  | 'winter_holidays'
  | 'new_year'
  | 'valentines'
  | 'halloween'
  | 'spring'
  | 'summer'
  | 'autumn'
  | 'winter';

export type SeasonThemeMode = 'auto' | SeasonThemeId;

export type PlaymatId =
  | 'emerald_baize'
  | 'velvet_crimson'
  | 'royal_sapphire'
  | 'cyber_obsidian'
  | 'gilded_artdeco'
  | 'astral_plum'
  | 'velvet_ribbon'
  | 'aurora_prism'
  | 'cassette_booth'
  | 'tarot_altar'
  | 'meadow_spring'
  | 'solstice_summer'
  | 'harvest_autumn'
  | 'frost_winter';

export type CardSetId =
  | 'vintage_ivory'
  | 'vegas_noir'
  | 'royal_gilded'
  | 'arcade_crt'
  | 'blueprint_study'
  | 'imperial_crimson'
  | 'ribbon_blush'
  | 'prism_aurora'
  | 'ember_forge'
  | 'polaroid_film'
  | 'cassette_tape'
  | 'tarot_relic'
  | 'season_spring'
  | 'season_summer'
  | 'season_autumn'
  | 'season_winter';

export interface GameSettings {
  sfxVolume: number;
  musicVolume: number;
  muted: boolean;
  crtEnabled: boolean;
  reducedMotion: boolean;
  animationSpeed: AnimationSpeed;
  screenShake: boolean;
  flashingEffects: boolean;
  backgroundAnimations: boolean;
  seasonTheme: SeasonThemeMode;
  tutorialCompleted: boolean;
  equippedPlaymat: PlaymatId;
  equippedCardSet: CardSetId;
}

export interface RunStatistics {
  totalRuns: number;
  victories: number;
  highestScore: number;
  highestSingleAnswer: number;
  highestAnte: number;
  totalCorrect: number;
  totalIncorrect: number;
  longestStreak: number;
  categoryCorrect: Partial<Record<TriviaCategory, number>>;
  categoryTotal: Partial<Record<TriviaCategory, number>>;
}

export interface RoundRewardBreakdown {
  baseReward: number;
  handsBonus: number;
  streakBonus: number;
  total: number;
}

export interface ActiveRunState {
  runId: string;
  seed: string;
  rngState: number;
  deckId: string;
  ante: number;
  roundIndex: number;
  roundConfig: RoundConfig;
  roundScore: number;
  totalRunScore: number;
  handsRemaining: number;
  discardsRemaining: number;
  skipsRemaining: number;
  currency: number;
  streak: number;
  questionsAnsweredInRun: number;
  correctInRun: number;
  permanentDeck: AnswerCard[];
  drawPile: AnswerCard[];
  discardPile: AnswerCard[];
  hand: AnswerCard[];
  selectedCardIds: string[];
  currentQuestion: TriviaQuestion | null;
  usedQuestionIds: string[];
  hintsUsedThisQuestion: boolean;
  combinationLevels: Partial<Record<CombinationType, number>>;
  scholars: ScholarCard[];
  consumables: ConsumableCard[];
  sortMode: HandSortMode;
  lastPlayedCardIds?: string[];
  lastScoringResult: ScoringResult | null;
  lastRewardBreakdown: RoundRewardBreakdown | null;
  shop?: ShopState | null;
  revealedHint?: string | null;
  revealedClue?: string | null;
  tabSwitchCount?: number;
  entityAwakened?: boolean;
  entityJustAwakened?: boolean;
  corruptionLevel?: number;
  anteBossId?: string | null;
  encounteredBossIds?: string[];
  bossJustRevealed?: boolean;
  disabledScholarId?: string | null;
  lastQuestionCategory?: TriviaCategory | null;
}

export interface PersistedSaveData {
  version: number;
  phase: RunPhase;
  run: ActiveRunState | null;
  savedAt: string;
}
