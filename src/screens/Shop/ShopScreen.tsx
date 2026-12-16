import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  DollarSign,
  Home,
  Layers,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { ConsumableCardView } from '@/components/cards/ConsumableCardView';
import { ScholarCardView } from '@/components/cards/ScholarCardView';
import {
  SeasonalEmblem,
  SeasonalGarlandBar,
} from '@/components/common/SeasonalDecor';
import { DeckInspectorModal } from '@/components/gameplay/DeckInspectorModal';
import { BossSprite } from '@/components/gameplay/BossSprite';
import { RunRoadmap } from '@/components/gameplay/RunRoadmap';
import { UseConsumableModal } from '@/components/gameplay/UseConsumableModal';
import balance from '@/data/balance.json';
import { getBossById } from '@/engine/bossEngine';
import { isConsumableUsableInShop } from '@/engine/consumableEngine';
import { getNextRoundPosition, getRoundConfig } from '@/engine/progressionEngine';
import {
  canPurchaseCard,
  canPurchaseConsumable,
  canPurchaseScholar,
  getConsumableSellValue,
} from '@/engine/shopEngine';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type {
  ActiveRunState,
  ConsumableCard,
  GameSettings,
} from '@/types/game';

interface ShopScreenProps {
  run: ActiveRunState;
  settings: GameSettings;
  seasonTheme: SeasonThemeConfig;
  itemToast: string | null;
  onClearItemToast: () => void;
  onBuyScholar: (offerId: string) => void;
  onBuyConsumable: (offerId: string) => void;
  onBuyCard: (offerId: string) => void;
  onReroll: () => void;
  onSellScholar: (index: number) => void;
  onMoveScholar: (fromIndex: number, toIndex: number) => void;
  onSellConsumable: (index: number) => void;
  onUseConsumable: (
    index: number,
    targetCardId?: string,
    replacementLetter?: string
  ) => void;
  onProceedNextRound: () => void;
  onExitToMenu: () => void;
}

export function ShopScreen({
  run,
  settings,
  seasonTheme,
  itemToast,
  onClearItemToast,
  onBuyScholar,
  onBuyConsumable,
  onBuyCard,
  onReroll,
  onSellScholar,
  onMoveScholar,
  onSellConsumable,
  onUseConsumable,
  onProceedNextRound,
  onExitToMenu,
}: ShopScreenProps) {
  const [deckModalOpen, setDeckModalOpen] = useState(false);
  const [pendingItemIndex, setPendingItemIndex] = useState<number | null>(null);

  const shop = run.shop;
  const maxScholars = balance.roundDefaults.maxScholarSlots;
  const maxConsumables = balance.roundDefaults.maxConsumableSlots;

  const nextPos = getNextRoundPosition(run.ante, run.roundIndex);
  const nextRoundConfig = getRoundConfig(nextPos.ante, nextPos.roundIndex);
  const upcomingBoss =
    nextRoundConfig.roundType === 'final_exam'
      ? getBossById(run.anteBossId)
      : null;

  const pendingItem: ConsumableCard | null =
    pendingItemIndex !== null ? run.consumables[pendingItemIndex] ?? null : null;

  const handleActivateItem = (index: number) => {
    const item = run.consumables[index];
    if (!item || !isConsumableUsableInShop(item)) return;
    if (item.requiresTargetCard) {
      setPendingItemIndex(index);
      return;
    }
    onUseConsumable(index);
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1680px] flex-col gap-4 p-3 sm:p-4 lg:p-5">
      {/* Top Broadcast Store Marquee Bar */}
      <header className="broadcast-panel overflow-hidden rounded-[10px]">
        <SeasonalGarlandBar
          seasonTheme={seasonTheme}
          reducedMotion={settings.reducedMotion}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="seasonal-well-cell flex h-12 w-12 items-center justify-center rounded-[6px]">
              <Store
                className="h-6 w-6"
                style={{ color: seasonTheme.accentPrimary }}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-marquee text-2xl sm:text-3xl tracking-wider uppercase text-[#F5C451]">
                  SHOWOFF SUPPLY STORE
                </span>
                <span className="seasonal-well-cell inline-flex items-center gap-1.5 rounded-[4px] px-2 py-0.5 font-mono-num text-[11px] font-bold uppercase text-[#F2E8D5]">
                  <SeasonalEmblem seasonId={seasonTheme.id} className="h-3.5 w-3.5" />
                  Ante {run.ante}
                </span>
              </div>
              <p className="font-mono-num text-xs sm:text-sm text-[#D8CEE8]">
                Up Next:{' '}
                <strong className="text-[#55DDE0]">
                  Ante {nextPos.ante} • {nextRoundConfig.title}
                </strong>{' '}
                (Target {nextRoundConfig.targetScore.toLocaleString()})
              </p>
              {upcomingBoss && (
                <div className="mt-1 flex items-center gap-2 rounded-[4px] border border-[#EF6461]/60 bg-[#2A1019] px-2.5 py-1.5 font-mono-num text-xs text-[#FEE2E2]">
                  <BossSprite
                    bossId={upcomingBoss.id}
                    corrupted={Boolean(run.entityAwakened)}
                    size="sm"
                    animated={!settings.reducedMotion}
                  />
                  <div>
                    <div className="font-bold text-[#F5C451]">
                      Boss Ahead: {upcomingBoss.name}
                    </div>
                    <div className="text-[11px]">{upcomingBoss.description}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Available Currency */}
            <div className="seasonal-well-cell flex items-center gap-1.5 rounded-[5px] px-3.5 py-2">
              <DollarSign className="h-5 w-5 text-[#F5C451]" />
              <span className="font-marquee text-3xl leading-none text-[#F5C451]">
                {run.currency}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDeckModalOpen(true)}
              className="seasonal-well-cell arcade-btn flex items-center gap-1.5 rounded-[5px] px-3.5 py-2.5 font-mono-num text-xs sm:text-sm font-bold text-[#55DDE0] hover:border-[#55DDE0] cursor-pointer"
            >
              <Layers className="h-4 w-4" />
              View Deck ({run.permanentDeck.length})
            </button>

            <button
              type="button"
              disabled={!shop || run.currency < shop.rerollCost}
              onClick={onReroll}
              className="arcade-btn flex items-center gap-1.5 rounded-[5px] border-2 border-[#9B6DFF] bg-[#24193E] px-4 py-2.5 font-pixel text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F2E8D5] hover:brightness-110 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <RefreshCw className="h-4 w-4 text-[#C8AEFF]" />
              Reroll (${shop?.rerollCost ?? 4})
            </button>

            <button
              type="button"
              onClick={onExitToMenu}
              title="Save & Return to Main Menu"
              className="seasonal-well-cell arcade-btn flex items-center gap-1.5 rounded-[5px] px-3 py-2.5 font-mono-num text-xs sm:text-sm font-bold text-[#D8CEE8] hover:border-[#F5C451] cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Menu
            </button>

            <button
              type="button"
              onClick={onProceedNextRound}
              className="arcade-btn flex items-center gap-2 rounded-[5px] border-2 border-[#65D6A6] bg-[#65D6A6] px-5 sm:px-6 py-2.5 font-pixel text-sm sm:text-base font-bold uppercase tracking-wider text-[#0E291F] shadow-[0_4px_0_#246B4F] hover:brightness-105 cursor-pointer"
            >
              Next Round
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Store Progression & Boss Roadmap Strip */}
        <div className="border-t border-[var(--season-panel-border)] px-4 pb-3 pt-2 sm:px-5">
          <RunRoadmap
            ante={run.ante}
            roundIndex={run.roundIndex}
            roundCompleted
            anteBossId={run.anteBossId}
            encounteredBossIds={run.encounteredBossIds}
            corrupted={Boolean(run.entityAwakened)}
            reducedMotion={settings.reducedMotion}
            variant="banner"
          />
        </div>
      </header>

      {/* Action Feedback Banner */}
      {itemToast && (
        <div className="flex items-center justify-between gap-3 rounded-[6px] border-2 border-[#65D6A6]/70 bg-[#0E291F]/90 px-4 py-2 text-xs sm:text-sm text-[#F2E8D5]">
          <span className="flex items-center gap-2 font-mono-num font-semibold">
            <Sparkles className="h-4 w-4 text-[#65D6A6]" />
            {itemToast}
          </span>
          <button
            type="button"
            onClick={onClearItemToast}
            aria-label="Dismiss notification"
            className="rounded p-1 text-[#B8AED1] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Owned Loadout: Active Scholars & Carried Items */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3.5">
        <div className="broadcast-panel overflow-hidden rounded-[8px]">
          <div className="seasonal-trim-bar h-1.5 w-full" aria-hidden="true" />
          <div className="p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-4 w-4"
                  style={{ color: seasonTheme.accentPrimary }}
                />
                <h2 className="font-pixel text-sm sm:text-base font-bold uppercase tracking-wider text-[#F2E8D5]">
                  Your Scholars ({run.scholars.length}/{maxScholars})
                </h2>
              </div>
              <span className="font-mono-num text-[11px] text-[#B8AED1]">
                Order matters for scoring multipliers
              </span>
            </div>

            {run.scholars.length === 0 ? (
              <div className="seasonal-well-cell rounded-[6px] p-4 text-center text-xs sm:text-sm text-[#B8AED1]">
                No passive Scholars hired yet. Buy Scholars from the shelf below!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {run.scholars.map((scholar, index) => (
                  <ScholarCardView
                    key={scholar.id}
                    scholar={scholar}
                    reducedMotion={settings.reducedMotion}
                    footer={
                      <div className="flex items-center justify-between gap-1.5 pt-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onMoveScholar(index, index - 1)}
                            aria-label={`Move ${scholar.name} left`}
                            className="seasonal-well-cell rounded px-1.5 py-1 text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === run.scholars.length - 1}
                            onClick={() => onMoveScholar(index, index + 1)}
                            aria-label={`Move ${scholar.name} right`}
                            className="seasonal-well-cell rounded px-1.5 py-1 text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSellScholar(index)}
                          className="rounded-[3px] border border-[#EF6461]/70 bg-[#2D1016] px-2.5 py-1 font-mono-num text-[11px] font-bold text-[#F5C451] hover:bg-[#4A1721] cursor-pointer"
                        >
                          Sell +${scholar.sellValue}
                        </button>
                      </div>
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="broadcast-panel overflow-hidden rounded-[8px]">
          <div className="seasonal-trim-bar h-1.5 w-full" aria-hidden="true" />
          <div className="p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="h-4 w-4"
                  style={{ color: seasonTheme.accentSecondary }}
                />
                <h2 className="font-pixel text-sm sm:text-base font-bold uppercase tracking-wider text-[#F2E8D5]">
                  Your Items ({run.consumables.length}/{maxConsumables})
                </h2>
              </div>
              <span className="font-mono-num text-[11px] text-[#B8AED1]">
                Deck &amp; Question tools
              </span>
            </div>

            {run.consumables.length === 0 ? (
              <div className="seasonal-well-cell rounded-[6px] p-4 text-center text-xs sm:text-sm text-[#B8AED1]">
                Item belt is empty. Carry up to {maxConsumables} items into the next round.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {run.consumables.map((item, idx) => {
                  const usableHere = isConsumableUsableInShop(item);
                  const sellVal = getConsumableSellValue(item);
                  return (
                    <ConsumableCardView
                      key={item.instanceId ?? `${item.id}_${idx}`}
                      consumable={item}
                      reducedMotion={settings.reducedMotion}
                      footer={
                        <div className="flex items-center justify-between gap-1.5 pt-1">
                          <button
                            type="button"
                            disabled={!usableHere}
                            onClick={() => handleActivateItem(idx)}
                            title={
                              usableHere
                                ? `Use ${item.name} now`
                                : 'Use during a trivia round'
                            }
                            className="rounded-[3px] border border-[#55DDE0]/70 bg-[#102536] px-2.5 py-1 font-mono-num text-[11px] font-bold text-[#55DDE0] hover:border-[#55DDE0] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            {usableHere ? 'Use Now' : 'In Round'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSellConsumable(idx)}
                            className="rounded-[3px] border border-[#EF6461]/70 bg-[#2D1016] px-2 py-1 font-mono-num text-[11px] font-bold text-[#F5C451] hover:bg-[#4A1721] cursor-pointer"
                          >
                            +${sellVal}
                          </button>
                        </div>
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Store Shelves: Scholars, Items, Specialty Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.25fr_1.25fr_0.9fr] gap-4">
        {/* Scholars Shelf */}
        <div className="broadcast-panel overflow-hidden rounded-[8px]">
          <div className="seasonal-trim-bar h-1.5 w-full" aria-hidden="true" />
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#F5C451]" />
                <h2 className="font-pixel text-base font-bold uppercase tracking-wider text-[#F2E8D5]">
                  Scholar Roster
                </h2>
              </div>
              <span className="font-mono-num text-xs text-[#B8AED1]">
                Passive Modifiers
              </span>
            </div>

            {!shop || shop.scholars.length === 0 ? (
              <div className="seasonal-well-cell rounded-[6px] p-6 text-center text-sm text-[#B8AED1]">
                All Scholars are already in your collection!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3 gap-3">
                {shop.scholars.map((offer) => {
                  const status = canPurchaseScholar(
                    run.currency,
                    run.scholars,
                    offer
                  );
                  return (
                    <div
                      key={offer.offerId}
                      className={offer.sold ? 'opacity-45' : ''}
                    >
                      <ScholarCardView
                        scholar={offer.scholar}
                        reducedMotion={settings.reducedMotion}
                        footer={
                          <button
                            type="button"
                            disabled={!status.ok}
                            onClick={() => onBuyScholar(offer.offerId)}
                            className={`arcade-btn flex w-full items-center justify-center gap-1.5 rounded-[4px] border-2 px-3 py-2 font-pixel text-xs font-bold uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed ${
                              offer.sold
                                ? 'border-[#413363] bg-[#101521] text-[#94A3B8]'
                                : status.ok
                                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326] shadow-[0_3px_0_#946809] hover:brightness-105'
                                  : 'border-[#413363] bg-[#141A29] text-[#94A3B8] opacity-65'
                            }`}
                          >
                            <Tag className="h-3.5 w-3.5" />
                            {offer.sold
                              ? 'SOLD'
                              : status.ok
                                ? `Hire $${offer.price}`
                                : status.reason}
                          </button>
                        }
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Items Shelf */}
        <div className="broadcast-panel overflow-hidden rounded-[8px]">
          <div className="seasonal-trim-bar h-1.5 w-full" aria-hidden="true" />
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#55DDE0]" />
                <h2 className="font-pixel text-base font-bold uppercase tracking-wider text-[#F2E8D5]">
                  Item Counter
                </h2>
              </div>
              <span className="font-mono-num text-xs text-[#B8AED1]">
                Single-Use Supplies
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3 gap-3">
              {shop?.consumables.map((offer) => {
                const status = canPurchaseConsumable(
                  run.currency,
                  run.consumables,
                  offer
                );
                return (
                  <div
                    key={offer.offerId}
                    className={offer.sold ? 'opacity-45' : ''}
                  >
                    <ConsumableCardView
                      consumable={offer.consumable}
                      reducedMotion={settings.reducedMotion}
                      footer={
                        <button
                          type="button"
                          disabled={!status.ok}
                          onClick={() => onBuyConsumable(offer.offerId)}
                          className={`arcade-btn flex w-full items-center justify-center gap-1.5 rounded-[4px] border-2 px-3 py-2 font-pixel text-xs font-bold uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed ${
                            offer.sold
                              ? 'border-[#413363] bg-[#101521] text-[#94A3B8]'
                              : status.ok
                                ? 'border-[#55DDE0] bg-[#55DDE0] text-[#101521] shadow-[0_3px_0_#1D7D82] hover:brightness-105'
                                : 'border-[#413363] bg-[#141A29] text-[#94A3B8] opacity-65'
                          }`}
                        >
                          <Tag className="h-3.5 w-3.5" />
                          {offer.sold
                            ? 'SOLD'
                            : status.ok
                              ? `Buy $${offer.price}`
                              : status.reason}
                        </button>
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Specialty Enhanced Answer Cards */}
        <div className="broadcast-panel overflow-hidden rounded-[8px]">
          <div className="seasonal-trim-bar h-1.5 w-full" aria-hidden="true" />
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#65D6A6]" />
                <h2 className="font-pixel text-base font-bold uppercase tracking-wider text-[#F2E8D5]">
                  Enhanced Singles
                </h2>
              </div>
              <span className="font-mono-num text-xs text-[#B8AED1]">
                Deck Upgrades
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
              {shop?.cards.map((offer) => {
                const status = canPurchaseCard(run.currency, offer);
                return (
                  <div
                    key={offer.offerId}
                    className={`seasonal-well-cell flex items-center justify-between gap-3 rounded-[6px] p-3 ${
                      offer.sold ? 'opacity-45' : ''
                    }`}
                  >
                    <AnswerCardView
                      card={offer.card}
                      cardSetId={settings.equippedCardSet}
                      compact
                      reducedMotion={settings.reducedMotion}
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div>
                        <div className="font-pixel text-sm font-bold uppercase text-[#F2E8D5]">
                          {offer.card.enhancement} &ldquo;{offer.card.value}&rdquo;
                        </div>
                        <div className="font-mono-num text-xs text-[#B8AED1]">
                          {offer.card.suit} • +{offer.card.points} KP
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!status.ok}
                        onClick={() => onBuyCard(offer.offerId)}
                        className={`arcade-btn flex w-full items-center justify-center gap-1.5 rounded-[4px] border-2 px-3 py-1.5 font-pixel text-xs font-bold uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed ${
                          offer.sold
                            ? 'border-[#413363] bg-[#101521] text-[#94A3B8]'
                            : status.ok
                              ? 'border-[#65D6A6] bg-[#65D6A6] text-[#0E291F] shadow-[0_3px_0_#246B4F] hover:brightness-105'
                              : 'border-[#413363] bg-[#141A29] text-[#94A3B8] opacity-65'
                        }`}
                      >
                        {offer.sold
                          ? 'SOLD'
                          : status.ok
                            ? `Add Card $${offer.price}`
                            : status.reason}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <DeckInspectorModal
        open={deckModalOpen}
        run={run}
        onClose={() => setDeckModalOpen(false)}
      />

      <UseConsumableModal
        open={Boolean(pendingItem)}
        consumable={pendingItem}
        candidateCards={run.permanentDeck}
        cardSetId={settings.equippedCardSet}
        reducedMotion={settings.reducedMotion}
        onConfirm={(targetCardId, replacementLetter) => {
          if (pendingItemIndex !== null) {
            onUseConsumable(pendingItemIndex, targetCardId, replacementLetter);
          }
          setPendingItemIndex(null);
        }}
        onClose={() => setPendingItemIndex(null)}
      />
    </div>
  );
}
