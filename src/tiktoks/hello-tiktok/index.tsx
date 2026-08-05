import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const HELLO_TIKTOK_DURATION = 150;

// Warm obsidian + one lime accent — the house palette on the vertical stage.
const BG = "#141318";
const INK = "#f4f2ee";
const MUTED = "rgba(244, 242, 238, 0.55)";
const ACCENT = "#c8f04b";

const SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

// Text travels on X, never Y: baselines snap to whole pixels, x-advances
// don't. One translateX on the run, the stagger lives purely in opacity.
const Line: React.FC<{
  children: React.ReactNode;
  delay: number;
  style?: React.CSSProperties;
}> = ({ children, delay, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = spring({
    frame: frame - delay,
    fps,
    config: { damping: 30, stiffness: 320 },
  });
  const x = interpolate(settle, [0, 1], [56, 0]);
  const opacity = interpolate(frame - delay, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  return (
    <div style={{ transform: `translateX(${x}px)`, opacity, ...style }}>
      {children}
    </div>
  );
};

export const HelloTiktokDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // One slow monotonic push for the whole take — never starts or stops on a beat.
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.04]);

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          transform: `scale(${drift})`,
          justifyContent: "center",
          padding: 96,
          gap: 28,
        }}
      >
        <Line delay={0} style={{ fontFamily: MONO, fontSize: 34, color: ACCENT }}>
          1080 × 1920
        </Line>
        <Line
          delay={8}
          style={{ fontSize: 128, fontWeight: 600, lineHeight: 1.05, color: INK }}
        >
          remocn
        </Line>
        <Line
          delay={14}
          style={{ fontSize: 128, fontWeight: 600, lineHeight: 1.05, color: INK }}
        >
          on TikTok
        </Line>
        <Line delay={26} style={{ fontSize: 40, color: MUTED, maxWidth: 720 }}>
          Vertical videos, same grammar. Copy this folder to start one.
        </Line>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
