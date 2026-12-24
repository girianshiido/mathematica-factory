import { orderKey, rating } from './contracts';
import { levels } from './game';

export type Result = { best?: number; done: boolean; finishedCost?: number; cleared?: boolean };
export type ScoreSummary = { stars: number; starCredits?: number; scoreVersion?: number };
export const scoreVersion = 31;

// An old clear without a measured cost earns completion only. Infinity is an
// in-memory marker. Never infer a score from a layout edited after completion.
export function recordOf(s?: Result | null) {
  if (!s) return undefined;
  for (const n of [s.best, s.finishedCost]) {
    if (n !== undefined && Number.isSafeInteger(n) && n > 0) return n;
  }
  return s.done || s.cleared ? Infinity : undefined;
}

export function recordsFor(store: Pick<Storage, 'getItem'>, key: string) {
  return levels.map((_, i) => {
    const raw = store.getItem(key + orderKey(i));
    if (raw) {
      try {
        return recordOf(JSON.parse(raw));
      } catch {
        /* One unreadable order must not block other saves. */
      }
    }
    return undefined;
  });
}

export function regrade(p: ScoreSummary, records: (number | undefined)[]) {
  const prior = p.stars;
  p.stars = records.reduce<number>((sum, best, i) => sum + rating(best, levels[i]), 0);
  // A milestone already paid under an earlier scale cannot pay a second time.
  p.starCredits = Math.max(p.starCredits ?? 0, Math.floor(prior / 10), Math.floor(p.stars / 10));
  p.scoreVersion = scoreVersion;
}
