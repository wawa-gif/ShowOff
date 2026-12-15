import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type { SeasonThemeId } from '@/types/game';

interface SeasonalEmblemProps {
  seasonId: SeasonThemeId;
  className?: string;
}

export function SeasonalEmblem({
  seasonId,
  className = 'h-4 w-4',
}: SeasonalEmblemProps) {
  if (seasonId === 'winter_holidays') {
    // Holly leaves + three crimson berries with subtle gold outline
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 12 C9 7, 4 6, 3 10 C6 11, 6 14, 3 16 C7 16, 10 15, 12 12 Z"
          fill="#2A9D74"
          stroke="#F5C451"
          strokeWidth="1"
        />
        <path
          d="M12 12 C15 7, 20 6, 21 10 C18 11, 18 14, 21 16 C17 16, 14 15, 12 12 Z"
          fill="#1E7A55"
          stroke="#F5C451"
          strokeWidth="1"
        />
        <circle cx="10.2" cy="14" r="2.2" fill="#EF6461" stroke="#F5C451" strokeWidth="0.7" />
        <circle cx="13.8" cy="14" r="2.2" fill="#EF6461" stroke="#F5C451" strokeWidth="0.7" />
        <circle cx="12" cy="11.2" r="2.3" fill="#C92A3E" stroke="#F5C451" strokeWidth="0.7" />
      </svg>
    );
  }

  if (seasonId === 'new_year') {
    // 8-point firework starburst
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 2 L13.8 8.6 L20 5 L15.4 10.6 L22 12 L15.4 13.4 L20 19 L13.8 15.4 L12 22 L10.2 15.4 L4 19 L8.6 13.4 L2 12 L8.6 10.6 L4 5 L10.2 8.6 Z"
          fill="#F5C451"
          stroke="#55DDE0"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="2.2" fill="#9B6DFF" />
      </svg>
    );
  }

  if (seasonId === 'valentines') {
    // Vintage double-outlined playing-card heart
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 20.5 C12 20.5 3.5 14.8 3.5 8.8 C3.5 5.8 5.8 3.8 8.4 3.8 C10.1 3.8 11.4 4.7 12 5.9 C12.6 4.7 13.9 3.8 15.6 3.8 C18.2 3.8 20.5 5.8 20.5 8.8 C20.5 14.8 12 20.5 12 20.5 Z"
          fill="#EF6461"
          stroke="#F5C451"
          strokeWidth="1.2"
        />
        <path
          d="M12 17.5 C12 17.5 6 13.2 6 8.9 C6 7.3 7.2 6.2 8.7 6.2 C10 6.2 11.2 7.1 12 8.3 C12.8 7.1 14 6.2 15.3 6.2 C16.8 6.2 18 7.3 18 8.9 C18 13.2 12 17.5 12 17.5 Z"
          stroke="#F2E8D5"
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  if (seasonId === 'halloween') {
    // Crescent moon + small star
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M15.5 3.5 C10.2 4.2 6.2 8.7 6.5 14.1 C6.8 18.8 10.6 21.5 15.5 21 C11.8 19.6 10.2 16 10.6 12 C11 8.1 13 5.2 15.5 3.5 Z"
          fill="#FB923C"
          stroke="#F5C451"
          strokeWidth="1"
        />
        <polygon
          points="18,6 18.9,8.2 21.2,8.5 19.4,10 19.9,12.2 18,11 16.1,12.2 16.6,10 14.8,8.5 17.1,8.2"
          fill="#9B6DFF"
        />
      </svg>
    );
  }

  if (seasonId === 'spring') {
    // 5-petal blossom with gold center
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="6.2" r="3.2" fill="#F472B6" />
        <circle cx="17.5" cy="10.2" r="3.2" fill="#F9A8D4" />
        <circle cx="15.4" cy="16.8" r="3.2" fill="#F472B6" />
        <circle cx="8.6" cy="16.8" r="3.2" fill="#F9A8D4" />
        <circle cx="6.5" cy="10.2" r="3.2" fill="#F472B6" />
        <circle cx="12" cy="12" r="2.8" fill="#F5C451" stroke="#172A30" strokeWidth="1" />
      </svg>
    );
  }

  if (seasonId === 'summer') {
    // Retro sunburst circle with rays
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="5" fill="#F5C451" stroke="#EF6461" strokeWidth="1.2" />
        <path
          d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7.1 7.1 M16.9 16.9 L19.1 19.1 M19.1 4.9 L16.9 7.1 M7.1 16.9 L4.9 19.1"
          stroke="#55DDE0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (seasonId === 'autumn') {
    // Stylized maple/harvest leaf
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 3 L14.3 7.8 L19.2 6.8 L16.5 11.2 L20.5 13.8 L15.5 15.5 L16 18.8 L12 16.8 L8 18.8 L8.5 15.5 L3.5 13.8 L7.5 11.2 L4.8 6.8 L9.7 7.8 Z"
          fill="#F59E0B"
          stroke="#EF6461"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <line x1="12" y1="16.5" x2="12" y2="21.5" stroke="#F5C451" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (seasonId === 'winter') {
    // 6-point crystal snowflake
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 2.5 V21.5 M3.8 7.2 L20.2 16.8 M20.2 7.2 L3.8 16.8"
          stroke="#55DDE0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M9.8 5 L12 7 L14.2 5 M9.8 19 L12 17 L14.2 19 M5.6 10.5 L7.8 9.5 L7.2 7.2 M16.8 16.8 L16.2 14.5 L18.4 13.5 M18.4 10.5 L16.2 9.5 L16.8 7.2 M7.2 16.8 L7.8 14.5 L5.6 13.5"
          stroke="#E0F2FE"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Classic Studio diamond crest
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="12,2.5 21,12 12,21.5 3,12"
        fill="#292039"
        stroke="#F5C451"
        strokeWidth="1.4"
      />
      <polygon
        points="12,6.8 17,12 12,17.2 7,12"
        fill="#9B6DFF"
        stroke="#55DDE0"
        strokeWidth="1"
      />
    </svg>
  );
}

interface SeasonalGarlandBarProps {
  seasonTheme: SeasonThemeConfig;
  reducedMotion?: boolean;
  compact?: boolean;
}

export function SeasonalGarlandBar({
  seasonTheme,
  reducedMotion = false,
  compact = false,
}: SeasonalGarlandBarProps) {
  const dots = compact ? 7 : 9;

  return (
    <div
      aria-hidden="true"
      className={`relative flex w-full items-center justify-around overflow-hidden ${
        compact ? 'h-2 px-2' : 'h-3 px-3'
      }`}
    >
      <div className="seasonal-trim-bar absolute inset-0 opacity-85" />
      <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#080B10]/55" />
      {Array.from({ length: dots }).map((_, idx) => {
        const dotColor = seasonTheme.lightDots[idx % seasonTheme.lightDots.length];
        return (
          <span
            key={idx}
            className={`relative z-10 rounded-full border border-[#0D1018]/75 ${
              compact ? 'h-1.5 w-1.5' : 'h-2 w-2'
            } ${reducedMotion ? '' : 'slot-marquee-bulb'}`}
            style={{
              backgroundColor: dotColor,
              boxShadow: `0 0 6px ${dotColor}`,
              animationDelay: `${idx * 0.18}s`,
            }}
          />
        );
      })}
    </div>
  );
}
