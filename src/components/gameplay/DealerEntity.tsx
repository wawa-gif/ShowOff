import { AlertOctagon, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { getEntityWhisper } from '@/engine/entityEngine';

interface DealerEntityProps {
  secondsLeft: number;
  tabSwitchCount: number;
  hasSelection: boolean;
  reducedMotion?: boolean;
}

export function DealerEntity({
  secondsLeft,
  tabSwitchCount,
  hasSelection,
  reducedMotion = false,
}: DealerEntityProps) {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const urgent = secondsLeft <= 10;
  const whisper = getEntityWhisper(secondsLeft, tabSwitchCount, hasSelection);

  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 4.4;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 3.2;
      setGaze({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [reducedMotion]);

  return (
    <div
      className="relative z-10 mb-2 flex w-full flex-col items-center select-none"
      aria-live="polite"
    >
      {/* Looming Phantom Croupier Silhouette & Pale Gloved Hands */}
      <div
        className={`relative flex flex-col items-center ${
          reducedMotion ? '' : 'entity-breathing'
        }`}
      >
        <svg
          viewBox="0 0 260 96"
          className="h-[74px] w-[200px] sm:h-[86px] sm:w-[232px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="proctorAura" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="rgba(239, 68, 68, 0.42)" />
              <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
            </radialGradient>
            <linearGradient id="suitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B060B" />
              <stop offset="100%" stopColor="#080204" />
            </linearGradient>
          </defs>

          {/* Back crimson aura */}
          <ellipse cx="130" cy="46" rx="92" ry="44" fill="url(#proctorAura)" />

          {/* Tuxedo Shoulders & Crimson Lapels */}
          <path
            d="M42 94 C48 64, 84 54, 130 54 C176 54, 212 64, 218 94 Z"
            fill="url(#suitGrad)"
            stroke="#991B1B"
            strokeWidth="1.6"
          />
          <polygon
            points="105,54 130,84 114,94 94,62"
            fill="#450A0A"
            stroke="#EF4444"
            strokeWidth="0.9"
          />
          <polygon
            points="155,54 130,84 146,94 166,62"
            fill="#450A0A"
            stroke="#EF4444"
            strokeWidth="0.9"
          />
          {/* Crimson Dealer Bowtie */}
          <polygon points="118,59 130,64 118,69" fill="#DC2626" />
          <polygon points="142,59 130,64 142,69" fill="#DC2626" />
          <circle cx="130" cy="64" r="2.6" fill="#F2E8D5" />

          {/* Elongated Pale Porcelainsque Head Mask */}
          <path
            d="M106 24 C106 9, 154 9, 154 24 C154 45, 143 60, 130 60 C117 60, 106 45, 106 24 Z"
            fill="#E6D8CC"
            stroke="#7F1D1D"
            strokeWidth="1.8"
          />
          {/* Shadowed Brow Ridge & Vertical Static Scar */}
          <path
            d="M111 23 Q130 28 149 23"
            fill="none"
            stroke="#1F070B"
            strokeWidth="2.2"
          />
          <line
            x1="130"
            y1="14"
            x2="130"
            y2="25"
            stroke="#991B1B"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Hollow Dark Eye Sockets + Cursor-Tracking Crimson Irises */}
          <ellipse cx="120" cy="30" rx="6.2" ry="4.4" fill="#0B0204" />
          <ellipse cx="140" cy="30" rx="6.2" ry="4.4" fill="#0B0204" />
          <circle
            cx={120 + gaze.x * 0.55}
            cy={30 + gaze.y * 0.45}
            r={urgent ? 2.7 : 2.2}
            fill="#EF4444"
          />
          <circle
            cx={140 + gaze.x * 0.55}
            cy={30 + gaze.y * 0.45}
            r={urgent ? 2.7 : 2.2}
            fill="#EF4444"
          />
          <circle
            cx={120 + gaze.x * 0.55}
            cy={30 + gaze.y * 0.45}
            r="0.8"
            fill="#FEF2F2"
          />
          <circle
            cx={140 + gaze.x * 0.55}
            cy={30 + gaze.y * 0.45}
            r="0.8"
            fill="#FEF2F2"
          />

          {/* Eerie Stitched Smile */}
          <path
            d="M117 44 Q130 51 143 44"
            fill="none"
            stroke="#29070D"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M121 44 V48 M126 46 V50 M134 46 V50 M139 44 V48"
            stroke="#7F1D1D"
            strokeWidth="1.1"
          />

          {/* Left Pale Gloved Dealer Hand Resting on Playmat Edge */}
          <g>
            <path
              d="M20 82 C20 71, 36 69, 46 77 L56 89 L22 92 Z"
              fill="#EADFD4"
              stroke="#7F1D1D"
              strokeWidth="1.5"
            />
            <path
              d="M27 81 L24 93 M34 81 L33 94 M41 82 L42 94 M48 83 L52 93"
              stroke="#450A0A"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>

          {/* Right Pale Gloved Dealer Hand Resting on Playmat Edge */}
          <g>
            <path
              d="M240 82 C240 71, 224 69, 214 77 L204 89 L238 92 Z"
              fill="#EADFD4"
              stroke="#7F1D1D"
              strokeWidth="1.5"
            />
            <path
              d="M233 81 L236 93 M226 81 L227 94 M219 82 L218 94 M212 83 L208 93"
              stroke="#450A0A"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>
        </svg>

        {/* Dealer Whisper Ribbon */}
        <div
          className={`-mt-1 flex max-w-xl items-center gap-2 rounded-[4px] border px-3 py-1 text-center shadow-[0_4px_14px_rgba(0,0,0,0.75)] ${
            urgent
              ? 'border-[#EF4444] bg-[#2D070C]/95 text-[#FEE2E2]'
              : 'border-[#991B1B]/80 bg-[#140407]/95 text-[#FCA5A5]'
          }`}
        >
          <Eye className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
          <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#F5C451]">
            THE PROCTOR:
          </span>
          <span className="text-xs italic text-[#FEE2E2]/95">{whisper}</span>
        </div>
      </div>
    </div>
  );
}

interface EntityAwakenOverlayProps {
  open: boolean;
  tabSwitchCount: number;
  timerSeconds: number;
  onAcknowledge: () => void;
}

export function EntityAwakenOverlay({
  open,
  tabSwitchCount,
  timerSeconds,
  onAcknowledge,
}: EntityAwakenOverlayProps) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="proctor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090103]/88 p-4 backdrop-blur-[3px]"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-lg overflow-hidden rounded-[8px] border-2 border-[#EF4444] bg-gradient-to-b from-[#2B070D] to-[#110205] shadow-[0_0_60px_rgba(239,68,68,0.45)]"
      >
        <div className="seasonal-trim-bar h-2 w-full" aria-hidden="true" />
        <div className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-16 w-28 items-center justify-center rounded-[6px] border border-[#EF4444]/60 bg-[#0A0103]">
            <svg viewBox="0 0 120 56" className="h-12 w-24" aria-hidden="true">
              <ellipse cx="36" cy="28" rx="18" ry="11" fill="#1F0409" stroke="#EF4444" strokeWidth="1.8" />
              <ellipse cx="84" cy="28" rx="18" ry="11" fill="#1F0409" stroke="#EF4444" strokeWidth="1.8" />
              <circle cx="36" cy="28" r="5" fill="#EF4444" />
              <circle cx="84" cy="28" r="5" fill="#EF4444" />
              <circle cx="36" cy="28" r="1.8" fill="#FEF2F2" />
              <circle cx="84" cy="28" r="1.8" fill="#FEF2F2" />
            </svg>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#EF4444]/70 bg-[#EF4444]/15 px-2.5 py-1 font-mono-num text-xs font-bold uppercase tracking-widest text-[#FCA5A5]">
            <AlertOctagon className="h-3.5 w-3.5 text-[#EF4444]" />
            Broadcast Anomaly • {tabSwitchCount} Tab Switches Detected
          </div>

          <h2
            id="proctor-title"
            className="font-marquee text-3xl sm:text-4xl tracking-wider uppercase text-[#FEE2E2] drop-shadow-[0_2px_8px_rgba(239,68,68,0.6)]"
          >
            THE PROCTOR HAS ARRIVED
          </h2>

          <p className="text-sm leading-relaxed text-[#FECACA]">
            Searching outside the broadcast has awakened the House Dealer. For the remainder of this run,{' '}
            <strong className="text-[#F5C451]">The Proctor sits across your playmat</strong> and every question carries a strict{' '}
            <strong className="text-[#EF4444]">{timerSeconds}-second timer</strong>. Let the clock hit zero and you forfeit a hand.
          </p>

          <button
            type="button"
            onClick={onAcknowledge}
            className="arcade-btn w-full rounded-[4px] border-2 border-[#EF4444] bg-[#DC2626] px-5 py-3 font-pixel text-base font-bold uppercase tracking-wider text-white shadow-[0_4px_0_#7F1D1D] hover:brightness-110 cursor-pointer"
          >
            Face the Dealer
          </button>
        </div>
      </motion.div>
    </div>
  );
}
