import { WordWindows } from "../motion/WordWindows";
import { Row } from "../motion/data";
import { easeOut, progress } from "../motion/ease";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break 3 — efferd's five section headings, stacked as a list.
 *
 * Verbatim from the homepage, in the order the page puts them. Each one is a
 * claim the film never had room to make while it was busy showing blocks, and
 * together they are the answer to "is there more than this".
 *
 * Deliberately a different shape from break 1: that one is a single statement
 * at 92 px, this one is five short lines arriving 6 frames apart with a rule
 * wiping in beside each. A viewer reads two identical treatments as repetition
 * however good the copy is.
 */

const CLAIMS: [string, string][] = [
  ["Shadcn Everywhere", "Next.js, TanStack — any React framework you choose."],
  ["Powered by Primitives", "Radix UI and Base UI, both supported."],
  ["Iconic Flexibility", "Lucide, Tabler, HugeIcons, Phosphor, Remix Icon."],
  ["Registry Ready", "The code lives in your project, not in node_modules."],
  ["Responsive by Default", "From mobile to ultra-wide."],
];

export function ClaimsBreak({ life }: { life: number }) {
  return (
    <Break life={life}>
      {({ f }) => (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            width: 1180,
          }}
        >
          {CLAIMS.map(([title, sub], i) => {
            const at = 2 + i * 6;
            const rule = easeOut(progress(f, at + 2, at + 16));

            return (
              <div key={title} style={{ position: "relative" }}>
                <div
                  style={{
                    alignItems: "baseline",
                    display: "flex",
                    gap: 24,
                    padding: "16px 0",
                  }}
                >
                  <WordWindows
                    at={at}
                    style={{
                      color: dark.foreground,
                      flexShrink: 0,
                      fontFamily: heading,
                      fontSize: 46,
                      fontWeight: 600,
                      letterSpacing: "-0.025em",
                    }}
                    text={title}
                  />
                  <Row at={at + 4} from={22} over={18}>
                    <div
                      style={{
                        color: dark.mutedForeground,
                        fontFamily: sans,
                        fontSize: 24,
                      }}
                    >
                      {sub}
                    </div>
                  </Row>
                </div>

                {/* efferd draws the page grid, so the list gets its rules */}
                <div
                  style={{
                    background:
                      "linear-gradient(to right, rgba(255,255,255,0.16), rgba(255,255,255,0.04), transparent)",
                    bottom: 0,
                    height: 1,
                    left: 0,
                    position: "absolute",
                    right: 0,
                    transform: `scaleX(${rule})`,
                    transformOrigin: "left",
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </Break>
  );
}
