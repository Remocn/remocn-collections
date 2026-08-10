import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sans } from "../fonts";
import {
  type TileClock,
  TileClockContext,
  tileShell,
} from "../motion/tile-clock";
import { dark } from "../theme";
import { CARD_H, CARD_W, CHIP_W, HEIGHT, WIDTH } from "../timeline";

/**
 * One slab on the conveyor.
 *
 * The chip and the card are the same DOM element: only `width`, `height` and
 * `borderRadius` are animated, and the content inside sits in an
 * absolutely-positioned box at its FINAL size, so nothing re-lays-out while the
 * card unfolds. (Animating layout width under type is the reliable way to make
 * a headline crawl across fractional pixels.)
 *
 * Everything else — whip, grow, crouch, stretch, launch — is one transform.
 */
export function Tile({
  life,
  wireframe,
  children,
}: {
  life: number;
  /** The block's silhouette, shown while the slab is still chip-sized. */
  wireframe?: ReactNode;
  /** A function gets the tile's own clock; plain nodes read it via context. */
  children: ReactNode | ((clock: TileClock) => ReactNode);
}) {
  const f = useCurrentFrame();
  const s = tileShell(f, life);
  const body = typeof children === "function" ? children(s.clock) : children;

  /**
   * Integer pixels, and no `transform: scale()` anywhere near the border.
   *
   * A scale that varies slowly re-rasterises everything under it every frame,
   * so a 1 px border lands on a fractional device width and flickers, and hard
   * edges quantise irregularly. The slow grow that caused it is gone; what
   * remains of that lesson is this rule: the card's frame is only ever sized in
   * whole pixels, and the offset is left unrounded so it lands on a half CSS
   * pixel — an exact device pixel at the mandatory `--scale=2`. Rounding the
   * offset too was measured and was worse: it halves the precision, so the edge
   * stalls a frame and jumps two. Crisp is not the same as coarse.
   *
   * Through the whole dwell `frameW` is exactly `CARD_W`, the wrapper transform
   * is exactly identity and `contentScale` is exactly 1 — nothing resamples.
   */
  const frameW = Math.round(s.width);
  const frameH = Math.round(s.height);
  const left = (WIDTH - frameW) / 2;
  const top = (HEIGHT - frameH) / 2;
  /** 0.09 → 1 across the morph's ten fast frames, then exactly 1 for good. */
  const contentScale = frameW / CARD_W;

  return (
    <TileClockContext.Provider value={s.clock}>
      <AbsoluteFill>
        <div
          style={{
            left,
            position: "absolute",
            top,
            // No uniform scale here. Only the fast moves — the whip, the
            // crouch, the launch — which are far too quick to shimmer.
            transform: `translateY(${s.y}px) scaleY(${s.scaleY})`,
            willChange: "transform",
          }}
        >
          <div
            style={{
              background: dark.card,
              /**
               * `--card #0d0d0d` on `--background #030303` is ten points of
               * luminance apart, which is right for a page and not enough for
               * an object flying through a room. The slab keeps efferd's fill
               * and buys its edge back with staging: their `--input` hairline
               * instead of `--border`, and a shadow deep enough to sit it in
               * front of the ground. Nothing here recolours the block.
               */
              border: `1px solid ${dark.input}`,
              borderRadius: s.radius,
              boxShadow: `0 ${34 * s.contentOpacity + 10}px ${
                120 * s.contentOpacity + 24
              }px rgba(0,0,0,0.85)`,
              fontFamily: sans,
              height: frameH,
              overflow: "hidden",
              position: "relative",
              width: frameW,
            }}
          >
            {/* the thin lit top edge every dark card in efferd's UI has */}
            <div
              style={{
                background:
                  "linear-gradient(to right, transparent, rgba(252,252,252,0.14), transparent)",
                height: 1,
                left: 0,
                position: "absolute",
                right: 0,
                top: 0,
                zIndex: 3,
              }}
            />

            {s.chipOpacity > 0.001 && wireframe ? (
              /**
               * The silhouette scales WITH the card, so the chip's three bars
               * open out into the layout instead of sitting in the middle of a
               * full-size slab like a loading placeholder. It is the same
               * object at two sizes, which is what a morph is.
               */
              <div
                style={{
                  alignItems: "center",
                  display: "flex",
                  inset: 0,
                  justifyContent: "center",
                  opacity: s.chipOpacity,
                  position: "absolute",
                  transform: `scale(${frameW / CHIP_W})`,
                  zIndex: 2,
                }}
              >
                {wireframe}
              </div>
            ) : null}

            {/**
             * `contentScale` only moves during the morph — ten fast frames —
             * and is exactly 1 for the entire dwell, so the type is pixel-
             * locked for every frame anyone can read it on. Laid out once at
             * `CARD_W × CARD_H` and never re-flowed, because animating a
             * layout width under type drags whole lines across fractional
             * pixels.
             */}
            <div
              style={{
                height: CARD_H,
                left: "50%",
                opacity: s.contentOpacity,
                position: "absolute",
                top: "50%",
                transform: `translate(-50%, -50%) scale(${contentScale})`,
                width: CARD_W,
              }}
            >
              {body}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </TileClockContext.Provider>
  );
}

/**
 * The chip's contents: a three-bar silhouette of whatever block is coming.
 * It is the block at thumbnail size, which is exactly what efferd's own
 * catalogue tiles are.
 */
export function Wireframe({ rows }: { rows: number[][] }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 9,
        width: 76,
      }}
    >
      {rows.map((row, i) => (
        <div key={i} style={{ display: "flex", gap: 5 }}>
          {row.map((w, j) => (
            <div
              key={j}
              style={{
                background: `rgba(252,252,252,${0.14 + 0.1 * (j % 2)})`,
                borderRadius: 2,
                flexGrow: w,
                height: 9,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
