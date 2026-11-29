export type FloraRarity = 'Common' | 'Uncommon' | 'Rare' | 'Legendary';
export type FloraCategory = 'Vegetable' | 'Herb' | 'Houseplant' | 'Succulent' | 'Carnivorous' | 'Exotic';

export interface CropProblem {
  sign: string;
  action: string;
}

export interface GrowthStage {
  name: string;
  at: number; // percentage fraction of days_to_harvest (0.0 to 1.0)
  description?: string;
}

export interface Flora {
  id: string;
  name: string;
  scientificName: string;
  category: FloraCategory;
  rarity: FloraRarity;
  template: 'fruiting' | 'leafy' | 'root' | 'flower' | 'foliage';
  daysToHarvest: number;
  sun: string;
  water: string;
  soil: string;
  method: string;
  tempMin: number;
  tempMax: number;
  waterEveryDays: number;
  redditLore: string;
  icon: string;
  silhouetteSvgPath: string;
  color: string;
  stages: GrowthStage[];
  problems: CropProblem[];
}

export interface PlantPhotoLog {
  id: string;
  date: string;
  photoUrl: string;
  stageName: string;
  note?: string;
}

export interface GardenPlant {
  id: string;
  cropId: string;
  nickname: string;
  sownDate: string; // YYYY-MM-DD
  currentStageIndex: number;
  lastWateredDate: string; // YYYY-MM-DD
  photoHistory: PlantPhotoLog[];
  variant?: string;
  geotag?: {
    lat: number;
    lng: number;
    locationName?: string;
    distanceWalkedMeters?: number;
  };
}

export interface UserGameState {
  userId: string;
  username: string;
  dexUnlocked: string[];
  streakCount: number;
  lastCheckinDate: string | null;
  totalCheckins: number;
  metersWalked?: number;
  incubator?: {
    seedFloraId: string;
    targetMeters: number;
    currentMeters: number;
    isHatched: boolean;
  };
  sprout: {
    nickname: string;
    level: number;
    xp: number;
    form: 'Seed' | 'Sprout' | 'Seedling' | 'Bud' | 'Subreddit Blossom';
  };
  badges: string[];
  garden: GardenPlant[];
}

export interface CommunityGreenhouseState {
  postId: string;
  date: string;
  waterCurrent: number;
  waterGoal: number;
  hasHarvestedToday: boolean;
  userHasWateredToday: boolean;
  recentContributors: string[];
}

export interface DailyChallenge {
  date: string;
  floraId: string;
  silhouetteSvgPath: string;
  hints: {
    category: string;
    sunlight: string;
    waterFrequency: string;
    temperatureRange: string;
    funClue: string;
  };
  hasSolvedToday: boolean;
}
