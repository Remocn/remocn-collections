import { Composition } from "remotion";

import { Main, TOTAL } from "./Main";
import { FPS, H, W } from "./theme";

export function Root() {
  return (
    <Composition
      component={Main}
      // derived from BEATS in Main.tsx — retime the cut there, never here
      durationInFrames={TOTAL}
      fps={FPS}
      height={H}
      id="Main"
      width={W}
    />
  );
}
