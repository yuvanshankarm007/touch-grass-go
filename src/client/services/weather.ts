import { RealWorldWeather, getFallbackWeather } from '../../shared/weatherParser';

export type { RealWorldWeather };

/**
 * Fetches weather through our Devvit `/api/weather` proxy so client webviews
 * stay 100% compliant with Reddit Devvit CSP isolation.
 */
export async function fetchRealWorldWeather(lat: number, lng: number): Promise<RealWorldWeather> {
  try {
    const url = `/api/weather?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`Weather proxy status ${res.status}`);
    const data = await res.json();
    if (data?.weather) {
      return data.weather as RealWorldWeather;
    }
    throw new Error('Missing weather payload');
  } catch (err) {
    console.warn('Weather proxy unavailable, using local time-of-day fallback:', err);
    return getFallbackWeather();
  }
}
