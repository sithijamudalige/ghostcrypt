// Lightweight Web Audio API synthesized festive holiday chime music box
// Plays "We Wish You A Merry Christmas" & "Jingle Bells" using bell/chime harmonics with zero external MP3 assets

export function playHolidayChimes(): () => void {
  if (typeof window === 'undefined') return () => {};

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return () => {};

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    // Note frequencies (Hz)
    const notes: { [key: string]: number } = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
      A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
      F5: 698.46, G5: 783.99, A5: 880.00
    };

    // Melody: "We Wish You a Merry Christmas"
    const melody: Array<{ note: string; dur: number }> = [
      { note: 'D4', dur: 0.35 },
      { note: 'G4', dur: 0.35 },
      { note: 'G4', dur: 0.18 },
      { note: 'A4', dur: 0.18 },
      { note: 'G4', dur: 0.18 },
      { note: 'F4', dur: 0.18 },
      { note: 'E4', dur: 0.35 },
      { note: 'E4', dur: 0.35 },
      { note: 'E4', dur: 0.35 },
      { note: 'A4', dur: 0.35 },
      { note: 'A4', dur: 0.18 },
      { note: 'B4', dur: 0.18 },
      { note: 'A4', dur: 0.18 },
      { note: 'G4', dur: 0.18 },
      { note: 'F4', dur: 0.35 },
      { note: 'D4', dur: 0.35 },
      { note: 'D4', dur: 0.35 },
      { note: 'B4', dur: 0.35 },
      { note: 'B4', dur: 0.18 },
      { note: 'C5', dur: 0.18 },
      { note: 'B4', dur: 0.18 },
      { note: 'A4', dur: 0.18 },
      { note: 'G4', dur: 0.35 },
      { note: 'E4', dur: 0.35 },
      { note: 'D4', dur: 0.18 },
      { note: 'D4', dur: 0.18 },
      { note: 'E4', dur: 0.35 },
      { note: 'A4', dur: 0.35 },
      { note: 'F4', dur: 0.35 },
      { note: 'G4', dur: 0.70 }
    ];

    let currentTime = ctx.currentTime + 0.1;

    melody.forEach(({ note, dur }) => {
      const freq = notes[note];
      if (!freq) return;

      // Primary bell tone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, currentTime);

      // Bell decay envelope
      gain.gain.setValueAtTime(0.001, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, currentTime + dur * 1.5);

      // Shimmer harmonic (an octave higher, gentle)
      const oscHarmonic = ctx.createOscillator();
      const gainHarmonic = ctx.createGain();
      oscHarmonic.type = 'triangle';
      oscHarmonic.frequency.setValueAtTime(freq * 2, currentTime);

      gainHarmonic.gain.setValueAtTime(0.001, currentTime);
      gainHarmonic.gain.exponentialRampToValueAtTime(0.08, currentTime + 0.02);
      gainHarmonic.gain.exponentialRampToValueAtTime(0.001, currentTime + dur * 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      oscHarmonic.connect(gainHarmonic);
      gainHarmonic.connect(ctx.destination);

      osc.start(currentTime);
      oscHarmonic.start(currentTime);

      osc.stop(currentTime + dur * 1.5);
      oscHarmonic.stop(currentTime + dur * 0.8);

      currentTime += dur;
    });

    return () => {
      try {
        ctx.close();
      } catch {}
    };
  } catch {
    return () => {};
  }
}
