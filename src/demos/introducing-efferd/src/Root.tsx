import { Composition } from "remotion";
import { Main } from "./Main";
import { DURATION, FPS, HEIGHT, WIDTH } from "./timeline";

export function Root() {
  return (
    <Composition
      component={Main}
      durationInFrames={DURATION}
      fps={FPS}
      height={HEIGHT}
      id="Main"
      width={WIDTH}
    />
  );
}
