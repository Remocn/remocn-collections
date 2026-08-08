import { Composition } from "remotion";

import { DURATION, FPS } from "./beats";
import { FRAME_H, FRAME_W } from "./film";
import { Main } from "./Main";

export function Root() {
  return (
    <Composition
      component={Main}
      durationInFrames={DURATION}
      fps={FPS}
      height={FRAME_H}
      id="Main"
      width={FRAME_W}
    />
  );
}
