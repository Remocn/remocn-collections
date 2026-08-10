import { useTileClock } from "../motion/tile-clock";
import { Row } from "../motion/data";
import { WordWindows } from "../motion/WordWindows";
import { EfferdLockup } from "../brand/Logo";
import { GithubMark, GoogleMark } from "../brand/marks";
import { sans } from "../fonts";
import { dark } from "../theme";
import { Button, Muted } from "../ui/primitives";
import { Tile, Wireframe } from "./Tile";

/**
 * `@efferd/auth-1`. Copy verbatim from `registry/blocks/auth/1/index.tsx`,
 * including the particle field, which is what the block actually ships
 * (`<Particles color="#666666" quantity={120} />`).
 */

/** Deterministic stand-in for the block's particle field. */
const PARTICLES = Array.from({ length: 120 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  const c = Math.sin(i * 4.1414) * 9876.54321;
  return {
    drift: (c - Math.floor(c)) * 2 - 1,
    r: 1 + (c - Math.floor(c)) * 1.6,
    x: (a - Math.floor(a)) * 100,
    y: (b - Math.floor(b)) * 100,
  };
});

function ParticleField() {
  const { f } = useTileClock();
  return (
    <div style={{ inset: 0, position: "absolute" }}>
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          style={{
            background: "#666666",
            borderRadius: "50%",
            height: p.r,
            left: `${p.x}%`,
            opacity: 0.5 + 0.5 * Math.sin(f * 0.06 + i),
            position: "absolute",
            top: `${p.y}%`,
            transform: `translateY(${p.drift * f * 0.35}px)`,
            width: p.r,
          }}
        />
      ))}
    </div>
  );
}

export function AuthTile({ life }: { life: number }) {
  return (
    <Tile life={life} wireframe={<Wireframe rows={[[1], [3, 1], [1], [1]]} />}>
      <ParticleField />
      <div
        style={{
          alignItems: "center",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 640 }}>
          <Row at={6} from={-22}>
            <EfferdLockup color={dark.foreground} height={34} />
          </Row>

          <div>
            <WordWindows
              style={{
                color: dark.foreground,
                fontFamily: sans,
                fontSize: 50,
                fontWeight: 700,
                letterSpacing: "0.02em",
              }}
              text="Sign In or Join Now!"
            />
            <Row at={15}>
              <Muted size={26} style={{ marginTop: 6 }}>
                login or create your efferd account.
              </Muted>
            </Row>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Row at={20}>
              <Button full>
                <GoogleMark color={dark.primaryForeground} size={22} />
                <span style={{ marginLeft: 10 }}>Continue with Google</span>
              </Button>
            </Row>
            <Row at={25}>
              <Button full>
                <GithubMark color={dark.primaryForeground} size={22} />
                <span style={{ marginLeft: 10 }}>Continue with GitHub</span>
              </Button>
            </Row>
          </div>

          <Row at={32} over={26}>
            <Muted size={20} style={{ marginTop: 10 }}>
              By clicking continue, you agree to our{" "}
              <span style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
                Terms of Service
              </span>{" "}
              and{" "}
              <span style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
                Privacy Policy
              </span>
              .
            </Muted>
          </Row>
        </div>
      </div>
    </Tile>
  );
}
