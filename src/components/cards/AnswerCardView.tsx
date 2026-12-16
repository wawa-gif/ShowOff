import { Sparkles } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import type React from 'react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { CardEnhancementOverlay } from '@/components/cards/CardEnhancementOverlay';
import { CardSetArtwork } from '@/components/cards/CardSetArtwork';
import { SUIT_META, SuitIcon } from '@/components/common/SuitIcon';
import { getCardEffectiveValue } from '@/engine/cardEngine';
import { getCardSet } from '@/theme/cosmetics';
import { ENHANCEMENT_META } from '@/theme/tokens';
import type { AnswerCard, CardSetId } from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';

export interface CardScoringBadge {
  text: string;
  tone: 'knowledge' | 'mult';
}

interface AnswerCardViewProps {
  card: AnswerCard;
  cardSetId?: CardSetId;
  selected?: boolean;
  selectionOrder?: number;
  compact?: boolean;
  inHandFan?: boolean;
  fanRotate?: number;
  fanY?: number;
  zIndex?: number;
  dealIndex?: number;
  hoverIndex?: number;
  idleSway?: boolean;
  scoringActive?: boolean;
  scoringBadge?: CardScoringBadge | null;
  reducedMotion?: boolean;
  className?: string;
  onClick?: () => void;
  onSelectCard?: (cardId: string) => void;
  disabled?: boolean;
  draggable?: boolean;
  onDragStart?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: () => void;
}

function useCanHover(): boolean {
  const [canHover, setCanHover] = useState(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return true;
    }
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = () => setCanHover(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return canHover;
}

export const AnswerCardView = memo(function AnswerCardView({
  card,
  cardSetId = 'vintage_ivory',
  selected = false,
  selectionOrder,
  compact = false,
  inHandFan = false,
  fanRotate = 0,
  fanY = 0,
  zIndex = 1,
  dealIndex = 0,
  hoverIndex = 0,
  idleSway = false,
  scoringActive = false,
  scoringBadge = null,
  reducedMotion = false,
  className = '',
  onClick,
  onSelectCard,
  disabled = false,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
}: AnswerCardViewProps) {
  const canHover = useCanHover();
  const isWildcard = card.kind === 'wildcard';
  const displayVal = isWildcard
    ? card.assignedValue?.toUpperCase() || '?'
    : getCardEffectiveValue(card) || '?';
  const suitMeta = SUIT_META[card.suit];
  const enhMeta = ENHANCEMENT_META[card.enhancement];
  const cardSet = getCardSet(cardSetId);
  const isNumber = card.kind === 'number';

  const sizeClasses = inHandFan
    ? 'w-[58px] h-[86px] min-[390px]:w-[64px] min-[390px]:h-[94px] sm:w-[78px] sm:h-[114px] lg:w-[86px] lg:h-[124px] xl:w-[98px] xl:h-[140px] 2xl:w-[106px] 2xl:h-[152px]'
    : compact
      ? 'w-[60px] h-[88px] sm:w-[76px] sm:h-[108px] lg:w-[82px] lg:h-[118px]'
      : 'w-[72px] h-[102px] sm:w-[86px] sm:h-[122px]';

  const tooltipText = `${
    isWildcard ? 'Wildcard' : displayVal
  } of ${suitMeta.label} (${suitMeta.motif}) • +${card.points} Knowledge Pts • ${
    cardSet.name
  }${
    card.enhancement !== 'none' ? ` • ${enhMeta.label}: ${enhMeta.summary}` : ''
  }${card.isTemporary ? ' • Temporary Fallback Card' : ''}`;

  // 60fps pointer-driven 3D tilt + specular sheen
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const smoothX = useSpring(pointerX, { stiffness: 320, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 320, damping: 24 });

  const tiltY = useTransform(smoothX, [0, 1], [-14, 14]);
  const tiltX = useTransform(smoothY, [0, 1], [14, -14]);
  const sheenX = useTransform(smoothX, [0, 1], [0, 100]);
  const sheenY = useTransform(smoothY, [0, 1], [0, 100]);
  const sheenPalette =
    card.enhancement === 'holographic'
      ? { inner: 'rgba(244, 114, 182, 0.56)', mid: 'rgba(56, 189, 248, 0.34)' }
      : card.enhancement === 'foil'
        ? { inner: 'rgba(255, 255, 255, 0.68)', mid: 'rgba(186, 230, 253, 0.34)' }
        : card.enhancement === 'golden'
          ? { inner: 'rgba(255, 251, 210, 0.65)', mid: 'rgba(245, 196, 81, 0.36)' }
          : card.enhancement === 'glass'
            ? { inner: 'rgba(255, 255, 255, 0.72)', mid: 'rgba(165, 243, 252, 0.32)' }
            : { inner: 'rgba(255, 255, 255, 0.42)', mid: 'rgba(255, 255, 255, 0.08)' };
  const sheenGradient = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, ${sheenPalette.inner} 0%, ${sheenPalette.mid} 42%, transparent 72%)`;

  const cardRectRef = useRef<DOMRect | null>(null);
  const pointerRafRef = useRef<number | null>(null);
  const pendingClientRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
      }
    };
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || disabled || !canHover || e.pointerType === 'touch') {
        return;
      }
      cardRectRef.current = e.currentTarget.getBoundingClientRect();
    },
    [reducedMotion, disabled, canHover]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || disabled || !canHover || e.pointerType === 'touch') {
        return;
      }
      if (!cardRectRef.current) {
        cardRectRef.current = e.currentTarget.getBoundingClientRect();
      }
      pendingClientRef.current = { x: e.clientX, y: e.clientY };
      if (pointerRafRef.current !== null) return;
      pointerRafRef.current = window.requestAnimationFrame(() => {
        pointerRafRef.current = null;
        const rect = cardRectRef.current;
        const pt = pendingClientRef.current;
        if (!rect || !pt || rect.width <= 0 || rect.height <= 0) return;
        const nx = Math.max(0, Math.min(1, (pt.x - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (pt.y - rect.top) / rect.height));
        pointerX.set(nx);
        pointerY.set(ny);
      });
    },
    [reducedMotion, disabled, pointerX, pointerY]
  );

  const handlePointerLeave = useCallback(() => {
    cardRectRef.current = null;
    pendingClientRef.current = null;
    pointerX.set(0.5);
    pointerY.set(0.5);
  }, [pointerX, pointerY]);

  const handleButtonClick = useCallback(() => {
    if (onSelectCard) {
      onSelectCard(card.id);
    } else {
      onClick?.();
    }
  }, [onSelectCard, onClick, card.id]);

  const restY = fanY + (selected && inHandFan ? -20 : 0);
  const hoverLiftY = inHandFan ? fanY - 28 : selected ? -8 : -9;
  const dealDelay = reducedMotion ? 0 : Math.min(dealIndex, 10) * 0.025;

  const activeSurfaceClass =
    cardSet.suitSurfaceClasses?.[card.suit] ?? cardSet.cardClass;
  const activeDarkSurface =
    cardSet.suitDarkMap?.[card.suit] ?? cardSet.isDarkSurface;
  const activeInkClass =
    cardSet.suitInkClasses?.[card.suit] ?? cardSet.inkClass;
  const activeSubInkClass =
    cardSet.suitSubInkClasses?.[card.suit] ?? cardSet.subInkClass;

  const surfaceClass = isWildcard
    ? 'card-wildcard border-2'
    : scoringActive
      ? 'flashcard-scoring-pop'
      : selected
        ? `${activeSurfaceClass} ${cardSet.selectedClass}`
        : activeSurfaceClass;

  const isGlass =
    card.enhancement === 'glass' && !isWildcard && !scoringActive;
  const isEcho = card.enhancement === 'echo' && !isWildcard && !scoringActive;

  const useLightCardContrast =
    !isWildcard && !scoringActive && !isGlass && activeDarkSurface;
  const suitSurface =
    !isWildcard &&
    !scoringActive &&
    (isGlass || cardSet.id === 'polaroid_film')
      ? 'light'
      : useLightCardContrast
        ? 'dark'
        : 'light';
  const charInkClass = isWildcard
    ? 'text-[#F5C451]'
    : scoringActive
      ? 'text-[#101521]'
      : isGlass
        ? 'text-[#0A2540]'
        : activeInkClass;
  const subLabelClass = isWildcard
    ? 'text-[#55DDE0]'
    : scoringActive
      ? 'text-[#475569]'
      : isGlass
        ? 'text-[#0E5A70]'
        : activeSubInkClass;
  const ruleClass = isWildcard
    ? 'border-[#9B6DFF]/55'
    : scoringActive
      ? 'border-[#55DDE0]/65'
      : isGlass
        ? 'border-[#0891B2]/55'
        : cardSet.ruleClass;

  return (
    <motion.div
      layout={!reducedMotion && !inHandFan}
      style={{
        zIndex: scoringActive ? 55 : zIndex,
        transformOrigin: '50% 90%',
      }}
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              y: fanY + 26,
              rotate: fanRotate + 8,
              scale: 0.84,
            }
      }
      animate={
        reducedMotion
          ? { opacity: 1, y: restY, rotate: fanRotate, scale: 1 }
          : {
              opacity: 1,
              y: restY,
              rotate: scoringActive ? 0 : fanRotate,
              scale: 1,
            }
      }
      exit={
        reducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: fanY - 24,
              scale: 0.78,
              transition: { duration: 0.14 },
            }
      }
      whileHover={
        reducedMotion || disabled || !canHover
          ? undefined
          : {
              y: hoverLiftY,
              rotate: fanRotate * 0.12,
              scale: inHandFan ? 1.1 : 1.06,
              zIndex: 50,
            }
      }
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 24,
        delay: dealDelay,
      }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onMouseEnter={() => {
        if (!disabled) audioEngine.playCardHover(hoverIndex);
      }}
      className={`card-perspective group relative shrink-0 ${className}`}
    >
      {/* Floating Balatro scoring badge */}
      <AnimatePresence>
        {scoringBadge && (
          <motion.div
            key={scoringBadge.text}
            initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.6 }}
            animate={{ opacity: 1, y: -14, scale: 1.08 }}
            exit={{ opacity: 0, y: -26, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className={`font-mono-num pointer-events-none absolute -top-5 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded border border-[#101521] px-2 py-0.5 text-[11px] font-bold shadow-lg ${
              scoringBadge.tone === 'mult'
                ? 'bg-[#EF6461] text-[#F2E8D5]'
                : 'bg-[#55DDE0] text-[#101521]'
            }`}
          >
            {scoringBadge.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Idle breathing sway wrapper */}
      <div
        className={`relative ${
          idleSway && !reducedMotion && !scoringActive ? 'card-sway' : ''
        }`}
        style={
          idleSway && !reducedMotion
            ? { animationDelay: `${(dealIndex % 5) * -0.65}s` }
            : undefined
        }
      >
        {/* Spectral duplicate card silhouette behind Echo-enhanced cards */}
        {isEcho && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[5px] border-2 border-[#A78BFA]/80 bg-[#2E1065]/45 shadow-[0_0_16px_rgba(139,92,246,0.45)] ${
              reducedMotion ? 'translate-x-1.5 translate-y-1.5 opacity-60' : 'enh-echo-ghost'
            }`}
          >
            <div className="flex h-full w-full items-center justify-center opacity-55">
              <span
                className={`${cardSet.fontClass} text-2xl sm:text-[32px] font-bold text-[#DDD6FE]`}
              >
                {displayVal}
              </span>
            </div>
          </div>
        )}

        <motion.button
          type="button"
          title={tooltipText}
          disabled={disabled}
          draggable={draggable}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onClick={handleButtonClick}
          onPointerMove={undefined}
          style={
            reducedMotion || disabled || !canHover
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: 'preserve-3d',
                }
          }
          animate={
            scoringActive && !reducedMotion
              ? {
                  scale: [1, 1.18, 1.06],
                  rotate: [0, -7, 6, 0],
                  y: [0, -14, -4],
                }
              : { scale: 1, rotate: 0, y: 0 }
          }
          whileTap={
            reducedMotion || disabled ? undefined : { scale: 0.94 }
          }
          transition={{ type: 'spring', stiffness: 480, damping: 22 }}
          className={`touch-manipulation-safe relative select-none overflow-hidden rounded-[5px] px-1 sm:px-1.5 py-1 sm:py-1.5 text-left transition-colors cursor-pointer disabled:cursor-default ${sizeClasses} ${surfaceClass} ${enhMeta.cssClass}`}
        >
          {/* Specular card sheen overlay */}
          {!reducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ background: sheenGradient }}
              className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            />
          )}

          {/* Bespoke Deck Set Illustration / Seasonal Motif */}
          {!isWildcard && !scoringActive && (
            <CardSetArtwork
              cardSetId={cardSet.id}
              suit={card.suit}
              reducedMotion={reducedMotion}
            />
          )}

          {/* Physical Enhancement Material Overlay (Foil, Holo, Gold, Glass, etc.) */}
          {card.enhancement !== 'none' && !isWildcard && !scoringActive && (
            <CardEnhancementOverlay
              enhancement={card.enhancement}
              isDarkSurface={useLightCardContrast}
              reducedMotion={reducedMotion}
            />
          )}

          {/* Card inner double-rule frame */}
          {!cardSet.hideDefaultRules && (
            <>
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-[3px] z-[3] rounded-[2px] border ${ruleClass}`}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-1.5 z-[3] top-[21px] sm:top-[25px] xl:top-[28px] border-t ${ruleClass}`}
              />
            </>
          )}

          {/* Selection order badge */}
          {selectionOrder !== undefined && (
            <span className="font-mono-num absolute top-0.5 right-0.5 z-20 flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-bl-sm rounded-tr-[2px] border border-[#171326] bg-[#F5C451] px-1 text-[10px] sm:text-[11px] font-bold text-[#171326] shadow">
              {selectionOrder}
            </span>
          )}

          {/* Temporary Fallback Stamp */}
          {card.isTemporary && (
            <span className="font-mono-num absolute bottom-1 left-1 z-10 rounded-[2px] bg-[#EF6461] px-1 py-0.5 text-[7px] sm:text-[8px] font-bold tracking-wider uppercase text-[#F2E8D5]">
              TEMP
            </span>
          )}

          {/* Enhancement Tag */}
          {card.enhancement !== 'none' && (
            <span
              className={`font-mono-num absolute bottom-1 left-1 z-20 rounded-[2px] px-1 py-0.5 text-[7px] sm:text-[8px] font-bold tracking-wider uppercase shadow-sm ${enhMeta.badgeClass}`}
            >
              {enhMeta.shortTag}
            </span>
          )}

          {/* Top Corner: Suit + Points */}
          <div className="relative z-10 flex items-center justify-between gap-0.5">
            {isWildcard ? (
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#55DDE0]" />
            ) : (
              <SuitIcon
                suit={card.suit}
                surface={suitSurface}
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              />
            )}
            <span
              className={`font-mono-num rounded-[2px] px-1 py-0.5 text-[9px] sm:text-[11px] font-bold leading-none ${
                isWildcard || scoringActive
                  ? 'bg-[#171326] text-[#55DDE0]'
                  : cardSet.pointsBadgeClass
              }`}
            >
              +{card.points}
            </span>
          </div>

          {/* Center Character / Digit */}
          <div className="relative z-10 flex h-[calc(100%-26px)] sm:h-[calc(100%-34px)] flex-col items-center justify-center">
            <span
              className={`${cardSet.fontClass} font-bold leading-none tracking-tight ${
                inHandFan
                  ? 'text-xl sm:text-[28px] lg:text-[32px] xl:text-[38px] 2xl:text-[42px]'
                  : compact
                    ? 'text-xl sm:text-[26px] lg:text-[30px]'
                    : 'text-2xl sm:text-[34px]'
              } ${charInkClass}`}
            >
              {displayVal}
            </span>
            <span
              className={`font-mono-num mt-0.5 text-[7px] sm:text-[8px] font-bold tracking-widest uppercase ${subLabelClass}`}
            >
              {isWildcard ? 'WILD' : isNumber ? 'NUM' : 'LTR'}
            </span>
          </div>

          {/* Bottom-right mini suit */}
          <div className="pointer-events-none absolute right-1 sm:right-1.5 bottom-1 opacity-85">
            {isWildcard ? (
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#9B6DFF]" />
            ) : (
              <SuitIcon
                suit={card.suit}
                surface={suitSurface}
                className="h-2.5 w-2.5 sm:h-3 sm:w-3"
              />
            )}
          </div>
        </motion.button>
      </div>
    </motion.div>
  );
});
