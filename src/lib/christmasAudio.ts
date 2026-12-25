// Lightweight Web Audio API synthesized festive holiday chime music box
// Plays "We Wish You A Merry Christmas" using bell/chime harmonics with zero external MP3 assets

const NOTES: { [key: string]: number } = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
  A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
  F5: 698.46, G5: 783.99, A5: 880.00,
};

const MELODY: Array<{ note: string; dur: number }> = [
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
  { note: 'G4', dur: 0.70 },
];

function scheduleMelody(ctx: AudioContext, destination: AudioNode) {
  let currentTime = ctx.currentTime + 0.1;

  MELODY.forEach(({ note, dur }) => {
    const freq = NOTES[note];
    if (!freq) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, currentTime);

    gain.gain.setValueAtTime(0.001, currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, currentTime + dur * 1.5);

    const oscHarmonic = ctx.createOscillator();
    const gainHarmonic = ctx.createGain();
    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, currentTime);

    gainHarmonic.gain.setValueAtTime(0.001, currentTime);
    gainHarmonic.gain.exponentialRampToValueAtTime(0.09, currentTime + 0.02);
    gainHarmonic.gain.exponentialRampToValueAtTime(0.001, currentTime + dur * 0.8);

    osc.connect(gain);
    gain.connect(destination);

    oscHarmonic.connect(gainHarmonic);
    gainHarmonic.connect(destination);

    osc.start(currentTime);
    oscHarmonic.start(currentTime);

    osc.stop(currentTime + dur * 1.5);
    oscHarmonic.stop(currentTime + dur * 0.8);

    currentTime += dur;
  });
}

export function playHolidayChimes(): () => void {
  if (typeof window === 'undefined') return () => {};

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return () => {};

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    scheduleMelody(ctx, ctx.destination);

    return () => {
      try {
        ctx.close();
      } catch {}
    };
  } catch {
    return () => {};
  }
}

export function createHolidayChimesStream(): { stream: MediaStream | null; stop: () => void } {
  if (typeof window === 'undefined') return { stream: null, stop: () => {} };

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return { stream: null, stop: () => {} };

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    if (typeof ctx.createMediaStreamDestination !== 'function') {
      ctx.close();
      return { stream: null, stop: () => {} };
    }

    const dest = ctx.createMediaStreamDestination();
    scheduleMelody(ctx, dest);

    return {
      stream: dest.stream,
      stop: () => {
        try {
          ctx.close();
        } catch {}
      },
    };
  } catch {
    return { stream: null, stop: () => {} };
  }
}
