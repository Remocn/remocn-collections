import { Row } from "../motion/data";
import { WordWindows } from "../motion/WordWindows";
import { ShadcnMark } from "../brand/marks";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break — shadcn's own words about efferd, from their wall of love.
 *
 * "Stunning. Amazing job." — @shadcn. It is the single strongest thing on that
 * page and it was going unused: the author of shadcn/ui endorsing a shadcn/ui
 * block library needs no framing, so it gets none.
 *
 * It is kept well away from the Rauch testimonial slab so the film never plays
 * two quotes in a row, and it is shaped differently on purpose — that one is a
 * card with the quote in the middle, this is frameless with the attribution
 * leading. It lands just before the install beat, which is where a viewer is
 * deciding whether to type the command.
 */
export function QuoteBreak({ life }: { life: number }) {
  return (
    <Break life={life}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Row at={2} from={-22}>
          <div style={{ alignItems: "center", display: "flex", gap: 14 }}>
            <ShadcnMark color={dark.foreground} size={40} />
            <span
              style={{
                color: dark.foreground,
                fontFamily: sans,
                fontSize: 30,
                fontWeight: 500,
              }}
            >
              shadcn
            </span>
            <span
              style={{
                color: dark.mutedForeground,
                fontFamily: sans,
                fontSize: 26,
              }}
            >
              @shadcn
            </span>
          </div>
        </Row>

        <WordWindows
          at={8}
          style={{
            color: dark.foreground,
            fontFamily: heading,
            fontSize: 96,
            fontWeight: 600,
            letterSpacing: "-0.03em",
            marginTop: 26,
            textAlign: "center",
          }}
          text="“Stunning. Amazing job.”"
        />
      </div>
    </Break>
  );
}
