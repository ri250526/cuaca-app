import {
  TRANSLATIONS,
  getWeatherInfo,
  getWindDirectionLabel,
  getAqiStatus,
  getUvStatus,
  getSmartAdvice
} from './i18n.js';
import { renderWeatherIcon } from './icons.js';
import { searchCities, reverseGeocode, fetchWeatherBundle } from './api.js';
import { renderHourlyChart } from './chart.js';
import { WeatherParticles } from './particles.js';

const DEFAULT_CITIES = [
  { id: '-6.200,106.817', name: 'Jakarta', region: 'DKI Jakarta, Indonesia', lat: -6.2, lon: 106.8167, timezone: 'Asia/Jakarta' },
  { id: '-6.917,107.619', name: 'Bandung', region: 'Jawa Barat, Indonesia', lat: -6.9175, lon: 107.6191, timezone: 'Asia/Jakarta' },
  { id: '-7.257,112.752', name: 'Surabaya', region: 'Jawa Timur, Indonesia', lat: -7.2575, lon: 112.7521, timezone: 'Asia/Jakarta' },
  { id: '-7.796,110.369', name: 'Yogyakarta', region: 'DI Yogyakarta, Indonesia', lat: -7.7956, lon: 110.3695, timezone: 'Asia/Jakarta' },
  { id: '-8.670,115.213', name: 'Denpasar', region: 'Bali, Indonesia', lat: -8.6705, lon: 115.2126, timezone: 'Asia/Makassar' }
];

const STORAGE_FAVS = 'cuacaku_favorites_v1';
const STORAGE_PREFS = 'cuacaku_prefs_v1';

const state = {
  lang: 'id',
  unit: 'c',
  chartMode: 'temp',
  currentCity: DEFAULT_CITIES[0],
  favorites: [],
  cityTemps: {},
  weatherData: null,
  deferredPrompt: null,
  expandedDayIndex: null
};

const el = {
  citySearch: document.getElementById('city-search'),
  searchResults: document.getElementById('search-results'),
  savedCitiesList: document.getElementById('saved-cities-list'),
  statusBanner: document.getElementById('status-banner'),
  cityName: document.getElementById('city-name'),
  cityRegion: document.getElementById('city-region'),
  localTime: document.getElementById('local-time'),
  btnFavorite: document.getElementById('btn-favorite'),
  btnRefresh: document.getElementById('btn-refresh'),
  btnLocate: document.getElementById('btn-locate'),
  connectionPill: document.getElementById('connection-pill'),
  connectionText: document.getElementById('connection-text'),
  heroIcon: document.getElementById('hero-icon'),
  currentTemp: document.getElementById('current-temp'),
  currentCondition: document.getElementById('current-condition'),
  feelsLike: document.getElementById('feels-like'),
  tempHighLow: document.getElementById('temp-high-low'),
  qsHumidity: document.getElementById('qs-humidity'),
  qsWind: document.getElementById('qs-wind'),
  qsPrecip: document.getElementById('qs-precip'),
  qsUv: document.getElementById('qs-uv'),
  adviceText: document.getElementById('advice-text'),
  hourlyChart: document.getElementById('hourly-chart'),
  chartTooltip: document.getElementById('chart-tooltip'),
  hourlyStrip: document.getElementById('hourly-strip'),
  dailyList: document.getElementById('daily-list'),
  aqiBadge: document.getElementById('aqi-badge'),
  aqiValue: document.getElementById('aqi-value'),
  aqiBar: document.getElementById('aqi-bar'),
  pm25Val: document.getElementById('pm25-val'),
  pm10Val: document.getElementById('pm10-val'),
  o3Val: document.getElementById('o3-val'),
  windDirLabel: document.getElementById('wind-dir-label'),
  compassNeedle: document.getElementById('compass-needle'),
  windSpeedVal: document.getElementById('wind-speed-val'),
  windGustVal: document.getElementById('wind-gust-val'),
  uvBadge: document.getElementById('uv-badge'),
  uvValue: document.getElementById('uv-value'),
  uvDesc: document.getElementById('uv-desc'),
  uvBar: document.getElementById('uv-bar'),
  visibilityVal: document.getElementById('visibility-val'),
  cloudVal: document.getElementById('cloud-val'),
  pressureVal: document.getElementById('pressure-val'),
  sunArcProgress: document.getElementById('sun-arc-progress'),
  sunMarker: document.getElementById('sun-marker'),
  sunriseVal: document.getElementById('sunrise-val'),
  sunsetVal: document.getElementById('sunset-val'),
  lastUpdated: document.getElementById('last-updated'),
  installModal: document.getElementById('install-modal'),
  btnInstallPwa: document.getElementById('btn-install-pwa')
};

const particles = new WeatherParticles(document.getElementById('weather-particles'));

function t(key) {
  return TRANSLATIONS[state.lang][key] || key;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getWindUnit() {
  return state.lang === 'id' ? 'km/j' : 'km/h';
}

function formatTemp(celsius) {
  if (celsius == null || Number.isNaN(celsius)) return '--';
  const val = state.unit === 'f' ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(val);
}

function loadPreferences() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || '{}');
    if (prefs.lang === 'id' || prefs.lang === 'en') state.lang = prefs.lang;
    if (prefs.unit === 'c' || prefs.unit === 'f') state.unit = prefs.unit;
    if (prefs.lastCity?.lat && prefs.lastCity?.lon) state.currentCity = prefs.lastCity;

    const favs = JSON.parse(localStorage.getItem(STORAGE_FAVS) || 'null');
    state.favorites = Array.isArray(favs) && favs.length ? favs : [...DEFAULT_CITIES];
  } catch {
    state.favorites = [...DEFAULT_CITIES];
  }
}

function savePreferences() {
  try {
    localStorage.setItem(STORAGE_PREFS, JSON.stringify({
      lang: state.lang,
      unit: state.unit,
      lastCity: state.currentCity
    }));
    localStorage.setItem(STORAGE_FAVS, JSON.stringify(state.favorites));
  } catch {
    // Ignore storage errors
  }
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (TRANSLATIONS[state.lang][key]) {
      node.textContent = TRANSLATIONS[state.lang][key];
    }
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    if (TRANSLATIONS[state.lang][key]) {
      node.placeholder = TRANSLATIONS[state.lang][key];
    }
  });

  document.getElementById('unit-c').classList.toggle('active', state.unit === 'c');
  document.getElementById('unit-f').classList.toggle('active', state.unit === 'f');
  document.getElementById('lang-id').classList.toggle('active', state.lang === 'id');
  document.getElementById('lang-en').classList.toggle('active', state.lang === 'en');
}

function showBanner(message) {
  if (!message) {
    el.statusBanner.classList.add('hidden');
    el.statusBanner.textContent = '';
    return;
  }
  el.statusBanner.textContent = message;
  el.statusBanner.classList.remove('hidden');
}

function isCityFavorited(city) {
  return state.favorites.some((f) => f.id === city.id);
}

function renderSavedCities() {
  el.savedCitiesList.innerHTML = '';
  state.favorites.forEach((city) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `city-pill${city.id === state.currentCity.id ? ' active' : ''}`;
    const cachedTemp = state.cityTemps[city.id];
    const tempMarkup = cachedTemp != null ? `<span class="city-pill-temp">${formatTemp(cachedTemp)}°</span>` : '';
    btn.innerHTML = `<span>${escapeHtml(city.name)}</span>${tempMarkup}`;
    btn.addEventListener('click', () => selectCity(city));
    el.savedCitiesList.appendChild(btn);
  });
}

function updateClock(timezone) {
  try {
    const now = new Date();
    const locale = state.lang === 'id' ? 'id-ID' : 'en-US';
    const formatted = new Intl.DateTimeFormat(locale, {
      timeZone: timezone || undefined,
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(now);
    el.localTime.textContent = formatted;
  } catch {
    el.localTime.textContent = new Date().toLocaleTimeString();
  }
}

function extractNext24Hours(hourly, currentTimeStr) {
  const times = hourly.time || [];
  let startIdx = times.findIndex((ts) => ts >= currentTimeStr.slice(0, 13));
  if (startIdx < 0) startIdx = 0;

  const slice = [];
  for (let i = startIdx; i < Math.min(times.length, startIdx + 24); i++) {
    slice.push({
      time: times[i],
      label: i === startIdx ? t('now') : times[i].slice(11, 16),
      temp: hourly.temperature_2m[i],
      rainProb: hourly.precipitation_probability?.[i] ?? 0,
      code: hourly.weather_code?.[i] ?? 0,
      isDay: hourly.is_day?.[i] ?? 1,
      uv: hourly.uv_index?.[i] ?? 0,
      visibility: hourly.visibility?.[i] ?? 10000
    });
  }
  return slice;
}

function renderWeather() {
  if (!state.weatherData) return;
  const { forecast, air, fetchedAt, fromCache } = state.weatherData;
  const cur = forecast.current;
  const daily = forecast.daily;
  const hourly24 = extractNext24Hours(forecast.hourly, cur.time);

  state.cityTemps[state.currentCity.id] = cur.temperature_2m;
  renderSavedCities();

  const info = getWeatherInfo(cur.weather_code, cur.is_day, state.lang);
  document.body.setAttribute('data-theme', info.theme);
  particles.setMode(info.theme);

  // Header & Hero
  el.cityName.textContent = state.currentCity.name;
  el.cityRegion.textContent = state.currentCity.region || `${state.currentCity.lat.toFixed(2)}, ${state.currentCity.lon.toFixed(2)}`;
  updateClock(forecast.timezone);

  el.btnFavorite.classList.toggle('favorited', isCityFavorited(state.currentCity));
  el.connectionPill.classList.toggle('offline', fromCache || !navigator.onLine);
  el.connectionText.textContent = fromCache ? t('cached') : t('live');

  el.heroIcon.innerHTML = renderWeatherIcon(info.icon);
  el.currentTemp.textContent = `${formatTemp(cur.temperature_2m)}°`;
  el.currentCondition.textContent = info.label;
  el.feelsLike.textContent = `${t('feelsLike')} ${formatTemp(cur.apparent_temperature)}°`;
  el.tempHighLow.textContent = `${state.lang === 'id' ? 'T' : 'H'}: ${formatTemp(daily.temperature_2m_max[0])}° / ${state.lang === 'id' ? 'R' : 'L'}: ${formatTemp(daily.temperature_2m_min[0])}°`;

  const currentUv = hourly24[0]?.uv ?? daily.uv_index_max?.[0] ?? 0;
  const currentRainProb = hourly24[0]?.rainProb ?? daily.precipitation_probability_max?.[0] ?? 0;

  el.qsHumidity.textContent = `${Math.round(cur.relative_humidity_2m ?? 0)}%`;
  el.qsWind.textContent = `${Math.round(cur.wind_speed_10m ?? 0)} ${getWindUnit()}`;
  el.qsPrecip.textContent = `${Math.round(currentRainProb)}%`;
  el.qsUv.textContent = currentUv.toFixed(1);

  el.adviceText.textContent = getSmartAdvice(forecast, state.lang, hourly24);

  // Hourly Chart & Strip
  renderHourlyChart({
    svg: el.hourlyChart,
    tooltip: el.chartTooltip,
    hours: hourly24,
    mode: state.chartMode,
    unit: state.unit,
    formatTemp,
    lang: state.lang
  });

  el.hourlyStrip.innerHTML = hourly24
    .map((h, idx) => {
      const hInfo = getWeatherInfo(h.code, h.isDay, state.lang);
      return `
        <div class="hour-item${idx === 0 ? ' now' : ''}">
          <span class="hour-time">${h.label}</span>
          <div class="hour-icon">${renderWeatherIcon(hInfo.icon)}</div>
          <span class="hour-temp">${formatTemp(h.temp)}°</span>
          <span class="hour-rain">💧 ${Math.round(h.rainProb)}%</span>
        </div>
      `;
    })
    .join('');

  // Air Quality
  const aqiCur = air?.current;
  const aqiNum = aqiCur?.us_aqi;
  const aqiStatus = getAqiStatus(aqiNum, state.lang);
  el.aqiValue.textContent = aqiNum != null ? Math.round(aqiNum) : '--';
  el.aqiBadge.textContent = aqiStatus.label;
  el.aqiBadge.className = `status-chip ${aqiStatus.cls}`;
  el.aqiBar.style.width = `${Math.min(100, ((aqiNum || 0) / 200) * 100)}%`;
  el.pm25Val.textContent = aqiCur?.pm2_5 != null ? `${aqiCur.pm2_5.toFixed(1)}` : '--';
  el.pm10Val.textContent = aqiCur?.pm10 != null ? `${aqiCur.pm10.toFixed(1)}` : '--';
  el.o3Val.textContent = aqiCur?.ozone != null ? `${Math.round(aqiCur.ozone)}` : '--';

  // Wind
  const windDeg = cur.wind_direction_10m ?? 0;
  el.windDirLabel.textContent = getWindDirectionLabel(windDeg, state.lang);
  el.compassNeedle.style.transform = `rotate(${windDeg}deg)`;
  el.windSpeedVal.textContent = `${Math.round(cur.wind_speed_10m ?? 0)} ${getWindUnit()}`;
  el.windGustVal.textContent = `${Math.round(cur.wind_gusts_10m ?? 0)} ${getWindUnit()}`;

  // UV & Visibility
  const uvStatus = getUvStatus(currentUv, state.lang);
  el.uvValue.textContent = currentUv.toFixed(1);
  el.uvDesc.textContent = uvStatus.desc;
  el.uvBadge.textContent = uvStatus.label;
  el.uvBadge.className = `status-chip ${uvStatus.cls}`;
  el.uvBar.style.width = `${Math.min(100, (currentUv / 12) * 100)}%`;

  const visKm = (hourly24[0]?.visibility ?? 10000) / 1000;
  el.visibilityVal.textContent = `${visKm.toFixed(1)} km`;
  el.cloudVal.textContent = `${Math.round(cur.cloud_cover ?? 0)}%`;

  // Sun Cycle & Pressure
  el.pressureVal.textContent = `${Math.round(cur.surface_pressure ?? 0)} hPa`;
  const sunriseStr = daily.sunrise?.[0]?.slice(11, 16) || '06:00';
  const sunsetStr = daily.sunset?.[0]?.slice(11, 16) || '18:00';
  el.sunriseVal.textContent = sunriseStr;
  el.sunsetVal.textContent = sunsetStr;

  updateSunArc(daily.sunrise?.[0], daily.sunset?.[0], cur.time);

  // 7-Day Forecast
  renderDailyList(daily);

  // Footer timestamp
  const locale = state.lang === 'id' ? 'id-ID' : 'en-US';
  el.lastUpdated.textContent = `${t('updatedAt')}: ${new Date(fetchedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`;
}

function updateSunArc(sunriseIso, sunsetIso, currentIso) {
  let progress = 0.5;
  if (sunriseIso && sunsetIso && currentIso) {
    const start = new Date(sunriseIso).getTime();
    const end = new Date(sunsetIso).getTime();
    const now = new Date(currentIso).getTime();
    if (end > start) {
      progress = Math.max(0, Math.min(1, (now - start) / (end - start)));
    }
  }
  const arcLen = 283;
  el.sunArcProgress.setAttribute('stroke-dashoffset', String(arcLen * (1 - progress)));

  const angle = Math.PI * (1 - progress);
  const cx = 110 + 90 * Math.cos(angle);
  const cy = 100 - 90 * Math.sin(angle);
  el.sunMarker.setAttribute('cx', cx.toFixed(1));
  el.sunMarker.setAttribute('cy', cy.toFixed(1));
}

function renderDailyList(daily) {
  const globalMin = Math.min(...daily.temperature_2m_min);
  const globalMax = Math.max(...daily.temperature_2m_max);
  const span = Math.max(1, globalMax - globalMin);
  const locale = state.lang === 'id' ? 'id-ID' : 'en-US';

  el.dailyList.innerHTML = '';
  daily.time.forEach((dateStr, idx) => {
    const min = daily.temperature_2m_min[idx];
    const max = daily.temperature_2m_max[idx];
    const code = daily.weather_code[idx];
    const rainProb = daily.precipitation_probability_max?.[idx] ?? 0;
    const info = getWeatherInfo(code, 1, state.lang);

    const leftPct = ((min - globalMin) / span) * 100;
    const widthPct = Math.max(8, ((max - min) / span) * 100);

    const dayLabel =
      idx === 0
        ? t('today')
        : new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(`${dateStr}T12:00:00`));

    const item = document.createElement('div');
    item.className = 'daily-item';

    const expanded = state.expandedDayIndex === idx;
    const detailsHtml = expanded
      ? `<div class="daily-details">
          <div><span>${t('precipSum')}</span><strong>${(daily.precipitation_sum?.[idx] ?? 0).toFixed(1)} mm</strong></div>
          <div><span>${t('maxWind')}</span><strong>${Math.round(daily.wind_speed_10m_max?.[idx] ?? 0)} ${getWindUnit()}</strong></div>
          <div><span>${t('uvMax')}</span><strong>${(daily.uv_index_max?.[idx] ?? 0).toFixed(1)}</strong></div>
        </div>`
      : '';

    item.innerHTML = `
      <button type="button" class="daily-row" aria-expanded="${expanded}">
        <span class="daily-day">${dayLabel}</span>
        <div class="daily-icon">${renderWeatherIcon(info.icon)}</div>
        <span class="daily-rain">${rainProb > 0 ? `${Math.round(rainProb)}%` : ''}</span>
        <div class="daily-range">
          <span class="temp-min">${formatTemp(min)}°</span>
          <div class="range-bar-bg">
            <div class="range-bar-fill" style="left:${leftPct}%; width:${widthPct}%;"></div>
          </div>
          <span class="temp-max">${formatTemp(max)}°</span>
        </div>
      </button>
      ${detailsHtml}
    `;

    item.querySelector('.daily-row').addEventListener('click', () => {
      state.expandedDayIndex = state.expandedDayIndex === idx ? null : idx;
      renderDailyList(daily);
    });

    el.dailyList.appendChild(item);
  });
}

let activeWeatherController = null;

async function selectCity(city) {
  if (activeWeatherController) {
    activeWeatherController.abort();
  }
  const controller = new AbortController();
  activeWeatherController = controller;

  state.currentCity = city;
  state.expandedDayIndex = null;
  savePreferences();
  renderSavedCities();

  el.btnRefresh.classList.add('spinning');
  document.getElementById('dashboard').setAttribute('aria-busy', 'true');
  showBanner('');
  try {
    const bundle = await fetchWeatherBundle(city, { signal: controller.signal });
    if (controller.signal.aborted) return;
    state.weatherData = bundle;
    if (bundle.fromCache) {
      showBanner(t('offlineCached'));
    }
    renderWeather();
  } catch (err) {
    if (err.name === 'AbortError' || controller.signal.aborted) return;
    showBanner(`${state.lang === 'id' ? 'Gagal memuat cuaca:' : 'Failed to load weather:'} ${err.message}`);
  } finally {
    if (activeWeatherController === controller) {
      el.btnRefresh.classList.remove('spinning');
      document.getElementById('dashboard').setAttribute('aria-busy', 'false');
    }
  }
}

function toggleFavorite() {
  const exists = isCityFavorited(state.currentCity);
  if (exists) {
    if (state.favorites.length > 1) {
      state.favorites = state.favorites.filter((f) => f.id !== state.currentCity.id);
    }
  } else {
    state.favorites = [state.currentCity, ...state.favorites.slice(0, 9)];
  }
  savePreferences();
  el.btnFavorite.classList.toggle('favorited', isCityFavorited(state.currentCity));
  renderSavedCities();
}

function setupSearch() {
  let debounceTimer = null;
  let searchController = null;

  const hideDropdown = () => {
    el.searchResults.classList.add('hidden');
    el.citySearch.setAttribute('aria-expanded', 'false');
  };

  el.citySearch.addEventListener('input', () => {
    const q = el.citySearch.value.trim();
    clearTimeout(debounceTimer);
    if (searchController) {
      searchController.abort();
      searchController = null;
    }
    if (q.length < 2) {
      hideDropdown();
      return;
    }

    debounceTimer = setTimeout(async () => {
      const controller = new AbortController();
      searchController = controller;
      el.searchResults.innerHTML = `<li class="search-item"><span class="search-item-sub">${t('searching')}</span></li>`;
      el.searchResults.classList.remove('hidden');
      el.citySearch.setAttribute('aria-expanded', 'true');

      try {
        const results = await searchCities(q, state.lang, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!results.length) {
          el.searchResults.innerHTML = `<li class="search-item"><span class="search-item-sub">${t('noResults')}</span></li>`;
          return;
        }
        el.searchResults.innerHTML = '';
        results.forEach((city) => {
          const li = document.createElement('li');
          li.className = 'search-item';
          li.role = 'option';
          li.innerHTML = `
            <div>
              <div class="search-item-main">${escapeHtml(city.name)}</div>
              <div class="search-item-sub">${escapeHtml(city.region) || '—'}</div>
            </div>
            <span class="search-item-coords">${city.lat.toFixed(2)}, ${city.lon.toFixed(2)}</span>
          `;
          li.addEventListener('click', () => {
            el.citySearch.value = '';
            hideDropdown();
            selectCity(city);
          });
          el.searchResults.appendChild(li);
        });
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        hideDropdown();
      }
    }, 280);
  });

  document.addEventListener('click', (e) => {
    if (!document.getElementById('search-wrapper').contains(e.target)) {
      hideDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== el.citySearch) {
      e.preventDefault();
      el.citySearch.focus();
    } else if (e.key === 'Escape') {
      hideDropdown();
      el.citySearch.blur();
    }
  });
}

function setupControls() {
  document.getElementById('unit-c').addEventListener('click', () => {
    state.unit = 'c';
    savePreferences();
    applyTranslations();
    renderWeather();
  });

  document.getElementById('unit-f').addEventListener('click', () => {
    state.unit = 'f';
    savePreferences();
    applyTranslations();
    renderWeather();
  });

  document.getElementById('lang-id').addEventListener('click', () => {
    state.lang = 'id';
    savePreferences();
    applyTranslations();
    renderWeather();
  });

  document.getElementById('lang-en').addEventListener('click', () => {
    state.lang = 'en';
    savePreferences();
    applyTranslations();
    renderWeather();
  });

  document.getElementById('chart-mode-temp').addEventListener('click', (e) => {
    state.chartMode = 'temp';
    e.target.classList.add('active');
    document.getElementById('chart-mode-rain').classList.remove('active');
    renderWeather();
  });

  document.getElementById('chart-mode-rain').addEventListener('click', (e) => {
    state.chartMode = 'rain';
    e.target.classList.add('active');
    document.getElementById('chart-mode-temp').classList.remove('active');
    renderWeather();
  });

  el.btnFavorite.addEventListener('click', toggleFavorite);
  el.btnRefresh.addEventListener('click', () => selectCity(state.currentCity));

  el.btnLocate.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showBanner(t('geoUnsupported'));
      return;
    }
    showBanner(t('locating'));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const city = await reverseGeocode(pos.coords.latitude, pos.coords.longitude, state.lang);
        showBanner('');
        selectCity(city);
      },
      () => {
        showBanner(t('geoDenied'));
      },
      { timeout: 8000 }
    );
  });
}

function setupPwa() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
  });

  const openGuideOrInstall = async () => {
    if (state.deferredPrompt) {
      state.deferredPrompt.prompt();
      await state.deferredPrompt.userChoice;
      state.deferredPrompt = null;
      return;
    }
    el.installModal.showModal();
  };

  el.btnInstallPwa.addEventListener('click', openGuideOrInstall);
  document.getElementById('btn-open-install-guide').addEventListener('click', () => el.installModal.showModal());
  document.getElementById('btn-close-modal').addEventListener('click', () => el.installModal.close());
  document.getElementById('btn-modal-ok').addEventListener('click', () => el.installModal.close());

  window.addEventListener('online', () => {
    showBanner('');
    selectCity(state.currentCity);
  });
  window.addEventListener('offline', () => {
    showBanner(t('offlineCached'));
    renderWeather();
  });
}

function init() {
  loadPreferences();
  applyTranslations();
  renderSavedCities();
  setupSearch();
  setupControls();
  setupPwa();
  selectCity(state.currentCity);
  setInterval(() => {
    if (state.weatherData?.forecast?.timezone) {
      updateClock(state.weatherData.forecast.timezone);
    }
  }, 30000);
}

init();
