import { WordWindows } from "../motion/WordWindows";
import { heading, sans } from "../fonts";
import { dark } from "../theme";
import { Break } from "./Break";

/**
 * Break — the first question in efferd's FAQ, and its answer. Both verbatim.
 *
 * The only break with two beats inside it: the question arrives quiet and grey
 * in the body face, then the answer lands loud and white in the heading face
 * eight frames later. Every other break makes one move; this one makes a move
 * and a reply, which is why it does not read as another statement card.
 *
 * It is also the only thing in the film that addresses a buying objection, and
 * it is the objection a developer actually has.
 */
export function QuestionBreak({ life }: { life: number }) {
  return (
    <Break life={life}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <WordWindows
          at={2}
          style={{
            color: dark.mutedForeground,
            fontFamily: sans,
            fontSize: 40,
            fontWeight: 400,
          }}
          text="Can I use Efferd for client projects?"
        />
        <WordWindows
          at={12}
          emphasis={{ "Yes,": { color: dark.foreground } }}
          gap={0.24}
          style={{
            color: dark.foreground,
            fontFamily: heading,
            // 70 ran the line to within 65 px of both frame edges; the answer
            // is long and it needs the margin more than it needs the size.
            fontSize: 60,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            textAlign: "center",
          }}
          text="Yes, absolutely. Unlimited personal and client projects."
        />
      </div>
    </Break>
  );
}
