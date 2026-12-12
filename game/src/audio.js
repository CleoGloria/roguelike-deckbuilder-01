// WebAudio synth: every sound is generated, no audio files. A soft dawn
// pad under card snaps, sword hits, coins and fanfares. M toggles mute.

export class Synth {
  constructor() {
    this.ctx = null; this.pad = null;
    // Remember the player's mute choice between sessions (M toggles it).
    try { this.muted = localStorage.getItem('dawnspire-muted') === '1'; }
    catch { this.muted = false; }
  }

  ensure() {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startPad();
  }

  startPad() { // two slow detuned triangles = sunrise drone
    const g = this.ctx.createGain(); g.gain.value = 0.035; g.connect(this.master);
    for (const freq of [196, 294.7]) {
      const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
      o.connect(g); o.start();
    }
    this.pad = g;
  }

  tone(freq, dur = 0.15, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  noise(dur = 0.12, vol = 0.15, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = vol;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'card': this.noise(0.07, 0.12); this.tone(660, 0.08, 'triangle', 0.08, 880); break;
      case 'hit': this.noise(0.1, 0.2); this.tone(160, 0.14, 'square', 0.12, 70); break;
      case 'bigHit': this.noise(0.2, 0.28); this.tone(110, 0.3, 'sawtooth', 0.16, 45); break;
      case 'block': this.tone(320, 0.12, 'triangle', 0.16, 240); break;
      case 'hurt': this.tone(220, 0.2, 'sawtooth', 0.14, 110); break;
      case 'heal': [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.12, null, i * 0.09)); break;
      case 'coin': this.tone(988, 0.09, 'square', 0.07); this.tone(1319, 0.16, 'square', 0.07, null, 0.08); break;
      case 'burn': this.noise(0.25, 0.1); this.tone(90, 0.25, 'sawtooth', 0.05, 50); break;
      case 'turn': this.tone(440, 0.1, 'triangle', 0.1, 554); break;
      case 'denied': this.tone(140, 0.14, 'square', 0.1, 120); break;
      case 'relic': [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.12, null, i * 0.1)); break;
      case 'victory': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.16, null, i * 0.14)); break;
      case 'defeat': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.14, null, i * 0.2)); break;
      case 'step': this.tone(392, 0.09, 'triangle', 0.08, 523); break;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    try { localStorage.setItem('dawnspire-muted', this.muted ? '1' : '0'); } catch { /* private mode */ }
    return this.muted;
  }
}
