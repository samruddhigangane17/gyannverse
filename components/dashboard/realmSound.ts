let ctx: AudioContext | null = null;

// [wave, notes in Hz, gap between notes in seconds]: synthesised, so it works offline.
const SOUNDS: Record<string, [OscillatorType, number[], number]> = {
  prithvi: ['triangle', [196, 247, 294, 247], 0.35], // warm, grounded notes
  jal: ['sine', [880, 660, 990, 587, 784], 0.18], // droplets
  agni: ['sawtooth', [110, 165, 131, 220, 147, 196], 0.09], // flickering
  vayu: ['sine', [523, 587, 784, 698, 880], 0.3], // flute-like breeze
  akash: ['sine', [262, 392, 523, 659, 1047], 0.25], // starry chime
};

export function playRealm(slug: string) {
  const [type, notes, gap] = SOUNDS[slug] ?? SOUNDS.akash;
  ctx ??= new AudioContext();
  void ctx.resume();
  notes.forEach((hz, i) => {
    const at = ctx!.currentTime + i * gap;
    const osc = ctx!.createOscillator();
    const volume = ctx!.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    volume.gain.setValueAtTime(0.001, at);
    volume.gain.exponentialRampToValueAtTime(type === 'sawtooth' ? 0.04 : 0.12, at + 0.04);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.8);
    osc.connect(volume).connect(ctx!.destination);
    osc.start(at);
    osc.stop(at + 0.85);
  });
}
