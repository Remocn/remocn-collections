/**
 * The beat map. Every timing in the film derives from these — nothing else
 * hardcodes a frame number, so a beat moves by editing one line here.
 *
 * 450 frames @ 30fps = 15.000s. See video/script.md for what each beat shows
 * and video/motion.md for how it moves.
 */

export const FPS = 30;
export const DURATION = 450;

/** Absolute start frame of each of the nine scenes. */
export const BEATS = {
  typing: 0,
  send: 48,
  plan: 78,
  approve: 150,
  compile: 200,
  live: 250,
  dive: 300,
  // The dive runs long — 112 frames.
  //
  // It was 70, landing at f370, and the contact sheet showed the cost: the
  // bottom of the recursion is pinned to frame 0 so the wrap stays a match
  // cut, which means once the dive lands the picture is FROZEN. Ninety still
  // frames of it, three seconds, with only a caret moving. Past about twenty
  // the viewer stops reading and starts waiting.
  //
  // Lengthening the push spends those frames on the one thing in the back half
  // that is actually moving, and leaves the hold at 18 frames — long enough to
  // register that it landed, short enough not to sit there.
  landed: 412,
  lockup: 430,
} as const;

export type BeatName = keyof typeof BEATS;

/** Length of each scene, derived so the two can never disagree. */
export const LENGTHS: Record<BeatName, number> = {
  typing: BEATS.send - BEATS.typing, // 48
  send: BEATS.plan - BEATS.send, // 30
  plan: BEATS.approve - BEATS.plan, // 72
  approve: BEATS.compile - BEATS.approve, // 50
  compile: BEATS.live - BEATS.compile, // 50
  live: BEATS.dive - BEATS.live, // 50
  dive: BEATS.landed - BEATS.dive, // 70
  landed: BEATS.lockup - BEATS.landed, // 60
  lockup: DURATION - BEATS.lockup, // 20
};

// ---------------------------------------------------------------------------
// The recursion clock.
//
// The preview mounts at BEATS.live and joins the film ALREADY RUNNING. That is
// not arithmetic convenience — it is what a preview does: you open a project
// and the loop is already going round.
//
// The +1 is the whole ending. At frame 449 the inner clock reads 0, so the
// film's last frame is its own first frame and the wrap is a match cut rather
// than a restart.
// ---------------------------------------------------------------------------
export const innerFrame = (outer: number) => (outer + 1) % DURATION;

/**
 * Recursion cap. At depth 3 the preview pane is 87px wide inside a 306px
 * window — there is nothing legible left, so that level draws the compiling
 * state instead of a fourth session and no one can tell.
 */
export const MAX_DEPTH = 3;
