import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MARK_PATHS, MARK_VIEW_BOX } from "../brand/logo-paths";
import { slabExit } from "../motion/tile-clock";
import { dark } from "../theme";

/**
 * Scene 1. The mark assembles out of its own tiles, then leaves on exactly the
 * curve a card leaves on — so the grammar is established before the first
 * product tile arrives.
 *
 * The tiles are not substitutes and they are not spawned copies. Each one is
 * the *whole* mark, clipped to one rectangle of it and translated; when every
 * translation reaches zero the pieces line up into efferd's real logo because
 * they are efferd's real logo. Nothing is handed over at the end of the move.
 *
 * The rectangles were measured off a render of the mark rather than guessed —
 * a 29×29 sample of the rasterised paths, read as a grid. The detached square
 * at the bottom left (tile E) is literally `MARK_PATHS[0]`.
 */

/** viewBox units. `[x0, y0, x1, y1]`, generously overlapped so no join shows. */
const TILES: {
  rect: [number, number, number, number];
  from: [number, number];
}[] = [
  { from: [-1, 0], rect: [-0.5, -0.5, 8.4, 7.8] }, // top-left arm
  { from: [1, 0], rect: [13.0, -0.5, 30.0, 7.8] }, // top-right arm
  { from: [0, 1], rect: [6.4, 7.0, 14.4, 13.9] }, // the riser
  { from: [1, 0], rect: [13.0, 13.2, 22.6, 18.9] }, // the middle arm
  { from: [-1, 0], rect: [-0.5, 18.2, 7.2, 24.5] }, // the detached square
  { from: [0, 1], rect: [9.4, 18.2, 22.6, 24.5] }, // the foot
];

const MARK_SIZE = 430;

/**
 * How far a tile starts from its socket, per axis — measured, not picked. With
 * the mark at 430 px centred in 1920×1080, a tile travelling sideways needs
 * **982 px** to clear the frame and one travelling down needs **614**.
 *
 * The old single `TRAVEL = 620` was under the horizontal figure, so four of the
 * six tiles began their travel already ON SCREEN. Frame 0 showed the mark in
 * pieces, scattered and motionless: a broken logo rather than an assembling
 * one, which is the opposite of what an opener is for.
 */
const TRAVEL_X = 1120;
const TRAVEL_Y = 760;

/**
 * No lead, deliberately.
 *
 * The springs used to start ten frames before the film did, so frame 0 would
 * not be empty. Combined with the short travel above, that is exactly what put
 * fragments in mid-air on the first frame. The film now opens on the empty
 * room — ground, rails, shade — and the first tile crosses the edge on frame 1.
 *
 * It still fits the beat: `spring(d30/k320)` is 99.5% settled in **8 frames**,
 * so the last tile starts at 12.5 and lands by ~20, and the crouch begins at
 * 24. Dropping the lead cost nothing, because the spring was never the slow
 * part — that was an assumption, and measuring it is what made this fix free.
 */
const STAGGER = 2.5;

export function MarkAssembly({ life }: { life: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = slabExit(frame, life);

  const size = MARK_SIZE;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          height: size,
          position: "relative",
          transform: `translateY(${exit.yLaunch}px) scaleY(${exit.scaleY})`,
          width: size,
          willChange: "transform",
        }}
      >
        {TILES.map((tile, i) => {
          const settle = spring({
            // overshootClamping: the house grammar wants spring physics without
            // visible overshoot, and this film already spends its one bounce on
            // the headline words.
            config: { damping: 30, mass: 1, overshootClamping: true, stiffness: 320 },
            frame: frame - i * STAGGER,
            fps,
          });
          const away = 1 - settle;
          const [dx, dy] = tile.from;
          const [x0, y0, x1, y1] = tile.rect;

          return (
            <svg
              key={i}
              height={size}
              style={{
                left: 0,
                position: "absolute",
                top: 0,
                transform: `translate(${dx * TRAVEL_X * away}px, ${
                  dy * TRAVEL_Y * away
                }px)`,
                willChange: "transform",
              }}
              viewBox={MARK_VIEW_BOX}
              width={size}
            >
              <defs>
                <clipPath id={`mark-tile-${i}`}>
                  <rect height={y1 - y0} width={x1 - x0} x={x0} y={y0} />
                </clipPath>
              </defs>
              <g clipPath={`url(#mark-tile-${i})`} fill={dark.foreground}>
                {MARK_PATHS.map((d) => (
                  <path d={d} key={d.slice(0, 20)} />
                ))}
              </g>
            </svg>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
