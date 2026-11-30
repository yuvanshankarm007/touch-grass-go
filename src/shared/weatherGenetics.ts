import { Flora, GardenPlant } from './types';
import { DelugeVariantType } from './variants';

export interface WeatherPerks {
  variantMultipliers: Record<DelugeVariantType, number>;
  hatchSpeedMultiplier: number;
  freeRainWatering: boolean;
  biomeBoostName: string;
  loreDescription: string;
}

export interface HybridOffspringResult {
  name: string;
  scientificName: string;
  parentAName: string;
  parentBName: string;
  color: string;
  variant: DelugeVariantType;
  traits: string[];
  rarity: 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
  perk: string;
  weatherMutation?: string;
}

/**
 * Calculates environmental variant multipliers and hatching speed based on real-time microclimate.
 */
export function getWeatherPerks(condition: string, tempC: number, humidity: number, isDay: boolean): WeatherPerks {
  const isRain = condition === 'Rainy';
  const isNight = !isDay || condition === 'Night';
  const isSunny = isDay && (condition === 'Sunny' || tempC >= 27);

  if (isRain) {
    return {
      variantMultipliers: {
        Normal: 0.7,
        Variegated: 1.8,
        Chrome: 0.6,
        Shadow: 1.5,
        Mirage: 2.2
      },
      hatchSpeedMultiplier: 1.8,
      freeRainWatering: true,
      biomeBoostName: 'Monsoon Mist Surge',
      loreDescription: 'Rainfall hyper-activates spore germination (+80% hatch speed) and doubles Mirage apparition chance.'
    };
  }

  if (isNight) {
    return {
      variantMultipliers: {
        Normal: 0.6,
        Variegated: 1.2,
        Chrome: 0.8,
        Shadow: 2.8,
        Mirage: 2.5
      },
      hatchSpeedMultiplier: 1.2,
      freeRainWatering: false,
      biomeBoostName: 'Lunar Bioluminescence',
      loreDescription: 'Moonlight triggers nocturnal chloroplast excitation (+180% Shadow & Mirage spawn rates).'
    };
  }

  if (isSunny) {
    return {
      variantMultipliers: {
        Normal: 0.8,
        Variegated: 1.5,
        Chrome: 2.6,
        Shadow: 0.5,
        Mirage: 1.2
      },
      hatchSpeedMultiplier: 1.1,
      freeRainWatering: false,
      biomeBoostName: 'Solar Flare Pigmentation',
      loreDescription: 'High UV exposure triggers crystalline cuticle reflections (+160% Metallic Chrome variant boost).'
    };
  }

  // Temperate / Overcast
  return {
    variantMultipliers: {
      Normal: 1.0,
      Variegated: 1.3,
      Chrome: 1.1,
      Shadow: 1.1,
      Mirage: 1.1
    },
    hatchSpeedMultiplier: 1.0,
    freeRainWatering: false,
    biomeBoostName: 'Temperate Canopy Equilibrium',
    loreDescription: 'Balanced ambient conditions: optimal steady chlorophyll development across all biomes.'
  };
}

/**
 * Mendelian hybridization algorithm: combines two parent genomes and rolls for climate-influenced mutations.
 */
export function calculateHybridOffspring(
  parentA: Flora,
  parentB: Flora,
  weatherCondition: string = 'Sunny',
  isDay: boolean = true
): HybridOffspringResult {
  const parentAFamily = parentA.name.split(' ')[0];
  const parentBLast = parentB.name.split(' ').slice(-1)[0];
  const hybridName = `${parentAFamily} ${parentBLast} Hybrid`;

  const genus = parentA.scientificName.split(' ')[0];
  const species = parentB.scientificName.split(' ')[1] || 'hybridus';
  const scientificName = `${genus} × ${species}`;

  // Blend dominant color
  const blendedColor = Math.random() > 0.5 ? parentA.color : parentB.color;

  // Determine variant based on weather condition
  let variant: DelugeVariantType = 'Variegated';
  let weatherMutation: string | undefined;
  let rarity: 'Rare' | 'Epic' | 'Legendary' | 'Mythic' = 'Legendary';

  const roll = Math.random();

  if (!isDay || weatherCondition === 'Night') {
    if (roll < 0.45) {
      variant = 'Shadow';
      weatherMutation = '🌙 Lunar Photoperiod Mutation: Nocturnal Bioluminescence';
      rarity = 'Mythic';
    } else if (roll < 0.75) {
      variant = 'Mirage';
      weatherMutation = '✨ Starlit Mirage Aura: Transparent Leaf Epidermis';
      rarity = 'Mythic';
    }
  } else if (weatherCondition === 'Rainy') {
    if (roll < 0.4) {
      variant = 'Mirage';
      weatherMutation = '🌧️ Raindrop Lens Crystal: High Humidity Guttation';
      rarity = 'Mythic';
    } else {
      variant = 'Variegated';
      weatherMutation = '💧 Hydration Pigment Swell';
      rarity = 'Epic';
    }
  } else if (weatherCondition === 'Sunny' && roll < 0.4) {
    variant = 'Chrome';
    weatherMutation = '☀️ Solar Flare Pigmentation: Crystalline Metallic Sheen';
    rarity = 'Mythic';
  }

  const traits = [
    `Dominant Trait: ${parentA.category} Photoperiod Resistance`,
    `Recessive Trait: ${parentB.sun} Tolerance`,
    `Hydration Resilience: Watering needed every ${Math.round((parentA.waterEveryDays + parentB.waterEveryDays) / 2)} days`
  ];

  if (weatherMutation) {
    traits.unshift(weatherMutation);
  }

  return {
    name: hybridName,
    scientificName,
    parentAName: parentA.name,
    parentBName: parentB.name,
    color: blendedColor,
    variant,
    traits,
    rarity,
    perk: rarity === 'Mythic'
      ? '+150% Growth Speed & Radiates Daily Snoo Sprout XP'
      : '+100% Growth Speed & Immune to Drought',
    weatherMutation
  };
}
