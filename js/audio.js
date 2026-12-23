/* G0096 – Ocean Base | Web Audio Synthesizer & Mute Control (Phase 22) */

window.OceanBase = window.OceanBase || {};

OceanBase.Audio = {
  ctx: null,
  muted: false,
  ambienceStarted: false,

  ensureContext() {
    if (this.muted) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    } catch (_err) {
      return null;
    }
  },

  toggleMute() {
    this.muted = !this.muted;
    const btn = document.getElementById("btn-mute");
    if (btn) btn.textContent = this.muted ? "SFX: OFF" : "SFX: ON";
    return this.muted;
  },

  tone(freq, endFreq, duration, type = "sine", volume = 0.08) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  },

  playCollect() {
    this.tone(660, 1180, 0.16, "sine", 0.08);
  },

  playDock() {
    this.tone(440, 660, 0.18, "triangle", 0.09);
  },

  playHit() {
    this.tone(180, 65, 0.22, "sawtooth", 0.09);
  },

  playAbility() {
    this.tone(520, 880, 0.15, "triangle", 0.07);
  },

  playPulse() {
    this.tone(320, 90, 0.35, "sine", 0.12);
  },

  playVictory() {
    this.tone(523, 784, 0.25, "triangle", 0.1);
  },

  playDefeat() {
    this.tone(240, 95, 0.45, "sawtooth", 0.1);
  }
};
