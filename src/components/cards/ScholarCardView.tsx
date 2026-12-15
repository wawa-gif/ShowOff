import { motion } from 'motion/react';
import { RARITY_THEMES } from '@/theme/tokens';
import type { ScholarCard } from '@/types/game';

interface ScholarCardViewProps {
  scholar: ScholarCard;
  compact?: boolean;
  triggered?: boolean;
  reducedMotion?: boolean;
}

function ScholarPortrait({ id }: { id: string }) {
  if (id === 'the_scholar') {
    // Anthropomorphic mortarboard book with glowing spectacles
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="20" width="36" height="32" rx="3" fill="#F2E8D5" stroke="#171326" strokeWidth="2.5" />
        <line x1="32" y1="20" x2="32" y2="52" stroke="#9B6DFF" strokeWidth="2" />
        <polygon points="32,6 54,15 32,23 10,15" fill="#292039" stroke="#F5C451" strokeWidth="2" />
        <line x1="48" y1="17" x2="48" y2="29" stroke="#F5C451" strokeWidth="2" />
        <circle cx="24" cy="34" r="5" fill="#171326" stroke="#55DDE0" strokeWidth="2" />
        <circle cx="40" cy="34" r="5" fill="#171326" stroke="#55DDE0" strokeWidth="2" />
        <line x1="29" y1="34" x2="35" y2="34" stroke="#55DDE0" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'the_historian') {
    // Surreal golden hourglass with floating crown & Roman eye
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <path d="M18 10 H46 L35 31 L46 54 H18 L29 31 Z" fill="#292039" stroke="#F5C451" strokeWidth="2.5" />
        <polygon points="22,49 42,49 32,37" fill="#F5C451" opacity="0.85" />
        <polygon points="25,15 39,15 32,26" fill="#55DDE0" opacity="0.7" />
        <circle cx="32" cy="31" r="4" fill="#F2E8D5" />
        <circle cx="32" cy="31" r="1.8" fill="#171326" />
      </svg>
    );
  }

  if (id === 'the_linguist') {
    // Impossible floating speech ribbon & vowel glyphs
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <ellipse cx="32" cy="32" rx="22" ry="15" fill="#101521" stroke="#65D6A6" strokeWidth="2.5" />
        <path d="M14 40 Q32 20 50 40" fill="none" stroke="#F5C451" strokeWidth="2.2" />
        <text x="20" y="30" fill="#F2E8D5" fontSize="11" fontWeight="bold">A</text>
        <text x="36" y="30" fill="#55DDE0" fontSize="11" fontWeight="bold">E</text>
        <text x="29" y="42" fill="#EF6461" fontSize="11" fontWeight="bold">Ω</text>
      </svg>
    );
  }

  if (id === 'the_gambler') {
    // Dimensional die & coral card fan silhouette
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="18" y="16" width="28" height="28" rx="4" transform="rotate(-12 32 30)" fill="#EF6461" stroke="#F2E8D5" strokeWidth="2.2" />
        <circle cx="26" cy="24" r="2.8" fill="#F2E8D5" />
        <circle cx="32" cy="30" r="2.8" fill="#F2E8D5" />
        <circle cx="38" cy="36" r="2.8" fill="#F2E8D5" />
        <path d="M16 50 L48 50" stroke="#F5C451" strokeWidth="2.5" strokeDasharray="4 3" />
      </svg>
    );
  }

  if (id === 'photographic_memory') {
    // Floating brain inside retro CRT aperture lens
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#101521" stroke="#9B6DFF" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="14" fill="none" stroke="#55DDE0" strokeWidth="1.8" strokeDasharray="5 3" />
        <path d="M23 32 C23 25, 31 23, 32 28 C33 23, 41 25, 41 32 C41 38, 35 40, 32 39 C29 40, 23 38, 23 32 Z" fill="#F2E8D5" />
        <circle cx="32" cy="32" r="3" fill="#9B6DFF" />
      </svg>
    );
  }

  // The Perfectionist / default arcane polyhedron
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <polygon points="32,7 53,22 45,51 19,51 11,22" fill="#292039" stroke="#F5C451" strokeWidth="2.5" />
      <polygon points="32,14 45,25 39,44 25,44 19,25" fill="none" stroke="#55DDE0" strokeWidth="1.8" />
      <circle cx="32" cy="31" r="5" fill="#F5C451" />
    </svg>
  );
}

export function ScholarCardView({
  scholar,
  compact = false,
  triggered = false,
  reducedMotion = false,
}: ScholarCardViewProps) {
  const rarity = RARITY_THEMES[scholar.rarity];
  const tooltip = `${scholar.name} (${rarity.label}) — ${scholar.description}`;

  if (compact) {
    return (
      <motion.div
        title={tooltip}
        animate={
          triggered && !reducedMotion
            ? { scale: [1, 1.18, 1], rotate: [0, -6, 6, 0] }
            : undefined
        }
        className={`relative flex h-14 w-11 sm:h-16 sm:w-12 xl:h-[72px] xl:w-[54px] items-center justify-center overflow-hidden rounded-[5px] p-1.5 ${rarity.frameClass}`}
      >
        <ScholarPortrait id={scholar.id} />
      </motion.div>
    );
  }

  return (
    <motion.div
      title={tooltip}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      className={`relative flex flex-col justify-between rounded-md p-3 ${rarity.frameClass}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded border px-1.5 py-0.5 font-mono-num text-[10px] font-bold uppercase ${rarity.badgeClass}`}
        >
          {rarity.label}
        </span>
        <span className="font-mono-num text-xs font-bold text-[#F5C451]">
          ${scholar.price}
        </span>
      </div>

      <div className="my-2.5 mx-auto h-16 w-16 rounded border border-[#413363] bg-[#101521]/80 p-1.5">
        <ScholarPortrait id={scholar.id} />
      </div>

      <div>
        <h3 className="font-pixel text-base font-bold tracking-wide text-[#F2E8D5]">
          {scholar.name}
        </h3>
        <p className="mt-1 text-xs leading-snug text-[#D6CCE8]">
          {scholar.description}
        </p>
        <div className="mt-2 border-t border-[#413363]/70 pt-1.5 font-mono-num text-[10px] uppercase text-[#94A3B8]">
          Trigger: {scholar.timing.replace(/_/g, ' ')}
        </div>
      </div>
    </motion.div>
  );
}
