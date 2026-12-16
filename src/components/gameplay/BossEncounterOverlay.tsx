import { ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { BossSprite } from '@/components/gameplay/BossSprite';
import { getBossVisualTheme } from '@/engine/bossEngine';
import type { BossDefinition } from '@/types/game';

interface BossEncounterOverlayProps {
  open: boolean;
  boss: BossDefinition | null;
  ante: number;
  targetScore: number;
  corrupted?: boolean;
  reducedMotion?: boolean;
  onAcknowledge: () => void;
}

export function BossEncounterOverlay({
  open,
  boss,
  ante,
  targetScore,
  corrupted = false,
  reducedMotion = false,
  onAcknowledge,
}: BossEncounterOverlayProps) {
  if (!open || !boss) return null;

  const theme = getBossVisualTheme(boss.id);
  const accent = corrupted ? '#EF4444' : theme.accentHex;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="boss-encounter-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090612]/88 p-4 backdrop-blur-[3px]"
    >
      <motion.div
        initial={reducedMotion ? false : { scale: 0.9, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-lg overflow-hidden rounded-[8px] border-2 bg-gradient-to-b from-[#29172E] to-[#110C1E] shadow-[0_0_55px_rgba(239,100,97,0.38)]"
        style={{ borderColor: accent }}
      >
        <div className="seasonal-trim-bar h-2 w-full" aria-hidden="true" />
        <div className="space-y-4 p-6 text-center">
          <div
            className="relative mx-auto flex h-44 w-44 items-center justify-center rounded-full border-2 bg-[#140E24] shadow-[0_0_32px_rgba(0,0,0,0.8)]"
            style={{
              borderColor: accent,
              backgroundImage: `radial-gradient(circle, ${accent}2A 0%, #140E24 72%)`,
            }}
          >
            <BossSprite
              bossId={boss.id}
              corrupted={corrupted}
              size="xl"
              animated={!reducedMotion}
            />
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 font-mono-num text-xs font-bold uppercase tracking-widest"
            style={{
              borderColor: `${accent}99`,
              backgroundColor: `${accent}22`,
              color: accent,
            }}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Ante {ante} Final Exam • {corrupted ? 'CORRUPTED • ' : ''}
            {theme.badgeText}
          </div>

          <div>
            <h2
              id="boss-encounter-title"
              className="font-marquee text-3xl sm:text-4xl tracking-wider uppercase text-[#F2E8D5]"
            >
              {corrupted ? `Corrupted ${boss.name}` : boss.name}
            </h2>
            <p className="mt-0.5 font-mono-num text-xs uppercase tracking-wider text-[#B8AED1]">
              {theme.subtitle}
            </p>
          </div>

          <div className="rounded-[5px] border border-[#413363] bg-[#0E0A19] px-4 py-3 text-sm text-[#F2E8D5]">
            <div className="font-mono-num text-[10px] font-bold uppercase tracking-widest text-[#F5C451]">
              Active Boss Restriction
            </div>
            <p className="mt-1 text-base font-semibold text-white">
              {boss.description}
            </p>
            <p className="mt-1.5 font-mono-num text-xs text-[#55DDE0]">
              Exam Goal: {targetScore.toLocaleString()} pts
            </p>
          </div>

          <button
            type="button"
            onClick={onAcknowledge}
            className="arcade-btn w-full rounded-[4px] border-2 border-[#F5C451] bg-[#F5C451] px-5 py-3 font-pixel text-base font-bold uppercase tracking-wider text-[#171326] shadow-[0_4px_0_#946809] hover:brightness-105 cursor-pointer"
          >
            Begin Final Exam
          </button>
        </div>
      </motion.div>
    </div>
  );
}
