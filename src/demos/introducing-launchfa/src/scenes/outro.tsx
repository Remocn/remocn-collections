import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

import { LaunchFastLockup, RemocnMark } from "../logo";
import { measureText } from "../measure";
import { AxisField, PaperVignette } from "../stage";
import { CLAMP, INK, MUTED_FG, PAPER, SANS } from "../theme";
import { Cam, Grain } from "../type";

/**
 * 8 — Remocn ✕ LaunchFast.
 *
 * The inherited house gesture: the R draws itself on, "emocn" slides out from
 * behind its own clip, and the partner lockup slides in after it.
 *
 * IT ENDS ON PAPER, not on black like the sibling spots. That is forced by the
 * brand rather than chosen: launchfa.st ships no dark variant of its mark — the
 * compiled stylesheet has no `.dark` block at all — and the mark is a BLACK
 * disc, so on a black stage it would simply vanish. The two available fixes are
 * to invert their logo (which is inventing an asset they don't have) or to
 * stand it on a white patch (which is a workaround that looks like one). Ending
 * on white needs neither, shows the real lockup completely unmodified, and is
 * the truthful note to finish on for a brand whose whole identity is a white
 * page. The film's one black scene stays the film's one black scene.
 *
 * Both lockups are laid out by SYMBOL height — the R and the disc are both
 * 86px — and their wordmarks are deliberately NOT the same size, because each
 * is at its own brand's proportion. Matching the letter heights instead would
 * mean rescaling one of the two marks to suit the layout.
 */

const WORD_TAIL = "emocn";
const WORD_SIZE = 118;
const WORD_TRACKING = -0.02;
const MARK_SIZE = 86;

const T_GAP = 30;
const T_LEAD = 44;
const T_CROSS = 30;
const T_TRAIL = 20;

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tailWidth = React.useMemo(
    () => measureText(WORD_TAIL, WORD_SIZE, 500, WORD_TRACKING),
    [],
  );
  /** the partner group's own width: icon + gap + wordmark, at the site's ratios */
  const lfWidth = React.useMemo(
    () =>
      MARK_SIZE +
      MARK_SIZE * 0.4 +
      measureText("LaunchFast", MARK_SIZE * 0.8, 600, -0.025),
    [],
  );
  const groupW = T_LEAD + T_CROSS + T_GAP + lfWidth + T_TRAIL;

  /**
   * THE R STARTS DRAWING ON FRAME ZERO.
   *
   * It used to start at 22, which rendered as a bug: this scene is uncovered by
   * a 26-frame `streakWipe`, so the wipe spent its whole length revealing a
   * completely blank white plate and the frame stayed empty for another twenty
   * frames after that. Roughly a second and a half of nothing, right where the
   * film is supposed to be landing its sign-off.
   *
   * The general rule this is an instance of: a scene must have something on it
   * at local frame 0 whenever the boundary into it REVEALS progressively, which
   * is every wipe. The slides are the other case — they hold their plate
   * off-frame until 55% and then bring it on whole, so a scene entered by a
   * slide can start its content at that frame instead.
   */
  const markDraw = interpolate(frame, [0, 34], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const markFill = interpolate(frame, [28, 48], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const markSettle = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 90, mass: 0.9 },
  });
  const markScale = interpolate(markSettle, [0, 1], [0.92, 1]);

  const slideIn = Math.min(
    1,
    spring({ frame: frame - 50, fps, config: { damping: 18, stiffness: 90, mass: 1 } }),
  );
  const brandSlide = Math.min(
    1,
    spring({ frame: frame - 90, fps, config: { damping: 18, stiffness: 88, mass: 1 } }),
  );

  const tailHidden = (1 - slideIn) * tailWidth;
  const brandHidden = (1 - brandSlide) * groupW;
  // keep the whole growing lockup optically centred while its parts arrive,
  // by translating rather than by animating a width — growing a width re-lays
  // out the row every frame and drags the wordmark across fractional pixels
  const recenter = (tailHidden + brandHidden) / 2;

  return (
    <AbsoluteFill
      style={{ background: PAPER, alignItems: "center", justifyContent: "center" }}
    >
      <Cam local={frame} dwell={168} depth={0} amount={0.026}>
        <AxisField local={frame} at={0} opacity={0.75} drift={frame * 0.16} />
      </Cam>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateX(${recenter}px)`,
          willChange: "transform",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", position: "relative" }}>
          <div
            style={{
              transform: `scale(${markScale})`,
              transformOrigin: "50% 100%",
              marginBottom: Math.round(WORD_SIZE * 0.115),
            }}
          >
            <RemocnMark size={MARK_SIZE} draw={markDraw} fill={markFill} color={INK} />
          </div>
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              width: tailWidth,
              height: WORD_SIZE,
            }}
          >
            <span
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                whiteSpace: "nowrap",
                lineHeight: 1,
                fontFamily: SANS,
                fontWeight: 500,
                fontSize: WORD_SIZE,
                letterSpacing: `${WORD_TRACKING}em`,
                color: INK,
                transform: `translateX(${-tailHidden}px)`,
                willChange: "transform",
              }}
            >
              {WORD_TAIL}
            </span>
          </div>
        </div>

        <div
          style={{
            overflow: "hidden",
            width: groupW,
            clipPath: `inset(0 ${(1 - brandSlide) * 100}% 0 0)`,
            height: MARK_SIZE + 6,
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: T_GAP,
              paddingLeft: T_LEAD,
              whiteSpace: "nowrap",
              transform: `translateX(${(1 - brandSlide) * 30}px)`,
              willChange: "transform",
              opacity: interpolate(brandSlide, [0, 0.35], [0, 1], CLAMP),
            }}
          >
            <span
              style={{
                fontFamily: SANS,
                fontWeight: 400,
                fontSize: 42,
                color: MUTED_FG,
              }}
            >
              ✕
            </span>
            <LaunchFastLockup size={MARK_SIZE} color={INK} />
          </div>
        </div>
      </div>

      <PaperVignette amount={0.06} />
      <Grain />
    </AbsoluteFill>
  );
};
