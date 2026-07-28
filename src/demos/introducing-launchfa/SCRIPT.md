# SCRIPT — remocn ✕ LaunchFast

**VO mode: none (silent narration).** Like its siblings `sponsor-neon`,
`sponsor-reui` and `sponsor-reactbits`, this spot has **no spoken voiceover** —
the on-screen type carries every word, under a `confident minimal tech
underscore` BGM. No TTS track.

642 frames · 21.4s · 30fps · **1920×1080**.

---

## The brand, as verified

Everything below was read off launchfa.st's own compiled Tailwind v4 stylesheet
and markup on **2026-07-28**, not eyeballed off a screenshot.

**LaunchFast's brand colour is black.** Their theme block declares it twice:

```
--color-branding:   #000
--color-launchfast: #000
--color-background: #fff
--color-foreground: #0a0a0a
--color-muted:      #f5f5f5
--color-muted-foreground: #737373
--color-sidebar:    #fafafa
--color-soft:       #e5e5e5
```

The favicon is *named* `purple-icon.png` and decodes to pure black and white —
there is no purple pixel in it. The purple is a filename. Anything that says
this is a purple brand is reading the URL, not the asset.

The **single chromatic utility class in the entire homepage markup** is one
`text-amber-500` (`oklch(76.9% .188 70.08)` ≈ `#f59e0b`), and it is on the
five-star rating beside the builder avatars. That is the whole palette: black,
white, four greys, and one amber spent on social proof.

**Type** is Inter (variable 100–900, self-hosted from Google Fonts), plus their
`--font-mono` system stack. The wordmark is `text-base font-semibold
tracking-tight` — Inter 600 at −0.025em, sentence case.

**Chrome is dotted.** Their header is `border-b border-dotted
border-neutral-200` and every card on the page is `border-soft border-dotted
rounded-xl bg-sidebar`. On a monochrome page this is the only texture the brand
has, and the film uses it for every rule, card and socket.

### The mark

Traced from their favicon (threshold → connected components → Moore boundary →
Douglas-Peucker; see `src/logo.tsx`). It is **four shapes, not one**: a rocket
filling a black disc, plus **three separate speed streaks** trailing off its
lower left. Every scanline of every streak steps exactly −1px in x per +1px in
y, so the streaks are 45° slashes.

**The logo is an object plus its own motion blur.** That 45° exhaust axis is
`AXIS_DEG` and every wipe, push and travel vector in the film is parallel or
perpendicular to it. The brand had a motion language before it had any motion.

---

## Locked on-screen copy

Sentence case, Inter, no letter-spacing, no uppercase, no eyebrow, no badges, no
pills. Everything except the hook is **LaunchFast's own copy, verbatim**.

| # | beat | dwell | on-screen copy (locked) |
|---|------|-------|--------------------------|
| 1 | Hook | 58 | Say hello to my new sponsor |
| 2 | Reveal | 104 | LaunchFast · `launchfa.st` |
| 3 | Positioning | 76 | **Launch your SaaS** / without rebuilding auth, payments, and infra from scratch. |
| 4 | The week | 92 | **Every new project starts the same way:** / lose a week before you write product code. — bar: Login · Billing · Email · Deploy · *product code* |
| 5 | Swap | 132 | No provider lock-in. — Auth · Database · Deploy — Change your mind later without a rewrite. |
| 6 | Proof | 84 | 108 / production starters across / Astro · Next.js · SvelteKit |
| 7 | CTA | 88 | $49 once / One payment. Lifetime updates. No subscription. / ★★★★★ 110 developers already run LaunchFast in production. |
| 8 | Outro | 168 | Remocn ✕ LaunchFast |

### Sources for every line

- **3** is their `<h1>`, split where the promise ends and the qualifier begins.
- **4** is their subheadline: *"Every new project starts the same way: wire up
  login, billing, email, and deploy, and lose a week before you write product
  code."* The bar's four blocks are its four nouns, in its order; the empty tail
  is its last clause.
- **5** is *"No provider lock-in. Use Stripe or Polar, Postgres or MongoDB,
  Resend or Postmark. **Change your mind later without a rewrite.**"* The
  Postgres → Supabase swap in the Database socket is from their other line:
  *"Or swapping Postgres for Supabase halfway through a build?"*
- **6** is /use-cases: *"108 production starters across Next.js, Astro, and
  SvelteKit."*
- **7** is their pricing card (*"Ship this week / $49 once"*), their terms line
  (*"One payment. Lifetime updates. No subscription."*) and their proof line.

### Number rules

`108` counts up on an **exponential**, so it decelerates into its final value
instead of ticking, with `tabular-nums` so the digit box never reflows.

**No `+` suffix** — banned repo-wide. Their proof line reads *"110+ developers
already run LaunchFast in production"*; the film writes **110**. That states
something strictly weaker than they claim, so it stays honest.

### The one amber

`#f59e0b` appears **once in 642 frames**: the five stars in the CTA. Same value,
same object, same job as on their site. It is not a decoration applied to a
call-to-action — twenty seconds of black and white and then five amber stars is
the moment the brand's own restraint breaks, and it only works once.

### The provider marks keep their own colours

Every logo in the swap and proof scenes is the real asset from LaunchFast's own
`/logos/` folder, inlined as a base64 SVG data URI so the render never touches
the network. **They are never recoloured into the film's palette.** That is the
point rather than an oversight: LaunchFast's page is black, white and one amber,
and all the colour on it comes from other people's brands. The integration logos
*are* the palette, and the product is the neutral socket they plug into.

Marks LaunchFast ships only as `.png`/`.ico` (Polar, Postmark, Resend, Creem,
Render, Pirsch) are deliberately absent rather than embedded as 32px bitmaps
that would go to mush at the size this film shows them.

---

## Timing

Dwells `58 / 104 / 76 / 92 / 132 / 84 / 88 / 168` — no two the same, a 2.9×
spread, long shots deliberately next to short ones.

Boundaries `22 / 20 / 22 / 24 / 26 / 20 / 26`:

```
streakWipe(225°) → settle → drop↓ → slide← → rise↑ → slide→ → streakWipe(45°)
```

Two wipes bookend the film; the five boundaries between them are all the house
slide grammar, varied by DIRECTION rather than by mechanism. An earlier cut used
two hard `invertCut`s in the middle and they read as no transition at all — see
MOTION.md.

Every slide/rise must be handed the same frame count as its `linearTiming`; the
spring inside it needs real frames and a presentation only receives progress.

`LAUNCHFA_DURATION` in `src/Main.tsx` is the only source of truth for length. If
the table above and that constant ever disagree, the constant wins.

---

## Render

```bash
npx remotion render src/index.ts Main out/launchfa.mp4 --crf=18 --jpeg-quality=90
npx remotion still  src/index.ts Main out/stills/f188.png --frame=188
```

No `--gl` flag needed — there is no WebGL in this cut. Everything is DOM, SVG
and CSS masks.

Frames worth checking after any change: `47` (the streak band on the seam),
`90` (the mark centred mid-reveal), `132` (the settle), `188` (the dark plate
coming down), `236` (the week bar full, all four labels standing), `256` (the
board sliding in from the right), `330` (three sockets mid-swap), `366` (the
number rising), `424` (the CTA sliding in), `460` (the amber), `620` (the
lockup).
