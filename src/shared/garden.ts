/**
 * Port of core algorithmic logic from yuvanshankarm007/touch-grass-garden (garden.py).
 * Pure functions with zero side effects.
 */

export interface SeasonResult {
  name: string;
  system: string;
  seasonType: 'kharif' | 'rabi' | 'zaid' | 'wet' | 'dry' | 'spring' | 'summer' | 'autumn' | 'winter';
}

/**
 * Returns (season_name, system_name). Uses the Indian agricultural calendar
 * inside the subcontinent's bounding box (6 <= lat <= 37 and 68 <= lon <= 98),
 * otherwise four seasons by hemisphere or tropical wet/dry.
 */
export function getSeasonForLocation(lat: number, lon: number, date: Date = new Date()): SeasonResult {
  const m = date.getMonth() + 1; // 1 to 12

  // Indian Subcontinent bounding box (direct port from garden.py line 139)
  if (lat >= 6 && lat <= 37 && lon >= 68 && lon <= 98) {
    if (m >= 6 && m <= 10) {
      return { name: 'Kharif (Monsoon Crop Season)', system: 'Indian Agricultural Calendar', seasonType: 'kharif' };
    }
    if (m >= 11 || m <= 3) {
      return { name: 'Rabi (Cool Crop Season)', system: 'Indian Agricultural Calendar', seasonType: 'rabi' };
    }
    return { name: 'Zaid (Hot Dry Summer)', system: 'Indian Agricultural Calendar', seasonType: 'zaid' };
  }

  // Tropical wet/dry
  if (Math.abs(lat) < 23.5) {
    const isWet = [5, 6, 7, 8, 9, 10].includes(m);
    return {
      name: isWet ? 'Wet Season' : 'Dry Season',
      system: 'Tropical Wet/Dry',
      seasonType: isWet ? 'wet' : 'dry'
    };
  }

  // Four seasons
  const northern: Array<'winter' | 'spring' | 'summer' | 'autumn'> = [
    'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
    'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'
  ];
  let s = northern[m - 1];
  if (lat < 0) {
    const flip = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' } as const;
    s = flip[s];
  }

  const capitalized = s.charAt(0).toUpperCase() + s.slice(1);
  return { name: capitalized, system: 'Four Seasons', seasonType: s };
}

/**
 * Calculates consecutive days with at least one outdoor check-in ending today or yesterday.
 * Port of outdoor_streak from garden.py line 193.
 */
export function calculateStreak(checkinDateStrings: string[], todayStr: string): number {
  if (!checkinDateStrings || checkinDateStrings.length === 0) return 0;
  const days = new Set(checkinDateStrings);

  const today = new Date(todayStr);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let d = days.has(todayStr) ? today : (days.has(yesterdayStr) ? yesterday : null);
  if (!d) return 0;

  let streak = 0;
  while (d && days.has(d.toISOString().split('T')[0])) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/**
 * Calculates badges based on total outdoor check-ins and dex count.
 * Port of badges() from garden.py line 226 + game additions.
 */
export function calculateBadges(totalCheckins: number, streak: number, dexCount: number): string[] {
  const earned: string[] = [];
  if (totalCheckins >= 1) earned.push('First Steps Outside 🌱');
  if (totalCheckins >= 3) earned.push('3 Days Outside 🌿');
  if (streak >= 7) earned.push('A Week Touching Grass 🔥');
  if (streak >= 30) earned.push('30-Day Grass Master 🏆');
  if (dexCount >= 5) earned.push('Amateur Botanist 📖');
  if (dexCount >= 15) earned.push('PlantDex Champion ⭐');
  return earned;
}

export function getSproutEvolution(xp: number): {
  level: number;
  form: 'Seed' | 'Sprout' | 'Seedling' | 'Bud' | 'Subreddit Blossom';
  nextLevelXp: number;
  progressPercent: number;
} {
  const level = Math.floor(xp / 100) + 1;
  const xpInCurrentLevel = xp % 100;
  const progressPercent = Math.min(100, Math.round((xpInCurrentLevel / 100) * 100));

  let form: 'Seed' | 'Sprout' | 'Seedling' | 'Bud' | 'Subreddit Blossom' = 'Seed';
  if (level >= 10) form = 'Subreddit Blossom';
  else if (level >= 6) form = 'Bud';
  else if (level >= 3) form = 'Seedling';
  else if (level >= 2) form = 'Sprout';

  return {
    level,
    form,
    nextLevelXp: 100 - xpInCurrentLevel,
    progressPercent
  };
}
