import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { RARITY_THEMES } from '@/theme/tokens';
import type { ScholarCard } from '@/types/game';

interface ScholarCardViewProps {
  scholar: ScholarCard;
  compact?: boolean;
  triggered?: boolean;
  reducedMotion?: boolean;
  onClick?: () => void;
  footer?: ReactNode;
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

  if (id === 'the_scientist') {
    // Glowing cerulean Erlenmeyer flask & orbiting atom ring
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <ellipse cx="32" cy="36" rx="22" ry="9" transform="rotate(-24 32 36)" fill="none" stroke="#55DDE0" strokeWidth="1.8" />
        <path d="M26 12 H38 M28 12 V24 L17 47 C16 50 18 52 21 52 H43 C46 52 48 50 47 47 L36 24 V12" fill="#101521" stroke="#F2E8D5" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M21 40 H43 L46 47 C46.5 49 45 50 43 50 H21 C19 50 17.5 49 18 47 Z" fill="#65D6A6" />
        <circle cx="29" cy="35" r="2.2" fill="#55DDE0" />
        <circle cx="36" cy="43" r="2.5" fill="#F5C451" />
      </svg>
    );
  }

  if (id === 'the_mathematician') {
    // Golden compass divider & pi/geometric grid
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#14192E" stroke="#F5C451" strokeWidth="2" strokeDasharray="4 2" />
        <path d="M20 23 H44 M27 23 V44 M38 23 V39 C38 43 41 44 44 43" fill="none" stroke="#55DDE0" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="32" cy="14" r="3" fill="#EF6461" />
        <polygon points="15,48 24,39 27,48" fill="#F5C451" opacity="0.85" />
      </svg>
    );
  }

  if (id === 'the_minimalist') {
    // Sleek Bauhaus triptych & monochrome triad
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="12" y="14" width="40" height="36" rx="2" fill="#F2E8D5" stroke="#171326" strokeWidth="2" />
        <rect x="16" y="18" width="10" height="28" fill="#171326" />
        <rect x="29" y="18" width="10" height="28" fill="#EF6461" />
        <circle cx="46" cy="32" r="5" fill="#55DDE0" />
      </svg>
    );
  }

  if (id === 'the_librarian') {
    // Stacked emerald archive volumes & brass bookmark ribbon
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="38" width="36" height="11" rx="2" fill="#2A9D74" stroke="#F2E8D5" strokeWidth="1.8" />
        <rect x="18" y="25" width="30" height="11" rx="2" fill="#9B6DFF" stroke="#F2E8D5" strokeWidth="1.8" />
        <rect x="15" y="12" width="32" height="11" rx="2" fill="#F5C451" stroke="#171326" strokeWidth="1.8" />
        <polygon points="40,12 46,12 46,32 43,28 40,32" fill="#EF6461" />
      </svg>
    );
  }

  if (id === 'the_procrastinator') {
    // Tilted studio alarm clock with lightning pendulum
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="34" r="19" fill="#1E1833" stroke="#F5C451" strokeWidth="2.4" />
        <path d="M16 16 L22 21 M48 16 L42 21" stroke="#EF6461" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="32" y1="34" x2="32" y2="22" stroke="#55DDE0" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="32" y1="34" x2="43" y2="38" stroke="#EF6461" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="34" r="2.8" fill="#F2E8D5" />
      </svg>
    );
  }

  if (id === 'the_collector') {
    // Fanned prismatic foil card display
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="18" width="18" height="28" rx="2" transform="rotate(-14 23 32)" fill="#55DDE0" stroke="#171326" strokeWidth="2" />
        <rect x="23" y="15" width="18" height="28" rx="2" fill="#F5C451" stroke="#171326" strokeWidth="2" />
        <rect x="32" y="18" width="18" height="28" rx="2" transform="rotate(14 41 32)" fill="#EF6461" stroke="#F2E8D5" strokeWidth="2" />
        <polygon points="32,22 34,27 39,29 34,31 32,36 30,31 25,29 30,27" fill="#171326" />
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
  onClick,
  footer,
}: ScholarCardViewProps) {
  const rarity = RARITY_THEMES[scholar.rarity];
  const storedSuffix =
    scholar.condition === 'streak_scaling' && scholar.storedValue
      ? ` (Currently ×${scholar.storedValue})`
      : '';
  const tooltip = `${scholar.name} (${rarity.label}) — ${scholar.description}${storedSuffix}`;

  if (compact) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        title={tooltip}
        whileHover={reducedMotion ? undefined : { y: -3, scale: 1.06 }}
        animate={
          triggered && !reducedMotion
            ? { scale: [1, 1.18, 1], rotate: [0, -6, 6, 0] }
            : undefined
        }
        className={`relative flex h-14 w-11 sm:h-16 sm:w-12 xl:h-[72px] xl:w-[54px] items-center justify-center overflow-hidden rounded-[5px] p-1.5 ${
          onClick ? 'cursor-pointer' : 'cursor-default'
        } ${rarity.frameClass}`}
      >
        <ScholarPortrait id={scholar.id} />
        {scholar.condition === 'streak_scaling' && scholar.storedValue && (
          <span className="font-mono-num absolute bottom-0.5 right-0.5 rounded-[2px] bg-[#171326]/90 px-1 text-[9px] font-bold text-[#F5C451]">
            ×{scholar.storedValue}
          </span>
        )}
      </motion.button>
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

      <div className="flex-1">
        <div className="flex items-baseline justify-between gap-1.5">
          <h3 className="font-pixel text-base font-bold tracking-wide text-[#F2E8D5]">
            {scholar.name}
          </h3>
          {scholar.condition === 'streak_scaling' && scholar.storedValue && (
            <span className="font-mono-num shrink-0 rounded bg-[#F5C451]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#F5C451]">
              ×{scholar.storedValue}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs leading-snug text-[#D6CCE8]">
          {scholar.description}
        </p>
        <div className="mt-2 border-t border-[#413363]/70 pt-1.5 font-mono-num text-[10px] uppercase text-[#94A3B8]">
          Trigger: {scholar.timing.replace(/_/g, ' ')}
        </div>
      </div>

      {footer && <div className="mt-2.5">{footer}</div>}
    </motion.div>
  );
}
