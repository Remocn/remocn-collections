import { WordWindows } from "../motion/WordWindows";
import { ShadcnMark } from "../brand/marks";
import { Row } from "../motion/data";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break 1 — efferd's actual homepage headline, at the size it deserves.
 *
 * Verbatim, including which words they bold and where the shadcn mark sits
 * inline in the first line:
 *
 *   Beautiful ◍ shadcn/ui Blocks
 *   for Busy & Smart devs.
 *
 * Their H1 is `font-heading font-medium` with
 * `bg-linear-to-br from-foreground via-foreground/60 to-foreground bg-clip-text`
 * — a headline that is not flat white but drops to 60% and lifts the words it
 * cares about back to full.
 *
 * The gradient itself cannot survive this film's word-window device and was
 * dropped after a render showed why: `background-clip: text` paints on the
 * element that declares it, and every glyph here lives in a nested span that
 * carries a `transform`, which makes it its own containing block. The clip
 * never reaches the letters, so the whole headline rendered transparent except
 * the two words that happened to set an explicit colour.
 *
 * What survives is the part that was doing the work — the two-tone. The run
 * sits at 62% and the words efferd bolds come back to full white.
 */

const DIM = "rgba(252,252,252,0.62)";

const dim = { color: DIM } as const;
const full = { color: dark.foreground } as const;

export function HeadlineBreak({ life }: { life: number }) {
  return (
    <Break life={life}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ alignItems: "center", display: "flex", gap: 22 }}>
          <WordWindows
            at={2}
            style={{
              ...dim,
              fontFamily: heading,
              fontSize: 74,
              fontWeight: 500,
              letterSpacing: "-0.025em",
            }}
            text="Beautiful"
          />
          <Row at={5} from={-26}>
            <ShadcnMark color={dark.foreground} size={58} />
          </Row>
          <WordWindows
            at={7}
            emphasis={{ "shadcn/ui": { ...full, fontWeight: 700 } }}
            style={{
              ...dim,
              fontFamily: heading,
              fontSize: 74,
              fontWeight: 500,
              letterSpacing: "-0.025em",
            }}
            text="shadcn/ui Blocks"
          />
        </div>

        <WordWindows
          at={11}
          emphasis={{ Busy: full, Smart: full }}
          style={{
            ...dim,
            fontFamily: heading,
            fontSize: 92,
            fontWeight: 700,
            letterSpacing: "-0.025em",
          }}
          text="for Busy & Smart devs."
        />

        <Row at={22} over={22} style={{ marginTop: 26 }}>
          <div
            style={{
              color: dark.mutedForeground,
              fontFamily: sans,
              fontSize: 27,
              textAlign: "center",
            }}
          >
            Save hours of design time with clean, ready-to-use shadcn blocks
            <br />
            that just work — modern, responsive, and built for speed.
          </div>
        </Row>
      </div>
    </Break>
  );
}
