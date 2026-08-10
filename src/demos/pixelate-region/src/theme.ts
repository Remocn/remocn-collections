// The shipped remocn.dev brand: warm obsidian + one lime accent, spent sparingly.
export const OBSIDIAN = "#141318";
export const INK = "#f2f2f2";
export const MUTED = "rgba(242,242,242,0.62)";
export const FAINT = "rgba(242,242,242,0.4)";
export const DIM = "rgba(242,242,242,0.24)";
export const RULE = "rgba(242,242,242,0.13)";
export const LIME = "#c3e88d";

/** The console's own surface — a shade off the film's ground, so the app reads
 *  as a thing sitting in the frame rather than as the frame. */
export const APP = "#101015";
export const APP_PANEL = "rgba(242,242,242,0.035)";

/**
 * The popover. One step lighter than the app it floats over, with a real
 * border and a real shadow — it has to read as sitting ABOVE the surface,
 * because it is the only object in the film that is not part of the recording.
 */
export const CARD = "#1b1b22";
export const CARD_RULE = "rgba(242,242,242,0.16)";

export const clampOpts = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
