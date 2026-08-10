import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EfferdLockup, LOCKUP_LETTERS_X, LOCKUP_WIDTH } from "../brand/Logo";
import { backOut, easeInOut, easeOut, pow5Out, progress } from "../motion/ease";
import { sans } from "../fonts";
import { dark } from "../theme";

/**
 * Scene 3. The mark whips up one last time, on the same `pow5Out` the cards
 * ride, into the same place it left from in scene 1 — then it stops dead and
 * the letters open out of it.
 *
 * The mark does not move a pixel while that happens, which is only possible
 * because efferd's wordmark file reuses the standalone mark's path data byte
 * for byte. There is no hand-off, no crossfade and no matched translate: it is
 * one object at two values of one parameter.
 *
 * This is the only rest in thirty seconds and it is the last frame, so nothing
 * here flies away and nothing carries `will-change` into the final image.
 */

const LOCKUP_HEIGHT = 132;
const TAGLINE_SIZE = 34;
const WHIP_FROM = 700;

/** The letters begin at x 25.65 of 114; the reveal starts there, not at zero. */
const LETTER_SPAN = LOCKUP_WIDTH - LOCKUP_LETTERS_X;

export function Lockup() {
  const f = useCurrentFrame();

  const rise = WHIP_FROM * (1 - pow5Out(progress(f, 0, 12)));
  const letters = easeInOut(progress(f, 20, 44));
  const tagline = backOut(progress(f, 40, 55));
  const taglineFade = easeOut(progress(f, 40, 52));

  /**
   * The mark's own centre must not move as the letters open, so the whole
   * lockup is translated left by half of the width that is still hidden — the
   * `clipPath` doesn't shrink the box, it only hides part of it.
   */
  const hiddenWidth = (LETTER_SPAN * (1 - letters) * LOCKUP_HEIGHT) / 24;
  const recentre = -hiddenWidth / 2;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          transform: `translateY(${rise}px)`,
          willChange: f < 14 ? "transform" : undefined,
        }}
      >
        <div style={{ transform: `translateX(${recentre}px)` }}>
          <EfferdLockup
            color={dark.foreground}
            height={LOCKUP_HEIGHT}
            letterReveal={letters}
          />
        </div>

        {/**
         * The window is sized in PIXELS. `1.4em` here resolved against the
         * inherited 16px root, not the 34px line inside it, and cropped the
         * last frame of the film to the top third of its own tagline.
         */}
        <div
          style={{
            height: TAGLINE_SIZE * 1.5,
            marginTop: 44,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              color: dark.mutedForeground,
              fontFamily: sans,
              fontSize: TAGLINE_SIZE,
              lineHeight: 1.5,
              opacity: taglineFade,
              transform: `translateY(${(1 - tagline) * 100}%)`,
              willChange: f < 58 ? "transform" : undefined,
            }}
          >
            Less effort. More effect.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
