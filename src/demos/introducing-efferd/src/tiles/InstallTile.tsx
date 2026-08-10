import { Row } from "../motion/data";
import { progress } from "../motion/ease";
import { WordWindows } from "../motion/WordWindows";
import { heading, mono, sans } from "../fonts";
import { dark, radius } from "../theme";
import { Icon } from "../ui/icons";
import { Tile, Wireframe } from "./Tile";

/**
 * efferd's "Registry Ready" section, verbatim: the command, the four check
 * lines, the created file, and the claim underneath.
 *
 * The block it installs is `@efferd/auth-1` — the first tile in the film. That
 * is the one long rhyme in the cut: the thing you watched fly past at the top
 * is the thing that lands in your project at the bottom.
 */

const COMMAND = "npx shadcn@latest add @efferd/auth-1";

const LINES: { text: string; tick: boolean; at: number }[] = [
  { at: 46, text: "Checking registry.", tick: true },
  { at: 54, text: "Installing dependencies.", tick: true },
  { at: 62, text: "Created 1 file.", tick: true },
  { at: 68, text: "- components/auth-page.tsx", tick: false },
  // lands during the crouch, on purpose
  { at: 84, text: "Done.", tick: true },
];

export function InstallTile({ life }: { life: number }) {
  return (
    <Tile life={life} wireframe={<Wireframe rows={[[3, 1], [2], [1]]} />}>
      {({ f }) => {
        // 1.4 characters a frame from f = 20
        const typed = Math.floor(Math.max(0, f - 16) * 1.4);
        const caretOn = typed < COMMAND.length || Math.floor(f / 8) % 2 === 0;

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              justifyContent: "center",
              padding: "0 96px",
            }}
          >
            <WordWindows
              style={{
                color: dark.foreground,
                fontFamily: heading,
                fontSize: 46,
                fontWeight: 700,
                letterSpacing: "-0.025em",
              }}
              text="Registry Ready"
            />

            <Row at={10} style={{ marginTop: 10 }}>
              <div
                style={{
                  color: dark.mutedForeground,
                  fontFamily: sans,
                  fontSize: 24,
                }}
              >
                Zero abstraction. The code lives in your project, not in
                node_modules.
              </div>
            </Row>

            <Row at={14} over={20} style={{ marginTop: 30 }}>
              <div
                style={{
                  background: dark.background,
                  border: `1px solid ${dark.border}`,
                  borderRadius: radius.md,
                  fontFamily: mono,
                  fontSize: 25,
                  lineHeight: 1.85,
                  minHeight: 330,
                  padding: "26px 30px",
                }}
              >
                <div style={{ color: dark.foreground }}>
                  <span style={{ color: dark.mutedForeground }}>$ </span>
                  {COMMAND.slice(0, typed)}
                  <span
                    style={{
                      background: dark.foreground,
                      display: "inline-block",
                      height: "1.05em",
                      marginLeft: 2,
                      opacity: caretOn ? 1 : 0,
                      verticalAlign: "text-bottom",
                      width: 12,
                    }}
                  />
                </div>

                {LINES.map((line) => {
                  const shown = progress(f, line.at, line.at + 4);
                  return (
                    <div
                      key={line.text}
                      style={{
                        alignItems: "center",
                        color: line.tick
                          ? dark.foreground
                          : dark.mutedForeground,
                        display: "flex",
                        gap: 12,
                        opacity: shown,
                        // horizontal, so a line landing under the crouch cannot jitter
                        transform: `translateX(${(1 - shown) * 14}px)`,
                        willChange: "transform",
                      }}
                    >
                      {line.tick ? (
                        <Icon
                          color={dark.chart2}
                          draw={progress(f, line.at, line.at + 6)}
                          name="check"
                          size={22}
                          strokeWidth={2.4}
                        />
                      ) : (
                        <span style={{ width: 22 }} />
                      )}
                      {line.text}
                    </div>
                  );
                })}
              </div>
            </Row>
          </div>
        );
      }}
    </Tile>
  );
}
