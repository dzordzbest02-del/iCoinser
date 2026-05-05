import type { BoosterId, BusinessId } from '@/lib/types';

export const BOOSTERS: Record<
  BoosterId,
  { id: BoosterId; title: string; description: string; priceGems: number; clickMultiplier: number; incomeMultiplier: number }
> = {
  none: {
    id: 'none',
    title: 'Обычная карта',
    description: 'Без бонусов.',
    priceGems: 0,
    clickMultiplier: 1,
    incomeMultiplier: 1,
  },
  double_click: {
    id: 'double_click',
    title: 'x2 клики',
    description: 'Дает в 2 раза больше денег за клик.',
    priceGems: 25,
    clickMultiplier: 2,
    incomeMultiplier: 1,
  },
  double_income: {
    id: 'double_income',
    title: 'x2 доход',
    description: 'Дает в 2 раза больше пассивного дохода.',
    priceGems: 40,
    clickMultiplier: 1,
    incomeMultiplier: 2,
  },
};

export const BUSINESSES: Record<
  BusinessId,
  { id: BusinessId; title: string; basePrice: number; baseIncomePerSec: number; priceGrowth: number; workerPrice: number; workerIncomeBoost: number }
> = {
  stall: {
    id: 'stall',
    title: 'Ларёк',
    basePrice: 30,
    baseIncomePerSec: 0.5,
    priceGrowth: 1.15,
    workerPrice: 15,
    workerIncomeBoost: 0.15,
  },
  cafe: {
    id: 'cafe',
    title: 'Кафе',
    basePrice: 250,
    baseIncomePerSec: 4,
    priceGrowth: 1.17,
    workerPrice: 90,
    workerIncomeBoost: 0.2,
  },
  carwash: {
    id: 'carwash',
    title: 'Автомойка',
    basePrice: 900,
    baseIncomePerSec: 12,
    priceGrowth: 1.18,
    workerPrice: 250,
    workerIncomeBoost: 0.22,
  },
};

export function businessPrice(businessId: BusinessId, ownedCount: number) {
  const b = BUSINESSES[businessId];
  return Math.floor(b.basePrice * Math.pow(b.priceGrowth, ownedCount));
}

export function workerPrice(businessId: BusinessId, ownedWorkers: number) {
  const b = BUSINESSES[businessId];
  return Math.floor(b.workerPrice * Math.pow(1.12, ownedWorkers));
}
