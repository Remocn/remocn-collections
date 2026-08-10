import { Row } from "../motion/data";
import { WordWindows } from "../motion/WordWindows";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break — one line, alone, and nothing else on screen.
 *
 * From efferd's wall of love (@Spacing_Whale). It is the best line on that
 * page: it rhymes, it is four words, and it says who the product is for faster
 * than any sentence efferd wrote about itself.
 *
 * This is deliberately the sparsest frame in the film. Everything either side
 * of it is dense — a dashboard, a pricing table — and a beat with almost no
 * pixels in it is worth more after three seconds of UI than another statement
 * would be.
 */
export function OneLinerBreak({ life }: { life: number }) {
  return (
    <Break life={life}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <WordWindows
          at={2}
          style={{
            color: dark.foreground,
            fontFamily: heading,
            fontSize: 88,
            fontWeight: 600,
            letterSpacing: "-0.03em",
          }}
          text="efferd, for shadcn nerd."
        />
        <Row at={16} from={-18} over={18} style={{ marginTop: 26 }}>
          <div
            style={{
              color: dark.mutedForeground,
              fontFamily: sans,
              fontSize: 24,
            }}
          >
            @Spacing_Whale
          </div>
        </Row>
      </div>
    </Break>
  );
}
