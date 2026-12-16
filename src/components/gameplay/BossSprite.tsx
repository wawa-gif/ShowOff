import { memo } from 'react';

export type BossSpriteSize = 'xs' | 'sm' | 'md' | 'lg';

interface BossSpriteProps {
  bossId: string | null | undefined;
  size?: BossSpriteSize;
  animated?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<BossSpriteSize, string> = {
  xs: 'h-6 w-6',
  sm: 'h-10 w-10',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
};

function renderBossSvg(bossId: string, animated: boolean) {
  switch (bossId) {
    case 'the_professor':
      // Mortarboard academic silhouette with glowing spectacles, crimson tassel & F-grade slate
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#1F1228" stroke="#EF6461" strokeWidth="1.8" />
          {/* Chalkboard collar & torso */}
          <path
            d="M15 56 C16 44, 48 44, 49 56 Z"
            fill="#14231F"
            stroke="#65D6A6"
            strokeWidth="1.5"
          />
          {/* Head shadow & glowing spectacles */}
          <circle cx="32" cy="33" r="11" fill="#0B0713" stroke="#EF6461" strokeWidth="1.4" />
          <circle cx="27" cy="33" r="4" fill="#171326" stroke="#F5C451" strokeWidth="1.8" />
          <circle cx="37" cy="33" r="4" fill="#171326" stroke="#F5C451" strokeWidth="1.8" />
          <line x1="31" y1="33" x2="33" y2="33" stroke="#F5C451" strokeWidth="1.8" />
          <circle cx="27" cy="33" r="1.4" fill="#EF6461" />
          <circle cx="37" cy="33" r="1.4" fill="#EF6461" />
          {/* Sharp mortarboard cap */}
          <polygon
            points="32,9 54,17 32,24 10,17"
            fill="#292039"
            stroke="#EF6461"
            strokeWidth="1.8"
          />
          <line x1="49" y1="18" x2="49" y2="31" stroke="#F5C451" strokeWidth="2" />
          <circle cx="49" cy="32" r="2.2" fill="#F5C451" />
          {/* Red-ink F-grade stamp */}
          <rect x="40" y="39" width="13" height="14" rx="2" fill="#450A0A" stroke="#EF6461" strokeWidth="1.3" />
          <text x="46.5" y="49.5" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="bold" fontFamily="monospace">
            F
          </text>
        </svg>
      );

    case 'the_librarian':
      // Hooded candlelit archivist clutching an iron-padlocked tome & crossed-out wildcard
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#1A1230" stroke="#A78BFA" strokeWidth="1.8" />
          {/* Hooded cloak */}
          <path
            d="M17 53 C17 36, 20 14, 32 13 C44 14, 47 36, 47 53 Z"
            fill="#0F091E"
            stroke="#A78BFA"
            strokeWidth="1.6"
          />
          {/* Candle flame top */}
          <path
            className={animated ? 'boss-static-blink' : undefined}
            d="M32 6 C35 10, 35 13, 32 14 C29 13, 29 10, 32 6 Z"
            fill="#F5C451"
          />
          {/* Glowing spectral eyes inside hood */}
          <ellipse cx="27" cy="27" rx="2.6" ry="1.8" fill="#C4B5FD" />
          <ellipse cx="37" cy="27" rx="2.6" ry="1.8" fill="#C4B5FD" />
          {/* Iron-bound locked archive tome */}
          <rect x="19" y="34" width="26" height="18" rx="2.5" fill="#2E1065" stroke="#F5C451" strokeWidth="1.6" />
          <line x1="32" y1="34" x2="32" y2="52" stroke="#F5C451" strokeWidth="1.4" />
          {/* Golden padlock clasp */}
          <path d="M29 41 V38 A3 3 0 0 1 35 38 V41" fill="none" stroke="#F5C451" strokeWidth="1.6" />
          <rect x="27.5" y="41" width="9" height="7" rx="1.2" fill="#F5C451" />
          <circle cx="32" cy="44.5" r="1.3" fill="#1A1230" />
        </svg>
      );

    case 'the_examiner':
      // Stark spotlight-hooded proctor with cyan aperture eye & slashed hint bulb
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#0B1824" stroke="#55DDE0" strokeWidth="1.8" />
          {/* Spotlight beams */}
          <polygon points="32,12 13,52 51,52" fill="#55DDE0" fillOpacity="0.12" />
          {/* Hooded mask silhouette */}
          <path
            d="M19 52 L22 22 C23 15, 41 15, 42 22 L45 52 Z"
            fill="#101521"
            stroke="#55DDE0"
            strokeWidth="1.6"
          />
          {/* Giant surveillance aperture eye */}
          <circle cx="32" cy="31" r="10" fill="#06121A" stroke="#55DDE0" strokeWidth="2" />
          <circle cx="32" cy="31" r="5.5" fill="#55DDE0" fillOpacity="0.25" stroke="#55DDE0" strokeWidth="1.2" />
          <circle cx="32" cy="31" r="2.6" fill="#F2E8D5" />
          {/* Crossed-out Hint Stamp bottom right */}
          <circle cx="47" cy="46" r="7" fill="#450A0A" stroke="#EF6461" strokeWidth="1.5" />
          <line x1="42.5" y1="50.5" x2="51.5" y2="41.5" stroke="#EF6461" strokeWidth="2" />
        </svg>
      );

    case 'the_mathematician':
      // Golden astrolabe/polyhedron entity with glowing Pi emblem and orbiting digits
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#1D170B" stroke="#F5C451" strokeWidth="1.8" />
          {/* Outer compass ring */}
          <circle cx="32" cy="32" r="18" fill="none" stroke="#F5C451" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Hexagonal prism core */}
          <polygon
            points="32,13 48,22 48,42 32,51 16,42 16,22"
            fill="#141824"
            stroke="#F5C451"
            strokeWidth="2"
          />
          {/* Neon Pi glyph */}
          <path
            d="M22 26 H42 M27 26 V40 M37 26 V37 C37 40 39.5 41 42 40"
            fill="none"
            stroke="#55DDE0"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Orbiting digit sparks */}
          <text x="11" y="20" fill="#F5C451" fontSize="8" fontWeight="bold" fontFamily="monospace">7</text>
          <text x="48" y="52" fill="#EF6461" fontSize="8" fontWeight="bold" fontFamily="monospace">9</text>
        </svg>
      );

    case 'the_linguist':
      // Theatrical censored mask with glowing emerald eyes & crossed-out vowels
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#0D221B" stroke="#65D6A6" strokeWidth="1.8" />
          {/* Stylized opera/studio mask */}
          <path
            d="M17 18 Q32 13 47 18 L45 41 Q32 54 19 41 Z"
            fill="#141B29"
            stroke="#65D6A6"
            strokeWidth="1.8"
          />
          {/* Sharp almond eyes */}
          <polygon points="22,28 29,26 28,31 22,30" fill="#65D6A6" />
          <polygon points="42,28 35,26 36,31 42,30" fill="#65D6A6" />
          {/* Crimson censorship bar over mouth with 0-pt vowel */}
          <rect x="20" y="35" width="24" height="9" rx="1.5" fill="#7F1D1D" stroke="#EF6461" strokeWidth="1.2" />
          <text x="32" y="42" textAnchor="middle" fill="#FEE2E2" fontSize="8" fontWeight="bold" fontFamily="monospace">
            AEIOU×0
          </text>
        </svg>
      );

    case 'the_clock':
      // Brass grandfather-style studio chronometer with ember eyes & ticking pendulum
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          {/* Twin alarm bells */}
          <circle cx="17" cy="14" r="6" fill="#B45309" stroke="#F5C451" strokeWidth="1.6" />
          <circle cx="47" cy="14" r="6" fill="#B45309" stroke="#F5C451" strokeWidth="1.6" />
          {/* Clock chassis */}
          <circle cx="32" cy="32" r="21" fill="#1C0C08" stroke="#FB923C" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="17" fill="#0E070A" stroke="#F5C451" strokeWidth="1.2" strokeDasharray="2 3" />
          {/* Menacing ember eyes */}
          <circle cx="25" cy="27" r="2.6" fill="#EF4444" />
          <circle cx="39" cy="27" r="2.6" fill="#EF4444" />
          {/* Clock hands */}
          <line x1="32" y1="32" x2="32" y2="19" stroke="#F5C451" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="32" y1="32" x2="42" y2="35" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.6" fill="#F2E8D5" />
          {/* Animated pendulum */}
          <g className={animated ? 'boss-clock-tick' : undefined}>
            <line x1="32" y1="36" x2="32" y2="54" stroke="#F5C451" strokeWidth="1.8" />
            <circle cx="32" cy="55" r="4" fill="#FB923C" stroke="#FEF3C7" strokeWidth="1.2" />
          </g>
        </svg>
      );

    case 'the_principal':
      // Imposing crimson-and-gold authority emblem with gilded epaulettes, monocle & wax seal
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="#280910" stroke="#EF4444" strokeWidth="2" />
          {/* Authoritarian blazer & gilded shoulder pads */}
          <path d="M12 54 L17 39 L47 39 L52 54 Z" fill="#450A0A" stroke="#F5C451" strokeWidth="1.6" />
          <rect x="13" y="38" width="9" height="4" rx="1.5" fill="#F5C451" />
          <rect x="42" y="38" width="9" height="4" rx="1.5" fill="#F5C451" />
          {/* Stern brow & gold monocle */}
          <circle cx="32" cy="26" r="10.5" fill="#130408" stroke="#F5C451" strokeWidth="1.5" />
          <path d="M23 22 L30 24 M41 22 L34 24" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="27" cy="26" r="1.8" fill="#EF4444" />
          <circle cx="37" cy="26" r="4.2" fill="#1F0810" stroke="#F5C451" strokeWidth="1.6" />
          <circle cx="37" cy="26" r="1.6" fill="#F5C451" />
          {/* Crimson disciplinary wax seal */}
          <circle cx="32" cy="48" r="5.5" fill="#DC2626" stroke="#F5C451" strokeWidth="1.4" />
          <line x1="29.5" y1="45.5" x2="34.5" y2="50.5" stroke="#FEE2E2" strokeWidth="1.6" />
          <line x1="34.5" y1="45.5" x2="29.5" y2="50.5" stroke="#FEE2E2" strokeWidth="1.6" />
        </svg>
      );

    case 'the_final_exam':
    default:
      // Surreal CRT television deity with rabbit-ear antennas, SMPTE bars & three watching eyes
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="34" r="23" fill="#1F0B29" stroke="#F472B6" strokeWidth="1.8" />
          {/* Rabbit-ear broadcast antennas */}
          <line x1="28" y1="19" x2="17" y2="7" stroke="#F5C451" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="19" x2="47" y2="7" stroke="#55DDE0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="17" cy="7" r="2.2" fill="#F5C451" />
          <circle cx="47" cy="7" r="2.2" fill="#55DDE0" />
          {/* Crown */}
          <polygon points="24,18 28,12 32,17 36,12 40,18" fill="#F5C451" />
          {/* CRT cabinet */}
          <rect x="13" y="19" width="38" height="29" rx="5" fill="#140D22" stroke="#F5C451" strokeWidth="2" />
          {/* SMPTE test bars background */}
          <g opacity="0.55">
            <rect x="17" y="23" width="6" height="21" fill="#F5C451" />
            <rect x="23" y="23" width="6" height="21" fill="#55DDE0" />
            <rect x="29" y="23" width="6" height="21" fill="#65D6A6" />
            <rect x="35" y="23" width="6" height="21" fill="#F472B6" />
            <rect x="41" y="23" width="6" height="21" fill="#EF4444" />
          </g>
          {/* Three watching broadcast eyes */}
          <g className={animated ? 'boss-static-blink' : undefined}>
            <ellipse cx="24" cy="34" rx="3.4" ry="2.4" fill="#09030F" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="24" cy="34" r="1.2" fill="#EF4444" />
            <ellipse cx="40" cy="34" rx="3.4" ry="2.4" fill="#09030F" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="40" cy="34" r="1.2" fill="#EF4444" />
            <ellipse cx="32" cy="29" rx="3.6" ry="2.6" fill="#09030F" stroke="#F5C451" strokeWidth="1" />
            <circle cx="32" cy="29" r="1.3" fill="#55DDE0" />
          </g>
          {/* Stand base */}
          <rect x="24" y="48" width="16" height="4" rx="1.5" fill="#F5C451" />
        </svg>
      );
  }
}

export const BossSprite = memo(function BossSprite({
  bossId,
  size = 'md',
  animated = true,
  className = '',
}: BossSpriteProps) {
  const safeId = bossId || 'the_final_exam';

  return (
    <div
      className={`relative shrink-0 select-none ${SIZE_CLASSES[size]} ${
        animated ? 'boss-sprite-float' : ''
      } ${className}`}
    >
      {renderBossSvg(safeId, animated)}
    </div>
  );
});
