import { ShieldAlert } from 'lucide-react';
import { memo } from 'react';
import { getBossSpriteSrc } from '@/assets/sprites/bosses';
import { getBossTaunt, getBossVisualTheme } from '@/engine/bossEngine';
import type { BossDefinition } from '@/types/game';

function getCornerBadgeInfo(bossId: string): {
  label: string;
  bg: string;
  stroke: string;
  text: string;
} {
  switch (bossId) {
    case 'the_professor':
      return { label: 'F-', bg: '#450A0A', stroke: '#EF6461', text: '#FCA5A5' };
    case 'the_librarian':
      return { label: 'LOCK', bg: '#1E103B', stroke: '#A78BFA', text: '#DDD6FE' };
    case 'the_examiner':
      return { label: 'NO ?', bg: '#082032', stroke: '#55DDE0', text: '#CFFAFE' };
    case 'the_mathematician':
      return { label: 'π 123', bg: '#261A05', stroke: '#F5C451', text: '#FEF08A' };
    case 'the_linguist':
      return { label: '0-PT', bg: '#0C291E', stroke: '#65D6A6', text: '#A7F3D0' };
    case 'the_clock':
      return { label: '20s', bg: '#2B1105', stroke: '#FB923C', text: '#FED7AA' };
    case 'the_principal':
      return { label: 'SEAL', bg: '#3B0812', stroke: '#EF4444', text: '#FECACA' };
    case 'the_final_exam':
    default:
      return { label: 'CH-∞', bg: '#240C33', stroke: '#F472B6', text: '#FBCFE8' };
  }
}

interface BossDealerBackdropProps {
  bossId: string;
  corrupted?: boolean;
  corruptionLevel?: number;
  reducedMotion?: boolean;
}

/**
 * Renders the enlarged front-facing Boss dealer standing *behind* the casino playmat (z-[1]),
 * sitting in front of any background Proctor void anomaly while still tucked behind the z-10 playmat rail.
 */
export const BossDealerBackdrop = memo(function BossDealerBackdrop({
  bossId,
  corrupted = false,
  corruptionLevel = 0,
  reducedMotion = false,
}: BossDealerBackdropProps) {
  const theme = getBossVisualTheme(bossId);
  const spriteSrc = getBossSpriteSrc(bossId, corrupted);
  const heavyGlitch = corrupted && corruptionLevel >= 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-[132px] sm:-top-[168px] lg:-top-[186px] left-1/2 z-[1] flex -translate-x-1/2 select-none items-center justify-center"
    >
      <div
        className="absolute h-44 w-56 sm:h-56 sm:w-72 rounded-full opacity-65 blur-xl"
        style={{
          background: corrupted
            ? 'radial-gradient(circle, rgba(220,38,38,0.72) 0%, rgba(90,8,16,0.45) 48%, rgba(10,2,4,0) 74%)'
            : `radial-gradient(circle, ${theme.accentHex}88 0%, rgba(10,6,18,0) 72%)`,
        }}
      />
      <img
        src={spriteSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`pixel-sprite relative h-[192px] w-[192px] sm:h-[244px] sm:w-[244px] lg:h-[272px] lg:w-[272px] object-contain ${
          corrupted
            ? 'drop-shadow-[0_0_22px_rgba(239,68,68,0.75)]'
            : 'drop-shadow-[0_14px_24px_rgba(0,0,0,0.96)]'
        } ${
          reducedMotion
            ? ''
            : heavyGlitch
              ? 'proctor-corrupt-jitter'
              : 'boss-sprite-float'
        }`}
      />
    </div>
  );
});

interface BossPlaymatWrapProps {
  bossId: string;
}

export const BossPlaymatWrap = memo(function BossPlaymatWrap({
  bossId,
}: BossPlaymatWrapProps) {
  const theme = getBossVisualTheme(bossId);
  const corner = getCornerBadgeInfo(bossId);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-2 sm:-inset-2.5 z-20 select-none overflow-visible"
    >
      {/* Glowing border accent frame matching Boss */}
      <div
        className="absolute inset-1 rounded-[10px] border-2 opacity-65"
        style={{ borderColor: theme.accentHex }}
      />

      {/* 4 Themed Corner Clasps Gripping the Playmat Rail */}
      {[
        'top-0 left-0',
        'top-0 right-0',
        'bottom-0 left-0',
        'bottom-0 right-0',
      ].map((pos, idx) => (
        <div
          key={idx}
          className={`absolute ${pos} rounded-[4px] border px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold tracking-wider uppercase shadow-[0_3px_10px_rgba(0,0,0,0.85)]`}
          style={{
            backgroundColor: corner.bg,
            borderColor: corner.stroke,
            color: corner.text,
          }}
        >
          {corner.label}
        </div>
      ))}
    </div>
  );
});

interface BossDealerBannerProps {
  boss: BossDefinition;
  handsRemaining: number;
  hasSelection: boolean;
  secondsLeft?: number;
  corrupted?: boolean;
}

export const BossDealerBanner = memo(function BossDealerBanner({
  boss,
  handsRemaining,
  hasSelection,
  secondsLeft = 20,
  corrupted = false,
}: BossDealerBannerProps) {
  const theme = getBossVisualTheme(boss.id);
  const accent = corrupted ? '#EF4444' : theme.accentHex;
  const taunt = getBossTaunt(boss.id, {
    handsRemaining,
    hasSelection,
    secondsLeft,
  });

  return (
    <div
      className="relative z-10 mb-1 flex w-full justify-center select-none"
      aria-live="polite"
    >
      <div
        className="flex max-w-2xl flex-wrap items-center justify-center gap-2 rounded-[4px] border bg-[#11091C]/95 px-3 py-1 text-center shadow-[0_4px_16px_rgba(0,0,0,0.82)]"
        style={{ borderColor: `${accent}CC` }}
      >
        <ShieldAlert
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: accent }}
        />
        <span
          className="font-mono-num text-[11px] font-bold uppercase tracking-wider"
          style={{ color: accent }}
        >
          {corrupted ? `CORRUPTED ${boss.name.toUpperCase()}:` : `${boss.name.toUpperCase()}:`}
        </span>
        <span className="text-xs italic text-[#F2E8D5]">{taunt}</span>
        <span
          className="font-mono-num rounded-[2px] border px-1.5 py-0.5 text-[10px] font-bold uppercase"
          style={{
            borderColor: `${accent}88`,
            backgroundColor: `${accent}22`,
            color: accent,
          }}
        >
          {theme.badgeText}
        </span>
      </div>
    </div>
  );
});
