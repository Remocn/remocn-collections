/**
 * ---------------------------------------------------------------------------
 * STATS — frames 874..1022
 * ---------------------------------------------------------------------------
 *
 * Mintlify's enterprise proof block, in their own layout: three columns split
 * by hairline rules, each with a small line icon above the figure and the unit
 * underneath. Copy verbatim, `+` suffixes dropped.
 *
 * Two details from their own stylesheet do the work here, and neither is
 * invented for the film:
 *
 * · THE DIGITS ROLL. Their compiled CSS carries a `digit-in` keyframe —
 *   `0% { opacity: 0; transform: translateY(100%) } to { opacity: 1;
 *   translateY(0) }` — which is what makes the live counter in their hero read
 *   as an odometer rather than a number fading up. Ported verbatim, one masked
 *   box per glyph, staggered left to right. This is the one place in the film
 *   where type is allowed to travel on Y: inside `overflow: hidden` at 104px it
 *   is a masked mechanism, not a drifting baseline, so the usual sub-pixel
 *   objection does not apply. The masked boxes are TRANSPARENT — an earlier
 *   pass backed them with paper to stop the ribbons showing through, which
 *   solved nothing and painted a white slab across the field behind every
 *   figure. The field showing through the numbers is the point.
 *
 * · THE TICKER RUNS. They also ship `stats-scroll` — `translate(0)` to
 *   `translate(-50%)` — driving the strip of live agent metrics under their
 *   hero. The five labels are theirs, in their order, duplicated so the -50%
 *   wrap is seamless, and masked at both ends so nothing pops in at an edge.
 *   It is the only element in the cut that loops, and it loops because a live
 *   traffic readout that resolves once and stops is a dead one.
 */

import { useCurrentFrame } from "remotion";

import { mono, sans } from "../fonts";
import { powOut, settle, win, winE } from "../motion";
import { BRAND, INK_3, INK_4, INK_5, LINE_2, W } from "../theme";
import { BEAT } from "../world";

/** Their proof block, verbatim, minus the `+` suffixes. */
const STATS = [
  { n: "300M", label: "visitors in the past year", icon: "bars" },
  { n: "2B", label: "agents in the past year", icon: "spark" },
  { n: "99.99%", label: "uptime across all services", icon: "gauge" },
] as const;

/** Their live "Agents at work today" strip, verbatim and in their order. */
const TICKER = [
  "Pages read",
  "Search requests",
  "API requests",
  "Feedback provided",
  "Content updates",
];

const COL_W = 440;
const GAP = 56;
const TOTAL_W = COL_W * 3 + GAP * 2;
const TOP = 366;

/** The three glyphs their block sets above each figure. */
const Glyph: React.FC<{ kind: string; p: number }> = ({ kind, p }) => {
  const props = {
    stroke: INK_4,
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: 1 - p,
  };
  return (
    <svg width={30} height={30} viewBox="0 0 24 24">
      {kind === "bars" ? (
        <>
          <path d="M4 10v4" {...props} />
          <path d="M8 6v12" {...props} />
          <path d="M12 9v6" {...props} />
          <path d="M16 4v16" {...props} />
          <path d="M20 10v4" {...props} />
        </>
      ) : null}
      {kind === "spark" ? (
        <path
          d="M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1L12 3z"
          {...props}
        />
      ) : null}
      {kind === "gauge" ? (
        <>
          <path d="M21 12a9 9 0 1 0-9 9" {...props} />
          <path d="M12 12l4-3" {...props} />
          <path d="M18 14l-3 4h4l-3 4" {...props} />
        </>
      ) : null}
    </svg>
  );
};

/**
 * Their `digit-in`, per glyph.
 *
 * Each character gets its own masked box so it rises into place independently.
 * The stagger is left to right and compresses, so "99.99%" does not take three
 * times as long to land as "2B".
 */
const Odometer: React.FC<{ text: string; from: number }> = ({ text, from }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex" }}>
      {text.split("").map((ch, i) => {
        const at = from + Math.pow(i, 0.85) * 2.4;
        const p = settle(frame, at, 15);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              lineHeight: 1.08,
              // The mask has to clear the descender-free cap height or the
              // rolling glyph is clipped at the top of its own travel.
              paddingTop: 6,
              marginTop: -6,
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${((1 - p) * 100).toFixed(2)}%)`,
                opacity: winE(frame, at, at + 6),
              }}
            >
              {ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/**
 * The live strip. One loop, `translateX(-50%)` over its period, content
 * doubled so the wrap has no seam, masked at both ends.
 */
const Ticker: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const on = winE(frame, from, from + 20);
  if (on <= 0) return null;

  const PERIOD = 300;
  const t = ((frame - from) % PERIOD) / PERIOD;
  const items = [...TICKER, ...TICKER];

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 786,
        width: W,
        opacity: on,
        overflow: "hidden",
        // The ends dissolve rather than cut, so no label is ever half-visible
        // at a hard edge.
        maskImage:
          "linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "max-content",
          gap: 64,
          paddingLeft: 64,
          transform: `translateX(${(-t * 50).toFixed(4)}%)`,
        }}
      >
        {items.map((label, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: 64 }}
          >
            <span style={mono(21, INK_4)}>{label}</span>
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: 999,
                background: INK_5,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const Stats: React.FC = () => {
  const frame = useCurrentFrame();

  const IN = BEAT.stats + 12;
  const OUT = BEAT.lockup - 26;

  if (frame < IN - 12 || frame > OUT + 26) return null;
  const gone = win(frame, OUT, OUT + 18);

  return (
    <div style={{ opacity: 1 - gone }}>
      <div
        style={{
          position: "absolute",
          left: (W - TOTAL_W) / 2,
          top: TOP,
          width: TOTAL_W,
          display: "flex",
          gap: GAP,
        }}
      >
        {STATS.map((s, i) => {
          const at = IN + i * 8;
          return (
            <div key={s.n} style={{ position: "relative", width: COL_W }}>
              {/* the hairline between columns, drawing downward */}
              {i > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: -GAP / 2,
                    top: 0,
                    width: 1,
                    height: 214 * powOut(win(frame, at - 4, at + 14), 3),
                    background: LINE_2,
                  }}
                />
              ) : null}

              <div style={{ opacity: winE(frame, at, at + 7) }}>
                <Glyph kind={s.icon} p={winE(frame, at, at + 12, 3)} />
              </div>

              <div
                style={{
                  ...mono(104, BRAND, 400),
                  marginTop: 22,
                }}
              >
                <Odometer text={s.n} from={at + 4} />
              </div>

              <div
                style={{
                  ...sans(29, INK_3),
                  marginTop: 12,
                  opacity: winE(frame, at + 12, at + 21),
                }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      <Ticker from={IN + 26} />
    </div>
  );
};
