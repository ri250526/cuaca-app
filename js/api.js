const CACHE_PREFIX = 'cuacaku_weather_cache_v1_';
const DEFAULT_TIMEOUT_MS = 12000;

async function fetchWithTimeout(url, { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException('Request timeout', 'TimeoutError')), timeoutMs);

  const onExternalAbort = () => controller.abort(signal.reason);
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw signal.reason || new DOMException('Aborted', 'AbortError');
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

function readCache(cacheKey) {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(cacheKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(cacheKey, payload) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(cacheKey, JSON.stringify(payload));
  } catch {
    // Ignore storage quota issues
  }
}

export async function searchCities(query, lang = 'id', { signal } = {}) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=7&language=${lang}&format=json`;
  const res = await fetchWithTimeout(url, { signal, timeoutMs: 8000 });
  if (!res.ok) throw new Error('Geocoding error');
  const json = await res.json();
  return (json.results || []).map((item) => ({
    id: `${item.latitude.toFixed(3)},${item.longitude.toFixed(3)}`,
    name: item.name,
    region: [item.admin1, item.country].filter(Boolean).join(', '),
    lat: item.latitude,
    lon: item.longitude,
    timezone: item.timezone || 'auto'
  }));
}

export async function reverseGeocode(lat, lon, lang = 'id') {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${lang}`;
    const res = await fetchWithTimeout(url, { timeoutMs: 8000 });
    if (!res.ok) throw new Error('Reverse geocode error');
    const json = await res.json();
    const cityName = json.city || json.locality || json.principalSubdivision || (lang === 'id' ? 'Lokasi Anda' : 'Your Location');
    const region = [json.principalSubdivision, json.countryName].filter(Boolean).join(', ');
    return {
      id: `${lat.toFixed(3)},${lon.toFixed(3)}`,
      name: cityName,
      region: region || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
      lat,
      lon,
      timezone: 'auto'
    };
  } catch {
    return {
      id: `${lat.toFixed(3)},${lon.toFixed(3)}`,
      name: lang === 'id' ? 'Lokasi Saat Ini' : 'Current Location',
      region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
      lat,
      lon,
      timezone: 'auto'
    };
  }
}

export async function fetchWeatherBundle(city, { signal } = {}) {
  const cacheKey = `${CACHE_PREFIX}${city.id}`;
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=temperature_2m,precipitation_probability,weather_code,is_day,uv_index,visibility` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=auto&forecast_days=7`;

  const airUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}` +
    `&current=us_aqi,pm10,pm2_5,ozone&timezone=auto`;

  try {
    const [forecastRes, airRes] = await Promise.all([
      fetchWithTimeout(forecastUrl, { signal }),
      fetchWithTimeout(airUrl, { signal, timeoutMs: 8000 }).catch(() => null)
    ]);

    if (!forecastRes.ok) {
      throw new Error(`HTTP ${forecastRes.status}`);
    }

    const forecast = await forecastRes.json();
    let air = null;
    if (airRes && airRes.ok) {
      air = await airRes.json();
    }

    const payload = {
      forecast,
      air,
      fetchedAt: Date.now(),
      fromCache: false
    };

    writeCache(cacheKey, payload);
    return payload;
  } catch (err) {
    if (signal?.aborted) {
      throw err;
    }
    const cached = readCache(cacheKey);
    if (cached) {
      return { ...cached, fromCache: true };
    }
    throw err;
  }
}
