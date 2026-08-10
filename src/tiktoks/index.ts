import type { Tiktok } from "./types";
import { getTiktokCatalogEntry } from "./catalog";
import { HelloTiktokDemo, HELLO_TIKTOK_DURATION } from "./hello-tiktok";
import {
  Ae01LiquidMetalDemo,
  AE01_LIQUID_METAL_DURATION,
} from "./ae-01-liquid-metal";
import {
  Ae02TvPowerOffDemo,
  AE02_TV_POWER_OFF_DURATION,
} from "./ae-02-tv-power-off";
import {
  Rc01AppleKeynoteDemo,
  RC01_APPLE_KEYNOTE_DURATION,
} from "./rc-01-apple-keynote";
import {
  Rc02StripeGradientDemo,
  RC02_STRIPE_GRADIENT_DURATION,
} from "./rc-02-stripe-gradient";
import {
  Ae03MatrixHeadlineDemo,
  AE03_MATRIX_HEADLINE_DURATION,
} from "./ae-03-matrix-headline";
import {
  Ae04SmokeTransitionDemo,
  AE04_SMOKE_TRANSITION_DURATION,
} from "./ae-04-smoke-transition";
import {
  Rc03IosUnlockDemo,
  RC03_IOS_UNLOCK_DURATION,
} from "./rc-03-ios-unlock";
import {
  Tut01FiveTransitionsDemo,
  TUT01_FIVE_TRANSITIONS_DURATION,
} from "./tut-01-five-transitions";
import {
  Ae05HandwriteDemo,
  AE05_HANDWRITE_DURATION,
} from "./ae-05-handwrite";
import {
  Rc04TheMatrixDemo,
  RC04_THE_MATRIX_DURATION,
} from "./rc-04-the-matrix";
import {
  Eng01RateTransitionDemo,
  ENG01_RATE_TRANSITION_DURATION,
} from "./eng-01-rate-transition";
import {
  Tut02StopHardCutsDemo,
  TUT02_STOP_HARD_CUTS_DURATION,
} from "./tut-02-stop-hard-cuts";
import {
  Ae06MetaballsDemo,
  AE06_METABALLS_DURATION,
} from "./ae-06-metaballs";
import {
  Eng02AePremiereOrCodeDemo,
  ENG02_AE_PREMIERE_OR_CODE_DURATION,
} from "./eng-02-ae-premiere-or-code";
import { Rc05Vhs1994Demo, RC05_1994_VHS_DURATION } from "./rc-05-1994-vhs";
import {
  Tut03ThreeTextAnimationsDemo,
  TUT03_THREE_TEXT_ANIMATIONS_DURATION,
} from "./tut-03-three-text-animations";
import {
  Ae07WhipPanPromoDemo,
  AE07_WHIP_PAN_PROMO_DURATION,
} from "./ae-07-whip-pan-promo";
import {
  Rc06ShotOnIphoneDemo,
  RC06_SHOT_ON_IPHONE_DURATION,
} from "./rc-06-shot-on-iphone";
import {
  Eng03WhichGlitchDemo,
  ENG03_WHICH_GLITCH_DURATION,
} from "./eng-03-which-glitch";
import {
  Tut04FakeALiveDemoDemo,
  TUT04_FAKE_A_LIVE_DEMO_DURATION,
} from "./tut-04-fake-a-live-demo";
import { Ae08HologramDemo, AE08_HOLOGRAM_DURATION } from "./ae-08-hologram";
import {
  Rc07ChatStreamDemo,
  RC07_CHAT_STREAM_DURATION,
} from "./rc-07-chat-stream";
import {
  Eng04PickBackgroundDemo,
  ENG04_PICK_BACKGROUND_DURATION,
} from "./eng-04-pick-background";
import {
  Tut05AnatomyOfADemoDemo,
  TUT05_ANATOMY_DURATION,
} from "./tut-05-anatomy-of-a-demo";
import {
  Ae09SlotMachinePricingDemo,
  AE09_SLOT_MACHINE_DURATION,
} from "./ae-09-slot-machine-pricing";
import {
  Rc08MovieTextingDemo,
  RC08_MOVIE_TEXTING_DURATION,
} from "./rc-08-movie-texting";
import {
  Tut06BackgroundVibeDemo,
  TUT06_BACKGROUND_VIBE_DURATION,
} from "./tut-06-background-vibe";
import {
  Eng05HowManyFramesDemo,
  ENG05_HOW_MANY_FRAMES_DURATION,
} from "./eng-05-how-many-frames";
import {
  Ae10IconsAliveDemo,
  AE10_ICONS_ALIVE_DURATION,
} from "./ae-10-icons-alive";
import {
  Tut07NumbersAliveDemo,
  TUT07_NUMBERS_ALIVE_DURATION,
} from "./tut-07-numbers-alive";
import {
  Eng06EightLinesDemo,
  ENG06_8_LINES_DURATION,
} from "./eng-06-8-lines-of-code";
import { Ae11GodRaysDemo, AE11_GOD_RAYS_DURATION } from "./ae-11-god-rays";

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
    ...getTiktokCatalogEntry("ae-02-tv-power-off"),
    component: Ae02TvPowerOffDemo,
    durationInFrames: AE02_TV_POWER_OFF_DURATION,
    defaultProps: {},
    thumbnailFrame: 68,
  },
  {
    ...getTiktokCatalogEntry("rc-01-apple-keynote"),
    component: Rc01AppleKeynoteDemo,
    durationInFrames: RC01_APPLE_KEYNOTE_DURATION,
    defaultProps: {},
    thumbnailFrame: 40,
  },
  {
    ...getTiktokCatalogEntry("rc-02-stripe-gradient"),
    component: Rc02StripeGradientDemo,
    durationInFrames: RC02_STRIPE_GRADIENT_DURATION,
    defaultProps: {},
    thumbnailFrame: 160,
  },
  {
    ...getTiktokCatalogEntry("ae-03-matrix-headline"),
    component: Ae03MatrixHeadlineDemo,
    durationInFrames: AE03_MATRIX_HEADLINE_DURATION,
    defaultProps: {},
    thumbnailFrame: 95,
  },
  {
    ...getTiktokCatalogEntry("ae-04-smoke-transition"),
    component: Ae04SmokeTransitionDemo,
    durationInFrames: AE04_SMOKE_TRANSITION_DURATION,
    defaultProps: {},
    thumbnailFrame: 60,
  },
  {
    ...getTiktokCatalogEntry("rc-03-ios-unlock"),
    component: Rc03IosUnlockDemo,
    durationInFrames: RC03_IOS_UNLOCK_DURATION,
    defaultProps: {},
    thumbnailFrame: 150,
  },
  {
    ...getTiktokCatalogEntry("tut-01-five-transitions"),
    component: Tut01FiveTransitionsDemo,
    durationInFrames: TUT01_FIVE_TRANSITIONS_DURATION,
    defaultProps: {},
    thumbnailFrame: 30,
  },
  {
    ...getTiktokCatalogEntry("ae-05-handwrite"),
    component: Ae05HandwriteDemo,
    durationInFrames: AE05_HANDWRITE_DURATION,
    defaultProps: {},
    thumbnailFrame: 92,
  },
  {
    ...getTiktokCatalogEntry("rc-04-the-matrix"),
    component: Rc04TheMatrixDemo,
    durationInFrames: RC04_THE_MATRIX_DURATION,
    defaultProps: {},
    thumbnailFrame: 100,
  },
  {
    ...getTiktokCatalogEntry("eng-01-rate-transition"),
    component: Eng01RateTransitionDemo,
    durationInFrames: ENG01_RATE_TRANSITION_DURATION,
    defaultProps: {},
    thumbnailFrame: 30,
  },
  {
    ...getTiktokCatalogEntry("tut-02-stop-hard-cuts"),
    component: Tut02StopHardCutsDemo,
    durationInFrames: TUT02_STOP_HARD_CUTS_DURATION,
    defaultProps: {},
    thumbnailFrame: 25,
  },
  {
    ...getTiktokCatalogEntry("ae-06-metaballs"),
    component: Ae06MetaballsDemo,
    durationInFrames: AE06_METABALLS_DURATION,
    defaultProps: {},
    thumbnailFrame: 40,
  },
  {
    ...getTiktokCatalogEntry("eng-02-ae-premiere-or-code"),
    component: Eng02AePremiereOrCodeDemo,
    durationInFrames: ENG02_AE_PREMIERE_OR_CODE_DURATION,
    defaultProps: {},
    thumbnailFrame: 200,
  },
  {
    ...getTiktokCatalogEntry("rc-05-1994-vhs"),
    component: Rc05Vhs1994Demo,
    durationInFrames: RC05_1994_VHS_DURATION,
    defaultProps: {},
    thumbnailFrame: 120,
  },
  {
    ...getTiktokCatalogEntry("tut-03-three-text-animations"),
    component: Tut03ThreeTextAnimationsDemo,
    durationInFrames: TUT03_THREE_TEXT_ANIMATIONS_DURATION,
    defaultProps: {},
    thumbnailFrame: 150,
  },
  {
    ...getTiktokCatalogEntry("ae-07-whip-pan-promo"),
    component: Ae07WhipPanPromoDemo,
    durationInFrames: AE07_WHIP_PAN_PROMO_DURATION,
    defaultProps: {},
    thumbnailFrame: 40,
  },
  {
    ...getTiktokCatalogEntry("rc-06-shot-on-iphone"),
    component: Rc06ShotOnIphoneDemo,
    durationInFrames: RC06_SHOT_ON_IPHONE_DURATION,
    defaultProps: {},
    thumbnailFrame: 132,
  },
  {
    ...getTiktokCatalogEntry("eng-03-which-glitch"),
    component: Eng03WhichGlitchDemo,
    durationInFrames: ENG03_WHICH_GLITCH_DURATION,
    defaultProps: {},
    thumbnailFrame: 45,
  },
  {
    ...getTiktokCatalogEntry("tut-04-fake-a-live-demo"),
    component: Tut04FakeALiveDemoDemo,
    durationInFrames: TUT04_FAKE_A_LIVE_DEMO_DURATION,
    defaultProps: {},
    thumbnailFrame: 120,
  },
  {
    ...getTiktokCatalogEntry("ae-08-hologram"),
    component: Ae08HologramDemo,
    durationInFrames: AE08_HOLOGRAM_DURATION,
    defaultProps: {},
    thumbnailFrame: 30,
  },
  {
    ...getTiktokCatalogEntry("rc-07-chat-stream"),
    component: Rc07ChatStreamDemo,
    durationInFrames: RC07_CHAT_STREAM_DURATION,
    defaultProps: {},
    thumbnailFrame: 210,
  },
  {
    ...getTiktokCatalogEntry("eng-04-pick-background"),
    component: Eng04PickBackgroundDemo,
    durationInFrames: ENG04_PICK_BACKGROUND_DURATION,
    defaultProps: {},
    thumbnailFrame: 40,
  },
  {
    ...getTiktokCatalogEntry("tut-05-anatomy-of-a-demo"),
    component: Tut05AnatomyOfADemoDemo,
    durationInFrames: TUT05_ANATOMY_DURATION,
    defaultProps: {},
    thumbnailFrame: 300,
  },
  {
    ...getTiktokCatalogEntry("ae-09-slot-machine-pricing"),
    component: Ae09SlotMachinePricingDemo,
    durationInFrames: AE09_SLOT_MACHINE_DURATION,
    defaultProps: {},
    thumbnailFrame: 130,
  },
  {
    ...getTiktokCatalogEntry("rc-08-movie-texting"),
    component: Rc08MovieTextingDemo,
    durationInFrames: RC08_MOVIE_TEXTING_DURATION,
    defaultProps: {},
    thumbnailFrame: 270,
  },
  {
    ...getTiktokCatalogEntry("tut-06-background-vibe"),
    component: Tut06BackgroundVibeDemo,
    durationInFrames: TUT06_BACKGROUND_VIBE_DURATION,
    defaultProps: {},
    thumbnailFrame: 350,
  },
  {
    ...getTiktokCatalogEntry("eng-05-how-many-frames"),
    component: Eng05HowManyFramesDemo,
    durationInFrames: ENG05_HOW_MANY_FRAMES_DURATION,
    defaultProps: {},
    thumbnailFrame: 20,
  },
  {
    ...getTiktokCatalogEntry("ae-10-icons-alive"),
    component: Ae10IconsAliveDemo,
    durationInFrames: AE10_ICONS_ALIVE_DURATION,
    defaultProps: {},
    thumbnailFrame: 30,
  },
  {
    ...getTiktokCatalogEntry("tut-07-numbers-alive"),
    component: Tut07NumbersAliveDemo,
    durationInFrames: TUT07_NUMBERS_ALIVE_DURATION,
    defaultProps: {},
    thumbnailFrame: 250,
  },
  {
    ...getTiktokCatalogEntry("eng-06-8-lines-of-code"),
    component: Eng06EightLinesDemo,
    durationInFrames: ENG06_8_LINES_DURATION,
    defaultProps: {},
    thumbnailFrame: 60,
  },
  {
    ...getTiktokCatalogEntry("ae-11-god-rays"),
    component: Ae11GodRaysDemo,
    durationInFrames: AE11_GOD_RAYS_DURATION,
    defaultProps: {},
    thumbnailFrame: 70,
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
