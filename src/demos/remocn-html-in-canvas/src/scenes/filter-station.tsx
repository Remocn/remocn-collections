import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";

import { AsciiRender } from "../components/remocn/ascii-render";
import { CameraLens } from "../components/remocn/camera-lens";
import { CrtScreen } from "../components/remocn/crt-screen";
import { HalftonePrint } from "../components/remocn/halftone-print";
import { Hologram } from "../components/remocn/hologram";
import { PixelateRegion } from "../components/remocn/pixelate-region";
import { SecurityCam } from "../components/remocn/security-cam";
import { SustainedGlitch } from "../components/remocn/sustained-glitch";
import { UnderwaterRipple } from "../components/remocn/underwater-ripple";
import { VhsFilter } from "../components/remocn/vhs-filter";
import { Shot, subSlotRect } from "../shot";
import { LIME, PAPER, clampOpts } from "../theme";

/** The thing the redaction beat has to cover. One definition, used twice. */
const SECRET = "sk_live_4f9a2c7e1b8d";

// ===========================================================================
// Act III — the same picture, passed through ten hands.
//
// Act II was five ways to destroy the frame at a cut. This act is the other
// shape: a treatment with no progress and no second scene, held for as long as
// the scene runs. Rather than list them, the act is a descent — the picture is
// filmed, taped, recorded badly, corrupted, drowned, printed, read back as
// text, projected — and then everything switches off and it is untouched.
//
// The return is the argument. Ten passes of pixel-level rewriting and the
// frame that comes out is the frame that went in, because none of it was ever
// drawn on: it was read. That is also the determinism claim, which is why the
// clean beat is the one that carries it.
//
// The act's ENTRY is deliberately not a transition. A filter has no progress,
// so `vhs-filter` simply interpolates its own `intensity` over a shot that
// never moved and the picture goes under tape with no cut anywhere. That
// boundary IS the difference between the two categories, performed.
//
// Inside the montage the swaps are hard cuts. The shot underneath is identical
// at every station, so a cut reads as the treatment changing, not the scene.
// ===========================================================================

const SETTLED = 90; //   pre-roll that leaves the shot static at local frame 0

export type Station = {
  name: string;
  frames: number;
  render: (shot: React.ReactNode, local: number) => React.ReactElement;
  headline: string;
  /** A second line, swapped in on this station's own clock without a cut. */
  swapAt?: number;
  swapTo?: string;
  sub?: string;
  /** `paper` only for the print beat: a dark scene saturates every ink cell. */
  tone?: "dark" | "paper";
  lead?: number;
};

export const STATIONS: Station[] = [
  {
    name: "vhs-filter",
    frames: 96,
    // The one ramp in the act, and the one line that explains the category.
    // Everything after it is a hard cut and a verb.
    headline: "A cut is over in twelve frames.",
    swapAt: 46,
    swapTo: "This runs the whole scene.",
    render: (shot, local) => (
      <VhsFilter
        intensity={interpolate(local, [14, 40], [0, 1], clampOpts)}
        bleed={1.15}
        wobble={1}
        noise={0.9}
      >
        {shot}
      </VhsFilter>
    ),
  },
  {
    name: "crt-screen",
    frames: 42,
    headline: "Put it on a tube.",
    render: (shot) => (
      <CrtScreen curvature={1} scanlines={1} maskScale={2} vignette={1}>
        {shot}
      </CrtScreen>
    ),
  },
  {
    name: "camera-lens",
    frames: 44,
    // The quiet one — you notice it by switching it off, so it sits between
    // two loud neighbours where the drop in noise is the demonstration.
    headline: "Shoot it through glass.",
    render: (shot) => (
      <CameraLens softness={0.62} bloom={0.7} aberration={0.55} vignette={0.6}>
        {shot}
      </CameraLens>
    ),
  },
  {
    name: "security-cam",
    frames: 42,
    headline: "Starve the bitrate.",
    render: (shot) => (
      <SecurityCam compression={0.78} blockSize={12} noise={0.7}>
        {shot}
      </SecurityCam>
    ),
  },
  {
    name: "sustained-glitch",
    frames: 44,
    headline: "Corrupt it on a schedule.",
    render: (shot) => (
      <SustainedGlitch intensity={1} frequency={1.3} slices={26} seed={7}>
        {shot}
      </SustainedGlitch>
    ),
  },
  {
    name: "underwater-ripple",
    frames: 44,
    headline: "Hold it under water.",
    render: (shot) => (
      <UnderwaterRipple amplitude={8} scale={1} speed={2} dispersion={1.2}>
        {shot}
      </UnderwaterRipple>
    ),
  },
  {
    name: "halftone-print",
    frames: 46,
    headline: "Run it through a press.",
    tone: "paper",
    render: (shot) => (
      <HalftonePrint dotSize={9} angle={0} misregistration={1.3} paperTint={PAPER}>
        {shot}
      </HalftonePrint>
    ),
  },
  {
    name: "ascii-render",
    frames: 62,
    headline: "Read it back as text.",
    // The one station that plays its own entrance: the glyph cells re-measure
    // every frame, so you watch a remocn text animation resolve *through* the
    // treatment rather than under it.
    lead: 0,
    // A brightness ramp cannot preserve letterforms at any cell size — at 1:1
    // the headline is four rows of punctuation and the line explaining the
    // station is gone. So the station is a resolve rather than a hold: full
    // ASCII lands first, then `intensity` blends back toward the untouched
    // scene and the type comes up through the glyphs. That is the prop's
    // documented job, and it turns a static look into the only beat in the act
    // where you watch a treatment let go.
    render: (shot, local) => (
      <AsciiRender
        glyphSize={18}
        colored={false}
        ink={LIME}
        intensity={interpolate(local, [0, 26, 52], [1, 1, 0.46], clampOpts)}
      >
        {shot}
      </AsciiRender>
    ),
  },
  {
    name: "hologram",
    frames: 46,
    headline: "Project it.",
    render: (shot) => (
      <Hologram tint="#63e8ff" glow={1.1} ghost={1} flicker={0.9}>
        {shot}
      </Hologram>
    ),
  },
  {
    name: "pixelate-region",
    frames: 62,
    // The practical one closes the descent, so it gets something worth
    // covering — after nine looks, the tenth is just work.
    headline: "Cover the key.",
    sub: SECRET,
    // The rect comes from the layout that draws the line, not from a number
    // typed against it — see `subSlotRect`. A redaction that has drifted off
    // its target still renders a convincing mosaic somewhere near the secret,
    // which is the worst way for this to fail.
    render: (shot) => (
      <PixelateRegion regions={[subSlotRect(SECRET)]} cellSize={22}>
        {shot}
      </PixelateRegion>
    ),
  },
  {
    name: "",
    frames: 84,
    // Everything off. Ten passes of pixel-level rewriting and this is the
    // frame that went in — because none of it was ever drawn on top.
    headline: "Same pixels in every render.",
    render: (shot) => <>{shot}</>,
  },
];

export const STATION_STARTS = STATIONS.reduce<number[]>((acc, station, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + STATIONS[i - 1].frames);
  return acc;
}, []);

export const FILTER_STATION_FRAMES = STATIONS.reduce(
  (total, s) => total + s.frames,
  0,
);

const StationBody: React.FC<{ station: Station; clockOffset: number }> = ({
  station,
  clockOffset,
}) => {
  const local = useCurrentFrame();
  const lead = station.lead ?? SETTLED;

  return station.render(
    <Shot
      headline={station.headline}
      swapAt={station.swapAt}
      swapTo={station.swapTo}
      sub={station.sub}
      tone={station.tone}
      clockOffset={clockOffset}
      lead={lead}
    />,
    local,
  );
};

export const FilterStation: React.FC<{ clockOffset: number }> = ({
  clockOffset,
}) => (
  <AbsoluteFill style={{ display: "block" }}>
    {STATIONS.map((station, i) => (
      <Sequence
        key={station.name || `clean-${i}`}
        from={STATION_STARTS[i]}
        durationInFrames={station.frames}
      >
        <StationBody
          station={station}
          clockOffset={clockOffset + STATION_STARTS[i]}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);
