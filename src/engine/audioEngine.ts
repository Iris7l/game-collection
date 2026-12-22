// ============================================================================
// Procedural PS1 Horror & Nautical Web Audio Engine
// Tuned for clear audibility on BOTH laptop/desktop and mobile speakers via
// mid-range harmonics + DynamicsCompressorNode, inspired by 60 Seconds! and
// Don't Sleep With The Fishes:
// - 60s Cabin: pocket-watch tick-tock, emergency hull klaxon, wood footsteps,
//   crisp grab pop & lifeboat deposit thud.
// - Sea Survival: dual-layer ocean surf, dynamic rain patter, blood-tide drone,
//   tinnitus, ship's night bell, dawn relief chime, crunch/glug eat & drink,
//   Fogpaw meow/purr, Morse radio static, bronze sonar, foghorn & horror sting!
// ============================================================================

import type { SeaWeather } from '../types';

export type SfxKind =
  | 'scare'
  | 'splash'
  | 'radio'
  | 'creak'
  | 'sonar'
  | 'heal'
  | 'gunshot'
  | 'eat'
  | 'drink'
  | 'cat'
  | 'bell'
  | 'dawn';

export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private deepWaveGain: GainNode | null = null;
  private foamGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private muted = false;
  private initialized = false;
  private unlockArmed = false;
  private sirenTimer: number | null = null;
  private tickToggle = false;

  /** Attach global gesture listeners so first click/tap/key unlocks Web Audio reliably */
  public armAutoUnlock(): void {
    if (this.unlockArmed) return;
    this.unlockArmed = true;
    const unlock = () => {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  public init(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 5;
      comp.attack.value = 0.008;
      comp.release.value = 0.18;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.76;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      this.setupPureOceanAndRain();
      this.initialized = true;
    } catch {
      // Browser blocked Web Audio; degrade silently
    }
  }

  private ensureReady(): boolean {
    if (this.muted) return false;
    if (!this.initialized) this.init();
    if (!this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (!mute && !this.initialized) this.init();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.76, this.ctx.currentTime, 0.06);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Pure, organic Deep Ocean Waves + Sea Foam + Rain soundscape.
   * Zero continuous tonal oscillators -> ZERO electrical buzzing/humming!
   */
  private setupPureOceanAndRain(): void {
    if (!this.ctx || !this.masterGain) return;
    const sr = this.ctx.sampleRate;

    // 1. Seamless stereo Brownian noise for deep, rolling dark-sea swells
    const swellLen = sr * 8;
    const swellBuf = this.ctx.createBuffer(2, swellLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = swellBuf.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < swellLen; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.022 * white) / 1.022;
        data[i] = last * 3.2;
      }
      const fade = Math.floor(sr * 0.35);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[i] = data[i] * t + data[swellLen - fade + i] * (1 - t);
      }
    }

    const swellSrc = this.ctx.createBufferSource();
    swellSrc.buffer = swellBuf;
    swellSrc.loop = true;

    const swellLp = this.ctx.createBiquadFilter();
    swellLp.type = 'lowpass';
    swellLp.frequency.value = 210;
    swellLp.Q.value = 0.65;

    // Slow open-ocean wave rhythm (~9 seconds per swell crest)
    const waveLfo = this.ctx.createOscillator();
    waveLfo.type = 'sine';
    waveLfo.frequency.value = 0.11;
    const waveLfoFreq = this.ctx.createGain();
    waveLfoFreq.gain.value = 95;
    waveLfo.connect(waveLfoFreq);
    waveLfoFreq.connect(swellLp.frequency);

    const swellBreath = this.ctx.createGain();
    swellBreath.gain.value = 0.76;
    const waveLfoAmp = this.ctx.createGain();
    waveLfoAmp.gain.value = 0.24;
    waveLfo.connect(waveLfoAmp);
    waveLfoAmp.connect(swellBreath.gain);
    waveLfo.start();

    this.deepWaveGain = this.ctx.createGain();
    this.deepWaveGain.gain.value = 0.34;
    swellSrc.connect(swellLp);
    swellLp.connect(swellBreath);
    swellBreath.connect(this.deepWaveGain);
    this.deepWaveGain.connect(this.masterGain);
    swellSrc.start();

    // 2. Soft stereo Pink noise for gentle wave foam / coastal wind wash
    const foamLen = sr * 6;
    const foamBuf = this.ctx.createBuffer(2, foamLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = foamBuf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
      for (let i = 0; i < foamLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.96300 * b1 + w * 0.2965164;
        b2 = 0.57000 * b2 + w * 1.0526913;
        data[i] = (b0 + b1 + b2 + b3 + w * 0.1848) * 0.12;
        b3 = w * 0.115926;
      }
      const fade = Math.floor(sr * 0.3);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[i] = data[i] * t + data[foamLen - fade + i] * (1 - t);
      }
    }

    const foamSrc = this.ctx.createBufferSource();
    foamSrc.buffer = foamBuf;
    foamSrc.loop = true;

    const foamBp = this.ctx.createBiquadFilter();
    foamBp.type = 'bandpass';
    foamBp.frequency.value = 520;
    foamBp.Q.value = 0.45;

    const foamLfo = this.ctx.createOscillator();
    foamLfo.type = 'sine';
    foamLfo.frequency.value = 0.14;
    const foamLfoGain = this.ctx.createGain();
    foamLfoGain.gain.value = 150;
    foamLfo.connect(foamLfoGain);
    foamLfoGain.connect(foamBp.frequency);
    foamLfo.start();

    this.foamGain = this.ctx.createGain();
    this.foamGain.gain.value = 0.13;
    foamSrc.connect(foamBp);
    foamBp.connect(this.foamGain);
    this.foamGain.connect(this.masterGain);
    foamSrc.start();

    // 3. Soft Rain wash layer (only audible during rain / squall!)
    const rainLen = sr * 4;
    const rainBuf = this.ctx.createBuffer(2, rainLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = rainBuf.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < rainLen; i++) {
        const w = Math.random() * 2 - 1;
        prev = prev * 0.45 + w * 0.55;
        data[i] = prev * 0.5;
      }
    }
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const rainBp = this.ctx.createBiquadFilter();
    rainBp.type = 'bandpass';
    rainBp.frequency.value = 1850;
    rainBp.Q.value = 0.55;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    rainSrc.connect(rainBp);
    rainBp.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSrc.start();
  }

  /** Modulate pure ocean swells, sea foam & rain by Day/Night, gaze, and SeaWeather */
  public updateAtmosphere(
    isNight: boolean,
    _sanity: number,
    gaze: number,
    weather: SeaWeather = 'fog'
  ): void {
    if (!this.ctx || !this.deepWaveGain || !this.foamGain || !this.rainGain) return;
    const now = this.ctx.currentTime;

    let swellVol = isNight ? 0.42 : 0.3;
    if (weather === 'squall') swellVol = 0.54;
    else if (weather === 'rain') swellVol = 0.38;
    else if (weather === 'dead_calm') swellVol = 0.12;
    else if (weather === 'blood_tide') swellVol = 0.44;
    if (gaze > 65) swellVol += 0.05;
    this.deepWaveGain.gain.setTargetAtTime(swellVol, now, 0.5);

    let foamVol = isNight ? 0.16 : 0.12;
    if (weather === 'squall') foamVol = 0.26;
    else if (weather === 'dead_calm') foamVol = 0.04;
    this.foamGain.gain.setTargetAtTime(foamVol, now, 0.5);

    const rainVol = weather === 'squall' ? 0.22 : weather === 'rain' ? 0.14 : 0.0;
    this.rainGain.gain.setTargetAtTime(rainVol, now, 0.5);
  }

  public startKlaxon(active: boolean): void {
    if (this.sirenTimer !== null) {
      window.clearInterval(this.sirenTimer);
      this.sirenTimer = null;
    }
    if (!active) return;
    this.playKlaxonPulse();
    this.sirenTimer = window.setInterval(() => this.playKlaxonPulse(), 2600);
  }

  private playKlaxonPulse(): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Brassy dual-osc emergency ship horn (440Hz + 466Hz tritone) clearly audible on all speakers
    [440, 466].forEach((baseFreq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.linearRampToValueAtTime(baseFreq * 0.74, now + 0.62);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 680;
      filter.Q.value = 1.4;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.72);
    });
  }

  /** Crisp 60 Seconds! mechanical pocket-watch tick-tock */
  public playWatchTick(urgent = false): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.tickToggle = !this.tickToggle;
    const freq = urgent ? (this.tickToggle ? 1680 : 1260) : this.tickToggle ? 1180 : 920;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.035);
    gain.gain.setValueAtTime(urgent ? 0.22 : 0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /** Wooden corridor footstep thump while running in 60s cabin */
  public playFootstep(): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.075);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playPickup(): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Tactile PS1 two-note pickup pop
    [392, 587].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t0 + 0.07);
      gain.gain.setValueAtTime(0.24, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.1);
    });
  }

  public playDeposit(): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Heavy wooden boat thud + satisfying confirmation chime
    const thud = this.ctx.createOscillator();
    const thudG = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(185, now);
    thud.frequency.exponentialRampToValueAtTime(72, now + 0.16);
    thudG.gain.setValueAtTime(0.32, now);
    thudG.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thud.connect(thudG);
    thudG.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.2);

    const chime = this.ctx.createOscillator();
    const chimeG = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523, now + 0.06);
    chime.frequency.exponentialRampToValueAtTime(784, now + 0.22);
    chimeG.gain.setValueAtTime(0.18, now + 0.06);
    chimeG.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    chime.connect(chimeG);
    chimeG.connect(this.masterGain);
    chime.start(now + 0.06);
    chime.stop(now + 0.28);
  }

  public playClick(): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.04);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playFoghorn(): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Layered brass foghorn harmonics (audible even on small speakers!)
    [82.4, 86.2, 164.8, 247.2].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.91, now + 2.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;

      const gain = this.ctx.createGain();
      const peak = i < 2 ? 0.16 : 0.09;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.45);
    });
  }

  public playSfx(type: SfxKind): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (type === 'eat') {
      // Crisp double crunch
      [0, 0.13].forEach((offset) => {
        if (!this.ctx || !this.masterGain) return;
        const len = Math.floor(this.ctx.sampleRate * 0.09);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1100 + offset * 900;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.32;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start(now + offset);
      });
      return;
    }

    if (type === 'drink') {
      // Three bubbling water glugs
      [0, 0.11, 0.22].forEach((offset, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const t0 = now + offset;
        osc.frequency.setValueAtTime(280 + i * 45, t0);
        osc.frequency.exponentialRampToValueAtTime(620 + i * 60, t0 + 0.085);
        gain.gain.setValueAtTime(0.22, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.1);
      });
      return;
    }

    if (type === 'cat') {
      // Soft synthesized ship-cat meow chirp!
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(490, now + 0.34);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.38);
      return;
    }

    if (type === 'bell') {
      // Haunting bronze ship's bell toll when Night falls
      [293.7, 587.3, 880, 1174].forEach((f, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * (idx === 2 ? 1.03 : 1), now);
        gain.gain.setValueAtTime(0.2 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2 - idx * 0.35);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 2.3);
      });
      return;
    }

    if (type === 'dawn') {
      // Soft atmospheric relief chord on surviving to a new Dawn
      [330, 392, 494].forEach((f, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const t0 = now + i * 0.08;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.11, t0 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.85);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.9);
      });
      return;
    }

    if (type === 'sonar') {
      // Resonant bronze sonar ping + faint echo
      [0, 0.55].forEach((offset, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const t0 = now + offset;
        osc.frequency.setValueAtTime(1180, t0);
        gain.gain.setValueAtTime(idx === 0 ? 0.28 : 0.1, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.15);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 1.2);
      });
      return;
    }

    if (type === 'scare') {
      // Sharp PS1 dissonant horror chord sting + metallic slam
      [130.8, 138.6, 554.4, 1108.7].forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 0.95);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.1);
      });
      return;
    }

    if (type === 'gunshot' || type === 'splash') {
      const len = Math.floor(this.ctx.sampleRate * (type === 'gunshot' ? 0.38 : 0.55));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = type === 'gunshot' ? 'lowpass' : 'bandpass';
      filter.frequency.value = type === 'gunshot' ? 1100 : 720;
      const gain = this.ctx.createGain();
      gain.gain.value = type === 'gunshot' ? 0.5 : 0.34;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      return;
    }

    if (type === 'radio') {
      // Shortwave static + crisp Morse beeps
      const len = Math.floor(this.ctx.sampleRate * 0.65);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * 0.45;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1750;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);

      [0.05, 0.17, 0.29].forEach((off) => {
        if (!this.ctx || !this.masterGain) return;
        const beep = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        beep.type = 'sine';
        beep.frequency.value = 960;
        bg.gain.setValueAtTime(0.18, now + off);
        bg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.08);
        beep.connect(bg);
        bg.connect(this.masterGain);
        beep.start(now + off);
        beep.stop(now + off + 0.09);
      });
      return;
    }

    if (type === 'creak') {
      // Audible hull creak / hammer clank
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(118, now + 0.55);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.64);
      return;
    }

    if (type === 'heal') {
      [440, 554.4, 659.3].forEach((f, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const t0 = now + idx * 0.07;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.18, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      });
    }
  }

  /** Tailored atmospheric musical chord for Ending Cutscenes (zero continuous buzz!) */
  public playEndingTheme(tier: 'true' | 'good' | 'secret' | 'dark' | 'bad'): void {
    if (!this.ensureReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const chordMap: Record<typeof tier, { notes: number[]; wave: OscillatorType; dur: number; step: number }> = {
      true: { notes: [146.8, 220.0, 293.7, 370.0, 440.0], wave: 'triangle', dur: 3.4, step: 0.28 },
      good: { notes: [130.8, 196.0, 261.6, 329.6], wave: 'triangle', dur: 2.8, step: 0.24 },
      secret: { notes: [164.8, 246.9, 311.1, 370.0], wave: 'sine', dur: 3.2, step: 0.3 },
      dark: { notes: [110.0, 164.8, 130.8, 116.5], wave: 'triangle', dur: 3.0, step: 0.34 },
      bad: { notes: [98.0, 82.4, 73.4], wave: 'triangle', dur: 2.9, step: 0.42 }
    };

    const cfg = chordMap[tier];
    cfg.notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      const t0 = now + idx * cfg.step;

      osc.type = cfg.wave;
      osc.frequency.setValueAtTime(freq, t0);
      filter.type = 'lowpass';
      filter.frequency.value = tier === 'true' || tier === 'good' ? 1400 : 620;

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.15, t0 + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + cfg.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + cfg.dur + 0.08);
    });

    if (tier === 'good' || tier === 'true') {
      this.playFoghorn();
    } else if (tier === 'bad') {
      this.playSfx('splash');
    }
  }
}

export const audioEngine = new HorrorAudioEngine();
