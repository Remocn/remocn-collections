import type { ReactNode } from "react";
import { Row } from "../motion/data";
import { NotionMark, OpenAIMark, SupabaseMark, VercelMark } from "../brand/marks";
import { sans } from "../fonts";
import { dark, radius } from "../theme";
import { Icon } from "../ui/icons";
import { Muted } from "../ui/primitives";
import { Tile, Wireframe } from "./Tile";

/**
 * `@efferd/integrations-1`. Four tiles inside one `--secondary` well, each a
 * `--background` card. Names and the placeholder description are verbatim.
 *
 * Vercel and OpenAI carry `isInvertable` in their data, which becomes
 * `dark:invert` in their class list — on this dark ground that resolves to a
 * white mark, so they are drawn white. Supabase and Notion are not marked
 * invertable and keep their own colours.
 */

const ITEMS: { name: string; mark: ReactNode }[] = [
  { mark: <VercelMark color={dark.foreground} size={44} />, name: "Vercel" },
  { mark: <OpenAIMark color={dark.foreground} size={44} />, name: "OpenAI" },
  { mark: <SupabaseMark size={44} />, name: "Supabase" },
  { mark: <NotionMark size={44} />, name: "Notion" },
];

const DESCRIPTION = "Amet praesentium deserunt ex commodi tempore fuga....";

export function IntegrationsTile({ life }: { life: number }) {
  return (
    <Tile life={life} wireframe={<Wireframe rows={[[1, 1, 1, 1], [1, 1, 1, 1], [2]]} />}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          padding: "0 60px",
        }}
      >
        {/* No headline: `integrations-1` ships without one and nothing on
            efferd's page gives this block a title. Inventing one would be the
            only line of copy in the film that is not theirs. */}
        <div
          style={{
            background: "rgba(34,34,34,0.5)",
            borderRadius: radius.md,
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            padding: 4,
          }}
        >
          {ITEMS.map((item, i) => (
            // Same rule as the catalogue grid: the card surface is present from
            // the start so the paler well behind it never shows through a hole.
            <div
              key={item.name}
              style={{
                background: dark.background,
                borderRadius: radius.md,
                boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
                display: "flex",
                flex: 1,
                flexDirection: "column",
                gap: 16,
                height: 330,
                justifyContent: "space-between",
                padding: 30,
              }}
            >
              <Row at={10 + i * 5} from={26}>
                {item.mark}
              </Row>
              <Row at={14 + i * 5} from={26}>
                <div
                  style={{
                    color: dark.foreground,
                    fontFamily: sans,
                    fontSize: 26,
                    fontWeight: 600,
                  }}
                >
                  {item.name}
                </div>
                <Muted size={20} style={{ marginTop: 6 }}>
                  {DESCRIPTION}
                </Muted>
              </Row>
            </div>
          ))}

          <Row at={44} over={26} style={{ width: "100%" }}>
            <div
              style={{
                alignItems: "center",
                color: dark.foreground,
                display: "flex",
                fontFamily: sans,
                fontSize: 20,
                gap: 7,
                justifyContent: "center",
                padding: "12px 0 6px",
              }}
            >
              View all integrations
              <Icon color={dark.foreground} name="arrowUpRight" size={18} />
            </div>
          </Row>
        </div>
      </div>
    </Tile>
  );
}
