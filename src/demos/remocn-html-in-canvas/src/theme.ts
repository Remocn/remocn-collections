// The shipped remocn.dev brand: warm obsidian + one lime accent, spent sparingly.
export const OBSIDIAN = "#141318";
export const INK = "#f2f2f2";
export const MUTED = "rgba(242,242,242,0.62)";
export const FAINT = "rgba(242,242,242,0.4)";
export const LIME = "#c3e88d";

// The print variant of the stage. `halftone-print` needs a light, graphic scene —
// a dark one saturates every cell and the screen disappears.
export const PAPER = "#efe9dc";
export const PAPER_INK = "#171410";
export const PAPER_MUTED = "rgba(23,20,16,0.58)";
export const PAPER_FAINT = "rgba(23,20,16,0.38)";
export const PAPER_LIME = "#5f7a33";

export const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export type Tone = "dark" | "paper";

export type Palette = {
  ground: string;
  ink: string;
  muted: string;
  faint: string;
  accent: string;
  rule: string;
  /**
   * Filled blocks — clips, filmstrip rows, meter bars — as opposed to
   * hairlines. On the dark stage the two can be the same value; on paper they
   * cannot. `halftone-print` sizes each dot by the ink under it, so a 0.18
   * fill screens down to almost nothing and the print beat comes out as an
   * empty sheet. Hairlines stay light, ink gets weight.
   */
  block: string;
};

export const palette = (tone: Tone): Palette =>
  tone === "paper"
    ? {
        ground: PAPER,
        ink: PAPER_INK,
        muted: PAPER_MUTED,
        faint: PAPER_FAINT,
        accent: PAPER_LIME,
        rule: "rgba(23,20,16,0.18)",
        block: "rgba(23,20,16,0.42)",
      }
    : {
        ground: OBSIDIAN,
        ink: INK,
        muted: MUTED,
        faint: FAINT,
        accent: LIME,
        rule: "rgba(242,242,242,0.16)",
        block: "rgba(242,242,242,0.16)",
      };
