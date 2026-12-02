// Tiny synthesized sounds — no audio files, just a WebAudio oscillator and a
// noise buffer, started on the first click (browsers require a gesture).

export class Sound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0, slide = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  plant() { this.tone(180, 0.1, 'triangle', 0.1, 0, -60); }
  water() { this.tone(700, 0.18, 'sine', 0.05, 0, -350); this.tone(520, 0.2, 'sine', 0.04, 0.05, -200); }
  weed() { this.tone(300, 0.08, 'square', 0.05, 0, 120); }
  squash() { this.tone(140, 0.09, 'square', 0.09, 0, -50); }
  harvest() { this.tone(523, 0.1, 'triangle', 0.09); this.tone(659, 0.1, 'triangle', 0.09, 0.08); this.tone(784, 0.16, 'triangle', 0.09, 0.16); }
  coin() { this.tone(988, 0.08, 'square', 0.05); this.tone(1319, 0.14, 'square', 0.05, 0.07); }
  chime() { this.tone(1047, 0.3, 'sine', 0.05); this.tone(1568, 0.4, 'sine', 0.04, 0.12); }
  error() { this.tone(160, 0.12, 'sawtooth', 0.05, 0, -40); }
}
