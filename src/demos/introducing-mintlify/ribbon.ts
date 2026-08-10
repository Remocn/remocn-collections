/**
 * ===========================================================================
 * THE FIND — mintlify.com's hero is a pure function, so it can be a film
 * ===========================================================================
 *
 * The first thing on mintlify.com is a full-bleed `<canvas>`. Their bundle
 * calls the component `RibbonCanvas` and the draw call `drawRibbonFrame`, and
 * pulling it apart turns up the reason this film exists:
 *
 *     generateLinePoints(lineIndex, time, settings) -> {x, y}[]
 *
 * Their hero has NO state. No particle array that gets stepped, no velocity
 * that accumulates, no RNG that advances. Every point of every line at every
 * instant is computed from (which line, how far along it, what time it is) and
 * a settings object — and the randomness is a seeded integer hash of the line
 * index, never `Math.random()`. It is, by construction, exactly the thing
 * Remotion needs: `t = frame / fps` and the field is correct on any frame, in
 * any order, on any machine.
 *
 * So this is a verbatim port. The maths below is theirs — the two-harmonic sum,
 * the `twist` cross-term, the `bulge` envelope, the `spin` phase, the comet
 * particles with their transparent tails, the `% 1e5 / 1e5` hash — reproduced
 * operator-for-operator, because the constants only mean anything together.
 * `DEFAULT_SETTINGS` is their shipped configuration, unchanged.
 *
 * ---------------------------------------------------------------------------
 * Why the port is the whole cut, and not just the background
 * ---------------------------------------------------------------------------
 *
 * Because the field is a function of a settings object, every number in that
 * object is animatable — and one of them is load-bearing:
 *
 *     amplitude: 163  ->  0     the field FLATTENS into 24 straight rules
 *
 * At amplitude 0 the ribbons are not a decoration any more. They are evenly
 * spaced horizontal lines: the rules of a documentation page, the rows of a
 * table, the lines of a code block, the edges of a card. So the ambient brand
 * texture and the product UI are THE SAME OBJECT at two values of one number,
 * and the film can move between "knowledge in motion" and "a page you can read"
 * without a cut, a wipe, a fade, or a single pixel of scene travel.
 *
 * That is the film's only verb: RESOLVE. The field resolves into an answer;
 * the answer dissolves back into the field. Nothing ever slides.
 */

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export type RibbonAnim = "spin" | "flow" | "morph" | "breathe";

export type RibbonSettings = {
  width: number;
  height: number;
  /** How many ribbons. Their hero runs 24. */
  count: number;
  /** Points sampled per ribbon. 81 on the real thing. */
  resolution: number;
  /** Vertical gap between adjacent ribbons, in px, before amplitude. */
  spacing: number;
  /** THE dial. 163 is a field; 0 is a stack of straight rules. */
  amplitude: number;
  frequency: number;
  /** Per-line phase offset — what makes the field a weave and not a stack. */
  phase: number;
  /** Weight of the second harmonic. */
  twist: number;
  /** Envelope that fattens the middle of each line and pins its ends. */
  bulge: number;
  /** Weight of the non-periodic cross term. */
  morph: number;
  anim: RibbonAnim;
  strokeWidth: number;
  opacity: number;
  gradientStart: string;
  gradientEnd: string;
  /** `null` leaves the canvas transparent so it can sit over the page ground. */
  background: string | null;
  particlesOn: boolean;
  particleColors: readonly string[];
  particleCount: number;
  particleSize: number;
  particleLength: number;
  particleFade: boolean;
  particleSpeed: number;
  particleCoverage: number;
  particleRandom: boolean;
  /** Fraction of lines that carry a particle at all. 0.32 on the real thing. */
  particleSparse: number;
  particleVariance: number;
  particleSeed: number;
  rotate: number;
  /** Fraction of the line length faded out at each end, 0..0.5. */
  edgeFade: number;
  edgeFadeStart?: number;
  edgeFadeEnd?: number;
};

/**
 * Their shipped configuration, byte-for-byte out of the bundle.
 *
 * Two values are worth reading twice. `gradientEnd` is `#baff24` — a LIME, not
 * a green; the field is a travel from mint to lime and the brand's own token
 * ramp (`--color-gradient-green-1..6`) is the same journey. And
 * `particleColors` is purple/amber/blue/pink: the only four chromatic values
 * anywhere in Mintlify's system, spent on the dots moving along the field
 * rather than on the field itself.
 *
 * `background` is `#ffffff` upstream. It is `null` here because this film
 * paints its own warm-paper ground once, underneath everything, and never
 * repaints it — a canvas that clears to opaque white on every frame is a
 * one-frame flash of the wrong ground on any frame where the field is hidden.
 */
export const DEFAULT_SETTINGS: RibbonSettings = {
  width: 1720,
  height: 1080,
  count: 24,
  resolution: 81,
  spacing: 4.9,
  amplitude: 163,
  frequency: 0.75,
  phase: 0.14,
  twist: 0.41,
  bulge: 0.66,
  morph: 0.5,
  anim: "spin",
  strokeWidth: 1,
  opacity: 1,
  gradientStart: "#18e299",
  gradientEnd: "#baff24",
  background: null,
  particlesOn: true,
  particleColors: ["#d87cff", "#ffa723", "#44aeff", "#ffa3d3"],
  particleCount: 1,
  particleSize: 3,
  particleLength: 88,
  particleFade: true,
  particleSpeed: 1.15,
  particleCoverage: 1,
  particleRandom: true,
  particleSparse: 0.32,
  particleVariance: 0,
  particleSeed: 2025,
  rotate: 0,
  edgeFade: 0,
};

// ---------------------------------------------------------------------------
// The seeded hash
// ---------------------------------------------------------------------------

/**
 * Their integer hash, reproduced operator-for-operator.
 *
 * The `* 0x4bf19f61` is a plain float multiply and not `Math.imul`, so it runs
 * past 2^53 and loses low bits — which makes it a worse hash and an exactly
 * reproducible one. Swapping in `Math.imul` would be "correcting" it into a
 * different field with different particles on different lines. Left alone.
 */
export const hash3 = (a: number, b: number, seed: number): number => {
  let n = (0x165667b1 * a + 0x27d4eb2f * b + 0x3a8f05c5 * seed) | 0;
  n = (n ^ (n >>> 13)) * 0x4bf19f61;
  return (((n ^= n >>> 16) >>> 0) % 1e5) / 1e5;
};

const smoothstep = (t: number) => t * t * (3 - 2 * t);

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

export type Pt = { x: number; y: number };

/**
 * The shape term for one point on one ribbon.
 *
 * `h` is the fundamental and `p` the second harmonic at half the spatial
 * frequency running the other way; `twist` sets how much of `p` is mixed in,
 * which is what stops the field reading as a sine wave. `bulge` is an envelope
 * in `sin(u * PI)`, zero at both ends — that is why every ribbon is pinned at
 * the frame edges and only the middle breathes.
 *
 * Under the shipped `anim: "spin"` only `p` carries a time term (`0.7 * time`),
 * so the fundamental and the cross term are STANDING and the whole visible
 * motion of mintlify.com's hero is one harmonic sliding through a fixed one.
 * That is why it drifts instead of scrolling.
 */
const shapeAt = (
  line: number,
  u: number,
  time: number,
  s: RibbonSettings,
): { yOffset: number; lineOffset: number } => {
  const count = s.count;
  const linePhase = s.phase * (line - (count - 1) / 2);
  const w = s.frequency * Math.PI * 2;
  const env = 1 + s.bulge * Math.sin(u * Math.PI);

  let flow = 0;
  let morphT = 0;
  let breathe = 1;
  let spin = 0;
  if (s.anim === "flow") flow = 0.8 * time;
  if (s.anim === "morph") morphT = 0.6 * time;
  if (s.anim === "breathe") breathe = 1 + 0.35 * Math.sin(1.2 * time);
  if (s.anim === "spin") spin = 0.7 * time;

  const h = Math.sin(w * u + linePhase + flow);
  const p = Math.sin(0.5 * w * u - 2 * linePhase + 0.7 * flow + spin);
  let m = 0;
  if (s.morph > 0) {
    m =
      Math.sin(3.7 * u + morphT + 0.2 * line) *
      Math.cos(2.1 * u - 0.5 * morphT + 0.13 * line);
  }

  return {
    yOffset: (h + s.twist * p + s.morph * m) * 0.5 * env * breathe,
    lineOffset:
      ((count <= 1 ? 0.5 : line / (count - 1)) - 0.5) * s.count * s.spacing,
  };
};

/**
 * Every point of one ribbon at one instant. Pure — no cache, no mutation.
 *
 * Upstream this writes into a module-level array it reuses across calls. That
 * is a legitimate optimisation for a 60fps browser loop and a liability in a
 * renderer that may draw frames out of order or concurrently, so the buffer is
 * gone and each call allocates. At 24x81 points it costs nothing measurable.
 */
export const generateLinePoints = (
  line: number,
  time: number,
  s: RibbonSettings,
): Pt[] => {
  const segments = Math.max(2, s.resolution) - 1;
  const midY = s.height / 2;
  const midX = s.width / 2;
  const rot = (s.rotate * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);

  const pts: Pt[] = new Array(segments + 1);
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const f = shapeAt(line, u, time, s);
    const x = u * s.width;
    const y = midY + f.lineOffset + f.yOffset * s.amplitude;
    if (rot === 0) {
      pts[i] = { x, y };
    } else {
      const dx = x - midX;
      const dy = y - midY;
      pts[i] = {
        x: midX + dx * cos - dy * sin,
        y: midY + dx * sin + dy * cos,
      };
    }
  }
  return pts;
};

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

const rgbOf = (hex: string): [number, number, number] => {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
};

const rgba = (hex: string, a: number) => {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
};

/**
 * One entry per ribbon, stepped across the mint->lime ramp.
 *
 * The gradient is per-LINE, not along a line: line 0 is #18e299 and line 23 is
 * #baff24 and each stroke is a single flat colour. Colour therefore encodes
 * depth in the stack rather than progress along a path.
 */
const rampFor = (s: RibbonSettings) => {
  const out: { solid: string; clear: string; full: string }[] = [];
  for (let i = 0; i < s.count; i++) {
    const t = s.count <= 1 ? 0 : i / (s.count - 1);
    const a = rgbOf(s.gradientStart);
    const b = rgbOf(s.gradientEnd);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    out.push({
      solid: `rgb(${r},${g},${bl})`,
      clear: `rgba(${r},${g},${bl},0)`,
      full: `rgba(${r},${g},${bl},${s.opacity})`,
    });
  }
  return out;
};

// ---------------------------------------------------------------------------
// Particles
// ---------------------------------------------------------------------------

/**
 * Where one particle is on one ribbon at one instant, or `null` if it is in the
 * gap between runs.
 *
 * The period is the travel time plus a fixed 2.2s of dead air, so a line is
 * empty more often than it is busy — the field reads as intermittent traffic
 * rather than a conveyor. `fade` ramps in over the first 18% and out over the
 * last 32%, so a particle is never born or killed at full opacity.
 */
const particleAt = (
  line: number,
  index: number,
  time: number,
  s: RibbonSettings,
): { u: number; fade: number } | null => {
  const travel = Math.max(0.8, 3.4 / Math.max(0.15, Math.abs(s.particleSpeed)));
  const period = travel + 2.2;
  const lineOffset = 0.18 * line;
  const jitter = 1.8 * hash3(line, 17 * index + 3, s.particleSeed);
  let t = (time + lineOffset - 0.9 * index - jitter) % period;
  if (t < 0) t += period;
  if (t > travel) return null;
  const d = t / travel;
  return {
    u: d * s.particleCoverage,
    fade: d < 0.18 ? d / 0.18 : d > 0.68 ? (1 - d) / 0.32 : 1,
  };
};

/** Point and tangent at arc-length fraction `frac` along a polyline. */
const sampleByArcLength = (
  pts: Pt[],
  frac: number,
): [number, number, number, number] => {
  if (pts.length === 0) return [0, 0, 0, 0];
  const first = pts[0];
  if (pts.length === 1) return [first.x, first.y, 0, 0];

  const seg: number[] = new Array(pts.length - 1);
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    seg[i - 1] = d;
    total += d;
  }
  if (total === 0) return [first.x, first.y, 0, 0];

  const target = frac * total;
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = seg[i];
    if (acc + d >= target) {
      const a = pts[i];
      const b = pts[i + 1];
      const k = d > 0 ? (target - acc) / d : 0;
      return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, b.x - a.x, b.y - a.y];
    }
    acc += d;
  }
  const last = pts[pts.length - 1];
  return [last.x, last.y, 0, 0];
};

// ---------------------------------------------------------------------------
// The draw
// ---------------------------------------------------------------------------

/**
 * Paint the whole field for one instant.
 *
 * `reveal` < 1 runs their line-by-line draw-on: each ribbon gets a dash pattern
 * of [drawn, everything-else] so the stroke appears to write itself from its
 * left end, and each line's clock is divided by a seeded 0.6..1.0 so the 24
 * lines finish at 24 different times. It is the entrance the brand already
 * ships; this film opens on it and never needs another one.
 *
 * Particles are suppressed until `reveal` completes — traffic on a road that is
 * still being drawn reads as a bug.
 */
export const drawRibbonFrame = (
  ctx: CanvasRenderingContext2D,
  settings: Partial<RibbonSettings>,
  time: number,
  reveal = 1,
) => {
  const s: RibbonSettings = { ...DEFAULT_SETTINGS, ...settings };
  const { width: w, height: h } = s;
  const revealing = reveal < 1;

  ctx.clearRect(0, 0, w, h);
  if (s.background && s.background !== "transparent") {
    ctx.fillStyle = s.background;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const ramp = rampFor(s);
  ctx.lineWidth = s.strokeWidth;

  const clampFade = (v: number) => Math.min(0.5, Math.max(0, v));
  const fadeA = clampFade(s.edgeFadeStart ?? s.edgeFade);
  const fadeB = clampFade(s.edgeFadeEnd ?? s.edgeFade);

  const lines: Pt[][] = new Array(s.count);

  for (let i = 0; i < s.count; i++) {
    const pts = generateLinePoints(i, time, s);
    lines[i] = pts;
    if (pts.length < 2) continue;
    const a = pts[0];
    const b = pts[pts.length - 1];
    const col = ramp[i];
    if (!a || !col) continue;

    if (revealing) {
      const k = Math.min(reveal / (0.6 + 0.4 * hash3(i, 53, s.particleSeed)), 1);
      const p = smoothstep(k);
      if (p <= 0) {
        ctx.setLineDash([]);
        continue;
      }
      if (p < 1) {
        let total = 0;
        for (let j = 1; j < pts.length; j++)
          total += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
        ctx.setLineDash([total * p, total + 1]);
      } else ctx.setLineDash([]);
    }

    if ((fadeA > 0 || fadeB > 0) && b) {
      const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      g.addColorStop(0, fadeA > 0 ? col.clear : col.full);
      if (fadeA > 0) g.addColorStop(fadeA, col.full);
      if (fadeB > 0) g.addColorStop(1 - fadeB, col.full);
      g.addColorStop(1, fadeB > 0 ? col.clear : col.full);
      ctx.strokeStyle = g;
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = col.solid;
      ctx.globalAlpha = s.opacity;
    }

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    for (let j = 1; j < pts.length - 1; j++) {
      const c = pts[j];
      const n = pts[j + 1];
      ctx.quadraticCurveTo(c.x, c.y, (c.x + n.x) / 2, (c.y + n.y) / 2);
    }
    if (b) ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  if (revealing) ctx.setLineDash([]);

  if (s.particlesOn && s.particleCount > 0 && reveal >= 1) {
    ctx.globalAlpha = 1;
    const per = Math.floor(s.particleCount);
    for (let i = 0; i < s.count; i++) {
      if (s.particleRandom && hash3(i, 7, s.particleSeed) > s.particleSparse)
        continue;
      const pts = lines[i];
      if (!pts) continue;
      for (let k = 0; k < per; k++) {
        const p = particleAt(i, k, time, s);
        if (p == null) continue;
        const [px, py, tx, ty] = sampleByArcLength(pts, p.u);

        let scale = 1;
        if (s.particleVariance > 0) {
          const r = hash3(i, 31 * k + 5, s.particleSeed);
          scale = Math.max(
            0.1,
            1 - s.particleVariance + 2 * r * s.particleVariance,
          );
        }

        const palette = s.particleColors.length
          ? s.particleColors
          : ["#ffffff"];
        const colour =
          palette[
            Math.floor(hash3(i, 19 * k + 11, s.particleSeed) * palette.length) %
              palette.length
          ] ?? "#ffffff";

        const len = Math.hypot(tx, ty) || 1;
        const ux = tx / len;
        const uy = ty / len;
        const half = s.particleLength / 2;
        const x0 = px - ux * half;
        const y0 = py - uy * half;
        const x1 = px + ux * half;
        const y1 = py + uy * half;

        ctx.lineWidth = s.particleSize * scale;
        if (s.particleFade) {
          // Transparent at the tail, solid at the head: a comet, not a dash.
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, rgba(colour, 0));
          g.addColorStop(1, rgba(colour, 1));
          ctx.strokeStyle = g;
        } else {
          ctx.strokeStyle = colour;
        }
        ctx.globalAlpha = p.fade;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    }
  }

  ctx.globalAlpha = 1;
};

/**
 * The y a given ribbon sits at once the field is flat (`amplitude` 0).
 *
 * This is what lets UI land ON the field rather than over it: a docs page whose
 * text baselines are `flatY(i)` is drawn on the ribbons themselves, so when the
 * amplitude comes back up the page does not get replaced — it un-flattens.
 */
export const flatY = (line: number, s: Pick<RibbonSettings, "count" | "spacing" | "height">) =>
  s.height / 2 +
  ((s.count <= 1 ? 0.5 : line / (s.count - 1)) - 0.5) * s.count * s.spacing;
