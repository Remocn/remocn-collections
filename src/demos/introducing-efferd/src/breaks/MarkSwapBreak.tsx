import { spring, useVideoConfig } from "remotion";
import { MARK_PATHS, MARK_VIEW_BOX } from "../brand/logo-paths";
import { pow5In, progress } from "../motion/ease";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break 2 — the mark does what the film does.
 *
 * Its six tiles fire out sideways along their own axes and six arrive from the
 * opposite side to take their place, and because every tile is a clip of the
 * same real logo the mark that re-locks is byte-identical to the one that left.
 * Blocks go, blocks come, the thing stays itself: that is efferd's whole pitch
 * performed by its own trademark, with no text and nothing to read.
 *
 * It sits in the middle of the film because that is where the conveyor was
 * starting to read as a list. It is the one beat with no words in it.
 *
 * It rides `Break`'s whip with a **four-frame lead**, so the mark crests the
 * bottom edge while the pricing slab is about 70% of the way off the top —
 * both moving, never overlapping. Read as one move, it is the logo
 * shoving the pricing block off the top.
 *
 * Without the lead and the whip the mark simply appeared — fully formed and
 * opaque — on top of a card still sitting at centre, because `pow5In` means the
 * outgoing slab has barely moved for the first half of its launch. That is what
 * the first cut did and it is the one thing this beat must not do.
 */

/** Same rectangles as scene 1, measured off a render of the mark. */
const TILES: {
  rect: [number, number, number, number];
  axis: -1 | 1;
}[] = [
  { axis: -1, rect: [-0.5, -0.5, 8.4, 7.8] },
  { axis: 1, rect: [13.0, -0.5, 30.0, 7.8] },
  { axis: -1, rect: [6.4, 7.0, 14.4, 13.9] },
  { axis: 1, rect: [13.0, 13.2, 22.6, 18.9] },
  { axis: -1, rect: [-0.5, 18.2, 7.2, 24.5] },
  { axis: 1, rect: [9.4, 18.2, 22.6, 24.5] },
];

const MARK_SIZE = 430;
const TRAVEL = 1150;
/** Frames between one tile leaving and the next. */
const STAGGER = 1.6;
/** After the whip has landed the mark at centre, not before. */
const OUT_AT = 18;
const OUT_LEN = 8;

export function MarkSwapBreak({ life }: { life: number }) {
  const { fps } = useVideoConfig();

  return (
    <Break lead={4} life={life} whip>
      {({ f }) => (
        <div
          style={{ height: MARK_SIZE, position: "relative", width: MARK_SIZE }}
        >
          {TILES.map((tile, i) => {
            const t0 = OUT_AT + i * STAGGER;
            const outEnd = t0 + OUT_LEN;

            /**
             * One element, three states — it cannot be in two places at once,
             * which is exactly the mistake the first cut made: adding the
             * outgoing offset to the incoming one left every tile parked off
             * frame and the break played to an empty screen.
             *
             * So the tile leaves on `pow5In`, and once it is past the frame
             * edge it *wraps* to the far side and springs back. The wrap is a
             * jump from +TRAVEL to −TRAVEL, both well off screen, so what the
             * eye sees is a block leaving right and a block arriving left.
             */
            let dx: number;
            if (f < t0) {
              dx = 0;
            } else if (f < outEnd) {
              dx = pow5In(progress(f, t0, outEnd)) * TRAVEL * tile.axis;
            } else {
              const back = spring({
                config: {
                  damping: 30,
                  mass: 1,
                  overshootClamping: true,
                  stiffness: 420,
                },
                fps,
                frame: f - outEnd,
              });
              dx = -TRAVEL * tile.axis * (1 - back);
            }

            const [x0, y0, x1, y1] = tile.rect;

            return (
              <svg
                height={MARK_SIZE}
                key={i}
                style={{
                  left: 0,
                  position: "absolute",
                  top: 0,
                  transform: `translateX(${dx}px)`,
                  willChange: "transform",
                }}
                viewBox={MARK_VIEW_BOX}
                width={MARK_SIZE}
              >
                <defs>
                  <clipPath id={`swap-tile-${i}`}>
                    <rect height={y1 - y0} width={x1 - x0} x={x0} y={y0} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#swap-tile-${i})`} fill={dark.foreground}>
                  {MARK_PATHS.map((d) => (
                    <path d={d} key={d.slice(0, 20)} />
                  ))}
                </g>
              </svg>
            );
          })}
        </div>
      )}
    </Break>
  );
}
