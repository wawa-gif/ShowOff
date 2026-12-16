import { AlertOctagon, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { memo, useEffect } from 'react';
import { PROCTOR_SPRITE_SRC } from '@/assets/sprites/bosses';
import {
  ProctorCornerTentacle,
  ProctorMiniTentacle,
  ProctorPixelEye,
  ProctorRailVeins,
  ProctorSideTentacle,
} from '@/components/gameplay/ProctorTentacles';
import {
  getEntityWhisper,
  getProctorScoreMultiplier,
} from '@/engine/entityEngine';

// Shared single-listener rAF pointer tracker writing CSS vars (--proctor-gaze-x / --proctor-gaze-y)
// so all symbiote eyes follow the cursor on the GPU with zero React re-renders.
let activeGazeSubscribers = 0;
let pendingPointerX = 0;
let pendingPointerY = 0;
let gazeRafId: number | null = null;
let gazeListenerAttached = false;

function flushGazeVars() {
  gazeRafId = null;
  if (typeof document === 'undefined' || document.hidden) return;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const nx = Math.max(-1, Math.min(1, (pendingPointerX / w - 0.5) * 2));
  const ny = Math.max(-1, Math.min(1, (pendingPointerY / h - 0.5) * 2));
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--proctor-gaze-x', nx.toFixed(3));
  rootStyle.setProperty('--proctor-gaze-y', ny.toFixed(3));
}

function handleSharedPointerMove(e: PointerEvent) {
  if (typeof document !== 'undefined' && document.hidden) return;
  pendingPointerX = e.clientX;
  pendingPointerY = e.clientY;
  if (gazeRafId === null && typeof window !== 'undefined') {
    gazeRafId = window.requestAnimationFrame(flushGazeVars);
  }
}

export function useRegisterProctorGaze(reducedMotion: boolean): void {
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--proctor-gaze-x', '0');
        document.documentElement.style.setProperty('--proctor-gaze-y', '0');
      }
      return;
    }

    activeGazeSubscribers += 1;
    if (!gazeListenerAttached) {
      gazeListenerAttached = true;
      window.addEventListener('pointermove', handleSharedPointerMove, {
        passive: true,
      });
    }

    return () => {
      activeGazeSubscribers = Math.max(0, activeGazeSubscribers - 1);
      if (activeGazeSubscribers === 0 && gazeListenerAttached) {
        gazeListenerAttached = false;
        window.removeEventListener('pointermove', handleSharedPointerMove);
        if (gazeRafId !== null) {
          window.cancelAnimationFrame(gazeRafId);
          gazeRafId = null;
        }
      }
    };
  }, [reducedMotion]);
}

interface SymbiotePlaymatWrapProps {
  isUrgent?: boolean;
  corruptionLevel?: number;
  reducedMotion?: boolean;
}

export const SymbiotePlaymatWrap = memo(function SymbiotePlaymatWrap({
  isUrgent = false,
  corruptionLevel = 0,
  reducedMotion = false,
}: SymbiotePlaymatWrapProps) {
  useRegisterProctorGaze(reducedMotion);
  const urgent = isUrgent || corruptionLevel >= 4;
  const heavy = corruptionLevel >= 4;
  const edgeSpread = corruptionLevel >= 2;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-2 sm:-inset-2.5 z-20 select-none overflow-visible"
    >
      {/* Pixel-art dark-violet slime strands hugging all four rails */}
      <ProctorRailVeins />

      {/* Top-Center Looming Front-Facing Pixel-Art Proctor + Violet-Crimson Aura */}
      <div className="absolute -top-[102px] sm:-top-[128px] left-1/2 -translate-x-1/2 flex items-center justify-center">
        <div
          className="absolute h-32 w-44 sm:h-40 sm:w-52 rounded-full opacity-70 blur-md"
          style={{
            background: heavy
              ? 'radial-gradient(circle, rgba(220,38,38,0.58) 0%, rgba(84,36,84,0.45) 45%, rgba(10,1,4,0) 74%)'
              : 'radial-gradient(circle, rgba(132,72,120,0.62) 0%, rgba(62,26,72,0.48) 45%, rgba(10,1,4,0) 74%)',
          }}
        />
        <img
          src={PROCTOR_SPRITE_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`pixel-sprite relative h-[148px] w-[148px] sm:h-[184px] sm:w-[184px] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.95)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
          style={heavy && !reducedMotion ? { animationDuration: '2.2s' } : undefined}
        />
      </div>

      {/* Four Pixel-Art Symbiote Tentacle Corners Wrapping the Playmat */}
      <div className="absolute -top-2 -left-2">
        <ProctorCornerTentacle
          corner="top-left"
          urgent={urgent}
          reducedMotion={reducedMotion}
        />
      </div>
      <div className="absolute -top-2 -right-2">
        <ProctorCornerTentacle
          corner="top-right"
          urgent={urgent}
          reducedMotion={reducedMotion}
        />
      </div>
      <div className="absolute -bottom-2 -left-2">
        <ProctorCornerTentacle
          corner="bottom-left"
          urgent={urgent}
          reducedMotion={reducedMotion}
        />
      </div>
      <div className="absolute -bottom-2 -right-2">
        <ProctorCornerTentacle
          corner="bottom-right"
          urgent={urgent}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Extra Side-Edge Watching Pixel-Art Tentacles at Corruption Lv.2+ */}
      {edgeSpread && (
        <>
          <div className="absolute top-1/2 -left-2.5 -translate-y-1/2">
            <ProctorSideTentacle
              side="left"
              urgent={urgent}
              reducedMotion={reducedMotion}
            />
          </div>
          <div className="absolute top-1/2 -right-2.5 -translate-y-1/2">
            <ProctorSideTentacle
              side="right"
              urgent={urgent}
              reducedMotion={reducedMotion}
            />
          </div>
        </>
      )}
    </div>
  );
});

interface BoardTendrilsProps {
  corruptionLevel: number;
  reducedMotion?: boolean;
}

export const SymbioteQuestionTendrils = memo(function SymbioteQuestionTendrils({
  corruptionLevel,
  reducedMotion = false,
}: BoardTendrilsProps) {
  useRegisterProctorGaze(reducedMotion);
  const urgent = corruptionLevel >= 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 z-20 select-none overflow-visible"
    >
      <div className="absolute -top-1.5 -left-1.5">
        <ProctorMiniTentacle
          side="left"
          showEye={corruptionLevel >= 3}
          urgent={urgent}
          reducedMotion={reducedMotion}
          className="h-[52px] w-[66px] sm:h-[62px] sm:w-[78px]"
        />
      </div>

      <div className="absolute -top-1.5 -right-1.5">
        <ProctorMiniTentacle
          side="right"
          showEye={corruptionLevel >= 3}
          urgent={urgent}
          reducedMotion={reducedMotion}
          className="h-[52px] w-[66px] sm:h-[62px] sm:w-[78px]"
        />
      </div>

      {/* Bottom stepped pixel-art creeping filament at Lv.3+ */}
      {corruptionLevel >= 3 && (
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
          <svg
            viewBox="0 0 64 12"
            shapeRendering="crispEdges"
            className={`h-[24px] w-[160px] sm:w-[200px] ${
              reducedMotion ? '' : 'symbiote-tendril-c'
            }`}
          >
            <rect x={4} y={10} width={56} height={2} fill="#0C0C18" />
            <rect x={10} y={8} width={44} height={2} fill="#180C24" />
            <rect x={16} y={6} width={32} height={3} fill="#2A1538" />
            <rect x={22} y={4} width={20} height={3} fill="#3E1A48" />
            <rect x={27} y={2} width={10} height={2} fill="#5A265E" />
            {corruptionLevel >= 5 && (
              <ProctorPixelEye
                cx={32}
                cy={6.5}
                scale={0.85}
                urgent
                blinkDuration="3.6s"
                reducedMotion={reducedMotion}
              />
            )}
          </svg>
        </div>
      )}
    </div>
  );
});

export const SymbioteHandTendrils = memo(function SymbioteHandTendrils({
  corruptionLevel,
  reducedMotion = false,
}: BoardTendrilsProps) {
  useRegisterProctorGaze(reducedMotion);
  const urgent = corruptionLevel >= 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 z-20 select-none overflow-visible"
    >
      <div className="absolute -top-1.5 -left-1.5">
        <ProctorMiniTentacle
          side="left"
          showEye={corruptionLevel >= 4}
          urgent={urgent}
          reducedMotion={reducedMotion}
          className="h-[46px] w-[58px]"
        />
      </div>
      <div className="absolute -top-1.5 -right-1.5">
        <ProctorMiniTentacle
          side="right"
          showEye={corruptionLevel >= 4}
          urgent={urgent}
          reducedMotion={reducedMotion}
          className="h-[46px] w-[58px]"
        />
      </div>
    </div>
  );
});

interface DealerEntityProps {
  secondsLeft: number;
  tabSwitchCount: number;
  hasSelection: boolean;
  corruptionLevel?: number;
  reducedMotion?: boolean;
}

export const DealerEntity = memo(function DealerEntity({
  secondsLeft,
  tabSwitchCount,
  hasSelection,
  corruptionLevel = 0,
}: DealerEntityProps) {
  const urgent = secondsLeft <= 10 || corruptionLevel >= 4;
  const whisper = getEntityWhisper(
    secondsLeft,
    tabSwitchCount,
    hasSelection,
    corruptionLevel
  );
  const proctorMult = getProctorScoreMultiplier(true, corruptionLevel);

  return (
    <div
      className="relative z-10 mb-1 flex w-full justify-center select-none"
      aria-live="polite"
    >
      <div
        className={`flex max-w-2xl flex-wrap items-center justify-center gap-2 rounded-[4px] border px-3 py-1 text-center shadow-[0_4px_16px_rgba(0,0,0,0.82)] ${
          urgent
            ? 'border-[#EF4444] bg-[#2D070C]/95 text-[#FEE2E2]'
            : 'border-[#904878]/90 bg-[#140A1E]/95 text-[#F5D0E0]'
        }`}
      >
        <Eye className="h-3.5 w-3.5 shrink-0 text-[#FCB4C0]" />
        <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#F5C451]">
          THE PROCTOR:
        </span>
        <span className="text-xs italic text-[#FEE2E2]/95">{whisper}</span>
        <span className="font-mono-num rounded-[2px] border border-[#904878]/80 bg-[#2E103B] px-1.5 py-0.5 text-[10px] font-bold text-[#F5C451]">
          LV.{corruptionLevel}/5 • ×{proctorMult}
        </span>
      </div>
    </div>
  );
});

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090106]/88 p-4 backdrop-blur-[3px]"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-lg overflow-hidden rounded-[8px] border-2 border-[#904878] bg-gradient-to-b from-[#29102E] to-[#110412] shadow-[0_0_60px_rgba(144,72,120,0.5)]"
      >
        <div className="seasonal-trim-bar h-2 w-full" aria-hidden="true" />
        <div className="space-y-4 p-6 text-center">
          {/* Front-facing pixel-art symbiote centerpiece */}
          <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#904878]/90 bg-[#0A030E] shadow-[0_0_28px_rgba(144,72,120,0.55)]">
            <img
              src={PROCTOR_SPRITE_SRC}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pixel-sprite h-40 w-40 object-contain drop-shadow-[0_0_18px_rgba(239,68,68,0.5)]"
            />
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
            Searching outside the broadcast has awakened a{' '}
            <strong className="text-[#F5C451]">writhing liquid symbiote</strong>{' '}
            around your playmat. Its eyes watch every card you lay, and every question now carries a strict{' '}
            <strong className="text-[#EF4444]">{timerSeconds}-second timer</strong>. Hit zero and you forfeit a hand.
          </p>

          <button
            type="button"
            onClick={onAcknowledge}
            className="arcade-btn w-full rounded-[4px] border-2 border-[#EF4444] bg-[#DC2626] px-5 py-3 font-pixel text-base font-bold uppercase tracking-wider text-white shadow-[0_4px_0_#7F1D1D] hover:brightness-110 cursor-pointer"
          >
            Face the Symbiote
          </button>
        </div>
      </motion.div>
    </div>
  );
}
