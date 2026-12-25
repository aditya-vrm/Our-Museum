import { MUSEUM_CONFIG } from './config.js';

/**
 * Audio manager for "Our Museum":
 * - Plays the uploaded soundtrack (`public/audio/be-my-baby.m4a`) smoothly on loop.
 * - Reports current playback time & active soft-corner lyric line.
 * - Generates delicate Web Audio API SFX (firecracker launch/sparkle pop,
 *   hold-hands chime, celebration chord) layered cleanly over the music.
 */
class MuseumAudio {
  constructor() {
    this.audio = null;
    this.sfxCtx = null;
    this.playing = false;
    this.hasInteracted = false;
    this.onTimeUpdateCb = null;
    this.rafId = 0;
  }

  init() {
    if (this.audio) return;
    const el = new Audio(MUSEUM_CONFIG.music.src);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0.62;
    el.playsInline = true;
    el.addEventListener('timeupdate', () => this.emitTime());
    el.addEventListener('ended', () => {
      this.playing = false;
    });
    this.audio = el;
  }

  ensureSfxCtx() {
    if (this.sfxCtx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.sfxCtx = new AudioCtx();
  }

  setOnTimeUpdate(cb) {
    this.onTimeUpdateCb = cb;
  }

  emitTime() {
    if (!this.audio || !this.onTimeUpdateCb) return;
    const t = this.audio.currentTime || 0;
    const duration = this.audio.duration || 165;
    const lyrics = MUSEUM_CONFIG.music.lyrics || [];
    let currentLine = '';
    let lineIndex = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (t >= lyrics[i].time) {
        currentLine = lyrics[i].text;
        lineIndex = i;
      } else {
        break;
      }
    }
    this.onTimeUpdateCb({
      time: t,
      duration,
      line: currentLine,
      lineIndex,
      playing: this.playing,
    });
  }

  async play() {
    this.init();
    if (!this.audio) return false;
    try {
      await this.audio.play();
      this.playing = true;
      this.emitTime();
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  pause() {
    if (!this.audio) return;
    this.audio.pause();
    this.playing = false;
    this.emitTime();
  }

  async toggle() {
    if (this.playing) {
      this.pause();
      return false;
    }
    return this.play();
  }

  /** Soft sparkle chime when toggling Hold Hands */
  playHoldHandsChime(joining = true) {
    this.ensureSfxCtx();
    if (!this.sfxCtx) return;
    if (this.sfxCtx.state === 'suspended') this.sfxCtx.resume().catch(() => {});
    const now = this.sfxCtx.currentTime;
    const notes = joining ? [523.25, 659.25] : [440, 392];
    notes.forEach((freq, i) => {
      const osc = this.sfxCtx.createOscillator();
      const gain = this.sfxCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.06, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.55);
      osc.connect(gain);
      gain.connect(this.sfxCtx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.6);
    });
  }

  /** Warm celebratory sparkle chord on "Yes" */
  playCelebrationChord() {
    this.ensureSfxCtx();
    if (!this.sfxCtx) return;
    if (this.sfxCtx.state === 'suspended') this.sfxCtx.resume().catch(() => {});
    const now = this.sfxCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = this.sfxCtx.createOscillator();
      const gain = this.sfxCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.07 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 1.4);
      osc.connect(gain);
      gain.connect(this.sfxCtx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 1.5);
    });
  }

  /** Realistic soft firecracker crackle + warm boom burst */
  playFirecrackerBurst(intensity = 1) {
    this.ensureSfxCtx();
    if (!this.sfxCtx) return;
    if (this.sfxCtx.state === 'suspended') this.sfxCtx.resume().catch(() => {});
    const ctx = this.sfxCtx;
    const now = ctx.currentTime;

    // 1. Filtered noise pop / crackle
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 2.3);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 + Math.random() * 900, now);
    filter.Q.value = 0.85;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.11 * intensity, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 2. Soft low thump
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(135, now);
    thump.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    tGain.gain.setValueAtTime(0.12 * intensity, now);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.26);

    // 3. Tiny twinkling sparkle crackles
    for (let s = 0; s < 3; s++) {
      const delay = 0.08 + Math.random() * 0.22;
      const osc = ctx.createOscillator();
      const sg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2200 + Math.random() * 2200, now + delay);
      sg.gain.setValueAtTime(0.0001, now + delay);
      sg.gain.linearRampToValueAtTime(0.022 * intensity, now + delay + 0.008);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.07);
      osc.connect(sg);
      sg.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.08);
    }
  }

  stop() {
    this.pause();
  }
}

export const ambientMusic = new MuseumAudio();
