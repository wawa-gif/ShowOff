import { Home, Radio, RotateCcw, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import type { ActiveRunState } from '@/types/game';

interface RunEndScreenProps {
  victory: boolean;
  run: ActiveRunState;
  reducedMotion?: boolean;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export function RunEndScreen({
  victory,
  run,
  reducedMotion = false,
  onPlayAgain,
  onMainMenu,
}: RunEndScreenProps) {
  const accuracy =
    run.questionsAnsweredInRun > 0
      ? Math.round((run.correctInRun / run.questionsAnsweredInRun) * 100)
      : 0;

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="broadcast-panel w-full max-w-lg rounded-[6px] p-6 sm:p-8 text-center"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[4px] border-2 border-[#413363] bg-[#101521]">
          {victory ? (
            <Trophy className="h-9 w-9 text-[#F5C451]" />
          ) : (
            <Radio className="h-9 w-9 text-[#EF6461]" />
          )}
        </div>

        <div className="font-mono-num text-[11px] font-bold tracking-widest uppercase text-[#B8AED1]">
          {victory ? 'CH-88 · Grand Finale' : 'CH-88 · Transmission Terminated'}
        </div>

        <h1
          className={`font-marquee mt-1 text-4xl sm:text-5xl uppercase tracking-wide ${
            victory ? 'text-[#F5C451]' : 'text-[#EF6461]'
          }`}
        >
          {victory ? 'SHOW COMPLETE' : 'SIGNAL LOST'}
        </h1>
        <p className="mt-2 text-sm text-[#D8CEE8]">
          {victory
            ? 'You conquered all 8 Antes and mastered the dimensional broadcast!'
            : `Out of hands in Ante ${run.ante} — ${run.roundConfig.title}.`}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Total Run Score
            </div>
            <div className="font-marquee mt-0.5 text-2xl text-[#F5C451]">
              {run.totalRunScore.toLocaleString()}
            </div>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Highest Ante
            </div>
            <div className="font-marquee mt-0.5 text-2xl text-[#55DDE0]">
              Ante {run.ante} ({run.roundConfig.title})
            </div>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Correct Rate
            </div>
            <div className="font-marquee mt-0.5 text-2xl text-[#65D6A6]">
              {run.correctInRun}/{run.questionsAnsweredInRun} ({accuracy}%)
            </div>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Broadcast Seed
            </div>
            <div className="font-marquee mt-0.5 text-2xl text-[#F2E8D5]">
              {run.seed}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="arcade-btn flex flex-1 items-center justify-center gap-2 rounded-[4px] border-2 border-[#F5C451] bg-[#F5C451] px-5 py-3 font-pixel text-sm font-bold uppercase tracking-wider text-[#171326] shadow-[0_4px_0_#946809] hover:brightness-105 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            New Run
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="arcade-btn flex flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#413363] bg-[#101521] px-5 py-3 font-pixel text-sm font-bold uppercase tracking-wider text-[#F2E8D5] hover:border-[#F5C451] cursor-pointer"
          >
            <Home className="h-4 w-4" />
            Main Menu
          </button>
        </div>
      </motion.div>
    </div>
  );
}
