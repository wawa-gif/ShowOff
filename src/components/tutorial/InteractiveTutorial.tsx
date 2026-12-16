import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { audioEngine } from '@/utilities/audioEngine';

interface TutorialStep {
  target: string;
  title: string;
  body: string;
  actionHint: string;
  preferredSide: 'bottom' | 'top' | 'right';
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    target: 'slot-question',
    title: '1. The Trivia Slot Machine',
    body: 'Each question spins 3 reels showing the Category, Difficulty (+Knowledge Pts), and Question mode. Unsure of the prompt? Pull the SPIN lever on the right to skip it!',
    actionHint: 'Read the trivia prompt inside the illuminated display.',
    preferredSide: 'bottom',
  },
  {
    target: 'hand-fan',
    title: '2. Your Held Answer Cards',
    body: 'Your 10-card hand is guaranteed to contain the letters or digits needed to spell the answer. Click any card below—or type A–Z / 0–9 on your keyboard—to test it out!',
    actionHint: 'Try clicking a card right now through the spotlight.',
    preferredSide: 'top',
  },
  {
    target: 'answer-mat',
    title: '3. The Casino Playmat',
    body: 'Selected cards land on the emerald casino baize in exact spelling order. Drag cards or use the ◀ / ▶ arrows to rearrange them, and watch the Combination payout badge update live.',
    actionHint: 'Construct the exact answer left-to-right on the felt.',
    preferredSide: 'bottom',
  },
  {
    target: 'scoreboard-telemetry',
    title: '4. Knowledge × Multiplier',
    body: 'Your score equals Knowledge Points × Multiplier. Matching suits (Flush 5×), repeated letters (Double/Triple), and long unassisted answers (Pure Knowledge 7×) multiply your score to clear the Round Goal.',
    actionHint: 'Check your Round Score goal and live Hand Telemetry here.',
    preferredSide: 'right',
  },
  {
    target: 'action-buttons',
    title: '5. Play, Discard, or Skip',
    body: 'Click Play Answer to submit (costs 1 Hand). Need better suits or higher-point letters? Select up to 5 cards and click Discard—our draw system keeps your answer constructible.',
    actionHint: 'Play Answer is your main action to score points.',
    preferredSide: 'top',
  },
  {
    target: 'deck-pile',
    title: '6. Scholars, Items & Deck Pile',
    body: 'Click your Deck Pile card-back anytime to inspect remaining letters and suits. As you advance through Antes, passive Scholars and Items fill these top museum slots!',
    actionHint: 'You are ready for Channel 88. Good luck, contestant!',
    preferredSide: 'bottom',
  },
];

interface InteractiveTutorialProps {
  open: boolean;
  selectedCount: number;
  reducedMotion: boolean;
  onComplete: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTourElement(target: string): Element | null {
  const matches = document.querySelectorAll(`[data-tour="${target}"]`);
  for (const candidate of matches) {
    const rect = candidate.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return candidate;
    }
  }
  return matches[0] ?? null;
}

export function InteractiveTutorial({
  open,
  selectedCount,
  reducedMotion,
  onComplete,
}: InteractiveTutorialProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [popHeight, setPopHeight] = useState(255);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const step = TUTORIAL_STEPS[stepIdx] ?? TUTORIAL_STEPS[0];

  const measureTarget = useCallback(() => {
    if (!open) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    if (popoverRef.current) {
      const h = popoverRef.current.offsetHeight;
      if (h > 0) setPopHeight(h);
    }
    const el = findVisibleTourElement(step.target);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setTargetRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
    });
  }, [open, step.target]);

  useEffect(() => {
    if (!open) {
      setStepIdx(0);
      return;
    }
    const el = findVisibleTourElement(step.target);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }, [open, step.target, reducedMotion]);

  useLayoutEffect(() => {
    if (!open) return;
    measureTarget();
    const timer = window.setTimeout(measureTarget, 120);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    const el = findVisibleTourElement(step.target);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measureTarget);
      if (el) ro.observe(el);
      if (popoverRef.current) ro.observe(popoverRef.current);
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
      ro?.disconnect();
    };
  }, [open, step.target, selectedCount, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [open, onComplete]);

  if (!open) return null;

  const pad = 6;
  const cut = targetRect
    ? {
        top: Math.max(4, targetRect.top - pad),
        left: Math.max(4, targetRect.left - pad),
        width: Math.min(viewport.w - 8, targetRect.width + pad * 2),
        height: targetRect.height + pad * 2,
      }
    : null;

  const popWidth = Math.min(340, viewport.w - 24);
  const gap = 12;
  let popTop = Math.max(12, (viewport.h - popHeight) / 2);
  let popLeft = Math.max(12, (viewport.w - popWidth) / 2);

  if (cut) {
    const spaceBelow = viewport.h - (cut.top + cut.height) - gap;
    const spaceAbove = cut.top - gap;
    const spaceRight = viewport.w - (cut.left + cut.width) - gap;

    if (step.preferredSide === 'right' && spaceRight >= popWidth) {
      popLeft = cut.left + cut.width + gap;
      popTop = Math.min(
        Math.max(12, cut.top),
        viewport.h - popHeight - 12
      );
    } else if (
      (step.preferredSide === 'bottom' && spaceBelow >= popHeight) ||
      (step.preferredSide !== 'top' &&
        spaceBelow >= popHeight &&
        spaceBelow >= spaceAbove)
    ) {
      popTop = Math.min(cut.top + cut.height + gap, viewport.h - popHeight - 12);
      popLeft = Math.min(
        Math.max(12, cut.left + cut.width / 2 - popWidth / 2),
        viewport.w - popWidth - 12
      );
    } else if (spaceAbove >= popHeight) {
      popTop = Math.max(12, cut.top - popHeight - gap);
      popLeft = Math.min(
        Math.max(12, cut.left + cut.width / 2 - popWidth / 2),
        viewport.w - popWidth - 12
      );
    } else {
      const targetCenterY = cut.top + cut.height / 2;
      popTop =
        targetCenterY > viewport.h / 2
          ? 12
          : Math.max(12, viewport.h - popHeight - 12);
      popLeft = Math.max(12, (viewport.w - popWidth) / 2);
    }
  }

  const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
  const interactiveDone = step.target === 'hand-fan' && selectedCount > 0;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Interactive Gameplay Tutorial"
      className="pointer-events-none fixed inset-0 z-[45]"
    >
      {/* Dimmed cutout spotlight around active element */}
      {cut ? (
        <motion.div
          aria-hidden="true"
          animate={
            reducedMotion
              ? undefined
              : {
                  top: cut.top,
                  left: cut.left,
                  width: cut.width,
                  height: cut.height,
                }
          }
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          style={{
            top: cut.top,
            left: cut.left,
            width: cut.width,
            height: cut.height,
            boxShadow: '0 0 0 9999px rgba(8, 6, 16, 0.76)',
          }}
          className="pointer-events-none fixed rounded-[8px] border-2 border-[#F5C451] ring-4 ring-[#F5C451]/35"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[#080610]/76"
        />
      )}

      {/* Interactive Coach Popover */}
      <motion.div
        ref={popoverRef}
        key={step.target}
        initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18 }}
        style={{
          top: popTop,
          left: popLeft,
          width: popWidth,
        }}
        className="pointer-events-auto broadcast-panel fixed z-[46] rounded-[8px] border-[#F5C451] p-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.8)]"
      >
        <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#413363] pb-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#55DDE0]">
            <Sparkles className="h-3.5 w-3.5 text-[#F5C451]" />
            Step {stepIdx + 1} of {TUTORIAL_STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => {
              audioEngine.playButtonClick();
              onComplete();
            }}
            title="Skip Tutorial"
            aria-label="Skip tutorial"
            className="flex items-center gap-1 rounded-[3px] border border-[#413363] bg-[#101521] px-2 py-0.5 font-mono-num text-[10px] uppercase text-[#B8AED1] hover:border-[#EF6461] hover:text-[#EF6461] cursor-pointer"
          >
            <X className="h-3 w-3" />
            Skip
          </button>
        </div>

        <h3 className="font-pixel text-sm sm:text-base font-bold text-[#F5C451]">
          {step.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#F2E8D5]/95">
          {step.body}
        </p>

        {interactiveDone ? (
          <div className="mt-2 flex items-center gap-1.5 rounded-[4px] border border-[#65D6A6]/60 bg-[#65D6A6]/15 px-2.5 py-1 text-[11px] font-semibold text-[#65D6A6]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            Card placed on the casino playmat!
          </div>
        ) : (
          <div className="mt-2 rounded-[4px] border border-[#413363] bg-[#101521] px-2.5 py-1 font-mono-num text-[11px] text-[#55DDE0]">
            {step.actionHint}
          </div>
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              audioEngine.playButtonClick();
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            className="arcade-btn flex items-center gap-1 rounded-[4px] border border-[#413363] bg-[#101521] px-2.5 py-1 font-mono-num text-xs font-bold uppercase text-[#D8CEE8] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playButtonClick();
              if (isLast) {
                onComplete();
              } else {
                setStepIdx((s) => Math.min(TUTORIAL_STEPS.length - 1, s + 1));
              }
            }}
            className="arcade-btn flex items-center gap-1.5 rounded-[4px] border-2 border-[#F5C451] bg-[#F5C451] px-3.5 py-1 font-pixel text-xs font-bold uppercase tracking-wider text-[#171326] shadow-[0_3px_0_#946809] hover:brightness-105 cursor-pointer"
          >
            {isLast ? 'Start Playing!' : 'Next'}
            {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
