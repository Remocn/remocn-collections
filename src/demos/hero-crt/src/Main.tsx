import type React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

import { CrtGlitch } from "./components/remocn/crt-glitch";
import { Lockup } from "./logo";
import { OBSIDIAN, PHOSPHOR } from "./theme";

// ===========================================================================
// The hero loop — a tube that has always been on, showing one thing.
//
// A hero video is not a film. It has no first frame and no last frame: it is
// cut back to zero by the browser every few seconds, forever, with no fade and
// no cover. So the whole composition is built as a CYCLE rather than as a
// scene with an entrance, and the logo — the one thing a landing page has to
// be able to read at any moment a visitor happens to arrive — never moves.
//
// The hierarchy is deliberate and is the entire design: the brand is the
// constant, the MEDIUM is what lives. Three instabilities, at three speeds,
// none of them touching the mark's position:
//
//   1s slots   the glitch half tears the signal, firing most slots but not all
//   3s         the refresh band rolls down the tube, twice per loop
//   2s         the tube's own brightness hum
//
// EVERY period divides MAIN_DURATION exactly, so the cut back to frame 0 lands
// on the same phase it left. See the note on MAIN_DURATION below for why that
// is the one number in this file that cannot be nudged freely.
//
// The tube itself is `crt-glitch` — the registry's `crt-screen` and
// `sustained-glitch` fused into a single pass, because the two cannot be
// nested. See that file's header for why not, and for where the unmodified
// sources live.
// ===========================================================================

/**
 * 6s at 30fps.
 *
 * Not free: the tube's brightness hum is hard-coded to a 60-frame period
 * (`sin(u_frame * PI / 30.0)`, inherited from `crt-screen`), so the loop
 * length must stay a multiple of 60 or the tube visibly jumps at the seam.
 * 120 / 180 / 240 are the usable lengths; 180 is long enough that the glitch
 * rhythm does not read as a repeating pattern and short enough to stay a
 * small file.
 */
export const MAIN_DURATION = 180;

/** One pass of the refresh band, twice per loop. Must divide MAIN_DURATION. */
const ROLL_PERIOD = 90;

/**
 * The band is 40% of frame height and travels from fully above the frame to
 * fully below it, so at the wrap (140% -> -40%) it is off screen at both ends
 * and the seam has nothing to show. Overflow is clipped for the same reason.
 */
const RefreshRoll: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = (frame % ROLL_PERIOD) / ROLL_PERIOD;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: "100%",
          top: `${-40 + progress * 180}%`,
          height: "40%",
          // `screen` so the band adds light to the mark instead of veiling it.
          // The alpha is baked into the gradient rather than applied as
          // `opacity` on the wrapper — a full-frame element with opacity < 1
          // is the one thing that reliably drops a WebGL layer under headless
          // ANGLE, and this whole picture is about to be read as a texture.
          mixBlendMode: "screen",
          background:
            "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 46%, rgba(255,255,255,0.09) 62%, rgba(255,255,255,0) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * The picture on the tube. Plain DOM — all of it is read as a texture by the
 * filter wrapping it, so nothing here draws with WebGL itself.
 */
const Picture: React.FC = () => {
  const frame = useCurrentFrame();

  // One breath per loop. Starts and ends at the trough with zero derivative at
  // both, so the seam is continuous in value AND in velocity — a glow that
  // merely matched brightness at the cut would still visibly change direction.
  const breath = 0.5 - 0.5 * Math.cos((frame / MAIN_DURATION) * Math.PI * 2);
  const glow = 0.17 + breath * 0.09;

  return (
    <AbsoluteFill style={{ backgroundColor: OBSIDIAN }}>
      {/* Two glows, doing two different jobs. The wide one lifts the whole
          tube off pure black — a phosphor screen that is powered is never
          actually black, and without this the frame reads as a logo ON black
          rather than as a screen that is ON. The tight one is the bloom the
          lit area throws, and it is an ELLIPSE matched to the wordmark's own
          proportions: a circular halo around a wide, short object is the
          decorative kind of glow, and this is the medium, not decoration. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(78% 78% at 50% 50%, ${PHOSPHOR}0f 0%, ${PHOSPHOR}06 52%, ${PHOSPHOR}00 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(40% 27% at 50% 49%, ${PHOSPHOR}${alpha(glow)} 0%, ${PHOSPHOR}${alpha(glow * 0.34)} 46%, ${PHOSPHOR}00 78%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {/* Optical centring: "remocn" is all x-height with no descenders, so
            the glyph mass sits low in its own line box and a geometrically
            centred lockup reads as sitting slightly too low. */}
        {/* 260, not the 232 this was authored at: `warpTube` ends with
            `p /= 1 + k * 0.045`, a uniform shrink that scales with curvature,
            so every increase in bend costs apparent size. Apparent size goes
            as `size / (1 + 0.045 * curvature)` — hold that quotient near 231
            and the mark stays where it was read and approved, whatever the
            bend is doing. Re-derive it if curvature moves again. */}
        <div style={{ transform: "translateY(-1.4%)" }}>
          <Lockup size={260} />
        </div>
      </AbsoluteFill>
      <RefreshRoll />
    </AbsoluteFill>
  );
};

/** Two hex digits of alpha for an 8-digit hex colour. */
function alpha(value: number): string {
  return Math.round(Math.min(Math.max(value, 0), 1) * 255)
    .toString(16)
    .padStart(2, "0");
}

export const Main: React.FC = () => (
  // Black behind the tube. The shader path does not need this — its barrel
  // warp writes opaque black itself in the corners that fall outside the glass
  // — but the documented CSS path does not warp, and without a ground under it
  // the page would show through.
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    <CrtGlitch
      // The component's default is 1, which at 16:9 barely reads — barrel
      // distortion is weakest at the centre, and the centre is the only place
      // this composition has anything bright, so at 1 the only evidence of
      // glass is a slightly dark corner.
      //
      // THERE IS A CEILING, and it was found by rendering rather than guessed:
      // past it the corners stop being round and become straight diagonal
      // chamfers, because at a corner both axes expand at once (x² and y² are
      // both ~1 there) while at the mid-edges only one does — the visible
      // boundary collapses into an octagon and the frame reads as a cut-off
      // polygon rather than a curved screen.
      //
      // Checked at full scale: 2.8 holds (corners still round), 3.2 shows the
      // chamfer plainly along the bottom, 3.6 is an octagon. An earlier guess
      // put the ceiling at 2.6, but that was judged on a 0.6-scale still and
      // was half a point pessimistic — corner geometry cannot be read at
      // reduced scale, which is the general lesson here.
      curvature={2.8}
      // Both of these are BRIGHTNESS decisions, not taste ones. The phosphor
      // mask multiplies two of every three subpixel columns by 0.34, so a
      // white the tube receives at 1.0 leaves the mask at ~0.56 before
      // anything else touches it. At `scanlines: 1` a further 0.72 average
      // comes off and the mark lands around 40% grey — correct for a tube in
      // a dark room, murky for a hero on a landing page. Pulling scanlines
      // and vignette back buys that headroom without touching the picture,
      // which stays at the brand's ink.
      scanlines={0.62}
      maskScale={2}
      vignette={0.72}
      // The one number a hero cannot get wrong. A visitor arrives on an
      // arbitrary frame, so no frame is allowed to be unreadable — and at the
      // component's own intensity the block-jump term scatters the mark into
      // confetti for the length of a burst. At 0.42 the tear is still the
      // loudest thing in the loop and the wordmark survives it.
      intensity={0.42}
      frequency={1}
      slices={26}
      // Not arbitrary, and checked against renders rather than reasoned about
      // — the scheduler hashes in GLSL, so there is no way to predict it from
      // here. With frequency 1 it runs six 30-frame slots across the loop, and
      // seed 7 fires five of them, at frames 49-52, 74-77, 112-114, 135-139
      // and 152-156. Slot 0 is the one that stays silent and the last burst
      // ends 23 frames before the end, so BOTH SIDES OF THE SEAM ARE QUIET and
      // the cut from 179 back to 0 never happens mid-tear. Changing the seed,
      // the frequency or the duration re-rolls all of that, and the way to
      // re-check it is `node render.mjs --sequence --scale 0.25` over the loop
      // and reading the PNG sizes: a torn frame is visibly larger than a calm
      // one.
      seed={7}
    >
      <Picture />
    </CrtGlitch>
  </AbsoluteFill>
);
