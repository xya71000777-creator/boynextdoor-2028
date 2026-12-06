/**
 * 节拍指挥：统一的 124 BPM / 4-4 时钟。
 * 灯光、灯牌、屏幕律动全部读取同一个 beat 值，保证"리드미컬하고 논리적이다"。
 * 可选：用 WebAudio 合成一条氛围鼓组，让律动听得见（默认닫기）。
 */
import { BPM } from './themes.js';

const LOOKAHEAD = 0.12;
const SCHEDULE_MS = 25;

export class Conductor {
  constructor(bpm = BPM) {
    this.bpm = bpm;
    this.spb = 60 / bpm;
    this.audioOn = false;
    this.volume = 0.6;
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.nextStepTime = 0;
    this.stepCursor = 0;
    this.timer = null;
    this.audioStart = 0;
    this.clockStart = performance.now() / 1000;
    this.progression = 0;
    this.themeRoot = 0;
    this.time = 0;
    this.beat = 0;
    this.step = 0;
    this.bar = 0;
    this.frac = 0;
    this.phrase = 0;
  }

  /** 启动 / 닫기音频（必须由用户手势触发） */
  async setAudio(on) {
    if (on && !this.ctx) this._buildAudio();
    if (!this.ctx) return;
    if (on) {
      await this.ctx.resume();
      this.audioOn = true;
      this.nextStepTime = this.ctx.currentTime + 0.06;
      this.audioStart = this.ctx.currentTime - this.time;
      this.stepCursor = Math.max(0, Math.round(this.time / (this.spb / 4)));
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.2);
      this._loop();
    } else {
      this.audioOn = false;
      if (this.master) this.master.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.12);
    }
  }

  setTheme(index) {
    this.themeRoot = index;
  }

  /** 0–1，统一控制舞台与渲染图页面的 BGM 음량 */
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, Number(v) || 0));
    if (this.audioOn && this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
    return this.volume;
  }

  update() {
    if (this.audioOn && this.ctx) {
      // 音频时钟优先，避免视觉与声音漂移
      this.time = this.ctx.currentTime - this.audioStart;
    } else {
      this.time = performance.now() / 1000 - this.clockStart;
    }
    this.beat = this.time / this.spb;
    this.step = Math.floor(this.beat * 4) % 16;
    this.bar = Math.floor(this.beat / 4);
    this.frac = this.beat - Math.floor(this.beat);
    this.phrase = Math.floor(this.bar / 4) % 4;
    this.barFrac = this.beat / 4 - Math.floor(this.beat / 4);
    return this;
  }

  /* ---------------- audio ---------------- */

  _buildAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 24;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.24;
    master.connect(comp);
    comp.connect(ctx.destination);

    // pre-render noise
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.ctx = ctx;
    this.master = master;
    this.noiseBuf = buf;
    this._delay = ctx.createDelay(1.0);
    this._delay.delayTime.value = this.spb * 0.75;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    this._delay.connect(fb);
    fb.connect(this._delay);
    this._delay.connect(lp);
    lp.connect(wet);
    wet.connect(master);
  }

  _env(gain, t, attack, decay, peak) {
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  _kick(t, vel = 1) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.16);
    const g = ctx.createGain();
    this._env(g, t, 0.004, 0.34, 0.9 * vel);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.5);
  }

  _hat(t, vel = 0.5) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7600;
    const g = ctx.createGain();
    this._env(g, t, 0.002, 0.055, 0.16 * vel);
    src.connect(hp).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 0.12);
  }

  _clap(t, vel = 0.7) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 1.1;
    const g = ctx.createGain();
    this._env(g, t, 0.004, 0.18, 0.28 * vel);
    src.connect(bp).connect(g);
    g.connect(this.master);
    g.connect(this._delay);
    src.start(t);
    src.stop(t + 0.3);
  }

  _bass(t, freq, dur = 0.24) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, t);
    lp.frequency.exponentialRampToValueAtTime(180, t + dur);
    lp.Q.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp).connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  _pad(t) {
    const ctx = this.ctx;
    const chords = [
      [220, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 369.99],
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 207.65, 246.94, 311.13],
    ];
    const chord = chords[(this.bar >> 2) % 4];
    const dur = this.spb * 16;
    const trans = 1 - this.themeRoot * 0.0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900 + this.themeRoot * 180;
    lp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g);
    g.connect(this.master);
    for (const f of chord) {
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f * trans;
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.1);
      }
    }
  }

  /** 切场时的上扬噪音 + 冲击 */
  whoosh(freq = 900) {
    if (!this.audioOn || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.02;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(320, t);
    bp.frequency.exponentialRampToValueAtTime(freq * 3.4, t + 0.75);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
    src.connect(bp).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 1.1);
    this._kick(t + 0.78, 0.85);
  }

  _loop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (!this.audioOn) return;
      const ctx = this.ctx;
      while (this.nextStepTime < ctx.currentTime + LOOKAHEAD) {
        this._scheduleStep(this.stepCursor % 16, this.stepCursor, this.nextStepTime);
        this.nextStepTime += this.spb / 4;
        this.stepCursor++;
      }
    }, SCHEDULE_MS);
  }

  _scheduleStep(s, abs, t) {
    if (s % 4 === 0) this._kick(t, 1);
    if (s % 4 === 2) this._kick(t, 0.55);
    if (s % 2 === 1) this._hat(t, s % 4 === 3 ? 0.75 : 0.4);
    if (s === 4 || s === 12) this._clap(t, 0.9);
    if ([0, 3, 6, 8, 11, 14].includes(s)) {
      const roots = [55, 49, 43.65, 41.2];
      this._bass(t, roots[(Math.floor(abs / 16) >> 2) % 4]);
    }
    if (s === 0 && Math.floor(abs / 16) % 4 === 0) this._pad(t);
  }
}
