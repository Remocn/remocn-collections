/**
 * Efferd design tokens, read off the live compiled stylesheet on 2026-08-10:
 *   https://efferd.com/_next/static/chunks/2a3b70144f896b07.css
 *
 * Not eyeballed from a screenshot and not copied from another film. If efferd
 * reskins, re-read that file — the whole UI layer resolves through here.
 */

/** `.dark { … }` — the film's ground. */
export const dark = {
  background: "#030303",
  foreground: "#fcfcfc",
  card: "#0d0d0d",
  cardForeground: "#fcfcfc",
  popover: "#0d0d0d",
  primary: "#fcfcfc",
  primaryForeground: "#0d0d0d",
  secondary: "#222222",
  secondaryForeground: "#fcfcfc",
  muted: "#222222",
  mutedForeground: "#a1a1a1",
  accent: "#222222",
  accentForeground: "#fcfcfc",
  destructive: "#ff6568",
  border: "rgba(255,255,255,0.11)",
  input: "rgba(255,255,255,0.15)",
  ring: "#737373",
  chart1: "#1447e6",
  chart2: "#00bb7f",
  chart3: "#f99c00",
  chart4: "#ac4bff",
  chart5: "#ff2357",
  sidebar: "#171717",
} as const;

/** `:root { … }` — efferd's default, served light. Kept for the one light beat. */
export const light = {
  background: "#fafafa",
  foreground: "#060606",
  card: "#ffffff",
  cardForeground: "#060606",
  popover: "#ffffff",
  primary: "#171717",
  primaryForeground: "#dbd6d6",
  secondary: "#eeeeee",
  secondaryForeground: "#171717",
  muted: "#eeeeee",
  mutedForeground: "#737373",
  accent: "#eeeeee",
  accentForeground: "#171717",
  destructive: "#e40014",
  border: "#dedede",
  input: "#e4e4e4",
  ring: "#bebebe",
  chart1: "#f05100",
  chart2: "#009588",
  chart3: "#104e64",
  chart4: "#fcbb00",
  chart5: "#f99c00",
  sidebar: "#fafafa",
} as const;

export type Palette = typeof dark;

/** `--radius: .65rem` at efferd's 16px root = 10.4px, and the shadcn ladder off it. */
export const radius = {
  sm: 6.4,
  md: 8.4,
  lg: 10.4,
  xl: 14.4,
  "2xl": 16,
} as const;

/**
 * Tracking. efferd leans on `tracking-tight` for headings and `tracking-tighter`
 * for the big price numerals; both are Tailwind defaults it did not override.
 */
export const tracking = {
  tighter: "-0.05em",
  tight: "-0.025em",
  normal: "0em",
} as const;

/**
 * The hero shade, verbatim from hero-1:
 * `radial-gradient(35% 80% at 49% 0%, --theme(--color-foreground/.08), transparent)`
 */
export const heroShade =
  "radial-gradient(35% 80% at 49% 0%, rgba(252,252,252,0.08), transparent)";
