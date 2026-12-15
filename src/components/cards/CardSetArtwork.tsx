import type { CardSetId, Suit } from '@/types/game';

interface CardSetArtworkProps {
  cardSetId: CardSetId;
  suit: Suit;
  reducedMotion?: boolean;
}

function FlowerBlossom({
  cx,
  cy,
  petalColor,
  centerColor,
  r = 5.5,
}: {
  cx: number;
  cy: number;
  petalColor: string;
  centerColor: string;
  r?: number;
}) {
  const d = r * 0.95;
  return (
    <g>
      <circle cx={cx} cy={cy - d} r={r * 0.56} fill={petalColor} />
      <circle cx={cx + d * 0.92} cy={cy - d * 0.28} r={r * 0.56} fill={petalColor} />
      <circle cx={cx + d * 0.58} cy={cy + d * 0.78} r={r * 0.56} fill={petalColor} />
      <circle cx={cx - d * 0.58} cy={cy + d * 0.78} r={r * 0.56} fill={petalColor} />
      <circle cx={cx - d * 0.92} cy={cy - d * 0.28} r={r * 0.56} fill={petalColor} />
      <circle cx={cx} cy={cy} r={r * 0.42} fill={centerColor} />
    </g>
  );
}

export function CardSetArtwork({
  cardSetId,
  suit,
  reducedMotion = false,
}: CardSetArtworkProps) {
  if (cardSetId === 'ribbon_blush') {
    const ribbonMain =
      suit === 'hearts'
        ? '#EC4899'
        : suit === 'diamonds'
          ? '#F472B6'
          : suit === 'clubs'
            ? '#FB7185'
            : '#DB2777';
    const ribbonLight = '#FFF1F7';

    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {/* Scalloped lace border beads */}
        <rect
          x="5"
          y="5"
          width="70"
          height="104"
          rx="4"
          fill="none"
          stroke={ribbonMain}
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="2 3"
        />
        {/* Vertical satin ribbon strip */}
        <line
          x1="15"
          y1="0"
          x2="15"
          y2="114"
          stroke={ribbonMain}
          strokeOpacity="0.22"
          strokeWidth="4.5"
        />
        {/* Bottom-left satin bow with trailing tails */}
        <g transform="translate(17, 94)">
          <path
            d="M 0 0 C -8 -8, -12 -1, -2 2 Z"
            fill={ribbonMain}
            stroke={ribbonLight}
            strokeWidth="0.7"
          />
          <path
            d="M 0 0 C 8 -8, 12 -1, 2 2 Z"
            fill={ribbonMain}
            stroke={ribbonLight}
            strokeWidth="0.7"
          />
          <path
            d="M -1 2 L -6 14 M 1 2 L 6 14"
            stroke={ribbonMain}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0.5" r="2.2" fill={ribbonLight} stroke={ribbonMain} strokeWidth="0.8" />
        </g>
        {/* Top-right miniature bow */}
        <g transform="translate(65, 29) scale(0.72)">
          <path d="M 0 0 C -8 -7, -11 0, -2 2 Z" fill={ribbonMain} />
          <path d="M 0 0 C 8 -7, 11 0, 2 2 Z" fill={ribbonMain} />
          <circle cx="0" cy="0.5" r="2" fill={ribbonLight} />
        </g>
      </svg>
    );
  }

  if (cardSetId === 'prism_aurora') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        <path
          d="M -4 34 Q 30 14, 52 38 T 86 24"
          fill="none"
          stroke="rgba(101, 214, 166, 0.36)"
          strokeWidth="4"
        />
        <path
          d="M -4 92 Q 36 74, 58 96 T 86 80"
          fill="none"
          stroke="rgba(244, 114, 182, 0.3)"
          strokeWidth="3.2"
        />
        <g className={reducedMotion ? '' : 'cardset-sparkle-mote'}>
          <polygon points="14,34 15.5,38 19.5,39.5 15.5,41 14,45 12.5,41 8.5,39.5 12.5,38" fill="#F2E8D5" opacity="0.85" />
          <polygon points="65,78 66.4,82 70,83.4 66.4,84.8 65,88.8 63.6,84.8 60,83.4 63.6,82" fill="#55DDE0" opacity="0.9" />
          <circle cx="66" cy="30" r="1.4" fill="#65D6A6" />
          <circle cx="16" cy="86" r="1.5" fill="#F472B6" />
        </g>
      </svg>
    );
  }

  if (cardSetId === 'ember_forge') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {/* Molten magma fissures along edges */}
        <path
          d="M 2 32 L 13 40 L 9 50 L 18 58 M 78 24 L 66 33 L 71 44 M 4 94 L 18 86 L 26 92 L 32 108 M 76 92 L 62 84 L 58 96"
          fill="none"
          stroke="#F97316"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />
        <g className={reducedMotion ? '' : 'cardset-sparkle-mote'}>
          <circle cx="14" cy="40" r="1.6" fill="#FACC15" />
          <circle cx="67" cy="34" r="1.5" fill="#FACC15" />
          <circle cx="25" cy="92" r="1.7" fill="#FB923C" />
          <circle cx="60" cy="86" r="1.4" fill="#EF4444" />
        </g>
      </svg>
    );
  }

  if (cardSetId === 'polaroid_film') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {/* Exposed dark analog film frame inside the white Polaroid body */}
        <rect
          x="7"
          y="21"
          width="66"
          height="69"
          rx="2"
          fill="#101521"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <rect
          x="9.5"
          y="23.5"
          width="61"
          height="64"
          fill="none"
          stroke="rgba(245, 196, 81, 0.25)"
          strokeWidth="0.8"
        />
        {/* Film emulsion gradient bar along bottom white chin */}
        <rect x="10" y="96" width="16" height="4" rx="1" fill="#EF6461" opacity="0.85" />
        <rect x="28" y="96" width="12" height="4" rx="1" fill="#F5C451" opacity="0.85" />
        <rect x="42" y="96" width="10" height="4" rx="1" fill="#55DDE0" opacity="0.85" />
      </svg>
    );
  }

  if (cardSetId === 'cassette_tape') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {/* Top retro stripe label */}
        <rect x="7" y="21" width="66" height="10" rx="1.5" fill="#F5C451" opacity="0.85" />
        <rect x="7" y="25" width="66" height="3" fill="#EF6461" opacity="0.9" />
        {/* Dark magnetic reel cutout behind central character */}
        <rect
          x="10"
          y="42"
          width="60"
          height="32"
          rx="4"
          fill="#0B0F19"
          stroke="#55DDE0"
          strokeWidth="1.1"
          opacity="0.85"
        />
        {/* Left & Right spoked tape spools */}
        <circle cx="22" cy="58" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="58" cy="58" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="22" cy="58" r="3.2" fill="#0B0F19" stroke="#F2E8D5" strokeWidth="0.9" />
        <circle cx="58" cy="58" r="3.2" fill="#0B0F19" stroke="#F2E8D5" strokeWidth="0.9" />
        {/* Bottom trapezoid tape bridge + corner screws */}
        <polygon points="18,108 24,92 56,92 62,108" fill="#0F172A" stroke="#64748B" strokeWidth="1" />
        <circle cx="30" cy="100" r="2" fill="#64748B" />
        <circle cx="50" cy="100" r="2" fill="#64748B" />
        <circle cx="9" cy="105" r="2" fill="#94A3B8" />
        <circle cx="71" cy="105" r="2" fill="#94A3B8" />
      </svg>
    );
  }

  if (cardSetId === 'tarot_relic') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {/* Gothic Cathedral Arch Frame */}
        <path
          d="M 8 106 L 8 44 Q 8 22 40 22 Q 72 22 72 44 L 72 106 Z"
          fill="none"
          stroke="#F5C451"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        <path
          d="M 12 102 L 12 46 Q 12 27 40 27 Q 68 27 68 46 L 68 102 Z"
          fill="none"
          stroke="#A78BFA"
          strokeWidth="0.7"
          strokeDasharray="3 2"
          strokeOpacity="0.6"
        />
        {/* Sunburst rays behind glyph */}
        <circle cx="40" cy="60" r="19" fill="none" stroke="#F5C451" strokeOpacity="0.22" strokeWidth="0.9" />
        {/* Crescent moon top & 8-point star bottom */}
        <path d="M 42 28 A 5 5 0 1 0 42 36 A 3.6 3.6 0 1 1 42 28 Z" fill="#F5C451" opacity="0.85" />
        <polygon points="40,91 41.5,95.5 46,97 41.5,98.5 40,103 38.5,98.5 34,97 38.5,95.5" fill="#F5C451" opacity="0.85" />
      </svg>
    );
  }

  if (cardSetId === 'season_spring') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {suit === 'hearts' && (
          // Cherry blossoms (sakura) on curving branch
          <g>
            <path d="M 0 38 Q 18 32 30 22 M 48 114 Q 62 96 80 86" fill="none" stroke="#831843" strokeOpacity="0.45" strokeWidth="1.6" />
            <FlowerBlossom cx={14} cy={35} petalColor="#F472B6" centerColor="#FDE047" r={5.4} />
            <FlowerBlossom cx={25} cy={27} petalColor="#FBCFE8" centerColor="#F59E0B" r={4.2} />
            <FlowerBlossom cx={65} cy={95} petalColor="#F472B6" centerColor="#FDE047" r={5.6} />
          </g>
        )}
        {suit === 'diamonds' && (
          // Bright golden daffodils & spring leaves
          <g>
            <path d="M 8 112 Q 16 92 14 78 M 64 26 Q 70 36 78 44" fill="none" stroke="#15803D" strokeWidth="1.8" opacity="0.7" />
            <FlowerBlossom cx={14} cy={88} petalColor="#FDE047" centerColor="#EA580C" r={6.2} />
            <FlowerBlossom cx={66} cy={31} petalColor="#FEF08A" centerColor="#F59E0B" r={5} />
            <FlowerBlossom cx={60} cy={98} petalColor="#FACC15" centerColor="#EA580C" r={4.5} />
          </g>
        )}
        {suit === 'clubs' && (
          // Mint meadow blooming tulips
          <g>
            <path d="M 14 114 V 94 M 66 114 V 96" stroke="#047857" strokeWidth="1.8" />
            <path d="M 8 90 C 8 98, 20 98, 20 90 L 17 82 L 14 87 L 11 82 Z" fill="#FB7185" />
            <path d="M 60 92 C 60 100, 72 100, 72 92 L 69 84 L 66 89 L 63 84 Z" fill="#F59E0B" />
            <FlowerBlossom cx={16} cy={32} petalColor="#34D399" centerColor="#FEF08A" r={4.5} />
          </g>
        )}
        {suit === 'spades' && (
          // Lavender & violet forget-me-not cluster
          <g>
            <path d="M 4 86 Q 16 96 28 108" fill="none" stroke="#166534" strokeOpacity="0.45" strokeWidth="1.4" />
            <FlowerBlossom cx={14} cy={92} petalColor="#C084FC" centerColor="#FEF08A" r={5.4} />
            <FlowerBlossom cx={25} cy={101} petalColor="#A855F7" centerColor="#FDE047" r={4.2} />
            <FlowerBlossom cx={66} cy={32} petalColor="#DDD6FE" centerColor="#FACC15" r={5} />
          </g>
        )}
      </svg>
    );
  }

  if (cardSetId === 'season_summer') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {suit === 'hearts' && (
          <g>
            <FlowerBlossom cx={16} cy={94} petalColor="#FB7185" centerColor="#FDE047" r={6.5} />
            <FlowerBlossom cx={65} cy={30} petalColor="#F43F5E" centerColor="#FEF08A" r={4.8} />
          </g>
        )}
        {suit === 'diamonds' && (
          <g opacity="0.85">
            <circle cx="64" cy="34" r="7" fill="#F59E0B" />
            <path d="M 54 34 H 74 M 64 24 V 44 M 57 27 L 71 41 M 71 27 L 57 41" stroke="#F59E0B" strokeWidth="1.3" />
            <path d="M 8 108 Q 16 90 22 86 M 16 92 Q 8 84 4 88 M 16 92 Q 24 84 28 90" fill="none" stroke="#15803D" strokeWidth="1.6" />
          </g>
        )}
        {suit === 'clubs' && (
          <g opacity="0.75">
            <path d="M 0 96 Q 20 86, 40 96 T 80 96" fill="none" stroke="#0284C7" strokeWidth="2.2" />
            <path d="M 0 105 Q 20 95, 40 105 T 80 105" fill="none" stroke="#0EA5E9" strokeWidth="1.8" />
            <polygon points="15,28 17,33 22,34 18,37 19,42 15,39 11,42 12,37 8,34 13,33" fill="#FB7185" />
          </g>
        )}
        {suit === 'spades' && (
          <g>
            <polygon points="16,32 18,37 23,38 19,41 20,46 16,43 12,46 13,41 9,38 14,37" fill="#FDE047" />
            <polygon points="62,92 64,96 68,97 65,100 66,104 62,102 58,104 59,100 56,97 60,96" fill="#55DDE0" />
          </g>
        )}
      </svg>
    );
  }

  if (cardSetId === 'season_autumn') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {suit === 'hearts' && (
          // Maple leaves
          <g>
            <polygon
              points="16,84 18,90 24,89 20,94 23,98 16,96 10,98 13,94 8,89 14,90"
              fill="#F97316"
            />
            <polygon
              points="64,28 66,33 71,32 68,36 70,40 64,38 59,40 61,36 57,32 62,33"
              fill="#F5C451"
            />
          </g>
        )}
        {suit === 'diamonds' && (
          // Golden ginkgo fans
          <g>
            <path d="M 10 98 C 4 86, 20 80, 24 94 L 16 104 Z" fill="#D97706" />
            <path d="M 60 32 C 56 22, 68 18, 72 28 L 65 38 Z" fill="#B45309" />
          </g>
        )}
        {suit === 'clubs' && (
          // Acorn & oak sprig
          <g>
            <ellipse cx="16" cy="95" rx="5" ry="6.5" fill="#F59E0B" />
            <path d="M 10 92 Q 16 86 22 92 Z" fill="#78350F" />
            <line x1="16" y1="88" x2="16" y2="83" stroke="#78350F" strokeWidth="1.5" />
          </g>
        )}
        {suit === 'spades' && (
          // Spiced orchard berries & curl
          <g>
            <path d="M 6 98 Q 18 86 28 96" fill="none" stroke="#F59E0B" strokeWidth="1.4" />
            <circle cx="12" cy="92" r="3" fill="#EF4444" />
            <circle cx="19" cy="89" r="3" fill="#F97316" />
            <circle cx="64" cy="34" r="3" fill="#F5C451" />
          </g>
        )}
      </svg>
    );
  }

  if (cardSetId === 'season_winter') {
    return (
      <svg
        viewBox="0 0 80 114"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {suit === 'hearts' && (
          // Holly leaves & crimson berries
          <g>
            <path d="M 8 96 C 10 86, 20 88, 20 96 C 14 96, 12 100, 8 96 Z" fill="#10B981" />
            <circle cx="16" cy="97" r="2.5" fill="#EF4444" />
            <circle cx="20" cy="94" r="2.5" fill="#DC2626" />
          </g>
        )}
        {suit === 'diamonds' && (
          // Crystalline snowflakes
          <g stroke="#0284C7" strokeWidth="1.3" strokeLinecap="round" opacity="0.78">
            <path d="M 16 86 V 102 M 9 90 L 23 98 M 23 90 L 9 98" />
            <path d="M 64 28 V 40 M 59 31 L 69 37 M 69 31 L 59 37" />
          </g>
        )}
        {suit === 'clubs' && (
          // Frosted pine boughs
          <g stroke="#6EE7B7" strokeWidth="1.3" strokeLinecap="round" opacity="0.75">
            <path d="M 14 102 L 14 86 M 14 96 L 8 92 M 14 96 L 20 92 M 14 91 L 9 87 M 14 91 L 19 87" />
          </g>
        )}
        {suit === 'spades' && (
          // Icicles & polar stars
          <g>
            <polygon points="10,22 14,22 12,35" fill="#BAE6FD" opacity="0.65" />
            <polygon points="16,22 19,22 17.5,31" fill="#E0F2FE" opacity="0.55" />
            <polygon points="62,92 63.5,96 67.5,97.5 63.5,99 62,103 60.5,99 56.5,97.5 60.5,96" fill="#BAE6FD" opacity="0.85" />
          </g>
        )}
      </svg>
    );
  }

  return null;
}
