let iconSeq = 0;

export function renderWeatherIcon(type, className = '') {
  const uid = `ic${++iconSeq}`;
  const cls = className ? ` class="${className}"` : '';

  switch (type) {
    case 'sun':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-s" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#f97316"/>
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="14" fill="url(#${uid}-s)"/>
        <g stroke="#fde047" stroke-width="3" stroke-linecap="round">
          <path d="M32 6v6M32 52v6M6 32h6M52 32h6M13.6 13.6l4.2 4.2M46.2 46.2l4.2 4.2M50.4 13.6l-4.2 4.2M17.8 46.2l-4.2 4.2"/>
        </g>
      </svg>`;

    case 'moon':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-m" x1="18" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#a5b4fc"/>
          </linearGradient>
        </defs>
        <path d="M44 38.5A16.5 16.5 0 0 1 25.5 20a16.4 16.4 0 0 1 2.2-8.2A18 18 0 1 0 52.2 36.3 16.4 16.4 0 0 1 44 38.5Z" fill="url(#${uid}-m)"/>
        <circle cx="46" cy="16" r="2" fill="#fef08a"/>
        <circle cx="52" cy="24" r="1.5" fill="#e0e7ff"/>
      </svg>`;

    case 'partly-day':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-ps" x1="12" y1="10" x2="34" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#f97316"/>
          </linearGradient>
          <linearGradient id="${uid}-pc" x1="16" y1="26" x2="54" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>
        </defs>
        <circle cx="24" cy="23" r="11" fill="url(#${uid}-ps)"/>
        <path d="M24 7v4M8 23h4M13 12l2.8 2.8M35 12l-2.8 2.8" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M19 48h27a10 10 0 0 0 1.4-19.9A13.5 13.5 0 0 0 21 31.2 9.5 9.5 0 0 0 19 48Z" fill="url(#${uid}-pc)"/>
      </svg>`;

    case 'partly-night':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-pm" x1="14" y1="10" x2="34" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#818cf8"/>
          </linearGradient>
          <linearGradient id="${uid}-pcn" x1="16" y1="26" x2="54" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>
        <path d="M31 27a10 10 0 0 1-11-11 9.8 9.8 0 0 1 1.4-5 11 11 0 1 0 14.6 14.6 9.8 9.8 0 0 1-5 1.4Z" fill="url(#${uid}-pm)"/>
        <path d="M19 48h27a10 10 0 0 0 1.4-19.9A13.5 13.5 0 0 0 21 31.2 9.5 9.5 0 0 0 19 48Z" fill="url(#${uid}-pcn)"/>
      </svg>`;

    case 'drizzle':
    case 'rain':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-rc" x1="14" y1="14" x2="52" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>
        <path d="M18 40h28a10 10 0 0 0 1.4-19.9A14 14 0 0 0 20 23.4 9.5 9.5 0 0 0 18 40Z" fill="url(#${uid}-rc)"/>
        <g stroke="#38bdf8" stroke-width="3" stroke-linecap="round">
          <path d="M22 46l-3 8"/>
          <path d="M33 46l-3 9"/>
          <path d="M44 46l-3 8"/>
        </g>
      </svg>`;

    case 'storm':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-sc" x1="14" y1="12" x2="52" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#64748b"/>
          </linearGradient>
        </defs>
        <path d="M18 39h28a10 10 0 0 0 1.4-19.9A14 14 0 0 0 20 22.4 9.5 9.5 0 0 0 18 39Z" fill="url(#${uid}-sc)"/>
        <path d="M35 38l-7 11h6l-3 10 11-13h-6l4-8h-5Z" fill="#fde047"/>
      </svg>`;

    case 'fog':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <path d="M18 34h28a9 9 0 0 0 1.3-17.9A12.5 12.5 0 0 0 22 19 8.5 8.5 0 0 0 18 34Z" fill="#cbd5e1"/>
        <g stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" opacity="0.85">
          <path d="M14 41h36"/>
          <path d="M18 48h28"/>
        </g>
      </svg>`;

    case 'snow':
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <path d="M18 38h28a10 10 0 0 0 1.4-19.9A14 14 0 0 0 20 21.4 9.5 9.5 0 0 0 18 38Z" fill="#e2e8f0"/>
        <g fill="#bae6fd">
          <circle cx="22" cy="46" r="2.5"/>
          <circle cx="32" cy="50" r="2.5"/>
          <circle cx="42" cy="46" r="2.5"/>
        </g>
      </svg>`;

    case 'cloudy':
    default:
      return `<svg${cls} viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="${uid}-cl" x1="14" y1="16" x2="54" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>
        <path d="M18 44h28a10.5 10.5 0 0 0 1.5-20.9A14.5 14.5 0 0 0 19.5 26.5 10 10 0 0 0 18 44Z" fill="url(#${uid}-cl)"/>
      </svg>`;
  }
}
