// Juice: droplet splashes when watering, gold sparkles when a crop grows in
// moonlight, grey puffs when the cloud steals a plot, and floating score text.
// Particles are plain data stepped by a fixed dt, so scenes stay deterministic.

export class Effects {
  constructor() {
    this.particles = [];
    this.texts = [];
  }

  clear() {
    this.particles.length = 0;
    this.texts.length = 0;
  }

  spawn(kind, x, y, count, rand) {
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      const speed = 20 + rand() * 60;
      this.particles.push({
        kind,
        x: x + (rand() - 0.5) * 30,
        y: y + (rand() - 0.5) * 16,
        vx: Math.cos(angle) * speed * 0.6,
        vy: kind === 'drop' ? 40 + rand() * 60 : -20 - rand() * 50,
        life: 0,
        ttl: 0.5 + rand() * 0.6,
        size: 2 + rand() * 3,
      });
    }
  }

  droplets(x, y, rand) { this.spawn('drop', x, y, 14, rand); }
  sparkles(x, y, rand) { this.spawn('spark', x, y, 12, rand); }
  puff(x, y, rand) { this.spawn('puff', x, y, 8, rand); }
  leaves(x, y, rand) { this.spawn('leaf', x, y, 10, rand); }

  floatText(x, y, text, color = '#ffe9a3') {
    this.texts.push({ x, y, text, color, life: 0, ttl: 1.4 });
  }

  step(dt) {
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'drop') p.vy += 300 * dt;
      if (p.kind === 'spark') p.vy -= 12 * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.ttl);
    for (const t of this.texts) {
      t.life += dt;
      t.y -= 26 * dt;
    }
    this.texts = this.texts.filter((t) => t.life < t.ttl);
  }

  draw(ctx) {
    for (const p of this.particles) {
      const fade = 1 - p.life / p.ttl;
      ctx.globalAlpha = Math.max(0, fade);
      if (p.kind === 'drop') ctx.fillStyle = '#6ec6ff';
      else if (p.kind === 'spark') ctx.fillStyle = '#ffe066';
      else if (p.kind === 'leaf') ctx.fillStyle = '#7ed957';
      else ctx.fillStyle = '#9aa3b2';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (p.kind === 'puff' ? 1 + p.life : 1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.max(0, 1 - t.life / t.ttl);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
