/**
 * The soundtrack, synthesised from the film's own beat map.
 *
 *   bun run scripts/make-audio.ts
 *
 * It imports `BEATS` from `src/timeline.ts`, so the audio cannot drift from the
 * cut: retime a beat and re-run this, and every hit moves with it. That is the
 * whole reason this is a script and not a music file — a track scored by ear
 * against a 40-second edit goes out of sync the first time a `life` changes.
 *
 * ── two clocks ────────────────────────────────────────────────────────────
 *
 * The score runs on two clocks at once, and that split is the whole design.
 *
 * The HITS run on the film's clock. The gaps between the film's landings are
 * 38, 84, 52, 84, 42, 102, 48, 84, 72, 72, 52, 84, 54, 84, 52, 102 frames —
 * there is no BPM that fits that, so nothing percussive is put on a grid.
 *
 * The MUSIC runs on a grid — and the grid was not chosen by taste, it was
 * SEARCHED FOR. Every tempo from 84 to 140 BPM was scored at every phase
 * against the seventeen landings, and one fits startlingly well:
 *
 *     104 BPM, phase 15 frames → 13 of 17 landings within 2 frames of a beat
 *
 * So the cut is already broadly on a 104 BPM grid, and a driving beat locks to
 * the picture instead of fighting it. That is the difference between a rhythm
 * section that feels tight and one that feels sloppy, and it is why there are
 * drums here at all: at the wrong tempo they would have been unusable.
 *
 * The two clocks are tied together twice over: by that shared grid, and by
 * ducking — the bed dips under every landing, so the music breathes with the
 * edit without being enslaved to it.
 */
import { writeFileSync } from "node:fs";
import { BEATS, DURATION, FPS } from "../src/timeline";

const SR = 48_000;
const N = Math.ceil((DURATION / FPS) * SR) + SR; // a second of tail for decays

/** Kept apart so the music can be ducked under the hits before they are mixed. */
const bedL = new Float32Array(N);
const bedR = new Float32Array(N);
const hitL = new Float32Array(N);
const hitR = new Float32Array(N);
/** Gain applied to the bed, 1 everywhere except under a landing. */
const duck = new Float32Array(N).fill(1);

type Buf = [Float32Array, Float32Array];
const BED: Buf = [bedL, bedR];
const HIT: Buf = [hitL, hitR];

const at = (frame: number) => Math.round((frame / FPS) * SR);
const TAU = Math.PI * 2;

/** Deterministic noise. Math.random would make every render a different mix. */
let seed = 0x9e3779b9;
function rnd() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296 - 0.5;
}

function add(buf: Buf, i: number, l: number, r: number) {
  if (i < 0 || i >= N) return;
  buf[0][i] += l;
  buf[1][i] += r;
}

/** Exponential decay, 0 → 1 over `attack` seconds then falling to ~0 by `dur`. */
function env(t: number, dur: number, attack: number, curve = 5) {
  if (t < 0 || t > dur) return 0;
  const a = attack <= 0 ? 1 : Math.min(1, t / attack);
  return a * Math.exp((-curve * t) / dur);
}

// ────────────────────────────────────────────────────── the music bed ────

const BPM = 104;
const BEAT = 60 / BPM; // 0.5769 s
const BAR = BEAT * 4; // 2.3077 s
const EIGHTH = BEAT / 2;
const SIXTEENTH = BEAT / 4;
const BARS_PER_CHORD = 2;
/**
 * Musical zero, in seconds. Frame 15 — the phase the search found. Everything
 * on the grid is measured from here, so the downbeats sit where the film's
 * landings already are.
 */
const T0 = 15 / FPS;
/** Seconds → bar index, and back. */
const barAt = (t: number) => Math.floor((t - T0) / BAR);
const barStart = (b: number) => T0 + b * BAR;

/**
 * i – VI – III – VII in A minor. Four chords, two bars each: a twenty-second
 * loop that fits the film twice over. Minor and unresolved — it never lands on
 * a tonic cadence, so it can loop without ever sounding like it finished.
 */
const PROG = [
  { bass: 110.0, notes: [220.0, 261.63, 329.63, 440.0] }, // Am
  { bass: 87.31, notes: [174.61, 220.0, 261.63, 349.23] }, // F
  { bass: 130.81, notes: [196.0, 261.63, 329.63, 392.0] }, // C
  { bass: 98.0, notes: [196.0, 246.94, 293.66, 392.0] }, // G
];

/**
 * Six steps against a bar of eight, so the figure walks a step further into the
 * bar every time round and does not resolve to the same note twice running.
 * A four-step pattern in 4/4 is a loop you hear; a six-step one is movement.
 */
const ARP = [0, 1, 2, 3, 2, 1];

const chordAt = (t: number) =>
  PROG[
    ((Math.floor(Math.max(0, t - T0) / (BAR * BARS_PER_CHORD)) % PROG.length) +
      PROG.length) %
      PROG.length
  ];

/** How present the bed is, over the film. Shape, so the 40 s has an arc. */
function bedShape(t: number) {
  const total = DURATION / FPS;
  const p = t / total;
  // short: the picture opens with tiles already in the air, so the score
  // cannot spend two seconds arriving. Nothing in this film fades up slowly.
  const fadeIn = Math.min(1, t / 0.9);
  const fadeOut = Math.min(1, Math.max(0, (total - t) / 2.4));
  // a breath before the lockup so the close has somewhere to land
  const dip = 1 - 0.4 * Math.exp(-(((p - 0.9) / 0.02) ** 2));
  return fadeIn * fadeOut * dip * (0.66 + 0.34 * Math.min(1, p * 1.4));
}

/** Sustained chord. Three partials a note, soft attack, overlapping releases. */
function pad() {
  const total = DURATION / FPS + 0.8;
  const span = BAR * BARS_PER_CHORD;
  for (let c = 0; c * span < total; c++) {
    const chord = PROG[c % PROG.length];
    const t0 = c * span;
    const dur = span + 0.9; // overlaps the next chord, so no seam
    const s0 = at(t0 * FPS);
    let lp = 0;
    for (let n = 0; n < dur * SR; n++) {
      const t = n / SR;
      const abs = t0 + t;
      // equal-power-ish attack and release around the chord's own window
      const a = Math.min(1, t / 0.5);
      const rel = Math.min(1, Math.max(0, (dur - t) / 0.9));
      let v = 0;
      for (const [i, f] of chord.notes.entries()) {
        const amp = 1 / (1.7 + i);
        v += Math.sin(TAU * f * abs) * amp;
        v += Math.sin(TAU * f * 2.002 * abs) * amp * 0.18;
      }
      // a slow filter so the pad is never quite the same two seconds running
      const cut = 700 + 420 * Math.sin(TAU * 0.037 * abs);
      lp += Math.min(0.45, (TAU * cut) / SR) * (v - lp);
      const g = 0.068 * a * rel * bedShape(abs);
      add(BED, s0 + n, lp * g, lp * g * 0.94);
    }
  }
}

/**
 * The arrangement, one entry per bar. This is what "dynamic" means here: the
 * film is 40 seconds and it cannot be one texture for all of it.
 *
 * `bar 8` is the drop — everything percussive stops for one bar and a riser
 * takes over. It falls across the tail of the wordless mark-swap beat and lifts
 * exactly as the integrations slab lands, so the biggest musical gesture in the
 * score happens on the film's only wordless picture gesture.
 *
 * A drop is not a dropout: the pad never stops, and the riser is louder at the
 * end of the bar than the drums were at the start of it.
 */
type Section = {
  kick: "none" | "half" | "four";
  hats: 0 | 8 | 16;
  clap: boolean;
  div: 8 | 16;
  gain: number;
};

function sectionFor(bar: number): Section {
  if (bar <= 1) return { clap: false, div: 8, gain: 0.5, hats: 0, kick: "half" };
  if (bar <= 3) return { clap: false, div: 8, gain: 0.75, hats: 8, kick: "half" };
  if (bar <= 7) return { clap: true, div: 16, gain: 1.05, hats: 16, kick: "four" };
  if (bar === 8) return { clap: false, div: 8, gain: 0, hats: 0, kick: "none" };
  if (bar <= 13) return { clap: true, div: 16, gain: 1.25, hats: 16, kick: "four" };
  return { clap: false, div: 8, gain: 0.7, hats: 8, kick: "half" };
}

/** The film's own ending overrides the grid: everything stops at the lockup. */
const STOP = BEATS[BEATS.length - 1].start / FPS;

// ── drum voices ────────────────────────────────────────────────────────────

function kick(t: number, gain = 1) {
  const s0 = at(t * FPS);
  const dur = 0.3;
  let phase = 0;
  for (let n = 0; n < dur * SR; n++) {
    const tt = n / SR;
    const f = 50 * (1 + 1.9 * Math.exp(-tt / 0.022));
    phase += (TAU * f) / SR;
    const body = Math.sin(phase) * env(tt, dur, 0.001, 5.5);
    const click = tt < 0.006 ? rnd() * 0.6 : 0;
    const v = (body + click) * gain * 0.64;
    add(BED, s0 + n, v, v);
  }
}

function hat(t: number, gain = 1, open = false) {
  const s0 = at(t * FPS);
  const dur = open ? 0.13 : 0.035;
  let hp = 0;
  let prev = 0;
  for (let n = 0; n < dur * SR; n++) {
    const tt = n / SR;
    const x = rnd() * 2;
    hp = 0.86 * (hp + x - prev); // one-pole high-pass: metal, not hiss
    prev = x;
    const v = hp * env(tt, dur, 0.0004, open ? 5 : 9) * gain * 0.23;
    add(BED, s0 + n, v * 0.82, v);
  }
}

function clap(t: number, gain = 1) {
  const s0 = at(t * FPS);
  // three fast taps then a body — what makes a clap read as a clap
  for (const [k, off] of [0, 0.008, 0.017].entries()) {
    const o = at((t + off) * FPS) - s0;
    for (let n = 0; n < 0.02 * SR; n++) {
      const v = rnd() * (1 - n / (0.02 * SR)) ** 2 * gain * 0.26 * (1 - k * 0.2);
      add(BED, s0 + o + n, v, v * 0.9);
    }
  }
  let lp = 0;
  for (let n = 0; n < 0.16 * SR; n++) {
    const tt = n / SR;
    lp += Math.min(0.45, (TAU * 1600) / SR) * (rnd() * 2 - lp);
    const v = lp * env(tt, 0.16, 0.004, 6) * gain * 0.2;
    add(BED, s0 + n, v * 0.9, v);
  }
}

/** A bar-long noise sweep. Used once, through the drop, to lift the return. */
function riser(t: number, dur: number, gain = 1) {
  const s0 = at(t * FPS);
  const n1 = Math.floor(dur * SR);
  let lp = 0;
  let bp = 0;
  for (let n = 0; n < n1; n++) {
    const p = n / n1;
    const fq = Math.min(0.45, (TAU * (240 + 5200 * p * p)) / SR);
    const hp = rnd() * 2 - lp - 0.75 * bp;
    bp += fq * hp;
    lp += fq * bp;
    const v = bp * p ** 1.5 * gain * 0.5;
    add(BED, s0 + n, v, v * 0.9);
  }
}

/**
 * The rhythm section. Kick, hats, clap, and a sixteenth-note bass — written
 * bar by bar off `sectionFor`, so the energy of the track is one table.
 */
function drums() {
  for (let b = 0; barStart(b) < STOP; b++) {
    const sec = sectionFor(b);
    const t0 = barStart(b);
    if (t0 < 0) continue;
    const g = sec.gain * bedShape(t0);

    if (sec.kick === "four") {
      for (let i = 0; i < 4; i++) kick(t0 + i * BEAT, g);
      kick(t0 + 3 * BEAT + EIGHTH, g * 0.5); // the push into the next bar
    } else if (sec.kick === "half") {
      kick(t0, g);
      kick(t0 + 2 * BEAT, g);
    }

    if (sec.hats) {
      const step = sec.hats === 16 ? SIXTEENTH : EIGHTH;
      const per = sec.hats === 16 ? 16 : 8;
      for (let i = 0; i < per; i++) {
        const onBeat = sec.hats === 16 ? i % 4 === 0 : i % 2 === 0;
        const accent = onBeat ? 1 : i % 2 === 0 ? 0.6 : 0.42;
        hat(t0 + i * step, g * accent, sec.hats === 16 && i % 8 === 6);
      }
    }

    if (sec.clap) {
      clap(t0 + BEAT, g * 0.85);
      clap(t0 + 3 * BEAT, g * 0.85);
    }

    if (sec.gain > 0) bassBar(t0, sec.div, g);
  }

  // the one riser, filling the drop bar
  riser(barStart(8), BAR, 0.9 * bedShape(barStart(8)));
}

/**
 * The bass. A sixteenth pattern rather than one sustained note a bar — this is
 * where most of the groove lives. `1` is the root, `2` the octave, `5` the
 * fifth, `.` a rest.
 */
const BASS_16 = ["1", ".", "1", ".", "5", ".", "1", "2", ".", "1", ".", ".", "5", ".", "2", "."];
const BASS_8 = ["1", ".", "5", ".", "1", ".", "2", "."];

function bassBar(t0: number, div: 8 | 16, gain: number) {
  const pat = div === 16 ? BASS_16 : BASS_8;
  const step = div === 16 ? SIXTEENTH : EIGHTH;
  const chord = chordAt(t0);
  for (const [i, sym] of pat.entries()) {
    if (sym === ".") continue;
    const f =
      sym === "1" ? chord.bass : sym === "2" ? chord.bass * 2 : chord.bass * 1.5;
    const t = t0 + i * step;
    if (t >= STOP) return;
    const s0 = at(t * FPS);
    const dur = step * 1.6;
    for (let n = 0; n < dur * SR; n++) {
      const tt = n / SR;
      const e = env(tt, dur, 0.004, 4.5);
      const v =
        (Math.sin(TAU * f * tt) * 0.8 + Math.sin(TAU * (f / 2) * tt) * 0.45) *
        e *
        gain *
        0.34;
      add(BED, s0 + n, v, v);
    }
  }
}

/**
 * The arpeggio. Sixteenths where the arrangement asks for them, eighths where
 * it does not, and a six-step figure either way so it walks through the bar and
 * never resolves to the same note twice running.
 */
function arp() {
  let step = 0;
  for (let t = T0; t < STOP; step++) {
    const b = barAt(t);
    const sec = sectionFor(b);
    const div = sec.div;
    const dt = div === 16 ? SIXTEENTH : EIGHTH;
    if (sec.gain <= 0) {
      t += dt;
      continue;
    }
    const chord = chordAt(t);
    const note = chord.notes[ARP[step % ARP.length]];
    const gain = 0.05 * bedShape(t) * sec.gain * (step % 2 === 0 ? 1 : 0.7);
    const s0 = at(t * FPS);
    const dur = div === 16 ? 0.2 : 0.3;
    for (let n = 0; n < dur * SR; n++) {
      const tt = n / SR;
      let v = Math.sin(TAU * note * tt) * env(tt, dur, 0.003, 6);
      if (div === 16) {
        v += Math.sin(TAU * note * 2 * tt) * env(tt, dur, 0.003, 9) * 0.35;
      }
      const pan = step % 2 === 0 ? 0.24 : -0.24;
      const g = v * gain;
      add(BED, s0 + n, g * (1 - pan), g * (1 + pan));
    }
    t += dt;
  }
}

// ────────────────────────────────────────────────────────────── voices ────

/** The block landing. A dull low thud — the floor of the mix, once per slab. */
function thock(frame: number, gain = 1, freq = 66) {
  const dur = 0.75;
  const s0 = at(frame);
  let phase = 0;
  for (let n = 0; n < dur * SR; n++) {
    const t = n / SR;
    const f = freq * (1 + 1.4 * Math.exp(-t / 0.045));
    phase += (TAU * f) / SR;
    const body = Math.sin(phase) * env(t, dur, 0.002, 4.2);
    const click = t < 0.02 ? rnd() * (1 - t / 0.02) ** 2 * 0.5 : 0;
    const v = (body * 0.9 + click) * gain;
    add(HIT, s0 + n, v, v);
  }
  // and the bed gets out of its way
  duckAt(frame, 0.34 * gain, 0.42);
}

/** The text-break arrival: three partials, a mallet rather than a chime. */
function bell(frame: number, freq: number, gain = 1, dur = 2.2) {
  const s0 = at(frame);
  const parts = [
    [1, 1, 1],
    [2.01, 0.34, 1.7],
    [3.02, 0.13, 2.6],
  ];
  for (let n = 0; n < dur * SR; n++) {
    const t = n / SR;
    let v = 0;
    for (const [mult, amp, decay] of parts) {
      v += Math.sin(TAU * freq * mult * t) * amp * env(t, dur, 0.008, 4 * decay);
    }
    v *= gain * 0.36;
    add(HIT, s0 + n, v, v);
  }
  duckAt(frame, 0.22 * gain, 0.36);
}

/** Air: a noise band sweeping up, under everything that arrives or leaves. */
function air(
  frame: number,
  dur: number,
  gain: number,
  fromHz: number,
  toHz: number,
  swellAt = 0.75,
) {
  const s0 = at(frame);
  const n1 = Math.floor(dur * SR);
  let lp = 0;
  let bp = 0;
  for (let n = 0; n < n1; n++) {
    const p = n / n1;
    const cut = fromHz + (toHz - fromHz) * p * p;
    const fq = Math.min(0.45, (TAU * cut) / SR);
    const hp = rnd() * 2 - lp - 0.9 * bp;
    bp += fq * hp;
    lp += fq * bp;
    const shape =
      p < swellAt
        ? (p / swellAt) ** 1.6
        : Math.max(0, 1 - (p - swellAt) / (1 - swellAt)) ** 1.4;
    const v = bp * shape * gain;
    add(HIT, s0 + n, v, v * 0.86);
  }
}

/** Weight under a launch: a sine sliding down and out. */
function subDrop(frame: number, gain = 1, from = 90, to = 32, dur = 0.9) {
  const s0 = at(frame);
  let phase = 0;
  for (let n = 0; n < dur * SR; n++) {
    const t = n / SR;
    const f = from + (to - from) * (t / dur) ** 0.6;
    phase += (TAU * f) / SR;
    const v = Math.sin(phase) * env(t, dur, 0.01, 3.4) * gain;
    add(HIT, s0 + n, v, v);
  }
}

/** A small dry click — terminal lines, tiles snapping. `pan` is −1..1. */
function tick(frame: number, gain = 1, pan = 0, bright = 2600) {
  const s0 = at(frame);
  const dur = 0.06;
  let lp = 0;
  let bp = 0;
  for (let n = 0; n < dur * SR; n++) {
    const t = n / SR;
    const fq = Math.min(0.45, (TAU * bright) / SR);
    const hp = rnd() * 2 - lp - 1.1 * bp;
    bp += fq * hp;
    lp += fq * bp;
    const v = bp * env(t, dur, 0.0008, 9) * gain;
    add(HIT, s0 + n, v * (1 - Math.max(0, pan)), v * (1 + Math.min(0, pan)));
  }
}

/** Dip the bed for `dur` seconds from `frame`, by `depth` (0..1). */
function duckAt(frame: number, depth: number, dur: number) {
  const s0 = at(frame);
  const n1 = Math.floor(dur * SR);
  for (let n = 0; n < n1; n++) {
    const i = s0 + n;
    if (i < 0 || i >= N) continue;
    // instant dip, exponential recovery — the shape a compressor makes
    const g = 1 - depth * Math.exp(-(n / SR) / (dur * 0.32));
    if (g < duck[i]) duck[i] = g;
  }
}

// ────────────────────────────────────────────────────────────── the score ────

const isBreak = (id: string) => /Break$|^markSwap$/.test(id);
const beat = (id: string) => {
  const b = BEATS.find((x) => x.id === id);
  if (!b) throw new Error(`no beat ${id}`);
  return b;
};

pad();
drums();
arp();

/** A minor pentatonic. The seven breaks walk up it, in order. */
const WALK = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];
let walk = 0;

for (const b of BEATS) {
  const land = b.start + 13;
  const launch = b.start + b.life - 10;

  if (b.id === "mark") {
    for (let i = 0; i < 6; i++) {
      // tiles seat at ~8 + i*2.5 now that the assembly starts at frame 0
      tick(b.start + 8 + i * 2.5, 0.5, i % 2 ? 0.4 : -0.4, 3200);
    }
    thock(22, 0.8);
  } else if (isBreak(b.id)) {
    air(b.start - 2, 0.55, 0.24, 300, 2200);
    bell(land - 2, WALK[walk % WALK.length], b.id === "markSwap" ? 0.7 : 1);
    walk++;
  } else if (b.id === "lockup") {
    air(b.start, 0.7, 0.3, 240, 1800);
    thock(b.start + 12, 1.05, 58);
    for (const [i, f] of [110, 164.81, 220, 261.63].entries()) {
      bell(b.start + 16 + i * 3, f, 0.5, 2.3);
    }
  } else {
    air(b.start - 1, 0.42, 0.2, 260, 1900);
    thock(land, 1);
  }

  if (b.id !== "lockup") {
    air(launch + 2, 0.5, 0.26, 700, 5200, 0.55);
    subDrop(launch + 4, 0.5);
  }
}

// ── the beats that have something of their own to say ──────────────────────

{
  const d = beat("dashboard");
  for (let f = d.start + 20; f < d.start + d.life - 22; f += 3) {
    tick(f, 0.055, ((f % 7) - 3) / 6, 4200);
  }
}

{
  const m = beat("markSwap");
  for (let i = 0; i < 6; i++) {
    const t0 = m.start + 4 + 18 + i * 1.6;
    tick(t0, 0.34, i % 2 ? 0.55 : -0.55, 3000);
    thock(t0 + 9, 0.3, 96 + i * 6);
  }
}

{
  const ins = beat("install");
  for (let f = ins.start + 16; f < ins.start + 16 + 26; f += 2) {
    tick(f, 0.05, 0.2, 5200);
  }
  for (const l of [46, 54, 62, 68, 84]) {
    tick(ins.start + l, 0.2, -0.25, 3400);
  }
}

// ────────────────────────────────────────────────────────────── mastering ────

const rawBedL = Float32Array.from(bedL);
const rawBedR = Float32Array.from(bedR);
for (let i = 0; i < N; i++) {
  rawBedL[i] *= duck[i];
  rawBedR[i] *= duck[i];
}

/**
 * Trim before the limiter. Everything below is scaled by this and the peak
 * normalise puts the level back afterwards, so the only thing it changes is
 * how hard `tanh` has to work: at full level the mix arrived 4.1 dB over and
 * the limiter was pulling transients down by four decibels, which is
 * compression, not glue.
 */
const TRIM = 0.72;
const DRIVE = 1.05;
let peak = 0;
let raw = 0;
let squashed = 0;
for (let i = 0; i < N; i++) {
  const rl = (bedL[i] * duck[i] + hitL[i]) * TRIM;
  const rr = (bedR[i] * duck[i] + hitR[i]) * TRIM;
  raw = Math.max(raw, Math.abs(rl), Math.abs(rr));
  if (Math.abs(rl) * DRIVE > 0.8 || Math.abs(rr) * DRIVE > 0.8) squashed++;
  const l = Math.tanh(rl * DRIVE);
  const r = Math.tanh(rr * DRIVE);
  bedL[i] = l;
  bedR[i] = r;
  peak = Math.max(peak, Math.abs(l), Math.abs(r));
}
const norm = peak > 0 ? 0.891 / peak : 1;

const bytes = Buffer.alloc(44 + N * 4);
bytes.write("RIFF", 0);
bytes.writeUInt32LE(36 + N * 4, 4);
bytes.write("WAVEfmt ", 8);
bytes.writeUInt32LE(16, 16);
bytes.writeUInt16LE(1, 20);
bytes.writeUInt16LE(2, 22);
bytes.writeUInt32LE(SR, 24);
bytes.writeUInt32LE(SR * 4, 28);
bytes.writeUInt16LE(4, 32);
bytes.writeUInt16LE(16, 34);
bytes.write("data", 36);
bytes.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  bytes.writeInt16LE(Math.round(bedL[i] * norm * 32767), 44 + i * 4);
  bytes.writeInt16LE(Math.round(bedR[i] * norm * 32767), 46 + i * 4);
}

writeFileSync("public/soundtrack.wav", bytes);

/**
 * `STEMS=1 bun run scripts/make-audio.ts` also writes the two layers on their
 * own. Not shipped — it exists because the mixed file cannot answer questions
 * like "is the drop actually dropping": the film's own hits keep playing
 * through it, so a measurement of the mix says the bed is still there when it
 * is not.
 */
if (process.env.STEMS) {
  const stem = (name: string, l: Float32Array, r: Float32Array) => {
    const b = Buffer.alloc(44 + N * 4);
    b.write("RIFF", 0);
    b.writeUInt32LE(36 + N * 4, 4);
    b.write("WAVEfmt ", 8);
    b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20);
    b.writeUInt16LE(2, 22);
    b.writeUInt32LE(SR, 24);
    b.writeUInt32LE(SR * 4, 28);
    b.writeUInt16LE(4, 32);
    b.writeUInt16LE(16, 34);
    b.write("data", 36);
    b.writeUInt32LE(N * 4, 40);
    for (let i = 0; i < N; i++) {
      b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l[i] * 32767))), 44 + i * 4);
      b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r[i] * 32767))), 46 + i * 4);
    }
    writeFileSync(name, b);
  };
  stem("out/stem-bed.wav", rawBedL, rawBedR);
  stem("out/stem-hits.wav", hitL, hitR);
  console.log("  stems → out/stem-bed.wav, out/stem-hits.wav");
}
console.log(
  `public/soundtrack.wav — ${(N / SR).toFixed(2)}s · ${BPM} BPM bed\n` +
    `  pre-limiter peak ${(20 * Math.log10(raw)).toFixed(1)} dBFS · ` +
    `soft-clip touches ${((squashed / N) * 100).toFixed(2)}% of samples`,
);
