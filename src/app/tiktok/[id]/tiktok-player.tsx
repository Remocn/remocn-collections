"use client";

import dynamic from "next/dynamic";
import { getTiktok, TIKTOK_VIDEO } from "@/tiktoks";

const Player = dynamic(() => import("@remotion/player").then((m) => m.Player), {
  ssr: false,
});

export function TiktokPlayer({ id }: { id: string }) {
  const tiktok = getTiktok(id);
  if (!tiktok) return null;

  const fps = tiktok.fps ?? TIKTOK_VIDEO.fps;
  const width = tiktok.width ?? TIKTOK_VIDEO.width;
  const height = tiktok.height ?? TIKTOK_VIDEO.height;

  return (
    // Vertical stage: constrained to a phone-ish column instead of full width.
    <div
      className="mx-auto mt-8 w-full max-w-[420px] overflow-hidden rounded-[min(1.5vw,14px)] outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Player
        component={tiktok.component}
        durationInFrames={tiktok.durationInFrames}
        fps={fps}
        compositionWidth={width}
        compositionHeight={height}
        inputProps={tiktok.defaultProps ?? {}}
        controls
        autoPlay
        loop
        style={{ width: "100%" }}
      />
    </div>
  );
}
