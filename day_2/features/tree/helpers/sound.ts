type Note = [semitone: number | null, beats: number];

const JINGLE: Note[] = [
  [4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2],
  [4, 1], [7, 1], [0, 1.5], [2, 0.5], [4, 4],
  [5, 1], [5, 1], [5, 1.5], [5, 0.5], [5, 1], [4, 1], [4, 1], [4, 0.5], [4, 0.5],
  [4, 1], [2, 1], [2, 1], [4, 1], [2, 2], [7, 2],
  [4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2],
  [4, 1], [7, 1], [0, 1.5], [2, 0.5], [4, 4],
  [5, 1], [5, 1], [5, 1.5], [5, 0.5], [5, 1], [4, 1], [4, 1], [4, 0.5], [4, 0.5],
  [7, 1], [7, 1], [5, 1], [2, 1], [0, 4],
];

const WISH: Note[] = [
  [-5, 1], [0, 1], [0, 0.5], [2, 0.5], [0, 0.5], [-1, 0.5], [-3, 1], [-3, 1],
  [-3, 1], [2, 1], [2, 0.5], [4, 0.5], [2, 0.5], [0, 0.5], [-1, 1], [-5, 1],
  [-5, 1], [4, 1], [4, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [0, 1], [-3, 1],
  [-5, 0.5], [-5, 0.5], [-3, 1], [2, 1], [-1, 1], [0, 2], [null, 1],
];

const SONGS = [
  { notes: JINGLE, beat: 0.3, bar: 4 },
  { notes: WISH, beat: 0.36, bar: 3 },
];

let context: AudioContext | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | undefined;
let songIndex = 0;

function audio() {
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

function pluck(
  frequency: number,
  start: number,
  length: number,
  volume: number,
  output: AudioNode,
) {
  const ctx = audio();
  for (const [ratio, level] of [
    [1, 1],
    [2.01, 0.35],
    [4.2, 0.12],
  ]) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.frequency.value = frequency * ratio;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume * level, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length / ratio ** 0.4);
    oscillator.connect(gain).connect(output);
    oscillator.start(start);
    oscillator.stop(start + length);
  }
}

function jingle(start: number, volume: number, output: AudioNode) {
  const ctx = audio();
  for (const frequency of [5200, 6400, 7900]) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
    oscillator.connect(gain).connect(output);
    oscillator.start(start);
    oscillator.stop(start + 0.1);
  }
}

const pitch = (semitone: number) => 523.25 * 2 ** (semitone / 12);

export function playHang() {
  const ctx = audio();
  pluck(pitch(7 + Math.floor(Math.random() * 3) * 2.5), ctx.currentTime, 0.7, 0.07, ctx.destination);
}

export function playBell() {
  const ctx = audio();
  pluck(pitch(12), ctx.currentTime, 1.4, 0.1, ctx.destination);
  pluck(pitch(16), ctx.currentTime + 0.12, 1.4, 0.07, ctx.destination);
}

export function playGift() {
  const ctx = audio();
  [0, 4, 7, 12].forEach((note, i) =>
    pluck(pitch(note), ctx.currentTime + i * 0.07, 0.9, 0.08, ctx.destination),
  );
}

export function playShake() {
  const ctx = audio();
  for (let i = 0; i < 9; i++) {
    jingle(ctx.currentTime + i * 0.085, 0.022 * (1 - i / 11), ctx.destination);
  }
}

export function playSleigh() {
  const ctx = audio();
  for (let i = 0; i < 34; i++) {
    const swell = Math.sin((i / 33) * Math.PI);
    jingle(ctx.currentTime + 0.6 + i * 0.26, 0.002 + 0.02 * swell, ctx.destination);
  }
}

function playSong() {
  const ctx = audio();
  if (!musicGain) return;
  const song = SONGS[songIndex % SONGS.length];
  songIndex += 1;
  let time = ctx.currentTime + 0.1;
  let beat = 0;
  for (const [semitone, beats] of song.notes) {
    if (semitone !== null) {
      pluck(pitch(semitone), time, 0.5 + beats * 0.5, 0.09, musicGain);
      if (beat % song.bar === 0) {
        pluck(pitch(semitone) / 4, time, 1.2, 0.06, musicGain);
      }
    }
    for (let i = 0; i < beats; i++) {
      jingle(time + i * song.beat, 0.008, musicGain);
    }
    time += beats * song.beat;
    beat += beats;
  }
  musicTimer = window.setTimeout(
    playSong,
    (time - ctx.currentTime + 0.8) * 1000,
  );
}

export function startMusic() {
  stopMusic();
  const ctx = audio();
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.8;
  musicGain.connect(ctx.destination);
  playSong();
}

export function stopMusic() {
  window.clearTimeout(musicTimer);
  if (musicGain && context) {
    musicGain.gain.linearRampToValueAtTime(0, context.currentTime + 0.15);
    const old = musicGain;
    window.setTimeout(() => old.disconnect(), 300);
  }
  musicGain = null;
}
