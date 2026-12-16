import { AlertOctagon, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { memo, useEffect } from 'react';
import {
  getEntityWhisper,
  getProctorScoreMultiplier,
} from '@/engine/entityEngine';

// Shared single-listener rAF pointer tracker writing CSS vars (--proctor-gaze-x / --proctor-gaze-y)
// so 16+ symbiote eyes follow the cursor on the GPU with zero React re-renders.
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

interface SymbioteEyeProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  urgent: boolean;
  blinkDuration?: string;
  blinkDelay?: string;
  tiltDeg?: number;
  reducedMotion?: boolean;
  staticEye?: boolean;
}

function SymbioteEye({
  cx,
  cy,
  rx,
  ry,
  urgent,
  blinkDuration = '4.6s',
  blinkDelay = '0s',
  tiltDeg = 0,
  reducedMotion = false,
  staticEye = false,
}: SymbioteEyeProps) {
  const irisR = Math.max(1.8, Math.min(rx, ry) * (urgent ? 0.64 : 0.56));
  const maxGx = Number((rx * 0.24).toFixed(2));
  const maxGy = Number((ry * 0.24).toFixed(2));

  return (
    <g transform={tiltDeg !== 0 ? `rotate(${tiltDeg} ${cx} ${cy})` : undefined}>
      {/* Fleshy crimson-black outer rim */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx + 1.5}
        ry={ry + 1.4}
        fill="#2B0308"
        stroke="#991B1B"
        strokeWidth="0.9"
      />
      <g
        className={reducedMotion ? undefined : 'symbiote-eye-lid'}
        style={
          reducedMotion
            ? undefined
            : { animationDuration: blinkDuration, animationDelay: blinkDelay }
        }
      >
        {/* Dark glistening sclera */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="#120205"
          stroke="#EF4444"
          strokeWidth="0.8"
        />
        {/* GPU-translated iris, slit pupil & glint */}
        <g
          style={
            staticEye || reducedMotion
              ? undefined
              : {
                  transform: `translate3d(calc(var(--proctor-gaze-x, 0) * ${maxGx}px), calc(var(--proctor-gaze-y, 0) * ${maxGy}px), 0)`,
                }
          }
        >
          {/* Glowing crimson iris */}
          <circle cx={cx} cy={cy} r={irisR} fill="#EF4444" />
          {/* Sharp feline/abyssal vertical slit pupil */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={Math.max(0.7, irisR * 0.34)}
            ry={Math.max(1.3, irisR * 0.85)}
            fill="#090102"
          />
          {/* Wet glint highlight */}
          <circle
            cx={cx - irisR * 0.35}
            cy={cy - irisR * 0.38}
            r={Math.max(0.55, irisR * 0.24)}
            fill="#FEF2F2"
          />
        </g>
      </g>
    </g>
  );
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
      {/* Stretching liquid symbiote edge veins hugging all four rails */}
      <svg
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-95"
      >
        <defs>
          <linearGradient id="slimeEdgeH" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#070204" />
            <stop offset="28%" stopColor="#2E040B" />
            <stop offset="50%" stopColor="#050102" />
            <stop offset="72%" stopColor="#2E040B" />
            <stop offset="100%" stopColor="#070204" />
          </linearGradient>
        </defs>
        {/* Top creeping web strand */}
        <path
          d="M 20 8 Q 140 2, 240 9 T 360 9 Q 470 2, 580 8 L 580 2 Q 460 11, 300 4 Q 140 11, 20 2 Z"
          fill="url(#slimeEdgeH)"
          stroke="#991B1B"
          strokeWidth="0.9"
        />
        {/* Bottom creeping web strand */}
        <path
          d="M 20 212 Q 160 219, 300 213 Q 440 219, 580 212 L 580 218 Q 440 210, 300 217 Q 160 210, 20 218 Z"
          fill="url(#slimeEdgeH)"
          stroke="#991B1B"
          strokeWidth="0.9"
        />
        {/* Left & Right edge tendrils */}
        <path
          d="M 5 18 Q 12 75, 4 115 T 6 202 L 1 202 Q 8 115, 2 75 T 1 18 Z"
          fill="#090204"
          stroke="#7F1D1D"
          strokeWidth="0.8"
        />
        <path
          d="M 595 18 Q 588 75, 596 115 T 594 202 L 599 202 Q 592 115, 598 75 T 599 18 Z"
          fill="#090204"
          stroke="#7F1D1D"
          strokeWidth="0.8"
        />
      </svg>

      {/* Top-Center Symbiote Crown Biomass + 5 Eyes Spilling Over Playmat */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
        <svg
          viewBox="0 0 280 78"
          className={`h-[56px] w-[200px] sm:h-[66px] sm:w-[238px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'symbiote-tendril-a'
          }`}
          style={heavy && !reducedMotion ? { animationDuration: '2.6s' } : undefined}
        >
          {/* Side spreading liquid arms */}
          <path
            d="M 10 12 C 42 4, 88 2, 140 4 C 192 2, 238 4, 270 12 C 254 22, 232 18, 212 30 C 198 38, 195 24, 178 36 C 166 44, 160 58, 152 64 C 148 48, 144 46, 140 70 C 136 46, 132 48, 128 64 C 120 58, 114 44, 102 36 C 85 24, 82 38, 68 30 C 48 18, 26 22, 10 12 Z"
            fill="#070204"
            stroke="#B91C1C"
            strokeWidth="1.3"
          />
          {/* Glossy wet specular streaks */}
          <path
            d="M 52 14 Q 82 10 105 22 M 176 22 Q 202 10 228 14 M 126 12 Q 140 8 154 12"
            fill="none"
            stroke="rgba(254, 202, 202, 0.35)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 90 18 Q 108 32 126 42 M 190 18 Q 172 32 154 42"
            fill="none"
            stroke="#7F1D1D"
            strokeWidth="1.1"
          />
          {/* 5 Watching Symbiote Eyes */}
          <SymbioteEye
            cx={74}
            cy={20}
            rx={6.5}
            ry={4.6}
            urgent={urgent}
            tiltDeg={-12}
            blinkDuration="5.2s"
            blinkDelay="0.6s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={112}
            cy={25}
            rx={8}
            ry={5.6}
            urgent={urgent}
            tiltDeg={6}
            blinkDuration="4.1s"
            blinkDelay="1.9s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={140}
            cy={20}
            rx={10.5}
            ry={7.2}
            urgent={urgent}
            blinkDuration="6.0s"
            blinkDelay="0.2s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={168}
            cy={25}
            rx={8}
            ry={5.6}
            urgent={urgent}
            tiltDeg={-6}
            blinkDuration="4.5s"
            blinkDelay="2.8s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={206}
            cy={20}
            rx={6.5}
            ry={4.6}
            urgent={urgent}
            tiltDeg={12}
            blinkDuration="5.7s"
            blinkDelay="1.1s"
            reducedMotion={reducedMotion}
          />
        </svg>
      </div>

      {/* Top-Left Coiling Symbiote Tentacle + 2 Eyes */}
      <div className="absolute -top-2 -left-2">
        <svg
          viewBox="0 0 110 92"
          className={`h-[64px] w-[76px] sm:h-[78px] sm:w-[94px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.88)] ${
            reducedMotion ? '' : 'symbiote-tendril-b'
          }`}
        >
          <path
            d="M 2 2 C 34 2, 74 4, 98 16 C 72 22, 54 18, 42 30 C 56 38, 72 42, 78 58 C 56 54, 42 44, 30 48 C 24 62, 22 76, 12 88 C 4 64, 2 36, 2 2 Z"
            fill="#060103"
            stroke="#991B1B"
            strokeWidth="1.3"
          />
          <path
            d="M 10 10 Q 38 8 68 15 M 12 24 Q 20 46 14 68"
            fill="none"
            stroke="rgba(254, 202, 202, 0.3)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <SymbioteEye
            cx={34}
            cy={20}
            rx={7.2}
            ry={5.2}
            urgent={urgent}
            tiltDeg={-16}
            blinkDuration="4.9s"
            blinkDelay="1.3s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={18}
            cy={42}
            rx={5.8}
            ry={4.3}
            urgent={urgent}
            tiltDeg={18}
            blinkDuration="5.6s"
            blinkDelay="3.1s"
            reducedMotion={reducedMotion}
          />
        </svg>
      </div>

      {/* Top-Right Coiling Symbiote Tentacle + 2 Eyes */}
      <div className="absolute -top-2 -right-2">
        <svg
          viewBox="0 0 110 92"
          className={`h-[64px] w-[76px] sm:h-[78px] sm:w-[94px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.88)] ${
            reducedMotion ? '' : 'symbiote-tendril-c'
          }`}
        >
          <path
            d="M 108 2 C 76 2, 36 4, 12 16 C 38 22, 56 18, 68 30 C 54 38, 38 42, 32 58 C 54 54, 68 44, 80 48 C 86 62, 88 76, 98 88 C 106 64, 108 36, 108 2 Z"
            fill="#060103"
            stroke="#991B1B"
            strokeWidth="1.3"
          />
          <path
            d="M 100 10 Q 72 8 42 15 M 98 24 Q 90 46 96 68"
            fill="none"
            stroke="rgba(254, 202, 202, 0.3)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <SymbioteEye
            cx={76}
            cy={20}
            rx={7.2}
            ry={5.2}
            urgent={urgent}
            tiltDeg={16}
            blinkDuration="4.3s"
            blinkDelay="0.4s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={92}
            cy={42}
            rx={5.8}
            ry={4.3}
            urgent={urgent}
            tiltDeg={-18}
            blinkDuration="6.2s"
            blinkDelay="2.2s"
            reducedMotion={reducedMotion}
          />
        </svg>
      </div>

      {/* Bottom-Left Gripping Symbiote Tendril + 2 Eyes */}
      <div className="absolute -bottom-2 -left-2">
        <svg
          viewBox="0 0 110 82"
          className={`h-[54px] w-[72px] sm:h-[66px] sm:w-[88px] drop-shadow-[0_-3px_10px_rgba(0,0,0,0.88)] ${
            reducedMotion ? '' : 'symbiote-tendril-c'
          }`}
        >
          <path
            d="M 2 80 C 32 80, 72 78, 102 68 C 72 62, 52 66, 40 52 C 54 44, 64 34, 70 20 C 48 28, 36 42, 26 38 C 18 24, 16 14, 10 4 C 2 28, 2 54, 2 80 Z"
            fill="#060103"
            stroke="#991B1B"
            strokeWidth="1.3"
          />
          <path
            d="M 10 70 Q 42 74 74 66"
            fill="none"
            stroke="rgba(254, 202, 202, 0.28)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <SymbioteEye
            cx={28}
            cy={60}
            rx={6.8}
            ry={4.8}
            urgent={urgent}
            tiltDeg={14}
            blinkDuration="5.1s"
            blinkDelay="2.5s"
            reducedMotion={reducedMotion}
          />
          <SymbioteEye
            cx={48}
            cy={67}
            rx={5}
            ry={3.8}
            urgent={urgent}
            tiltDeg={-8}
            blinkDuration="4.7s"
            blinkDelay="0.9s"
            reducedMotion={reducedMotion}
          />
        </svg>
      </div>

      {/* Bottom-Right Gripping Symbiote Tendril + 1 Eye */}
      <div className="absolute -bottom-2 -right-2">
        <svg
          viewBox="0 0 110 82"
          className={`h-[54px] w-[72px] sm:h-[66px] sm:w-[88px] drop-shadow-[0_-3px_10px_rgba(0,0,0,0.88)] ${
            reducedMotion ? '' : 'symbiote-tendril-b'
          }`}
        >
          <path
            d="M 108 80 C 78 80, 38 78, 8 68 C 38 62, 58 66, 70 52 C 56 44, 46 34, 40 20 C 62 28, 74 42, 84 38 C 92 24, 94 14, 100 4 C 108 28, 108 54, 108 80 Z"
            fill="#060103"
            stroke="#991B1B"
            strokeWidth="1.3"
          />
          <path
            d="M 100 70 Q 68 74 36 66"
            fill="none"
            stroke="rgba(254, 202, 202, 0.28)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <SymbioteEye
            cx={78}
            cy={60}
            rx={7}
            ry={5}
            urgent={urgent}
            tiltDeg={-15}
            blinkDuration="4.4s"
            blinkDelay="1.6s"
            reducedMotion={reducedMotion}
          />
        </svg>
      </div>

      {/* Extra Side-Edge Watching Symbiote Clusters at Corruption Lv.2+ */}
      {edgeSpread && (
        <>
          <div className="absolute top-1/2 -left-2.5 -translate-y-1/2">
            <svg
              viewBox="0 0 54 90"
              className={`h-[68px] w-[42px] drop-shadow-[2px_0_8px_rgba(0,0,0,0.9)] ${
                reducedMotion ? '' : 'symbiote-tendril-b'
              }`}
            >
              <path
                d="M 2 6 C 24 14, 34 28, 48 34 C 32 42, 26 48, 36 56 C 24 62, 16 74, 2 84 Z"
                fill="#060103"
                stroke="#B91C1C"
                strokeWidth="1.2"
              />
              <SymbioteEye
                cx={18}
                cy={44}
                rx={6.5}
                ry={4.8}
                urgent={urgent}
                tiltDeg={8}
                blinkDuration="3.9s"
                blinkDelay="0.7s"
                reducedMotion={reducedMotion}
              />
            </svg>
          </div>
          <div className="absolute top-1/2 -right-2.5 -translate-y-1/2">
            <svg
              viewBox="0 0 54 90"
              className={`h-[68px] w-[42px] drop-shadow-[-2px_0_8px_rgba(0,0,0,0.9)] ${
                reducedMotion ? '' : 'symbiote-tendril-c'
              }`}
            >
              <path
                d="M 52 6 C 30 14, 20 28, 6 34 C 22 42, 28 48, 18 56 C 30 62, 38 74, 52 84 Z"
                fill="#060103"
                stroke="#B91C1C"
                strokeWidth="1.2"
              />
              <SymbioteEye
                cx={36}
                cy={44}
                rx={6.5}
                ry={4.8}
                urgent={urgent}
                tiltDeg={-8}
                blinkDuration="4.2s"
                blinkDelay="2.1s"
                reducedMotion={reducedMotion}
              />
            </svg>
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
      {/* Top-Left creeping question-board tendrils */}
      <div className="absolute -top-1.5 -left-1.5">
        <svg
          viewBox="0 0 110 80"
          className={`h-[52px] w-[72px] sm:h-[64px] sm:w-[88px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'symbiote-tendril-a'
          }`}
        >
          <path
            d="M 2 2 C 36 2, 74 6, 98 18 C 66 20, 48 16, 36 28 C 46 38, 60 44, 62 56 C 42 50, 32 42, 22 46 C 14 60, 12 70, 4 78 Z"
            fill="#060103"
            stroke="#B91C1C"
            strokeWidth="1.2"
          />
          {corruptionLevel >= 3 && (
            <SymbioteEye
              cx={28}
              cy={20}
              rx={6.4}
              ry={4.6}
              urgent={urgent}
              tiltDeg={-12}
              blinkDuration="4.3s"
              blinkDelay="0.5s"
              reducedMotion={reducedMotion}
            />
          )}
        </svg>
      </div>

      {/* Top-Right creeping question-board tendrils */}
      <div className="absolute -top-1.5 -right-1.5">
        <svg
          viewBox="0 0 110 80"
          className={`h-[52px] w-[72px] sm:h-[64px] sm:w-[88px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'symbiote-tendril-b'
          }`}
        >
          <path
            d="M 108 2 C 74 2, 36 6, 12 18 C 44 20, 62 16, 74 28 C 64 38, 50 44, 48 56 C 68 50, 78 42, 88 46 C 96 60, 98 70, 106 78 Z"
            fill="#060103"
            stroke="#B91C1C"
            strokeWidth="1.2"
          />
          {corruptionLevel >= 3 && (
            <SymbioteEye
              cx={82}
              cy={20}
              rx={6.4}
              ry={4.6}
              urgent={urgent}
              tiltDeg={12}
              blinkDuration="4.8s"
              blinkDelay="1.8s"
              reducedMotion={reducedMotion}
            />
          )}
        </svg>
      </div>

      {/* Bottom creeping filament along LED rim at Lv.3+ */}
      {corruptionLevel >= 3 && (
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
          <svg
            viewBox="0 0 220 32"
            className={`h-[24px] w-[170px] sm:w-[210px] ${
              reducedMotion ? '' : 'symbiote-tendril-c'
            }`}
          >
            <path
              d="M 8 30 C 48 20, 78 28, 110 12 C 142 28, 172 20, 212 30 Z"
              fill="#070103"
              stroke="#991B1B"
              strokeWidth="1"
            />
            {corruptionLevel >= 5 && (
              <SymbioteEye
                cx={110}
                cy={21}
                rx={7}
                ry={4.5}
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
        <svg
          viewBox="0 0 90 70"
          className={`h-[48px] w-[62px] ${
            reducedMotion ? '' : 'symbiote-tendril-b'
          }`}
        >
          <path
            d="M 2 2 C 32 2, 62 6, 80 18 C 52 22, 34 22, 26 40 C 16 50, 12 58, 4 66 Z"
            fill="#060103"
            stroke="#991B1B"
            strokeWidth="1.2"
          />
          {corruptionLevel >= 4 && (
            <SymbioteEye
              cx={26}
              cy={18}
              rx={5.8}
              ry={4.2}
              urgent={urgent}
              blinkDuration="4.4s"
              blinkDelay="0.8s"
              reducedMotion={reducedMotion}
            />
          )}
        </svg>
      </div>
      <div className="absolute -top-1.5 -right-1.5">
        <svg
          viewBox="0 0 90 70"
          className={`h-[48px] w-[62px] ${
            reducedMotion ? '' : 'symbiote-tendril-a'
          }`}
        >
          <path
            d="M 88 2 C 58 2, 28 6, 10 18 C 38 22, 56 22, 64 40 C 74 50, 78 58, 86 66 Z"
            fill="#060103"
            stroke="#991B1B"
            strokeWidth="1.2"
          />
          {corruptionLevel >= 4 && (
            <SymbioteEye
              cx={64}
              cy={18}
              rx={5.8}
              ry={4.2}
              urgent={urgent}
              blinkDuration="4.9s"
              blinkDelay="2.2s"
              reducedMotion={reducedMotion}
            />
          )}
        </svg>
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
            : 'border-[#991B1B]/85 bg-[#0D0204]/95 text-[#FCA5A5]'
        }`}
      >
        <Eye className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
        <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#F5C451]">
          THE PROCTOR:
        </span>
        <span className="text-xs italic text-[#FEE2E2]/95">{whisper}</span>
        <span className="font-mono-num rounded-[2px] border border-[#EF4444]/60 bg-[#450A0A] px-1.5 py-0.5 text-[10px] font-bold text-[#F5C451]">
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
          {/* Writhing multi-eyed symbiote centerpiece */}
          <div className="mx-auto flex h-24 w-48 items-center justify-center rounded-[6px] border border-[#EF4444]/60 bg-[#0A0103]">
            <svg viewBox="0 0 180 86" className="h-20 w-44" aria-hidden="true">
              <path
                d="M 14 70 C 26 44, 42 22, 64 20 C 78 8, 102 8, 116 20 C 138 22, 154 44, 166 70 C 142 64, 130 76, 114 70 C 102 78, 78 78, 66 70 C 50 76, 38 64, 14 70 Z"
                fill="#070103"
                stroke="#DC2626"
                strokeWidth="1.5"
              />
              <path
                d="M 10 30 Q 42 36 52 52 M 170 30 Q 138 36 128 52 M 90 6 Q 90 18 90 26"
                fill="none"
                stroke="#991B1B"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <SymbioteEye cx={90} cy={38} rx={11} ry={8} urgent staticEye />
              <SymbioteEye cx={62} cy={46} rx={7.5} ry={5.4} urgent tiltDeg={-10} staticEye />
              <SymbioteEye cx={118} cy={46} rx={7.5} ry={5.4} urgent tiltDeg={10} staticEye />
              <SymbioteEye cx={72} cy={26} rx={5.5} ry={4} urgent tiltDeg={12} staticEye />
              <SymbioteEye cx={108} cy={26} rx={5.5} ry={4} urgent tiltDeg={-12} staticEye />
              <SymbioteEye cx={44} cy={58} rx={4.8} ry={3.6} urgent staticEye />
              <SymbioteEye cx={136} cy={58} rx={4.8} ry={3.6} urgent staticEye />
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
