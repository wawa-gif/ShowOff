import { BookOpen, Calculator, Maximize2, ShieldAlert, Sparkles } from 'lucide-react';
import { memo, useMemo, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { SeasonalEmblem } from '@/components/common/SeasonalDecor';
import { BossSprite } from '@/components/gameplay/BossSprite';
import balance from '@/data/balance.json';
import { getAllBosses } from '@/engine/bossEngine';
import {
  type CombinationGuideEntry,
  getAllCombinationsWithLevels,
} from '@/engine/combinationEngine';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type {
  CombinationCategory,
  CombinationType,
  DetectedCombination,
} from '@/types/game';

interface ScoringGuideBookProps {
  combinationLevels: Partial<Record<CombinationType, number>>;
  bestCombination: DetectedCombination | null;
  activeCombinations: DetectedCombination[];
  seasonTheme: SeasonThemeConfig;
}

type GuideTab = 'combos' | 'rules';

const COMBO_EXAMPLES: Record<CombinationType, string> = {
  royal_answer: 'e.g. Foil + Holo cards',
  flush_five: 'e.g. 5 Enhanced ♥',
  straight_flush: 'e.g. C♥ H♥ I♥ L♥',
  perfect_answer: 'e.g. 8+ pure or all 10',
  five_of_a_kind: 'e.g. T♥ O♥ K♥ Y♥ O♥',
  four_of_a_kind: 'e.g. 4 ♥ in answer',
  pure_knowledge: 'e.g. 6+ clean cards',
  full_house: 'e.g. 3 ♥ + 2 ♣',
  rainbow: 'e.g. Include ♥ ♦ ♣ ♠',
  flush: 'e.g. T♥ O♥ P♥ (3+)',
  straight: 'e.g. C-H-I-L-E or ♥♦♣♠',
  triple_letter: 'e.g. B-A-N-A-N-A',
  three_of_a_kind: 'e.g. 3 matching suits',
  double_letter: 'e.g. T-O-K-Y-O',
  two_pair: 'e.g. 2 ♥ + 2 ♣',
  suit_pair: 'e.g. 2 cards same suit',
  standard: 'e.g. M-A-R-S',
};

type ComboFilter = 'all' | CombinationCategory;

export const ScoringGuideBook = memo(function ScoringGuideBook({
  combinationLevels,
  bestCombination,
  activeCombinations,
  seasonTheme,
}: ScoringGuideBookProps) {
  const [tab, setTab] = useState<GuideTab>('combos');
  const [comboFilter, setComboFilter] = useState<ComboFilter>('all');
  const [hoveredComboId, setHoveredComboId] = useState<CombinationType | null>(
    null
  );
  const [pinnedComboId, setPinnedComboId] = useState<CombinationType | null>(
    null
  );
  const [fullGuideOpen, setFullGuideOpen] = useState(false);

  const entries = useMemo(
    () => getAllCombinationsWithLevels(combinationLevels),
    [combinationLevels]
  );

  const filteredEntries = useMemo(
    () =>
      comboFilter === 'all'
        ? entries
        : entries.filter((e) => e.category === comboFilter),
    [entries, comboFilter]
  );

  const allBosses = useMemo(() => getAllBosses(), []);

  const activeIds = useMemo(
    () => new Set(activeCombinations.map((c) => c.id)),
    [activeCombinations]
  );

  const focusedEntry: CombinationGuideEntry | null = useMemo(() => {
    const lookupId = hoveredComboId ?? pinnedComboId ?? bestCombination?.id;
    if (!lookupId) return null;
    return entries.find((e) => e.id === lookupId) ?? null;
  }, [hoveredComboId, pinnedComboId, bestCombination, entries]);

  const enh = balance.enhancements;
  const diff = balance.difficultyBasePoints;

  return (
    <>
      <section
        aria-label="Scoring Guide Book"
        className="broadcast-screen relative flex flex-col overflow-hidden rounded-[6px] pl-2.5 pr-2.5 py-2.5"
        style={{
          borderLeftWidth: '4px',
          borderLeftColor: seasonTheme.accentPrimary,
        }}
      >
        {/* Guide Book Header + Tabs */}
        <div className="mb-2 flex items-center justify-between gap-1.5 border-b border-[var(--season-panel-border)] pb-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <BookOpen
              className="h-4 w-4 shrink-0"
              style={{ color: seasonTheme.accentPrimary }}
            />
            <span className="truncate font-pixel text-xs font-bold tracking-wider uppercase text-[#F2E8D5]">
              Guide Book
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setTab('combos')}
              className={`rounded-[3px] border px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                tab === 'combos'
                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                  : 'border-[var(--season-panel-border)] bg-[var(--season-screen-bottom)] text-[#D8CEE8] hover:border-[#F5C451]'
              }`}
            >
              Combos
            </button>
            <button
              type="button"
              onClick={() => setTab('rules')}
              className={`rounded-[3px] border px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                tab === 'rules'
                  ? 'border-[#55DDE0] bg-[#55DDE0] text-[#101521]'
                  : 'border-[var(--season-panel-border)] bg-[var(--season-screen-bottom)] text-[#D8CEE8] hover:border-[#55DDE0]'
              }`}
            >
              Rules
            </button>
            <button
              type="button"
              onClick={() => setFullGuideOpen(true)}
              title="Open Full Scoring Guide"
              aria-label="Open Full Scoring Guide"
              className="seasonal-well-cell rounded-[3px] p-1 text-[#D8CEE8] hover:border-[#F5C451] hover:text-[#F5C451] cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Tab Body */}
        {tab === 'combos' ? (
          <div className="flex flex-col gap-1.5">
            {/* Suit/Poker vs Trivia filter + Synergy callout */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'poker', label: 'Suit/Poker' },
                    { id: 'trivia', label: 'Trivia' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setComboFilter(pill.id)}
                    className={`rounded-[2px] border px-1.5 py-0.5 font-mono-num text-[9px] font-bold uppercase cursor-pointer ${
                      comboFilter === pill.id
                        ? 'border-[#55DDE0] bg-[#55DDE0]/20 text-[#55DDE0]'
                        : 'border-[var(--season-panel-border)] bg-black/25 text-[#B8AED1] hover:text-white'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
              <span className="font-mono-num text-[9px] font-bold text-[#F5C451]">
                Poker × Trivia!
              </span>
            </div>

            <div className="relative">
              <div className="guidebook-scroll h-[180px] space-y-1 overflow-y-auto overscroll-contain pr-1 pb-4">
                {filteredEntries.map((entry) => {
                const isBest = bestCombination?.id === entry.id;
                const isSecondary = !isBest && activeIds.has(entry.id);
                const isPinned = pinnedComboId === entry.id;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => setHoveredComboId(entry.id)}
                    onMouseLeave={() => setHoveredComboId(null)}
                    onClick={() =>
                      setPinnedComboId((prev) =>
                        prev === entry.id ? null : entry.id
                      )
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-[4px] border px-2 py-1 text-left transition-colors cursor-pointer ${
                      isBest
                        ? 'border-[#F5C451] bg-[#F5C451]/15 shadow-[inset_0_0_8px_rgba(245,196,81,0.18)]'
                        : isSecondary
                          ? 'border-[#55DDE0]/60 bg-[#55DDE0]/10'
                          : isPinned
                            ? 'border-[#F5C451]/75 bg-white/5'
                            : 'seasonal-well-cell hover:border-[#F5C451]/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={`font-mono-num shrink-0 rounded-[2px] px-1 py-0.2 text-[8px] font-bold uppercase ${
                          entry.category === 'poker'
                            ? 'bg-[#4C1D42] text-[#FBCFE8]'
                            : 'bg-[#1D3B52] text-[#55DDE0]'
                        }`}
                      >
                        {entry.category === 'poker' ? 'SUIT' : 'TRIV'}
                      </span>
                      <span className="font-mono-num shrink-0 rounded-[2px] border border-[var(--season-panel-border)] bg-black/25 px-1 py-0.2 text-[9px] font-bold text-[#B8AED1]">
                        Lv.{entry.level}
                      </span>
                      <span
                        className={`truncate text-xs font-semibold ${
                          isBest
                            ? 'text-[#F5C451]'
                            : isSecondary
                              ? 'text-[#55DDE0]'
                              : 'text-[#F2E8D5]'
                        }`}
                      >
                        {entry.name}
                      </span>
                      {isBest && (
                        <span className="font-mono-num shrink-0 rounded-[2px] bg-[#65D6A6] px-1 py-0.2 text-[8px] font-extrabold uppercase text-[#0E291F]">
                          ACTIVE
                        </span>
                      )}
                    </div>

                    <span
                      className={`font-marquee shrink-0 rounded-[3px] px-1.5 py-0.5 text-sm leading-none ${
                        isBest
                          ? 'bg-[#EF6461] text-[#F2E8D5]'
                          : isSecondary
                            ? 'bg-[#55DDE0]/25 text-[#55DDE0]'
                            : 'bg-black/30 text-[#F5C451]'
                      }`}
                    >
                      {entry.multiplier}×
                    </span>
                  </button>
                );
              })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[var(--season-screen-bottom)] to-transparent"
              />
            </div>

            {/* Footnote Box: description + example for hovered, pinned, or best active combo */}
            <div className="seasonal-well-cell rounded-[4px] px-2.5 py-1.5 text-[11px] leading-snug">
              {focusedEntry ? (
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono-num text-[10px] font-bold uppercase text-[#F5C451]">
                    <span>{focusedEntry.name}</span>
                    <span className="text-[#55DDE0]">
                      {COMBO_EXAMPLES[focusedEntry.id]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[#D8CEE8]">
                    {focusedEntry.description}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 text-[#B8AED1]">
                  <span className="flex items-center gap-1 font-mono-num text-[10px] uppercase">
                    <Sparkles className="h-3 w-3 text-[#F5C451]" />
                    Tap any combo to inspect
                  </span>
                  <span className="font-mono-num text-[10px] font-semibold text-[#55DDE0]">
                    KP × Best Mult
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="guidebook-scroll h-[204px] space-y-2 overflow-y-auto overscroll-contain pr-1 pb-4 text-[11px]">
              {/* Equation */}
            <div className="seasonal-well-cell rounded-[4px] p-2">
              <div className="flex items-center gap-1.5 font-mono-num text-[10px] font-bold uppercase text-[#F5C451]">
                <Calculator className="h-3 w-3" />
                Scoring Formula
              </div>
              <p className="mt-1 font-mono-num text-xs font-bold text-[#F2E8D5]">
                Score = (Q + Cards) × (Trivia × Suit/Poker)
              </p>
              <p className="mt-0.5 text-[10px] text-[#B8AED1]">
                Match both a Suit/Poker hand and a special Trivia combo (Double Letter+) to multiply them together!
              </p>
            </div>

            {/* Difficulty Knowledge Points */}
            <div className="seasonal-well-cell rounded-[4px] p-2">
              <div className="mb-1 font-mono-num text-[10px] font-bold uppercase text-[#55DDE0]">
                Base Knowledge by Difficulty
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center font-mono-num text-[10px]">
                <div className="rounded-[3px] bg-black/25 px-1.5 py-1">
                  <div className="text-[#65D6A6]">EASY</div>
                  <div className="font-bold text-[#F2E8D5]">+{diff.easy}</div>
                </div>
                <div className="rounded-[3px] bg-black/25 px-1.5 py-1">
                  <div className="text-[#F5C451]">MEDIUM</div>
                  <div className="font-bold text-[#F2E8D5]">+{diff.medium}</div>
                </div>
                <div className="rounded-[3px] bg-black/25 px-1.5 py-1">
                  <div className="text-[#EF6461]">HARD</div>
                  <div className="font-bold text-[#F2E8D5]">+{diff.hard}</div>
                </div>
              </div>
            </div>

            {/* Enhancements Cheat Sheet */}
            <div className="seasonal-well-cell rounded-[4px] p-2">
              <div className="mb-1 font-mono-num text-[10px] font-bold uppercase text-[#9B6DFF]">
                Card Enhancements
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono-num text-[10px] text-[#D8CEE8]">
                <span>Foil: +{enh.foil.bonusKnowledge} KP</span>
                <span>Holo: +{enh.holographic.bonusMult} Mult</span>
                <span>Glass: ×{enh.glass.multiplyMult} Mult</span>
                <span>Golden: +${enh.golden.bonusCurrency}</span>
                <span>Lucky: +{enh.lucky.bonusKnowledge} KP / +${enh.lucky.bonusCurrency}</span>
                <span>Echo: +{enh.echo.retriggers} Retrigger</span>
              </div>
            </div>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[var(--season-screen-bottom)] to-transparent"
            />
          </div>
        )}
      </section>

      {/* Full Scoring Reference Modal */}
      <Modal
        open={fullGuideOpen}
        onClose={() => setFullGuideOpen(false)}
        title="Contestant Scoring Guide Book"
        subtitle="Answer Combinations, Knowledge Formula & Card Enhancements"
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="seasonal-well-cell flex flex-wrap items-center justify-between gap-2 rounded-[5px] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <SeasonalEmblem seasonId={seasonTheme.id} className="h-4 w-4" />
              <span className="font-mono-num text-xs sm:text-sm font-bold text-[#F2E8D5]">
                Score = (Question Base + Played Cards + Bonuses) × Best Combo Mult
              </span>
            </div>
            <span className="font-mono-num text-xs text-[#55DDE0]">
              Easy +{diff.easy} • Med +{diff.medium} • Hard +{diff.hard}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="font-pixel text-xs font-bold uppercase tracking-wider text-[#F5C451]">
              Answer Combinations (Suit/Poker × Trivia Synergy Multiply!)
            </div>
            <div className="grid gap-1.5">
              {entries.map((entry) => {
                const isBest = bestCombination?.id === entry.id;
                const isSecondary = !isBest && activeIds.has(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-[5px] border px-3 py-2 ${
                      isBest
                        ? 'border-[#F5C451] bg-[#F5C451]/15'
                        : isSecondary
                          ? 'border-[#55DDE0]/60 bg-[#55DDE0]/10'
                          : 'seasonal-well-cell'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-pixel text-sm font-bold text-[#F2E8D5]">
                          {entry.name}
                        </span>
                        <span className="font-mono-num rounded-[2px] border border-[var(--season-panel-border)] px-1.5 py-0.5 text-[10px] font-bold text-[#B8AED1]">
                          Lv.{entry.level} (+{entry.upgradeIncrement}×/lvl)
                        </span>
                        {isBest && (
                          <span className="font-mono-num rounded-[2px] bg-[#65D6A6] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0E291F]">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#D8CEE8]">
                        {entry.description}{' '}
                        <span className="font-mono-num text-[#55DDE0]">
                          ({COMBO_EXAMPLES[entry.id]})
                        </span>
                      </p>
                    </div>
                    <span className="font-marquee rounded-[4px] bg-[#EF6461] px-2.5 py-1 text-xl leading-none text-[#F2E8D5]">
                      {entry.multiplier}×
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="seasonal-well-cell rounded-[5px] p-3">
            <div className="mb-1.5 font-pixel text-xs font-bold uppercase tracking-wider text-[#9B6DFF]">
              Card Enhancements Reference
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#D8CEE8]">
              <div>
                <strong className="text-[#55DDE0]">Foil:</strong> +{enh.foil.bonusKnowledge} Knowledge Points
              </div>
              <div>
                <strong className="text-[#EF6461]">Holographic:</strong> +{enh.holographic.bonusMult} Multiplier
              </div>
              <div>
                <strong className="text-[#55DDE0]">Glass:</strong> ×{enh.glass.multiplyMult} Mult ({Math.round(enh.glass.breakChance * 100)}% break chance)
              </div>
              <div>
                <strong className="text-[#F5C451]">Golden:</strong> +${enh.golden.bonusCurrency} currency when scored
              </div>
              <div>
                <strong className="text-[#65D6A6]">Lucky:</strong> {Math.round(enh.lucky.chance * 100)}% chance for +{enh.lucky.bonusKnowledge} KP or +${enh.lucky.bonusCurrency}
              </div>
              <div>
                <strong className="text-[#C8AEFF]">Echo:</strong> Retriggers card +{enh.echo.retriggers} additional time
              </div>
            </div>
          </div>

          <div className="seasonal-well-cell rounded-[5px] p-3">
            <div className="mb-1.5 flex items-center gap-1.5 font-pixel text-xs font-bold uppercase tracking-wider text-[#EF6461]">
              <ShieldAlert className="h-3.5 w-3.5" />
              Final Exam Bosses
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#D8CEE8]">
              {allBosses.map((b) => (
                <div key={b.id} className="flex items-center gap-2">
                  <BossSprite bossId={b.id} size="xs" animated={false} />
                  <div className="min-w-0">
                    <strong className="text-[#F5C451]">{b.name}:</strong>{' '}
                    {b.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
});
