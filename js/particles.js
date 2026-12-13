export class WeatherParticles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mode = 'clear-day';
    this.rafId = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.seed();
  }

  setMode(mode) {
    if (this.mode === mode && this.particles.length) return;
    this.mode = mode;
    this.seed();
    if (!this.rafId && !this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  seed() {
    this.particles = [];
    if (this.reducedMotion) return;

    const count =
      this.mode === 'rain' || this.mode === 'storm' ? 75 :
      this.mode === 'clear-night' ? 55 :
      24;

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (this.mode === 'rain' || this.mode === 'storm') ? -1.4 : (Math.random() - 0.5) * 0.25,
        vy: (this.mode === 'rain' || this.mode === 'storm') ? 8 + Math.random() * 6 : (Math.random() - 0.5) * 0.25,
        size: this.mode === 'clear-night' ? 1 + Math.random() * 1.8 : 1.5 + Math.random() * 2,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  loop() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (const p of this.particles) {
      if (this.mode === 'rain' || this.mode === 'storm') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > this.height) {
          p.y = -20;
          p.x = Math.random() * this.width;
        }
        this.ctx.strokeStyle = `rgba(186, 230, 253, ${p.alpha * 0.55})`;
        this.ctx.lineWidth = 1.2;
        this.ctx.beginPath();
        this.ctx.moveTo(p.x, p.y);
        this.ctx.lineTo(p.x - 3, p.y + 14);
        this.ctx.stroke();
      } else if (this.mode === 'clear-night') {
        p.phase += 0.02;
        const twinkle = 0.3 + (Math.sin(p.phase) + 1) * 0.35;
        this.ctx.fillStyle = `rgba(226, 232, 240, ${twinkle})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = this.width;
        if (p.x > this.width) p.x = 0;
        if (p.y < 0) p.y = this.height;
        if (p.y > this.height) p.y = 0;
        this.ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.22})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }

    this.rafId = requestAnimationFrame(this.loop);
  }
}
