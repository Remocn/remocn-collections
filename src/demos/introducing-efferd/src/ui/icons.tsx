import type { CSSProperties } from "react";

/**
 * Lucide geometry, verbatim from `lucide-static`. efferd's blocks are written
 * against five icon packs at once (`IconPlaceholder lucide=… tabler=… …`);
 * Lucide is the one its own site renders, so it is the one here.
 *
 * `draw` (0→1) walks the stroke like a dashoffset. `pathLength={1}` normalises
 * the dash maths so paths of very different lengths draw at the same rate.
 *
 * **Do not add `vectorEffect="non-scaling-stroke"` to these paths.** It was
 * here, on the strength of a house note about SVG contour draws under a camera
 * scale, and it silently broke every icon in the film: with it set, Chrome
 * computes the dash pattern in screen space and stops honouring `pathLength`,
 * so `stroke-dasharray="1"` no longer means "one dash covering the whole path".
 * The icons froze part-drawn at `draw = 1` — measured at frame 240, where the
 * value is exactly 1.0 and all four feature icons were still fragments. The
 * install terminal's check marks had it too.
 *
 * Nothing here needs it anyway: these icons are not inside a sustained scale,
 * and `strokeWidth` is already given in viewBox units at the size they render.
 *
 * The only edit to the source geometry: lucide draws `globe` and `circle-check`
 * with a `<circle>` element, rewritten here as the identical r=10 arc pair so
 * every shape goes through the same dash treatment.
 */

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
  draw?: number;
  style?: CSSProperties;
};

const PATHS: Record<string, string[]> = {
  zap: [
    "M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z",
  ],
  shieldCheck: [
    "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
    "m9 12 2 2 4-4",
  ],
  activity: [
    "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
  ],
  globe: [
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20",
    "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
    "M2 12h20",
  ],
  arrowRight: ["M5 12h14", "m12 5 7 7-7 7"],
  arrowUpRight: ["M7 7h10v10", "M7 17 17 7"],
  check: ["M20 6 9 17l-5-5"],
  circleCheck: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20", "m9 12 2 2 4-4"],
  trendingUp: ["M16 7h6v6", "m22 7-8.5 8.5-5-5L2 17"],
  trendingDown: ["M16 17h6v-6", "m22 17-8.5-8.5-5 5L2 7"],
  /** DecorIcon — efferd's corner crosshair. */
  plus: ["M5 12h14", "M12 5v14"],
};

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 24,
  color = "currentColor",
  strokeWidth = 2,
  draw = 1,
  style,
}: IconProps & { name: IconName }) {
  const paths = PATHS[name];
  return (
    <svg
      fill="none"
      height={size}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      style={{ display: "block", flexShrink: 0, ...style }}
      viewBox="0 0 24 24"
      width={size}
    >
      {paths.map((d) => (
        <path
          d={d}
          key={d.slice(0, 18)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
      ))}
    </svg>
  );
}
