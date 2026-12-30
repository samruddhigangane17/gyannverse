'use client';

let sharedCtx: AudioContext | null = null;
let masterVolume = 0.7;

export function setMasterVolume(volume: number) {
  masterVolume = Math.max(0, Math.min(1, volume));
}

export function getMasterVolume(): number {
  return masterVolume;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playTone(
  frequency: number,
  duration = 0.22,
  volume = 0.05,
  type: OscillatorType = 'sine',
  enabled = true
) {
  if (!enabled || masterVolume <= 0.01) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const scaledVol = Math.max(0.0002, volume * masterVolume);
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(scaledVol, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCrystalChime(enabled = true) {
  if (!enabled) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    setTimeout(() => playTone(freq, 0.45, 0.055, 'triangle', true), idx * 90);
  });
}

let sharedRippleAudio: HTMLAudioElement | null = null;

export function playRippleSound(enabled = true) {
  if (!enabled || masterVolume <= 0.01) return;
  if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
    try {
      if (!sharedRippleAudio) {
        sharedRippleAudio = new Audio('/audio/shell-ripple.mp3');
      }
      sharedRippleAudio.volume = Math.max(0.05, Math.min(1, 0.55 * masterVolume));
      sharedRippleAudio.currentTime = 0;
      const promise = sharedRippleAudio.play();
      if (promise) {
        promise.catch(() => {
          playTone(392, 0.35, 0.04, 'sine', enabled);
        });
      }
      return;
    } catch {
      // Fallback to gentle Web Audio tone
    }
  }
  playTone(392, 0.35, 0.04, 'sine', enabled);
}

export function speakBreathCue(text: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.84;
    utterance.pitch = 0.94;
    utterance.volume = Math.max(0.15, Math.min(1, masterVolume * 0.85));
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore unsupported speech synthesis environments
  }
}

export function stopSpeechCues() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

export class AmbientNatureEngine {
  private source: AudioBufferSourceNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private gain: GainNode | null = null;
  private chimeTimer: number | null = null;

  start(mode: 'rain' | 'stream' | 'chimes' = 'stream') {
    this.stop();
    const ctx = getAudioContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.2;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = mode === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = mode === 'rain' ? 950 : mode === 'stream' ? 420 : 280;

    const gain = ctx.createGain();
    gain.gain.value = 0.06;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.source = src;
    this.filter = filter;
    this.gain = gain;

    if (mode === 'chimes') {
      const notes = [440, 523.25, 587.33, 659.25, 783.99];
      this.chimeTimer = window.setInterval(() => {
        const note = notes[Math.floor(Math.random() * notes.length)];
        playTone(note, 1.2, 0.03, 'sine', true);
      }, 2800);
    }
  }

  stop() {
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    try {
      this.source?.stop();
    } catch {}
    this.source?.disconnect();
    this.filter?.disconnect();
    this.gain?.disconnect();
    this.source = null;
    this.filter = null;
    this.gain = null;
  }
}

class CosmicPadEngine {
  private oscs: OscillatorNode[] = [];
  private gain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private active = false;

  start() {
    if (this.active) {
      this.updateVolume();
      return;
    }
    const ctx = getAudioContext();
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    const targetGain = Math.max(0.002, 0.032 * masterVolume);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 1.4);

    filter.connect(gain);
    gain.connect(ctx.destination);

    // Warm, calm cosmic chord (C3, G3, D4, E4)
    const freqs = [130.81, 196.0, 293.66, 329.63];
    const oscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;
      osc.connect(filter);
      osc.start();
      return osc;
    });

    this.oscs = oscs;
    this.filter = filter;
    this.gain = gain;
    this.active = true;
  }

  updateVolume() {
    if (!this.active || !this.gain || !sharedCtx) return;
    const target = Math.max(0.001, 0.032 * masterVolume);
    this.gain.gain.setTargetAtTime(target, sharedCtx.currentTime, 0.12);
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    for (const osc of this.oscs) {
      try {
        osc.stop();
      } catch {}
      osc.disconnect();
    }
    this.filter?.disconnect();
    this.gain?.disconnect();
    this.oscs = [];
    this.filter = null;
    this.gain = null;
  }
}

const sharedCosmicPad = new CosmicPadEngine();

export function syncCosmicPad(shouldPlay: boolean) {
  if (shouldPlay) {
    sharedCosmicPad.start();
  } else {
    sharedCosmicPad.stop();
  }
}

export type AudioTrackChannelId =
  | 'bansuri'
  | 'ambientPad'
  | 'forestBirds'
  | 'celestialChoir'
  | 'deepDrift';

export type MixerChannelId = 'stream' | 'rain' | 'chimes' | AudioTrackChannelId;

const TRACK_SOURCES: Record<AudioTrackChannelId, string> = {
  bansuri: '/audio/guided-meditation-full.mp3',
  ambientPad: '/audio/guided-meditation-short.mp3',
  forestBirds: '/audio/forest-birdsong.mp3',
  celestialChoir: '/audio/celestial-choir-harp.mp3',
  deepDrift: '/audio/deep-space-pad.mp3',
};

export class LayeredShantiMixer {
  private streamNodes: { src: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode } | null = null;
  private rainNodes: { src: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode } | null = null;
  private chimesTimer: number | null = null;
  private chimesGainValue = 0;
  private trackPlayers: Partial<Record<AudioTrackChannelId, HTMLAudioElement>> = {};

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.1;
    }
    return buffer;
  }

  setChannel(channel: MixerChannelId, level: number) {
    const clamped = Math.max(0, Math.min(1, level));
    const scaled = clamped * 0.09 * Math.max(0.2, masterVolume);
    const ctx = clamped > 0 ? getAudioContext() : sharedCtx;

    if (channel === 'stream') {
      if (clamped <= 0.01 || !ctx) {
        this.stopNoise('stream');
        return;
      }
      if (!this.streamNodes) {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx);
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        const gain = ctx.createGain();
        gain.gain.value = scaled;
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start();
        this.streamNodes = { src, filter, gain };
      } else {
        this.streamNodes.gain.gain.setTargetAtTime(scaled, ctx.currentTime, 0.08);
      }
      return;
    }

    if (channel === 'rain') {
      if (clamped <= 0.01 || !ctx) {
        this.stopNoise('rain');
        return;
      }
      if (!this.rainNodes) {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx);
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 980;
        const gain = ctx.createGain();
        gain.gain.value = scaled * 0.9;
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start();
        this.rainNodes = { src, filter, gain };
      } else {
        this.rainNodes.gain.gain.setTargetAtTime(scaled * 0.9, ctx.currentTime, 0.08);
      }
      return;
    }

    if (channel === 'chimes') {
      this.chimesGainValue = clamped;
      if (clamped <= 0.01) {
        if (this.chimesTimer !== null) {
          window.clearInterval(this.chimesTimer);
          this.chimesTimer = null;
        }
        return;
      }
      if (this.chimesTimer === null) {
        const notes = [440, 523.25, 587.33, 659.25, 783.99];
        const firstNote = notes[Math.floor(Math.random() * notes.length)];
        playTone(firstNote, 1.1, 0.04 * clamped, 'sine', true);
        this.chimesTimer = window.setInterval(() => {
          if (this.chimesGainValue <= 0.01) return;
          const note = notes[Math.floor(Math.random() * notes.length)];
          playTone(note, 1.25, 0.04 * this.chimesGainValue, 'sine', true);
        }, 2900);
      }
      return;
    }

    // Real meditation audio tracks (Bansuri Flute, Calm Pad, Forest Birdsong, Celestial Choir, Deep Space Pad)
    this.setAudioTrackChannel(channel, clamped);
  }

  private setAudioTrackChannel(key: AudioTrackChannelId, level: number) {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    const existing = this.trackPlayers[key];
    if (level <= 0.01) {
      if (existing) {
        existing.pause();
        existing.currentTime = 0;
      }
      return;
    }

    const player = existing ?? new Audio(TRACK_SOURCES[key]);
    player.loop = true;
    player.volume = Math.max(0.02, Math.min(1, level * Math.max(0.25, masterVolume)));
    this.trackPlayers[key] = player;
    if (player.paused) {
      player.play().catch(() => {});
    }
  }

  private stopNoise(kind: 'stream' | 'rain') {
    const node = kind === 'stream' ? this.streamNodes : this.rainNodes;
    if (!node) return;
    try {
      node.src.stop();
    } catch {}
    node.src.disconnect();
    node.filter.disconnect();
    node.gain.disconnect();
    if (kind === 'stream') this.streamNodes = null;
    else this.rainNodes = null;
  }

  private stopTrack(key: AudioTrackChannelId) {
    const player = this.trackPlayers[key];
    if (!player) return;
    try {
      player.pause();
      player.currentTime = 0;
    } catch {}
  }

  stopAll() {
    this.stopNoise('stream');
    this.stopNoise('rain');
    (Object.keys(TRACK_SOURCES) as AudioTrackChannelId[]).forEach((key) =>
      this.stopTrack(key)
    );
    this.chimesGainValue = 0;
    if (this.chimesTimer !== null) {
      window.clearInterval(this.chimesTimer);
      this.chimesTimer = null;
    }
  }
}
