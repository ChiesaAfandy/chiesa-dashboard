// A soft chime, made on the spot (no sound file): two quiet sine notes that
// fade out. "done" rises (a session ended), "soft" is one gentle note (a break ended).

export function chime(kind: 'done' | 'soft' = 'done'): void {
  try {
    const audio = new AudioContext();
    const notes = kind === 'done' ? [659.25, 987.77] : [783.99];
    notes.forEach((frequency, i) => {
      const start = audio.currentTime + i * 0.22;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 1.5);
    });
    setTimeout(() => void audio.close(), 2500);
  } catch {
    // No sound available: the card still shows.
  }
}
