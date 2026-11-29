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

export async function fetchRealWorldWeather(lat: number, lng: number): Promise<RealWorldWeather> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error('Weather API failed');
    const data = await res.json();

    const current = data.current;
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
  } catch (e) {
    // Graceful offline fallback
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
}
