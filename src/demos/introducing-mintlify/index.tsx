/**
 * ===========================================================================
 * Introducing Mintlify
 * ===========================================================================
 *
 * Brief: seamless. No slide transitions, no scene travel, morph rather than
 * cut. Which is a constraint on the mechanism, and mechanisms are not where
 * seamlessness comes from — a film made of panels is a slideshow however
 * cleverly the panels are exchanged. So this cut has no panels and no scenes.
 * It has ONE object.
 *
 * That object is Mintlify's own hero. Their homepage opens on a `<canvas>`
 * running a component their bundle calls `RibbonCanvas`, and pulling it apart
 * turns up that the whole thing is a pure function of (line, position, time) —
 * no state, no accumulation, seeded hashes instead of `Math.random()`. It is
 * already the shape Remotion needs. `ribbon.ts` is that function, ported.
 *
 * And once it is a function, one of its arguments is the film:
 *
 *     amplitude: 163  ->  0
 *
 * At 163 it is the brand's ambient field. At 0 it is twenty-four straight,
 * evenly spaced horizontal rules — which is to say, the lines of a
 * documentation page, the rows of a table, the edges of a bento. The
 * background texture and the product UI are THE SAME OBJECT at two values of
 * one number. So the film never cuts from "brand" to "product": it lowers a
 * number and the brand becomes the product, then raises it and the product
 * becomes the brand again.
 *
 * That is the film's only verb — RESOLVE — and `world.ts` owns it as a single
 * continuous curve across all 1296 frames, so no act can introduce a
 * discontinuity even by accident. The acts below only put ink over whatever the
 * field is currently doing.
 *
 * Everything on screen is real: the copy is verbatim from mintlify.com, the
 * colours are their compiled custom properties, the mark is their `d` strings,
 * the fonts are the two faces they serve (Inter and their own PaperMono), and
 * the four particle colours — purple, amber, blue, pink, the only chromatic
 * values in their entire system — are left exactly as they ship them.
 */

import { AbsoluteFill, useCurrentFrame } from "remotion";

import { Cycle } from "./acts/cycle";
import { Chain } from "./acts/chain";
import { Hero } from "./acts/hero";
import { Lockup } from "./acts/lockup";
import { Stats } from "./acts/stats";
import { useBrandFonts } from "./fonts";
import { drift } from "./motion";
import { RibbonField } from "./ribbon-field";
import { H, PAPER, W } from "./theme";
import { depthFieldAt, fieldAt, revealAt, TOTAL } from "./world";

export const INTRODUCING_MINTLIFY_DURATION = TOTAL;

export const IntroducingMintlifyDemo: React.FC = () => {
  const fonts = useBrandFonts();
  const frame = useCurrentFrame();

  // Until both faces resolve, paint the ground and nothing else — a headline
  // measured in Arial and re-measured in Inter reflows on the first frame that
  // is not a still.
  if (!fonts) return <AbsoluteFill style={{ backgroundColor: PAPER }} />;

  // The one camera move in the film: a single monotonic scale across the whole
  // length. It never starts or stops on a beat, because a push that begins when
  // a beat begins is a scene transition wearing a camera costume.
  const k = drift(frame, TOTAL, 0.05);

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${k.toFixed(4)})`,
          transformOrigin: "50% 50%",
        }}
      >
        {/*
          Two layers of the same field. The back one is tilted 5.5 degrees so
          the two cross rather than moiré — crossings are what the eye reads as
          depth — and it draws four frames behind the front one so the opening
          reveal has a leading and a trailing edge instead of one flat wipe.
        */}
        <RibbonField
          width={W}
          height={H}
          settings={depthFieldAt(frame)}
          reveal={revealAt(frame - 4)}
          style={{ position: "absolute", inset: 0 }}
        />
        <RibbonField
          width={W}
          height={H}
          settings={fieldAt(frame)}
          reveal={revealAt(frame)}
          style={{ position: "absolute", inset: 0 }}
        />
        <AbsoluteFill>
          <Hero />
          <Cycle />
          <Chain />
          <Stats />
          <Lockup />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
