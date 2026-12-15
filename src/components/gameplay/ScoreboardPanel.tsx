import {
  DollarSign,
  Pause,
  Radio,
  RotateCcw,
  Settings,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import type {
  ActiveRunState,
  DetectedCombination,
  GameSettings,
} from '@/types/game';

interface ScoreboardPanelProps {
  run: ActiveRunState;
  previewKnowledge: number;
  previewCombo: DetectedCombination | null;
  settings: GameSettings;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenPause: () => void;
}

export function ScoreboardPanel({
  run,
  previewKnowledge,
  previewCombo,
  settings,
  onToggleMute,
  onOpenSettings,
  onOpenPause,
}: ScoreboardPanelProps) {
  const progressPct = Math.min(
    100,
    Math.round((run.roundScore / Math.max(1, run.roundConfig.targetScore)) * 100)
  );
  const multValue = previewCombo ? previewCombo.multiplier : 0;
  const isFinalExam = run.roundConfig.roundType === 'final_exam';

  return (
    <aside className="broadcast-panel flex flex-col justify-between gap-2.5 rounded-[6px] p-3 lg:w-[276px] lg:shrink-0">
      {/* Top Broadcast Channel & Controls */}
      <div className="space-y-2.5">
        <div className="space-y-1.5 border-b border-[#413363] pb-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-[#EF6461]/60 bg-[#EF6461]/15 px-1.5 py-0.5 font-mono-num text-[10px] font-bold uppercase text-[#EF6461]">
                <Radio className="h-2.5 w-2.5" />
                CH-88
              </span>
              <span className="shrink-0 rounded-[3px] bg-[#F5C451] px-2 py-0.5 font-pixel text-xs font-bold tracking-wider uppercase text-[#171326]">
                Ante {run.ante}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onToggleMute}
                title={settings.muted ? 'Unmute audio' : 'Mute audio'}
                aria-label={settings.muted ? 'Unmute audio' : 'Mute audio'}
                className="rounded-[4px] border border-[#413363] bg-[#101521] p-1.5 text-[#D8CEE8] hover:border-[#F5C451] hover:text-white cursor-pointer"
              >
                {settings.muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#EF6461]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#55DDE0]" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                title="Settings"
                aria-label="Open settings"
                className="rounded-[4px] border border-[#413363] bg-[#101521] p-1.5 text-[#D8CEE8] hover:border-[#F5C451] hover:text-white cursor-pointer"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenPause}
                title="Pause / Menu"
                aria-label="Pause menu"
                className="rounded-[4px] border border-[#413363] bg-[#101521] p-1.5 text-[#D8CEE8] hover:border-[#F5C451] hover:text-white cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-pixel text-lg font-bold tracking-wide uppercase text-[#F2E8D5]">
              {run.roundConfig.title}
            </h2>
            <span className="font-mono-num truncate text-[11px] text-[#B8AED1]">
              SEED: {run.seed}
            </span>
          </div>
        </div>

        {/* Target & Telemetry Group */}
        <div data-tour="scoreboard-telemetry" className="space-y-3">
        {/* Retro Television Scoreboard Well */}
        <div className="broadcast-screen rounded-[4px] p-3">
          <div className="flex items-baseline justify-between font-mono-num text-[10px] font-semibold uppercase tracking-widest text-[#B8AED1]">
            <span>Round Score</span>
            <span>Goal</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <motion.span
              key={run.roundScore}
              initial={settings.reducedMotion ? false : { scale: 1.12 }}
              animate={{ scale: 1 }}
              className="font-marquee text-3xl leading-none text-[#F5C451]"
            >
              {run.roundScore.toLocaleString()}
            </motion.span>
            <span className="font-mono-num text-sm font-bold text-[#F2E8D5]">
              / {run.roundConfig.targetScore.toLocaleString()}
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[2px] border border-[#413363] bg-[#171326]">
            <div
              className="h-full bg-gradient-to-r from-[#55DDE0] via-[#9B6DFF] to-[#65D6A6] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono-num text-[11px] text-[#B8AED1]">
            <span>{progressPct}% target</span>
            <span>Run: {run.totalRunScore.toLocaleString()}</span>
          </div>
        </div>

        {/* Distinct Knowledge Points × Multiplier Displays */}
        <div className="broadcast-screen rounded-[4px] p-2.5">
          <div className="mb-1.5 text-center font-mono-num text-[10px] font-bold tracking-widest uppercase text-[#B8AED1]">
            Hand Telemetry
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
            <motion.div
              key={`kp_${previewKnowledge}`}
              animate={
                settings.reducedMotion || previewKnowledge === 0
                  ? undefined
                  : { scale: [1.07, 1] }
              }
              transition={{ duration: 0.16 }}
              className="rounded-[4px] border-2 border-[#55DDE0]/55 bg-[#101521] px-2 py-1.5 text-center shadow-[inset_0_0_12px_rgba(85,221,224,0.12)]"
            >
              <div className="font-mono-num text-[9px] font-bold tracking-wider uppercase text-[#55DDE0]">
                Knowledge
              </div>
              <div className="font-marquee text-2xl leading-tight text-[#55DDE0]">
                {previewKnowledge}
              </div>
            </motion.div>

            <span className="font-marquee text-2xl text-[#F5C451]">×</span>

            <motion.div
              key={`ml_${multValue}`}
              animate={
                settings.reducedMotion || multValue === 0
                  ? undefined
                  : { scale: [1.1, 1] }
              }
              transition={{ duration: 0.16 }}
              className="rounded-[4px] border-2 border-[#EF6461]/55 bg-[#101521] px-2 py-1.5 text-center shadow-[inset_0_0_12px_rgba(239,100,97,0.12)]"
            >
              <div className="font-mono-num text-[9px] font-bold tracking-wider uppercase text-[#EF6461]">
                Mult
              </div>
              <div className="font-marquee text-2xl leading-tight text-[#EF6461]">
                {multValue}
              </div>
            </motion.div>
          </div>
          <div className="mt-1.5 text-center font-mono-num text-xs text-[#B8AED1]">
            Est. Yield:{' '}
            <span className="font-bold text-[#F5C451]">
              {(previewKnowledge * multValue).toLocaleString()}
            </span>
          </div>
        </div>
        </div>

        {/* Contestant Resources */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[4px] border border-[#413363] bg-[#101521] px-2.5 py-2">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Hands
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="font-marquee text-2xl leading-none text-[#55DDE0]">
                {run.handsRemaining}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: 4 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 w-2 rounded-[2px] ${
                      i < run.handsRemaining ? 'bg-[#55DDE0]' : 'bg-[#292039]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#413363] bg-[#101521] px-2.5 py-2">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Discards
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="font-marquee text-2xl leading-none text-[#EF6461]">
                {run.discardsRemaining}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 w-2 rounded-[2px] ${
                      i < run.discardsRemaining
                        ? 'bg-[#EF6461]'
                        : 'bg-[#292039]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#413363] bg-[#101521] px-2.5 py-2">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Skips
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono-num text-base font-bold text-[#F2E8D5]">
              <RotateCcw className="h-3.5 w-3.5 text-[#9B6DFF]" />
              {run.skipsRemaining}
            </div>
          </div>

          <div className="rounded-[4px] border border-[#413363] bg-[#101521] px-2.5 py-2">
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Payout
            </div>
            <div className="mt-0.5 flex items-center gap-0.5 font-marquee text-2xl leading-none text-[#F5C451]">
              <DollarSign className="h-4 w-4" />
              {run.currency}
            </div>
          </div>
        </div>
      </div>

      {/* Broadcast Restriction / Boss Telemetry Plate */}
      <div
        className={`rounded-[4px] border px-2.5 py-2 text-xs ${
          isFinalExam
            ? 'border-[#EF6461]/60 bg-[#291726]'
            : 'border-[#413363] bg-[#101521]'
        }`}
      >
        {isFinalExam ? (
          <div className="flex items-start gap-2 text-[#EF6461]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-pixel text-xs font-bold uppercase text-[#F5C451]">
                Final Exam Broadcast
              </div>
              <p className="text-[11px] text-[#F2E8D5]/85">
                Escalated score target &amp; harder trivia feed.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between text-[#B8AED1]">
            <span className="font-mono-num text-[11px] uppercase">
              Signal: Nominal
            </span>
            <span className="font-mono-num whitespace-nowrap text-[11px] font-bold text-[#65D6A6]">
              Streak {run.streak}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
