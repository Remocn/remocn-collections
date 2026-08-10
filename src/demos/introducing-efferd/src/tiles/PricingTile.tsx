import { Counter, Row } from "../motion/data";
import { Window, WordWindows } from "../motion/WordWindows";
import { heading, sans } from "../fonts";
import { dark, radius } from "../theme";
import { Icon } from "../ui/icons";
import { Badge, DecorIcon, Muted } from "../ui/primitives";
import { Tile, Wireframe } from "./Tile";

/**
 * `@efferd/pricing-1`. Copy and figures verbatim from `pricing-section.tsx`.
 *
 * The four `DecorIcon` crosshairs pinned half-outside the corners are the point
 * of showing this block: it is the most recognisable thing efferd draws.
 *
 * Prices are the one ramp in the film that must land — a price that never
 * reaches $7.99 is a bug, not a texture. They complete well before the crouch;
 * what bleeds into the exit here is the guarantee line.
 */

function Plan({
  at,
  name,
  blurb,
  price,
  off,
  cta,
  raised,
  primaryCta,
}: {
  at: number;
  name: string;
  blurb: string;
  price: number;
  off: string;
  cta: string;
  raised?: boolean;
  primaryCta?: boolean;
}) {
  return (
    <div
      style={{
        background: raised ? dark.card : "transparent",
        border: raised ? `1px solid ${dark.border}` : "1px solid transparent",
        borderRadius: raised ? radius.md : 0,
        boxShadow: raised ? "0 2px 10px rgba(0,0,0,0.5)" : undefined,
        display: "flex",
        flex: 1,
        flexDirection: "column",
        padding: "30px 32px 28px",
      }}
    >
      <Row at={at}>
        <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between" }}>
          <div
            style={{
              color: dark.foreground,
              fontFamily: sans,
              fontSize: 27,
              fontWeight: 600,
              lineHeight: 1,
            }}
          >
            {name}
          </div>
          <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
            <span
              style={{
                color: dark.mutedForeground,
                fontFamily: sans,
                fontSize: 21,
                textDecoration: "line-through",
              }}
            >
              $8.99
            </span>
            <Badge variant={raised ? "default" : "secondary"}>{off}</Badge>
          </div>
        </div>
        <Muted size={21} style={{ marginTop: 8 }}>
          {blurb}
        </Muted>
      </Row>

      <div style={{ marginTop: "auto" }}>
        <Window
          at={at + 6}
          height={74}
          style={{
            color: dark.mutedForeground,
            fontFamily: sans,
            fontSize: 26,
          }}
        >
          <span
            style={{
              alignItems: "flex-end",
              display: "flex",
              gap: 2,
              height: 74,
            }}
          >
            <span style={{ paddingBottom: 8 }}>$</span>
            <span
              style={{
                color: dark.foreground,
                fontSize: 62,
                fontWeight: 800,
                letterSpacing: "-0.05em",
                lineHeight: 1,
              }}
            >
              <Counter at={at + 8} decimals={2} finish over={30} to={price} />
            </span>
            <span style={{ paddingBottom: 8 }}>/month</span>
          </span>
        </Window>

        <Row at={at + 14} style={{ marginTop: 20 }}>
          <div
            style={{
              alignItems: "center",
              background: primaryCta ? dark.primary : "transparent",
              border: primaryCta ? "none" : `1px solid ${dark.input}`,
              borderRadius: radius.md,
              color: primaryCta ? dark.primaryForeground : dark.foreground,
              display: "flex",
              fontFamily: sans,
              fontSize: 23,
              fontWeight: 500,
              height: 56,
              justifyContent: "center",
            }}
          >
            {cta}
          </div>
        </Row>
      </div>
    </div>
  );
}

export function PricingTile({ life }: { life: number }) {
  return (
    <Tile life={life} wireframe={<Wireframe rows={[[1], [2, 2], [2, 2]]} />}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          padding: "0 120px",
        }}
      >
        <Row at={6} style={{ alignSelf: "center" }}>
          <div
            style={{
              border: `1px solid ${dark.border}`,
              borderRadius: radius.md,
              color: dark.foreground,
              fontFamily: sans,
              fontSize: 20,
              padding: "5px 18px",
            }}
          >
            Pricing
          </div>
        </Row>

        <WordWindows
          style={{
            color: dark.foreground,
            fontFamily: heading,
            fontSize: 48,
            fontWeight: 700,
            letterSpacing: "-0.025em",
            marginTop: 18,
            textAlign: "center",
          }}
          text="Pricing Based on Your Success"
        />

        <Row at={17} style={{ margin: "10px auto 0", maxWidth: 780 }}>
          <Muted size={22} style={{ textAlign: "center" }}>
            We offer a single price for all our services. We believe that pricing is a
            critical component of any successful business.
          </Muted>
        </Row>

        <div
          style={{
            border: `1px solid ${dark.border}`,
            display: "flex",
            marginTop: 32,
            padding: 16,
            position: "relative",
          }}
        >
          <DecorIcon position="top-left" />
          <DecorIcon position="top-right" />
          <DecorIcon position="bottom-left" />
          <DecorIcon position="bottom-right" />

          <Plan
            at={16}
            blurb="Best value for growing businesses!"
            cta="Start Your Journey"
            name="Monthly"
            off="11% off"
            price={7.99}
          />
          <Plan
            at={20}
            blurb="Unlock savings with an annual commitment!"
            cta="Get Started Now"
            name="Yearly"
            off="22% off"
            price={6.99}
            primaryCta
            raised
          />
        </div>

        {/* the line that is deliberately still arriving when the card leaves */}
        <Row at={62} over={30} style={{ alignSelf: "center", marginTop: 20 }}>
          <div
            style={{
              alignItems: "center",
              color: dark.mutedForeground,
              display: "flex",
              fontFamily: sans,
              fontSize: 21,
              gap: 9,
            }}
          >
            <Icon color={dark.mutedForeground} name="shieldCheck" size={22} strokeWidth={1.7} />
            Access to all features with no hidden fees
          </div>
        </Row>
      </div>
    </Tile>
  );
}
