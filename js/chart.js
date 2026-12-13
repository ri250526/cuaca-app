function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function renderHourlyChart({ svg, tooltip, hours, mode, unit, formatTemp, lang }) {
  if (!hours || !hours.length) {
    svg.innerHTML = '';
    tooltip.classList.add('hidden');
    return;
  }
  const width = 800;
  const height = 200;
  const padX = 28;
  const padTop = 28;
  const padBottom = 34;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const values = hours.map((h) => (mode === 'temp' ? h.temp : h.rainProb));
  let minVal = Math.min(...values);
  let maxVal = Math.max(...values);

  if (mode === 'rain') {
    minVal = 0;
    maxVal = Math.max(100, maxVal);
  } else if (maxVal - minVal < 4) {
    minVal -= 2;
    maxVal += 2;
  } else {
    minVal -= 1;
    maxVal += 1;
  }

  const points = hours.map((h, i) => {
    const val = mode === 'temp' ? h.temp : h.rainProb;
    const x = padX + (i / Math.max(1, hours.length - 1)) * plotW;
    const norm = (val - minVal) / Math.max(0.0001, maxVal - minVal);
    const y = padTop + plotH - norm * plotH;
    return { x, y, val, hour: h };
  });

  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;
  const strokeColor = mode === 'temp' ? '#fbbf24' : '#38bdf8';
  const fillStart = mode === 'temp' ? 'rgba(251, 191, 36, 0.36)' : 'rgba(56, 189, 248, 0.36)';
  const fillEnd = mode === 'temp' ? 'rgba(251, 191, 36, 0.0)' : 'rgba(56, 189, 248, 0.0)';

  const gridLines = [0, 0.5, 1].map((t) => {
    const y = padTop + t * plotH;
    return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4 4" />`;
  }).join('');

  const labels = points
    .filter((_, idx) => idx % 3 === 0 || idx === points.length - 1)
    .map((p) => {
      const textVal = mode === 'temp' ? `${formatTemp(p.val)}°` : `${Math.round(p.val)}%`;
      return `
        <circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${strokeColor}" stroke="#0f172a" stroke-width="1.5" />
        <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="rgba(248,250,252,0.9)" font-size="11" font-family="JetBrains Mono, monospace">${textVal}</text>
        <text x="${p.x}" y="${height - 10}" text-anchor="middle" fill="rgba(148,163,184,0.9)" font-size="11" font-family="JetBrains Mono, monospace">${p.hour.label}</text>
      `;
    }).join('');

  svg.innerHTML = `
    <defs>
      <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${fillStart}" />
        <stop offset="100%" stop-color="${fillEnd}" />
      </linearGradient>
    </defs>
    ${gridLines}
    <path d="${areaPath}" fill="url(#chartAreaGrad)" />
    <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" />
    ${labels}
    <line id="chart-hover-line" x1="0" y1="${padTop}" x2="0" y2="${padTop + plotH}" stroke="rgba(255,255,255,0.35)" stroke-width="1.5" stroke-dasharray="3 3" visibility="hidden" />
    <circle id="chart-hover-dot" cx="0" cy="0" r="6" fill="${strokeColor}" stroke="#ffffff" stroke-width="2" visibility="hidden" />
  `;

  const hoverLine = svg.querySelector('#chart-hover-line');
  const hoverDot = svg.querySelector('#chart-hover-dot');

  const showAtClientX = (clientX) => {
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * width;
    let nearest = points[0];
    let bestDist = Infinity;
    for (const p of points) {
      const dist = Math.abs(p.x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = p;
      }
    }

    hoverLine.setAttribute('x1', nearest.x);
    hoverLine.setAttribute('x2', nearest.x);
    hoverLine.setAttribute('visibility', 'visible');
    hoverDot.setAttribute('cx', nearest.x);
    hoverDot.setAttribute('cy', nearest.y);
    hoverDot.setAttribute('visibility', 'visible');

    const unitLabel = unit === 'f' ? '°F' : '°C';
    const rainWord = lang === 'id' ? 'Hujan' : 'Rain';
    tooltip.innerHTML = `<strong>${nearest.hour.label}</strong> • ${formatTemp(nearest.hour.temp)}${unitLabel} • ${rainWord}: ${Math.round(nearest.hour.rainProb)}%`;
    const pct = (nearest.x / width) * 100;
    tooltip.style.left = `${Math.max(14, Math.min(86, pct))}%`;
    tooltip.classList.remove('hidden');
  };

  svg.onmousemove = (e) => showAtClientX(e.clientX);
  svg.ontouchstart = (e) => {
    if (e.touches && e.touches[0]) showAtClientX(e.touches[0].clientX);
  };
  svg.ontouchmove = (e) => {
    if (e.touches && e.touches[0]) showAtClientX(e.touches[0].clientX);
  };
  svg.onmouseleave = () => {
    hoverLine.setAttribute('visibility', 'hidden');
    hoverDot.setAttribute('visibility', 'hidden');
    tooltip.classList.add('hidden');
  };
}
