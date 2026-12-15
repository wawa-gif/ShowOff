import balance from '@/data/balance.json';
import consumablesRaw from '@/data/consumables.json';
import scholarsRaw from '@/data/scholars.json';
import {
  ALL_SUITS,
  createLetterCard,
  createNumberCard,
} from '@/engine/cardEngine';
import type { SeededRNG } from '@/engine/randomEngine';
import type {
  AnswerCard,
  CardEnhancement,
  ConsumableCard,
  ScholarCard,
  ScholarRarity,
  ShopOfferCard,
  ShopOfferConsumable,
  ShopOfferScholar,
  ShopState,
} from '@/types/game';

const ALL_SCHOLARS = scholarsRaw as ScholarCard[];
const ALL_CONSUMABLES = consumablesRaw as ConsumableCard[];

const SHOP_ENHANCEMENTS: readonly CardEnhancement[] = [
  'foil',
  'holographic',
  'golden',
  'glass',
  'echo',
];

const SHOP_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SHOP_DIGITS = '0123456789';

function pickRarityWeight(rarity: ScholarRarity, ante: number): number {
  const highAnteBoost = Math.max(0, ante - 1) * 2;
  switch (rarity) {
    case 'common':
      return 48;
    case 'uncommon':
      return 32;
    case 'rare':
      return 15 + highAnteBoost;
    case 'legendary':
      return 5 + Math.floor(highAnteBoost * 0.75);
  }
}

function pickWeightedScholar(
  pool: readonly ScholarCard[],
  ante: number,
  rng: SeededRNG
): ScholarCard | null {
  if (pool.length === 0) return null;
  let totalWeight = 0;
  for (const s of pool) {
    totalWeight += pickRarityWeight(s.rarity, ante);
  }
  let roll = rng.next() * totalWeight;
  for (const s of pool) {
    roll -= pickRarityWeight(s.rarity, ante);
    if (roll <= 0) {
      return { ...s };
    }
  }
  return { ...pool[pool.length - 1] };
}

export function getShopRerollCost(rerollsUsed = 0): number {
  return (
    balance.shop.baseRerollCost +
    Math.max(0, rerollsUsed) * balance.shop.rerollIncrement
  );
}

export function getConsumableSellValue(item: ConsumableCard): number {
  return item.sellValue ?? Math.max(1, Math.floor(item.price / 2));
}

export function cloneConsumableInstance(
  item: ConsumableCard,
  rng: SeededRNG
): ConsumableCard {
  return {
    ...item,
    sellValue: getConsumableSellValue(item),
    instanceId: `${item.id}_${rng.nextInt(10000, 999999)}`,
  };
}

export function generateShopInventory(
  rng: SeededRNG,
  ownedScholars: readonly ScholarCard[],
  ante: number,
  rerollsUsed = 0
): ShopState {
  const ownedIds = new Set(ownedScholars.map((s) => s.id));
  const availableScholars = ALL_SCHOLARS.filter((s) => !ownedIds.has(s.id));

  const scholarOffers: ShopOfferScholar[] = [];
  const scholarPool = [...availableScholars];
  for (let i = 0; i < balance.shop.scholarSlots; i++) {
    const picked = pickWeightedScholar(scholarPool, ante, rng);
    if (!picked) break;
    const idx = scholarPool.findIndex((s) => s.id === picked.id);
    if (idx !== -1) scholarPool.splice(idx, 1);
    scholarOffers.push({
      offerId: `shop_sch_${i}_${rng.nextInt(1000, 99999)}`,
      scholar: picked,
      price: picked.price,
      sold: false,
    });
  }

  const shuffledConsumables = rng.shuffle(ALL_CONSUMABLES);
  const consumableOffers: ShopOfferConsumable[] = shuffledConsumables
    .slice(0, balance.shop.consumableSlots)
    .map((item, idx) => ({
      offerId: `shop_con_${idx}_${rng.nextInt(1000, 99999)}`,
      consumable: {
        ...item,
        sellValue: getConsumableSellValue(item),
      },
      price: item.price,
      sold: false,
    }));

  const cardOffers: ShopOfferCard[] = [];
  for (let i = 0; i < balance.shop.cardSlots; i++) {
    const suit = rng.pick(ALL_SUITS);
    const enhancement = rng.pick(SHOP_ENHANCEMENTS);
    const isDigit = rng.next() < 0.28;
    const id = `shop_card_${ante}_${rerollsUsed}_${i}_${rng.nextInt(1000, 99999)}`;

    const card: AnswerCard = isDigit
      ? createNumberCard(
          id,
          SHOP_DIGITS[rng.nextInt(0, SHOP_DIGITS.length - 1)],
          suit,
          enhancement
        )
      : createLetterCard(
          id,
          SHOP_LETTERS[rng.nextInt(0, SHOP_LETTERS.length - 1)],
          suit,
          enhancement
        );

    const price =
      balance.shop.enhancedCardPrice +
      (enhancement === 'glass' || enhancement === 'echo' ? 1 : 0);

    cardOffers.push({
      offerId: `shop_card_offer_${i}_${rng.nextInt(1000, 99999)}`,
      card,
      price,
      sold: false,
    });
  }

  return {
    scholars: scholarOffers,
    consumables: consumableOffers,
    cards: cardOffers,
    rerollCost: getShopRerollCost(rerollsUsed),
    rerollsUsed,
  };
}

export function canPurchaseScholar(
  currency: number,
  ownedScholars: readonly ScholarCard[],
  offer: ShopOfferScholar
): { ok: boolean; reason?: string } {
  if (offer.sold) return { ok: false, reason: 'Already sold' };
  if (ownedScholars.length >= balance.roundDefaults.maxScholarSlots) {
    return { ok: false, reason: 'Scholar slots full' };
  }
  if (ownedScholars.some((s) => s.id === offer.scholar.id)) {
    return { ok: false, reason: 'Already owned' };
  }
  if (currency < offer.price) {
    return { ok: false, reason: `Need $${offer.price}` };
  }
  return { ok: true };
}

export function canPurchaseConsumable(
  currency: number,
  ownedConsumables: readonly ConsumableCard[],
  offer: ShopOfferConsumable
): { ok: boolean; reason?: string } {
  if (offer.sold) return { ok: false, reason: 'Already sold' };
  if (ownedConsumables.length >= balance.roundDefaults.maxConsumableSlots) {
    return { ok: false, reason: 'Item slots full' };
  }
  if (currency < offer.price) {
    return { ok: false, reason: `Need $${offer.price}` };
  }
  return { ok: true };
}

export function canPurchaseCard(
  currency: number,
  offer: ShopOfferCard
): { ok: boolean; reason?: string } {
  if (offer.sold) return { ok: false, reason: 'Already sold' };
  if (currency < offer.price) {
    return { ok: false, reason: `Need $${offer.price}` };
  }
  return { ok: true };
}
