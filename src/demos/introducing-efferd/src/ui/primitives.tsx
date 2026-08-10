import type { CSSProperties, ReactNode } from "react";
import { heading, sans } from "../fonts";
import { dark, radius } from "../theme";
import { Icon } from "./icons";

/**
 * shadcn/ui primitives at efferd's token values, as inline styles.
 *
 * This project has no Tailwind, which is a feature rather than a compromise:
 * shadcn's `transition-*` utilities run on the WALL clock, so a frame
 * screenshot can catch a control mid-transition and adjacent frames disagree.
 * There is nothing here to transition.
 */

const t = dark;

export function Button({
  children,
  variant = "default",
  size = "default",
  full,
  style,
}: {
  children: ReactNode;
  variant?: "default" | "secondary" | "outline" | "ghost" | "link";
  size?: "sm" | "default" | "lg";
  full?: boolean;
  style?: CSSProperties;
}) {
  const sizes = {
    sm: { fontSize: 20, gap: 8, height: 44, padding: "0 18px" },
    default: { fontSize: 22, gap: 9, height: 52, padding: "0 22px" },
    lg: { fontSize: 24, gap: 10, height: 60, padding: "0 30px" },
  }[size];

  const variants: Record<string, CSSProperties> = {
    default: { background: t.primary, color: t.primaryForeground },
    secondary: { background: t.secondary, color: t.secondaryForeground },
    outline: {
      background: "transparent",
      border: `1px solid ${t.input}`,
      color: t.foreground,
    },
    ghost: { background: "transparent", color: t.foreground },
    link: { background: "transparent", color: t.foreground, padding: 0 },
  };

  return (
    <div
      style={{
        alignItems: "center",
        borderRadius: radius.md,
        display: "flex",
        fontFamily: sans,
        fontWeight: 500,
        justifyContent: "center",
        whiteSpace: "nowrap",
        width: full ? "100%" : undefined,
        ...sizes,
        ...variants[variant],
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
  style,
}: {
  children: ReactNode;
  variant?: "default" | "secondary";
  style?: CSSProperties;
}) {
  return (
    <span
      style={{
        alignItems: "center",
        background: variant === "default" ? t.primary : t.secondary,
        borderRadius: radius.md,
        color: variant === "default" ? t.primaryForeground : t.secondaryForeground,
        display: "inline-flex",
        fontFamily: sans,
        fontSize: 17,
        fontWeight: 500,
        lineHeight: 1,
        padding: "6px 10px",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  style,
  raised,
}: {
  children?: ReactNode;
  style?: CSSProperties;
  raised?: boolean;
}) {
  return (
    <div
      style={{
        background: raised ? t.card : "transparent",
        border: `1px solid ${t.border}`,
        borderRadius: radius.lg,
        boxShadow: raised ? "0 1px 3px rgba(0,0,0,0.5)" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * efferd's `DecorIcon` — a thin crosshair pinned half outside a corner. It is
 * the single most recognisable thing about an efferd block, and it is on the
 * real pricing card.
 */
export function DecorIcon({
  position,
  size = 26,
  opacity = 1,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  size?: number;
  opacity?: number;
}) {
  const [v, h] = position.split("-");
  return (
    <div
      style={{
        [v]: 0,
        [h]: 0,
        opacity,
        pointerEvents: "none",
        position: "absolute",
        transform: `translate(${h === "left" ? "-" : ""}calc(50% + 0.5px), ${
          v === "top" ? "-" : ""
        }calc(50% + 0.5px))`,
        zIndex: 1,
      }}
    >
      <Icon color={t.mutedForeground} name="plus" size={size} strokeWidth={1} />
    </div>
  );
}

/** efferd's `FullWidthDivider`: a rule that fades out at both ends. */
export function FadedRule({
  width = "100%",
  vertical,
  strength = 0.25,
  style,
}: {
  width?: number | string;
  vertical?: boolean;
  strength?: number;
  style?: CSSProperties;
}) {
  const dir = vertical ? "to bottom" : "to right";
  return (
    <div
      style={{
        background: `linear-gradient(${dir}, rgba(252,252,252,0.06), rgba(252,252,252,${strength}), rgba(252,252,252,0.06))`,
        height: vertical ? "100%" : 1,
        width: vertical ? 1 : width,
        ...style,
      }}
    />
  );
}

/** `.font-heading` — Outfit, the way efferd applies it. */
export function Heading({
  children,
  size = 40,
  weight = 600,
  style,
}: {
  children: ReactNode;
  size?: number;
  weight?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        color: t.foreground,
        fontFamily: heading,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: "-0.025em",
        lineHeight: 1.15,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Muted({
  children,
  size = 22,
  style,
}: {
  children: ReactNode;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        color: t.mutedForeground,
        fontFamily: sans,
        fontSize: size,
        lineHeight: 1.5,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * `Delta` from `dashboard/delta.tsx` — a signed change with a trend arrow.
 * Positive is the foreground colour, negative is `--destructive`; efferd does
 * not paint gains green.
 */
export function Delta({ value, size = 19 }: { value: number; size?: number }) {
  const up = value >= 0;
  return (
    <span
      style={{
        alignItems: "center",
        color: up ? t.foreground : t.destructive,
        display: "inline-flex",
        fontFamily: sans,
        fontSize: size,
        fontVariantNumeric: "tabular-nums",
        gap: 4,
      }}
    >
      <Icon
        color="currentColor"
        name={up ? "trendingUp" : "trendingDown"}
        size={size}
        strokeWidth={2}
      />
      {up ? "+" : "−"}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}
