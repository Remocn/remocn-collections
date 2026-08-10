"use client";

import type React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import {
  type CanvasFilterProps,
  makeCanvasFilter,
  makeFilterShader,
} from "../../lib/remocn/canvas-presentation";

// ===========================================================================
// `sustained-glitch` and `crt-screen`, in one pass.
//
// WHY THIS EXISTS RATHER THAN NESTING THE TWO REGISTRY COMPONENTS.
// Both are `makeCanvasFilter`, and a canvas filter works by setting
// `layoutSubtree = true` on a <canvas>, rendering its children inside it, and
// capturing that subtree on the element's `paint` event. Nest one inside the
// other and the inner canvas is now inside a subtree that only paints on the
// OUTER canvas's schedule: its own `requestPaint()` never lands, its `paint`
// listener never fires, and the `delayRender` it opened is never cleared. The
// render dies on a 28s timeout rather than producing a wrong picture.
// Verified on Chrome for Testing 149 — one filter renders, two nested do not.
//
// So the two shaders are composed here instead, which is what nesting would
// have computed anyway and is cheaper: one texture read, one draw, no second
// element capture per frame.
//
// THE ORDER IS PHYSICAL. A CRT does not corrupt its own signal — it receives a
// corrupted one and displays it faithfully. So the pass runs:
//
//   screen pixel -> [glass] -> signal coordinate
//                -> [tearing, block jump, RGB split] -> corrupted coordinate
//                -> sample the picture
//                -> [phosphor mask, bloom, scanlines, vignette, hum]
//
// which is why the tear comes out WITH scanlines and curvature over it. Run
// the other way round (tube first, glitch on top of the output) and the tear
// rips the scanlines themselves — nothing does that, and it reads immediately
// as two filters stacked rather than as a screen.
//
// The glitch half is `sustained-glitch` verbatim: same `hash`, same slot
// scheduling, same burst lengths, same slice/block/split/tint maths, same four
// props. The tube half is `crt-screen` verbatim, with its bloom moved to
// sample around the CORRUPTED coordinate — the tube blooms on what it actually
// receives. Both sources are unmodified in the sibling film, at
// `src/demos/remocn-html-in-canvas/src/components/remocn/{sustained-glitch,
// crt-screen}.tsx`; diffing against those should show only the above.
// ===========================================================================

export type CrtGlitchProps = {
  // crt-screen
  curvature?: number;
  scanlines?: number;
  maskScale?: number;
  vignette?: number;
  // sustained-glitch
  intensity?: number;
  frequency?: number;
  slices?: number;
  seed?: number;
};

const DEFAULTS = {
  curvature: 1,
  scanlines: 1,
  maskScale: 2,
  vignette: 1,
  intensity: 1,
  frequency: 1,
  slices: 24,
  seed: 1,
};

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D u_scene;
uniform float u_frame;
uniform float u_curvature;
uniform float u_scanlines;
uniform float u_mask_scale;
uniform float u_vignette;
uniform float u_intensity;
uniform float u_frequency;
uniform float u_slices;
uniform float u_seed;

in vec2 v_uv;
out vec4 outColor;

const float PI = 3.141592653589793;
const float SCAN_LINES = 240.0;
const float BLOCK_COLUMNS = 16.0;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec2 warpTube(vec2 uv, float k) {
  vec2 p = uv * 2.0 - 1.0;
  float x2 = p.x * p.x;
  float y2 = p.y * p.y;
  p.x *= 1.0 + k * 0.11 * y2;
  p.y *= 1.0 + k * 0.17 * x2;
  p /= 1.0 + k * 0.045;
  return p * 0.5 + 0.5;
}

vec3 phosphorMask(float x, float scale) {
  float sub = mod(floor(x / max(scale, 1.0)), 3.0);
  vec3 lit = vec3(
    step(sub, 0.5),
    step(0.5, sub) * step(sub, 1.5),
    step(1.5, sub)
  );
  return mix(vec3(0.34), vec3(1.0), lit);
}

vec4 sampleSplit(vec2 uv, float split) {
  vec4 center = texture(u_scene, uv);
  float r = texture(u_scene, fract(vec2(uv.x + split, uv.y))).r;
  float b = texture(u_scene, fract(vec2(uv.x - split, uv.y))).b;
  return vec4(r, center.g, b, center.a);
}

/** sustained-glitch's scheduler: how hard the signal is breaking this frame. */
float burstEnergy() {
  float slotLength = max(30.0 / max(u_frequency, 0.1), 4.0);
  float slot = floor(u_frame / slotLength);
  float local = u_frame - slot * slotLength;

  float burstLength = 2.0 + floor(hash(vec2(slot, u_seed + 2.0)) * 4.0);
  float start =
    floor(hash(vec2(slot, u_seed + 1.0)) * max(slotLength - burstLength, 1.0));
  float fires = step(0.25, hash(vec2(slot, u_seed + 3.0)));

  float age = local - start;
  float live = fires * step(0.0, age) * step(age, burstLength - 1.0);
  return max(u_intensity, 0.0) * live * (1.0 - age / burstLength);
}

void main() {
  // --- the glass -----------------------------------------------------------
  vec2 uv = warpTube(v_uv, u_curvature);

  vec2 edge =
    smoothstep(vec2(0.0), vec2(0.005), uv) *
    smoothstep(vec2(0.0), vec2(0.005), 1.0 - uv);
  float inside = edge.x * edge.y;

  // --- the signal, already broken before it got here ------------------------
  float energy = burstEnergy();

  vec2 suv = uv;
  float split = 0.0;
  vec3 tint = vec3(0.0);

  if (energy > 0.0) {
    float clock = mod(u_frame, 512.0) + u_seed;
    float row = floor(uv.y * max(u_slices, 2.0));
    float torn = step(0.45, hash(vec2(row, clock)));
    float amount = hash(vec2(row + 17.0, clock * 1.7 + 3.0)) - 0.5;
    float sliceShift = amount * 0.28 * energy * torn;

    vec2 block = vec2(floor(uv.x * BLOCK_COLUMNS), row);
    float corrupt =
      step(1.0 - 0.45 * min(energy, 1.0), hash(block + clock * 7.3));
    vec2 jump =
      vec2(
        hash(block + clock * 3.1 + 5.0) - 0.5,
        hash(block + clock * 9.7 + 11.0) - 0.5
      ) *
      vec2(0.62, 0.34) *
      corrupt;

    suv = fract(uv + vec2(sliceShift, 0.0) + jump);
    split = 0.02 * energy * (0.35 + abs(amount));
    tint =
      vec3(0.05, 0.015, 0.09) *
      energy *
      torn *
      hash(vec2(row, clock + 41.0));
  }

  vec4 base = sampleSplit(suv, split);
  base.rgb += tint * base.a;

  // --- the tube displaying it ----------------------------------------------
  vec3 spread = vec3(0.0);
  for (int i = -2; i <= 2; i++) {
    spread += texture(u_scene, suv + vec2(float(i) * 0.0018, 0.0)).rgb;
  }
  spread /= 5.0;
  vec3 bloom = max(spread - 0.5, vec3(0.0));

  vec3 color = clamp(base.rgb, 0.0, 1.0);
  color *= phosphorMask(gl_FragCoord.x, u_mask_scale);
  color += bloom * 0.75;

  float scan = mix(1.0, 0.5 + 0.5 * cos(uv.y * SCAN_LINES * PI * 2.0), 0.55);
  color *= mix(1.0, scan, clamp(u_scanlines, 0.0, 1.5));

  vec2 vc = uv * 2.0 - 1.0;
  float radius = length(vc * vec2(0.86, 1.0));
  color *= mix(1.0, smoothstep(1.6, 0.35, radius), clamp(u_vignette, 0.0, 1.5));

  color *= 1.0 + 0.012 * sin(u_frame * PI / 30.0);
  color *= inside;

  outColor = vec4(clamp(color, 0.0, 1.0), max(base.a, 1.0 - inside));
}`;

const shader = makeFilterShader<CrtGlitchProps>(
  FRAGMENT_SHADER,
  ({ gl, uniform, passedProps }) => {
    const {
      curvature = DEFAULTS.curvature,
      scanlines = DEFAULTS.scanlines,
      maskScale = DEFAULTS.maskScale,
      vignette = DEFAULTS.vignette,
      intensity = DEFAULTS.intensity,
      frequency = DEFAULTS.frequency,
      slices = DEFAULTS.slices,
      seed = DEFAULTS.seed,
    } = passedProps;
    gl.uniform1f(uniform("u_curvature"), curvature);
    gl.uniform1f(uniform("u_scanlines"), scanlines);
    gl.uniform1f(uniform("u_mask_scale"), maskScale);
    gl.uniform1f(uniform("u_vignette"), vignette);
    gl.uniform1f(uniform("u_intensity"), intensity);
    gl.uniform1f(uniform("u_frequency"), frequency);
    gl.uniform1f(uniform("u_slices"), slices);
    gl.uniform1f(uniform("u_seed"), seed);
  },
);

/** The JS twin of `burstEnergy`, for the no-WebGL path. */
function burstEnergy(
  frame: number,
  intensity: number,
  frequency: number,
  seed: number,
): number {
  const slotLength = Math.max(30 / Math.max(frequency, 0.1), 4);
  const slot = Math.floor(frame / slotLength);
  const local = frame - slot * slotLength;

  const burstLength = 2 + Math.floor(random(`glitch-len-${seed}-${slot}`) * 4);
  const start = Math.floor(
    random(`glitch-start-${seed}-${slot}`) *
      Math.max(slotLength - burstLength, 1),
  );
  if (random(`glitch-fire-${seed}-${slot}`) < 0.25) return 0;

  const age = local - start;
  if (age < 0 || age > burstLength - 1) return 0;
  return Math.max(intensity, 0) * (1 - age / burstLength);
}

/**
 * Both components' CSS fallbacks, in the same order: banded offset tearing
 * inside a scanline-and-vignette overlay. No curvature and no phosphor triads —
 * neither survives a stylesheet.
 */
const CrtGlitchFallback: React.FC<CrtGlitchProps & CanvasFilterProps> = ({
  children,
  scanlines = DEFAULTS.scanlines,
  vignette = DEFAULTS.vignette,
  intensity = DEFAULTS.intensity,
  frequency = DEFAULTS.frequency,
  slices = DEFAULTS.slices,
  seed = DEFAULTS.seed,
}) => {
  const frame = useCurrentFrame();
  const energy = burstEnergy(frame, intensity, frequency, seed);
  const bands = Math.max(2, Math.min(6, Math.round(slices / 5)));
  const height = 100 / bands;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "saturate(1.1) contrast(1.06)" }}>
        {energy <= 0 ? (
          children
        ) : (
          <AbsoluteFill>
            {Array.from({ length: bands }, (_, band) => {
              const shift =
                (random(`glitch-shift-${seed}-${frame}-${band}`) - 0.5) *
                46 *
                energy;
              const tone =
                band % 2 === 0 ? "rgb(255, 42, 90)" : "rgb(0, 224, 255)";
              return (
                <AbsoluteFill
                  key={band}
                  style={{
                    clipPath: `inset(${band * height}% 0 ${100 - (band + 1) * height}% 0)`,
                    transform: `translateX(${shift}px)`,
                  }}
                >
                  {children}
                  <AbsoluteFill
                    style={{
                      background: tone,
                      mixBlendMode: "screen",
                      opacity:
                        0.18 *
                        energy *
                        random(`glitch-tint-${seed}-${frame}-${band}`),
                    }}
                  />
                </AbsoluteFill>
              );
            })}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.34) 0px, rgba(0, 0, 0, 0.34) 1.5px, transparent 1.5px, transparent 3px)",
          opacity: Math.min(scanlines, 1),
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 82% 78% at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.72) 100%)",
          opacity: Math.min(vignette, 1),
        }}
      />
    </AbsoluteFill>
  );
};

export const CrtGlitch = makeCanvasFilter<CrtGlitchProps>({
  shader,
  fallback: CrtGlitchFallback,
});
