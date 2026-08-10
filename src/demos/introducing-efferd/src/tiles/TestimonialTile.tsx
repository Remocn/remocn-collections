import { Row } from "../motion/data";
import { easeOut, progress } from "../motion/ease";
import { WordWindows } from "../motion/WordWindows";
import { VercelMark } from "../brand/marks";
import { sans } from "../fonts";
import { dark } from "../theme";
import { Tile, Wireframe } from "./Tile";

/**
 * `@efferd/testimonials-1`. Quote, attribution and the Vercel lockup verbatim
 * from `testimonials-section.tsx`.
 *
 * The block loads the real avatar from `github.com/rauchg.png`; a standalone
 * project inside the parent repo must not reach for remote images, so this
 * renders the `AvatarFallback` the block itself declares — `GR`.
 */
export function TestimonialTile({ life }: { life: number }) {
  return (
    <Tile life={life} wireframe={<Wireframe rows={[[1], [3], [2]]} />}>
      {({ f }) => {
        const rule = easeOut(progress(f, 28, 52));
        // still rising when the crouch starts
        const avatar = easeOut(progress(f, 38, 78));

        return (
          <div
            style={{
              alignItems: "center",
              display: "flex",
              flexDirection: "column",
              height: "100%",
              justifyContent: "center",
              padding: "0 190px",
            }}
          >
            <Row at={6} from={-24}>
              <div style={{ alignItems: "center", display: "flex", gap: 10 }}>
                <VercelMark color={dark.foreground} size={34} />
                <span
                  style={{
                    color: dark.foreground,
                    fontFamily: sans,
                    fontSize: 30,
                    fontWeight: 500,
                  }}
                >
                  Vercel
                </span>
              </div>
            </Row>

            <WordWindows
              emphasis={{ "“Efferd": { fontWeight: 500 } }}
              gap={0.26}
              style={{
                color: dark.foreground,
                fontFamily: sans,
                fontSize: 54,
                fontWeight: 400,
                letterSpacing: "-0.025em",
                marginTop: 40,
                textAlign: "center",
              }}
              text="“Efferd is why I still have hair. No more worrying about UI blocks.”"
            />

            {/* their rule, masked to transparent at both ends */}
            <div
              style={{
                background:
                  "linear-gradient(to right, transparent, rgba(255,255,255,0.11), transparent)",
                height: 1,
                marginTop: 38,
                transform: `scaleX(${rule})`,
                width: 520,
              }}
            />

            <Row at={33} style={{ marginTop: 30, textAlign: "center" }}>
              <div
                style={{
                  color: dark.foreground,
                  fontFamily: sans,
                  fontSize: 30,
                  fontWeight: 500,
                }}
              >
                Guillermo Rauch
              </div>
              <div
                style={{
                  color: dark.mutedForeground,
                  fontFamily: sans,
                  fontSize: 26,
                  marginTop: 4,
                }}
              >
                CEO, Vercel
              </div>
            </Row>

            <div
              style={{
                alignItems: "center",
                border: `1px solid ${dark.border}`,
                borderRadius: "50%",
                color: dark.foreground,
                display: "flex",
                fontFamily: sans,
                fontSize: 24,
                height: 74,
                justifyContent: "center",
                marginTop: 28,
                opacity: avatar,
                transform: `scale(${0.86 + 0.14 * avatar})`,
                width: 74,
                willChange: "transform",
              }}
            >
              GR
            </div>
          </div>
        );
      }}
    </Tile>
  );
}
