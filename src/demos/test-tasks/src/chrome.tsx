import React from "react";
import { Easing, interpolate, spring } from "remotion";

import {
  AMBER,
  APP_BG,
  BORDER,
  CYAN,
  FAINT,
  GREEN,
  HEADING,
  INK,
  INPUT_BG,
  INPUT_BORDER,
  MONO,
  MUTED,
  MUTED_SURFACE,
  PRIMARY,
  PRIMARY_INK,
  R_2XL,
  R_3XL,
  R_4XL,
  R_LG,
  RED,
  SANS,
  SURFACE,
  clampOpts,
} from "./theme";

// ---------------------------------------------------------------------------
// Window geometry. The real app is a ResizablePanelGroup with a 240px
// projects rail and chat/preview at 46%/36%; these are those proportions at
// the size the window sits on a 1280x720 stage.
// ---------------------------------------------------------------------------
export const WIN_W = 1160;
export const WIN_H = 628;
export const TITLEBAR_H = 44; // h-11
export const PANE_HEADER_H = 40; // h-10
export const RAIL_W = 236;
export const CHAT_W = 520;
/** the two 1px pane handles between the three panes */
export const DIVIDER_W = 1;
export const PREVIEW_W = WIN_W - RAIL_W - CHAT_W - DIVIDER_W * 2; // 402

/**
 * Where the preview pane's video stage sits inside the window.
 *
 * This rect is what the seamless-zoom dives into, so it has to be exact to
 * the pixel: the two 1px pane handles and the border-box header heights are
 * all counted. A 2px error here reads as a visible double image at the
 * crossover.
 */
/**
 * The stage rect for a VERTICAL project — the one this film dives into.
 *
 * The helper below it is 16:9 and width-constrained; a 9:16 project is
 * height-constrained instead, so it needs its own variant rather than a reuse.
 * Measured against the actual markup, not inferred:
 *
 *   available height = WIN_H − TITLEBAR_H − PANE_HEADER_H = 628 − 44 − 40 = 544
 *                      (both headers are box-sizing: border-box)
 *   PreviewPane wraps the stage in a div with padding: 16 all round
 *   height          = 544 − 32 = 512
 *   width           = 512 × (1080 / 1920) = 288   (fits inside 402 − 32 = 370)
 *
 * The stage box is a fixed-width block inside a stretched padding box, so it is
 * LEFT-ALIGNED in the pane, not centred.
 *
 * The window wears a box-shadow ring rather than a border, so the ring adds
 * nothing to the box and shifts no rect.
 *
 * 1080/288 === 1920/512 === 3.75 exactly. That agreement is why the dive has no
 * residual letterbox and no 2px error to chase.
 */
export const previewStageRectVertical = () => {
  const paneX = RAIL_W + DIVIDER_W + CHAT_W + DIVIDER_W; // 758
  const height = WIN_H - TITLEBAR_H - PANE_HEADER_H - 32; // 512
  const width = Math.round((height * 1080) / 1920); // 288
  return { height, width, x: paneX + 16, y: TITLEBAR_H + PANE_HEADER_H + 16 };
};

/** The exact zoom that takes the vertical stage rect to a full 1080x1920. */
export const DIVE_SCALE = 1080 / previewStageRectVertical().width; // 3.75

export const previewStageRect = () => {
  const paneX = RAIL_W + DIVIDER_W + CHAT_W + DIVIDER_W;
  const inner = PREVIEW_W - 32; // px-4 either side
  const w = inner;
  const h = (inner * 9) / 16;
  return {
    height: h,
    width: w,
    x: paneX + 16,
    y: TITLEBAR_H + PANE_HEADER_H + 16,
  };
};

// ---------------------------------------------------------------------------
// Pane primitives — pane.tsx, class for class.
// ---------------------------------------------------------------------------

export const Pane: React.FC<{
  children: React.ReactNode;
  width: number;
  bg?: string;
}> = ({ children, width, bg = APP_BG }) => (
  <div
    style={{
      background: bg,
      display: "flex",
      flexDirection: "column",
      height: "100%",
      minHeight: 0,
      overflow: "hidden",
      width,
    }}
  >
    {children}
  </div>
);

export const PaneHeader: React.FC<{
  title: string;
  actions?: React.ReactNode;
}> = ({ title, actions }) => (
  <div
    style={{
      alignItems: "center",
      borderBottom: `1px solid ${BORDER}`,
      boxSizing: "border-box",
      display: "flex",
      flexShrink: 0,
      gap: 8,
      height: PANE_HEADER_H,
      justifyContent: "space-between",
      paddingLeft: 12,
      paddingRight: 8,
    }}
  >
    <div
      style={{
        color: MUTED,
        fontFamily: SANS,
        fontSize: 12,
        fontWeight: 500,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      {title}
    </div>
    {actions ? (
      <div style={{ alignItems: "center", display: "flex", gap: 4 }}>
        {actions}
      </div>
    ) : null}
  </div>
);

// ---------------------------------------------------------------------------
// Glyphs — lucide shapes, drawn rather than imported so the film owns them.
// ---------------------------------------------------------------------------

const stroke = (color: string) => ({
  fill: "none" as const,
  stroke: color,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 2,
});

const FolderGlyph: React.FC<{ color: string }> = ({ color }) => (
  <svg height={14} viewBox="0 0 24 24" width={14}>
    <path
      d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
      {...stroke(color)}
    />
  </svg>
);

const DownloadGlyph: React.FC<{ color: string }> = ({ color }) => (
  <svg height={12} viewBox="0 0 24 24" width={12}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" {...stroke(color)} />
    <path d="m7 10 5 5 5-5M12 15V3" {...stroke(color)} />
  </svg>
);

const SparklesGlyph: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 14,
}) => (
  <svg height={size} viewBox="0 0 24 24" width={size}>
    <path
      d="M9.94 13.5 8 19l-1.94-5.5L1 12l5.06-1.5L8 5l1.94 5.5L15 12Z"
      {...stroke(color)}
    />
    <path d="M18 5v4M20 7h-4" {...stroke(color)} />
  </svg>
);

const ChevronGlyph: React.FC<{ color: string; open: boolean }> = ({
  color,
  open,
}) => (
  <svg
    height={11}
    style={{ transform: `rotate(${open ? 90 : 0}deg)` }}
    viewBox="0 0 24 24"
    width={11}
  >
    <path d="m9 18 6-6-6-6" {...stroke(color)} />
  </svg>
);

// ---------------------------------------------------------------------------
// Title bar — traffic lights inset by --titlebar-leading-inset, the folder
// button, the single-composition `Main` badge, the sidecar pill, Export.
// ---------------------------------------------------------------------------

const TrafficLights: React.FC = () => (
  <div
    style={{
      alignItems: "center",
      display: "flex",
      gap: 8,
      left: 16,
      position: "absolute",
    }}
  >
    {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
      <div
        key={c}
        style={{ background: c, borderRadius: 999, height: 11, width: 11 }}
      />
    ))}
  </div>
);

export const TitleBar: React.FC<{ project: string | null }> = ({ project }) => (
  <div
    style={{
      alignItems: "center",
      borderBottom: `1px solid ${BORDER}`,
      boxSizing: "border-box",
      display: "flex",
      flexShrink: 0,
      height: TITLEBAR_H,
      paddingLeft: 80, // --titlebar-leading-inset: 5rem
      paddingRight: 10,
      position: "relative",
    }}
  >
    <TrafficLights />
    <div
      style={{
        alignItems: "center",
        color: project ? INK : MUTED,
        display: "flex",
        fontFamily: SANS,
        fontSize: 13,
        fontWeight: 500,
        gap: 7,
      }}
    >
      <FolderGlyph color={MUTED} />
      {project ?? "Open folder"}
    </div>

    {/* centred composition badge — the app has exactly one composition */}
    <div
      style={{
        alignItems: "center",
        display: "flex",
        inset: 0,
        justifyContent: "center",
        pointerEvents: "none",
        position: "absolute",
      }}
    >
      <div
        style={{
          border: `1px solid ${BORDER}`,
          borderRadius: 999,
          color: MUTED,
          fontFamily: MONO,
          fontSize: 11,
          padding: "2px 10px",
        }}
      >
        Main
      </div>
    </div>

    <div
      style={{
        alignItems: "center",
        display: "flex",
        gap: 8,
        marginLeft: "auto",
      }}
    >
      <div
        style={{
          alignItems: "center",
          border: `1px solid ${GREEN}`,
          borderRadius: 8,
          color: GREEN,
          display: "flex",
          fontFamily: SANS,
          fontSize: 11,
          gap: 6,
          padding: "3px 9px",
        }}
      >
        Sidecar
      </div>
      {/* Export ships disabled in the app — it is drawn, never demonstrated. */}
      <div
        style={{
          alignItems: "center",
          borderRadius: 8,
          color: FAINT,
          display: "flex",
          fontFamily: SANS,
          fontSize: 11,
          gap: 6,
          opacity: 0.55,
          padding: "3px 9px",
        }}
      >
        <DownloadGlyph color={FAINT} />
        Export
      </div>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Projects rail
// ---------------------------------------------------------------------------

export const ProjectsPane: React.FC<{ activeSession: string }> = ({
  activeSession,
}) => (
  <Pane bg={SURFACE} width={RAIL_W}>
    <PaneHeader
      actions={
        <div style={{ color: MUTED, fontFamily: SANS, fontSize: 15 }}>+</div>
      }
      title="Projects"
    />
    <div style={{ display: "flex", flexDirection: "column", padding: 8 }}>
      <div
        style={{
          alignItems: "center",
          color: INK,
          display: "flex",
          fontFamily: SANS,
          fontSize: 12.5,
          fontWeight: 500,
          gap: 7,
          padding: "6px 8px",
        }}
      >
        <FolderGlyph color={MUTED} />
        remocn-launch
      </div>
      {[activeSession, "Pricing table scene", "Logo sting"].map((s, i) => (
        <div
          key={s}
          style={{
            background: i === 0 ? MUTED_SURFACE : "transparent",
            borderRadius: R_LG,
            color: i === 0 ? INK : MUTED,
            fontFamily: SANS,
            fontSize: 12,
            marginLeft: 14,
            overflow: "hidden",
            padding: "6px 9px",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {s}
        </div>
      ))}
    </div>
  </Pane>
);

// ---------------------------------------------------------------------------
// Chat — bubbles, the thinking marker, action lines, the permission card.
// ---------------------------------------------------------------------------

export const UserBubble: React.FC<{ text: string; opacity: number }> = ({
  text,
  opacity,
}) => (
  <div style={{ display: "flex", justifyContent: "flex-end", opacity }}>
    <div
      style={{
        background: PRIMARY,
        borderRadius: R_3XL,
        color: PRIMARY_INK,
        fontFamily: SANS,
        fontSize: 13,
        lineHeight: 1.55,
        maxWidth: "80%",
        padding: "10px 14px",
      }}
    >
      {text}
    </div>
  </div>
);

export const AssistantText: React.FC<{ text: string; opacity: number }> = ({
  text,
  opacity,
}) => (
  <div
    style={{
      color: INK,
      fontFamily: SANS,
      fontSize: 13,
      lineHeight: 1.6,
      opacity,
    }}
  >
    {text}
  </div>
);

/** The shimmer marker the app shows while a turn is thinking. */
export const ThinkingMarker: React.FC<{ frame: number; opacity: number }> = ({
  frame,
  opacity,
}) => {
  const sweep = ((frame / 60) % 1) * 200 - 50;
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        gap: 8,
        opacity,
      }}
    >
      <SparklesGlyph color={MUTED} size={15} />
      <span
        style={{
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          backgroundImage: `linear-gradient(90deg, ${MUTED} 0%, ${MUTED} ${sweep - 14}%, ${INK} ${sweep}%, ${MUTED} ${sweep + 14}%, ${MUTED} 100%)`,
          color: "transparent",
          fontFamily: SANS,
          fontSize: 13,
        }}
      >
        Thinking…
      </span>
    </div>
  );
};

export type ActivityState = "running" | "done" | "failed";

export type DiffLine = { mark: "+" | "-" | " "; text: string };

/**
 * One action line. The app prints the RAW tool name then the target resolved
 * from the tool input — there is no friendly-label mapping.
 */
export const ActivityLine: React.FC<{
  name: string;
  target: string;
  state: ActivityState;
  opacity: number;
  y: number;
  open?: boolean;
  /** rows revealed of the expanded detail */
  revealed?: number;
  diff?: DiffLine[];
  command?: { command: string; output: string[] };
}> = ({
  name,
  target,
  state,
  opacity,
  y,
  open = false,
  revealed = 0,
  diff,
  command,
}) => {
  const dot = state === "done" ? GREEN : state === "failed" ? RED : AMBER;
  const expandable = Boolean(diff ?? command);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          alignItems: "center",
          display: "flex",
          fontFamily: MONO,
          fontSize: 11.5,
          gap: 8,
        }}
      >
        <div
          style={{
            background: dot,
            borderRadius: 999,
            flexShrink: 0,
            height: 6,
            width: 6,
          }}
        />
        <span style={{ color: INK, flexShrink: 0 }}>{name}</span>
        <span
          style={{
            color: MUTED,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {target}
        </span>
        {expandable ? <ChevronGlyph color={MUTED} open={open} /> : null}
      </div>

      {open && diff ? (
        <div
          style={{
            background: "rgba(39,39,42,0.4)",
            border: `1px solid ${BORDER}`,
            borderRadius: R_LG,
            fontFamily: MONO,
            fontSize: 11,
            lineHeight: 1.65,
            overflow: "hidden",
            paddingBottom: 4,
            paddingTop: 4,
          }}
        >
          {diff.slice(0, revealed).map((l, i) => (
            <div
              key={`${l.mark}${l.text}${i}`}
              style={{
                background:
                  l.mark === "+"
                    ? "rgba(16,185,129,0.1)"
                    : l.mark === "-"
                      ? "rgba(255,100,103,0.1)"
                      : "transparent",
                color:
                  l.mark === "+" ? "#34d399" : l.mark === "-" ? RED : MUTED,
                padding: "0 8px",
                whiteSpace: "pre",
              }}
            >
              {l.mark + l.text}
            </div>
          ))}
        </div>
      ) : null}

      {open && command ? (
        <div
          style={{
            background: "rgba(39,39,42,0.4)",
            border: `1px solid ${BORDER}`,
            borderRadius: R_LG,
            fontFamily: MONO,
            fontSize: 11,
            lineHeight: 1.65,
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", gap: 6, padding: "4px 8px" }}>
            <span style={{ color: MUTED }}>$</span>
            <span style={{ color: INK }}>{command.command}</span>
          </div>
          <div
            style={{
              borderTop: `1px solid ${BORDER}`,
              color: MUTED,
              padding: "4px 8px",
            }}
          >
            {command.output.slice(0, revealed).map((o, i) => (
              <div key={`${o}${i}`} style={{ whiteSpace: "pre" }}>
                {o}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/**
 * The approval card. Title, tool name muted beside it, the command in mono on
 * a muted slab, then the four choices — label and description on one baseline.
 */
export const PermissionCard: React.FC<{
  command: string;
  opacity: number;
  scale: number;
  /** index of the choice under the pointer, -1 for none */
  highlight: number;
  chosen: boolean;
}> = ({ command, opacity, scale, highlight, chosen }) => {
  const choices: [string, string][] = [
    ["Approve once", "Allow just this request"],
    [
      "Always allow this session",
      "Don't ask again for this command this session",
    ],
    ["Decline", "Reject and let the agent continue"],
    ["Cancel turn", "Stop the current turn"],
  ];

  return (
    <div
      style={{
        // The app's card is bg-input/50 over the pane; here it sits above a
        // live transcript, so it is flattened to the colour that blend
        // produces. A translucent card would let the diff read through it.
        background: "#1b1b1e",
        border: `1px solid ${BORDER}`,
        borderRadius: R_4XL,
        boxShadow: "0 10px 34px rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity,
        padding: 16,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          color: INK,
          fontFamily: HEADING,
          fontSize: 15,
          fontWeight: 500,
        }}
      >
        Approve this command?
        <span style={{ color: MUTED }}> Bash</span>
      </div>
      <div
        style={{
          background: "rgba(39,39,42,0.5)",
          borderRadius: R_LG,
          color: INK,
          fontFamily: MONO,
          fontSize: 11.5,
          lineHeight: 1.6,
          padding: "6px 10px",
        }}
      >
        {command}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {choices.map(([label, desc], i) => (
          <div
            key={label}
            style={{
              alignItems: "baseline",
              background:
                i === highlight
                  ? chosen
                    ? "rgba(0,184,219,0.14)"
                    : "rgba(39,39,42,0.75)"
                  : "transparent",
              borderRadius: R_LG,
              display: "flex",
              gap: 8,
              margin: "0 -4px",
              padding: "5px 8px",
            }}
          >
            <span
              style={{
                color: i === highlight && chosen ? CYAN : INK,
                flexShrink: 0,
                fontFamily: SANS,
                fontSize: 12.5,
              }}
            >
              {label}
            </span>
            <span
              style={{
                color: MUTED,
                fontFamily: SANS,
                fontSize: 11,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {desc}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** The context donut — no text, just the ring the app draws at size-4. */
const ContextMeter: React.FC<{ percent: number }> = ({ percent }) => {
  const C = 2 * Math.PI * 6;
  return (
    <svg
      height={16}
      style={{ transform: "rotate(-90deg)" }}
      viewBox="0 0 16 16"
      width={16}
    >
      <circle
        cx="8"
        cy="8"
        fill="none"
        r="6"
        stroke={BORDER}
        strokeWidth="2.5"
      />
      <circle
        cx="8"
        cy="8"
        fill="none"
        r="6"
        stroke={MUTED}
        strokeDasharray={C}
        strokeDashoffset={C * (1 - Math.min(percent, 100) / 100)}
        strokeLinecap="round"
        strokeWidth="2.5"
      />
    </svg>
  );
};

const Chip: React.FC<{ icon?: React.ReactNode; label: string }> = ({
  icon,
  label,
}) => (
  <div
    style={{
      alignItems: "center",
      borderRadius: R_2XL,
      color: MUTED,
      display: "flex",
      fontFamily: SANS,
      fontSize: 11,
      gap: 4,
      padding: "2px 6px",
    }}
  >
    {icon}
    {label}
    <span style={{ fontSize: 9, opacity: 0.7 }}>▾</span>
  </div>
);

/**
 * The composer. `typed` drives the textarea; when empty the app's own
 * placeholder shows through.
 */
export const Composer: React.FC<{
  typed: string;
  caret: boolean;
  sending: boolean;
}> = ({ typed, caret, sending }) => (
  <div style={{ padding: "0 16px 14px" }}>
    <div
      style={{
        background: INPUT_BG,
        border: `1px solid ${sending ? INPUT_BORDER : "transparent"}`,
        borderRadius: R_4XL,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          color: typed ? INK : MUTED,
          fontFamily: SANS,
          fontSize: 13,
          lineHeight: 1.5,
          minHeight: 38,
          padding: "10px 14px 4px",
        }}
      >
        {typed || "Describe the scene you want to build…"}
        {caret ? (
          <span
            style={{
              background: INK,
              display: "inline-block",
              height: 14,
              marginLeft: 1,
              transform: "translateY(2px)",
              width: 1.5,
            }}
          />
        ) : null}
      </div>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          gap: 6,
          padding: "0 12px 10px",
        }}
      >
        <div style={{ color: MUTED, fontFamily: SANS, fontSize: 14 }}>+</div>
        <div
          style={{
            alignItems: "center",
            display: "flex",
            gap: 4,
            marginLeft: "auto",
          }}
        >
          <ContextMeter percent={18} />
          <Chip label="Auto" />
          <Chip
            icon={<SparklesGlyph color={MUTED} size={12} />}
            label="Opus 5"
          />
          <Chip label="High" />
          <div
            style={{
              alignItems: "center",
              background: sending ? MUTED_SURFACE : INK,
              borderRadius: 999,
              display: "flex",
              height: 28,
              justifyContent: "center",
              width: 28,
            }}
          >
            {sending ? (
              <div
                style={{
                  background: INK,
                  borderRadius: 2,
                  height: 9,
                  width: 9,
                }}
              />
            ) : (
              <svg height={14} viewBox="0 0 24 24" width={14}>
                <path d="M12 19V5M5 12l7-7 7 7" {...stroke(APP_BG)} />
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
    <div style={{ height: 20 }} />
  </div>
);

// ---------------------------------------------------------------------------
// Preview pane
// ---------------------------------------------------------------------------

export const PreviewPane: React.FC<{
  phase: "idle" | "building" | "ready";
  percent: number;
  children?: React.ReactNode;
}> = ({ phase, percent, children }) => {
  // This project is vertical, so the stage is height-constrained.
  const rect = previewStageRectVertical();
  return (
    <Pane width={PREVIEW_W}>
      <PaneHeader title="Preview" />
      <div style={{ padding: 16 }}>
        <div
          style={{
            background: "rgba(0,0,0,0.3)",
            borderRadius: R_2XL,
            height: rect.height,
            overflow: "hidden",
            position: "relative",
            width: rect.width,
          }}
        >
          {phase === "ready" ? (
            children
          ) : (
            <div
              style={{
                alignItems: "center",
                display: "flex",
                flexDirection: "column",
                gap: 6,
                height: "100%",
                justifyContent: "center",
              }}
            >
              <div style={{ color: INK, fontFamily: SANS, fontSize: 13 }}>
                {phase === "building"
                  ? "Building the project"
                  : "Preview not running"}
              </div>
              <div style={{ color: MUTED, fontFamily: MONO, fontSize: 11 }}>
                {phase === "building"
                  ? `Compiling — ${Math.round(percent)}%`
                  : "The player starts once there is something to play."}
              </div>
            </div>
          )}
        </div>
      </div>
    </Pane>
  );
};

// ---------------------------------------------------------------------------
// The window itself
// ---------------------------------------------------------------------------

export const AppWindow: React.FC<{
  children: React.ReactNode;
  project: string | null;
}> = ({ children, project }) => (
  <div
    style={{
      background: APP_BG,
      borderRadius: R_2XL,
      // A ring rather than a border: a 1px border would grow the window and
      // shift every rect the seamless-zoom is measured against.
      boxShadow: `0 0 0 1px ${BORDER}, 0 40px 90px rgba(0,0,0,0.55), 0 4px 16px rgba(0,0,0,0.4)`,
      display: "flex",
      flexDirection: "column",
      height: WIN_H,
      overflow: "hidden",
      width: WIN_W,
    }}
  >
    <TitleBar project={project} />
    <div style={{ display: "flex", flex: 1, minHeight: 0 }}>{children}</div>
  </div>
);

/** Hairline divider between two panes — the handle pane-split cuts along. */
export const PaneDivider: React.FC = () => (
  <div style={{ background: BORDER, flexShrink: 0, width: DIVIDER_W }} />
);

// ---------------------------------------------------------------------------
// Shared motion helpers
// ---------------------------------------------------------------------------

/** Soft blur-rise used for every line of authored type in this film. */
export const riseStyle = (
  frame: number,
  start: number,
  fps: number,
  travel = 14,
): React.CSSProperties => {
  const s = spring({
    config: { damping: 200 },
    durationInFrames: 26,
    fps,
    frame: frame - start,
  });
  const opacity = interpolate(frame, [start, start + 11], [0, 1], clampOpts);
  const blur = interpolate(frame, [start, start + 15], [7, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  return {
    filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
    opacity,
    transform: `translateY(${interpolate(s, [0, 1], [travel, 0])}px)`,
  };
};
