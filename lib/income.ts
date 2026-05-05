import { BUSINESSES } from '@/lib/game-balance';
import { BOOSTERS } from '@/lib/game-balance';
import type { UserDoc } from '@/lib/types';

export function computeIncomePerSec(user: Pick<UserDoc, 'businesses' | 'workers' | 'booster'>) {
  const booster = BOOSTERS[user.booster];
  let total = 0;
  for (const businessId of Object.keys(BUSINESSES) as (keyof typeof BUSINESSES)[]) {
    const owned = user.businesses[businessId] ?? 0;
    if (!owned) continue;

    const workers = user.workers[businessId] ?? 0;
    const b = BUSINESSES[businessId];
    const base = owned * b.baseIncomePerSec;
    const withWorkers = base * (1 + workers * b.workerIncomeBoost);
    total += withWorkers;
  }
  return total * booster.incomeMultiplier;
}

