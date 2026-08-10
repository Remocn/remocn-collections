import { Counter, Row } from "../motion/data";
import { WordWindows } from "../motion/WordWindows";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Tile, Wireframe } from "./Tile";

/**
 * efferd's own block-category grid, which is what sits under their hero.
 *
 * Counts are verbatim from the live page. No total is shown: the site does not
 * state one, and the registry index and the category sums disagree by three, so
 * a headline number here would be a figure the film cannot stand behind.
 *
 * The hero row's "(+3 Free)" is dropped rather than rendered — plus-suffixed
 * counts are banned, and the free tier is not what this beat is about.
 */
const CATEGORIES: [string, number][] = [
  ["Auth", 14],
  ["Hero Sections", 9],
  ["Features", 10],
  ["Dashboard", 10],
  ["App Shell", 10],
  ["Header", 14],
  ["Footer", 14],
  ["Call to Action", 20],
  ["Integrations", 12],
  ["Logo Cloud", 11],
  ["Faqs", 8],
  ["Contact", 11],
  ["Pricing", 7],
  ["Testimonials", 8],
  ["Blog Sections", 5],
];

const COLUMNS = 5;

export function CatalogTile({ life }: { life: number }) {
  return (
    <Tile
      life={life}
      wireframe={<Wireframe rows={[[1, 1, 1], [1, 1, 1], [1, 1, 1]]} />}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          padding: "0 70px",
        }}
      >
        <WordWindows
          style={{
            color: dark.foreground,
            fontFamily: heading,
            fontSize: 46,
            fontWeight: 700,
            letterSpacing: "-0.025em",
            marginBottom: 34,
          }}
          text="Explore beautiful shadcn blocks"
        />

        <div
          style={{
            background: dark.border,
            display: "grid",
            gap: 1,
            gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`,
            padding: 1,
          }}
        >
          {CATEGORIES.map(([name, count], i) => {
            // column by column, so the grid assembles left to right
            const at = 11 + (i % COLUMNS) * 4 + Math.floor(i / COLUMNS) * 2;
            return (
              // The cell's own surface is never animated. The container behind
              // it is `--border`, so a cell that faded in would show a pale
              // rectangle until it arrived; only the contents move.
              <div
                key={name}
                style={{
                  alignItems: "baseline",
                  background: dark.background,
                  display: "flex",
                  height: 118,
                  justifyContent: "space-between",
                  padding: "26px 24px",
                }}
              >
                <Row at={at} from={18} over={14}>
                  <span
                    style={{
                      color: dark.foreground,
                      fontFamily: sans,
                      fontSize: 25,
                      fontWeight: 500,
                    }}
                  >
                    {name}
                  </span>
                </Row>
                <Row at={at + 3} from={12} over={14}>
                  <span
                    style={{
                      color: dark.mutedForeground,
                      fontFamily: sans,
                      fontSize: 25,
                    }}
                  >
                    <Counter
                      at={at + 4}
                      finish={i < CATEGORIES.length - 2}
                      over={26}
                      to={count}
                    />
                  </span>
                </Row>
              </div>
            );
          })}
        </div>
      </div>
    </Tile>
  );
}
