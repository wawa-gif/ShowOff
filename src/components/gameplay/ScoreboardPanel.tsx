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
import { memo } from 'react';
import {
  SeasonalEmblem,
  SeasonalGarlandBar,
} from '@/components/common/SeasonalDecor';
import { BossSprite } from '@/components/gameplay/BossSprite';
import { RunRoadmap } from '@/components/gameplay/RunRoadmap';
import { ScoringGuideBook } from '@/components/gameplay/ScoringGuideBook';
import { getBossById } from '@/engine/bossEngine';
import {
  ENTITY_MAX_CORRUPTION,
  getEntityTimerSeconds,
  getProctorScoreMultiplier,
} from '@/engine/entityEngine';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type {
  ActiveRunState,
  DetectedCombination,
  GameSettings,
} from '@/types/game';

interface ScoreboardPanelProps {
  run: ActiveRunState;
  previewKnowledge: number;
  previewMultiplier?: number;
  previewCombo: DetectedCombination | null;
  previewAllCombos?: DetectedCombination[];
  settings: GameSettings;
  seasonTheme: SeasonThemeConfig;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenPause: () => void;
}

export const ScoreboardPanel = memo(function ScoreboardPanel({
  run,
  previewKnowledge,
  previewMultiplier,
  previewCombo,
  previewAllCombos = [],
  settings,
  seasonTheme,
  onToggleMute,
  onOpenSettings,
  onOpenPause,
}: ScoreboardPanelProps) {
  const progressPct = Math.min(
    100,
    Math.round((run.roundScore / Math.max(1, run.roundConfig.targetScore)) * 100)
  );
  const multValue = previewMultiplier ?? (previewCombo ? previewCombo.multiplier : 0);
  const corruptionLevel = run.corruptionLevel ?? 0;
  const proctorMult = getProctorScoreMultiplier(
    Boolean(run.entityAwakened),
    corruptionLevel
  );
  const timerSecs = getEntityTimerSeconds(corruptionLevel);
  const isFinalExam = run.roundConfig.roundType === 'final_exam';
  const activeBoss = getBossById(run.roundConfig.bossId);
  const upcomingBoss = !activeBoss ? getBossById(run.anteBossId) : null;

  return (
    <aside className="broadcast-panel flex flex-col justify-between overflow-hidden rounded-[8px] lg:w-[320px] xl:w-[356px] lg:shrink-0 lg:self-start">
      {/* Festive Holiday / Season Garland Strip */}
      <SeasonalGarlandBar
        seasonTheme={seasonTheme}
        reducedMotion={settings.reducedMotion}
      />

      <div className="flex flex-1 flex-col gap-3 p-3.5 xl:p-4">
        {/* Top Broadcast Channel & Controls */}
        <div className="space-y-3">
          <div className="space-y-2 border-b border-[var(--season-panel-border)] pb-3">
            {/* Active Holiday / Season Banner */}
            <div className="seasonal-well-cell flex items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5">
              <div className="flex min-w-0 items-center gap-2">
                <SeasonalEmblem
                  seasonId={seasonTheme.id}
                  className="h-4 w-4 shrink-0"
                />
                <span
                  className="truncate font-pixel text-[11px] sm:text-xs font-bold tracking-wider uppercase"
                  style={{ color: seasonTheme.badgeColor }}
                >
                  {seasonTheme.panelRibbonLabel}
                </span>
              </div>
              <span
                className="font-mono-num shrink-0 text-[10px] font-bold uppercase"
                style={{ color: seasonTheme.accentPrimary }}
              >
                {seasonTheme.name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-[#EF6461]/60 bg-[#EF6461]/15 px-2 py-0.5 font-mono-num text-[11px] font-bold uppercase text-[#EF6461]">
                  <Radio className="h-3 w-3" />
                  CH-88
                </span>
                <span className="shrink-0 rounded-[3px] bg-[#F5C451] px-2.5 py-0.5 font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase text-[#171326]">
                  Ante {run.ante}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleMute}
                  title={settings.muted ? 'Unmute audio' : 'Mute audio'}
                  aria-label={settings.muted ? 'Unmute audio' : 'Mute audio'}
                  className="seasonal-well-cell rounded-[4px] p-1.5 text-[#D8CEE8] hover:border-[#F5C451] hover:text-white cursor-pointer"
                >
                  {settings.muted ? (
                    <VolumeX className="h-4 w-4 text-[#EF6461]" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#55DDE0]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="Settings"
                  aria-label="Open settings"
                  className="seasonal-well-cell rounded-[4px] p-1.5 text-[#D8CEE8] hover:border-[#F5C451] hover:text-white cursor-pointer"
                >
                  <Settings className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenPause}
                  title="Pause / Menu"
                  aria-label="Pause menu"
                  className="seasonal-well-cell rounded-[4px] p-1.5 text-[#D8CEE8] hover:border-[#F5C451] hover:text-white cursor-pointer"
                >
                  <Pause className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-pixel text-xl xl:text-2xl font-bold tracking-wide uppercase text-[#F2E8D5]">
                {run.roundConfig.title}
              </h2>
              <span className="font-mono-num truncate text-xs text-[#B8AED1]">
                SEED: {run.seed}
              </span>
            </div>

            {/* Compact Ante & Boss Progression Roadmap */}
            <RunRoadmap
              ante={run.ante}
              roundIndex={run.roundIndex}
              anteBossId={run.anteBossId}
              encounteredBossIds={run.encounteredBossIds}
              corrupted={Boolean(run.entityAwakened)}
              reducedMotion={settings.reducedMotion}
              variant="compact"
            />
          </div>

          {/* Target & Telemetry Group */}
          <div data-tour="scoreboard-telemetry" className="space-y-3">
            {/* Retro Television Scoreboard Well */}
            <div className="broadcast-screen rounded-[5px] p-3.5">
              <div className="flex items-baseline justify-between font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[#B8AED1]">
                <span>Round Score</span>
                <span>Goal</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <motion.span
                  key={run.roundScore}
                  initial={settings.reducedMotion ? false : { scale: 1.12 }}
                  animate={{ scale: 1 }}
                  className="font-marquee text-4xl xl:text-5xl leading-none text-[#F5C451]"
                >
                  {run.roundScore.toLocaleString()}
                </motion.span>
                <span className="font-mono-num text-base xl:text-lg font-bold text-[#F2E8D5]">
                  / {run.roundConfig.targetScore.toLocaleString()}
                </span>
              </div>
              <div className="mt-3 h-3.5 w-full overflow-hidden rounded-[3px] border border-[var(--season-panel-border)] bg-[var(--season-screen-bottom)]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${progressPct}%`,
                    background: 'var(--season-progress-gradient)',
                  }}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono-num text-xs text-[#B8AED1]">
                <span>{progressPct}% target</span>
                <span>Run: {run.totalRunScore.toLocaleString()}</span>
              </div>
            </div>

            {/* Distinct Knowledge Points × Multiplier Displays */}
            <div className="broadcast-screen rounded-[5px] p-3">
              <div className="mb-2 text-center font-mono-num text-[11px] font-bold tracking-widest uppercase text-[#B8AED1]">
                Hand Telemetry
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <motion.div
                  key={`kp_${previewKnowledge}`}
                  animate={
                    settings.reducedMotion || previewKnowledge === 0
                      ? undefined
                      : { scale: [1.07, 1] }
                  }
                  transition={{ duration: 0.16 }}
                  className="rounded-[5px] border-2 border-[#55DDE0]/55 bg-[var(--season-screen-bottom)] px-2.5 py-2 text-center shadow-[inset_0_0_12px_rgba(85,221,224,0.12)]"
                >
                  <div className="font-mono-num text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#55DDE0]">
                    Knowledge
                  </div>
                  <div className="font-marquee text-3xl xl:text-4xl leading-tight text-[#55DDE0]">
                    {previewKnowledge}
                  </div>
                </motion.div>

                <span className="font-marquee text-3xl text-[#F5C451]">×</span>

                <motion.div
                  key={`ml_${multValue}`}
                  animate={
                    settings.reducedMotion || multValue === 0
                      ? undefined
                      : { scale: [1.1, 1] }
                  }
                  transition={{ duration: 0.16 }}
                  className="rounded-[5px] border-2 border-[#EF6461]/55 bg-[var(--season-screen-bottom)] px-2.5 py-2 text-center shadow-[inset_0_0_12px_rgba(239,100,97,0.12)]"
                >
                  <div className="font-mono-num text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#EF6461]">
                    Mult
                  </div>
                  <div className="font-marquee text-3xl xl:text-4xl leading-tight text-[#EF6461]">
                    {multValue}
                  </div>
                </motion.div>
              </div>
              <div className="mt-2 text-center font-mono-num text-sm text-[#B8AED1]">
                Est. Yield:{' '}
                <span className="font-bold text-[#F5C451]">
                  {Math.round(previewKnowledge * multValue * proctorMult).toLocaleString()}
                </span>
                {run.entityAwakened && (
                  <span className="ml-1.5 rounded-[2px] border border-[#EF4444]/60 bg-[#450A0A] px-1.5 py-0.5 text-[10px] font-bold text-[#FCA5A5]">
                    ×{proctorMult} Proctor
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Contestant Resources */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="seasonal-well-cell rounded-[5px] px-3 py-2.5">
              <div className="font-mono-num text-[11px] uppercase tracking-wider text-[#B8AED1]">
                Hands
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-marquee text-3xl leading-none text-[#55DDE0]">
                  {run.handsRemaining}
                </span>
                <div className="flex gap-1">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-[2px] ${
                        i < run.handsRemaining
                          ? 'bg-[#55DDE0]'
                          : 'bg-[var(--season-slot-border)]/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="seasonal-well-cell rounded-[5px] px-3 py-2.5">
              <div className="font-mono-num text-[11px] uppercase tracking-wider text-[#B8AED1]">
                Discards
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-marquee text-3xl leading-none text-[#EF6461]">
                  {run.discardsRemaining}
                </span>
                <div className="flex gap-1">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-[2px] ${
                        i < run.discardsRemaining
                          ? 'bg-[#EF6461]'
                          : 'bg-[var(--season-slot-border)]/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="seasonal-well-cell rounded-[5px] px-3 py-2.5">
              <div className="font-mono-num text-[11px] uppercase tracking-wider text-[#B8AED1]">
                Skips
              </div>
              <div className="mt-1 flex items-center gap-2 font-mono-num text-lg font-bold text-[#F2E8D5]">
                <RotateCcw
                  className="h-4 w-4"
                  style={{ color: seasonTheme.accentSecondary }}
                />
                {run.skipsRemaining}
              </div>
            </div>

            <div className="seasonal-well-cell rounded-[5px] px-3 py-2.5">
              <div className="font-mono-num text-[11px] uppercase tracking-wider text-[#B8AED1]">
                Payout
              </div>
              <div className="mt-1 flex items-center gap-0.5 font-marquee text-3xl leading-none text-[#F5C451]">
                <DollarSign className="h-5 w-5" />
                {run.currency}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Scoring Guide Book */}
        <ScoringGuideBook
          combinationLevels={run.combinationLevels}
          bestCombination={previewCombo}
          activeCombinations={previewAllCombos}
          seasonTheme={seasonTheme}
        />

        {/* Broadcast Restriction / Boss Telemetry Plate */}
        <div
          className={`rounded-[5px] border px-3 py-2.5 text-xs sm:text-sm ${
            run.entityAwakened
              ? 'border-[#EF4444]/85 bg-[#29060D]'
              : isFinalExam
                ? 'border-[#EF6461]/60 bg-[#291726]'
                : 'seasonal-well-cell'
          }`}
        >
          {run.entityAwakened ? (
            <div className="space-y-1.5 text-[#FECACA]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-xs font-bold uppercase text-[#EF4444]">
                  CORRUPTION LV.{corruptionLevel}/{ENTITY_MAX_CORRUPTION}
                </span>
                <span className="font-mono-num whitespace-nowrap text-xs font-bold text-[#F5C451]">
                  {timerSecs}s • ×{proctorMult}
                </span>
              </div>
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: ENTITY_MAX_CORRUPTION }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-[2px] ${
                      i < corruptionLevel ? 'bg-[#EF4444]' : 'bg-[#450A0A]'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : isFinalExam ? (
            <div className="flex items-center gap-2.5 text-[#EF6461]">
              {activeBoss ? (
                <BossSprite
                  bossId={activeBoss.id}
                  corrupted={Boolean(run.entityAwakened)}
                  size="sm"
                  animated={!settings.reducedMotion}
                />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="font-pixel text-xs font-bold uppercase text-[#F5C451]">
                  {activeBoss ? `Boss: ${activeBoss.name}` : 'Final Exam Broadcast'}
                </div>
                <p className="text-xs text-[#FEE2E2]/90">
                  {activeBoss
                    ? activeBoss.description
                    : 'Escalated score target & harder trivia feed.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-1 text-[#B8AED1]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <SeasonalEmblem
                    seasonId={seasonTheme.id}
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span className="truncate font-mono-num text-xs uppercase">
                    Signal: Nominal
                  </span>
                </div>
                <span className="font-mono-num whitespace-nowrap text-xs font-bold text-[#65D6A6]">
                  Streak {run.streak}
                </span>
              </div>
              {upcomingBoss && (
                <div className="flex items-center gap-1.5 font-mono-num text-[10px] text-[#F5C451]/90">
                  <BossSprite
                    bossId={upcomingBoss.id}
                    corrupted={Boolean(run.entityAwakened)}
                    size="xs"
                    animated={false}
                    className="h-6 w-6"
                  />
                  <span className="truncate">
                    Ante {run.ante} Boss: {upcomingBoss.name}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
});
