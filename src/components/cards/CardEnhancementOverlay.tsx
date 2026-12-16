import { memo } from 'react';
import type { CardEnhancement } from '@/types/game';

interface CardEnhancementOverlayProps {
  enhancement: CardEnhancement;
  isDarkSurface: boolean;
  reducedMotion?: boolean;
}

/**
 * Renders distinct physical material treatments over AnswerCardView surfaces
 * (metallic foil brushing, holographic rainbow prism diffraction, 24k gold sheen,
 * frosted glass panes, lucky stars, riveted steel plates, echo ripples, and blank runes).
 */
export const CardEnhancementOverlay = memo(function CardEnhancementOverlay({
  enhancement,
  isDarkSurface,
  reducedMotion = false,
}: CardEnhancementOverlayProps) {
  if (enhancement === 'none') return null;

  if (enhancement === 'foil') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* Brushed silver-steel metallic foil coat */}
        <div
          className="absolute inset-0"
          style={{
            background: isDarkSurface
              ? 'linear-gradient(135deg, rgba(226,232,240,0.34) 0%, rgba(148,163,184,0.16) 44%, rgba(248,250,252,0.42) 62%, rgba(125,211,252,0.22) 100%)'
              : 'linear-gradient(135deg, rgba(241,245,249,0.58) 0%, rgba(186,204,224,0.42) 44%, rgba(255,255,255,0.68) 62%, rgba(148,187,226,0.44) 100%)',
          }}
        />
        {/* Diagonal metallic foil micro-brush grain */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'repeating-linear-gradient(125deg, rgba(255,255,255,0.38) 0px, rgba(255,255,255,0.38) 1px, transparent 1px, transparent 4px)',
          }}
        />
        {/* Animated specular metallic chrome glare sweep */}
        {!reducedMotion && (
          <div
            className="enh-glint-bar absolute -inset-y-4 left-0 w-[44%]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.72) 48%, rgba(186,230,253,0.45) 62%, transparent 100%)',
            }}
          />
        )}
        {/* Sharp corner foil star glints */}
        <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
          <path
            d="M 65 18 L 66.5 22 L 70.5 23.5 L 66.5 25 L 65 29 L 63.5 25 L 59.5 23.5 L 63.5 22 Z"
            fill="#FFFFFF"
            fillOpacity="0.88"
          />
          <path
            d="M 15 84 L 16.2 87 L 19.2 88.2 L 16.2 89.4 L 15 92.4 L 13.8 89.4 L 10.8 88.2 L 13.8 87 Z"
            fill="#BAE6FD"
            fillOpacity="0.82"
          />
        </svg>
      </div>
    );
  }

  if (enhancement === 'holographic') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* Shifting rainbow prism diffraction sheet */}
        <div
          className={`absolute -inset-[45%] ${
            reducedMotion ? '' : 'enh-prism-layer'
          }`}
          style={{
            opacity: isDarkSurface ? 0.42 : 0.48,
            background:
              'linear-gradient(125deg, rgba(244,114,182,0.58) 0%, rgba(250,204,21,0.44) 24%, rgba(52,211,153,0.46) 48%, rgba(56,189,248,0.55) 72%, rgba(168,85,247,0.6) 100%)',
          }}
        />
        {/* Diffraction grating micro-lines */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(140deg, rgba(255,255,255,0.42) 0px, rgba(255,255,255,0.42) 1px, transparent 1px, transparent 5px)',
          }}
        />
        {/* Animated prism streak */}
        {!reducedMotion && (
          <div
            className="enh-glint-bar absolute -inset-y-4 left-0 w-[48%]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(244,114,182,0.55) 30%, rgba(255,255,255,0.72) 50%, rgba(56,189,248,0.55) 72%, transparent 100%)',
            }}
          />
        )}
      </div>
    );
  }

  if (enhancement === 'golden') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* 24K Bullion gold-leaf gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: isDarkSurface
              ? 'linear-gradient(150deg, rgba(254,240,138,0.34) 0%, rgba(245,196,81,0.28) 52%, rgba(217,119,6,0.34) 100%)'
              : 'linear-gradient(150deg, rgba(255,247,194,0.66) 0%, rgba(245,196,81,0.52) 55%, rgba(217,155,22,0.58) 100%)',
          }}
        />
        {/* Liquid gold glint sweep */}
        {!reducedMotion && (
          <div
            className="enh-glint-bar absolute -inset-y-4 left-0 w-[42%]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(254,249,195,0.82) 50%, transparent 100%)',
            }}
          />
        )}
        {/* Embossed filigree corners & twinkling gold motes */}
        <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
          <path
            d="M 6 18 L 6 6 L 18 6 M 62 6 L 74 6 L 74 18 M 6 96 L 6 108 L 18 108 M 62 108 L 74 108 L 74 96"
            fill="none"
            stroke="#FFFBEB"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          <path
            className={reducedMotion ? undefined : 'enh-twinkle-dot'}
            d="M 62 24 L 63.5 27.5 L 67 29 L 63.5 30.5 L 62 34 L 60.5 30.5 L 57 29 L 60.5 27.5 Z"
            fill="#FFFBEB"
          />
          <path
            className={reducedMotion ? undefined : 'enh-twinkle-dot'}
            style={reducedMotion ? undefined : { animationDelay: '0.9s' }}
            d="M 18 82 L 19.3 85 L 22.3 86.3 L 19.3 87.6 L 18 90.6 L 16.7 87.6 L 13.7 86.3 L 16.7 85 Z"
            fill="#FEF08A"
          />
        </svg>
      </div>
    );
  }

  if (enhancement === 'glass') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* Frosted diagonal window-pane reflections & crystal facets */}
        <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
          <polygon
            points="0,24 38,0 56,0 0,58"
            fill="#FFFFFF"
            fillOpacity="0.46"
          />
          <polygon
            points="0,68 62,0 71,0 0,78"
            fill="#FFFFFF"
            fillOpacity="0.24"
          />
          <polygon
            points="34,114 80,62 80,82 52,114"
            fill="#ECFEFF"
            fillOpacity="0.34"
          />
          {/* Crystal edge bevel highlight */}
          <rect
            x="2"
            y="2"
            width="76"
            height="110"
            rx="3"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="1.1"
          />
          {/* Subtle glass fracture / refraction hairlines */}
          <path
            d="M 60 12 L 68 20 L 63 28 M 14 96 L 22 88 L 19 81"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.58"
            strokeWidth="0.9"
          />
        </svg>
        {!reducedMotion && (
          <div
            className="enh-glint-bar absolute -inset-y-4 left-0 w-[36%]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.78) 50%, transparent 100%)',
            }}
          />
        )}
      </div>
    );
  }

  if (enhancement === 'lucky') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* Emerald-to-gold luck aura */}
        <div
          className="absolute inset-0"
          style={{
            background: isDarkSurface
              ? 'linear-gradient(155deg, rgba(16,185,129,0.28) 0%, rgba(250,204,21,0.22) 100%)'
              : 'linear-gradient(155deg, rgba(167,243,208,0.48) 0%, rgba(254,240,138,0.42) 100%)',
          }}
        />
        <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
          <path
            className={reducedMotion ? undefined : 'enh-twinkle-dot'}
            d="M 62 24 L 64 29 L 69 31 L 64 33 L 62 38 L 60 33 L 55 31 L 60 29 Z"
            fill="#FACC15"
            stroke="#065F46"
            strokeWidth="0.5"
          />
          <path
            className={reducedMotion ? undefined : 'enh-twinkle-dot'}
            style={reducedMotion ? undefined : { animationDelay: '0.7s' }}
            d="M 18 32 L 19.4 35.4 L 22.8 36.8 L 19.4 38.2 L 18 41.6 L 16.6 38.2 L 13.2 36.8 L 16.6 35.4 Z"
            fill="#34D399"
          />
          <path
            className={reducedMotion ? undefined : 'enh-twinkle-dot'}
            style={reducedMotion ? undefined : { animationDelay: '1.3s' }}
            d="M 18 82 L 19.6 85.8 L 23.4 87.4 L 19.6 89 L 18 92.8 L 16.4 89 L 12.6 87.4 L 16.4 85.8 Z"
            fill="#FDE047"
            stroke="#065F46"
            strokeWidth="0.5"
          />
          <circle
            cx="63"
            cy="88"
            r="2.4"
            fill="#34D399"
            fillOpacity="0.82"
          />
        </svg>
      </div>
    );
  }

  if (enhancement === 'reinforced') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* Brushed steel plate grain */}
        <div
          className="absolute inset-0 opacity-28"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(148,163,184,0.35) 0px, rgba(148,163,184,0.35) 1px, transparent 1px, transparent 3px)',
          }}
        />
        {/* Armor-plated corner steel brackets & physical rivets */}
        <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
          <rect
            x="2.5"
            y="2.5"
            width="75"
            height="109"
            rx="3"
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.72"
            strokeWidth="1.5"
          />
          {[
            { x: 9, y: 9 },
            { x: 71, y: 9 },
            { x: 9, y: 105 },
            { x: 71, y: 105 },
          ].map((pt, idx) => (
            <g key={idx}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="3.2"
                fill="#334155"
                stroke="#E2E8F0"
                strokeWidth="0.8"
              />
              <circle cx={pt.x - 0.7} cy={pt.y - 0.7} r="1" fill="#F8FAFC" />
              <line
                x1={pt.x - 1.5}
                y1={pt.y + 1.1}
                x2={pt.x + 1.5}
                y2={pt.y - 1.1}
                stroke="#0F172A"
                strokeWidth="0.7"
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (enhancement === 'echo') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
      >
        {/* Subtle spectral resonance wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(167,139,250,0.22) 0%, rgba(85,221,224,0.14) 68%, transparent 100%)',
          }}
        />
        {/* Concentric echo pulse rings */}
        <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
          <rect
            x="6"
            y="6"
            width="68"
            height="102"
            rx="3"
            fill="none"
            stroke="#A78BFA"
            strokeOpacity="0.52"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <circle
            cx="40"
            cy="57"
            r="23"
            fill="none"
            stroke="#A78BFA"
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />
          <circle
            cx="40"
            cy="57"
            r="30"
            fill="none"
            stroke="#55DDE0"
            strokeOpacity="0.24"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
        </svg>
      </div>
    );
  }

  // Blank enhancement — mystic misty veil & glowing arcane runes
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[inherit]"
    >
      <div
        className="absolute inset-0"
        style={{
          background: isDarkSurface
            ? 'linear-gradient(170deg, rgba(196,181,253,0.16) 0%, rgba(91,33,182,0.14) 100%)'
            : 'linear-gradient(170deg, rgba(245,243,255,0.45) 0%, rgba(221,214,254,0.34) 100%)',
        }}
      />
      <svg viewBox="0 0 80 114" className="absolute inset-0 h-full w-full">
        <circle
          cx="40"
          cy="57"
          r="24"
          fill="none"
          stroke="#8B5CF6"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <polygon
          points="40,35 61,71 19,71"
          fill="none"
          stroke="#A78BFA"
          strokeOpacity="0.35"
          strokeWidth="0.9"
        />
        <circle
          className={reducedMotion ? undefined : 'enh-twinkle-dot'}
          cx="40"
          cy="28"
          r="1.8"
          fill="#8B5CF6"
        />
        <circle
          className={reducedMotion ? undefined : 'enh-twinkle-dot'}
          style={reducedMotion ? undefined : { animationDelay: '0.8s' }}
          cx="40"
          cy="86"
          r="1.8"
          fill="#8B5CF6"
        />
      </svg>
    </div>
  );
});
