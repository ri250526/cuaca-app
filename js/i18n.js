export const TRANSLATIONS = {
  id: {
    brandSub: 'Prakiraan Cuaca Real-Time',
    searchPlaceholder: 'Cari kota (mis. Jakarta, Bandung, Tokyo)...',
    myLocation: 'Lokasi Saya',
    installApp: 'Pasang App',
    savedCities: 'Kota Favorit:',
    humidity: 'Kelembapan',
    wind: 'Angin',
    rainChance: 'Peluang Hujan',
    uvIndex: 'Indeks UV',
    tipLabel: 'Rekomendasi',
    hourlyTitle: 'Prakiraan 24 Jam',
    hourlySub: 'Arahkan kursor atau sentuh grafik untuk detail tiap jam',
    temperature: 'Suhu',
    rain: 'Hujan',
    airQuality: 'Kualitas Udara (AQI)',
    windDetail: 'Angin & Arah',
    speed: 'Kecepatan',
    gusts: 'Hembusan',
    uvTitle: 'Indeks UV & Jarak Pandang',
    visibility: 'Jarak Pandang',
    cloudCover: 'Tutupan Awan',
    sunPressure: 'Matahari & Tekanan',
    sunrise: 'Terbit',
    sunset: 'Terbenam',
    dailyTitle: 'Prakiraan 7 Hari',
    dailySub: 'Klik hari untuk melihat detail',
    pwaTitle: 'Akses Lebih Cepat sebagai Aplikasi',
    pwaDesc: 'CuacaKu mendukung Progressive Web App (PWA) dengan cache offline agar tetap bisa dibuka kapan saja.',
    pwaGuideBtn: 'Cara Pasang di HP & Desktop',
    dataSource: 'Sumber data real-time:',
    installModalTitle: 'Pasang Aplikasi CuacaKu (PWA)',
    installModalIntro: 'Anda dapat memasang CuacaKu sebagai aplikasi mandiri di perangkat Anda tanpa perlu mengunduh dari toko aplikasi:',
    installDesktop: 'Klik ikon "Install" di kanan bilah alamat browser, atau klik tombol "Pasang App" di atas bila tersedia.',
    installAndroid: 'Buka menu browser (⋮) lalu pilih "Tambahkan ke Layar Utama" atau "Install App".',
    installIos: 'Ketuk tombol Bagikan (Share), lalu pilih "Tambah ke Layar Utama" (Add to Home Screen).',
    gotIt: 'Mengerti',
    feelsLike: 'Terasa seperti',
    today: 'Hari Ini',
    now: 'Sekarang',
    precipSum: 'Curah Hujan',
    maxWind: 'Angin Maks',
    uvMax: 'UV Maks',
    noResults: 'Kota tidak ditemukan',
    searching: 'Mencari kota...',
    locating: 'Mendeteksi lokasi Anda...',
    geoUnsupported: 'Browser tidak mendukung geolokasi.',
    geoDenied: 'Izin lokasi ditolak. Menampilkan kota terakhir.',
    offlineCached: 'Mode Offline — Menampilkan data tersimpan terakhir.',
    live: 'Live',
    cached: 'Cache Offline',
    updatedAt: 'Diperbarui'
  },
  en: {
    brandSub: 'Real-Time Weather Forecast',
    searchPlaceholder: 'Search city (e.g. Jakarta, London, Tokyo)...',
    myLocation: 'My Location',
    installApp: 'Install App',
    savedCities: 'Favorite Cities:',
    humidity: 'Humidity',
    wind: 'Wind',
    rainChance: 'Rain Chance',
    uvIndex: 'UV Index',
    tipLabel: 'Tip',
    hourlyTitle: '24-Hour Forecast',
    hourlySub: 'Hover or touch the chart for hourly details',
    temperature: 'Temp',
    rain: 'Rain',
    airQuality: 'Air Quality (AQI)',
    windDetail: 'Wind & Direction',
    speed: 'Speed',
    gusts: 'Gusts',
    uvTitle: 'UV Index & Visibility',
    visibility: 'Visibility',
    cloudCover: 'Cloud Cover',
    sunPressure: 'Sun Cycle & Pressure',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    dailyTitle: '7-Day Forecast',
    dailySub: 'Click a day to expand details',
    pwaTitle: 'Faster Access as an App',
    pwaDesc: 'CuacaKu supports Progressive Web App (PWA) with offline caching so you can open it anytime.',
    pwaGuideBtn: 'How to Install on Mobile & Desktop',
    dataSource: 'Real-time data source:',
    installModalTitle: 'Install CuacaKu App (PWA)',
    installModalIntro: 'Install CuacaKu as a standalone app on your device without an app store:',
    installDesktop: 'Click the "Install" icon on the right of the address bar, or click "Install App" above if available.',
    installAndroid: 'Open browser menu (⋮) and choose "Add to Home screen" or "Install App".',
    installIos: 'Tap the Share button, then choose "Add to Home Screen".',
    gotIt: 'Got it',
    feelsLike: 'Feels like',
    today: 'Today',
    now: 'Now',
    precipSum: 'Precipitation',
    maxWind: 'Max Wind',
    uvMax: 'Max UV',
    noResults: 'No cities found',
    searching: 'Searching cities...',
    locating: 'Detecting your location...',
    geoUnsupported: 'Geolocation is not supported by your browser.',
    geoDenied: 'Location permission denied. Showing last city.',
    offlineCached: 'Offline Mode — Showing last cached weather data.',
    live: 'Live',
    cached: 'Offline Cache',
    updatedAt: 'Updated'
  }
};

export function getWeatherInfo(code, isDay = 1, lang = 'id') {
  const id = lang === 'id';
  const map = {
    0: { label: id ? 'Cerah' : 'Clear Sky', icon: isDay ? 'sun' : 'moon', theme: isDay ? 'clear-day' : 'clear-night' },
    1: { label: id ? 'Cerah Berawan' : 'Mainly Clear', icon: isDay ? 'partly-day' : 'partly-night', theme: isDay ? 'clear-day' : 'clear-night' },
    2: { label: id ? 'Berawan Sebagian' : 'Partly Cloudy', icon: isDay ? 'partly-day' : 'partly-night', theme: isDay ? 'clear-day' : 'clear-night' },
    3: { label: id ? 'Mendung' : 'Overcast', icon: 'cloudy', theme: 'cloudy' },
    45: { label: id ? 'Berkabut' : 'Foggy', icon: 'fog', theme: 'fog' },
    48: { label: id ? 'Kabut Tebal' : 'Depositing Rime Fog', icon: 'fog', theme: 'fog' },
    51: { label: id ? 'Gerimis Ringan' : 'Light Drizzle', icon: 'drizzle', theme: 'rain' },
    53: { label: id ? 'Gerimis Sedang' : 'Moderate Drizzle', icon: 'drizzle', theme: 'rain' },
    55: { label: id ? 'Gerimis Lebat' : 'Dense Drizzle', icon: 'drizzle', theme: 'rain' },
    56: { label: id ? 'Gerimis Beku' : 'Freezing Drizzle', icon: 'drizzle', theme: 'rain' },
    57: { label: id ? 'Gerimis Beku Lebat' : 'Dense Freezing Drizzle', icon: 'drizzle', theme: 'rain' },
    61: { label: id ? 'Hujan Ringan' : 'Light Rain', icon: 'rain', theme: 'rain' },
    63: { label: id ? 'Hujan Sedang' : 'Moderate Rain', icon: 'rain', theme: 'rain' },
    65: { label: id ? 'Hujan Lebat' : 'Heavy Rain', icon: 'rain', theme: 'rain' },
    66: { label: id ? 'Hujan Beku Ringan' : 'Light Freezing Rain', icon: 'rain', theme: 'rain' },
    67: { label: id ? 'Hujan Beku Lebat' : 'Heavy Freezing Rain', icon: 'rain', theme: 'rain' },
    71: { label: id ? 'Salju Ringan' : 'Light Snow', icon: 'snow', theme: 'cloudy' },
    73: { label: id ? 'Salju Sedang' : 'Moderate Snow', icon: 'snow', theme: 'cloudy' },
    75: { label: id ? 'Salju Lebat' : 'Heavy Snow', icon: 'snow', theme: 'cloudy' },
    77: { label: id ? 'Butiran Salju' : 'Snow Grains', icon: 'snow', theme: 'cloudy' },
    80: { label: id ? 'Hujan Lokal Ringan' : 'Light Showers', icon: 'rain', theme: 'rain' },
    81: { label: id ? 'Hujan Lokal Sedang' : 'Moderate Showers', icon: 'rain', theme: 'rain' },
    82: { label: id ? 'Hujan Deras' : 'Violent Showers', icon: 'rain', theme: 'rain' },
    85: { label: id ? 'Hujan Salju Ringan' : 'Light Snow Showers', icon: 'snow', theme: 'cloudy' },
    86: { label: id ? 'Hujan Salju Lebat' : 'Heavy Snow Showers', icon: 'snow', theme: 'cloudy' },
    95: { label: id ? 'Badai Petir' : 'Thunderstorm', icon: 'storm', theme: 'storm' },
    96: { label: id ? 'Badai Petir & Hujan Es' : 'Thunderstorm with Hail', icon: 'storm', theme: 'storm' },
    99: { label: id ? 'Badai Petir Ekstrem' : 'Severe Thunderstorm', icon: 'storm', theme: 'storm' }
  };

  return map[code] || {
    label: id ? 'Berawan' : 'Cloudy',
    icon: 'cloudy',
    theme: isDay ? 'cloudy' : 'clear-night'
  };
}

export function getWindDirectionLabel(deg, lang = 'id') {
  if (deg == null || Number.isNaN(deg)) return '--';
  const dirsId = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
  const dirsEn = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return lang === 'id' ? dirsId[idx] : dirsEn[idx];
}

export function getAqiStatus(aqi, lang = 'id') {
  const id = lang === 'id';
  if (aqi == null || Number.isNaN(aqi)) return { label: '—', cls: '' };
  if (aqi <= 50) return { label: id ? 'Baik' : 'Good', cls: 'good' };
  if (aqi <= 100) return { label: id ? 'Sedang' : 'Moderate', cls: 'moderate' };
  if (aqi <= 150) return { label: id ? 'Kurang Sehat' : 'Sensitive', cls: 'moderate' };
  return { label: id ? 'Tidak Sehat' : 'Unhealthy', cls: 'high' };
}

export function getUvStatus(uv, lang = 'id') {
  const id = lang === 'id';
  if (uv == null || Number.isNaN(uv)) return { label: '—', desc: '—', cls: '' };
  if (uv < 3) return { label: id ? 'Rendah' : 'Low', desc: id ? 'Aman beraktivitas' : 'Safe outside', cls: 'good' };
  if (uv < 6) return { label: id ? 'Sedang' : 'Moderate', desc: id ? 'Gunakan kacamata UV' : 'Wear sunglasses', cls: 'moderate' };
  if (uv < 8) return { label: id ? 'Tinggi' : 'High', desc: id ? 'Pakai tabir surya SPF 30+' : 'Use SPF 30+ sunscreen', cls: 'high' };
  if (uv < 11) return { label: id ? 'Sangat Tinggi' : 'Very High', desc: id ? 'Kurangi paparan langsung' : 'Avoid midday sun', cls: 'high' };
  return { label: id ? 'Ekstrem' : 'Extreme', desc: id ? 'Hindari sinar matahari' : 'Stay in shade', cls: 'high' };
}

export function getSmartAdvice(data, lang = 'id', hourly24 = null) {
  const id = lang === 'id';
  const code = data.current.weather_code;
  const uv = hourly24?.[0]?.uv ?? data.hourly?.uv_index?.[0] ?? 0;
  const rainSlice = hourly24?.length
    ? hourly24.slice(0, 8).map((h) => h.rainProb ?? 0)
    : (data.hourly?.precipitation_probability?.slice(0, 8) || [0]);
  const maxRainProb = Math.round(Math.max(...rainSlice));
  const temp = data.current.temperature_2m;

  if (code >= 95) {
    return id
      ? 'Waspada badai petir! Hindari area terbuka dan cabut perangkat elektronik yang sensitif.'
      : 'Thunderstorm alert! Stay indoors and avoid open areas.';
  }
  if ((code >= 51 && code <= 82) || maxRainProb >= 60) {
    return id
      ? `Peluang hujan tinggi (${maxRainProb}%) dalam beberapa jam ke depan. Siapkan payung atau jas hujan.`
      : `High chance of rain (${maxRainProb}%) over the next few hours. Bring an umbrella.`;
  }
  if (uv >= 6) {
    return id
      ? 'Indeks UV tinggi saat ini. Gunakan tabir surya dan kacamata hitam bila beraktivitas di luar.'
      : 'High UV index right now. Apply sunscreen and wear sunglasses outdoors.';
  }
  if (temp >= 33) {
    return id
      ? 'Cuaca cukup terik. Perbanyak minum air putih agar tetap terhidrasi.'
      : 'Hot weather ahead. Stay hydrated and seek shade when needed.';
  }
  if (temp <= 20) {
    return id
      ? 'Udara terasa sejuk. Gunakan jaket tipis jika beraktivitas di luar ruangan.'
      : 'Cool temperatures outside. Consider bringing a light jacket.';
  }
  return id
    ? 'Cuaca relatif bersahabat untuk beraktivitas di luar maupun perjalanan.'
    : 'Pleasant weather conditions for outdoor activities and travel.';
}
