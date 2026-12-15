import { Radio, Sparkles } from 'lucide-react';
import { Modal } from '@/components/common/Modal';

interface CreditsModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreditsModal({ open, onClose }: CreditsModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ShowOff Broadcast Credits"
      subtitle="Channel 88 — Interdimensional Late-Night Network"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4 text-sm text-[#D8CEE8]">
        <div className="broadcast-screen rounded-[4px] p-4">
          <div className="flex items-center gap-2 font-pixel text-base font-bold uppercase text-[#F5C451]">
            <Radio className="h-4 w-4 text-[#EF6461]" />
            ShowOff — Trivia Roguelike Deckbuilder
          </div>
          <p className="mt-2 leading-relaxed text-[#F2E8D5]/90">
            An original client-side roguelike trivia deckbuilder combining
            tactile card-construction trivia with synergistic scoring
            combinations, illustrated Scholars, and retro late-night television
            atmosphere.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-[4px] border border-[#413363] bg-[#101521] p-3">
            <div className="font-mono-num uppercase text-[#55DDE0]">
              Gameplay Inspirations
            </div>
            <p className="mt-1 text-[#F2E8D5]">
              Balatro &amp; Krillion — original ShowOff rules, artwork, audio,
              and UI.
            </p>
          </div>
          <div className="rounded-[4px] border border-[#413363] bg-[#101521] p-3">
            <div className="font-mono-num uppercase text-[#9B6DFF]">
              Engine &amp; Audio
            </div>
            <p className="mt-1 text-[#F2E8D5]">
              React, TypeScript, Motion, Zustand, and Web Audio API procedural
              sound synthesis.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 pt-1 font-mono-num text-xs text-[#F5C451]">
          <Sparkles className="h-3.5 w-3.5" />
          &ldquo;Knowing the answer is only half the game.&rdquo;
        </div>
      </div>
    </Modal>
  );
}
