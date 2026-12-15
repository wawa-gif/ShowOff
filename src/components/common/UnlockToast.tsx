import { Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import type { CosmeticUnlockNotice } from '@/theme/cosmetics';

interface UnlockToastProps {
  unlocks: CosmeticUnlockNotice[];
  reducedMotion: boolean;
  onOpenWardrobe: () => void;
  onDismiss: (id: string) => void;
}

export function UnlockToast({
  unlocks,
  reducedMotion,
  onOpenWardrobe,
  onDismiss,
}: UnlockToastProps) {
  const latest = unlocks[0];

  useEffect(() => {
    if (!latest) return;
    const timer = window.setTimeout(() => {
      onDismiss(latest.id);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [latest, onDismiss]);

  return (
    <div className="pointer-events-none fixed top-3 right-3 z-[55] flex flex-col gap-2">
      <AnimatePresence>
        {latest && (
          <motion.div
            key={`${latest.kind}_${latest.id}`}
            initial={reducedMotion ? false : { opacity: 0, x: 32, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.94 }}
            className="pointer-events-auto broadcast-panel flex items-center gap-3 rounded-[6px] border-[#F5C451] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.75)]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-[#F5C451] bg-[#F5C451]/15">
              <Sparkles className="h-5 w-5 text-[#F5C451]" />
            </div>
            <div className="min-w-0">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#65D6A6]">
                {latest.kind === 'playmat'
                  ? 'New Playmat Unlocked!'
                  : 'New Card Set Unlocked!'}
              </div>
              <div className="truncate font-pixel text-sm font-bold text-[#F2E8D5]">
                {latest.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onDismiss(latest.id);
                onOpenWardrobe();
              }}
              className="rounded-[3px] bg-[#F5C451] px-2.5 py-1 font-pixel text-[11px] font-bold uppercase text-[#171326] hover:brightness-105 cursor-pointer"
            >
              Equip
            </button>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(latest.id)}
              className="rounded p-1 text-[#B8AED1] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
