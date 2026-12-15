import { describe, expect, it } from 'vitest';
import balance from '@/data/balance.json';
import scholarsRaw from '@/data/scholars.json';
import { SeededRNG } from '@/engine/randomEngine';
import {
  canPurchaseCard,
  canPurchaseConsumable,
  canPurchaseScholar,
  generateShopInventory,
  getConsumableSellValue,
  getShopRerollCost,
} from '@/engine/shopEngine';
import type { ConsumableCard, ScholarCard } from '@/types/game';

const ALL_SCHOLARS = scholarsRaw as ScholarCard[];

describe('shopEngine', () => {
  it('generates seeded shop inventory with expected slot counts and excludes owned Scholars', () => {
    const owned = [ALL_SCHOLARS[0], ALL_SCHOLARS[1]];
    const rngA = new SeededRNG('SHOP_SEED_1');
    const rngB = new SeededRNG('SHOP_SEED_1');

    const shopA = generateShopInventory(rngA, owned, 2, 0);
    const shopB = generateShopInventory(rngB, owned, 2, 0);

    expect(shopA).toEqual(shopB);
    expect(shopA.scholars).toHaveLength(balance.shop.scholarSlots);
    expect(shopA.consumables).toHaveLength(balance.shop.consumableSlots);
    expect(shopA.cards).toHaveLength(balance.shop.cardSlots);

    const offeredIds = new Set(shopA.scholars.map((o) => o.scholar.id));
    expect(offeredIds.size).toBe(balance.shop.scholarSlots);
    expect(offeredIds.has(owned[0].id)).toBe(false);
    expect(offeredIds.has(owned[1].id)).toBe(false);

    for (const cardOffer of shopA.cards) {
      expect(cardOffer.card.enhancement).not.toBe('none');
      expect(cardOffer.price).toBeGreaterThanOrEqual(
        balance.shop.enhancedCardPrice
      );
    }
  });

  it('scales reroll cost and validates purchase guards accurately', () => {
    expect(getShopRerollCost(0)).toBe(balance.shop.baseRerollCost);
    expect(getShopRerollCost(3)).toBe(
      balance.shop.baseRerollCost + 3 * balance.shop.rerollIncrement
    );

    const rng = new SeededRNG('SHOP_GUARDS');
    const shop = generateShopInventory(rng, [], 1, 0);
    const schOffer = shop.scholars[0]!;
    const conOffer = shop.consumables[0]!;
    const cardOffer = shop.cards[0]!;

    expect(canPurchaseScholar(0, [], schOffer).ok).toBe(false);
    expect(canPurchaseScholar(50, [], schOffer).ok).toBe(true);
    expect(
      canPurchaseScholar(50, ALL_SCHOLARS.slice(0, 5), schOffer).ok
    ).toBe(false);
    expect(canPurchaseScholar(50, [], { ...schOffer, sold: true }).ok).toBe(
      false
    );

    const dummyItem: ConsumableCard = conOffer.consumable;
    expect(getConsumableSellValue(dummyItem)).toBe(
      Math.max(1, Math.floor(dummyItem.price / 2))
    );
    expect(canPurchaseConsumable(0, [], conOffer).ok).toBe(false);
    expect(canPurchaseConsumable(50, [], conOffer).ok).toBe(true);
    expect(
      canPurchaseConsumable(50, [dummyItem, dummyItem], conOffer).ok
    ).toBe(false);

    expect(canPurchaseCard(0, cardOffer).ok).toBe(false);
    expect(canPurchaseCard(50, cardOffer).ok).toBe(true);
    expect(canPurchaseCard(50, { ...cardOffer, sold: true }).ok).toBe(false);
  });
});
