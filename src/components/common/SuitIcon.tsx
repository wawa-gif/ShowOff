import { SUIT_THEMES } from '@/theme/tokens';
import type { Suit } from '@/types/game';

interface SuitIconProps {
  suit: Suit;
  className?: string;
  surface?: 'light' | 'dark';
}

export const SUIT_META = {
  hearts: {
    label: SUIT_THEMES.hearts.label,
    motif: SUIT_THEMES.hearts.motif,
    colorClass: SUIT_THEMES.hearts.onLightClass,
    hex: SUIT_THEMES.hearts.hexOnLight,
  },
  diamonds: {
    label: SUIT_THEMES.diamonds.label,
    motif: SUIT_THEMES.diamonds.motif,
    colorClass: SUIT_THEMES.diamonds.onLightClass,
    hex: SUIT_THEMES.diamonds.hexOnLight,
  },
  clubs: {
    label: SUIT_THEMES.clubs.label,
    motif: SUIT_THEMES.clubs.motif,
    colorClass: SUIT_THEMES.clubs.onLightClass,
    hex: SUIT_THEMES.clubs.hexOnLight,
  },
  spades: {
    label: SUIT_THEMES.spades.label,
    motif: SUIT_THEMES.spades.motif,
    colorClass: SUIT_THEMES.spades.onLightClass,
    hex: SUIT_THEMES.spades.hexOnLight,
  },
};

export function SuitIcon({
  suit,
  className = 'w-4 h-4',
  surface = 'light',
}: SuitIconProps) {
  const theme = SUIT_THEMES[suit];
  const colorClass =
    surface === 'dark' ? theme.onDarkClass : theme.onLightClass;

  if (suit === 'hearts') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label={theme.label}
        className={`${colorClass} ${className}`}
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }

  if (suit === 'diamonds') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label={theme.label}
        className={`${colorClass} ${className}`}
      >
        <path d="M12 2L20.5 12L12 22L3.5 12L12 2Z" />
      </svg>
    );
  }

  if (suit === 'clubs') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label={theme.label}
        className={`${colorClass} ${className}`}
      >
        <path d="M12 2.5a4.2 4.2 0 0 0-4.2 4.2c0 1.15.47 2.2 1.22 2.96A4.2 4.2 0 0 0 3.5 13.7a4.2 4.2 0 0 0 7.26 2.86L9.2 21.5h5.6l-1.56-4.94A4.2 4.2 0 0 0 20.5 13.7a4.2 4.2 0 0 0-5.52-4.04 4.2 4.2 0 0 0 1.22-2.96A4.2 4.2 0 0 0 12 2.5z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label={theme.label}
      className={`${colorClass} ${className}`}
    >
      <path d="M12 2C9.5 5.8 4 10.1 4 14.3a4.5 4.5 0 0 0 6.8 3.88L9.2 22h5.6l-1.6-3.82A4.5 4.5 0 0 0 20 14.3C20 10.1 14.5 5.8 12 2z" />
    </svg>
  );
}
