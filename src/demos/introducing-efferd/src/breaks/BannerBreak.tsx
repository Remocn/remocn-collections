import { WordWindows } from "../motion/WordWindows";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break — efferd's own announcement banner, the pill at the very top of their
 * homepage: "Introducing Dashboards".
 *
 * It sits immediately before the dashboard slab, so it is doing an editor's job
 * rather than decorating: the film says the word and then shows the thing. It
 * is also the only beat that puts two type sizes on one baseline — 40 px next
 * to 104 px — which is a shape no other break has.
 */
export function BannerBreak({ life }: { life: number }) {
  return (
    <Break life={life}>
      <div style={{ alignItems: "baseline", display: "flex", gap: 26 }}>
        <WordWindows
          at={2}
          style={{
            color: dark.mutedForeground,
            fontFamily: sans,
            fontSize: 40,
            fontWeight: 400,
          }}
          text="Introducing"
        />
        <WordWindows
          at={5}
          style={{
            color: dark.foreground,
            fontFamily: heading,
            fontSize: 104,
            fontWeight: 700,
            letterSpacing: "-0.03em",
          }}
          text="Dashboards"
        />
      </div>
    </Break>
  );
}
