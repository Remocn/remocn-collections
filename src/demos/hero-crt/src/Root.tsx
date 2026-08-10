import { Composition } from "remotion";
import { MAIN_DURATION, Main } from "./Main";

export function Root() {
  return (
    <Composition
      component={Main}
      durationInFrames={MAIN_DURATION}
      fps={30}
      height={1080}
      id="Main"
      width={1920}
    />
  );
}
