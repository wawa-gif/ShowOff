import {
  BookOpen,
  DollarSign,
  Pause,
  Settings,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { memo, useMemo, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import {
  SeasonalEmblem,
  SeasonalGarlandBar,
} from '@/components/common/SeasonalDecor';
import balance from '@/data/balance.json';
import { getAllBosses, getBossById } from '@/engine/bossEngine';
import { getAllCombinationsWithLevels } from '@/engine/combinationEngine';
import {
  ENTITY_MAX_CORRUPTION,
  getProctorScoreMultiplier,
} from '@/engine/entityEngine';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type {
  ActiveRunState,
  DetectedCombination,
  GameSettings,
} from '@/types/game';

interface MobileHudBarProps {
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

export const MobileHudBar = memo(function MobileHudBar({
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
}: MobileHudBarProps) {
  const [guideOpen, setGuideOpen] = useState(false);

  const progressPct = Math.min(
    100,
    Math.round((run.roundScore / Math.max(1, run.roundConfig.targetScore)) * 100)
  );
  const multValue =
    previewMultiplier ?? (previewCombo ? previewCombo.multiplier : 0);
  const corruptionLevel = run.corruptionLevel ?? 0;
  const proctorMult = getProctorScoreMultiplier(
    Boolean(run.entityAwakened),
    corruptionLevel
  );
  const activeBoss = getBossById(run.roundConfig.bossId);
  const upcomingBoss = !activeBoss ? getBossById(run.anteBossId) : null;

  const entries = useMemo(
    () => getAllCombinationsWithLevels(run.combinationLevels),
    [run.combinationLevels]
  );
  const activeIds = useMemo(
    () => new Set(previewAllCombos.map((c) => c.id)),
    [previewAllCombos]
  );
  const allBosses = useMemo(() => getAllBosses(), []);
  const enh = balance.enhancements;
  const diff = balance.difficultyBasePoints;

  return (
    <>
      <header className="broadcast-panel lg:hidden overflow-hidden rounded-[8px]">
        <SeasonalGarlandBar
          seasonTheme={seasonTheme}
          reducedMotion={settings.reducedMotion}
        />

        <div className="space-y-1.5 p-2 sm:p-2.5">
          {/* Row 1: Ante/Round + Score Progress + Resources + Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <SeasonalEmblem
                seasonId={seasonTheme.id}
                className="h-3.5 w-3.5 shrink-0"
              />
              <span className="shrink-0 rounded-[3px] bg-[#F5C451] px-1.5 py-0.5 font-pixel text-[11px] font-bold uppercase text-[#171326]">
                A{run.ante}
              </span>
              <span className="truncate font-pixel text-sm font-bold uppercase text-[#F2E8D5]">
                {run.roundConfig.title}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                aria-label="Open Scoring Guide Book"
                title="Scoring Guide Book"
                className="seasonal-well-cell touch-manipulation-safe rounded-[4px] p-1.5 text-[#F5C451] active:scale-95 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={settings.muted ? 'Unmute audio' : 'Mute audio'}
                className="seasonal-well-cell touch-manipulation-safe rounded-[4px] p-1.5 text-[#D8CEE8] active:scale-95 cursor-pointer"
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
                aria-label="Open settings"
                className="seasonal-well-cell touch-manipulation-safe rounded-[4px] p-1.5 text-[#D8CEE8] active:scale-95 cursor-pointer"
              >
                <Settings className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenPause}
                aria-label="Pause menu"
                className="seasonal-well-cell touch-manipulation-safe rounded-[4px] p-1.5 text-[#D8CEE8] active:scale-95 cursor-pointer"
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Score bar + Hands/Discards/Currency */}
          <div className="flex items-center justify-between gap-2">
            <div className="broadcast-screen flex-1 min-w-0 rounded-[4px] px-2.5 py-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-marquee text-xl leading-none text-[#F5C451]">
                  {run.roundScore.toLocaleString()}
                </span>
                <span className="font-mono-num text-[11px] font-bold text-[#F2E8D5]/90">
                  / {run.roundConfig.targetScore.toLocaleString()}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-[2px] bg-[var(--season-screen-bottom)]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${progressPct}%`,
                    background: 'var(--season-progress-gradient)',
                  }}
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 font-mono-num text-xs font-bold">
              <span
                title="Hands remaining"
                className="seasonal-well-cell rounded-[4px] px-2 py-1 text-[#55DDE0]"
              >
                H:{run.handsRemaining}
              </span>
              <span
                title="Discards remaining"
                className="seasonal-well-cell rounded-[4px] px-2 py-1 text-[#EF6461]"
              >
                D:{run.discardsRemaining}
              </span>
              <span
                title="Currency"
                className="seasonal-well-cell inline-flex items-center rounded-[4px] px-2 py-1 text-[#F5C451]"
              >
                <DollarSign className="h-3 w-3" />
                {run.currency}
              </span>
            </div>
          </div>

          {/* Row 3 (Tour Anchor): Compact Hand Telemetry + Boss / Proctor indicator */}
          <div
            data-tour="scoreboard-telemetry"
            className="flex flex-wrap items-center justify-between gap-1.5 rounded-[4px] border border-[var(--season-panel-border)] bg-[var(--season-screen-bottom)] px-2.5 py-1.5"
          >
            <div className="flex items-center gap-1.5 font-mono-num text-xs font-bold">
              <span className="rounded bg-[#0A2230] px-1.5 py-0.5 text-[#55DDE0]">
                {previewKnowledge} PTS
              </span>
              <span className="text-[#F5C451]">×</span>
              <span className="rounded bg-[#2B1018] px-1.5 py-0.5 text-[#EF6461]">
                {multValue}×
              </span>
              <span className="text-[#B8AED1]">=</span>
              <span className="text-[#F5C451]">
                {Math.round(
                  previewKnowledge * multValue * proctorMult
                ).toLocaleString()}
              </span>
            </div>

            {run.entityAwakened ? (
              <span className="font-mono-num rounded bg-[#450A0A] px-1.5 py-0.5 text-[10px] font-bold text-[#FCA5A5]">
                PROCTOR LV.{corruptionLevel}/{ENTITY_MAX_CORRUPTION} • ×
                {proctorMult}
              </span>
            ) : activeBoss ? (
              <span className="inline-flex max-w-full items-center gap-1 truncate font-mono-num text-[10px] font-bold text-[#EF6461]">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                {activeBoss.name}: {activeBoss.description}
              </span>
            ) : upcomingBoss ? (
              <span className="truncate font-mono-num text-[10px] text-[#F5C451]/85">
                Boss: {upcomingBoss.name}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Scoring Guide Book"
        subtitle="Suit/Poker × Trivia Synergy, Enhancements & Boss Rules"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-3 text-xs">
          <div className="seasonal-well-cell rounded-[5px] p-3">
            <div className="font-mono-num font-bold uppercase text-[#F5C451]">
              Score = (Q + Cards) × (Trivia × Suit/Poker)
            </div>
            <p className="mt-1 text-[#D8CEE8]">
              Pair a Suit/Poker hand with a special Trivia combo (Double Letter+)
              to multiply both multipliers together! Easy +{diff.easy} • Med +
              {diff.medium} • Hard +{diff.hard}
            </p>
          </div>

          <div className="grid max-h-[240px] gap-1.5 overflow-y-auto pr-1">
            {entries.map((entry) => {
              const isBest = previewCombo?.id === entry.id;
              const isSecondary = !isBest && activeIds.has(entry.id);
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-2 rounded-[4px] border px-2.5 py-1.5 ${
                    isBest
                      ? 'border-[#F5C451] bg-[#F5C451]/15'
                      : isSecondary
                        ? 'border-[#55DDE0]/60 bg-[#55DDE0]/10'
                        : 'seasonal-well-cell'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono-num rounded-[2px] px-1 text-[8px] font-bold uppercase ${
                          entry.category === 'poker'
                            ? 'bg-[#4C1D42] text-[#FBCFE8]'
                            : 'bg-[#1D3B52] text-[#55DDE0]'
                        }`}
                      >
                        {entry.category === 'poker' ? 'SUIT' : 'TRIV'}
                      </span>
                      <span className="truncate font-pixel font-bold text-[#F2E8D5]">
                        {entry.name} (Lv.{entry.level})
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#B8AED1]">
                      {entry.description}
                    </p>
                  </div>
                  <span className="font-marquee shrink-0 rounded bg-[#EF6461] px-2 py-0.5 text-base leading-none text-white">
                    {entry.multiplier}×
                  </span>
                </div>
              );
            })}
          </div>

          <div className="seasonal-well-cell rounded-[5px] p-2.5 text-[11px] text-[#D8CEE8]">
            <div className="mb-1 font-pixel font-bold uppercase text-[#9B6DFF]">
              Enhancements
            </div>
            Foil +{enh.foil.bonusKnowledge} KP • Holo +{enh.holographic.bonusMult}{' '}
            Mult • Glass ×{enh.glass.multiplyMult} • Gold +$
            {enh.golden.bonusCurrency} • Lucky +{enh.lucky.bonusKnowledge} KP /
            +$
            {enh.lucky.bonusCurrency} • Echo Retriggers
          </div>

          <div className="seasonal-well-cell rounded-[5px] p-2.5 text-[11px] text-[#D8CEE8]">
            <div className="mb-1 font-pixel font-bold uppercase text-[#EF6461]">
              Final Exam Bosses
            </div>
            <div className="space-y-1">
              {allBosses.map((b) => (
                <div key={b.id}>
                  <strong className="text-[#F5C451]">{b.name}:</strong>{' '}
                  {b.description}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
});
