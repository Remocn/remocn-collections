/**
 * ===========================================================================
 * Act 1 — the mess, and the funnel that clears it
 * ===========================================================================
 *
 * 270 frames, 9s. Built and shown on its own before the rest of the film exists,
 * because three complete cuts have already been rejected and a fourth blind one
 * would cost thirty seconds instead of nine.
 *
 * WHAT IS DIFFERENT FROM EVERY PREVIOUS ATTEMPT: there is not a single UI panel
 * in it. No card, no dashboard, no checkout. The frame contains a place, a
 * creature, some falling paper and a funnel, and the headline is an object in
 * that place rather than a caption on top of it.
 *
 *   0 –  52   "Sell software globally." slams in word by word, three beats,
 *             then holds. Frame 0 already has the first word on it
 *  52 –  92   the line falls out of frame under the world's own gravity, and the
 *             camera falls after it — which is how we get from the title to the
 *             ground without a cut
 *  92 – 196   paper. One sheet, then four, then a torrent. It piles around the
 *             Creemie and buries it to the eyes. Three stamps hit the pile on the
 *             way — VAT, FILING, 100 COUNTRIES — each one a word said without
 *             stopping the film to caption it
 * 196 – 222   "Zero tax headaches" slams over the pile
 * 222 – 270   the mark erupts out of the ground at world scale and SUCKS the
 *             entire pile down its throat. The Creemie shakes itself off
 *
 * The gag and the pitch are the same event, which is the thing the card cuts
 * could never manage: you cannot show "we handle your tax paperwork" on a panel,
 * but you can bury somebody in it and then take it away.
 */

import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";

import { Creemie } from "./brand/creemie";
import { Coin, Funnel, Sheet, Stamp } from "./props";
import { Slam } from "./slam";
import { At } from "./brand/bits";
import { display } from "./fonts";
import { land, powIn, powOut, sinInOut, win } from "./motion";
import { GREEN, INK, LIGHT, PEACH, VIOLET, W, H } from "./theme";
import { fall, hash, rand, suck } from "./world";
import { wavePath } from "./brand/wave";
import { LETTER_PATHS } from "./brand/logo";

// ---------------------------------------------------------------------------
// beats
// ---------------------------------------------------------------------------

const TITLE_DROP = 52;
const GROUND_AT = 92;
const RAIN_FROM = 96;
const RAIN_TO = 178;
const ZERO_AT = 196;
const FUNNEL_AT = 222;

// ── act 2 · the coin ────────────────────────────────────────────────────────
/** a shadow grows on the ground: something is coming */
const SHADOW_AT = 300;
/** the coin drops out of the sky, flipping */
const COIN_AT = 316;
/** it reaches the funnel's mouth and goes down the throat */
const SWALLOW_AT = 372;
/** and comes back out of the point as TWO coins */
const SPLIT_AT = 396;
/** the tax half is stamped mid-air */
const FILED_AT = 428;
/** "total peace of mind" — the completion of act 1's line */
const PEACE_AT = 470;

// ── act 3 · the rain ────────────────────────────────────────────────────────
/** payments start arriving from everywhere at once */
const RAIN2_AT = 560;
const SELL_AT = 596;
/** the funnel shrinks back into the mark it always was */
const CLOSE_AT = 764;

export const ACT1 = 900;

/** how far above the ground the sky (and the title in it) sits */
const SKY = 1240;
/**
 * Where the horizon sits in world space, relative to the camera's landing point.
 *
 * −300, not 0. The wave has ±26px of amplitude and the camera lands looking at
 * y=0, so a horizon ON that line leaves a violet crest hanging in the top of the
 * frame for the rest of the film.
 */
const HORIZON = -300;

/** where the Creemie stands, and how big it is */
const HERO = { x: 742, y: 690, size: 300 };
/** the mark erupts here, to the hero's right */
/**
 * The mark at world scale.
 *
 * 680 tall, not 760: its top edge is FUNNEL.y − h, and the screen-space headlines
 * were landing on it. Shorter puts the top at world y 330, which — through the
 * camera at every headline beat — sits at screen 326…330, leaving a clean band
 * from the top of the frame down to ~300 for type.
 */
const FUNNEL = { x: 1236, y: 1010, h: 680 };

const SHEETS = 38;

/** the funnel's mouth, and the point everything comes out of */
const MOUTH = { x: FUNNEL.x, y: FUNNEL.y - FUNNEL.h + 130 };
const SPOUT = { x: FUNNEL.x, y: FUNNEL.y - 30 };

/** how many payments rain in during act 3 */
/** enough that six or seven are in the air at any moment — one at a time is
 *  a payment, a crowd is a business */
const RAIN2 = 58;

/**
 * Where each sheet comes to rest.
 *
 * Hand-shaped rather than uniform: most of it lands in a drift across the floor,
 * a third of it lands ON the hero so it is visibly buried rather than merely
 * surrounded, and the last few land highest so the pile finishes at eye level.
 */
const restOf = (i: number) => {
  const onHero = i % 3 === 1;
  if (onHero) {
    return {
      x: HERO.x + rand(i, -210, 210, 21),
      y: HERO.y + rand(i, -70, 190, 23),
      w: 132 + hash(i, 25) * 46,
    };
  }
  return {
    x: rand(i, 90, W - 190, 31),
    y: 812 + hash(i, 33) * 150,
    w: 148 + hash(i, 35) * 58,
  };
};

/** sheets start falling with compressing gaps — a leak becoming a torrent */
const dropAt = (i: number) =>
  RAIN_FROM +
  Math.round((RAIN_TO - RAIN_FROM) * Math.pow(i / (SHEETS - 1), 1.7));

/**
 * The stamps say three words without stopping the film to caption them. They are
 * the one place uppercase is allowed in this brand's films: a rubber stamp that
 * is not uppercase is not a rubber stamp.
 */
const STAMPS = [
  { at: 136, label: "VAT", x: 396, y: 648, rot: -13 },
  { at: 158, label: "FILING", x: 1430, y: 742, rot: 9 },
  { at: 176, label: "100 COUNTRIES", x: 700, y: 930, rot: -6 },
];

// ---------------------------------------------------------------------------

export const Act1: React.FC = () => {
  const frame = useCurrentFrame();

  /**
   * THE CAMERA DROPS OUT OF THE TITLE INTO THE WORLD — AND LANDS.
   *
   * The world is one tall column: violet sky above the horizon, light ground
   * below it, the title hanging in the sky. The camera starts on the sky and
   * accelerates down, so the sky slides up out of frame.
   *
   * IT HAS TO ARRIVE, NOT JUST STOP. The first version was `powIn` alone: it
   * accelerated correctly and then halted dead on the landing frame, which has
   * acceleration but no weight — nothing that falls stops without an impact. So
   * the travel is followed by a damped recoil, a decaying cosine over sixteen
   * frames. The camera overshoots 30px past the ground, comes back, and rings
   * down. That single term is the difference between a value animating and a
   * mass landing.
   *
   * A finite decaying impact, not a loop — it is over in half a second and never
   * repeats.
   */
  const camFall = powIn(win(frame, TITLE_DROP, GROUND_AT), 2.4);

  /**
   * THE LANDING — a damped ring on all three of the camera's axes.
   *
   * −62px, not −30: at 30 the recoil was 2.8% of the frame and measured as an
   * impact without reading as one. And it rings on Y, on X and on SCALE, because
   * a real landing shakes the whole apparatus rather than nudging it downward.
   * Three decaying cosines at different frequencies, so the axes do not move in
   * lockstep and the shake never resolves into a single clean wobble.
   *
   * Finite: gone in 26 frames, never repeats.
   */
  const t = frame - GROUND_AT;
  const ringing = t >= 0 && t < 26;
  const decay = ringing ? Math.exp(-t / 6) : 0;
  const impactY = ringing ? -62 * decay * Math.cos(t * 0.62) : 0;
  const impactX = ringing ? 15 * decay * Math.cos(t * 0.94 + 1.1) : 0;
  const impactS = ringing ? 1 + 0.016 * decay * Math.cos(t * 0.72) : 1;

  /**
   * THE CAMERA AFTER IT LANDS.
   *
   * It does not sit still for the remaining twenty seconds. Four sin-eased
   * moves, each with zero velocity at both ends so the take never judders:
   *
   *   · a slow push toward the funnel as the coin comes down
   *   · a small pull-back and lean left when the split throws the tax away
   *   · a wider pull-back for the rain, so the sheer number of payments reads
   *   · and a settle back to centre for the close
   *
   * Small numbers — 4% at most. The frame is already full of moving objects; a
   * big camera move on top of them is nausea, and stillness on top of NOTHING
   * moving is what made three earlier cuts read as slides.
   */
  const CAM = [
    { at: GROUND_AT, z: 1, x: 0, y: 0 },
    { at: COIN_AT, z: 1, x: 0, y: 0 },
    { at: SWALLOW_AT, z: 1.06, x: -150, y: 30 },
    { at: SPLIT_AT + 30, z: 1.03, x: -60, y: 10 },
    { at: PEACE_AT + 40, z: 1, x: 0, y: 0 },
    // a real pull-back for the rain: act 3 has to be a WIDER SHOT than act 2,
    // or twenty seconds pass in one composition however much moves inside it
    { at: RAIN2_AT + 46, z: 0.72, x: 30, y: -90 },
    { at: CLOSE_AT - 20, z: 0.72, x: 30, y: -90 },
    { at: CLOSE_AT + 40, z: 1, x: 0, y: 0 },
    { at: ACT1, z: 1, x: 0, y: 0 },
  ];
  const cam = (() => {
    if (frame <= CAM[0].at) return CAM[0];
    for (let i = 1; i < CAM.length; i++) {
      if (frame > CAM[i].at) continue;
      const a = CAM[i - 1];
      const b = CAM[i];
      const k = sinInOut((frame - a.at) / Math.max(1, b.at - a.at));
      return {
        z: a.z + (b.z - a.z) * k,
        x: a.x + (b.x - a.x) * k,
        y: a.y + (b.y - a.y) * k,
      };
    }
    return CAM[CAM.length - 1];
  })();

  const camY = SKY * (1 - camFall) + impactY + cam.y;

  /**
   * PARALLAX. The sky and the title sit further away, so they travel 0.78× what
   * the ground does. That is the inertia the fall was missing: without it every
   * layer moves at exactly one speed and the drop is a single sliding image
   * rather than a camera passing through a space.
   */
  const skyY = camY * 0.78;

  /** the funnel erupts, then drags the pile in */
  /**
   * The funnel does not glide up, it ERUPTS: it overshoots its full height and
   * rings back down over ten frames. Same reasoning as the camera — a mass that
   * arrives at exactly its target and stops has no weight.
   */
  const eruptT = frame - FUNNEL_AT;
  const erupt =
    eruptT < 0
      ? 0
      : Math.min(1, powOut(win(frame, FUNNEL_AT, FUNNEL_AT + 11), 2.4)) +
        (eruptT < 26
          ? 0.07 * Math.exp(-(eruptT - 11) / 5) * Math.cos((eruptT - 11) * 0.8) *
            (eruptT > 11 ? 1 : 0)
          : 0);
  const drain = powOut(win(frame, FUNNEL_AT + 8, FUNNEL_AT + 48), 1.2);
  const throat = { x: FUNNEL.x, y: FUNNEL.y - 40 };

  /** the hero: buried, then freed, then shakes itself off */
  const buried = win(frame, 150, 190);
  const freed = win(frame, FUNNEL_AT + 16, FUNNEL_AT + 34);
  const shake =
    frame > FUNNEL_AT + 30 && frame < FUNNEL_AT + 48
      ? Math.sin((frame - FUNNEL_AT - 30) * 1.5) *
        7 *
        (1 - (frame - FUNNEL_AT - 30) / 18)
      : 0;


  // ══════════════════════════════════════════════════════════════════════════
  // ACT 2 — the second protagonist
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * A payment, as an object.
   *
   * It gets a shadow on the ground BEFORE it arrives. That shadow is the whole
   * trick of making something feel heavy: the frame knows a mass is coming
   * before it can see it, and the hero looks up at nothing for half a second.
   */
  const coming = win(frame, SHADOW_AT, COIN_AT + 24);
  const coinT = win(frame, COIN_AT, SWALLOW_AT);
  /** accelerating, because it is falling, not travelling */
  const coinY = -520 + (MOUTH.y + 520) * powIn(coinT, 2.1);
  const coinX = MOUTH.x - 210 * (1 - powOut(coinT, 1.6));
  /** it flips end over end and slows as it drops, the way a tossed coin does */
  const coinTurn = coinT * 4.6 * (1 - 0.45 * coinT);

  /** down the throat: hidden behind the funnel's body */
  const gulpT = win(frame, SWALLOW_AT, SPLIT_AT);
  const insideY = MOUTH.y + (SPOUT.y - MOUTH.y) * powIn(gulpT, 1.5);

  /**
   * THE SPLIT. One payment comes out of the point as two: the tax, which leaves
   * and is stamped, and the payout, which lands. Nobody did anything — that is
   * merchant of record said as physics rather than as a claim.
   */
  const splitT = frame - SPLIT_AT;
  const split = splitT >= 0;

  /** the tax half: launched up-left on a real arc, then it is gone */
  const taxT = win(frame, SPLIT_AT, SPLIT_AT + 76);
  const taxX = SPOUT.x - 980 * taxT;
  const taxY = SPOUT.y - 620 * taxT + 900 * taxT * taxT;
  const filed = land(frame, FILED_AT, 8);

  /**
   * The payout half.
   *
   * It is THROWN, not dropped. The funnel's point already sits on the ground, so
   * a coin merely falling out of it has nowhere to go and just sits at the tip —
   * which is what it did first time. Now it arcs out to the right, lands, and
   * bounces twice before it settles, so the beat has a destination.
   */
  const payT = Math.max(0, frame - SPLIT_AT);
  const payFly = win(frame, SPLIT_AT, SPLIT_AT + 26);
  const payX = SPOUT.x + 430 * powOut(payFly, 1.4);
  /**
   * Launched from 940, peaking around 820, landing at 880 — not from the spout's
   * own 980. A 196px coin centred at 1050 has its lower half off a 1080 frame,
   * which is where it ended up first time.
   */
  const payArc = 940 - 560 * payFly + 500 * payFly * payFly;
  const payBounce =
    payT > 26 && payT < 58
      ? -58 * Math.exp(-(payT - 26) / 8) * Math.abs(Math.sin((payT - 26) * 0.38))
      : 0;

  /**
   * And then it ROLLS OVER TO THE CREEMIE and stays there.
   *
   * Two protagonists is only true if they are both still on screen at the end.
   * Left where it landed, the payment was a prop that happened once; rolling in
   * beside the character and standing there for the rest of the film is what
   * makes it the second lead. It spins as it travels, because it is a disc.
   */
  const rollT = powOut(win(frame, SPLIT_AT + 62, SPLIT_AT + 106), 2);
  /** it rolls to 960 — just right of the Creemie, in front of the funnel */
  const rollX = -706 * rollT;
  const rollSpin = -rollT * 520;

  // ══════════════════════════════════════════════════════════════════════════
  // ACT 3 — it is not one payment
  // ══════════════════════════════════════════════════════════════════════════

  /** every payment converges on the same mouth, from everywhere */
  const rainAt = (i: number) => RAIN2_AT + Math.round(138 * Math.pow(i / (RAIN2 - 1), 1.2));

  /** payouts stack up beside the hero as they are dealt with */
  const stackCount = Math.max(
    0,
    Math.min(6, Math.floor((frame - (RAIN2_AT + 54)) / 15)),
  );

  // ══════════════════════════════════════════════════════════════════════════
  // CLOSE — the machine turns back into the mark
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * The funnel shrinks and walks to the centre of the frame, ending as the mark
   * in the lockup. The whole film's machine WAS the logo the entire time; the
   * close simply stops pretending otherwise.
   */
  const closeT = powOut(win(frame, CLOSE_AT, CLOSE_AT + 34), 2.6);

  /*
   * WHERE THE FUNNEL HAS TO END UP, computed rather than eyeballed.
   *
   * The lockup is 558×121 in its own viewBox; at `size` 168 that is 775×168 on
   * screen, and the MARK occupies the first 168px of it. Centred at (960, 470)
   * the lockup's left edge is 572.5 and its top is 386 — so the mark's box is
   * x 572.5…740.5, y 386…554.
   *
   * The funnel is drawn with `translate(-50%, -100%)`, i.e. positioned by its
   * bottom-centre, so its target is (656.5, 554). Get this wrong by a few pixels
   * and the mark visibly jumps at the handover.
   */
  const LOCK = { size: 168, w: 775, left: 572.5, top: 386 };
  const markH = FUNNEL.h + (LOCK.size - FUNNEL.h) * closeT;
  const markX = FUNNEL.x + (LOCK.left + LOCK.size / 2 - FUNNEL.x) * closeT;
  const markY = FUNNEL.y + (LOCK.top + LOCK.size - FUNNEL.y) * closeT;
  const markFill = interpolateColors(closeT, [0, 1], [VIOLET, INK]);
  const wordOpen = powOut(win(frame, CLOSE_AT + 26, CLOSE_AT + 60), 2.4);

  /** the ground goes violet on the brand's own wave, as it does on the site */
  const groundSweep = powOut(win(frame, CLOSE_AT + 6, CLOSE_AT + 40), 1.6);

  // ══════════════════════════════════════════════════════════════════════════
  // the hero's performance, driven off the same beats as the objects
  // ══════════════════════════════════════════════════════════════════════════

  /** it looks UP when the shadow arrives, then tracks the coin down and right */
  const watching = frame >= SHADOW_AT && frame < SPLIT_AT;
  const heroLook = watching
    ? 0.2 + 0.7 * win(frame, COIN_AT, SWALLOW_AT)
    : frame >= SPLIT_AT
      ? 0.75
      : freed > 0.5
        ? 0.4
        : -0.2;

  /** a burst of celebration, then the arms come down — it is not a statue */
  const heroCheer =
    land(frame, SPLIT_AT + 26, 16) * (1 - powOut(win(frame, PEACE_AT + 46, PEACE_AT + 72), 2));

  const heroEyes =
    buried > 0.4 && freed < 0.5
      ? ("wide" as const)
      : frame >= SPLIT_AT + 26 && frame < PEACE_AT + 70
        ? ("happy" as const)
        : ("open" as const);
  const heroMouth =
    buried > 0.4 && freed < 0.5
      ? ("flat" as const)
      : frame >= COIN_AT && frame < SPLIT_AT
        ? ("o" as const)
        : frame >= SPLIT_AT
          ? ("grin" as const)
          : ("smile" as const);

  /** one blink per 37 frames, and a small idle bob once it is free */
  const heroBlink =
    (frame % 37) / 37 < 0.09 ? Math.sin(((frame % 37) / 37 / 0.09) * Math.PI) : 0;
  const heroBob = freed > 0.5 ? Math.sin((frame / 43) * Math.PI * 2) * 5 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: VIOLET }}>
      {/* ── the world, which the camera falls into ──────────────────────── */}
      <AbsoluteFill
        style={{
          transform: `scale(${(impactS * cam.z).toFixed(5)}) translate(${(
            impactX + cam.x
          ).toFixed(2)}px, ${camY.toFixed(1)}px)`,
          willChange: "transform",
        }}
      >
        {/*
         * THE FAR PLANE — the sky and the title only.
         *
         * It travels 0.78× what the ground does, so during the drop the title
         * visibly lags behind the world rushing past it. That is the inertia the
         * fall was missing: with every layer on one speed the drop is a single
         * sliding image, not a camera moving through a space.
         *
         * The ground is NOT in here. It is the plane we land on; if it lagged
         * too, there would be no parallax at all, only a slower fall.
         */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateY(${(skyY - camY).toFixed(1)}px)`,
          }}
        >
          {/* extended well below the horizon so the two planes always overlap —
              at 0.78× they separate during the fall, and a gap here would show
              the composition root between sky and ground */}
          <div
            style={{
              position: "absolute",
              // wide enough for the act-3 pull-back: at zoom 0.72 the frame sees
              // 2667px of world, and a ground only W+400 wide left the
              // composition root showing as violet bars down both edges
              left: -700,
              top: -SKY - 500,
              width: W + 1400,
              height: SKY + 500 + HORIZON + 500,
              background: VIOLET,
            }}
          />
          <div style={{ position: "absolute", left: 0, top: -SKY + 470, width: W }}>
            <Slam
              frame={frame}
              at={0}
              line={{ words: ["Sell", "software", "globally."], beats: [0, 9, 19] }}
              style={display(146, INK)}
            />
          </div>
        </div>

        {/*
         * The ground, on the near plane. The horizon between them is the brand's
         * OWN WAVE — creem.io never meets two grounds on a straight line, and a
         * flat edge sliding up the frame reads as a colour band rather than as
         * passing through a horizon.
         */}
        <svg
          width={W + 1400}
          height={H + 900}
          viewBox={`0 0 ${W} ${H + 900}`}
          preserveAspectRatio="none"
          style={{ position: "absolute", left: -700, top: HORIZON - 60 }}
        >
          <path d={wavePath(60, "below", 0.6, H + 900)} fill={LIGHT} />
        </svg>


        {/* ── the ground sweeps violet at the close, on the brand's wave ──── */}
        {groundSweep > 0.001 ? (
          <svg
            width={W + 1400}
            height={H + 900}
            viewBox={`0 0 ${W} ${H + 900}`}
            preserveAspectRatio="none"
            style={{ position: "absolute", left: -700, top: HORIZON - 60 }}
          >
            <path
              d={wavePath(
                60 + (H + 700) * (1 - groundSweep),
                "below",
                1.4,
                H + 900,
              )}
              fill={VIOLET}
            />
          </svg>
        ) : null}

        {/*
         * ── the shadow ────────────────────────────────────────────────────
         *
         * It appears on the ground BEFORE the coin does. That is the whole trick
         * of weight: the frame knows a mass is coming before it can see one, and
         * the hero gets half a second of looking up at nothing.
         */}
        {coming > 0.001 && frame < SWALLOW_AT ? (
          <div
            style={{
              position: "absolute",
              left: coinX,
              top: 968,
              width: 150 * coming,
              height: 34 * coming,
              marginLeft: -75 * coming,
              borderRadius: "50%",
              background: INK,
              opacity: 0.16 * coming,
            }}
          />
        ) : null}

        {/* ── the payment, arriving ─────────────────────────────────────── */}
        {frame >= COIN_AT && frame < SPLIT_AT ? (
          <At
            x={frame < SWALLOW_AT ? coinX : MOUTH.x}
            y={frame < SWALLOW_AT ? coinY : insideY}
          >
            <Coin
              size={176}
              label="$29"
              turn={frame < SWALLOW_AT ? coinTurn : 0}
              face={frame < SWALLOW_AT - 14 ? "wide" : "o"}
              look={0.3}
            />
          </At>
        ) : null}

        {/* ── act 3: and then it is not one payment ─────────────────────── */}
        {frame >= RAIN2_AT
          ? Array.from({ length: RAIN2 }).map((_, i) => {
              const at = rainAt(i);
              const t = win(frame, at, at + 34);
              if (frame < at || t >= 1) return null;
              const fromX = rand(i, -620, W + 620, 41);
              // converge LATE (pow 3) so each coin spends most of its fall in
              // open air instead of hidden behind the funnel it is aiming at
              return (
                <At
                  key={`r${i}`}
                  x={fromX + (MOUTH.x - fromX) * Math.pow(t, 3)}
                  y={-460 + (MOUTH.y + 460) * powIn(t, 2.1)}
                >
                  <Coin
                    size={104 + hash(i, 43) * 52}
                    label=""
                    turn={t * 5}
                    color={hash(i, 47) > 0.7 ? "#ffd7bd" : PEACH}
                  />
                </At>
              );
            })
          : null}

        {/*
         * ── the hero ──────────────────────────────────────────────────────
         *
         * It plays the whole film, not just act 1: worried under the paper,
         * relieved when it clears, LOOKING UP when the shadow arrives, following
         * the coin down, then delighted at the split. Its eyeline is the thing
         * that tells the viewer where to look, so it is driven off the same beats
         * as the objects rather than animated separately.
         */}
        {/* at the close it steps left and down, out of the lockup's box, and
            shrinks — the last frame belongs to the logo, not to the character */}
        <At
          x={HERO.x + shake - 330 * closeT}
          y={HERO.y + heroBob + 130 * closeT}
        >
          <Creemie
            size={HERO.size * (1 - 0.28 * closeT)}
            eyes={heroEyes}
            mouth={heroMouth}
            look={heroLook}
            blink={heroBlink}
            reach={heroCheer}
            reachL={heroCheer}
            cheer={1}
            lean={buried * 4 - freed * 4 - 5 * heroCheer}
            hatTilt={buried * 12 - freed * 8 - 7 * heroCheer}
          />
        </At>

        {/* ── the paper ────────────────────────────────────────────────── */}
        {Array.from({ length: SHEETS }).map((_, i) => {
          const at = dropAt(i);
          if (frame < at) return null;
          const rest = restOf(i);
          const f = fall(frame, at, i, { from: -520, restY: rest.y });

          const s = suck(drain, i, { x: 0, y: 0 }, {
            x: throat.x - (rest.x + f.x),
            y: throat.y - f.y,
          });
          if (s.gone) return null;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: rest.x,
                top: 0,
                transform: `translate(${(f.x + s.x).toFixed(1)}px, ${(
                  f.y + s.y
                ).toFixed(1)}px) rotate(${(f.rot + s.rot).toFixed(1)}deg) scale(${s.scale.toFixed(3)})`,
                willChange: "transform",
              }}
            >
              <Sheet i={i} w={rest.w} />
            </div>
          );
        })}

        {/* ── the stamps ───────────────────────────────────────────────── */}
        {STAMPS.map((st) => {
          const hit = land(frame, st.at, 7);
          if (hit <= 0.001) return null;
          const away = powIn(win(drain, 0.1, 0.55), 2) * 900;
          if (away > 880) return null;
          return (
            <At key={st.label} x={st.x} y={st.y - away}>
              <div
                style={{
                  transform: `rotate(${st.rot}deg) scale(${(1 + 0.9 * (1 - hit)).toFixed(3)})`,
                  opacity: 1 - away / 880,
                }}
              >
                <Stamp label={st.label} size={62} />
              </div>
            </At>
          );
        })}

        {/* ── the mark, at world scale, doing what it is a picture of ───── */}
        {erupt > 0.001 ? (
          <div
            style={{
              position: "absolute",
              left: markX,
              top: markY,
              transform: `translate(-50%, -100%) translateY(${(
                (1 - erupt) * 340
              ).toFixed(1)}px)`,
              willChange: "transform",
            }}
          >
            {/* it GULPS: the throat squashes twice while the pile goes down it.
                A funnel that only stands there is a shape, not a machine. */}
            <div
              style={{
                transform: `scaleY(${(
                  1 -
                  0.05 * Math.max(0, Math.sin(drain * Math.PI * 3.4)) -
                  0.07 * Math.max(0, Math.sin(gulpT * Math.PI))
                ).toFixed(4)})`,
                transformOrigin: "bottom center",
              }}
            >
              {/*
               * At the close this same object shrinks and walks to the centre of
               * the frame, and its fill goes violet → ink: the film's machine
               * turns back into the logo it always was. Nothing is swapped for
               * anything — it is one object the whole way through.
               */}
              <Funnel
                height={markH}
                open={erupt}
                fill={markFill}
                extrude={1 - powOut(win(frame, CLOSE_AT + 14, CLOSE_AT + 34), 2)}
              />
            </div>
          </div>
        ) : null}


        {/* ── the split: one payment out as two ─────────────────────────── */}
        {split && taxT < 1 ? (
          <At x={taxX} y={taxY}>
            <div style={{ position: "relative" }}>
              <Coin size={132} label="$6.09" color={GREEN} face="happy" />
              {filed > 0.001 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 86,
                    top: -18,
                    transform: `rotate(-11deg) scale(${(0.4 + 0.6 * filed).toFixed(3)})`,
                    transformOrigin: "left center",
                  }}
                >
                  <Stamp label="FILED" size={40} color={GREEN} />
                </div>
              ) : null}
            </div>
          </At>
        ) : null}

        {/* the act-2 payout. It rolls off with the close rather than sitting in
            the corner of the final frame. */}
        {split && closeT < 0.92 ? (
          <At
            x={payX + rollX - 240 * closeT}
            y={payArc + payBounce + 120 * closeT}
          >
            <div style={{ transform: `rotate(${rollSpin.toFixed(1)}deg)` }}>
              <Coin
                size={196 * (1 - 0.24 * closeT)}
                label="$29"
                face="happy"
              />
            </div>
          </At>
        ) : null}

        {/*
         * Payouts stacking beside the hero — the same object accumulating, which
         * is the only way to show "and it keeps happening" without a counter.
         * Each one drops in rather than appearing.
         */}
        {Array.from({ length: stackCount }).map((_, i) => {
          const at = RAIN2_AT + 54 + i * 15;
          const a = land(frame, at, 12);
          return (
            <At
              key={`s${i}`}
              x={392 + i * 9 - 130 * closeT}
              y={938 - i * 42 - 30 * (1 - a) + 40 * closeT}
            >
              <Coin
                size={148 * (1 - 0.2 * closeT)}
                label={i === stackCount - 1 ? "$29" : ""}
              />
            </At>
          );
        })}
      </AbsoluteFill>

      {/*
       * ── the close ──────────────────────────────────────────────────────
       *
       * The wordmark opens to the right of the mark the funnel just became, and
       * the URL simply appears — the only fade in the film, spent once, on the
       * last thing to arrive. Nothing moves for the final second: the last frame
       * is a frame somebody screenshots.
       */}
      {closeT > 0.2 ? (
        <>
          {/*
           * The wordmark, drawn in the LOCKUP'S OWN viewBox so the letters land
           * exactly where the real logo file puts them relative to the mark the
           * funnel just became. Opening it with a clip rather than a translate
           * keeps every letter at its true position throughout.
           */}
          <svg
            width={LOCK.w}
            height={LOCK.size}
            viewBox="0 0 558 121"
            style={{ position: "absolute", left: LOCK.left, top: LOCK.top }}
          >
            <defs>
              <clipPath id="close-word">
                <rect x={122} y={0} width={428 * wordOpen} height={121} />
              </clipPath>
            </defs>
            <g clipPath="url(#close-word)">
              {LETTER_PATHS.map((d, i) => (
                <path d={d} fill={INK} key={i} />
              ))}
            </g>
          </svg>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 618,
              width: W,
              textAlign: "center",
              opacity: win(frame, CLOSE_AT + 78, CLOSE_AT + 98),
            }}
          >
            <span style={{ ...display(50, INK), opacity: 0.62 }}>creem.io</span>
          </div>
        </>
      ) : null}

      {/* ── "total peace of mind" — act 1's line, completed by act 2 ─────── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 110,
          width: W,
          opacity: 1 - powOut(win(frame, PEACE_AT + 74, PEACE_AT + 96), 2),
        }}
      >
        <Slam
          frame={frame}
          at={PEACE_AT}
          line={{ words: ["total", "peace", "of", "mind"], beats: [0, 6, 12, 17] }}
          style={display(118, INK)}
        />
      </div>

      {/* ── act 3's line, over the rain ──────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 96,
          width: W,
          opacity: 1 - powOut(win(frame, CLOSE_AT - 22, CLOSE_AT + 2), 2),
        }}
      >
        <Slam
          frame={frame}
          at={SELL_AT}
          line={{ words: ["Everything", "you", "need", "to"], beats: [0, 6, 11, 15] }}
          style={display(96, INK)}
        />
        <div style={{ height: 8 }} />
        <Slam
          frame={frame}
          at={SELL_AT + 20}
          line={{ words: ["sell", "digital", "products"], beats: [0, 6, 12] }}
          style={display(96, PEACH)}
        />
      </div>

      {/* ── the second headline, over the pile, in SCREEN space ──────────── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 110,
          width: W,
          opacity: 1 - powOut(win(frame, FUNNEL_AT + 6, FUNNEL_AT + 26), 2),
        }}
      >
        <Slam
          frame={frame}
          at={ZERO_AT}
          line={{ words: ["Zero", "tax", "headaches"], beats: [0, 7, 15] }}
          style={display(124, INK)}
        />
      </div>
    </AbsoluteFill>
  );
};
