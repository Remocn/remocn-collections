import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { slideInStyle, slideOutStyle } from "@/components/remocn/slide-swap";

import {
  CLAMP,
  GREEN,
  MONO,
  PURE_WHITE,
  SANS,
  TIGHT,
  TIGHTER,
  UI_BORDER,
  UI_FG,
  UI_MUTED,
  UI_MUTED_FG,
} from "./theme";
import { EXPO, SETTLE, fadeIn, travel } from "./motion";
import {
  HatchedArea,
  MarchingStripes,
  StatusLine,
  badge,
  counter,
  panel,
  wellStyle,
} from "./console";

/**
 * ===========================================================================
 * The five core primitives
 * ===========================================================================
 *
 * Each primitive gets the frame to itself, split into two focal points: the
 * claim on the left, and on the right a miniature of the thing being claimed.
 *
 * ---------------------------------------------------------------------------
 * One surface, five views
 * ---------------------------------------------------------------------------
 * The first pass drew each card to look like the product it was showing: the
 * auth card was a white Better Auth form, the log pane was a blacker black
 * than the others, the rest were somewhere in between. Individually each was
 * defensible; in sequence they read as five screenshots pasted from five
 * different places, and the through-line — that all of this is ONE backend —
 * was contradicted by the art direction on every cut.
 *
 * So there is now exactly one card system, and it is Neon's:
 *
 *   surface   UI_CARD  #18191b   the site's `gray-new-10` panel fill
 *   border    UI_BORDER  #303236   the site's `border-gray-new-20` hairline
 *   well      INK_08  #131415   `gray-new-8`, the recessed fill for code,
 *                               logs and inputs — one step DOWN from the
 *                               surface, never a different black
 *   ink       PURE_WHITE / UI_MUTED_FG / UI_MUTED_FG, in that order of importance
 *   accent    GREEN, and only for state: a live dot, a value that matters
 *
 * Every card opens with the same header — a status dot, the resource's real
 * name, and its meta on the right — so the five read as five panes of one
 * console rather than five products.
 *
 * The Better Auth card is the one that changed most. Recolouring somebody
 * else's product into your palette is normally the wrong instinct, but this is
 * *Managed* Better Auth — Neon runs it, it lives in a `neon_auth` schema in
 * your Neon database, and you administer it in Neon's console. Showing it on
 * Neon's surface is not a recolour, it is the correct context. The BETTER-AUTH
 * wordmark stays as itself so the partnership is still legible.
 *
 * Swapping between them uses remocn's slide-swap grammar: the outgoing pair is
 * shoved out on an accelerating power curve while the incoming one springs in
 * from its own axis — copy rises on Y, the card slides on X, so the two halves
 * of the frame never move as one slab.
 */

const CARD_W = 560;
const CARD_H = 320;
const HEADER_H = 46;

const cardShell: React.CSSProperties = {
  ...panel,
  width: CARD_W,
  height: CARD_H,
  overflow: "hidden",
  position: "relative",
};

/** the recessed fill — one step down from the surface, never a new black */
const well = wellStyle;

/**
 * The header every card wears — Neon's own ComputeStatus line rather than a
 * title with a dot glued to it: a square status square, the state word, then
 * fenced meta segments. `name` is the real resource identifier from their
 * docs, so the five headers read like a console sidebar.
 */
const CardHead: React.FC<{
  name: string;
  segments: string[];
  local: number;
  status?: "active" | "scaling" | "sleeping";
}> = ({ name, segments, local, status = "active" }) => (
  <div
    style={{
      height: HEADER_H,
      borderBottom: `1px solid ${UI_BORDER}`,
      display: "flex",
      alignItems: "center",
      padding: "0 20px",
    }}
  >
    <StatusLine
      local={local}
      status={status}
      state={name}
      segments={segments}
    />
  </div>
);

const Body: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div style={{ padding: "20px 22px", height: CARD_H - HEADER_H, ...style }}>
    {children}
  </div>
);

// ---------------------------------------------------------------------------
// 1 — Postgres Database
// ---------------------------------------------------------------------------

/**
 * Not a chart. Scene 6 already spends 178 frames arguing autoscaling with a
 * full-width plot; a thumbnail of the same argument here would be the film
 * repeating itself at 01/05. This shows what you actually get when the
 * database is serverless — a pooled connection string that is just Postgres.
 *
 * The string is Neon's own canonical example from
 * neon.com/docs/connect/connect-from-any-app: the `ep-` compute id, the
 * `-pooler` suffix marking the pooled endpoint, the real region host, and the
 * `neondb` default database.
 */
const ConnectionCard: React.FC<{ local: number }> = ({ local }) => {
  const LINE = "postgresql://alex@ep-cool-darkness-a1b2c3d4";
  const LINE2 = "  -pooler.us-east-2.aws.neon.tech/neondb";
  const chars = Math.round(
    interpolate(local, [10, 46], [0, LINE.length + LINE2.length], CLAMP),
  );

  /**
   * Active connections over the window. Deterministic, and shaped so the
   * card shows the one thing a serverless Postgres does that a provisioned
   * one cannot: fall to nothing and come straight back.
   */
  const SERIES = [
    0.22, 0.3, 0.26, 0.44, 0.38, 0.52, 0.47, 0.66, 0.58, 0.74, 0.62, 0.5,
    0.34, 0.18, 0.06, 0.02, 0.02, 0.24, 0.55, 0.78, 0.7, 0.83,
  ];

  return (
    <div style={cardShell}>
      <CardHead
        name="neondb"
        segments={["0.25\u20134 CU", "us-east-2"]}
        local={local}
      />
      <Body>
        <div
          style={{
            ...well,
            padding: "14px 16px",
            fontFamily: MONO,
            fontSize: 15,
            lineHeight: 1.65,
            letterSpacing: TIGHT,
            whiteSpace: "pre",
            opacity: fadeIn(local, 8, 9),
          }}
        >
          {/* two explicit lines rather than one wrapping run: letting it
              reflow mid-type left a ragged gap where the break landed */}
          <div style={{ color: GREEN }}>
            {LINE.slice(0, Math.min(chars, LINE.length))}
          </div>
          <div style={{ color: UI_MUTED_FG }}>
            {chars > LINE.length ? LINE2.slice(0, chars - LINE.length) : " "}
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            opacity: fadeIn(local, 34, 10),
          }}
        >
          <span
            style={{
              fontFamily: SANS,
              fontSize: 14,
              color: UI_MUTED_FG,
              letterSpacing: TIGHT,
            }}
          >
            Active connections
          </span>
          <span
            style={{
              fontFamily: SANS,
              fontSize: 26,
              fontWeight: 500,
              color: UI_FG,
              letterSpacing: TIGHTER,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {Math.round(counter(local, 36, 24) * 1284).toLocaleString("en-US")}
          </span>
        </div>

        {/* Neon's own chart language: gradient area + 8px vertical hatch +
            an feTurbulence plate. The stripes are the recognisable part. */}
        <div style={{ marginTop: 10, opacity: fadeIn(local, 38, 10) }}>
          <HatchedArea
            width={CARD_W - 44}
            height={72}
            values={SERIES}
            progress={counter(local, 36, 30)}
          />
        </div>

        <div style={{ marginTop: 12, display: "flex", gap: 7 }}>
          {["scales to zero", "10,000 pooled"].map((b, i) => (
            <span
              key={b}
              style={{
                ...badge(i === 0),
                opacity: fadeIn(local, 62 + i * 5, 10),
              }}
            >
              {b}
            </span>
          ))}
        </div>
      </Body>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2 — Managed Better Auth
// ---------------------------------------------------------------------------

const AuthCard: React.FC<{ local: number }> = ({ local }) => {
  const field = (label: string, value: string, i: number) => {
    const at = 18 + i * 12;
    const chars = Math.round(
      interpolate(local, [at + 6, at + 24], [0, value.length], CLAMP),
    );
    return (
      <div
        style={{
          opacity: fadeIn(local, at, 9),
          transform: `translateY(${travel(local, at, 12, 22)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: 13,
            color: UI_MUTED_FG,
            marginBottom: 6,
            letterSpacing: TIGHT,
          }}
        >
          {label}
        </div>
        <div
          style={{
            ...well,
            height: 38,
            display: "flex",
            alignItems: "center",
            padding: "0 13px",
            fontFamily: MONO,
            fontSize: 14,
            color: UI_MUTED_FG,
            letterSpacing: TIGHT,
          }}
        >
          {value.slice(0, chars)}
        </div>
      </div>
    );
  };

  return (
    <div style={cardShell}>
      {/* the schema the users actually land in, which is the whole claim */}
      <CardHead
        name="neon_auth"
        segments={["better-auth", "branch: main"]}
        local={local}
      />
      <Body style={{ display: "grid", gap: 13, alignContent: "start" }}>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 21,
            fontWeight: 500,
            color: PURE_WHITE,
            letterSpacing: TIGHTER,
            opacity: fadeIn(local, 8, 9),
          }}
        >
          Sign Up
        </div>
        {field("Email", "youremail@acme.com", 0)}
        {field("Password", "••••••••••", 1)}
        {/* Neon's real primary button: a white `rounded-full` pill */}
        <div
          style={{
            height: 38,
            borderRadius: 999,
            background: PURE_WHITE,
            color: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SANS,
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: TIGHT,
            marginTop: 3,
            opacity: fadeIn(local, 50, 10),
            transform: `scale(${interpolate(local, [50, 74], [0.94, 1], {
              ...CLAMP,
              easing: SETTLE,
            })})`,
          }}
        >
          Create account
        </div>
      </Body>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3 — Functions
// ---------------------------------------------------------------------------

/**
 * The severity/format is Neon's real log shape from
 * neon.com/docs/compute/functions/logs — `INFO invoke begin` / `INFO invoke
 * end` are verbatim platform lines. The timestamps make the actual claim
 * visible: begin at 19:31, end at 19:38. Six and a half minutes in one
 * invocation is "long-running, without timeouts" stated as evidence rather
 * than as an adjective.
 */
const LOG: [string, string, string][] = [
  ["19:31:43", "INFO", "invoke begin"],
  ["19:33:02", "INFO", "db.query(products)"],
  ["19:36:55", "INFO", "batch 48 / 48"],
  ["19:38:12", "INFO", "invoke end"],
];

const FunctionsCard: React.FC<{ local: number }> = ({ local }) => (
  <div style={cardShell}>
    {/* `hello` is the slug Neon's own functions quickstart deploys */}
    <CardHead
      name="hello"
      segments={["nodejs24", "2048 MiB", "no timeout"]}
      local={local}
    />
    <Body>
      <div style={{ ...well, padding: "14px 16px" }}>
        <div style={{ display: "grid", gap: 12 }}>
          {LOG.map(([t, lvl, msg], i) => {
            const at = 14 + i * 14;
            const done = i === LOG.length - 1;
            return (
              <div
                key={t + msg}
                style={{
                  display: "flex",
                  gap: 14,
                  fontFamily: MONO,
                  fontSize: 14,
                  letterSpacing: TIGHT,
                  opacity: fadeIn(local, at, 7),
                  transform: `translateY(${travel(local, at, 8, 18)}px)`,
                }}
              >
                <span style={{ color: UI_MUTED_FG }}>{t}</span>
                <span style={{ color: UI_MUTED_FG }}>{lvl}</span>
                <span style={{ color: done ? GREEN : UI_MUTED_FG }}>{msg}</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* work in flight, shown as direction rather than as a fake percentage —
          `neon-stripe-march` is Neon's own answer to a spinner */}
      <div
        style={{
          marginTop: 14,
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: fadeIn(local, 44, 10),
        }}
      >
        <MarchingStripes width={300} height={5} fill={1} opacity={0.85} />
        <span
          style={{
            fontFamily: MONO,
            fontSize: 13,
            color: UI_MUTED_FG,
            letterSpacing: TIGHT,
          }}
        >
          6m 29s elapsed
        </span>
      </div>
    </Body>
  </div>
);

// ---------------------------------------------------------------------------
// 4 — Object Storage
// ---------------------------------------------------------------------------

const FILES = ["/avatar.png", "/product-img.webp"];

const StorageCard: React.FC<{ local: number }> = ({ local }) => {
  const spine = interpolate(local, [14, 54], [0, 1], { ...CLAMP, easing: EXPO });
  return (
    <div style={cardShell}>
      {/* `attachments` is the bucket Neon's own backend overview declares */}
      <CardHead
        name="attachments"
        segments={["s3-compatible", "branch: main"]}
        local={local}
      />
      <Body
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 22,
        }}
      >
        <div
          style={{
            ...badge(),
            padding: "5px 14px",
            fontSize: 14,
            color: UI_FG,
            background: UI_MUTED,
            opacity: fadeIn(local, 4, 9),
            transform: `scale(${interpolate(local, [4, 28], [0.9, 1], {
              ...CLAMP,
              easing: EXPO,
            })})`,
          }}
        >
          main
        </div>

        <div style={{ position: "relative", width: 2, flex: 1, marginTop: 6 }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 2,
              height: `${spine * 100}%`,
              // a hairline in UI_BORDER on UI_CARD is invisible; the branch the
              // files hang off has to actually read
              background: `linear-gradient(to bottom, ${GREEN}88, ${GREEN}22)`,
            }}
          />
          {FILES.map((f, i) => {
            const at = 24 + i * 16;
            return (
              <div
                key={f}
                style={{
                  position: "absolute",
                  top: 46 + i * 66,
                  left: 0,
                  transform: `translateX(-50%) translateY(${travel(local, at, 10, 22)}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  ...badge(),
                  fontSize: 13.5,
                  background: UI_MUTED,
                  opacity: fadeIn(local, at, 9),
                }}
              >
                <span style={{ color: GREEN }}>▢</span>
                {f}
              </div>
            );
          })}
        </div>
      </Body>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 — AI Gateway
// ---------------------------------------------------------------------------

const ROUTES = [
  { m: "POST", p: "/v1/chat/completions", at: 8 },
  { m: "POST", p: "/v1/embeddings", at: 22 },
  { m: "POST", p: "/v1/responses", at: 34 },
];

const MODELS = ["gpt-5-mini", "gemini-3-pro", "llama-4-maverick"];

const GatewayCard: React.FC<{ local: number }> = ({ local }) => (
  <div style={cardShell}>
    {/* the one amber in the film: the gateway is the thing under load */}
    <CardHead
      name="ai-gateway"
      status="scaling"
      segments={["200k TPM", "23 models"]}
      local={local}
    />
    <Body style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {ROUTES.map((r, i) => (
        <div
          key={r.p}
          style={{
            ...well,
            display: "flex",
            alignItems: "center",
            gap: 13,
            padding: "12px 15px",
            fontFamily: MONO,
            fontSize: 15,
            letterSpacing: TIGHT,
            opacity: fadeIn(local, r.at, 9),
            transform: `translateY(${travel(local, r.at, 14, 24)}px)`,
          }}
        >
          <span style={{ color: UI_MUTED_FG }}>{r.m}</span>
          <span style={{ color: i === 0 ? PURE_WHITE : UI_MUTED_FG }}>{r.p}</span>
        </div>
      ))}
      {/* real ids from neon.com/models.json, all behind the one endpoint */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 2 }}>
        {MODELS.map((m, i) => (
          <span
            key={m}
            style={{ ...badge(), opacity: fadeIn(local, 46 + i * 5, 10) }}
          >
            {m}
          </span>
        ))}
      </div>
    </Body>
  </div>
);

// ---------------------------------------------------------------------------

type Primitive = {
  lead: string;
  rest: string;
  card: React.FC<{ local: number }>;
};

export const PRIMITIVES: Primitive[] = [
  {
    lead: "Postgres Database.",
    rest: "Serverless Postgres that scales and branches with your app.",
    card: ConnectionCard,
  },
  {
    lead: "Managed Better Auth.",
    rest: "Authentication with users and sessions stored in Postgres.",
    card: AuthCard,
  },
  {
    lead: "Functions.",
    rest: "Long-running, without timeouts, and closer to your database.",
    card: FunctionsCard,
  },
  {
    lead: "Object Storage.",
    rest: "S3-compatible blob storage that branches with your projects.",
    card: StorageCard,
  },
  {
    lead: "AI Gateway.",
    rest: "All models, one API, one bill. Powered by Databricks.",
    card: GatewayCard,
  },
];

/** frames each primitive holds the frame */
export const PRIM_SLOT = 62;
export const PRIMITIVES_DURATION = PRIMITIVES.length * PRIM_SLOT;

const PAD = 78;

export const PrimitivesScene: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = Math.min(
    PRIMITIVES.length - 1,
    Math.max(0, Math.floor(local / PRIM_SLOT)),
  );
  const slotLocal = local - idx * PRIM_SLOT;
  const p = PRIMITIVES[idx];
  const Card = p.card;

  const exitE = slotLocal - (PRIM_SLOT - 20);
  const copyStyle: React.CSSProperties = {
    ...slideInStyle(slotLocal, 720, fps, { inDistance: 0.07, inFadeFrames: 12 }, "y"),
    ...slideOutStyle(exitE, 720, { outFrames: 20, outDistance: 0.05 }, "y"),
  };
  const cardStyle: React.CSSProperties = {
    ...slideInStyle(slotLocal, 1280, fps, { inDistance: 0.16, inFadeFrames: 14 }, "x"),
    ...slideOutStyle(exitE, 1280, { outFrames: 20, outDistance: 0.06 }, "x"),
  };

  return (
    <>
      {/* left: the claim */}
      <div
        style={{
          position: "absolute",
          left: PAD,
          top: 244,
          width: 470,
          ...copyStyle,
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 15,
            color: GREEN,
            letterSpacing: TIGHT,
            marginBottom: 22,
          }}
        >
          {String(idx + 1).padStart(2, "0")} / 0{PRIMITIVES.length}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 40,
            fontWeight: 400,
            lineHeight: 1.14,
            letterSpacing: TIGHTER,
            color: PURE_WHITE,
          }}
        >
          {p.lead}
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: SANS,
            fontSize: 22,
            lineHeight: 1.45,
            letterSpacing: TIGHT,
            color: UI_MUTED_FG,
          }}
        >
          {p.rest}
        </div>
      </div>

      {/* right: the thing itself */}
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 214,
          ...cardStyle,
        }}
      >
        {/* the card's own clock restarts with its slot */}
        <Card local={slotLocal} />
      </div>
    </>
  );
};
