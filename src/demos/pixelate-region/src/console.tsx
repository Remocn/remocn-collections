import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

import { MONO, SANS } from "./fonts";
import {
  AVATAR_LEFT,
  AVATAR_SIZE,
  COL_CREATED,
  COL_KEY,
  COL_NAME,
  COL_STATUS,
  COL_USED,
  CONTENT_TOP,
  EMAIL,
  EMAIL_RIGHT,
  EMAIL_SIZE,
  H,
  HEAD_H,
  KEY_SIZE,
  LIVE_ROW,
  LOG_EVERY,
  LOG_HEAD_H,
  LOG_ROWS,
  LOG_ROW_H,
  LOG_TOP,
  PAD,
  RAIL_W,
  ROWS_TOP,
  ROW_H,
  SECRET,
  TABLE_TOP,
  TITLE_H,
  TOPBAR_H,
} from "./layout";
import { APP, APP_PANEL, DIM, FAINT, INK, LIME, MUTED, RULE, clampOpts } from "./theme";

// ===========================================================================
// THE CONSOLE — the one surface, and the only thing in the film with content.
//
// It is an API keys page, because that is the honest home of the problem:
// an app shows a secret key EXACTLY ONCE, at the moment it is created, and the
// moment it is created is the moment you are most likely to be recording. Row
// one is masked by the app itself. Row two is not, and that is not a mistake
// in the mock — it is why this component exists.
//
// It is also deliberately dense and permanently in motion. A mosaic held over
// a frozen screenshot is a still image of a mosaic; the log has to tick and
// the meter has to travel, or the whole back half of the film reads as a
// paused video. Everything moving here is a pure function of the frame, so a
// distributed render has no seams.
// ===========================================================================

const ROWS = [
  {
    name: "web-frontend",
    key: "sk_live_••••••••••••3f21",
    scope: "read",
    created: "Jan 12",
    used: "4m ago",
  },
  {
    name: "server-prod",
    key: SECRET,
    scope: "write",
    created: "just now",
    used: "",
  },
  {
    name: "ci-runner",
    key: "sk_live_••••••••••••9a04",
    scope: "write",
    created: "Nov 30",
    used: "1h ago",
  },
  {
    name: "analytics",
    key: "sk_live_••••••••••••c7b8",
    scope: "read",
    created: "Oct 02",
    used: "2d ago",
  },
];

const NAV = [
  "Overview",
  "API keys",
  "Usage",
  "Webhooks",
  "Logs",
  "Team",
  "Billing",
  "Settings",
];
const NAV_ACTIVE = 1;

const LOG_PATHS = [
  "/v1/checkout/sessions",
  "/v1/customers",
  "/v1/usage/records",
  "/v1/webhooks/deliver",
  "/v1/keys/verify",
  "/v1/invoices/9f2c",
  "/v1/events",
];
const LOG_METHODS = ["POST", "GET", "POST", "POST", "GET", "GET", "GET"];
const LOG_CODES = [200, 200, 201, 200, 200, 204, 200, 200, 429, 200];

/** Deterministic per-row noise. No `Math.random` anywhere in a Remotion tree. */
const hash = (i: number): number => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A travelling wave for the usage meter — two incommensurate harmonics, so the
 * pattern does not visibly repeat inside the film. Deliberately not a pulse:
 * the shape moves sideways through the bars, the bars do not breathe in place.
 */
const level = (i: number, t: number): number =>
  Math.min(
    1,
    Math.max(
      0.08,
      0.44 + 0.31 * Math.sin(i * 0.7 + t * 0.07) + 0.18 * Math.sin(i * 1.9 - t * 0.11),
    ),
  );

const mono = (size: number, color: string): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  fontWeight: 400,
  color,
});
const sans = (size: number, color: string, weight = 400): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  color,
});

const Cell: React.FC<{
  left: number;
  top: number;
  height: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ left, top, height, style, children }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      height,
      display: "flex",
      alignItems: "center",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Console: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeIn = interpolate(frame, [0, 14], [0, 1], clampOpts);
  const bodyIn = interpolate(frame, [6, 24], [0, 1], clampOpts);
  const dataIn = interpolate(frame, [14, 34], [0, 1], clampOpts);

  const logHead = Math.floor(frame / LOG_EVERY);
  const requests = 128409 + logHead * 7 + Math.floor(frame / 3);
  const lastUsed = `${1 + Math.floor(frame / 30)}s ago`;

  return (
    // AbsoluteFill, not a bare `inset: 0` div: this element is what
    // `captureElementImage` is handed, and inside an html-in-canvas subtree an
    // `inset: 0` div resolves to a zero-sized box — the capture comes back
    // fully transparent and the console renders as nothing, silently.
    <AbsoluteFill style={{ background: APP, display: "block", overflow: "hidden" }}>
      {/* ---- top bar --------------------------------------------------- */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: TOPBAR_H,
          borderBottom: `1px solid ${RULE}`,
          opacity: chromeIn,
        }}
      >
        <Cell left={PAD} top={0} height={TOPBAR_H} style={{ gap: 13 }}>
          <div style={{ width: 13, height: 13, borderRadius: 3, background: LIME }} />
          <span style={sans(21, INK, 500)}>Acme</span>
          <span style={sans(21, DIM)}>/</span>
          <span style={sans(21, MUTED)}>Production</span>
        </Cell>

        <div
          style={{
            position: "absolute",
            left: 640,
            top: 15,
            width: 380,
            height: 36,
            borderRadius: 7,
            border: `1px solid ${RULE}`,
            background: APP_PANEL,
            display: "flex",
            alignItems: "center",
            paddingLeft: 14,
            gap: 10,
          }}
        >
          <div
            style={{ width: 12, height: 12, borderRadius: 12, border: `1.5px solid ${DIM}` }}
          />
          <span style={sans(18, DIM)}>Search…</span>
        </div>

        {/* The account email — the film's second region, and nowhere near the
            first one. Its box is `emailRect()`, measured off this string. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: EMAIL_RIGHT,
            top: 0,
            height: TOPBAR_H,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <span style={mono(EMAIL_SIZE, MUTED)}>{EMAIL}</span>
        </div>
        {/* The avatar carries initials rather than being a blank disc. A
            mosaic over flat grey is invisible — the region has to have
            something in it to destroy, and an account's face is as
            identifying as the address beside it, which is why `emailRect()`
            covers the pair as one box. */}
        <div
          style={{
            position: "absolute",
            left: AVATAR_LEFT,
            top: (TOPBAR_H - AVATAR_SIZE) / 2,
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            borderRadius: AVATAR_SIZE,
            background: "rgba(242,242,242,0.14)",
            border: `1px solid ${RULE}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={sans(16, INK, 500)}>OA</span>
        </div>
      </div>

      {/* ---- left rail --------------------------------------------------- */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: TOPBAR_H,
          width: RAIL_W,
          height: H - TOPBAR_H,
          borderRight: `1px solid ${RULE}`,
          opacity: chromeIn,
        }}
      >
        {NAV.map((item, i) => {
          const active = i === NAV_ACTIVE;
          return (
            <div
              key={item}
              style={{
                position: "absolute",
                left: 16,
                right: 16,
                top: 26 + i * 46,
                height: 40,
                borderRadius: 7,
                background: active ? "rgba(242,242,242,0.06)" : "transparent",
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingLeft: 14,
              }}
            >
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 7,
                  background: active ? LIME : "rgba(242,242,242,0.2)",
                }}
              />
              <span style={sans(19, active ? INK : MUTED, active ? 500 : 400)}>
                {item}
              </span>
            </div>
          );
        })}

        {/* Pinned to the foot of the rail, the way a real one pins usage. A
            number that moves and a wave that travels, so the rail is never a
            static column beside a moving table. */}
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 56 }}>
          <div style={sans(17, FAINT)}>Requests today</div>
          <div
            style={{
              ...sans(34, INK, 500),
              fontVariantNumeric: "tabular-nums",
              marginTop: 8,
            }}
          >
            {requests.toLocaleString("en-US")}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 4,
              height: 62,
              marginTop: 18,
            }}
          >
            {Array.from({ length: 20 }, (_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${level(i, frame) * dataIn * 100}%`,
                  borderRadius: 2,
                  background: i === 13 ? LIME : "rgba(242,242,242,0.18)",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ---- page title + action ----------------------------------------- */}
      <Cell left={COL_NAME} top={CONTENT_TOP} height={TITLE_H} style={{ opacity: bodyIn }}>
        <span style={sans(38, INK, 500)}>API keys</span>
      </Cell>
      <div
        style={{
          position: "absolute",
          right: PAD,
          top: CONTENT_TOP + 6,
          height: 44,
          borderRadius: 8,
          border: `1px solid ${RULE}`,
          background: APP_PANEL,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          opacity: bodyIn,
        }}
      >
        <span style={sans(19, MUTED)}>Create key</span>
      </div>

      {/* ---- the key table ------------------------------------------------ */}
      <div
        style={{
          position: "absolute",
          left: COL_NAME,
          right: PAD,
          top: TABLE_TOP + HEAD_H - 1,
          height: 1,
          background: RULE,
          opacity: bodyIn,
        }}
      />
      {(
        [
          [COL_NAME, "Name"],
          [COL_KEY, "Secret key"],
          [COL_CREATED, "Created"],
          [COL_USED, "Last used"],
          [COL_STATUS, "Scope"],
        ] as const
      ).map(([x, label]) => (
        <Cell key={label} left={x} top={TABLE_TOP} height={HEAD_H} style={{ opacity: bodyIn }}>
          <span style={sans(17, FAINT)}>{label}</span>
        </Cell>
      ))}

      {ROWS.map((row, i) => {
        const top = ROWS_TOP + i * ROW_H;
        const live = i === LIVE_ROW;
        return (
          <div key={row.name}>
            <div
              style={{
                position: "absolute",
                left: COL_NAME,
                right: PAD,
                top: top + ROW_H - 1,
                height: 1,
                background: RULE,
                opacity: bodyIn,
              }}
            />
            <Cell left={COL_NAME} top={top} height={ROW_H} style={{ opacity: bodyIn }}>
              <span style={sans(23, live ? INK : MUTED, live ? 500 : 400)}>{row.name}</span>
            </Cell>
            <Cell left={COL_KEY} top={top} height={ROW_H} style={{ opacity: bodyIn }}>
              {/* The live key is the brightest thing on the screen from the
                  first frame — it is what the whole film is about, and the eye
                  should already be on it before anything is drawn over it. */}
              <span style={mono(KEY_SIZE, live ? INK : DIM)}>{row.key}</span>
            </Cell>
            <Cell left={COL_CREATED} top={top} height={ROW_H} style={{ opacity: bodyIn }}>
              <span style={sans(20, live ? MUTED : FAINT)}>{row.created}</span>
            </Cell>
            <Cell left={COL_USED} top={top} height={ROW_H} style={{ opacity: bodyIn }}>
              <span style={{ ...sans(20, FAINT), fontVariantNumeric: "tabular-nums" }}>
                {live ? lastUsed : row.used}
              </span>
            </Cell>
            <Cell left={COL_STATUS} top={top} height={ROW_H} style={{ opacity: bodyIn }}>
              <span style={sans(19, FAINT)}>{row.scope}</span>
            </Cell>
          </div>
        );
      })}

      {/* ---- the requests log ---------------------------------------------
          A step function. Logs jump by a whole row; they never glide. */}
      <Cell left={COL_NAME} top={LOG_TOP} height={LOG_HEAD_H} style={{ opacity: bodyIn }}>
        <span style={sans(19, MUTED, 500)}>Recent requests</span>
      </Cell>
      <div
        style={{
          position: "absolute",
          left: COL_NAME,
          right: PAD,
          top: LOG_TOP + LOG_HEAD_H - 1,
          height: 1,
          background: RULE,
          opacity: bodyIn,
        }}
      />
      {Array.from({ length: LOG_ROWS }, (_, r) => {
        const idx = logHead - r;
        if (idx < 0) return null;
        const at = ((idx % 7) + 7) % 7;
        const code = LOG_CODES[(((idx * 3) % 10) + 10) % 10];
        const ms = 12 + Math.floor(hash(idx) * 240);
        const top = LOG_TOP + LOG_HEAD_H + r * LOG_ROW_H;
        const alpha = dataIn * (r === 0 ? 1 : 0.72);
        return (
          <div key={idx}>
            <Cell left={COL_NAME} top={top} height={LOG_ROW_H} style={{ gap: 18, opacity: alpha }}>
              <span style={{ ...mono(18, FAINT), width: 66 }}>{LOG_METHODS[at]}</span>
              <span style={mono(18, r === 0 ? MUTED : FAINT)}>{LOG_PATHS[at]}</span>
            </Cell>
            <Cell left={COL_CREATED} top={top} height={LOG_ROW_H} style={{ gap: 28, opacity: alpha }}>
              <span
                style={{
                  ...mono(18, code >= 400 ? MUTED : FAINT),
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {code}
              </span>
              <span style={{ ...mono(18, FAINT), fontVariantNumeric: "tabular-nums" }}>
                {String(ms).padStart(3, " ")} ms
              </span>
            </Cell>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
