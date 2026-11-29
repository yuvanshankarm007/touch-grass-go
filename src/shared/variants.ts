import { Flora, FloraRarity } from './types';

export type DelugeVariantType = 'Normal' | 'Variegated' | 'Chrome' | 'Shadow' | 'Mirage';

export interface PlantVariant {
  type: DelugeVariantType;
  label: string;
  badgeClass: string;
  statBonus: string;
  glowColor: string;
}

export const DELUGE_VARIANTS: Record<DelugeVariantType, PlantVariant> = {
  Normal: {
    type: 'Normal',
    label: 'Standard',
    badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-700',
    statBonus: '+0% XP',
    glowColor: '#10b981'
  },
  Variegated: {
    type: 'Variegated',
    label: 'Variegated ✨',
    badgeClass: 'bg-amber-950 text-amber-300 border-amber-500 animate-pulse',
    statBonus: '+50% XP & Double Water Power',
    glowColor: '#f59e0b'
  },
  Chrome: {
    type: 'Chrome',
    label: 'Metallic Chrome 🛡️',
    badgeClass: 'bg-slate-900 text-cyan-200 border-cyan-400',
    statBonus: '+100% Drought Resistance (Never Withers)',
    glowColor: '#38bdf8'
  },
  Shadow: {
    type: 'Shadow',
    label: 'Bioluminescent Shadow 🌑',
    badgeClass: 'bg-purple-950 text-purple-300 border-purple-500 shadow-purple-500/50',
    statBonus: '+75% Night Growth Speed',
    glowColor: '#a855f7'
  },
  Mirage: {
    type: 'Mirage',
    label: 'Spectral Mirage 🔮',
    badgeClass: 'bg-fuchsia-950 text-fuchsia-200 border-fuchsia-400',
    statBonus: 'Triple Subreddit Canopy Water Droplets',
    glowColor: '#ec4899'
  }
};

/**
 * Rolls for DelugeRPG style variant on encounter:
 * 75% Normal, 15% Variegated, 6% Chrome, 3% Shadow, 1% Mirage!
 */
export function rollDelugeVariant(): DelugeVariantType {
  const roll = Math.random() * 100;
  if (roll < 1) return 'Mirage';
  if (roll < 4) return 'Shadow';
  if (roll < 10) return 'Chrome';
  if (roll < 25) return 'Variegated';
  return 'Normal';
}
