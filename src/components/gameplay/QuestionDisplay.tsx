import { Clock, Flame, Lightbulb, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { memo, useEffect, useMemo, useState } from 'react';
import { SymbioteQuestionTendrils } from '@/components/gameplay/DealerEntity';
import { getBossVisualTheme } from '@/engine/bossEngine';
import {
  ENTITY_TIMER_SECONDS,
  getWordCorruptionEffects,
  glitchWordDisplay,
} from '@/engine/entityEngine';
import type { BossDefinition, Difficulty, TriviaQuestion } from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';

interface QuestionDisplayProps {
  question: TriviaQuestion;
  questionNumber: number;
  streak: number;
  skipsRemaining?: number;
  canSkip?: boolean;
  revealedHint?: string | null;
  revealedClue?: string | null;
  entityAwakened?: boolean;
  entitySecondsLeft?: number;
  entityTimerMax?: number;
  corruptionLevel?: number;
  activeBoss?: BossDefinition | null;
  clockActive?: boolean;
  compactLayout?: boolean;
  reducedMotion?: boolean;
  onSkipQuestion?: () => void;
}

const DIFFICULTY_STYLES: Record<
  Difficulty,
  { ink: string; stars: string; label: string }
> = {
  easy: {
    ink: 'text-[#0E5A3E]',
    stars: '★',
    label: 'EASY',
  },
  medium: {
    ink: 'text-[#8C5404]',
    stars: '★★',
    label: 'MED',
  },
  hard: {
    ink: 'text-[#9E1B1E]',
    stars: '★★★',
    label: 'HARD',
  },
};

const CROWN_BULBS = Array.from({ length: 8 }, (_, idx) => idx);

export const QuestionDisplay = memo(function QuestionDisplay({
  question,
  questionNumber,
  streak,
  skipsRemaining = 0,
  canSkip = false,
  revealedHint = null,
  revealedClue = null,
  entityAwakened = false,
  entitySecondsLeft = ENTITY_TIMER_SECONDS,
  entityTimerMax = ENTITY_TIMER_SECONDS,
  corruptionLevel = 0,
  activeBoss = null,
  clockActive = false,
  compactLayout = false,
  reducedMotion = false,
  onSkipQuestion,
}: QuestionDisplayProps) {
  const [glitchTick, setGlitchTick] = useState(0);
  const diffStyle = DIFFICULTY_STYLES[question.difficulty];
  const leverActive = Boolean(canSkip && skipsRemaining > 0 && onSkipQuestion);
  const showCountdown = entityAwakened || clockActive;
  const bossTheme = activeBoss ? getBossVisualTheme(activeBoss.id) : null;
  const timerPct = Math.max(
    0,
    Math.min(100, Math.round((entitySecondsLeft / Math.max(1, entityTimerMax)) * 100))
  );
  const timerUrgent = entitySecondsLeft <= 10;

  const words = useMemo(
    () => question.question.split(/\s+/),
    [question.question]
  );
  const activeCorruption = entityAwakened ? corruptionLevel : 0;
  const wordModes = useMemo(
    () => getWordCorruptionEffects(words, question.id, activeCorruption),
    [words, question.id, activeCorruption]
  );

  useEffect(() => {
    audioEngine.playSlotReelSpin();
  }, [question.id]);

  useEffect(() => {
    if (!entityAwakened || corruptionLevel < 5 || reducedMotion) {
      setGlitchTick(0);
      return;
    }
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setGlitchTick((prev) => prev + 1);
    }, 450);
    return () => window.clearInterval(id);
  }, [entityAwakened, corruptionLevel, reducedMotion]);

  return (
    <div
      data-tour="slot-question"
      className="relative z-20 flex items-stretch gap-1.5 sm:gap-2"
    >
      {/* Authentic Vegas Casino Slot-Machine Cabinet */}
      <div className="relative flex-1">
        {entityAwakened && corruptionLevel >= 1 && (
          <SymbioteQuestionTendrils
            corruptionLevel={corruptionLevel}
            reducedMotion={reducedMotion}
          />
        )}
        <section
          className={`vegas-slot-chassis relative h-full overflow-hidden rounded-[10px] ${
            compactLayout ? 'p-2 sm:p-2.5' : 'p-3 sm:p-3.5'
          } ${
            entityAwakened && corruptionLevel >= 1
              ? 'ring-2 ring-[#EF4444]/75'
              : ''
          }`}
        >
        {/* Arched Marquee Crown Plate */}
        <div
          className={`vegas-slot-crown flex items-center justify-between gap-2 rounded-[5px] ${
            compactLayout ? 'mb-1.5 px-2.5 py-1' : 'mb-2 px-3.5 py-1.5'
          }`}
        >
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
              {CROWN_BULBS.slice(0, 4).map((i) => (
                <span
                  key={i}
                  className={`${compactLayout ? 'h-2 w-2' : 'h-2.5 w-2.5'} rounded-full ${
                    i % 2 === 0
                      ? 'bg-[#F5C451] shadow-[0_0_6px_#F5C451]'
                      : 'bg-[#EF6461] shadow-[0_0_6px_#EF6461]'
                  } ${reducedMotion ? '' : 'slot-marquee-bulb'}`}
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
            <span
              className={`font-marquee tracking-widest uppercase text-[#F5C451] drop-shadow-[0_1px_1px_#000] ${
                compactLayout ? 'text-sm sm:text-base' : 'text-base sm:text-lg xl:text-xl'
              }`}
            >
              ★ SHOWOFF 777 CASINO TRIVIA ★
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {activeBoss && bossTheme && (
              <span
                title={activeBoss.description}
                className="hidden sm:inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase"
                style={{
                  borderColor: `${bossTheme.accentHex}99`,
                  backgroundColor: `${bossTheme.accentHex}22`,
                  color: bossTheme.accentHex,
                }}
              >
                <ShieldAlert className="h-3 w-3" />
                {activeBoss.name}: {bossTheme.badgeText}
              </span>
            )}
            {showCountdown && (
              <>
                {entityAwakened && corruptionLevel > 0 && (
                  <span className="rounded-[3px] border border-[#EF4444]/60 bg-[#450A0A] px-1.5 py-0.5 font-mono-num text-[10px] font-bold uppercase text-[#F5C451]">
                    CORRUPT {corruptionLevel}/5
                  </span>
                )}
                <div
                  aria-live="polite"
                  className={`inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono-num text-xs font-extrabold ${
                    timerUrgent
                      ? 'border-[#EF4444] bg-[#991B1B] text-white animate-pulse'
                      : 'border-[#EF4444]/80 bg-[#29050B] text-[#FCA5A5]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>
                    00:{String(Math.max(0, entitySecondsLeft)).padStart(2, '0')}
                  </span>
                </div>
              </>
            )}
            {question.hint && (
              <span
                title="Hint stored for Encyclopedia / Cheat Sheet consumables (Phase 3)"
                className="hidden md:inline-flex items-center gap-1 rounded-[3px] border border-[#F5C451]/45 bg-[#1C080E] px-1.5 py-0.5 font-mono-num text-[10px] uppercase text-[#F2E8D5]"
              >
                <Lightbulb className="h-3 w-3 text-[#F5C451]" />
                Hint
              </span>
            )}
            {streak > 0 && (
              <div className="flex items-center gap-1 rounded-[3px] border border-[#F5C451] bg-[#1C080E] px-2 py-0.5 text-[11px] font-bold text-[#F5C451]">
                <Flame className="h-3 w-3 text-[#EF6461]" />
                <span className="font-mono-num">{streak}×</span>
              </div>
            )}
            <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
              {CROWN_BULBS.slice(4).map((i) => (
                <span
                  key={i}
                  className={`${compactLayout ? 'h-2 w-2' : 'h-2.5 w-2.5'} rounded-full ${
                    i % 2 === 0
                      ? 'bg-[#F5C451] shadow-[0_0_6px_#F5C451]'
                      : 'bg-[#EF6461] shadow-[0_0_6px_#EF6461]'
                  } ${reducedMotion ? '' : 'slot-marquee-bulb'}`}
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Chrome Bezel + 3 Cylindrical Ivory Drum Reels + Crimson Payline */}
        <div className={`vegas-reel-bezel relative ${compactLayout ? 'mb-1.5' : 'mb-2'}`}>
          {/* Left & Right Payline Pointer Triangles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -left-0.5 z-20 -translate-y-1/2 text-[10px] font-bold text-[#EF6461] drop-shadow"
          >
            ▶
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-0.5 z-20 -translate-y-1/2 text-[10px] font-bold text-[#EF6461] drop-shadow"
          >
            ◀
          </span>
          {/* Center Payline Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 top-1/2 z-10 h-[1px] -translate-y-1/2 bg-[#EF6461]/25"
          />

          <div className={`grid grid-cols-3 ${compactLayout ? 'gap-1' : 'gap-1.5'}`}>
            {/* Reel 1: Category */}
            <div
              className={`vegas-drum-reel overflow-hidden rounded-[3px] text-center ${
                compactLayout ? 'px-2 py-1' : 'px-3 py-2'
              }`}
            >
              <motion.div
                key={`r1_${question.id}`}
                initial={reducedMotion ? false : { y: -26, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 21 }}
                className={`truncate font-card-serif font-bold uppercase tracking-wide text-[#1D1510] ${
                  compactLayout ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm xl:text-base'
                }`}
              >
                {question.category}
              </motion.div>
            </div>

            {/* Reel 2: Difficulty & Base Jackpot */}
            <div
              className={`vegas-drum-reel overflow-hidden rounded-[3px] text-center ${
                compactLayout ? 'px-2 py-1' : 'px-3 py-2'
              }`}
            >
              <motion.div
                key={`r2_${question.id}`}
                initial={reducedMotion ? false : { y: -26, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 360,
                  damping: 21,
                  delay: reducedMotion ? 0 : 0.07,
                }}
                className={`truncate font-mono-num font-extrabold uppercase ${diffStyle.ink} ${
                  compactLayout ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm xl:text-base'
                }`}
              >
                {diffStyle.stars} {diffStyle.label} +{question.basePoints}
              </motion.div>
            </div>

            {/* Reel 3: Question Index & Format */}
            <div
              className={`vegas-drum-reel overflow-hidden rounded-[3px] text-center ${
                compactLayout ? 'px-2 py-1' : 'px-3 py-2'
              }`}
            >
              <motion.div
                key={`r3_${question.id}`}
                initial={reducedMotion ? false : { y: -26, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 360,
                  damping: 21,
                  delay: reducedMotion ? 0 : 0.14,
                }}
                className={`truncate font-mono-num font-extrabold uppercase text-[#2A1B52] ${
                  compactLayout ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm xl:text-base'
                }`}
              >
                777 · Q-{String(questionNumber).padStart(2, '0')} ·{' '}
                {question.type === 'numerical' || question.type === 'math'
                  ? 'NUM'
                  : 'LTR'}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Illuminated Jackpot Prompt Glass Display */}
        <div
          className={`vegas-led-screen relative overflow-hidden text-center ${
            compactLayout
              ? 'rounded-[4px] px-3 py-2 sm:px-5 sm:py-2'
              : 'min-h-[82px] flex flex-col items-center justify-center rounded-[5px] px-5 py-4 sm:px-7 sm:py-5'
          }`}
        >
          {entityAwakened && corruptionLevel >= 2 && !reducedMotion && (
            <div
              aria-hidden="true"
              className="corrupt-scan-tear absolute inset-x-0 top-0 z-20 h-12"
            />
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 left-1 h-1 w-1 rounded-full bg-[#C89B3C]/65"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 right-1 h-1 w-1 rounded-full bg-[#C89B3C]/65"
          />
          <motion.h1
            key={`q_${question.id}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.22,
              delay: reducedMotion ? 0 : 0.12,
            }}
            className={`relative z-10 mx-auto font-bold leading-snug text-[#F2E8D5] ${
              compactLayout
                ? 'max-w-3xl text-base sm:text-lg'
                : 'max-w-4xl text-lg sm:text-xl xl:text-2xl'
            } ${activeCorruption >= 1 ? 'corrupt-text-chromatic' : ''}`}
          >
            {activeCorruption >= 1 && !reducedMotion
              ? words.map((word, idx) => {
                  const mode = wordModes[idx] ?? 'clean';
                  const showStatic =
                    mode === 'glitch' && (glitchTick + idx) % 4 === 1;
                  const text = showStatic
                    ? glitchWordDisplay(word, glitchTick + idx)
                    : word;

                  const modeClass =
                    mode === 'redact'
                      ? 'corrupt-word-redact'
                      : mode === 'jitter'
                        ? 'corrupt-word-jitter'
                        : mode === 'blur'
                          ? 'corrupt-word-blur'
                          : mode === 'glitch' && showStatic
                            ? 'text-[#EF4444] tracking-wider'
                            : '';

                  return (
                    <span
                      key={`${question.id}_w_${idx}`}
                      className={modeClass}
                      style={
                        mode === 'redact' || mode === 'blur'
                          ? { animationDelay: `${(idx % 5) * 0.4}s` }
                          : undefined
                      }
                    >
                      {text}
                      {idx < words.length - 1 ? ' ' : ''}
                    </span>
                  );
                })
              : question.question}
          </motion.h1>

          {(revealedHint || revealedClue) && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {revealedHint && (
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#F5C451]/60 bg-[#F5C451]/12 px-2.5 py-1 font-mono-num text-xs text-[#F5C451]">
                  <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                  <span>Hint: {revealedHint}</span>
                </span>
              )}
              {revealedClue && (
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#55DDE0]/60 bg-[#55DDE0]/12 px-2.5 py-1 font-mono-num text-xs font-bold text-[#55DDE0]">
                  <span>{revealedClue}</span>
                </span>
              )}
            </div>
          )}

          {showCountdown && (
            <div className="mt-2.5 mx-auto max-w-md">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2B060D] border border-[#991B1B]/60">
                <div
                  className={`h-full transition-all duration-300 ${
                    timerUrgent ? 'bg-[#EF4444]' : 'bg-[#DC2626]'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
        </section>
      </div>

      {/* Mechanical One-Armed Bandit Pull Lever (sm+ viewports) */}
      <div className="hidden sm:flex items-center">
        <button
          type="button"
          disabled={!leverActive}
          onClick={onSkipQuestion}
          title={
            leverActive
              ? `Pull Lever: Spin Next Question (${skipsRemaining} Skips left)`
              : 'No Skips remaining this round'
          }
          aria-label={
            leverActive
              ? `Pull slot lever to skip question (${skipsRemaining} left)`
              : 'Slot lever disabled (no skips left)'
          }
          className={`group relative flex flex-col items-center justify-center rounded-r-[8px] border-2 border-l-0 border-[#D4A344] bg-gradient-to-b from-[#2B1F2E] to-[#140E1A] px-1 shadow-[0_6px_14px_rgba(0,0,0,0.65)] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            compactLayout ? 'h-[112px] w-10 py-1.5' : 'h-[146px] sm:h-[158px] w-12 py-2'
          }`}
        >
          {/* Steel elbow joint */}
          <span
            aria-hidden="true"
            className={`absolute -left-1.5 h-5 w-2 rounded-l-[3px] border border-[#94A3B8] bg-[#64748B] ${
              compactLayout ? 'bottom-5' : 'bottom-7'
            }`}
          />
          {/* Cherry Ball Knob */}
          <motion.span
            key={`lever_${question.id}`}
            initial={reducedMotion ? false : { y: compactLayout ? 34 : 40 }}
            animate={{ y: 0 }}
            whileHover={
              leverActive && !reducedMotion
                ? { y: compactLayout ? 8 : 10 }
                : undefined
            }
            whileTap={
              leverActive && !reducedMotion
                ? { y: compactLayout ? 32 : 38 }
                : undefined
            }
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className={`relative z-10 rounded-full border-2 border-[#F5C451] bg-gradient-to-br from-[#FF7B78] via-[#EF6461] to-[#8E1618] shadow-[0_2px_10px_rgba(239,100,97,0.7)] ${
              compactLayout ? 'h-6 w-6' : 'h-7 w-7'
            }`}
          />
          {/* Chrome Arm */}
          <span
            className={`rounded-full bg-gradient-to-r from-[#64748B] via-[#F2E8D5] to-[#475569] ${
              compactLayout ? 'h-10 w-2' : 'h-14 w-2.5'
            }`}
          />
          {/* Chrome Socket */}
          <span
            className={`rounded-[3px] border border-[#D4A344] bg-[#292039] ${
              compactLayout ? 'h-3.5 w-6' : 'h-4 w-7'
            }`}
          />
          <span
            className={`font-mono-num font-bold tracking-wider uppercase text-[#F5C451] ${
              compactLayout ? 'mt-0.5 text-[8px]' : 'mt-1 text-[9px]'
            }`}
          >
            SPIN
          </span>
        </button>
      </div>
    </div>
  );
});
