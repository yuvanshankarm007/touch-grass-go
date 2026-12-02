export interface RealWorldWeather {
  temperatureC: number;
  humidityPercent: number;
  isDay: boolean;
  condition: 'Sunny' | 'Rainy' | 'Cloudy' | 'Night' | 'Overcast';
  icon: string;
  perkDescription: string;
  isFreeRainWatering: boolean;
  moistureBonusMultiplier: number;
  shadowBonusMultiplier: number;
  chromeBonusMultiplier: number;
}

/**
 * Normalizes an Open-Meteo `current` payload into Touch Grass GO microclimate perks.
 */
export function buildWeatherFromOpenMeteo(data: any): RealWorldWeather {
  const current = data?.current;
  if (!current) {
    return getFallbackWeather();
  }

  const temp = Math.round(current.temperature_2m);
  const humidity = Math.round(current.relative_humidity_2m);
  const isDay = current.is_day === 1;
  const precip = current.precipitation || 0;
  const code = current.weather_code || 0;

  const isRain = precip > 0.1 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82);

  if (isRain) {
    return {
      temperatureC: temp,
      humidityPercent: humidity,
      isDay,
      condition: 'Rainy',
      icon: '🌧️',
      perkDescription: 'Natural Rainfall: Free Garden Watering + 3x Moisture Plant Spawns!',
      isFreeRainWatering: true,
      moistureBonusMultiplier: 3.0,
      shadowBonusMultiplier: 1.2,
      chromeBonusMultiplier: 0.5
    };
  }

  if (!isDay) {
    return {
      temperatureC: temp,
      humidityPercent: humidity,
      isDay,
      condition: 'Night',
      icon: '🌕',
      perkDescription: 'Lunar Moonlight: 2.5x Shadow & Mirage Variant Spawn Boost!',
      isFreeRainWatering: false,
      moistureBonusMultiplier: 1.0,
      shadowBonusMultiplier: 2.5,
      chromeBonusMultiplier: 1.0
    };
  }

  if (temp >= 28 || code === 0) {
    return {
      temperatureC: temp,
      humidityPercent: humidity,
      isDay,
      condition: 'Sunny',
      icon: '☀️',
      perkDescription: 'Intense Sunlight: +100% Succulent Growth + 2x Metallic Chrome Spawns!',
      isFreeRainWatering: false,
      moistureBonusMultiplier: 0.8,
      shadowBonusMultiplier: 0.8,
      chromeBonusMultiplier: 2.0
    };
  }

  return {
    temperatureC: temp,
    humidityPercent: humidity,
    isDay,
    condition: 'Overcast',
    icon: '⛅',
    perkDescription: 'Optimal Ambient Climate: Balanced Growth across all Biomes.',
    isFreeRainWatering: false,
    moistureBonusMultiplier: 1.2,
    shadowBonusMultiplier: 1.2,
    chromeBonusMultiplier: 1.2
  };
}

/**
 * Deterministic time-of-day microclimate fallback when offline or blocked.
 */
export function getFallbackWeather(): RealWorldWeather {
  const hour = new Date().getHours();
  const isDaytime = hour >= 6 && hour < 19;
  return {
    temperatureC: 24,
    humidityPercent: 65,
    isDay: isDaytime,
    condition: isDaytime ? 'Sunny' : 'Night',
    icon: isDaytime ? '☀️' : '🌕',
    perkDescription: isDaytime
      ? 'Temperate Sunlight: Balanced botanical growth.'
      : 'Starlit Canopy: Bioluminescent plants awakening.',
    isFreeRainWatering: false,
    moistureBonusMultiplier: 1.0,
    shadowBonusMultiplier: isDaytime ? 1.0 : 2.0,
    chromeBonusMultiplier: 1.0
  };
}
