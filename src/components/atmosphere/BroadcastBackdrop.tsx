import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type { GameSettings } from '@/types/game';

export type BackdropMood =
  | 'idle'
  | 'correct'
  | 'incorrect'
  | 'high_score'
  | 'boss'
  | 'entity'
  | 'victory'
  | 'gameover';

interface BroadcastBackdropProps {
  mood: BackdropMood;
  seasonTheme: SeasonThemeConfig;
  settings: GameSettings;
}

const CONFETTI_PIECES = [
  { left: '6%', delay: '0s', duration: '4.8s', color: '#F5C451' },
  { left: '14%', delay: '0.7s', duration: '5.3s', color: '#9B6DFF' },
  { left: '23%', delay: '1.2s', duration: '4.5s', color: '#55DDE0' },
  { left: '34%', delay: '0.3s', duration: '5.1s', color: '#65D6A6' },
  { left: '46%', delay: '1.5s', duration: '4.6s', color: '#F5C451' },
  { left: '57%', delay: '0.5s', duration: '5.4s', color: '#EF6461' },
  { left: '68%', delay: '1.1s', duration: '4.9s', color: '#9B6DFF' },
  { left: '79%', delay: '0.2s', duration: '5.0s', color: '#55DDE0' },
  { left: '89%', delay: '1.4s', duration: '4.7s', color: '#F5C451' },
  { left: '95%', delay: '0.8s', duration: '5.2s', color: '#65D6A6' },
];

const SEASONAL_PARTICLE_SEEDS = [
  { left: '5%', delay: '0s', duration: '11s', size: 7 },
  { left: '13%', delay: '2.2s', duration: '13s', size: 9 },
  { left: '22%', delay: '4.1s', duration: '10.5s', size: 6 },
  { left: '31%', delay: '1.4s', duration: '14s', size: 8 },
  { left: '40%', delay: '3.6s', duration: '12s', size: 7 },
  { left: '49%', delay: '0.8s', duration: '11.5s', size: 10 },
  { left: '58%', delay: '5.0s', duration: '13.5s', size: 7 },
  { left: '67%', delay: '2.7s', duration: '10.8s', size: 8 },
  { left: '76%', delay: '1.1s', duration: '12.8s', size: 6 },
  { left: '84%', delay: '4.5s', duration: '11.2s', size: 9 },
  { left: '91%', delay: '0.4s', duration: '13.2s', size: 7 },
  { left: '96%', delay: '3.0s', duration: '10.2s', size: 8 },
];

function SeasonalParticleShape({
  type,
  color,
  size,
}: {
  type: SeasonThemeConfig['particleType'];
  color: string;
  size: number;
}) {
  if (type === 'hearts') {
    return (
      <svg
        width={size + 4}
        height={size + 4}
        viewBox="0 0 24 24"
        fill={color}
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (type === 'sparkles') {
    return (
      <svg
        width={size + 4}
        height={size + 4}
        viewBox="0 0 24 24"
        fill={color}
      >
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" />
      </svg>
    );
  }
  if (type === 'petals' || type === 'leaves') {
    return (
      <span
        className="block"
        style={{
          width: size + 2,
          height: Math.max(5, Math.round(size * 0.65)),
          backgroundColor: color,
          borderRadius: '80% 10% 80% 10%',
        }}
      />
    );
  }
  return (
    <span
      className="block rounded-full"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        boxShadow: `0 0 ${size}px ${color}`,
      }}
    />
  );
}

export function BroadcastBackdrop({
  mood,
  seasonTheme,
  settings,
}: BroadcastBackdropProps) {
  const animateBg = settings.backgroundAnimations && !settings.reducedMotion;
  const allowFlashes = settings.flashingEffects && !settings.reducedMotion;

  const isHueCycling =
    animateBg &&
    seasonTheme.allowHueCycle &&
    mood !== 'boss' &&
    mood !== 'entity' &&
    mood !== 'victory' &&
    mood !== 'gameover';

  const cwDuration =
    mood === 'entity'
      ? '15s'
      : mood === 'high_score'
        ? '13s'
        : mood === 'boss'
          ? '16s'
          : '24s';
  const ccwDuration =
    mood === 'entity'
      ? '20s'
      : mood === 'high_score'
        ? '18s'
        : mood === 'boss'
          ? '22s'
          : '32s';
  const hueDuration = mood === 'high_score' ? '18s' : '34s';

  const primaryConic =
    mood === 'entity'
      ? 'conic-gradient(from 0deg at 50% 50%, #160307 0deg, #991B1B 64deg, #29050D 128deg, #DC2626 192deg, #160307 254deg, #EF4444 318deg, #160307 360deg)'
      : mood === 'boss'
        ? 'conic-gradient(from 0deg at 50% 50%, #171326 0deg, #9B2C49 65deg, #292039 125deg, #EF6461 190deg, #171326 250deg, #9B6DFF 315deg, #171326 360deg)'
        : mood === 'victory'
          ? 'conic-gradient(from 0deg at 50% 50%, #171326 0deg, #F5C451 60deg, #9B6DFF 130deg, #65D6A6 200deg, #F5C451 275deg, #55DDE0 325deg, #171326 360deg)'
          : mood === 'gameover'
            ? 'conic-gradient(from 0deg at 50% 50%, #101521 0deg, #292039 110deg, #1E293B 220deg, #101521 360deg)'
            : seasonTheme.primaryConic;

  const secondaryConic =
    mood === 'entity'
      ? 'conic-gradient(from 110deg at 46% 54%, transparent 0deg, rgba(239, 68, 68, 0.62) 80deg, transparent 160deg, rgba(185, 28, 28, 0.56) 250deg, transparent 360deg)'
      : mood === 'boss'
        ? 'conic-gradient(from 120deg at 45% 55%, transparent 0deg, rgba(239, 100, 97, 0.55) 75deg, transparent 150deg, rgba(155, 109, 255, 0.45) 245deg, transparent 360deg)'
        : mood === 'victory'
          ? 'conic-gradient(from 90deg at 55% 45%, transparent 0deg, rgba(245, 196, 81, 0.65) 85deg, transparent 170deg, rgba(101, 214, 166, 0.45) 265deg, transparent 360deg)'
          : seasonTheme.secondaryConic;

  const orbColors =
    mood === 'entity'
      ? {
          a: 'rgba(220, 38, 38, 0.62)',
          b: 'rgba(239, 68, 68, 0.52)',
          c: 'rgba(127, 29, 29, 0.58)',
        }
      : mood === 'boss'
        ? {
            a: 'rgba(239, 100, 97, 0.55)',
            b: 'rgba(155, 109, 255, 0.48)',
            c: 'rgba(185, 28, 82, 0.45)',
          }
        : mood === 'victory'
          ? {
              a: 'rgba(245, 196, 81, 0.6)',
              b: 'rgba(101, 214, 166, 0.48)',
              c: 'rgba(155, 109, 255, 0.45)',
            }
          : seasonTheme.orbColors;

  const showSeasonalParticles =
    animateBg &&
    (mood === 'entity' || seasonTheme.particleType !== 'none') &&
    mood !== 'gameover' &&
    mood !== 'victory';

  const particleClass =
    mood === 'entity' ||
    seasonTheme.particleType === 'embers' ||
    seasonTheme.particleType === 'hearts'
      ? 'seasonal-particle-rise'
      : 'seasonal-particle-fall';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-700 ${
        mood === 'gameover' ? 'grayscale-[0.65] contrast-110' : ''
      }`}
      style={{
        backgroundColor:
          mood === 'entity'
            ? '#160307'
            : mood === 'boss'
              ? '#120D1F'
              : seasonTheme.bgBase,
      }}
    >
      {/* Base seasonal studio gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            mood === 'entity'
              ? 'linear-gradient(180deg, #1E0409 0%, #110205 55%, #1E0409 100%)'
              : `linear-gradient(180deg, ${seasonTheme.bgBase} 0%, #101521 55%, ${seasonTheme.bgBase} 100%)`,
        }}
      />

      {/* Hue-shifting container for liquid blurred swirls & orbiting color blobs */}
      <div
        className={`absolute inset-0 ${isHueCycling ? 'swirl-hue-shift' : ''}`}
        style={isHueCycling ? { animationDuration: hueDuration } : undefined}
      >
        <div
          className={`absolute left-1/2 top-1/2 h-[165vmax] w-[165vmax] opacity-65 ${
            animateBg ? 'swirl-layer-cw' : ''
          }`}
          style={{
            backgroundImage: primaryConic,
            filter: 'blur(64px)',
            animationDuration: cwDuration,
            transform: animateBg
              ? undefined
              : 'translate3d(-50%, -50%, 0) rotate(24deg)',
          }}
        />

        <div
          className={`absolute left-1/2 top-1/2 h-[155vmax] w-[155vmax] opacity-60 mix-blend-screen ${
            animateBg ? 'swirl-layer-ccw' : ''
          }`}
          style={{
            backgroundImage: secondaryConic,
            filter: 'blur(74px)',
            animationDuration: ccwDuration,
            transform: animateBg
              ? undefined
              : 'translate3d(-50%, -50%, 0) rotate(-18deg)',
          }}
        />

        <div
          className={`absolute left-[10%] top-[10%] h-[56vmax] w-[56vmax] rounded-full opacity-45 mix-blend-screen ${
            animateBg ? 'swirl-orb-a' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${orbColors.a} 0%, transparent 68%)`,
            filter: 'blur(70px)',
          }}
        />
        <div
          className={`absolute right-[6%] bottom-[8%] h-[52vmax] w-[52vmax] rounded-full opacity-45 mix-blend-screen ${
            animateBg ? 'swirl-orb-b' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${orbColors.b} 0%, transparent 68%)`,
            filter: 'blur(72px)',
          }}
        />
        <div
          className={`absolute left-[28%] top-[28%] h-[48vmax] w-[48vmax] rounded-full opacity-40 mix-blend-screen ${
            animateBg ? 'swirl-orb-c' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${orbColors.c} 0%, transparent 68%)`,
            filter: 'blur(68px)',
          }}
        />
      </div>

      {/* Subtle readability veil keeping broadcast panels & ivory cards crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(16, 21, 33, 0.34) 0%, rgba(11, 9, 20, 0.62) 100%)',
        }}
      />

      {/* Subtle retro studio broadcast grid */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(242, 232, 213, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(242, 232, 213, 0.03) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Soft analog television static grain */}
      {animateBg && (
        <div className="analog-noise-layer absolute inset-0 opacity-50" />
      )}

      {/* Seasonal & Holiday Ambient Particles */}
      {showSeasonalParticles && (
        <div className="absolute inset-0 overflow-hidden">
          {SEASONAL_PARTICLE_SEEDS.map((p, idx) => (
            <span
              key={idx}
              className={`absolute -top-6 ${particleClass}`}
              style={{
                left: p.left,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            >
              <SeasonalParticleShape
                type={mood === 'entity' ? 'embers' : seasonTheme.particleType}
                color={
                  mood === 'entity'
                    ? ['#EF4444', '#DC2626', '#FCA5A5'][idx % 3]
                    : seasonTheme.particleColors[
                        idx % seasonTheme.particleColors.length
                      ]
                }
                size={p.size}
              />
            </span>
          ))}
        </div>
      )}

      {/* Reactive Mood Pulses */}
      {allowFlashes && mood === 'correct' && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(101, 214, 166, 0.18), transparent 65%)',
          }}
        />
      )}

      {allowFlashes && mood === 'incorrect' && (
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(239, 100, 97, 0.22), transparent 65%)',
          }}
        />
      )}

      {allowFlashes && mood === 'high_score' && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(245, 196, 81, 0.24), rgba(155, 109, 255, 0.16) 48%, transparent 74%)',
          }}
        />
      )}

      {/* Eerie Proctor Crimson Broadcast Takeover Vignette */}
      {mood === 'entity' && (
        <div
          className={`entity-crimson-vignette absolute inset-0 ${
            allowFlashes ? 'animate-pulse' : ''
          }`}
        />
      )}

      {/* Golden Victory Confetti */}
      {animateBg && mood === 'victory' && (
        <div className="absolute inset-0">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="victory-confetti-piece absolute -top-4 h-3 w-2 rounded-[1px]"
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* CRT Scanline + Vignette Overlay */}
      {settings.crtEnabled && <div className="crt-overlay" />}
    </div>
  );
}
