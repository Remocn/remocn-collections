import type { ComponentType } from "react";

// TikTok delivery resolution — 9:16 vertical. Compositions are authored at
// this size (delivery res), so renders run at --scale=1 unlike the 720p demos.
export const TIKTOK_VIDEO = { fps: 30, width: 1080, height: 1920 } as const;

export type Tiktok = {
  /** slug — also the Remotion composition id and the /tiktok/[id] route param.
   *  Shares the composition-id namespace with src/demos, so keep it unique. */
  id: string;
  title: string;
  description: string;
  /** the Remotion composition component */
  component: ComponentType;
  durationInFrames: number;
  fps?: number;     // defaults to TIKTOK_VIDEO.fps
  width?: number;   // defaults to TIKTOK_VIDEO.width
  height?: number;  // defaults to TIKTOK_VIDEO.height
  defaultProps?: Record<string, unknown>;
  /** optional zod schema — enables the props-panel controls in Remotion Studio */
  schema?: unknown;
  /** frame shown in the list-page thumbnail; defaults to the middle frame */
  thumbnailFrame?: number;
};
