/**
 * ===========================================================================
 * The props — the physical objects the world is made of
 * ===========================================================================
 *
 * Nothing in this cut is a UI panel. Everything is a THING: a sheet of paper, a
 * rubber stamp, a coin, a funnel. They are all built out of the same material as
 * every surface on creem.io — a solid fill, a thick #151617 border, a hard offset
 * shadow with zero blur — so the world is unmistakably made of this brand even
 * when there is not a single interface element on screen.
 */

import { INK, PEACH, VIOLET } from "./theme";
import { MARK_BOX, MARK_PATH } from "./brand/logo";
import { display } from "./fonts";
import { hash } from "./world";

// ---------------------------------------------------------------------------
// paper
// ---------------------------------------------------------------------------

/**
 * A tax form. Deliberately generic — a sheet with rules on it — because a legible
 * form would be a thing to read, and this beat is about volume, not content.
 *
 * The rule pattern varies by index so a pile of forty does not read as forty
 * copies of one sprite.
 */
export const Sheet: React.FC<{ i: number; w?: number }> = ({ i, w = 168 }) => {
  const h = w * 1.32;
  const lines = 5 + Math.floor(hash(i, 2) * 4);
  const tint = hash(i, 5) > 0.82 ? "#f2ede9" : "#ffffff";

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      {/* the hard 45° extrusion, drawn as a copy of the shape — the brand's own
          shadow is a duplicate offset on the axis, never a blur */}
      <rect
        x={5}
        y={5}
        width={w - 8}
        height={h - 8}
        rx={7}
        fill={INK}
        opacity={0.9}
      />
      <rect
        x={1.5}
        y={1.5}
        width={w - 8}
        height={h - 8}
        rx={7}
        fill={tint}
        stroke={INK}
        strokeWidth={3}
      />
      {/* a heading block and some rules */}
      <rect
        x={16}
        y={18}
        width={w * (0.3 + hash(i, 7) * 0.28)}
        height={11}
        rx={3}
        fill={INK}
        opacity={0.72}
      />
      {Array.from({ length: lines }).map((_, k) => (
        <rect
          key={k}
          x={16}
          y={48 + k * 17}
          width={(w - 34) * (0.45 + hash(i * 13 + k, 3) * 0.5)}
          height={6}
          rx={3}
          fill={INK}
          opacity={0.26}
        />
      ))}
      {/* a signature line, so it reads as something that wants filling in */}
      <rect
        x={16}
        y={h - 30}
        width={(w - 34) * 0.55}
        height={4}
        rx={2}
        fill={INK}
        opacity={0.45}
      />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// stamp
// ---------------------------------------------------------------------------

/**
 * A rubber stamp — the film's way of saying a word without stopping for a
 * caption. It hits the pile, it stays where it landed, and it is at an angle
 * because nobody stamps anything straight.
 */
export const Stamp: React.FC<{
  label: string;
  color?: string;
  size?: number;
}> = ({ label, color = "#c0392b", size = 44 }) => (
  <div
    style={{
      border: `6px solid ${color}`,
      borderRadius: 10,
      padding: `${size * 0.22}px ${size * 0.5}px`,
      ...display(size, color),
      opacity: 0.86,
      whiteSpace: "nowrap",
    }}
  >
    {label}
  </div>
);

// ---------------------------------------------------------------------------
// the coin — the film's second protagonist
// ---------------------------------------------------------------------------

/**
 * A payment, as an object.
 *
 * A peach disc with a black border and a hard offset shadow — the same material
 * as everything else, and the same SHAPE as the Creemie. That rhyme is the point:
 * the film has two heroes and they are both circles, one white and one peach, so
 * the second one is legible as a character the instant it appears.
 */
export const Coin: React.FC<{
  size: number;
  label: string;
  color?: string;
  /** 0 = flat on, 1 = edge on. Lets it flip while it falls. */
  turn?: number;
  /**
   * A FACE. Without one this was a disc with a number on it, and the film's
   * promised second protagonist read as a prop — "а где второй персонаж, я не
   * вижу". The Creemie is a circle with a face; the payment had to be a circle
   * with a face too, or the rhyme between them is invisible.
   */
  face?: "none" | "wide" | "happy" | "o";
  look?: number;
}> = ({ size, label, color = PEACH, turn = 0, face = "none", look = 0 }) => {
  // a disc turning about its vertical axis is an ellipse whose width is cos(θ)
  const squash = Math.abs(Math.cos(turn * Math.PI));
  const wide = Math.max(0.06, squash);

  return (
    <div style={{ transform: `scaleX(${wide.toFixed(4)})` }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: color,
          border: `${Math.max(4, size * 0.055)}px solid ${INK}`,
          boxShadow: `${size * 0.05}px ${size * 0.05}px 0px 0px ${INK}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
        }}
      >
        {/* the value, or the face — never both, or the coin is a busy button */}
        {face === "none" ? (
          <span
            style={{
              ...display(size * 0.3, INK),
              opacity: squash > 0.45 ? 1 : 0,
              transform: `scaleX(${(1 / wide).toFixed(3)})`,
            }}
          >
            {label}
          </span>
        ) : (
          <svg
            width={size * 0.72}
            height={size * 0.72}
            viewBox="0 0 100 100"
            style={{
              opacity: squash > 0.45 ? 1 : 0,
              transform: `scaleX(${(1 / wide).toFixed(3)})`,
              overflow: "visible",
            }}
          >
            {face === "happy" ? (
              <>
                <path
                  d="M22 40q11 13 22 0"
                  fill="none"
                  stroke={INK}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <path
                  d="M56 40q11 13 22 0"
                  fill="none"
                  stroke={INK}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
              </>
            ) : (
              [30, 70].map((cx) => (
                <g key={cx}>
                  <circle
                    cx={cx}
                    cy={42}
                    r={face === "wide" ? 17 : 14}
                    fill="white"
                    stroke={INK}
                    strokeWidth={7}
                  />
                  <circle
                    cx={cx + look * 6}
                    cy={40}
                    r={face === "wide" ? 11 : 9}
                    fill={INK}
                  />
                </g>
              ))
            )}
            {face === "o" ? (
              <ellipse cx={50} cy={74} rx={9} ry={11} fill={INK} />
            ) : (
              <path
                d="M36 70q14 14 28 0"
                fill="none"
                stroke={INK}
                strokeWidth={8}
                strokeLinecap="round"
              />
            )}
          </svg>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// the funnel
// ---------------------------------------------------------------------------

/**
 * The Creem mark, at world scale, as a physical funnel.
 *
 * This is the find the whole film rests on: trace the logo and it is a downward
 * triangle with a diagonal slot cutting a thin inlet off the main body, narrowing
 * to a single point. For a merchant of record — money in from everywhere, one
 * payout out — the mark is already a diagram of the product. Here it is simply
 * built at the size of a building and allowed to do that job.
 *
 * `open` swings it up out of the ground; `glow` lights the throat while something
 * is going down it.
 */
export const Funnel: React.FC<{
  height: number;
  open: number;
  /** violet while it is a machine, ink once it is the logo again */
  fill?: string;
  /**
   * 1 while it is an object in the world, 0 once it is the logo. The real mark
   * has no shadow; leaving the extrusion on at the close gives the final frame a
   * doubled, misregistered logo.
   */
  extrude?: number;
}> = ({ height, open, fill = VIOLET, extrude = 1 }) => {
  const w = (height * MARK_BOX.w) / MARK_BOX.h;
  return (
    <svg
      width={w}
      height={height}
      viewBox={`0 0 ${MARK_BOX.w} ${MARK_BOX.h}`}
      style={{
        display: "block",
        overflow: "visible",
        transform: `scaleY(${(0.2 + 0.8 * open).toFixed(4)})`,
        transformOrigin: "bottom center",
      }}
    >
      {/* the hard extrusion, as a duplicate of the shape on the axis */}
      {extrude > 0.01 ? (
        <g transform={`translate(${9 * extrude} ${9 * extrude})`}>
          <path d={MARK_PATH} fill={INK} opacity={0.9 * extrude} />
        </g>
      ) : null}
      {/*
       * NO GLOW. There was a peach ellipse at the throat meant to light up while
       * something went down it; at 760px it rendered as a flat peach blob stuck
       * to the bottom of the mark and read as a mistake. The gulp — the throat
       * squashing — already says something passed through, and this brand has no
       * light effects anywhere in its system.
       */}
      <path d={MARK_PATH} fill={fill} stroke={INK} strokeWidth={5} />
    </svg>
  );
};
