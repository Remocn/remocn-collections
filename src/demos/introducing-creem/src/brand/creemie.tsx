/**
 * ===========================================================================
 * Creemie — Creem's own mascot, rigged
 * ===========================================================================
 *
 * Creem ships twelve mascot poses at `/new-branding/Mascot/SVG/*.svg`. They are
 * STILLS: each one is a different arm position and expression baked into flat
 * path data, so a film can only cut between them. This is the same character
 * built as a rig instead, so it can walk in, reach, press a button and react —
 * traced from those files rather than invented:
 *
 *   body      a white blob, `stroke="#151617" stroke-width="18.6289"` — that
 *             stroke width is the mascot set's, and it is what makes the
 *             character sit in the same system as every bordered surface
 *   shading   one ellipse of `#151617` at `fill-opacity="0.2"`, upper-left
 *   eyes      two arcs (closed/happy) or two circles with offset pupils
 *   mouth     one arc
 *   hat       the peach cap, path data VERBATIM from `Happy.svg` — a folded
 *             triangle in the same family as the V mark. Not redrawn: it is the
 *             one part of the character with real brand-drawn curvature, and by
 *             eye it would come out as a generic leaf
 *   arms      authored here, because every pose bakes them differently and the
 *             film needs them to move. Built the way the files build them: a
 *             white limb over a slightly thicker ink limb, so the outline reads
 *             as one continuous contour
 *
 * The arm is drawn BEHIND the body so the shoulder joint is never visible.
 *
 * No squash and no stretch. The brand has no soft form except the section wave;
 * a rubber-deforming character would be the one thing on screen not made of the
 * same material as everything else. The character sells with travel, lean, a
 * reach and an expression — never by deforming.
 */

import { GREEN, INK, PEACH } from "../theme";

/** The rig's own coordinate space. Body centre and radius inside it. */
const CX = 268;
const CY = 336;
const R = 184;

/**
 * The rendered box, CENTRED ON THE BODY. This is load-bearing and was wrong first
 * time round.
 *
 * The first version used the mascot files' own `0 0 560 591` box, in which the
 * body centre sits at (0.48, 0.57) rather than dead centre. Every scene positions
 * the character with a `translate(-50%, -50%)`, which centres the BOX — so the
 * body landed 55px below the point it was given, the hand went with it, and every
 * button the character was supposed to press it pressed just underneath.
 *
 * With the box centred on the body, `translate(-50%, -50%)` puts the body centre
 * exactly on the given point, and `handOffset` — which measures from the body
 * centre — composes with it correctly. Wide enough for the extended arm on either
 * side, tall enough for the hat above and the body below.
 */
const BOX = { w: 1040, h: 760 };
/** the mascot set's own stroke width */
const OUTLINE = 18.6289;

/** Verbatim from `Happy.svg` — the peach cap and its ink contour. */
const HAT_FILL =
  "M95.7324 22.8834C82.7138 12.8939 63.7956 21.2099 62.3535 37.556L53.1084 142.355C51.2552 163.361 69.2426 180.728 90.1708 178.138L93.3108 177.75C126.799 173.606 158.237 159.385 183.46 136.971C198.113 123.949 197.279 100.803 181.727 88.8698L95.7324 22.8834Z";
const HAT_LINE =
  "M56.2767 30.0876C57.9144 11.5271 79.3962 2.08335 94.1787 13.4258L191.826 88.3553L192.642 88.9983C209.511 102.723 210.172 128.418 193.794 142.973L192.447 144.159C164.489 168.534 129.975 184.146 93.2093 189.049L91.4289 189.278L87.864 189.72C64.1002 192.66 43.675 172.94 45.7789 149.087L56.2767 30.0876ZM81.7444 29.6311C79.7468 28.0985 76.8438 29.3744 76.6226 31.8826L66.1252 150.881C65.1637 161.781 74.4974 170.792 85.3565 169.449L88.9205 169.008C114.028 165.902 137.997 157.2 159.118 143.681C161.381 142.232 161.446 138.985 159.291 137.378L109.754 100.447C105.194 97.047 104.253 90.5938 107.653 86.0335C111.053 81.4731 117.506 80.5327 122.067 83.9326L177.855 125.525C179.372 126.656 181.533 126.571 182.611 125.016C187.05 118.614 185.897 109.549 179.393 104.558L81.7444 29.6311Z";

export type Eyes = "happy" | "open" | "wide";
export type Mouth = "smile" | "grin" | "o" | "flat";

export type CreemieProps = {
  /** body DIAMETER in px */
  size: number;
  eyes?: Eyes;
  mouth?: Mouth;
  /** pupil aim, −1 left … 1 right. `open` and `wide` only. */
  look?: number;
  /** 0 open, 1 shut. `open` and `wide` only. */
  blink?: number;
  /**
   * The right arm. 0 = tucked down by the body, 1 = fully extended up-and-out.
   * The film's presses all happen up-and-right of the character, so that is the
   * one direction the arm is tuned for.
   */
  reach?: number;
  /** extra px along the reach vector — the last bit of travel in a press. */
  push?: number;
  /** the left arm, same convention. Used for the two-arms-up celebration. */
  reachL?: number;
  /** 0 = arms reach OUT (pressing), 1 = arms go UP (celebrating). */
  cheer?: number;
  /** which target the reach travels toward. `down` is the card-slapping gesture. */
  aim?: Aim;
  /** degrees. The whole body leans; it does not bend. */
  lean?: number;
  /** degrees on the hat alone, so it can lag the body and read as a hat. */
  hatTilt?: number;
  /** true swaps the body fill to green — used once, on "paid". */
  glow?: boolean;
  flip?: boolean;
};

/**
 * Where the hand sits, in rig space, for a given reach on a given side.
 *
 * The extended reach is 2.4 body-radii from the shoulder, which is long. It has
 * to be: the character stands beside a product card and presses a button inside
 * it, and at the first extent (+116) the hand fell ~500px short, so the body had
 * to be shoved on top of the card to connect. A long reach also reads as effort,
 * which is what this beat is about. The mascot's own arms are rubbery blobs
 * rather than jointed limbs, so stretching one is in character.
 */
export type Aim = "out" | "up" | "down";

const hand = (reach: number, side: 1 | -1, cheer = 0, aim: Aim = "out") => {
  const restX = CX + side * (R - 26);
  const restY = CY + 112;
  // slapping something DOWN and to the side — the film's main gesture, since the
  // character places every card on the deck by hand
  if (aim === "down") {
    const dx = CX + side * (R + 190);
    const dy = CY + 172;
    return { x: restX + (dx - restX) * reach, y: restY + (dy - restY) * reach };
  }
  // reaching: far out and a little up, for pressing something beside the body
  const outX = CX + side * (R + 260);
  const outY = CY - 130;
  // celebrating: mostly UP and barely out. A separate target, because the
  // reaching one is nearly horizontal — the first version cheered with it and the
  // arms went sideways straight through the card the character was cheering at,
  // and off the left edge of the frame.
  // Further OUT and slightly less UP than the first attempt (+40 / −250): at that
  // target the left hand landed inside the hat and read as the character holding
  // its own head.
  const upX = CX + side * (R + 90);
  const upY = CY - 235;
  const tx = outX + (upX - outX) * cheer;
  const ty = outY + (upY - outY) * cheer;
  return { x: restX + (tx - restX) * reach, y: restY + (ty - restY) * reach };
};

const Arm: React.FC<{
  reach: number;
  side: 1 | -1;
  push: number;
  cheer: number;
  aim: Aim;
}> = ({ reach, side, push, cheer, aim }) => {
  const h = hand(reach, side, cheer, aim);
  // the push travels along the shoulder→hand vector, so the last few px of a
  // press are a genuine extension rather than a nudge in screen space
  const sx = CX + side * (R - 62);
  const sy = CY + 24;
  const dx = h.x - sx;
  const dy = h.y - sy;
  const len = Math.max(1, Math.hypot(dx, dy));
  const hx = h.x + (dx / len) * push;
  const hy = h.y + (dy / len) * push;

  const LIMB = 46;
  const HAND = 40;

  return (
    <g>
      <line
        x1={sx}
        y1={sy}
        x2={hx}
        y2={hy}
        stroke={INK}
        strokeWidth={LIMB + OUTLINE * 2}
        strokeLinecap="round"
      />
      <circle cx={hx} cy={hy} r={HAND + OUTLINE} fill={INK} />
      <line
        x1={sx}
        y1={sy}
        x2={hx}
        y2={hy}
        stroke="white"
        strokeWidth={LIMB}
        strokeLinecap="round"
      />
      <circle cx={hx} cy={hy} r={HAND} fill="white" />
    </g>
  );
};

/**
 * Returns where the character's right hand currently is, as a fraction of the
 * rendered size, so a scene can aim a button at it (or aim it at a button)
 * instead of two numbers being tuned against each other by hand.
 */
export const handOffset = (reach: number, push = 0, aim: Aim = "out") => {
  const h = hand(reach, 1, 0, aim);
  const sx = CX + R - 62;
  const sy = CY + 24;
  const len = Math.max(1, Math.hypot(h.x - sx, h.y - sy));
  return {
    x: (h.x + ((h.x - sx) / len) * push - CX) / (R * 2),
    y: (h.y + ((h.y - sy) / len) * push - CY) / (R * 2),
  };
};

export const Creemie: React.FC<CreemieProps> = ({
  size,
  eyes = "happy",
  mouth = "smile",
  look = 0,
  blink = 0,
  reach = 0,
  push = 0,
  reachL = 0,
  cheer = 0,
  aim = "out",
  lean = 0,
  hatTilt = 0,
  glow = false,
  flip = false,
}) => {
  const scale = size / (R * 2);

  const eyeY = CY - 22;
  const eyeDX = 60;
  const pupil = look * 14;

  return (
    <svg
      width={BOX.w * scale}
      height={BOX.h * scale}
      viewBox={`${CX - BOX.w / 2} ${CY - BOX.h / 2} ${BOX.w} ${BOX.h}`}
      style={{ display: "block", overflow: "visible" }}
    >
      <g
        transform={`rotate(${lean} ${CX} ${CY})${flip ? ` translate(${CX * 2} 0) scale(-1 1)` : ""}`}
      >
        {/* arms first — behind the body, so no joint is ever visible */}
        {reachL > 0.001 ? (
          <Arm reach={reachL} side={-1} push={0} cheer={cheer} aim={aim} />
        ) : null}
        {reach > 0.001 ? (
          <Arm reach={reach} side={1} push={push} cheer={cheer} aim={aim} />
        ) : null}

        {/* body */}
        <circle
          cx={CX}
          cy={CY}
          r={R}
          fill={glow ? GREEN : "white"}
          stroke={INK}
          strokeWidth={OUTLINE}
        />

        {/* the shading patch, upper-left, exactly as the mascot files place it */}
        <ellipse
          cx={CX - 106}
          cy={CY - 110}
          rx={60}
          ry={32}
          transform={`rotate(-57.83 ${CX - 106} ${CY - 110})`}
          fill={INK}
          fillOpacity={0.2}
        />

        {/* eyes */}
        {eyes === "happy" ? (
          <>
            <path
              d={`M${CX - eyeDX - 27} ${eyeY - 6}q27 30 54 0`}
              fill="none"
              stroke={INK}
              strokeWidth={OUTLINE}
              strokeLinecap="round"
            />
            <path
              d={`M${CX + eyeDX - 27} ${eyeY - 6}q27 30 54 0`}
              fill="none"
              stroke={INK}
              strokeWidth={OUTLINE}
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {[-1, 1].map((s) => {
              const ex = CX + s * eyeDX;
              const r = eyes === "wide" ? 44 : 38;
              const clip = `eye${s > 0 ? "r" : "l"}`;
              return (
                <g key={s}>
                  <defs>
                    <clipPath id={clip}>
                      <circle cx={ex} cy={eyeY} r={r} />
                    </clipPath>
                  </defs>
                  <circle
                    cx={ex}
                    cy={eyeY}
                    r={r}
                    fill="white"
                    stroke={INK}
                    strokeWidth={OUTLINE * 0.72}
                  />
                  <g clipPath={`url(#${clip})`}>
                    <circle
                      cx={ex + pupil}
                      cy={eyeY - 5}
                      r={r * 0.7}
                      fill={INK}
                    />
                    {blink > 0.01 ? (
                      <>
                        <rect
                          x={ex - r - 2}
                          y={eyeY - r - 4}
                          width={r * 2 + 4}
                          height={(r * 2 + 4) * blink}
                          fill={glow ? GREEN : "white"}
                        />
                        <rect
                          x={ex - r - 2}
                          y={eyeY - r - 4 + (r * 2 + 4) * blink - OUTLINE * 0.4}
                          width={r * 2 + 4}
                          height={OUTLINE * 0.8}
                          fill={INK}
                        />
                      </>
                    ) : null}
                  </g>
                </g>
              );
            })}
          </>
        )}

        {/* mouth */}
        {mouth === "o" ? (
          <ellipse
            cx={CX}
            cy={CY + 76}
            rx={26}
            ry={32}
            fill={INK}
          />
        ) : mouth === "flat" ? (
          <path
            d={`M${CX - 40} ${CY + 74}h80`}
            fill="none"
            stroke={INK}
            strokeWidth={OUTLINE}
            strokeLinecap="round"
          />
        ) : (
          <path
            d={
              mouth === "grin"
                ? `M${CX - 66} ${CY + 50}q66 78 132 0`
                : `M${CX - 48} ${CY + 56}q48 46 96 0`
            }
            fill="none"
            stroke={INK}
            strokeWidth={OUTLINE}
            strokeLinecap="round"
          />
        )}

        {/*
         * The hat — theirs, verbatim, and DELIBERATELY UNTRANSLATED.
         *
         * `Happy.svg` draws its body at centre (266.6, 327.6) r≈183 and its hat
         * in the same coordinate space with no transform of its own. This rig's
         * body is at (268, 336) r=184 — near-identical on purpose — so the hat
         * paths already land exactly where the brand puts them. Nudging them
         * (the first attempt shifted +36, +14) lifted the hat off the head and
         * turned it into a floating pennant.
         *
         * The tilt pivots on the hat's own base, the point where it meets the
         * head, so it swings like a hat instead of orbiting the face.
         */}
        <g transform={`rotate(${hatTilt} 192 178)`}>
          <path d={HAT_FILL} fill={PEACH} />
          <path d={HAT_LINE} fill={INK} />
        </g>
      </g>
    </svg>
  );
};
