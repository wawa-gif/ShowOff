import { Award, CheckCircle2, Flame, Trophy } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import type { RunStatistics, TriviaCategory } from '@/types/game';

interface StatisticsModalProps {
  open: boolean;
  stats: RunStatistics;
  onClose: () => void;
}

const CATEGORIES: TriviaCategory[] = [
  'General Knowledge',
  'Science',
  'History',
  'Geography',
  'Mathematics',
  'Technology',
  'Entertainment',
  'Literature',
  'Sports',
  'Gaming',
  'Pop Culture',
];

export function StatisticsModal({ open, stats, onClose }: StatisticsModalProps) {
  const totalAnswered = stats.totalCorrect + stats.totalIncorrect;
  const accuracy =
    totalAnswered > 0
      ? Math.round((stats.totalCorrect / totalAnswered) * 100)
      : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Contestant Statistics"
      subtitle="Lifetime ShowOff broadcast telemetry"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              High Score
            </div>
            <div className="font-marquee mt-0.5 flex items-center gap-1.5 text-2xl text-[#F5C451]">
              <Trophy className="h-4 w-4" />
              {stats.highestScore.toLocaleString()}
            </div>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              Best Answer
            </div>
            <div className="font-marquee mt-0.5 text-2xl text-[#55DDE0]">
              {stats.highestSingleAnswer.toLocaleString()}
            </div>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              Accuracy
            </div>
            <div className="font-marquee mt-0.5 flex items-center gap-1.5 text-2xl text-[#65D6A6]">
              <CheckCircle2 className="h-4 w-4" />
              {accuracy}%
            </div>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3">
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              Best Streak
            </div>
            <div className="font-marquee mt-0.5 flex items-center gap-1.5 text-2xl text-[#EF6461]">
              <Flame className="h-4 w-4" />
              {stats.longestStreak}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#413363] bg-[#101521] px-4 py-2.5 text-xs font-mono-num">
          <span>
            Total Runs: <strong className="text-[#F2E8D5]">{stats.totalRuns}</strong>
          </span>
          <span>
            Victories:{' '}
            <strong className="text-[#F5C451]">{stats.victories}</strong>
          </span>
          <span className="flex items-center gap-1">
            <Award className="h-3.5 w-3.5 text-[#9B6DFF]" />
            Peak Ante: <strong className="text-[#55DDE0]">{stats.highestAnte}</strong>
          </span>
          <span>
            Answered:{' '}
            <strong className="text-[#65D6A6]">{stats.totalCorrect}</strong> /{' '}
            {totalAnswered}
          </span>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-[4px] border border-[#413363] bg-[#101521] p-3.5">
          <div className="mb-2.5 font-pixel text-xs font-bold uppercase tracking-wider text-[#F5C451]">
            Accuracy by Broadcast Category
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CATEGORIES.map((cat) => {
              const total = stats.categoryTotal[cat] ?? 0;
              const correct = stats.categoryCorrect[cat] ?? 0;
              const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#F2E8D5]">{cat}</span>
                    <span className="font-mono-num text-[#B8AED1]">
                      {total > 0 ? `${correct}/${total} (${pct}%)` : '—'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#292039]">
                    <div
                      className="h-full bg-gradient-to-r from-[#9B6DFF] to-[#55DDE0]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
