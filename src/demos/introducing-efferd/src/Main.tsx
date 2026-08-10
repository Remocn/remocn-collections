import { useCallback, useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Sequence,
  staticFile,
} from "remotion";
import { BannerBreak } from "./breaks/BannerBreak";
import { ClaimsBreak } from "./breaks/ClaimsBreak";
import { HeadlineBreak } from "./breaks/HeadlineBreak";
import { MarkSwapBreak } from "./breaks/MarkSwapBreak";
import { OneLinerBreak } from "./breaks/OneLinerBreak";
import { QuestionBreak } from "./breaks/QuestionBreak";
import { QuoteBreak } from "./breaks/QuoteBreak";
import { fontsReady, sans } from "./fonts";
import { Grain, Ground } from "./scenes/Ground";
import { Lockup } from "./scenes/Lockup";
import { MarkAssembly } from "./scenes/MarkAssembly";
import { dark } from "./theme";
import { beat } from "./timeline";
import { AuthTile } from "./tiles/AuthTile";
import { CatalogTile } from "./tiles/CatalogTile";
import { DashboardTile } from "./tiles/DashboardTile";
import { FeaturesTile } from "./tiles/FeaturesTile";
import { InstallTile } from "./tiles/InstallTile";
import { IntegrationsTile } from "./tiles/IntegrationsTile";
import { PricingTile } from "./tiles/PricingTile";
import { TestimonialTile } from "./tiles/TestimonialTile";

/**
 * introducing efferd — one conveyor, 1202 frames, no transitions.
 *
 * There is no `<TransitionSeries>` here and there is no cut. Every beat is a
 * plain `<Sequence>` on the same ground, and neighbours overlap by six frames
 * so that the outgoing slab is always still leaving when the next one starts
 * arriving. That overlap is the film's whole answer to «переходы должны быть
 * такие чтобы сцены не заканчивались полностью».
 *
 * Beat starts are derived in `timeline.ts`, never typed here — and the
 * soundtrack is derived from the same file, so the score cannot drift from the
 * cut either.
 */

/** Every beat runs a few frames past its life so the launch can finish. */
const TAIL = 4;

function Slab({
  id,
  children,
}: {
  id: Parameters<typeof beat>[0];
  children: (life: number) => React.ReactNode;
}) {
  const { start, life } = beat(id);
  return (
    <Sequence durationInFrames={life + TAIL} from={start} layout="none">
      {children(life)}
    </Sequence>
  );
}

export function Main() {
  // Stills race the screenshot otherwise and capture the fallback face.
  const [handle] = useState(() => delayRender("efferd fonts"));
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    await fontsReady();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setLoaded(true);
        continueRender(handle);
      }),
    );
  }, [handle]);

  useEffect(() => {
    load();
  }, [load]);

  if (!loaded) {
    return <AbsoluteFill style={{ background: dark.background }} />;
  }

  return (
    <AbsoluteFill style={{ background: dark.background, fontFamily: sans }}>
      {/**
       * Synthesised from this film's own beat map by `scripts/make-audio.ts`,
       * which imports `timeline.ts` the way this file does. Retime a beat and
       * re-run `bun run scripts/make-audio.ts`; every hit moves with it. There
       * is no tempo grid to fall out of step with — the cut is the rhythm.
       */}
      <Audio src={staticFile("soundtrack.wav")} />

      <Ground />

      <Slab id="mark">{(life) => <MarkAssembly life={life} />}</Slab>

      <Slab id="auth">{(life) => <AuthTile life={life} />}</Slab>
      <Slab id="headlineBreak">{(life) => <HeadlineBreak life={life} />}</Slab>

      <Slab id="features">{(life) => <FeaturesTile life={life} />}</Slab>
      <Slab id="bannerBreak">{(life) => <BannerBreak life={life} />}</Slab>

      <Slab id="dashboard">{(life) => <DashboardTile life={life} />}</Slab>
      <Slab id="oneLinerBreak">{(life) => <OneLinerBreak life={life} />}</Slab>

      <Slab id="pricing">{(life) => <PricingTile life={life} />}</Slab>
      <Slab id="markSwap">{(life) => <MarkSwapBreak life={life} />}</Slab>

      <Slab id="integrations">{(life) => <IntegrationsTile life={life} />}</Slab>
      <Slab id="claimsBreak">{(life) => <ClaimsBreak life={life} />}</Slab>

      <Slab id="testimonial">{(life) => <TestimonialTile life={life} />}</Slab>
      <Slab id="questionBreak">{(life) => <QuestionBreak life={life} />}</Slab>

      <Slab id="catalog">{(life) => <CatalogTile life={life} />}</Slab>
      <Slab id="quoteBreak">{(life) => <QuoteBreak life={life} />}</Slab>

      <Slab id="install">{(life) => <InstallTile life={life} />}</Slab>

      <Sequence from={beat("lockup").start} layout="none">
        <Lockup />
      </Sequence>

      <Grain />
    </AbsoluteFill>
  );
}
