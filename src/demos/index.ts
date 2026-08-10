import type { Demo } from "./types";
import {
  IntroducingMintlifyDemo,
  INTRODUCING_MINTLIFY_DURATION,
} from "./introducing-mintlify";
import {
  IntroducingRemocnStudioDemo,
  INTRODUCING_REMOCN_STUDIO_DURATION,
} from "./introducing-remocn-studio";
import { JitterCheckDemo, JITTER_CHECK_DURATION } from "./jitter-check";
import { JitterCheckBgDemo, JITTER_CHECK_BG_DURATION } from "./jitter-check-bg";
import { getCatalogEntry } from "./catalog";
import {
  IntroducingOpus5Demo,
  INTRODUCING_OPUS_5_DURATION,
} from "./introducing-opus-5";
import { AiAndSocialDemo, AI_AND_SOCIAL_DURATION } from "./ai-and-social";
import { SignupFlowDemo } from "./signup-flow";
import { ChangelogDemo, CHANGELOG_DURATION } from "./changelog";
import { ChatChangelogDemo, CHAT_CHANGELOG_DURATION } from "./chat-changelog";
import { BatchworkDemo, BATCHWORK_DURATION } from "./batchwork";
import { TypographyDemo, TYPOGRAPHY_DURATION } from "./typography";
import { PerfGuardsDemo, PERF_GUARDS_DURATION } from "./perf-guards";
import { AgentSkillsDemo, AGENT_SKILLS_DURATION } from "./agent-skills";
import { RenderSdkDemo, RENDER_SDK_DURATION } from "./render-sdk";
import { FonttrioDemo, FONTTRIO_DURATION } from "./fonttrio";
import { TegamiDemo, TEGAMI_DURATION } from "./tegami";
import {
  SkillChangelogDemo,
  SKILL_CHANGELOG_DURATION,
} from "./skill-changelog";
import { ShadcnDemo, SHADCN_DURATION } from "./shadcn-ui";
import { SponsorLnDemo, SPONSOR_LN_DURATION } from "./sponsor-ln";
import { ShieldcnDemo, SHIELDCN_DURATION } from "./shieldcn";
import { PaperShadersDemo, PAPER_SHADERS_DURATION } from "./paper-shaders";
import {
  SponsorShieldcnDemo,
  SPONSOR_SHIELDCN_DURATION,
} from "./sponsor-shieldcn";
import {
  SponsorReactbitsDemo,
  SPONSOR_REACTBITS_DURATION,
} from "./sponsor-reactbits";
import { SponsorOrcdevDemo, SPONSOR_ORCDEV_DURATION } from "./sponsor-orcdev";
import {
  IntroducingRemocnDemo,
  INTRODUCING_REMOCN_DURATION,
} from "./introducing-remocn";
import {
  NewTransitionsDemo,
  NEW_TRANSITIONS_DURATION,
} from "./new-transitions";
import {
  IntroducingShadcnDemo,
  INTRODUCING_SHADCN_DURATION,
} from "./introducing-shadcn";
import { ShieldcnPlusDemo, SHIELDCN_PLUS_DURATION } from "./shieldcn-plus";
import {
  SponsorCanadianAiDemo,
  SPONSOR_CANADIAN_AI_DURATION,
} from "./sponsor-canadian-ai";
import {
  SponsorGramotionDemo,
  SPONSOR_GRAMOTION_DURATION,
} from "./sponsor-gramotion";
import {
  SponsorShadcnUiKitDemo,
  SPONSOR_SHADCN_UI_KIT_DURATION,
} from "./sponsor-shadcn-ui-kit";
import {
  IntroducingVideorcDemo,
  INTRODUCING_VIDEORC_DURATION,
} from "./introducing-videorc";
import {
  IntroducingTenkitDemo,
  INTRODUCING_TENKIT_DURATION,
} from "./introducing-tenkit";
import {
  IntroducingPrismaDemo,
  INTRODUCING_PRISMA_DURATION,
} from "./introducing-prisma";
import { RemocnNewLogoDemo, REMOCN_NEW_LOGO_DURATION } from "./remocn-new-logo";
import { RemocnIconsDemo, REMOCN_ICONS_DURATION } from "./remocn-icons";
import {
  RemocnIconsOnetakeDemo,
  REMOCN_ICONS_ONETAKE_DURATION,
} from "./remocn-icons-onetake";
import { RemocnIcons3DDemo, REMOCN_ICONS_3D_DURATION } from "./remocn-icons-3d";
import {
  IntroducingShadcnTypesetDemo,
  INTRODUCING_SHADCN_TYPESET_DURATION,
} from "./introducing-shadcn-typeset";
import {
  IntroducingVercelDemo,
  INTRODUCING_VERCEL_DURATION,
} from "./introducing-vercel";
import {
  IntroducingNextjsDemo,
  INTRODUCING_NEXTJS_DURATION,
} from "./introducing-nextjs";
import { RemocnUiDemo, REMOCN_UI_DURATION } from "./remocn-ui";
import { LlmsTxtDemo, LLMS_TXT_DURATION } from "./llms-txt";
import {
  AsciiVariantsDemo,
  ASCII_VARIANTS_DURATION,
} from "./llms-txt-variants";
import {
  ChatTransitionVariantsDemo,
  CHAT_TRANSITION_VARIANTS_DURATION,
} from "./chat-transition-variants";
import { SponsorReuiDemo, SPONSOR_REUI_DURATION } from "./sponsor-reui";
import { AgentSkillDemo, AGENT_SKILL_DURATION } from "./agent-skill";
import { ShadcnAriaDemo, SHADCN_ARIA_DURATION } from "./shadcn-aria";
import { ShowcasesDemo, SHOWCASES_DURATION } from "./showcases";
import {
  FableShowcasesDemo,
  FABLE_SHOWCASES_DURATION,
} from "./fable-showcases";
import { FableFlipbookDemo, FABLE_FLIPBOOK_DURATION } from "./fable-flipbook";
import {
  IntroducingShadscanDemo,
  INTRODUCING_SHADSCAN_DURATION,
} from "./introducing-shadscan";
import { Sponsor21stDemo, SPONSOR_21ST_DURATION } from "./sponsor-21st";
import {
  TransitionLabDemo,
  TRANSITION_LAB_DURATION,
  transitionLabSchema,
} from "./transition-lab";
import {
  RouterRebuildDemo,
  ROUTER_REBUILD_DURATION,
} from "./router-rebuild";
import { SponsorNeonDemo, SPONSOR_NEON_DURATION } from "./sponsor-neon";
import {
  IntroducingLaunchfaDemo,
  INTRODUCING_LAUNCHFA_DURATION,
} from "./introducing-launchfa";
import {
  IntroLaunchfastDemo,
  INTRO_LAUNCHFAST_DURATION,
} from "./Intro-launchfast";
import {
  HtmlInCanvasDemo,
  HTML_IN_CANVAS_DURATION,
} from "./remocn-html-in-canvas";
import {
  PixelateRegionDemo,
  PIXELATE_REGION_DURATION,
} from "./pixelate-region";
import { HeroCrtDemo, HERO_CRT_DURATION } from "./hero-crt";

export * from "./types";

export const demos: Demo[] = [
  {
    ...getCatalogEntry("hero-crt"),
    component: HeroCrtDemo,
    durationInFrames: HERO_CRT_DURATION,
    // 1920x1080 — the size it ships at. `crt-glitch`'s phosphor mask is
    // measured in device pixels, so this composition is authored at delivery
    // resolution rather than rendered large and scaled down.
    width: 1920,
    height: 1080,
    defaultProps: {},
    // Note: in this repo's studio `CrtGlitch` takes its CSS fallback — banded
    // tearing under scanlines and a vignette, with no curvature and no
    // phosphor triads. Chrome 149+ under `chromeMode: "chrome-for-testing"` is
    // what makes the tube real, and only the standalone `node render.mjs`
    // inside ./hero-crt sets it.
    //
    // A quiet frame rather than a torn one: the loop's job is the logo, and
    // the glitch is what happens to it.
    thumbnailFrame: 90,
  },
  {
    ...getCatalogEntry("pixelate-region"),
    component: PixelateRegionDemo,
    durationInFrames: PIXELATE_REGION_DURATION,
    // 1920x1080 — the console is deliberately dense with true small things so
    // the mosaic has something to bite into, and it mushes at 720p.
    width: 1920,
    height: 1080,
    defaultProps: {},
    // Note: in this repo's studio `PixelateRegion` takes its CSS fallback — a
    // plain opaque block per region. Chrome 149+ under
    // `chromeMode: "chrome-for-testing"` is what makes the mosaic real, and
    // only the standalone `node render.mjs` inside ./pixelate-region sets it.
    //
    // The frame the key coarsens into blocks, as the code that covers it
    // finishes writing.
    thumbnailFrame: 262,
  },
  {
    ...getCatalogEntry("remocn-html-in-canvas"),
    component: HtmlInCanvasDemo,
    durationInFrames: HTML_IN_CANVAS_DURATION,
    // 1920x1080 — authored at full HD, not the 1280x720 house default. The
    // shot is deliberately dense with small detail so the ASCII cells and
    // halftone dots have something to bite into, and it mushes at 720p.
    width: 1920,
    height: 1080,
    defaultProps: {},
    // Note: in this repo's studio every canvas component takes its CSS
    // fallback — Chrome 149+ under `chromeMode: "chrome-for-testing"` is what
    // makes them real, and only the standalone `bun run render` inside
    // ./remocn-html-in-canvas sets it. See that folder's index.tsx.
    //
    // The hero pixel, caged, one frame before the colour arrives from a cell
    // it could not have reached.
    thumbnailFrame: 180,
  },
  {
    ...getCatalogEntry("introducing-mintlify"),
    component: IntroducingMintlifyDemo,
    durationInFrames: INTRODUCING_MINTLIFY_DURATION,
    // 1920x1080 — the ribbon field is a 1px stroke over a 24-line stack and
    // reads as mush at the 1280x720 house default.
    width: 1920,
    height: 1080,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("intro-launchfast"),
    component: IntroLaunchfastDemo,
    durationInFrames: INTRO_LAUNCHFAST_DURATION,
    // 1920x1080 — authored at full HD, not the 1280x720 house default
    width: 1920,
    height: 1080,
    defaultProps: {},
    // the filled socket board — the one frame that says what the product is
    thumbnailFrame: 258,
  },
  {
    ...getCatalogEntry("introducing-launchfa"),
    component: IntroducingLaunchfaDemo,
    durationInFrames: INTRODUCING_LAUNCHFA_DURATION,
    // 1920x1080 — this one is authored at full HD, not the 1280x720 house default
    width: 1920,
    height: 1080,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-neon"),
    component: SponsorNeonDemo,
    durationInFrames: SPONSOR_NEON_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-remocn-studio"),
    component: IntroducingRemocnStudioDemo,
    durationInFrames: INTRODUCING_REMOCN_STUDIO_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-opus-5"),
    component: IntroducingOpus5Demo,
    durationInFrames: INTRODUCING_OPUS_5_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("router-rebuild"),
    component: RouterRebuildDemo,
    durationInFrames: ROUTER_REBUILD_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("transition-lab"),
    // FC<Props> vs the catalog's prop-less ComponentType — the props arrive
    // via defaultProps below, so the widening is safe.
    component: TransitionLabDemo as Demo["component"],
    durationInFrames: TRANSITION_LAB_DURATION,
    schema: transitionLabSchema,
    defaultProps: transitionLabSchema.parse({}),
  },
  {
    ...getCatalogEntry("sponsor-21st"),
    component: Sponsor21stDemo,
    durationInFrames: SPONSOR_21ST_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-shadscan"),
    component: IntroducingShadscanDemo,
    durationInFrames: INTRODUCING_SHADSCAN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("jitter-check-bg"),
    component: JitterCheckBgDemo,
    durationInFrames: JITTER_CHECK_BG_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("jitter-check"),
    component: JitterCheckDemo,
    durationInFrames: JITTER_CHECK_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("showcases"),
    component: ShowcasesDemo,
    durationInFrames: SHOWCASES_DURATION,
    defaultProps: {},
    thumbnailFrame: 1000,
  },
  {
    ...getCatalogEntry("fable-flipbook"),
    component: FableFlipbookDemo,
    durationInFrames: FABLE_FLIPBOOK_DURATION,
    defaultProps: {},
    thumbnailFrame: 600,
  },
  {
    ...getCatalogEntry("fable-showcases"),
    component: FableShowcasesDemo,
    durationInFrames: FABLE_SHOWCASES_DURATION,
    defaultProps: {},
    thumbnailFrame: 260,
  },
  {
    ...getCatalogEntry("introducing-prisma"),
    component: IntroducingPrismaDemo,
    durationInFrames: INTRODUCING_PRISMA_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("ai-and-social"),
    component: AiAndSocialDemo,
    durationInFrames: AI_AND_SOCIAL_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("shadcn-aria"),
    component: ShadcnAriaDemo,
    durationInFrames: SHADCN_ARIA_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("agent-skill"),
    component: AgentSkillDemo,
    durationInFrames: AGENT_SKILL_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-reui"),
    component: SponsorReuiDemo,
    durationInFrames: SPONSOR_REUI_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("chat-transition-variants"),
    component: ChatTransitionVariantsDemo,
    durationInFrames: CHAT_TRANSITION_VARIANTS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("llms-txt-variants"),
    component: AsciiVariantsDemo,
    durationInFrames: ASCII_VARIANTS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("llms-txt"),
    component: LlmsTxtDemo,
    durationInFrames: LLMS_TXT_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("remocn-ui"),
    component: RemocnUiDemo,
    durationInFrames: REMOCN_UI_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-nextjs"),
    component: IntroducingNextjsDemo,
    durationInFrames: INTRODUCING_NEXTJS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-vercel"),
    component: IntroducingVercelDemo,
    durationInFrames: INTRODUCING_VERCEL_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-shadcn-typeset"),
    component: IntroducingShadcnTypesetDemo,
    durationInFrames: INTRODUCING_SHADCN_TYPESET_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("remocn-icons-3d"),
    component: RemocnIcons3DDemo,
    durationInFrames: REMOCN_ICONS_3D_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("remocn-icons-onetake"),
    component: RemocnIconsOnetakeDemo,
    durationInFrames: REMOCN_ICONS_ONETAKE_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("remocn-icons"),
    component: RemocnIconsDemo,
    durationInFrames: REMOCN_ICONS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("remocn-new-logo"),
    component: RemocnNewLogoDemo,
    durationInFrames: REMOCN_NEW_LOGO_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-tenkit"),
    component: IntroducingTenkitDemo,
    durationInFrames: INTRODUCING_TENKIT_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-videorc"),
    component: IntroducingVideorcDemo,
    durationInFrames: INTRODUCING_VIDEORC_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-shadcn-ui-kit"),
    component: SponsorShadcnUiKitDemo,
    durationInFrames: SPONSOR_SHADCN_UI_KIT_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-gramotion"),
    component: SponsorGramotionDemo,
    durationInFrames: SPONSOR_GRAMOTION_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-canadian-ai"),
    component: SponsorCanadianAiDemo,
    durationInFrames: SPONSOR_CANADIAN_AI_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("shieldcn-plus"),
    component: ShieldcnPlusDemo,
    durationInFrames: SHIELDCN_PLUS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-shadcn"),
    component: IntroducingShadcnDemo,
    durationInFrames: INTRODUCING_SHADCN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-orcdev"),
    component: SponsorOrcdevDemo,
    durationInFrames: SPONSOR_ORCDEV_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-reactbits"),
    component: SponsorReactbitsDemo,
    durationInFrames: SPONSOR_REACTBITS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("new-transitions"),
    component: NewTransitionsDemo,
    durationInFrames: NEW_TRANSITIONS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("introducing-remocn"),
    component: IntroducingRemocnDemo,
    durationInFrames: INTRODUCING_REMOCN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-shieldcn"),
    component: SponsorShieldcnDemo,
    durationInFrames: SPONSOR_SHIELDCN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("paper-shaders"),
    component: PaperShadersDemo,
    durationInFrames: PAPER_SHADERS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("shieldcn"),
    component: ShieldcnDemo,
    durationInFrames: SHIELDCN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("sponsor-ln"),
    component: SponsorLnDemo,
    durationInFrames: SPONSOR_LN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("shadcn-ui"),
    component: ShadcnDemo,
    durationInFrames: SHADCN_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("skill-changelog"),
    component: SkillChangelogDemo,
    durationInFrames: SKILL_CHANGELOG_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("tegami"),
    component: TegamiDemo,
    durationInFrames: TEGAMI_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("fonttrio"),
    component: FonttrioDemo,
    durationInFrames: FONTTRIO_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("render-sdk"),
    component: RenderSdkDemo,
    durationInFrames: RENDER_SDK_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("agent-skills"),
    component: AgentSkillsDemo,
    durationInFrames: AGENT_SKILLS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("typography"),
    component: TypographyDemo,
    durationInFrames: TYPOGRAPHY_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("perf-guards"),
    component: PerfGuardsDemo,
    durationInFrames: PERF_GUARDS_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("batchwork"),
    component: BatchworkDemo,
    durationInFrames: BATCHWORK_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("chat-changelog"),
    component: ChatChangelogDemo,
    durationInFrames: CHAT_CHANGELOG_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("changelog"),
    component: ChangelogDemo,
    durationInFrames: CHANGELOG_DURATION,
    defaultProps: {},
  },
  {
    ...getCatalogEntry("signup-flow"),
    component: SignupFlowDemo,
    durationInFrames: 230,
    defaultProps: {},
  },
];

export const getDemo = (id: string): Demo | undefined =>
  demos.find((demo) => demo.id === id);
