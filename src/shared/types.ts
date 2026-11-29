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

export interface PlantSpotting {
  id: string;
  userId: string;
  username: string;
  floraId: string;
  floraName: string;
  variant: string;
  photoUrl?: string;
  notes: string;
  coords: {
    lat: number;
    lng: number;
    locationName?: string;
  };
  upvotes: number;
  hasUpvoted?: boolean;
  createdAt: string;
  sharedToReddit?: boolean;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  userId: string;
  username: string;
  text: string;
  attachment?: {
    type: 'spotting' | 'plant' | 'badge';
    title: string;
    photoUrl?: string;
  };
  createdAt: string;
}

export interface PlantClubGroup {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  inviteCode?: string;
  ownerId: string;
  ownerName: string;
  icon: string;
  membersCount: number;
  totalMetersWalked: number;
  totalSpeciesFound: number;
  isMember?: boolean;
}

export interface BotanicalCompetition {
  id: string;
  title: string;
  category: 'distance' | 'variant_hunt' | 'watering';
  description: string;
  targetMetric: string;
  endsInHours: number;
  rewardBadge: string;
  rewardXp: number;
  leaderboard: {
    rank: number;
    username: string;
    score: number;
    unit: string;
    isCurrentUser?: boolean;
  }[];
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
