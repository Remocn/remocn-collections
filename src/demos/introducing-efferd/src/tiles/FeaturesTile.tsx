import { Row } from "../motion/data";
import { easeOut, progress } from "../motion/ease";
import { WordWindows } from "../motion/WordWindows";
import { sans } from "../fonts";
import { dark } from "../theme";
import { Icon, type IconName } from "../ui/icons";
import { Muted } from "../ui/primitives";
import { Tile, Wireframe } from "./Tile";

/**
 * `@efferd/features-1`. Four columns, split by the vertical rules that fade at
 * both ends — `after:bg-linear-to-b after:from-foreground/6 after:via-foreground/25
 * after:to-foreground/6` — which is efferd drawing the page grid, not a border.
 *
 * Titles and descriptions are verbatim from `feature-section.tsx`.
 */

const FEATURES: { title: string; description: string; icon: IconName }[] = [
  {
    description: "Blazing fast edge performance.",
    icon: "zap",
    title: "Lightning Fast",
  },
  {
    description: "Security by design, zero config.",
    icon: "shieldCheck",
    title: "Secure by Design",
  },
  {
    description: "Real-time sync across devices.",
    icon: "activity",
    title: "Real-time Sync",
  },
  {
    description: "Instant global deployment.",
    icon: "globe",
    title: "Global Scale",
  },
];

export function FeaturesTile({ life }: { life: number }) {
  return (
    <Tile
      life={life}
      wireframe={
        <Wireframe
          rows={[
            [1, 1, 1, 1],
            [1, 1, 1, 1],
            [2, 2],
          ]}
        />
      }
    >
      {({ f }) => (
        <div
          style={{
            alignItems: "center",
            display: "flex",
            height: "100%",
            justifyContent: "center",
            padding: "0 70px",
          }}
        >
          <div style={{ display: "flex", width: "100%" }}>
            {FEATURES.map((feature, i) => {
              const at = 11 + i * 5;
              // the fourth icon is deliberately still stroking on when the card leaves
              const draw = easeOut(progress(f, at + 4, at + 34));

              return (
                <div
                  key={feature.title}
                  style={{
                    alignItems: "center",
                    display: "flex",
                    flex: 1,
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: "0 34px",
                    position: "relative",
                  }}
                >
                  <Row at={at} from={22}>
                    <Icon
                      color={dark.mutedForeground}
                      draw={draw}
                      name={feature.icon}
                      size={54}
                      strokeWidth={1.6}
                    />
                  </Row>

                  <WordWindows
                    at={at + 2}
                    stagger={1.35}
                    style={{
                      color: dark.foreground,
                      fontFamily: sans,
                      fontSize: 32,
                      fontWeight: 500,
                      marginTop: 26,
                      textAlign: "center",
                    }}
                    text={feature.title}
                  />

                  <Row at={at + 8} style={{ marginTop: 8 }}>
                    <Muted size={21} style={{ textAlign: "center" }}>
                      {feature.description}
                    </Muted>
                  </Row>

                  {i < FEATURES.length - 1 ? (
                    <div
                      style={{
                        background:
                          "linear-gradient(to bottom, rgba(252,252,252,0.06), rgba(252,252,252,0.25), rgba(252,252,252,0.06))",
                        bottom: 0,
                        position: "absolute",
                        right: 0,
                        top: 0,
                        transform: `scaleY(${easeOut(progress(f, at + 2, at + 20))})`,
                        width: 1,
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Tile>
  );
}
