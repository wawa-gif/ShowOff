import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { ConsumableCard } from '@/types/game';

interface ConsumableCardViewProps {
  consumable: ConsumableCard;
  compact?: boolean;
  reducedMotion?: boolean;
  onClick?: () => void;
  footer?: ReactNode;
}

function ConsumableArt({ id }: { id: string }) {
  if (id === 'dictionary') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="10" width="36" height="44" rx="4" fill="#2A5B84" stroke="#F2E8D5" strokeWidth="2.2" />
        <rect x="14" y="10" width="8" height="44" rx="2" fill="#173A57" />
        <text x="27" y="34" fill="#F5C451" fontFamily="Georgia, serif" fontSize="14" fontWeight="bold">A–Z</text>
        <line x1="26" y1="42" x2="44" y2="42" stroke="#55DDE0" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'encyclopedia') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="30" r="18" fill="#132D3B" stroke="#55DDE0" strokeWidth="2.2" />
        <ellipse cx="32" cy="30" rx="8" ry="18" fill="none" stroke="#65D6A6" strokeWidth="1.5" />
        <line x1="14" y1="30" x2="50" y2="30" stroke="#65D6A6" strokeWidth="1.5" />
        <path d="M24 52 H40 M32 48 V52" stroke="#F5C451" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'eraser') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <polygon points="14,38 36,16 52,32 30,54 14,54" fill="#EF6461" stroke="#F2E8D5" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="14,38 25,27 41,43 30,54 14,54" fill="#F2E8D5" />
        <line x1="10" y1="54" x2="54" y2="54" stroke="#F5C451" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'photocopier') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="16" width="24" height="30" rx="2" fill="#94A3B8" stroke="#171326" strokeWidth="2" />
        <rect x="26" y="20" width="24" height="30" rx="2" fill="#F2E8D5" stroke="#55DDE0" strokeWidth="2.2" />
        <line x1="31" y1="28" x2="45" y2="28" stroke="#171326" strokeWidth="2" />
        <line x1="31" y1="35" x2="45" y2="35" stroke="#171326" strokeWidth="2" />
        <line x1="31" y1="42" x2="40" y2="42" stroke="#EF6461" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'time_machine') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <circle cx="32" cy="32" r="20" fill="#1D1638" stroke="#9B6DFF" strokeWidth="2.4" />
        <path d="M18 22 A17 17 0 1 1 20 44" fill="none" stroke="#55DDE0" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="14,26 23,23 18,16" fill="#55DDE0" />
        <line x1="32" y1="32" x2="32" y2="21" stroke="#F5C451" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="32" y1="32" x2="40" y2="36" stroke="#F5C451" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'cheat_sheet') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="16" y="12" width="32" height="40" rx="3" fill="#FBF2DC" stroke="#F5C451" strokeWidth="2.2" />
        <text x="24" y="34" fill="#EF6461" fontFamily="monospace" fontSize="16" fontWeight="bold">A_?</text>
        <line x1="22" y1="42" x2="42" y2="42" stroke="#171326" strokeWidth="2" strokeDasharray="3 2" />
      </svg>
    );
  }

  if (id === 'research_paper') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <rect x="15" y="10" width="30" height="42" rx="2" fill="#F2E8D5" stroke="#9B6DFF" strokeWidth="2" />
        <circle cx="39" cy="43" r="8" fill="#EF6461" stroke="#F5C451" strokeWidth="1.8" />
        <polygon points="39,38 40.5,41.5 44,42.5 40.5,43.5 39,47 37.5,43.5 34,42.5 37.5,41.5" fill="#F5C451" />
        <line x1="21" y1="20" x2="39" y2="20" stroke="#171326" strokeWidth="2" />
        <line x1="21" y1="27" x2="39" y2="27" stroke="#171326" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'foil_stamp') {
    return (
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <polygon points="32,8 39,18 51,16 46,28 56,36 44,42 46,54 34,48 24,56 22,44 10,42 18,32 10,20 22,20" fill="#55DDE0" stroke="#F2E8D5" strokeWidth="1.8" />
        <circle cx="32" cy="32" r="10" fill="#101521" stroke="#F5C451" strokeWidth="1.8" />
        <text x="23" y="36" fill="#55DDE0" fontFamily="monospace" fontSize="11" fontWeight="bold">+30</text>
      </svg>
    );
  }

  // prism_ink / fallback
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <polygon points="32,12 52,48 12,48" fill="#1B1330" stroke="#F5C451" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="10" y1="32" x2="26" y2="32" stroke="#F2E8D5" strokeWidth="2.4" />
      <line x1="40" y1="28" x2="54" y2="22" stroke="#EF6461" strokeWidth="2.4" />
      <line x1="42" y1="34" x2="56" y2="34" stroke="#65D6A6" strokeWidth="2.4" />
      <line x1="40" y1="40" x2="54" y2="46" stroke="#55DDE0" strokeWidth="2.4" />
    </svg>
  );
}

export function ConsumableCardView({
  consumable,
  compact = false,
  reducedMotion = false,
  onClick,
  footer,
}: ConsumableCardViewProps) {
  const tooltip = `${consumable.name} — ${consumable.description}`;

  if (compact) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        title={tooltip}
        whileHover={reducedMotion ? undefined : { y: -3, scale: 1.07 }}
        whileTap={reducedMotion ? undefined : { scale: 0.95 }}
        className={`relative flex h-14 w-11 sm:h-16 sm:w-12 xl:h-[72px] xl:w-[54px] flex-col items-center justify-center overflow-hidden rounded-[5px] border-2 border-[#55DDE0]/75 bg-gradient-to-b from-[#1A293B] to-[#0E1724] p-1.5 shadow-[0_3px_10px_rgba(85,221,224,0.22)] ${
          onClick ? 'cursor-pointer hover:border-[#F5C451]' : 'cursor-default'
        }`}
      >
        <div className="h-8 w-8 sm:h-9 sm:w-9">
          <ConsumableArt id={consumable.id} />
        </div>
        <span className="font-mono-num mt-0.5 max-w-full truncate text-[8px] font-bold uppercase text-[#55DDE0]">
          {consumable.name.split(' ')[0]}
        </span>
      </motion.button>
    );
  }

  return (
    <motion.div
      title={tooltip}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      className="relative flex flex-col justify-between rounded-md border-2 border-[#55DDE0]/60 bg-gradient-to-b from-[#172336] to-[#101521] p-3 shadow-[0_6px_16px_rgba(6,5,14,0.55)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded border border-[#55DDE0]/50 bg-[#55DDE0]/12 px-1.5 py-0.5 font-mono-num text-[10px] font-bold uppercase text-[#55DDE0]">
          Item
        </span>
        <span className="font-mono-num text-xs font-bold text-[#F5C451]">
          ${consumable.price}
        </span>
      </div>

      <div className="my-2.5 mx-auto h-16 w-16 rounded border border-[#2F4A66] bg-[#0B111B] p-1.5">
        <ConsumableArt id={consumable.id} />
      </div>

      <div className="flex-1">
        <h3 className="font-pixel text-base font-bold tracking-wide text-[#F2E8D5]">
          {consumable.name}
        </h3>
        <p className="mt-1 text-xs leading-snug text-[#D6CCE8]">
          {consumable.description}
        </p>
        <div className="mt-2 border-t border-[#2F4A66]/70 pt-1.5 font-mono-num text-[10px] uppercase text-[#94A3B8]">
          {consumable.requiresTargetCard
            ? 'Target: Select 1 Card'
            : 'Target: Instant Activate'}
        </div>
      </div>

      {footer && <div className="mt-2.5">{footer}</div>}
    </motion.div>
  );
}
