import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";
import { ShaderGodRays } from "@/components/remocn/shader-god-rays";
import { ShaderLiquidMetal } from "@/components/remocn/shader-liquid-metal";
import { ShaderMeshGradient } from "@/components/remocn/shader-mesh-gradient";
import { ShaderNeuroNoise } from "@/components/remocn/shader-neuro-noise";
import { SoftBlurIn } from "@/components/remocn/soft-blur-in";
import { TrackingIn } from "@/components/remocn/tracking-in";

// TUT-06 — Background = vibe (REM-68). "Micro-tutorials", episode 6.
//
// One card, four grounds. The card is mounted on frame 0, settled, and never
// touched again — no entrance, no re-play, not one animated property — so
// "the card never changed" is something the film proves rather than claims.
// Four separate card entrances would have let the viewer credit the card.
//
// The joins are the argument too. `fade-through` is a text component
// (fromText/toText), so it cannot join two beds — and cross-fading two shader
// scenes would put opacity on a full-frame layer above WebGL, which drops it
// under headless ANGLE. Instead every join drains through the film's own null
// state: a flat neutral grey, alpha animated inside rgba(), painted UNDER the
// card. The ground dips to vibeless, the next vibe rises out of it, and the
// card never dims because the wash is below it.
//
// f0–45 the vibeless frame · four 70-frame beds · f325 all four at once ·
// f395 back to flat grey under the lockup, which is frame 0 again.
export const TUT06_BACKGROUND_VIBE_DURATION = 420;

const { fontFamily: SANS_FAMILY } = loadSans("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "700"],
});

const SANS_STACK = `${SANS_FAMILY}, -apple-system, BlinkMacSystemFont, sans-serif`;
// The null vibe: a studio grey that is a modest step from every bed, so the
// joins read as a dip rather than a strobe between light and dark grounds.
const NEUTRAL = "162, 167, 173";
const NEUTRAL_HEX = "#a2a7ad";
const INK = "#0e1116";
const MUTED = "#6b7280";

const W = 1080;
const H = 1920;
const HALF_W = W / 2;
const HALF_H = H / 2;

const CARD_W = 840;
const CARD_H = 560;
const CARD_X = (W - CARD_W) / 2;
const CARD_Y = 560;

const HOOK_TEXT = "Same card. Four categories";
const RECAP_TEXT = "The card never changed";

const BEAT = 70;
const BEDS = [
  { at: 45, name: "shader-mesh-gradient", cat: "calm SaaS", ink: INK },
  { at: 115, name: "shader-neuro-noise", cat: "AI product", ink: "#ffffff" },
  { at: 185, name: "shader-liquid-metal", cat: "premium tier", ink: "#ffffff" },
  { at: 255, name: "shader-god-rays", cat: "cinematic launch", ink: "#ffffff" },
];
const RECAP_AT = 325;
const COLLAPSE_AT = 385;
const LOCKUP_AT = 395;

const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const JOIN = 10;

// Every bed dialled well under what looks right in isolation — a background
// that wins attention has already failed.
const Bed: React.FC<{ index: number }> = ({ index }) => {
  if (index === 0) {
    return (
      <ShaderMeshGradient
        speed={0.22}
        colors={["#dfe7ff", "#e9dcff", "#dff2ef", "#fdeee2"]}
      />
    );
  }
  if (index === 1) {
    return (
      <ShaderNeuroNoise
        speed={1.4}
        colorBack="#0a0c14"
        colorMid="#2a2f74"
        colorFront="#7b6cf6"
        brightness={0.09}
        contrast={0.42}
      />
    );
  }
  if (index === 2) {
    // Liquid metal renders a rounded card floating on colorBack, not a
    // full-bleed field, even at shape="none" — it only fills the frame once
    // it is scaled past it (the AE-01 trap).
    //
    // The rest is AE-01's proven chrome. Reaching for the params directly —
    // low `repetition` with a raised `contour` — widened the bands and
    // sharpened their chromatic edges into a rainbow swirl, which is a
    // psychedelic ground, not a premium one.
    return (
      // Scaled well past filling (2.4) so only two or three bands cross the
      // frame instead of a dozen, and softened so their edges stop showing
      // the shader's thin-film rainbow. Chrome is a slab, not a swirl.
      <ShaderLiquidMetal
        speed={0.12}
        scale={2.4}
        colorBack="#000000"
        colorTint="#c9c9d6"
        repetition={3}
        softness={0.6}
        contour={0.22}
      />
    );
  }
  return (
    // The source sits off-axis so the shafts rake across the frame instead of
    // beaming down the middle of it.
    <ShaderGodRays
      speed={0.32}
      offsetX={-0.55}
      offsetY={-0.45}
      colorBack="#0b0808"
      colorBloom="#ff9a4d"
      colors={["#ffc98a", "#ff9a4d", "#fff1de", "#5c3116"]}
      intensity={0.62}
      density={0.26}
      bloom={0.38}
    />
  );
};

const bedAt = (frame: number) => {
  if (frame < BEDS[0].at || frame >= RECAP_AT) return -1;
  const i = Math.floor((frame - BEDS[0].at) / BEAT);
  return Math.min(i, BEDS.length - 1);
};

// Alpha of the neutral wash: 1 wherever the film is between vibes.
const washAlpha = (frame: number) => {
  if (frame < BEDS[0].at) return 1;
  if (frame >= RECAP_AT) {
    const rise = interpolate(
      frame,
      [RECAP_AT, RECAP_AT + JOIN],
      [1, 0],
      clampOpts,
    );
    const drain = interpolate(
      frame,
      [COLLAPSE_AT, COLLAPSE_AT + JOIN],
      [0, 1],
      clampOpts,
    );
    return Math.max(rise, drain);
  }
  const i = bedAt(frame);
  const local = frame - BEDS[i].at;
  const rise = interpolate(local, [0, JOIN], [1, 0], clampOpts);
  const drain = interpolate(local, [BEAT - JOIN, BEAT], [0, 1], clampOpts);
  return Math.max(rise, drain);
};

// The constant. Same markup, same size, same place, whether it is alone on
// the grey or one of four in the recap.
const ProductCard: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div
    style={{
      width: CARD_W,
      height: CARD_H,
      borderRadius: 34,
      background: "#ffffff",
      border: "1px solid rgba(14, 17, 22, 0.06)",
      boxShadow: "0 44px 110px rgba(0, 0, 0, 0.30)",
      transform: scale === 1 ? undefined : `scale(${scale})`,
      transformOrigin: "50% 50%",
      position: "relative",
      fontFamily: SANS_STACK,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 62,
        display: "flex",
        alignItems: "center",
        gap: 18,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: INK,
        }}
      />
      <span style={{ fontSize: 32, fontWeight: 700, color: INK }}>
        Northwind
      </span>
    </div>
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 214,
        fontSize: 74,
        fontWeight: 700,
        color: INK,
        letterSpacing: "-0.03em",
      }}
    >
      Ship faster
    </div>
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 312,
        fontSize: 30,
        fontWeight: 500,
        color: MUTED,
      }}
    >
      One dashboard for every release
    </div>
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 402,
        height: 80,
        paddingLeft: 38,
        paddingRight: 38,
        borderRadius: 999,
        background: INK,
        color: "#ffffff",
        fontSize: 28,
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
      }}
    >
      Get started
    </div>
  </div>
);

// Both label lines, per bed: the component name reads first, the category
// eight frames behind it.
const BedLabels: React.FC<{ name: string; cat: string; ink: string }> = ({
  name,
  cat,
  ink,
}) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [BEAT - JOIN, BEAT - 2], [1, 0], clampOpts);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 1206,
          height: 66,
          opacity: out,
          // Bounded box, so the shadow that keeps white type off white metal
          // never becomes a full-frame filter over the shader.
          filter: "drop-shadow(0 2px 14px rgba(0, 0, 0, 0.55))",
        }}
      >
        <SoftBlurIn
          text={name}
          fontSize={34}
          fontWeight={500}
          color={ink}
          speed={1.3}
          className="font-mono!"
        />
      </div>
      <Sequence from={8} layout="none">
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 1282,
            height: 120,
            opacity: out,
            filter: "drop-shadow(0 3px 18px rgba(0, 0, 0, 0.55))",
          }}
        >
          <TrackingIn
            text={cat}
            fontSize={76}
            fontWeight={700}
            color={ink}
            startTracking={0.3}
            startBlur={9}
          />
        </div>
      </Sequence>
    </>
  );
};

// All four at once. Each quadrant is a window onto its own full-resolution
// field with the same card inside it — four categories, one product.
const RecapTiles: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = interpolate(frame, [0, 14], [0.94, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  return (
    <>
      {BEDS.map((bed, i) => {
        const x = (i % 2) * HALF_W;
        const y = Math.floor(i / 2) * HALF_H;
        return (
          <div
            key={bed.name}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: HALF_W,
              height: HALF_H,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: -x,
                top: -y,
                width: W,
                height: H,
              }}
            >
              <Bed index={i} />
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ transform: `scale(${0.52 * pop})` }}>
                <ProductCard />
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const R_VIEWBOX = "0 0 131.75 144.15";
const R_RATIO = 131.75 / 144.15;
const R_PATH =
  "M 0.35 7.55 L 0.35 0.35 L 86.55 0.35 C 110.55 1.35, 131.25 24.05, 131.25 47.55 C 131.25 71.05, 112.55 88.55, 93.55 94.35 L 131.75 144.15 L 101.55 144.15 C 96.55 144.15, 94.55 141.55, 93.25 138.45 L 63.95 104.05 C 60.55 98.75, 56.55 97.35, 51.55 97.35 L 43.05 97.35 C 35.05 98.05, 28.85 102.55, 28.85 112.05 L 28.85 144.15 L 0.35 144.15 L 0.35 106.05 C 0.35 88.05, 21.55 71.05, 32.55 69.65 L 86.55 66.55 C 96.55 65.55, 102.15 58.55, 102.15 47.55 C 102.15 36.55, 96.05 30.35, 84.55 29.25 L 28.55 29.05 C 16.55 28.05, 3.05 17.55, 0.35 7.55 Z";

const OutroLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 18], [0, 1], {
    ...clampOpts,
    easing: EASE_OUT,
  });
  const x = interpolate(p, [0, 1], [28, 0]);
  const blur = interpolate(p, [0, 1], [10, 0]);
  const fontSize = 92;
  return (
    <div
      style={{
        position: "absolute",
        left: 190,
        right: 190,
        top: 1230,
        height: 180,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: p,
        transform: `translateX(${x}px)`,
        filter: `blur(${blur}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div style={{ marginBottom: Math.round(fontSize * 0.115) }}>
          <svg
            viewBox={R_VIEWBOX}
            width={fontSize * R_RATIO}
            height={fontSize}
            style={{ display: "block" }}
          >
            <path d={R_PATH} fill={INK} />
          </svg>
        </div>
        <span
          style={{
            lineHeight: 1,
            fontFamily: SANS_STACK,
            fontWeight: 400,
            fontSize,
            letterSpacing: "-0.03em",
            color: INK,
          }}
        >
          emocn
        </span>
      </div>
    </div>
  );
};

export const Tut06BackgroundVibeDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const bed = bedAt(frame);
  const alpha = washAlpha(frame);
  const recap = frame >= RECAP_AT && frame < COLLAPSE_AT + JOIN;
  // The big card steps aside only while the four small ones are on screen,
  // and both swaps happen under a full wash.
  const showCard = !(frame >= RECAP_AT + 4 && frame < COLLAPSE_AT + JOIN - 2);

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: NEUTRAL_HEX,
          "--font-geist-sans": SANS_FAMILY,
        } as React.CSSProperties
      }
    >
      {bed >= 0 ? <Bed index={bed} /> : null}
      {recap ? (
        <Sequence from={RECAP_AT} layout="none">
          <RecapTiles />
        </Sequence>
      ) : null}

      {/* The null vibe, alpha inside rgba so the shader below survives. */}
      <AbsoluteFill
        style={{ background: `rgba(${NEUTRAL}, ${alpha})` }}
      />

      {showCard ? (
        <div style={{ position: "absolute", left: CARD_X, top: CARD_Y }}>
          <ProductCard />
        </div>
      ) : null}

      <Sequence durationInFrames={BEDS[0].at} layout="none">
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 1230,
            height: 120,
          }}
        >
          <SoftBlurIn
            text={HOOK_TEXT}
            fontSize={62}
            fontWeight={700}
            color={INK}
            speed={1.7}
          />
        </div>
      </Sequence>

      {BEDS.map((b) => (
        <Sequence
          key={b.name}
          from={b.at}
          durationInFrames={BEAT}
          layout="none"
        >
          <BedLabels name={b.name} cat={b.cat} ink={b.ink} />
        </Sequence>
      ))}

      <Sequence
        from={RECAP_AT + 12}
        durationInFrames={COLLAPSE_AT - RECAP_AT - 12}
        layout="none"
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 790,
            height: 340,
            background:
              "linear-gradient(to bottom, rgba(10,10,12,0) 0%, rgba(10,10,12,0.78) 32%, rgba(10,10,12,0.78) 68%, rgba(10,10,12,0) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 890,
            height: 140,
          }}
        >
          <SoftBlurIn
            text={RECAP_TEXT}
            fontSize={60}
            fontWeight={700}
            color="#ffffff"
            speed={1.7}
          />
        </div>
      </Sequence>

      <Sequence from={LOCKUP_AT} layout="none">
        <OutroLockup />
      </Sequence>
    </AbsoluteFill>
  );
};
