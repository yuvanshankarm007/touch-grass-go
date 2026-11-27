/**
 * Pure deterministic hash functions for daily game challenges.
 * Guarantees that every player across all subreddits gets the exact same daily seed
 * on any given calendar date without requiring scheduled cron jobs.
 */

export function getDailySeed(dateStr: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

export function getDailyPlantIndex(dateStr: string, totalPlants: number): number {
  if (totalPlants <= 0) return 0;
  const seed = getDailySeed(dateStr);
  return seed % totalPlants;
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}
