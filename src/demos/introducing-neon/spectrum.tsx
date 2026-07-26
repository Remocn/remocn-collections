import { interpolate } from "remotion";
import { CLAMP } from "./theme";

/**
 * The curves behind the autoscaling chart.
 *
 * The hero field itself now lives in aurora.tsx — it is neon.com's own shader,
 * and a parametric rebuild of it was never going to be closer than the real
 * thing. What is left here is the part that shader can't supply: the numbers
 * the chart plots.
 */


/**
 * A single spiked load curve — the shape neon.com's autoscaling chart plots.
 * Deterministic, and shared by the chart line and the spectrum bars so the two
 * readings of the same data actually agree.
 */
export const loadCurve = (x: number, phase = 0): number => {
  const t = x * 6.2 + phase;
  const base =
    0.28 +
    0.1 * Math.sin(t * 1.6) +
    0.07 * Math.sin(t * 3.7 + 1.2) +
    0.05 * Math.sin(t * 7.1 + 2.4);
  // two traffic spikes, the thing the section is actually about
  const spike1 = 0.44 * Math.exp(-Math.pow((x - 0.42) / 0.045, 2));
  const spike2 = 0.62 * Math.exp(-Math.pow((x - 0.73) / 0.055, 2));
  return Math.max(0.02, Math.min(1, base + spike1 + spike2));
};

/**
 * The provisioned-capacity envelope: it tracks the load with a lag, which is
 * the whole argument of the section — it follows, a fixed plan does not.
 */
export const autoscaleEnvelope = (x: number, phase = 0): number => {
  let peak = 0;
  // a trailing max with decay: rises instantly, releases slowly
  for (let s = 0; s <= 22; s++) {
    const xs = x - s * 0.012;
    if (xs < 0) break;
    peak = Math.max(peak, loadCurve(xs, phase) * Math.pow(0.955, s));
  }
  return Math.min(1, peak * 1.14 + 0.05);
};

/** reveal helper: how much of the chart is drawn at `local` */
export const drawn = (local: number, at: number, frames: number): number =>
  interpolate(local, [at, at + frames], [0, 1], {
    ...CLAMP,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
