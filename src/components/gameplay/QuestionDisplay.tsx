import { Flame, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import type { Difficulty, TriviaQuestion } from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';

interface QuestionDisplayProps {
  question: TriviaQuestion;
  questionNumber: number;
  streak: number;
  skipsRemaining?: number;
  canSkip?: boolean;
  reducedMotion?: boolean;
  onSkipQuestion?: () => void;
}

const DIFFICULTY_STYLES: Record<
  Difficulty,
  { text: string; label: string }
> = {
  easy: {
    text: 'text-[#65D6A6]',
    label: 'EASY',
  },
  medium: {
    text: 'text-[#F5C451]',
    label: 'MEDIUM',
  },
  hard: {
    text: 'text-[#EF6461]',
    label: 'HARD',
  },
};

const MARQUEE_BULBS = Array.from({ length: 10 }, (_, idx) => idx);

export function QuestionDisplay({
  question,
  questionNumber,
  streak,
  skipsRemaining = 0,
  canSkip = false,
  reducedMotion = false,
  onSkipQuestion,
}: QuestionDisplayProps) {
  const diffStyle = DIFFICULTY_STYLES[question.difficulty];
  const leverActive = Boolean(canSkip && skipsRemaining > 0 && onSkipQuestion);

  useEffect(() => {
    audioEngine.playSlotReelSpin();
  }, [question.id]);

  return (
    <div
      data-tour="slot-question"
      className="relative flex items-stretch gap-2"
    >
      {/* Main Retro Slot-Machine Cabinet */}
      <section className="slot-cabinet relative flex-1 overflow-hidden rounded-[8px] px-3 py-2 sm:px-4 sm:py-2.5">
        {/* Top Marquee Bulb Header Strip */}
        <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#594420] pb-1">
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
              {MARQUEE_BULBS.slice(0, 5).map((i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full bg-[#F5C451] shadow-[0_0_6px_#F5C451] ${
                    reducedMotion ? '' : 'slot-marquee-bulb'
                  }`}
                  style={{ animationDelay: `${i * 0.22}s` }}
                />
              ))}
            </div>
            <span className="font-marquee text-sm sm:text-base tracking-widest uppercase text-[#F5C451]">
              CH-88 TRIVIA SLOTS
            </span>
          </div>

          <div className="flex items-center gap-2">
            {question.hint && (
              <span
                title="Hint stored for Encyclopedia / Cheat Sheet consumables (Phase 3)"
                className="hidden sm:inline-flex items-center gap-1 rounded-[3px] border border-[#594420] bg-[#101521] px-2 py-0.5 font-mono-num text-[10px] uppercase text-[#B8AED1]"
              >
                <Lightbulb className="h-3 w-3 text-[#F5C451]" />
                Hint Ready
              </span>
            )}
            {streak > 0 && (
              <div className="flex items-center gap-1 rounded-[3px] border border-[#F5C451]/60 bg-[#F5C451]/15 px-2 py-0.5 text-xs font-bold text-[#F5C451]">
                <Flame className="h-3.5 w-3.5" />
                <span className="font-mono-num">{streak} Streak</span>
              </div>
            )}
            <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
              {MARQUEE_BULBS.slice(5).map((i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full bg-[#55DDE0] shadow-[0_0_6px_#55DDE0] ${
                    reducedMotion ? '' : 'slot-marquee-bulb'
                  }`}
                  style={{ animationDelay: `${i * 0.22}s` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 3 Mechanical Drum Reels */}
        <div className="mb-1.5 grid grid-cols-3 gap-1.5 sm:gap-2">
          {/* Reel 1: Category */}
          <div className="slot-reel-window overflow-hidden rounded-[4px] px-2 py-1 text-center">
            <motion.div
              key={`r1_${question.id}`}
              initial={reducedMotion ? false : { y: -22, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              className="truncate font-pixel text-[11px] sm:text-xs font-bold uppercase text-[#55DDE0]"
            >
              {question.category}
            </motion.div>
          </div>

          {/* Reel 2: Difficulty & Points */}
          <div className="slot-reel-window overflow-hidden rounded-[4px] px-2 py-1 text-center">
            <motion.div
              key={`r2_${question.id}`}
              initial={reducedMotion ? false : { y: -22, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                type: 'spring',
                stiffness: 360,
                damping: 22,
                delay: reducedMotion ? 0 : 0.07,
              }}
              className={`truncate font-mono-num text-[11px] sm:text-xs font-bold uppercase ${diffStyle.text}`}
            >
              {diffStyle.label} · +{question.basePoints}
            </motion.div>
          </div>

          {/* Reel 3: Question Index & Format */}
          <div className="slot-reel-window overflow-hidden rounded-[4px] px-2 py-1 text-center">
            <motion.div
              key={`r3_${question.id}`}
              initial={reducedMotion ? false : { y: -22, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                type: 'spring',
                stiffness: 360,
                damping: 22,
                delay: reducedMotion ? 0 : 0.14,
              }}
              className="truncate font-mono-num text-[11px] sm:text-xs font-bold uppercase text-[#C8AEFF]"
            >
              Q-{String(questionNumber).padStart(2, '0')} ·{' '}
              {question.type === 'numerical' || question.type === 'math'
                ? 'NUM'
                : 'SPELL'}
            </motion.div>
          </div>
        </div>

        {/* Illuminated Jackpot Prompt Display */}
        <div className="broadcast-screen relative overflow-hidden rounded-[4px] border-[#594420] px-3 py-2 sm:px-4 sm:py-2 text-center">
          <motion.h1
            key={`q_${question.id}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.22,
              delay: reducedMotion ? 0 : 0.12,
            }}
            className="mx-auto max-w-3xl text-base sm:text-lg font-bold leading-snug text-[#F2E8D5]"
          >
            {question.question}
          </motion.h1>
        </div>
      </section>

      {/* Mechanical Slot Pull-Lever (sm+ viewports, pulls to spin/skip question) */}
      <div className="hidden sm:flex flex-col items-center justify-center">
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
          className="group relative flex h-full w-9 flex-col items-center justify-center rounded-[6px] border-2 border-[#594420] bg-[#1A142B] px-1 py-2 shadow-inner cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          {/* Ball Knob */}
          <motion.span
            key={`lever_${question.id}`}
            initial={reducedMotion ? false : { y: 36 }}
            animate={{ y: 0 }}
            whileHover={leverActive && !reducedMotion ? { y: 8 } : undefined}
            whileTap={leverActive && !reducedMotion ? { y: 34 } : undefined}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className="relative z-10 h-5 w-5 rounded-full border-2 border-[#F5C451] bg-gradient-to-br from-[#EF6461] to-[#9E2120] shadow-[0_2px_8px_rgba(239,100,97,0.6)]"
          />
          {/* Chrome Shaft */}
          <span className="h-12 w-1.5 rounded-full bg-gradient-to-r from-[#94A3B8] via-[#F2E8D5] to-[#64748B]" />
          {/* Pivot Housing */}
          <span className="h-3.5 w-5 rounded-[2px] border border-[#7C5C24] bg-[#292039]" />
          <span className="mt-1 font-mono-num text-[8px] font-bold uppercase text-[#F5C451]">
            SPIN
          </span>
        </button>
      </div>
    </div>
  );
}
