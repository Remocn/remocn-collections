/**
 * ===========================================================================
 * <Surface> — the atom of Creem's design system
 * ===========================================================================
 *
 * Every panel, card, chip, button, badge and nav bar on creem.io is the same
 * object: a solid fill, a thick #151617 border, a corner radius, and a hard
 * offset shadow with zero blur. From the compiled stylesheet:
 *
 *     rounded-2xl border-2 border-brand-violet bg-[#000]
 *       shadow-[10px_10px_0px_0px_var(--brand-violet)]
 *     rounded-xl border-3 border-[#151617] bg-[#4ECB71]
 *       shadow-[3px_3px_0px_0px_#151617]
 *
 * There is nothing else — no gradient, no blur, no inner glow. So this one
 * component plus a colour is the entire visual vocabulary of the film, and the
 * only thing that ever animates about a surface is HOW RAISED IT IS.
 *
 * `lift` is that number, in px, offset (lift, lift). `press` (0–1) collapses it
 * exactly the way the site's `:active` does: the extrusion shrinks toward zero
 * while the surface travels the same distance down the axis, so the shadow's
 * far edge closes and its near edge never moves.
 */

import type { CSSProperties, ReactNode } from "react";

import { along, extrusion, press } from "../motion";
import { INK, RADIUS, STROKE } from "../theme";

type SurfaceProps = {
  children?: ReactNode;
  /** the fill */
  bg: string;
  /**
   * The extrusion colour. On light grounds this is always INK; on dark grounds
   * creem.io switches it to the accent — a black shadow on a black ground is
   * invisible, so the depth is carried by violet or peach instead.
   */
  shadow?: string;
  /** extrusion size in px, before any press */
  lift?: number;
  /** 0 = fully raised, 1 = pressed flush into its own footprint */
  pressed?: number;
  border?: string;
  /** border width; falsy for a borderless surface (rare on this brand) */
  stroke?: number;
  radius?: number;
  style?: CSSProperties;
  className?: string;
};

export const Surface: React.FC<SurfaceProps> = ({
  children,
  bg,
  shadow = INK,
  lift = 0,
  pressed = 0,
  border = INK,
  stroke = STROKE.card,
  radius = RADIUS.card,
  style,
}) => {
  const p = press(pressed, lift);

  return (
    <div
      style={{
        background: bg,
        border: stroke ? `${stroke}px solid ${border}` : undefined,
        borderRadius: radius,
        boxShadow: extrusion(p.n, shadow),
        // The travel and the extrusion are one gesture; they are computed
        // together in `press()` and must never be tuned apart.
        transform: p.travel > 0.01 ? along(p.travel) : undefined,
        boxSizing: "border-box",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * The peach CTA button, rebuilt from the real one:
 *
 *     bg peach · border-2 #151617 · shadow-[3px_3px_0_0_#151617]
 *     hover:shadow-[4px…] + translate(-1,-1) · active:shadow-[0px…] + translate(1,1)
 *
 * `state` walks that: 0 at rest (3px), 1 hovered (4px, risen), 2 pressed
 * (0px, flush). Fractional values interpolate, so a button can be *caught*
 * mid-press — which is the whole point of using it in a film.
 */
export const Button: React.FC<{
  label: string;
  /** 0 rest → 1 hover → 2 pressed. Fractional values interpolate. */
  state?: number;
  bg?: string;
  fg?: string;
  /** multiplies the real control's px values. NOT a CSS transform — see below. */
  scale?: number;
  labelStyle?: CSSProperties;
  children?: ReactNode;
}> = ({
  label,
  state = 0,
  bg = "#ffbe98",
  fg = INK,
  scale = 1,
  labelStyle,
  children,
}) => {
  // rest 3px → hover 4px → pressed 0px, with the surface riding −1 → +1 across it
  const lift = state <= 1 ? 3 + state : Math.max(0, 4 * (2 - state));
  const shove = state <= 1 ? -state : -1 + 2 * (state - 1);

  /**
   * `scale` multiplies every px value rather than wrapping the control in a CSS
   * `scale()`. A transform does not change the element's LAYOUT box, so a scaled
   * button inside a `translate(-50%)` centring wrapper is off-centre by
   * (scale − 1)/2 of its width — which at scale 2.4 on a 300px button is 210px
   * to the right of where it looks like it should be.
   */
  const s = (n: number) => n * scale;

  return (
    <div
      style={{
        display: "inline-block",
        transform: `translate(${s(shove).toFixed(2)}px, ${s(shove).toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          background: bg,
          border: `${s(2)}px solid ${INK}`,
          borderRadius: s(12),
          boxShadow: extrusion(s(lift), INK),
          padding: `${s(11)}px ${s(20)}px`,
          display: "flex",
          alignItems: "center",
          gap: s(8),
          color: fg,
          boxSizing: "border-box",
          whiteSpace: "nowrap",
        }}
      >
        <span style={labelStyle}>{label}</span>
        {children}
      </div>
    </div>
  );
};

/**
 * The googly eyes, verbatim from `/new-branding/oldMascot/Constructor/SVG/eyes-5.svg`
 * — two 19px-stroked white circles with offset black pupils and two brow arcs.
 * On the real homepage they sit on top of the hero's first letter.
 *
 * `look` aims the pupils (−1 left … 1 right) and `blink` closes the lids. Both
 * are the mark's own parts moving, not substitutes: the pupil ellipses and the
 * brow strokes are the file's own nodes at different values.
 */
export const Eyes: React.FC<{
  size: number;
  look?: number;
  blink?: number;
}> = ({ size, look = 0, blink = 0 }) => {
  const scale = size / 270;
  // the file's pupils sit up-left of centre; `look` slides them along x only
  const dx = look * 22;
  const lidY = blink * 66;

  return (
    <svg
      width={290 * scale}
      height={270 * scale}
      viewBox="0 0 290 270"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <clipPath id="eye-r">
          <circle cx="204.155" cy="183.131" r="68.6312" />
        </clipPath>
        <clipPath id="eye-l">
          <circle cx="86.1312" cy="183.131" r="68.6312" />
        </clipPath>
      </defs>

      <circle
        cx="204.155"
        cy="183.131"
        r="68.6312"
        fill="white"
        stroke="#151617"
        strokeWidth="19"
      />
      <g clipPath="url(#eye-r)">
        <ellipse
          cx={185.978 + dx}
          cy="154.808"
          rx="40.9605"
          ry="41.808"
          fill="#151617"
        />
      </g>
      <circle
        cx="86.1312"
        cy="183.131"
        r="68.6312"
        fill="white"
        stroke="#151617"
        strokeWidth="19"
      />
      <g clipPath="url(#eye-l)">
        <ellipse
          cx={67.9605 + dx}
          cy="154.808"
          rx="40.9605"
          ry="41.808"
          fill="#151617"
        />
      </g>

      {/* the lids: the eye's own fill sliding down over the pupil */}
      {blink > 0.01 ? (
        <>
          <g clipPath="url(#eye-r)">
            <rect
              x="130"
              y={183.131 - 68.6312 - 4}
              width="150"
              height={lidY + 4}
              fill="white"
            />
            <rect
              x="130"
              y={183.131 - 68.6312 + lidY - 9}
              width="150"
              height="19"
              fill="#151617"
            />
          </g>
          <g clipPath="url(#eye-l)">
            <rect
              x="12"
              y={183.131 - 68.6312 - 4}
              width="150"
              height={lidY + 4}
              fill="white"
            />
            <rect
              x="12"
              y={183.131 - 68.6312 + lidY - 9}
              width="150"
              height="19"
              fill="#151617"
            />
          </g>
        </>
      ) : null}

      <path
        d="M222.86 70.7012C220.856 77.4162 217.355 83.6036 212.612 88.8016C207.869 93.9998 202.006 98.0743 195.457 100.718C188.909 103.363 181.846 104.507 174.795 104.066C167.744 103.625 160.89 101.611 154.742 98.1761"
        stroke="#151617"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M24.7826 47.3098C29.7807 39.2049 36.6717 32.4155 44.8787 27.5176C53.0861 22.6194 62.369 19.7567 71.9457 19.1763C81.5226 18.5959 91.1085 20.3153 99.8931 24.1903C108.678 28.0652 116.399 33.98 122.408 41.4318"
        stroke="#151617"
        strokeWidth="19"
        strokeLinecap="round"
      />
    </svg>
  );
};
