import type { Tiktok } from "./types";
import { getTiktokCatalogEntry } from "./catalog";
import { HelloTiktokDemo, HELLO_TIKTOK_DURATION } from "./hello-tiktok";
import {
  Ae01LiquidMetalDemo,
  AE01_LIQUID_METAL_DURATION,
} from "./ae-01-liquid-metal";

export * from "./types";

export const tiktoks: Tiktok[] = [
  {
    ...getTiktokCatalogEntry("ae-01-liquid-metal"),
    component: Ae01LiquidMetalDemo,
    durationInFrames: AE01_LIQUID_METAL_DURATION,
    defaultProps: {},
    thumbnailFrame: 40,
  },
  {
    ...getTiktokCatalogEntry("hello-tiktok"),
    component: HelloTiktokDemo,
    durationInFrames: HELLO_TIKTOK_DURATION,
    defaultProps: {},
  },
];

export const getTiktok = (id: string): Tiktok | undefined =>
  tiktoks.find((tiktok) => tiktok.id === id);
