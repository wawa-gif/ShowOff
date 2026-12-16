import { ArrowRight, DollarSign, Store, Trophy } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { BossSprite } from '@/components/gameplay/BossSprite';
import { RunRoadmap } from '@/components/gameplay/RunRoadmap';
import { getBossById } from '@/engine/bossEngine';
import { getNextRoundPosition, getRoundConfig } from '@/engine/progressionEngine';
import type { ActiveRunState } from '@/types/game';

interface RoundTransitionModalProps {
  open: boolean;
  run: ActiveRunState;
  onEnterShop: () => void;
  onNextRound: () => void;
}

export function RoundTransitionModal({
  open,
  run,
  onEnterShop,
  onNextRound,
}: RoundTransitionModalProps) {
  const reward = run.lastRewardBreakdown;
  const nextPos = getNextRoundPosition(run.ante, run.roundIndex);
  const nextRoundCfg = getRoundConfig(nextPos.ante, nextPos.roundIndex);
  const nextBoss =
    nextRoundCfg.roundType === 'final_exam'
      ? getBossById(run.anteBossId)
      : null;

  return (
    <Modal
      open={open}
      title={`${run.roundConfig.title} Cleared!`}
      subtitle={`Ante ${run.ante} broadcast goal (${run.roundConfig.targetScore.toLocaleString()}) reached`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-[4px] border border-[#65D6A6]/60 bg-[#65D6A6]/12 px-4 py-3">
          <span className="flex items-center gap-2 font-pixel text-sm font-bold uppercase text-[#65D6A6]">
            <Trophy className="h-5 w-5" />
            Final Round Score
          </span>
          <span className="font-marquee text-2xl text-[#F2E8D5]">
            {run.roundScore.toLocaleString()}
          </span>
        </div>

        {reward && (
          <div className="broadcast-screen space-y-2 rounded-[4px] p-4 text-sm">
            <div className="font-mono-num text-xs font-bold uppercase tracking-wider text-[#B8AED1]">
              Contestant Payout
            </div>
            <div className="flex justify-between">
              <span className="text-[#D8CEE8]">Round Completion</span>
              <span className="font-mono-num font-bold text-[#F5C451]">
                +${reward.baseReward}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#D8CEE8]">
                Remaining Hands ({run.handsRemaining})
              </span>
              <span className="font-mono-num font-bold text-[#F5C451]">
                +${reward.handsBonus}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#D8CEE8]">
                Streak Bonus ({run.streak})
              </span>
              <span className="font-mono-num font-bold text-[#F5C451]">
                +${reward.streakBonus}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-[#413363] pt-2 text-base font-bold">
              <span>Total Earned</span>
              <span className="font-marquee flex items-center gap-1 text-2xl text-[#F5C451]">
                <DollarSign className="h-4 w-4" />
                {reward.total}
              </span>
            </div>
          </div>
        )}

        <p className="text-center font-mono-num text-xs text-[#B8AED1]">
          Visit the Broadcast Store to hire Scholars, buy Items, and upgrade your deck.
        </p>

        <RunRoadmap
          ante={run.ante}
          roundIndex={run.roundIndex}
          roundCompleted
          anteBossId={run.anteBossId}
          encounteredBossIds={run.encounteredBossIds}
          corrupted={Boolean(run.entityAwakened)}
          variant="banner"
        />

        {nextBoss && (
          <div className="flex items-center gap-3 rounded-[4px] border border-[#EF6461]/70 bg-[#2A1019] px-3 py-2 text-xs">
            <BossSprite
              bossId={nextBoss.id}
              corrupted={Boolean(run.entityAwakened)}
              size="sm"
            />
            <div className="min-w-0">
              <div className="font-pixel font-bold uppercase text-[#F5C451]">
                Next Exam Boss: {nextBoss.name}
              </div>
              <p className="text-[#FEE2E2]/90">{nextBoss.description}</p>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={onEnterShop}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border-2 border-[#F5C451] bg-[#F5C451] px-5 py-3 font-pixel text-base font-bold tracking-wider uppercase text-[#171326] shadow-[0_4px_0_#946809] hover:brightness-105 cursor-pointer"
          >
            <Store className="h-4 w-4" />
            Enter Broadcast Store
          </button>

          <button
            type="button"
            onClick={onNextRound}
            className="arcade-btn flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#413363] bg-[#101521] px-4 py-2 font-mono-num text-xs font-bold tracking-wider uppercase text-[#D8CEE8] hover:border-[#55DDE0] hover:text-[#55DDE0] cursor-pointer"
          >
            Skip Store &amp; Start Next Round
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
