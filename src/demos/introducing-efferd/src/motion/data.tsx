import type { CSSProperties } from "react";
import { easeOut, progress } from "./ease";
import { useTileClock } from "./tile-clock";

/**
 * Ramps that are allowed — required, actually — to be cut off mid-flight.
 *
 * `finish` is the rule from motion.md: a ramp whose *value* matters must land
 * before the crouch; a ramp that only has to look alive must not. Telemetry
 * doesn't finish. Prices do.
 */

export function Counter({
  to,
  from = 0,
  at,
  over,
  /** true = land the exact value; false = still climbing when the card leaves. */
  finish = false,
  prefix = "",
  suffix = "",
  decimals = 0,
  separator = false,
  style,
}: {
  to: number;
  from?: number;
  at: number;
  over: number;
  finish?: boolean;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  separator?: boolean;
  style?: CSSProperties;
}) {
  const { f, crouchAt } = useTileClock();
  const span = finish ? over : Math.max(over, crouchAt + 26 - at);
  const value = from + (to - from) * easeOut(progress(f, at, at + span));
  const shown = finish
    ? value
    : // never let the unfinished ramp coincidentally display the exact target
      Math.min(value, to - 10 ** -(decimals + 1));

  const text = shown.toFixed(decimals);
  const body = separator ? Number(text).toLocaleString("en-US") : text;

  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {prefix}
      {separator && decimals > 0
        ? shown.toLocaleString("en-US", {
            maximumFractionDigits: decimals,
            minimumFractionDigits: decimals,
          })
        : body}
      {suffix}
    </span>
  );
}

/**
 * The Net revenue bars, drawn efferd's way: a 50% → 0% vertical gradient body
 * with a solid 2 px cap on top (`CustomGradientBar` in net-revenue-chart.tsx).
 */
export function GradientBars({
  data,
  max,
  color,
  height,
  at,
  stagger = 2,
  over = 90,
  labelColor,
}: {
  data: { day: string; sales: number }[];
  max: number;
  color: string;
  height: number;
  at: number;
  stagger?: number;
  over?: number;
  labelColor: string;
}) {
  const { f } = useTileClock();

  return (
    <div style={{ display: "flex", gap: 18, height, width: "100%" }}>
      {data.map((d, i) => {
        // deliberately long: these are still growing when the crouch starts
        const p = easeOut(progress(f, at + i * stagger, at + i * stagger + over));
        const h = (d.sales / max) * (height - 34) * p;

        return (
          <div
            key={d.day}
            style={{
              alignItems: "center",
              display: "flex",
              flex: 1,
              flexDirection: "column",
              justifyContent: "flex-end",
            }}
          >
            <div style={{ position: "relative", width: "100%" }}>
              <div
                style={{
                  background: `linear-gradient(to bottom, ${color}80, ${color}00)`,
                  height: h,
                  width: "100%",
                }}
              />
              <div
                style={{
                  background: color,
                  height: 3,
                  opacity: h > 3 ? 1 : 0,
                  position: "absolute",
                  top: 0,
                  width: "100%",
                }}
              />
            </div>
            <div
              style={{
                color: labelColor,
                fontSize: 19,
                marginTop: 12,
              }}
            >
              {d.day}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * A horizontal reveal for a row of content: the row slides in on X — the safe
 * axis — while its opacity ramps. Used for everything that is not a headline.
 */
export function Row({
  at,
  over = 16,
  from = 26,
  children,
  style,
}: {
  at: number;
  over?: number;
  from?: number;
  children: React.ReactNode;
  style?: CSSProperties;
}) {
  const { f } = useTileClock();
  const p = easeOut(progress(f, at, at + over));

  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.4),
        transform: `translateX(${(1 - p) * from}px)`,
        willChange: "transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
