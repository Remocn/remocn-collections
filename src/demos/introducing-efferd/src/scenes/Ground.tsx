import { AbsoluteFill, useCurrentFrame } from "remotion";
import { dark, heroShade } from "../theme";

/**
 * One background for all 900 frames. It is never cut, never crossfaded and
 * never zoomed — with a card launching every three seconds, a moving camera on
 * top of that reads as nausea rather than energy.
 *
 * The vertical hairlines are efferd's, from `hero-1`: two pairs at
 * `foreground/15` and `border/50`, masked away at top and bottom. They drift
 * upward about 9 px a second, which is the film's only camera and the reason no
 * frame is byte-identical to the one before it.
 */

const RAIL_XS = [-620, -560, 560, 620];
const RAIL_STRENGTHS = [0.15, 0.075, 0.075, 0.15];

export function Ground() {
  const frame = useCurrentFrame();
  /**
   * Quantised to whole pixels on purpose. The ladder is 1 px lines; at a
   * fractional 0.3 px/frame each line is resampled every frame and the whole
   * background shimmers — the same defect as the cards' borders, but full
   * frame and behind everything. Rounded, a line holds still for three frames
   * and then steps one pixel, which at 5.5% alpha is invisible as a step and
   * silent as a shimmer.
   */
  const drift = -(Math.round(frame * 0.3) % 240);

  return (
    <AbsoluteFill style={{ background: dark.background, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: heroShade }} />

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {RAIL_XS.map((x, i) => (
          <div
            key={x}
            style={{
              background: `linear-gradient(to bottom, transparent, rgba(252,252,252,${RAIL_STRENGTHS[i]}) 22%, rgba(252,252,252,${RAIL_STRENGTHS[i]}) 78%, transparent)`,
              height: "100%",
              left: `calc(50% + ${x}px)`,
              position: "absolute",
              top: 0,
              width: 1,
            }}
          />
        ))}

        {/* the horizontal ladder that makes the drift readable */}
        <div
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(252,252,252,0.055) 1px, transparent 1px)",
            backgroundSize: "100% 240px",
            inset: -240,
            maskImage:
              "radial-gradient(70% 60% at 50% 50%, rgba(0,0,0,0.85), transparent)",
            position: "absolute",
            transform: `translateY(${drift}px)`,
            WebkitMaskImage:
              "radial-gradient(70% 60% at 50% 50%, rgba(0,0,0,0.85), transparent)",
            willChange: "transform",
          }}
        />
      </AbsoluteFill>

      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(74% 74% at 50% 50%, transparent 40%, rgba(0,0,0,0.55))",
        }}
      />
    </AbsoluteFill>
  );
}

/** 3% grain, above everything, so the flat blacks do not band. */
export function Grain() {
  const frame = useCurrentFrame();
  const shift = (frame % 4) * 37;

  return (
    <AbsoluteFill
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence baseFrequency='0.85' numOctaves='3' type='fractalNoise'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.5'/></svg>\")",
        backgroundPosition: `${shift}px ${shift * 1.7}px`,
        mixBlendMode: "overlay",
        opacity: 0.03,
        pointerEvents: "none",
      }}
    />
  );
}
