import { Counter, GradientBars, Row } from "../motion/data";
import { Window } from "../motion/WordWindows";
import { sans } from "../fonts";
import { dark } from "../theme";
import { Delta, Muted } from "../ui/primitives";
import { Tile, Wireframe } from "./Tile";

/**
 * `@efferd/dashboard-2` — the four stat cards over the Net revenue chart, laid
 * out the way `dashboard.tsx` does it: `grid gap-px bg-border p-px`, square
 * corners, cells separated by one pixel of border colour so the whole thing
 * reads as a single sheet rather than a row of cards.
 *
 * This is the tile that proves the brief. Every counter and every bar is on a
 * ramp that is still running when the crouch starts. Nobody memorises 847, so
 * nothing here has to land.
 */

const STATS = [
  { delta: 3.1, label: "Active users", to: 847 },
  { decimals: 0, delta: 12.4, label: "Revenue", prefix: "$", to: 18290 },
  { decimals: 2, delta: -0.4, label: "Conversion Rate", suffix: "%", to: 3.28 },
  { delta: 8.7, label: "New signups", to: 142 },
];

const REVENUE = [
  { day: "Mon", sales: 3200 },
  { day: "Tue", sales: 3001 },
  { day: "Wed", sales: 3780 },
  { day: "Thu", sales: 4100 },
  { day: "Fri", sales: 4520 },
  { day: "Sat", sales: 4004 },
  { day: "Sun", sales: 5340 },
];

/** `growthPct` in their source: (5340 − 3200) / 3200 × 100. */
const GROWTH = ((5340 - 3200) / 3200) * 100;

export function DashboardTile({ life }: { life: number }) {
  return (
    <Tile
      life={life}
      wireframe={<Wireframe rows={[[1, 1, 1, 1], [4], [4]]} />}
    >
      <div
        style={{
          background: dark.border,
          display: "flex",
          flexDirection: "column",
          gap: 1,
          height: "100%",
          padding: 1,
        }}
      >
        <div style={{ display: "flex", gap: 1 }}>
          {STATS.map((s, i) => (
            <div
              key={s.label}
              style={{
                background: dark.background,
                display: "flex",
                flex: 1,
                flexDirection: "column",
                gap: 14,
                padding: "26px 28px",
              }}
            >
              <Row at={9 + i * 3}>
                <div
                  style={{
                    color: dark.foreground,
                    fontFamily: sans,
                    fontSize: 20,
                    letterSpacing: "0.025em",
                  }}
                >
                  {s.label}
                </div>
              </Row>

              <Window
                at={11 + i * 3}
                height={58}
                style={{
                  color: dark.foreground,
                  fontFamily: sans,
                  fontSize: 44,
                  fontWeight: 600,
                  lineHeight: "58px",
                }}
              >
                <Counter
                  at={13 + i * 3}
                  decimals={s.decimals ?? 0}
                  over={64}
                  prefix={s.prefix ?? ""}
                  separator={s.to > 999}
                  suffix={s.suffix ?? ""}
                  to={s.to}
                />
              </Window>

              <Row at={19 + i * 3} style={{ marginTop: "auto" }}>
                <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
                  <Delta value={s.delta} />
                  <Muted size={19}>vs last week</Muted>
                </div>
              </Row>
            </div>
          ))}
        </div>

        <div
          style={{
            background: dark.background,
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
            padding: "26px 30px 22px",
          }}
        >
          <Row at={14}>
            <div style={{ alignItems: "center", display: "flex", gap: 12 }}>
              <div
                style={{
                  color: dark.foreground,
                  fontFamily: sans,
                  fontSize: 26,
                  fontWeight: 500,
                }}
              >
                Net revenue
              </div>
              <div
                style={{
                  alignItems: "center",
                  background: dark.secondary,
                  borderRadius: 8.4,
                  display: "flex",
                  padding: "4px 9px",
                }}
              >
                <Delta size={18} value={Number(GROWTH.toFixed(1))} />
              </div>
            </div>
            <Muted size={20} style={{ marginTop: 4 }}>
              Daily net sales, last 7 days.
            </Muted>
          </Row>

          <div style={{ flexGrow: 1, marginTop: 18 }}>
            <GradientBars
              at={18}
              color={dark.chart2}
              data={REVENUE}
              height={332}
              labelColor={dark.mutedForeground}
              max={5340}
              over={96}
              // small enough that the chart's real shape is legible early —
              // a wide stagger reads as "Monday is the biggest day" for a
              // second and a half, which is the opposite of the data
              stagger={1.5}
            />
          </div>
        </div>
      </div>
    </Tile>
  );
}
