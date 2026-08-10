/**
 * ---------------------------------------------------------------------------
 * THE CHAIN — frames 308..874
 * ---------------------------------------------------------------------------
 *
 * ONE OBJECT, followed from end to end. This act has no shots in it.
 *
 * ---------------------------------------------------------------------------
 * What the reference actually does
 * ---------------------------------------------------------------------------
 *
 * Mintlify's own assistant-widget film is 22 seconds and never appears to cut,
 * and the reason is not its transitions — it is that there is only ever one
 * thing on screen to look at, and it keeps becoming the next thing:
 *
 *     sparkle chip  ->  code block  ->  "Ask assistant" button
 *                   ->  the button's place in a 3D dashboard
 *                   ->  back to the button  ->  the Mintlify mark
 *
 * You track the chip. The chip PRESENTS the copy — it flies along the line and
 * the words it passes disappear behind it, then the next phrase appears on the
 * far side. Then the same rectangle stops presenting and starts BEING things:
 * it grows into a code block, the code block rotates in 3D as it shrinks into a
 * button, the button takes its seat in an interface. You never notice a scene
 * change because the scene never changes — the protagonist does.
 *
 * The previous cut had four correct interactions that each faded up and faded
 * out. Four dissolves is four cuts wearing soft edges. This is the fix, and it
 * is structural: the interactions are now STATIONS ON ONE OBJECT'S PATH.
 *
 * ---------------------------------------------------------------------------
 * How it is built
 * ---------------------------------------------------------------------------
 *
 * There is exactly one morphing surface — `<Surface>` — whose geometry (x, y,
 * width, height, radius, 3D rotation) is interpolated between named STATES.
 * Nothing is ever mounted next to it as a replacement; its CONTENTS crossfade
 * inside it while the box itself travels. That is the whole trick, and it is
 * why the boundaries cannot be seen: at every frame there is one rectangle, and
 * its position at frame n+1 is a continuous function of its position at n.
 *
 *     chip (84x84)  ->  panel (860x353)  ->  doc (900x480, tilted)
 *                   ->  button (272x64)  ->  chip
 *
 * The 3D is real perspective on the same element, not a second element drawn in
 * a tilted style: `perspective(1400px) rotateX/rotateY` on the surface itself,
 * so the morph into and out of the tilt is one continuous transform.
 *
 * `transformStyle` is deliberately `flat`. With `preserve-3d` the children get
 * their own places in the 3D space and the tab bar renders on a different plane
 * from the panel it belongs to — the document visibly comes apart. Flat renders
 * the contents to one image and rotates THAT, which is what a tilted screen is.
 */

import { useCurrentFrame } from "remotion";

import { mono, sans } from "../fonts";
import { at as lerp, powOut, settle, sinInOut, win, winE } from "../motion";
import {
  BRAND,
  CARD,
  INK,
  INK_3,
  INK_4,
  INK_5,
  LINE_2,
  MINT,
  MINT_LIGHT,
  PAPER,
  PARTICLES,
  W,
} from "../theme";
import { BEAT } from "../world";

// ---------------------------------------------------------------------------
// The path
// ---------------------------------------------------------------------------

const B = BEAT.features;

/** Every waypoint on the object's journey, as absolute frames. */
const T = {
  /** the chip scales up out of nothing */
  chipIn: B + 76,
  /** phrase one is presented beside it */
  line1: B + 92,
  /** the chip flies through the line, taking the words with it */
  fly: B + 132,
  /** phrase two appears behind it */
  line2: B + 152,
  /** the chip stops presenting and starts becoming: it grows into the panel */
  toPanel: B + 196,
  /** the query types itself */
  type: B + 224,
  /** and fires */
  fire: B + 272,
  /** the selected result grows into the document */
  toDoc: B + 344,
  /** the document tilts into perspective and the agents work in it */
  docLive: B + 352,
  /** the document rotates and shrinks into the button */
  toButton: B + 486,
  /** the button collapses back to the chip it started as */
  toChip: B + 536,
} as const;

/** The line the chip presents, in two halves. Verbatim, one block on their site. */
const PHRASE_A = "One platform for your entire knowledge stack.";
const PHRASE_B = "Agents that keep work moving 24/7.";

const MID_Y = 452;

// ---------------------------------------------------------------------------
// The morphing surface
// ---------------------------------------------------------------------------

type Box = {
  w: number;
  h: number;
  r: number;
  /** centre, in frame coordinates */
  cx: number;
  cy: number;
  rotX: number;
  rotY: number;
  rotZ: number;
};

const CHIP: Box = { w: 84, h: 84, r: 22, cx: W / 2, cy: MID_Y, rotX: 0, rotY: 0, rotZ: 0 };
/** The field alone. A search box has no body until it has results. */
const PANEL: Box = { w: 860, h: 96, r: 16, cx: W / 2, cy: MID_Y, rotX: 0, rotY: 0, rotZ: 0 };
/** …and then it opens downward to hold them. */
const PANEL_OPEN: Box = { w: 860, h: 356, r: 16, cx: W / 2, cy: MID_Y, rotX: 0, rotY: 0, rotZ: 0 };
/** The document sits tilted, the way their dashboard does. */
const DOC: Box = { w: 940, h: 500, r: 16, cx: W / 2, cy: MID_Y - 6, rotX: 8, rotY: -11, rotZ: 2 };
const BUTTON: Box = { w: 272, h: 64, r: 14, cx: W / 2, cy: MID_Y, rotX: 0, rotY: 0, rotZ: 0 };

const mixBox = (a: Box, b: Box, p: number): Box => ({
  w: lerp(p, a.w, b.w),
  h: lerp(p, a.h, b.h),
  r: lerp(p, a.r, b.r),
  cx: lerp(p, a.cx, b.cx),
  cy: lerp(p, a.cy, b.cy),
  rotX: lerp(p, a.rotX, b.rotX),
  rotY: lerp(p, a.rotY, b.rotY),
  rotZ: lerp(p, a.rotZ, b.rotZ),
});

/**
 * The surface's box at frame n.
 *
 * Written as a chain of overriding lerps rather than a switch, so that at every
 * frame the value is a continuous function of the frame before it. A `switch`
 * on the current station would let two states disagree for one frame, and one
 * frame of disagreement on a 940px rectangle is a cut.
 */
const boxAt = (frame: number): Box => {
  let box = CHIP;
  const toPanel = sinInOut(win(frame, T.toPanel, T.toPanel + 26));
  box = mixBox(box, PANEL, toPanel);
  const open = sinInOut(win(frame, T.fire + 9, T.fire + 25));
  box = mixBox(box, PANEL_OPEN, open);
  const toDoc = sinInOut(win(frame, T.toDoc, T.toDoc + 34));
  box = mixBox(box, DOC, toDoc);
  const toButton = sinInOut(win(frame, T.toButton, T.toButton + 30));
  box = mixBox(box, BUTTON, toButton);
  const toChip = sinInOut(win(frame, T.toChip, T.toChip + 22));
  box = mixBox(box, CHIP, toChip);
  return box;
};

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

const Sparkle: React.FC<{ size: number; color?: string }> = ({
  size,
  color = MINT,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2z" />
    <path d="M19 3l.7 2.3L22 6l-2.3.7L19 9l-.7-2.3L16 6l2.3-.7L19 3z" />
  </svg>
);

const DocGlyph: React.FC<{ size?: number; color?: string }> = ({
  size = 19,
  color = INK_4,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"
      stroke={color}
      strokeWidth={1.7}
      strokeLinejoin="round"
    />
    <path d="M14 3v5h5" stroke={color} strokeWidth={1.7} strokeLinejoin="round" />
  </svg>
);

const Bar: React.FC<{ w: number; h?: number; c?: string }> = ({
  w,
  h = 9,
  c = INK_5,
}) => <div style={{ width: w, height: h, borderRadius: 4, background: c }} />;

// ---------------------------------------------------------------------------
// The presented line
// ---------------------------------------------------------------------------

/**
 * A phrase whose words are hidden or revealed by the chip's passage.
 *
 * `pass` is the chip's position across the line, 1 at the right end and 0 at the
 * left. Words hide as it sweeps past them and the next phrase fills in behind
 * it, which is the reference's signature move and the reason its copy never
 * appears to "cut" — the text is not replaced, it is DISPLACED by something you
 * are already watching.
 *
 * Word positions are taken from index rather than measured. Measuring would be
 * exact and would also mean a layout read per frame; at these lengths the words
 * are near enough evenly spread that the sweep reads correctly, and hidden words
 * keep their box (opacity, never display) so the line never reflows under the
 * chip that is crossing it.
 */
const Phrase: React.FC<{
  text: string;
  /** 0..1 — how much of the phrase has been written in, left to right */
  reveal: number;
  /** the chip's sweep position; words at a fraction above it are wiped.
   *  `null` means no sweep is in progress — NOT 0, which is the sweep's end. */
  pass?: number | null;
  size?: number;
  color?: string;
}> = ({ text, reveal, pass = null, size = 56, color = INK }) => {
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        gap: "0.3em",
        justifyContent: "center",
        alignItems: "center",
        whiteSpace: "nowrap",
        ...sans(size, color, 500),
        letterSpacing: "-0.03em",
      }}
    >
      {words.map((w, i) => {
        const frac = words.length <= 1 ? 0 : i / (words.length - 1);
        const shown = winE(reveal * 1.35 - frac * 0.35, 0, 0.35, 3);
        const wiped = pass == null ? 1 : frac > pass ? 0 : 1;
        return (
          <span key={i} style={{ opacity: shown * wiped }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// The contents, per station
// ---------------------------------------------------------------------------

/** Station 1: the chip is just the mark, and it spins while it travels. */
const ChipFace: React.FC<{ o: number; spin: number }> = ({ o, spin }) => {
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: o,
      }}
    >
      <div style={{ transform: `rotateY(${(spin * 360).toFixed(1)}deg)` }}>
        <Sparkle size={42} />
      </div>
    </div>
  );
};

/** Station 2: the surface is the Ask AI panel. */
const PanelFace: React.FC<{ o: number; frame: number }> = ({ o, frame }) => {
  if (o <= 0) return null;

  const query = "How do I deploy my docs?";
  const RESULTS = ["Quickstart", "CLI installation", "Web editor"];

  const typed = query.slice(
    0,
    Math.max(0, Math.min(query.length, Math.floor((frame - T.type) / 1.15))),
  );
  const typingDone = frame > T.type + query.length * 1.15;
  const caret = Math.floor(frame / 15) % 2 === 0 && !typingDone;
  const press = 1 - Math.abs(Math.sin(Math.PI * win(frame, T.fire, T.fire + 9)));
  const think = win(frame, T.fire + 2, T.fire + 13);
  const bodyIn = winE(frame, T.fire + 11, T.fire + 21);
  const selected = frame > T.fire + 46 ? 1 : 0;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div
        style={{
          height: 96,
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "0 22px 0 28px",
          position: "relative",
        }}
      >
        <Sparkle size={27} />
        <div style={{ ...sans(33, INK), flex: 1, whiteSpace: "nowrap" }}>
          {typed || <span style={{ color: INK_4 }}>Ask AI anything…</span>}
          {caret ? <span style={{ color: BRAND, marginLeft: 2 }}>|</span> : null}
        </div>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 999,
            background: BRAND,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${(1 - 0.08 * press).toFixed(3)})`,
          }}
        >
          <svg width={23} height={23} viewBox="0 0 24 24" fill="none">
            <path
              d="M4 12h15M13 6l6 6-6 6"
              stroke={PAPER}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        {think > 0 && think < 1 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: `${(think * 100).toFixed(1)}%`,
              height: 2,
              background: BRAND,
            }}
          />
        ) : null}
      </div>

      <div style={{ height: 1, background: LINE_2, opacity: bodyIn }} />

      <div style={{ opacity: bodyIn }}>
        <div style={{ ...mono(16, INK_4), padding: "16px 28px 6px" }}>
          Documentation
        </div>
        {RESULTS.map((r, i) => {
          const a = T.fire + 13 + i * 6;
          const on = winE(frame, a, a + 10);
          const isSel = i === selected;
          // The selected row is the one that becomes the document. It brightens
          // just before the morph so the eye is already on it when it grows.
          const arm = isSel ? winE(frame, T.toDoc - 14, T.toDoc) : 0;
          return (
            <div
              key={r}
              style={{
                height: 66,
                margin: "0 10px",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "0 18px",
                background: isSel ? MINT_LIGHT : "transparent",
                opacity: on * (isSel ? 1 : 1 - arm),
              }}
            >
              <DocGlyph color={isSel ? BRAND : INK_4} />
              <span style={sans(26, isSel ? BRAND : INK, isSel ? 500 : 400)}>
                {r}
              </span>
              <div style={{ flex: 1 }} />
              {isSel ? (
                <span
                  style={{
                    ...mono(15, BRAND),
                    border: `1px solid ${BRAND}33`,
                    borderRadius: 5,
                    padding: "3px 8px",
                  }}
                >
                  ↵
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Station 3: the surface is the document the selected result opened.
 *
 * Everything the four old shots carried lives in here now, because a document
 * with agents in it is where all of it actually happens: the tabs are the
 * systems it is connected to, one line updates itself while you watch, and the
 * cursors are the agents. Not four claims in sequence — one place, doing them.
 */
const DocFace: React.FC<{ o: number; frame: number }> = ({ o, frame }) => {
  if (o <= 0) return null;

  const TABS = ["Guide.md", "LLMs.txt", "MCP", "Skill.md"];
  const AGENTS = [
    { name: "Agent 152", c: PARTICLES[2], x0: 120, y0: 330, x1: 300, y1: 214, at: 16, period: 41 },
    { name: "Agent 130", c: PARTICLES[0], x0: 660, y0: 166, x1: 500, y1: 286, at: 28, period: 47 },
    { name: "User 007", c: PARTICLES[1], x0: 752, y0: 398, x1: 606, y1: 352, at: 40, period: 53 },
  ] as const;

  const d0 = T.docLive;
  const ping = ((frame - d0) % 54) / 54;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {/* tab bar — the systems this page is wired to, plus who is in it */}
      <div
        style={{
          height: 60,
          borderBottom: `1px solid ${LINE_2}`,
          background: CARD,
          display: "flex",
          alignItems: "stretch",
        }}
      >
        {TABS.map((t, i) => (
          <div
            key={t}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "0 19px",
              ...mono(18, i === 0 ? INK : INK_4),
              background: i === 0 ? PAPER : "transparent",
              borderBottom: i === 0 ? `2px solid ${BRAND}` : "none",
              opacity: winE(frame, d0 + 1 + i * 2, d0 + 9 + i * 2),
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 2,
                background: i === 0 ? BRAND : INK_5,
              }}
            />
            {t}
          </div>
        ))}

        <div style={{ flex: 1 }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            paddingRight: 18,
            gap: 12,
            opacity: winE(frame, d0 + 12, d0 + 24),
          }}
        >
          <span style={{ position: "relative", width: 8, height: 8 }}>
            <span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 999,
                background: MINT,
                opacity: 0.65 * (1 - ping),
                transform: `scale(${1 + 2.2 * ping})`,
              }}
            />
            <span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 999,
                background: BRAND,
              }}
            />
          </span>
          <div style={{ display: "flex" }}>
            {AGENTS.map((a, i) => (
              <span
                key={a.name}
                style={{
                  width: 44,
                  height: 30,
                  borderRadius: 8,
                  background: a.c,
                  marginLeft: i === 0 ? 0 : 6,
                  ...mono(15, PAPER, 500),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: winE(frame, d0 + 14 + i * 3, d0 + 24 + i * 3),
                }}
              >
                {a.name.slice(-3)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* the page, and the one line of it that updates itself while you watch */}
      <div style={{ padding: "28px 40px", display: "flex", flexDirection: "column", gap: 19 }}>
        {[
          { w: 190, hi: true },
          { w: 640 },
          { w: 560 },
          { w: 300, hi: true },
          { w: 690 },
          { w: 480 },
          { w: 220, hi: true },
          { w: 600 },
          { w: 520 },
          { w: 660 },
          { w: 410 },
        ].map((row, i) => {
          const a = d0 + 3 + i * 2;
          const on = winE(frame, a, a + 8);
          const litAt = d0 + 26 + i * 5;
          const lit = row.hi ? winE(frame, litAt, litAt + 7) : 0;
          const sel = i === 4 ? winE(frame, d0 + 40, d0 + 56) : 0;
          return (
            <div key={i} style={{ opacity: on, position: "relative" }}>
              {sel > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: -7,
                    top: -8,
                    width: (row.w + 14) * sel,
                    height: 26,
                    borderRadius: 4,
                    background: MINT_LIGHT,
                  }}
                />
              ) : null}
              <div style={{ position: "relative" }}>
                <Bar w={row.w} h={row.hi ? 13 : 10} c={lit > 0.5 ? BRAND : row.hi ? INK_3 : INK_5} />
              </div>
            </div>
          );
        })}
      </div>

      {/* the update, stated once, in the corner where a real editor states it */}
      <div
        style={{
          position: "absolute",
          right: 26,
          bottom: 22,
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: winE(frame, d0 + 66, d0 + 78),
        }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <circle cx={12} cy={12} r={10} fill={BRAND} />
          <path
            d="M8.4 12.2 11 14.8 15.8 9.6"
            stroke={PAPER}
            strokeWidth={2.1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span style={mono(19, BRAND)}>updated just now</span>
      </div>

      {/* the agents */}
      {AGENTS.map((a) => {
        const on = winE(frame, d0 + a.at, d0 + a.at + 9);
        if (on <= 0) return null;
        const t = 0.5 - 0.5 * Math.cos((2 * Math.PI * (frame - d0 - a.at)) / a.period);
        const e = powOut(t, 2);
        return (
          <div
            key={a.name}
            style={{
              position: "absolute",
              left: a.x0 + (a.x1 - a.x0) * e,
              top: a.y0 + (a.y1 - a.y0) * e,
              opacity: on,
              transformOrigin: "0 0",
            }}
          >
            <svg width={22} height={24} viewBox="0 0 22 24" fill={a.c}>
              <path d="M1 1 L1 18.5 L5.6 14.4 L8.7 21.6 L11.6 20.4 L8.5 13.2 L14.5 13.2 Z" />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 17,
                top: 20,
                padding: "4px 9px",
                borderRadius: 5,
                background: a.c,
                ...mono(15, PAPER, 500),
                whiteSpace: "nowrap",
              }}
            >
              {a.name}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Station 4: the surface is the button the whole thing collapses into. */
const ButtonFace: React.FC<{ o: number; frame: number }> = ({ o, frame }) => {
  if (o <= 0) return null;
  // The label arrives after the box has finished shrinking, exactly as the
  // reference does it: the pill lands icon-only and then widens into its name.
  const label = winE(frame, T.toButton + 24, T.toButton + 34);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        opacity: o,
      }}
    >
      <Sparkle size={24} />
      <span style={{ ...sans(24, INK, 500), opacity: label }}>Ask assistant</span>
    </div>
  );
};

// ---------------------------------------------------------------------------
// The act
// ---------------------------------------------------------------------------

export const Chain: React.FC = () => {
  const frame = useCurrentFrame();

  const OUT = BEAT.stats + 10;
  if (frame < T.chipIn - 10 || frame > OUT + 26) return null;

  const box = boxAt(frame);
  const gone = win(frame, OUT, OUT + 18);

  // The chip's own arrival, and the spin it carries while it is presenting.
  const born = settle(frame, T.chipIn, 18);
  const flyP = sinInOut(win(frame, T.fly, T.fly + 18));

  // Which face is showing. These sum to ~1 at every frame by construction:
  // each station's face fades out exactly as the next fades in, on the same
  // window the geometry is interpolating over.
  const oPanel = winE(frame, T.toPanel + 4, T.toPanel + 20);
  const oDoc = winE(frame, T.toDoc + 8, T.toDoc + 26);
  const oButton = winE(frame, T.toButton + 10, T.toButton + 26);
  const oChipBack = winE(frame, T.toChip + 6, T.toChip + 20);

  const chipFace = (1 - oPanel) + oChipBack;
  const panelFace = oPanel * (1 - oDoc);
  const docFace = oDoc * (1 - oButton);
  const buttonFace = oButton * (1 - oChipBack);

  // Presenting: the phrases live OUTSIDE the surface, because the surface is
  // what is crossing them. The chip's sweep drives both.
  const line1 = winE(frame, T.line1, T.line1 + 22);
  const line2 = winE(frame, T.line2, T.line2 + 22);
  const linesGone = win(frame, T.toPanel - 12, T.toPanel + 2);
  const showLines = frame < T.toPanel + 4;

  // The chip's lane. It is born in the centre, walks out to the end of the
  // phrase it is writing, sweeps back through it, and returns to the centre to
  // become the panel. Lane ends are sized from each phrase's own length rather
  // than a shared constant — a 44-character line and a 33-character line do not
  // end in the same place, and a chip parked past the last word reads as
  // detached from the sentence it is supposed to be presenting.
  const LANE_R = 624;
  const LANE_L = -512;
  const laneX = !showLines
    ? 0
    : frame < T.fly
      ? lerp(sinInOut(win(frame, T.chipIn + 6, T.line1 + 16)), 0, LANE_R)
      : frame < T.toPanel - 18
        ? lerp(flyP, LANE_R, LANE_L)
        : lerp(sinInOut(win(frame, T.toPanel - 18, T.toPanel)), LANE_L, 0);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
      {/* the copy the chip is presenting */}
      {showLines ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: MID_Y - 44,
            width: W,
            height: 88,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - linesGone,
          }}
        >
          <div style={{ position: "absolute" }}>
            <Phrase
              text={PHRASE_A}
              reveal={line1}
              pass={frame >= T.fly ? 1 - flyP * 1.08 : null}
            />
          </div>
          <div style={{ position: "absolute" }}>
            <Phrase text={PHRASE_B} reveal={line2} />
          </div>
        </div>
      ) : null}

      {/*
        THE OBJECT. One rectangle, from frame 384 to frame 874. Its width goes
        84 -> 860 -> 940 -> 272 -> 84 and its rotation goes flat -> tilted ->
        flat, and at no point is a second copy of it mounted anywhere.
      */}
      <div
        style={{
          position: "absolute",
          left: box.cx - box.w / 2 + laneX,
          top: box.cy - box.h / 2,
          width: box.w,
          height: box.h,
          perspective: 1400,
          opacity: born,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
            overflow: "hidden",
            borderRadius: box.r,
            backgroundColor: PAPER,
            border: `1px solid ${LINE_2}`,
            boxSizing: "border-box",
            transform: `scale(${(0.86 + 0.14 * born).toFixed(4)}) rotateX(${box.rotX.toFixed(2)}deg) rotateY(${box.rotY.toFixed(2)}deg) rotateZ(${box.rotZ.toFixed(2)}deg)`,
            transformStyle: "flat",
          }}
        >
          <ChipFace o={chipFace} spin={frame >= T.fly ? flyP : 0} />
          <PanelFace o={panelFace} frame={frame} />
          <DocFace o={docFace} frame={frame} />
          <ButtonFace o={buttonFace} frame={frame} />
        </div>
      </div>
    </div>
  );
};
