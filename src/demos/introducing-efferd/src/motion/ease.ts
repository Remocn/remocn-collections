/**
 * The eases named in the brief, in GSAP's vocabulary.
 *
 * GSAP's power ladder is quad / cubic / quart / quint, so **power4 is quint**.
 * `pow5In` and `pow5Out` below are `power4.in` and `power4.out`.
 */

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

/** Normalised progress across [from, to], clamped at both ends. */
export function progress(frame: number, from: number, to: number) {
  if (to <= from) {
    return frame >= to ? 1 : 0;
  }
  return clamp01((frame - from) / (to - from));
}

/** power4.in — the launch. 3% of the distance at half time, then it goes. */
export const pow5In = (t: number) => {
  const x = clamp01(t);
  return x * x * x * x * x;
};

/** power4.out — the whip. 81% of the distance in the first 29% of the time. */
export const pow5Out = (t: number) => {
  const x = 1 - clamp01(t);
  return 1 - x * x * x * x * x;
};

/**
 * back.out(1.7) — the headline word device.
 * Peaks at t = 0.580 with value 1.0998; that 10% is the bounce.
 */
export const backOut = (t: number, s = 1.7) => {
  const x = clamp01(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};

/** expo.out — the icon→card morph. Normalised so t = 1 lands exactly on 1. */
export const expoOut = (t: number) => {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - 2 ** (-10 * x);
};

/** Cubic in-out — the grow, the crouch, the stretch. Peak velocity ≈ 1.5× mean. */
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

/** Cubic out, for content that should arrive without a bounce. */
export const easeOut = (t: number) => {
  const x = 1 - clamp01(t);
  return 1 - x * x * x;
};

/** Convenience: eased interpolation across a frame window. */
export function ramp(
  frame: number,
  from: number,
  to: number,
  a: number,
  b: number,
  ease: (t: number) => number = easeOut,
) {
  return a + (b - a) * ease(progress(frame, from, to));
}
