import { ShieldAlert } from 'lucide-react';
import { memo } from 'react';
import { useRegisterProctorGaze } from '@/components/gameplay/DealerEntity';
import { getBossTaunt, getBossVisualTheme } from '@/engine/bossEngine';
import type { BossDefinition } from '@/types/game';

interface TrackingEyeProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  scleraFill: string;
  strokeColor: string;
  irisColor: string;
  pupilColor?: string;
  reducedMotion?: boolean;
}

function TrackingEye({
  cx,
  cy,
  rx,
  ry,
  scleraFill,
  strokeColor,
  irisColor,
  pupilColor = '#09020D',
  reducedMotion = false,
}: TrackingEyeProps) {
  const irisR = Math.max(1.8, Math.min(rx, ry) * 0.62);
  const maxGx = Number((rx * 0.28).toFixed(2));
  const maxGy = Number((ry * 0.28).toFixed(2));

  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={scleraFill}
        stroke={strokeColor}
        strokeWidth="1.2"
      />
      <g
        style={
          reducedMotion
            ? undefined
            : {
                transform: `translate3d(calc(var(--proctor-gaze-x, 0) * ${maxGx}px), calc(var(--proctor-gaze-y, 0) * ${maxGy}px), 0)`,
              }
        }
      >
        <circle cx={cx} cy={cy} r={irisR} fill={irisColor} />
        <circle cx={cx} cy={cy} r={Math.max(1, irisR * 0.45)} fill={pupilColor} />
        <circle
          cx={cx - irisR * 0.35}
          cy={cy - irisR * 0.35}
          r={Math.max(0.6, irisR * 0.24)}
          fill="#FFFFFF"
        />
      </g>
    </g>
  );
}

function BossLoomingBust({
  bossId,
  reducedMotion,
}: {
  bossId: string;
  reducedMotion: boolean;
}) {
  switch (bossId) {
    case 'the_professor':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Chalk-dusted shoulders & fingers gripping the rail */}
          <path
            d="M 40 72 C 62 46, 178 46, 200 72 L 190 78 H 50 Z"
            fill="#14231F"
            stroke="#EF6461"
            strokeWidth="1.6"
          />
          {/* Gripping knuckles along rail */}
          {[62, 71, 80, 160, 169, 178].map((kx, i) => (
            <rect
              key={i}
              x={kx}
              y="66"
              width="7"
              height="12"
              rx="3"
              fill="#292039"
              stroke="#EF6461"
              strokeWidth="1.1"
            />
          ))}
          {/* Head + Mortarboard */}
          <circle cx="120" cy="40" r="19" fill="#0D0818" stroke="#EF6461" strokeWidth="1.5" />
          <polygon
            points="120,6 164,19 120,30 76,19"
            fill="#292039"
            stroke="#F5C451"
            strokeWidth="1.6"
          />
          <line x1="156" y1="21" x2="156" y2="39" stroke="#F5C451" strokeWidth="2.2" />
          <circle cx="156" cy="41" r="2.8" fill="#F5C451" />
          {/* Spectacles tracking cursor */}
          <TrackingEye
            cx={109}
            cy={41}
            rx={6.5}
            ry={5.2}
            scleraFill="#1A122B"
            strokeColor="#F5C451"
            irisColor="#EF6461"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={131}
            cy={41}
            rx={6.5}
            ry={5.2}
            scleraFill="#1A122B"
            strokeColor="#F5C451"
            irisColor="#EF6461"
            reducedMotion={reducedMotion}
          />
          <line x1="115.5" y1="41" x2="124.5" y2="41" stroke="#F5C451" strokeWidth="2" />
        </svg>
      );

    case 'the_librarian':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Cloak draping onto rail */}
          <path
            d="M 46 74 C 66 44, 84 12, 120 10 C 156 12, 174 44, 194 74 Z"
            fill="#120926"
            stroke="#A78BFA"
            strokeWidth="1.6"
          />
          {/* Archivist hood opening */}
          <ellipse cx="120" cy="36" rx="18" ry="16" fill="#070312" stroke="#7C3AED" strokeWidth="1.3" />
          {/* Twin candles flanking hood */}
          <rect x="74" y="34" width="7" height="22" rx="1.5" fill="#F2E8D5" stroke="#A78BFA" strokeWidth="1" />
          <path
            className={reducedMotion ? undefined : 'boss-static-blink'}
            d="M77.5 23 C80 28, 80 32, 77.5 33 C75 32, 75 28, 77.5 23 Z"
            fill="#F5C451"
          />
          <rect x="159" y="34" width="7" height="22" rx="1.5" fill="#F2E8D5" stroke="#A78BFA" strokeWidth="1" />
          <path
            className={reducedMotion ? undefined : 'boss-static-blink'}
            d="M162.5 23 C165 28, 165 32, 162.5 33 C160 32, 160 28, 162.5 23 Z"
            fill="#F5C451"
          />
          {/* Padlocked tome resting on rail */}
          <rect x="96" y="53" width="48" height="24" rx="3" fill="#2E1065" stroke="#F5C451" strokeWidth="1.5" />
          <line x1="120" y1="53" x2="120" y2="77" stroke="#F5C451" strokeWidth="1.2" />
          <circle cx="120" cy="65" r="4" fill="#F5C451" />
          {/* Spectral tracking eyes */}
          <TrackingEye
            cx={112}
            cy={35}
            rx={5.5}
            ry={4}
            scleraFill="#1E103B"
            strokeColor="#C4B5FD"
            irisColor="#A78BFA"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={128}
            cy={35}
            rx={5.5}
            ry={4}
            scleraFill="#1E103B"
            strokeColor="#C4B5FD"
            irisColor="#A78BFA"
            reducedMotion={reducedMotion}
          />
        </svg>
      );

    case 'the_examiner':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Spotlight cone projecting down onto playmat */}
          <polygon points="120,26 42,84 198,84" fill="#55DDE0" fillOpacity="0.14" />
          {/* Cowl silhouette */}
          <path
            d="M 74 76 L 86 24 C 92 10, 148 10, 154 24 L 166 76 Z"
            fill="#0A131E"
            stroke="#55DDE0"
            strokeWidth="1.8"
          />
          {/* Mechanical aperture visor */}
          <circle cx="120" cy="36" r="16" fill="#061018" stroke="#55DDE0" strokeWidth="2" />
          <circle
            cx="120"
            cy="36"
            r="12"
            fill="none"
            stroke="#55DDE0"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <TrackingEye
            cx={120}
            cy={36}
            rx={8.5}
            ry={7.5}
            scleraFill="#04151F"
            strokeColor="#55DDE0"
            irisColor="#55DDE0"
            pupilColor="#05131C"
            reducedMotion={reducedMotion}
          />
          {/* Desk hands */}
          <rect x="64" y="65" width="24" height="11" rx="3" fill="#101A28" stroke="#55DDE0" strokeWidth="1.2" />
          <rect x="152" y="65" width="24" height="11" rx="3" fill="#101A28" stroke="#55DDE0" strokeWidth="1.2" />
        </svg>
      );

    case 'the_mathematician':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Drafting compass legs gripping rail */}
          <path
            d="M 120 12 L 66 78 M 120 12 L 174 78"
            stroke="#F5C451"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Astrolabe arc */}
          <circle
            cx="120"
            cy="42"
            r="26"
            fill="#141824"
            fillOpacity="0.95"
            stroke="#F5C451"
            strokeWidth="1.8"
          />
          <polygon
            points="120,16 144,30 144,54 120,68 96,54 96,30"
            fill="#0C111D"
            stroke="#55DDE0"
            strokeWidth="1.5"
          />
          {/* Central all-seeing geometric Pi eye */}
          <TrackingEye
            cx={120}
            cy={42}
            rx={10}
            ry={7.5}
            scleraFill="#0D1422"
            strokeColor="#F5C451"
            irisColor="#55DDE0"
            reducedMotion={reducedMotion}
          />
          <text
            x="64"
            y="36"
            fill="#F5C451"
            fontSize="12"
            fontWeight="bold"
            fontFamily="monospace"
          >
            π
          </text>
          <text
            x="166"
            y="36"
            fill="#55DDE0"
            fontSize="12"
            fontWeight="bold"
            fontFamily="monospace"
          >
            ∑
          </text>
        </svg>
      );

    case 'the_linguist':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Draped velvet opera cape */}
          <path
            d="M 48 76 C 72 46, 168 46, 192 76 Z"
            fill="#0E241C"
            stroke="#65D6A6"
            strokeWidth="1.6"
          />
          {/* Stylized theatrical censor mask */}
          <path
            d="M 90 16 Q 120 8 150 16 L 144 58 Q 120 74 96 58 Z"
            fill="#141B29"
            stroke="#65D6A6"
            strokeWidth="2"
          />
          <TrackingEye
            cx={108}
            cy={34}
            rx={6.5}
            ry={4.5}
            scleraFill="#0B1914"
            strokeColor="#65D6A6"
            irisColor="#65D6A6"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={132}
            cy={34}
            rx={6.5}
            ry={4.5}
            scleraFill="#0B1914"
            strokeColor="#65D6A6"
            irisColor="#65D6A6"
            reducedMotion={reducedMotion}
          />
          {/* Crimson censorship tape bar across mask mouth */}
          <rect
            x="93"
            y="47"
            width="54"
            height="14"
            rx="2"
            fill="#7F1D1D"
            stroke="#EF6461"
            strokeWidth="1.4"
          />
          <text
            x="120"
            y="57.5"
            textAnchor="middle"
            fill="#FEE2E2"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
          >
            AEIOU = 0
          </text>
        </svg>
      );

    case 'the_clock':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Twin alarm bells */}
          <circle cx="92" cy="18" r="8" fill="#B45309" stroke="#F5C451" strokeWidth="1.6" />
          <circle cx="148" cy="18" r="8" fill="#B45309" stroke="#F5C451" strokeWidth="1.6" />
          {/* Side brass gears */}
          <circle cx="72" cy="54" r="12" fill="#2A1208" stroke="#FB923C" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="168" cy="54" r="12" fill="#2A1208" stroke="#FB923C" strokeWidth="2" strokeDasharray="4 3" />
          {/* Clock dial */}
          <circle cx="120" cy="40" r="26" fill="#1C0C08" stroke="#FB923C" strokeWidth="2.4" />
          <circle
            cx="120"
            cy="40"
            r="21"
            fill="#0D0609"
            stroke="#F5C451"
            strokeWidth="1.2"
            strokeDasharray="2 4"
          />
          {/* Tracking ember eyes */}
          <TrackingEye
            cx={110}
            cy={34}
            rx={5.5}
            ry={4.5}
            scleraFill="#220806"
            strokeColor="#FB923C"
            irisColor="#EF4444"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={130}
            cy={34}
            rx={5.5}
            ry={4.5}
            scleraFill="#220806"
            strokeColor="#FB923C"
            irisColor="#EF4444"
            reducedMotion={reducedMotion}
          />
          {/* Pendulum swinging over rail */}
          <g className={reducedMotion ? undefined : 'boss-clock-tick'}>
            <line x1="120" y1="44" x2="120" y2="74" stroke="#F5C451" strokeWidth="2" />
            <circle cx="120" cy="75" r="5.5" fill="#FB923C" stroke="#FEF3C7" strokeWidth="1.4" />
          </g>
          {/* Hands */}
          <line x1="120" y1="40" x2="120" y2="23" stroke="#F5C451" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="120" y1="40" x2="133" y2="44" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'the_principal':
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Broad authoritative shoulders + gold epaulettes */}
          <path d="M 44 76 L 62 46 H 178 L 196 76 Z" fill="#450A0A" stroke="#F5C451" strokeWidth="1.8" />
          <rect x="56" y="44" width="22" height="7" rx="2" fill="#F5C451" />
          <rect x="162" y="44" width="22" height="7" rx="2" fill="#F5C451" />
          {/* Head & stern brow */}
          <circle cx="120" cy="30" r="19" fill="#160409" stroke="#EF4444" strokeWidth="1.8" />
          <path d="M 102 22 L 116 26 M 138 22 L 124 26" stroke="#FCA5A5" strokeWidth="2.4" strokeLinecap="round" />
          {/* Left glowing eye + Right golden monocle tracking cursor */}
          <TrackingEye
            cx={110}
            cy={31}
            rx={5.5}
            ry={4}
            scleraFill="#2B0308"
            strokeColor="#EF4444"
            irisColor="#EF4444"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={130}
            cy={31}
            rx={7}
            ry={6}
            scleraFill="#1E0810"
            strokeColor="#F5C451"
            irisColor="#F5C451"
            reducedMotion={reducedMotion}
          />
          <line x1="137" y1="34" x2="142" y2="52" stroke="#F5C451" strokeWidth="1.4" />
          {/* Crimson disciplinary seal stamp */}
          <circle cx="120" cy="65" r="9" fill="#DC2626" stroke="#F5C451" strokeWidth="1.6" />
          <text
            x="120"
            y="68.5"
            textAnchor="middle"
            fill="#FEF2F2"
            fontSize="9"
            fontWeight="bold"
            fontFamily="monospace"
          >
            ✕
          </text>
        </svg>
      );

    case 'the_final_exam':
    default:
      return (
        <svg
          viewBox="0 0 240 84"
          className={`h-[58px] w-[178px] sm:h-[68px] sm:w-[214px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.9)] ${
            reducedMotion ? '' : 'boss-sprite-float'
          }`}
        >
          {/* Antennas & Crown */}
          <line x1="108" y1="18" x2="86" y2="4" stroke="#F5C451" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="132" y1="18" x2="154" y2="4" stroke="#55DDE0" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="86" cy="4" r="2.8" fill="#F5C451" />
          <circle cx="154" cy="4" r="2.8" fill="#55DDE0" />
          <polygon points="106,18 112,8 120,16 128,8 134,18" fill="#F5C451" />
          {/* CRT Broadcast Chassis looming over rail */}
          <rect x="78" y="18" width="84" height="54" rx="7" fill="#140D22" stroke="#F472B6" strokeWidth="2.2" />
          {/* SMPTE Bars */}
          <g opacity="0.52">
            <rect x="85" y="24" width="14" height="42" fill="#F5C451" />
            <rect x="99" y="24" width="14" height="42" fill="#55DDE0" />
            <rect x="113" y="24" width="14" height="42" fill="#65D6A6" />
            <rect x="127" y="24" width="14" height="42" fill="#F472B6" />
            <rect x="141" y="24" width="14" height="42" fill="#EF4444" />
          </g>
          {/* Three tracking broadcast eyes */}
          <TrackingEye
            cx={102}
            cy={46}
            rx={6.5}
            ry={4.8}
            scleraFill="#09030F"
            strokeColor="#FFFFFF"
            irisColor="#EF4444"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={138}
            cy={46}
            rx={6.5}
            ry={4.8}
            scleraFill="#09030F"
            strokeColor="#FFFFFF"
            irisColor="#EF4444"
            reducedMotion={reducedMotion}
          />
          <TrackingEye
            cx={120}
            cy={35}
            rx={7}
            ry={5.2}
            scleraFill="#09030F"
            strokeColor="#F5C451"
            irisColor="#55DDE0"
            reducedMotion={reducedMotion}
          />
        </svg>
      );
  }
}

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

interface BossPlaymatWrapProps {
  bossId: string;
  reducedMotion?: boolean;
}

export const BossPlaymatWrap = memo(function BossPlaymatWrap({
  bossId,
  reducedMotion = false,
}: BossPlaymatWrapProps) {
  useRegisterProctorGaze(Boolean(reducedMotion));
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

      {/* Top-Center Looming Boss Bust */}
      <div className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2">
        <BossLoomingBust bossId={bossId} reducedMotion={reducedMotion} />
      </div>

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
}

export const BossDealerBanner = memo(function BossDealerBanner({
  boss,
  handsRemaining,
  hasSelection,
  secondsLeft = 20,
}: BossDealerBannerProps) {
  const theme = getBossVisualTheme(boss.id);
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
        style={{ borderColor: `${theme.accentHex}CC` }}
      >
        <ShieldAlert
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: theme.accentHex }}
        />
        <span
          className="font-mono-num text-[11px] font-bold uppercase tracking-wider"
          style={{ color: theme.accentHex }}
        >
          {boss.name.toUpperCase()}:
        </span>
        <span className="text-xs italic text-[#F2E8D5]">{taunt}</span>
        <span
          className="font-mono-num rounded-[2px] border px-1.5 py-0.5 text-[10px] font-bold uppercase"
          style={{
            borderColor: `${theme.accentHex}88`,
            backgroundColor: `${theme.accentHex}22`,
            color: theme.accentHex,
          }}
        >
          {theme.badgeText}
        </span>
      </div>
    </div>
  );
});
