import { useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { ScholarCardView } from '@/components/cards/ScholarCardView';
import { Modal } from '@/components/common/Modal';
import balance from '@/data/balance.json';
import bossesRaw from '@/data/bosses.json';
import scholarsRaw from '@/data/scholars.json';
import { ENHANCEMENT_META } from '@/theme/tokens';
import type {
  AnswerCard,
  BossDefinition,
  CardEnhancement,
  CombinationDefinition,
  ScholarCard,
} from '@/types/game';

interface CollectionModalProps {
  open: boolean;
  reducedMotion: boolean;
  onClose: () => void;
}

const SCHOLARS = scholarsRaw as ScholarCard[];
const BOSSES = bossesRaw as BossDefinition[];
const COMBINATIONS = balance.combinations as CombinationDefinition[];

const ENHANCEMENT_SHOWCASE: Array<{ enhancement: CardEnhancement; letter: string }> = [
  { enhancement: 'foil', letter: 'A' },
  { enhancement: 'holographic', letter: 'K' },
  { enhancement: 'golden', letter: 'Q' },
  { enhancement: 'glass', letter: '7' },
  { enhancement: 'lucky', letter: 'L' },
  { enhancement: 'reinforced', letter: 'R' },
  { enhancement: 'echo', letter: 'E' },
  { enhancement: 'blank', letter: 'B' },
];

const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'] as const;

type ArchiveTab = 'scholars' | 'cards' | 'combos' | 'bosses';

export function CollectionModal({
  open,
  reducedMotion,
  onClose,
}: CollectionModalProps) {
  const [tab, setTab] = useState<ArchiveTab>('scholars');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ShowOff Broadcast Archive"
      subtitle="Inspect Scholars, Card Enhancements, Wildcards, Combinations, and Boss Broadcasts"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'scholars', label: `Scholars (${SCHOLARS.length})` },
              { id: 'cards', label: 'Cards & Enhancements' },
              { id: 'combos', label: `Combinations (${COMBINATIONS.length})` },
              { id: 'bosses', label: `Bosses (${BOSSES.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-[3px] border px-3 py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer ${
                tab === item.id
                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                  : 'border-[#413363] bg-[#101521] text-[#D8CEE8] hover:border-[#9B6DFF]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'scholars' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {SCHOLARS.map((scholar) => (
              <ScholarCardView
                key={scholar.id}
                scholar={scholar}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        )}

        {tab === 'cards' && (
          <div className="space-y-4">
            <div className="broadcast-screen rounded-[4px] p-3 text-xs text-[#D8CEE8]">
              Hover any card to inspect its 3D tilt, sheen, and enhancement effect.
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {ENHANCEMENT_SHOWCASE.map((item, idx) => {
                const sampleCard: AnswerCard = {
                  id: `arch_${item.enhancement}`,
                  kind: item.letter === '7' ? 'number' : 'letter',
                  value: item.letter,
                  points: item.letter === '7' ? 5 : 4,
                  suit: SUITS[idx % SUITS.length],
                  enhancement: item.enhancement,
                };
                const meta = ENHANCEMENT_META[item.enhancement];
                return (
                  <div
                    key={item.enhancement}
                    className="flex flex-col items-center gap-2 rounded-[4px] border border-[#413363] bg-[#101521] p-3 text-center"
                  >
                    <AnswerCardView
                      card={sampleCard}
                      compact
                      reducedMotion={reducedMotion}
                    />
                    <div>
                      <div className="font-pixel text-xs font-bold uppercase text-[#F5C451]">
                        {meta.label}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#B8AED1]">
                        {meta.summary}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Wildcard Showcase */}
              <div className="flex flex-col items-center gap-2 rounded-[4px] border border-[#9B6DFF]/70 bg-[#1A1330] p-3 text-center">
                <AnswerCardView
                  card={{
                    id: 'arch_wildcard',
                    kind: 'wildcard',
                    value: '*',
                    points: 1,
                    suit: 'spades',
                    enhancement: 'none',
                  }}
                  compact
                  reducedMotion={reducedMotion}
                />
                <div>
                  <div className="font-pixel text-xs font-bold uppercase text-[#55DDE0]">
                    Wildcard
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#B8AED1]">
                    Iridescent substitute for any letter or digit.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'combos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {COMBINATIONS.map((combo) => (
              <div
                key={combo.id}
                className="flex items-center justify-between gap-3 rounded-[4px] border border-[#413363] bg-[#101521] px-3.5 py-2.5"
              >
                <div>
                  <div className="font-pixel text-sm font-bold uppercase text-[#F5C451]">
                    {combo.name}
                  </div>
                  <p className="text-xs text-[#B8AED1]">{combo.description}</p>
                </div>
                <span className="font-marquee shrink-0 rounded-[3px] bg-[#EF6461] px-2.5 py-0.5 text-xl leading-none text-[#F2E8D5]">
                  {combo.baseMultiplier}×
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === 'bosses' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BOSSES.map((boss) => (
              <div
                key={boss.id}
                className="rounded-[4px] border border-[#EF6461]/45 bg-[#1B1224] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-sm font-bold uppercase text-[#F5C451]">
                    {boss.name}
                  </span>
                  <span className="font-mono-num rounded-[2px] border border-[#EF6461]/50 bg-[#EF6461]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#EF6461]">
                    Ante {boss.anteMin}+
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#F2E8D5]/85">
                  {boss.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
