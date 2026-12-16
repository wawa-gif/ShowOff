import { Check, Crown, Map as MapIcon, ShieldAlert } from 'lucide-react';
import { memo, useMemo, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { BossSprite } from '@/components/gameplay/BossSprite';
import { getBossById, getBossVisualTheme } from '@/engine/bossEngine';
import { getRoundConfig, MAX_STANDARD_ANTE } from '@/engine/progressionEngine';

interface RunRoadmapProps {
  ante: number;
  roundIndex: number;
  roundCompleted?: boolean;
  anteBossId?: string | null;
  encounteredBossIds?: readonly string[];
  corrupted?: boolean;
  reducedMotion?: boolean;
  variant?: 'compact' | 'banner';
}

const ROUND_SHORT_LABELS = ['Pop Quiz', 'Midterm', 'Boss Exam'] as const;

function getDistanceLabel(roundIndex: number, roundCompleted: boolean): string {
  if (roundCompleted) {
    if (roundIndex === 0) return '1 Round to Boss';
    if (roundIndex === 1) return 'Boss Exam Next!';
    return 'Ante Cleared!';
  }
  if (roundIndex === 0) return '2 Rounds to Boss';
  if (roundIndex === 1) return '1 Round to Boss';
  return 'Boss Exam Active';
}

export const RunRoadmap = memo(function RunRoadmap({
  ante,
  roundIndex,
  roundCompleted = false,
  anteBossId,
  encounteredBossIds = [],
  corrupted = false,
  reducedMotion = false,
  variant = 'compact',
}: RunRoadmapProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const anteBoss = getBossById(anteBossId);
  const bossTheme = getBossVisualTheme(anteBoss?.id);
  const distanceLabel = getDistanceLabel(roundIndex, roundCompleted);

  const currentRounds = useMemo(
    () => [0, 1, 2].map((idx) => getRoundConfig(ante, idx, idx === 2 ? anteBossId : null)),
    [ante, anteBossId]
  );

  const nextRoundIdx = roundCompleted ? roundIndex + 1 : roundIndex;
  const isBossActive = !roundCompleted && roundIndex === 2;
  const isBossNext = roundCompleted && roundIndex === 1;

  const distanceBadgeClass = isBossActive
    ? 'border-[#EF4444] bg-[#7F1D1D] text-[#FEE2E2]'
    : isBossNext || (!roundCompleted && roundIndex === 1)
      ? 'border-[#F5C451] bg-[#451A03] text-[#FEF08A]'
      : 'border-[#55DDE0]/55 bg-[#0E2433] text-[#55DDE0]';

  const anteSchedule = useMemo(() => {
    const total = Math.max(MAX_STANDARD_ANTE, ante);
    return Array.from({ length: total }, (_, i) => {
      const a = i + 1;
      const r0 = getRoundConfig(a, 0);
      const r2 = getRoundConfig(a, 2);
      return { ante: a, minTarget: r0.targetScore, bossTarget: r2.targetScore };
    });
  }, [ante]);

  return (
    <>
      <div
        className={`seasonal-well-cell rounded-[5px] ${
          variant === 'banner' ? 'p-3' : 'p-2.5'
        }`}
      >
        {/* Top Header: Distance to Boss + Modal Map Button */}
        <div className="mb-2 flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <MapIcon className="h-3.5 w-3.5 shrink-0 text-[#F5C451]" />
            <span className="truncate font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#F2E8D5]">
              Ante {ante} Roadmap
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <span
              className={`rounded-[3px] border px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold uppercase ${distanceBadgeClass}`}
            >
              {distanceLabel}
            </span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              title="Open Full Ante & Boss Roadmap"
              aria-label="Open Full Ante & Boss Roadmap"
              className="rounded-[3px] border border-[var(--season-panel-border)] bg-black/30 px-1.5 py-0.5 font-mono-num text-[9px] font-bold uppercase text-[#D8CEE8] hover:border-[#F5C451] hover:text-[#F5C451] cursor-pointer"
            >
              Map
            </button>
          </div>
        </div>

        {/* 3-Node Current Ante Track: Pop Quiz -> Midterm -> Final Exam (Boss) */}
        <div className="grid grid-cols-[1fr_auto_1fr_auto_1.15fr] items-center gap-1">
          {currentRounds.map((cfg, idx) => {
            const isCleared =
              idx < roundIndex || (roundCompleted && idx === roundIndex);
            const isCurrent = !roundCompleted && idx === roundIndex;
            const isUpcomingFocus = roundCompleted && idx === nextRoundIdx;
            const isBossNode = idx === 2;

            const nodeClass = isCleared
              ? 'border-[#65D6A6]/70 bg-[#0E291F]/80 text-[#65D6A6]'
              : isCurrent
                ? isBossNode
                  ? 'border-[#EF4444] bg-[#450A0A] text-[#FEE2E2] shadow-[0_0_10px_rgba(239,68,68,0.35)]'
                  : 'border-[#F5C451] bg-[#3B2A09] text-[#FEF08A] shadow-[0_0_8px_rgba(245,196,81,0.28)]'
                : isUpcomingFocus
                  ? 'border-[#55DDE0] bg-[#10293B] text-[#CFFAFE]'
                  : isBossNode
                    ? 'border-[#EF6461]/45 bg-[#24101A] text-[#FCA5A5]'
                    : 'border-[var(--season-panel-border)] bg-black/30 text-[#B8AED1]';

            return (
              <div key={cfg.roundIndex} className="contents">
                <div
                  title={
                    isBossNode && anteBoss
                      ? `Final Exam Boss: ${anteBoss.name} — ${anteBoss.description} (Goal: ${cfg.targetScore.toLocaleString()})`
                      : `${cfg.title} — Goal: ${cfg.targetScore.toLocaleString()} pts`
                  }
                  className={`flex items-center justify-center gap-1 rounded-[4px] border px-1.5 py-1 text-center ${nodeClass}`}
                >
                  {isCleared ? (
                    <Check className="h-3 w-3 shrink-0" />
                  ) : isBossNode && anteBoss ? (
                    <BossSprite
                      bossId={anteBoss.id}
                      corrupted={corrupted}
                      size="xs"
                      animated={false}
                      className="h-6 w-6"
                    />
                  ) : null}
                  <div className="min-w-0 leading-tight">
                    <div className="truncate font-mono-num text-[9px] font-bold uppercase">
                      {ROUND_SHORT_LABELS[idx]}
                    </div>
                    {variant === 'banner' && (
                      <div className="font-mono-num text-[8px] opacity-80">
                        {cfg.targetScore.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
                {idx < 2 && (
                  <span
                    aria-hidden="true"
                    className={`h-[2px] w-2 rounded-full ${
                      idx < roundIndex || (roundCompleted && idx <= roundIndex)
                        ? 'bg-[#65D6A6]'
                        : 'bg-[var(--season-panel-border)]'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* 8-Ante Broadcast Journey Bar */}
        <div className="mt-2 flex items-center gap-1">
          {Array.from({ length: MAX_STANDARD_ANTE }, (_, idx) => {
            const stepAnte = idx + 1;
            const done = stepAnte < ante;
            const current = stepAnte === ante;
            const isFinale = stepAnte === MAX_STANDARD_ANTE;

            return (
              <div
                key={stepAnte}
                title={`Ante ${stepAnte}${isFinale ? ' (Grand Finale)' : ''}`}
                className={`flex flex-1 items-center justify-center gap-0.5 rounded-[2px] border py-0.5 font-mono-num text-[8px] font-bold ${
                  done
                    ? 'border-[#65D6A6]/65 bg-[#65D6A6]/20 text-[#65D6A6]'
                    : current
                      ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                      : isFinale
                        ? 'border-[#EF6461]/45 bg-[#291321] text-[#FCA5A5]'
                        : 'border-[var(--season-panel-border)]/70 bg-black/25 text-[#8E84AA]'
                }`}
              >
                {isFinale && <Crown className="h-2.5 w-2.5 shrink-0" />}
                <span>A{stepAnte}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Full Broadcast Roadmap Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="ShowOff Broadcast Roadmap"
        subtitle={`Ante ${ante} • ${distanceLabel}`}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          {/* Featured Ante Boss Dossier */}
          {anteBoss && (
            <div
              className="flex flex-wrap items-center gap-4 rounded-[6px] border-2 bg-[#120B1F] p-3.5"
              style={{ borderColor: bossTheme.accentHex }}
            >
              <div
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[6px] border bg-[#0A0613]"
                style={{ borderColor: `${bossTheme.accentHex}88` }}
              >
                <BossSprite
                  bossId={anteBoss.id}
                  corrupted={corrupted}
                  size="md"
                  animated={!reducedMotion}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase"
                    style={{
                      borderColor: `${bossTheme.accentHex}88`,
                      backgroundColor: `${bossTheme.accentHex}22`,
                      color: bossTheme.accentHex,
                    }}
                  >
                    <ShieldAlert className="h-3 w-3" />
                    Ante {ante} Final Exam Boss
                  </span>
                  <span className="font-mono-num text-[10px] font-bold uppercase text-[#F5C451]">
                    {bossTheme.badgeText}
                  </span>
                </div>
                <h3 className="font-marquee text-2xl uppercase text-[#F2E8D5]">
                  {anteBoss.name}
                </h3>
                <p className="text-xs text-[#D8CEE8]">
                  <strong className="text-[#F5C451]">Restriction:</strong>{' '}
                  {anteBoss.description}
                </p>
              </div>
            </div>
          )}

          {/* Current Ante 3-Stage Track */}
          <div>
            <div className="mb-2 font-pixel text-xs font-bold uppercase tracking-wider text-[#55DDE0]">
              Ante {ante} Rounds
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {currentRounds.map((cfg, idx) => {
                const isCleared =
                  idx < roundIndex || (roundCompleted && idx === roundIndex);
                const isCurrent = !roundCompleted && idx === roundIndex;
                const isUpNext = roundCompleted && idx === nextRoundIdx;

                return (
                  <div
                    key={cfg.roundIndex}
                    className={`rounded-[5px] border p-3 ${
                      isCleared
                        ? 'border-[#65D6A6]/70 bg-[#0E291F]/65'
                        : isCurrent
                          ? 'border-[#F5C451] bg-[#2C200C]'
                          : isUpNext
                            ? 'border-[#55DDE0] bg-[#102638]'
                            : 'seasonal-well-cell'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel text-sm font-bold uppercase text-[#F2E8D5]">
                        {cfg.title}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold uppercase text-[#F5C451]">
                        {isCleared
                          ? 'CLEARED'
                          : isCurrent
                            ? 'NOW'
                            : isUpNext
                              ? 'UP NEXT'
                              : `ROUND ${idx + 1}`}
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono-num text-xs text-[#D8CEE8]">
                      Goal:{' '}
                      <strong className="text-[#55DDE0]">
                        {cfg.targetScore.toLocaleString()}
                      </strong>
                    </div>
                    <div className="font-mono-num text-[11px] text-[#B8AED1]">
                      Base Payout: +${cfg.baseReward}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full 8-Ante Ladder */}
          <div>
            <div className="mb-2 font-pixel text-xs font-bold uppercase tracking-wider text-[#F5C451]">
              Full Broadcast Ladder (Antes 1–{anteSchedule.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {anteSchedule.map((row) => {
                const done = row.ante < ante;
                const active = row.ante === ante;
                return (
                  <div
                    key={row.ante}
                    className={`rounded-[4px] border px-2.5 py-2 font-mono-num text-xs ${
                      done
                        ? 'border-[#65D6A6]/60 bg-[#0E291F]/55 text-[#A7F3D0]'
                        : active
                          ? 'border-[#F5C451] bg-[#F5C451]/15 text-[#F5C451]'
                          : 'seasonal-well-cell text-[#D8CEE8]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>Ante {row.ante}</span>
                      {row.ante === 8 && (
                        <Crown className="h-3.5 w-3.5 text-[#F472B6]" />
                      )}
                    </div>
                    <div className="mt-0.5 text-[10px] opacity-85">
                      {row.minTarget.toLocaleString()} →{' '}
                      {row.bossTarget.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
            {encounteredBossIds.length > 0 && (
              <p className="mt-2 font-mono-num text-[11px] text-[#B8AED1]">
                Bosses faced this run: {encounteredBossIds.length}
              </p>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
});
