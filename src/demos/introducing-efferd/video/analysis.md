# Analysis — introducing efferd

## Topic

**Efferd** — a paid library of ready-made **shadcn/ui blocks**.
Homepage headline (verbatim): *"Beautiful shadcn/ui Blocks for Busy & Smart devs."*
Sub: *"Save hours of design time with clean, ready-to-use shadcn blocks that just
work — modern, responsive, and built for speed."*
Tagline / footer line: **"Less effort. More effect."**
Built by Shaban (@shabanhr), © 2026 Efferd, mail@efferd.com.

It is **not** a component library in `node_modules`. Its own claim, verbatim:
*"Zero abstraction. The code lives in your project, not in node_modules."*
You install a block with `npx shadcn@latest add @efferd/auth-1`.

201 registry items today, 166 of them blocks, across 17 categories.

## Goal of the film

Make a viewer who already writes React understand, without narration, that
efferd is **a stack of finished, real UI you can pull into a project one command
at a time** — and that the UI is good.

The trap this film has to avoid is the one recorded in
`panels-with-headlines-are-boring`: three films were rejected because the
wrapper kept changing and the contents never did. Here the contents *are* the
product, so the film shows **real efferd blocks with their real copy and their
real numbers** — an auth screen, a stats row, a pricing card, a countries table,
an integrations grid — never an abstract metaphor for "components".

Secondary, and it is the client's own joke to inherit: efferd's wall of love is
funny about itself ("This library is so bad! Don't use it!"). The film does not
need to be solemn.

## Audience

React / Next.js developers who already use shadcn/ui and recognise a Card, a
Badge and a `npx shadcn add` line on sight. They do not need "what is a block"
explained; they need to see the quality and the count.

## Target duration

**30 s — 900 frames @ 30 fps, 1920×1080.**

Assumption, stated so it can be corrected: the person asked for a *dynamic* film
with a specific overlapping tile rhythm. That rhythm costs ~2.6–3.8 s per tile.
Eight tiles plus an opener and a lockup lands at exactly 30 s with nothing
padded — the working figure was 36 s until the beat map was laid out in
`script.md`. If a longer cut is wanted it is **more tiles, not longer holds**: a
longer hold is a scene coming to rest, which is the one thing this film may not
do. If it is a 15 s social cut, the tile list is what shrinks.

## What the person asked for, in their words

1. An *introducing* video for efferd.
2. **Dynamic.** Every boundary must be one where **the scenes do not finish** —
   the outgoing element is still mid-animation when the next one starts.
3. A three-pass motion note, quoted in full in `motion.md`, whose thesis is:
   *"Nothing in the scene ever reaches zero speed."* Rest reads as cheap.
4. **Use efferd's actual blocks and components as the demo material.**

Point 3 overrides two house habits and I am taking it as given:
- the house settle grammar says *"scenes hold perfectly still between
  transitions"* — here they must not;
- the standing rule *"text entrances travel on X, never Y"* — the brief asks
  for words pushed **up** through their own windows. Mitigations are recorded
  in `motion.md`; the request wins.

## Sources

| Source | What was taken from it |
| --- | --- |
| `https://efferd.com/` (raw HTML, 473 KB) | headline, sub, tagline, section headings, category names + block counts, CTA labels, nav, FAQ, footer, wall-of-love quotes |
| `https://efferd.com/_next/static/chunks/2a3b70144f896b07.css` | the live compiled stylesheet — every `:root` and `.dark` token, radius, type scale |
| `https://efferd.com/blocks` | *"Explore beautiful shadcn blocks"* + the full category list with counts |
| `https://efferd.com/r/registry.json` | the public shadcn registry index — 201 items, names, deps |
| `https://efferd.com/r/<name>.json` | **real source code** for logo, hero-1/2/3, auth-1/3/5, features-1/3/5, pricing-1/3, testimonials-1/4, integrations-1/5, logo-cloud-1/4, cta-1, header-1, footer-1, contact-1, blogs-1, not-found-1, image-gallery-1, dashboard-2, dashboard-5, decor-icon, grid-filler, full-width-divider, outline-text, text-effect, indicator, infinite-slider |
| `components/logo.tsx` from the registry | the authentic `LogoIcon` (viewBox `0 -2.5 29 29`) and `Logo` wordmark (viewBox `0 0 114 24`) path data — rasterised and looked at, not guessed |

Some registry entries are gated and return `files: []` — `dashboard-1`,
`dashboard-9`, `app-shell-*`, `header-3/5`, `faqs-3`, `cta-7`. Enough is open
that nothing in this film has to be invented: **every string and every number
on screen comes from a real efferd block.**

## Real material the film will put on screen

- **auth-1** — "Sign In or Join Now!", "login or create your efferd account.",
  Continue with Google / Continue with GitHub.
- **dashboard-2 / stats.tsx** — Active users **847** +3.1 · Revenue **$18,290**
  +12.4 · Conversion Rate **3.28%** −0.4 · New signups **142** +8.7,
  each "vs last week".
- **dashboard-5 / top-countries.tsx** — United States 6120 +5.2 · Germany 2840
  +8.1 · United Kingdom 1960 −1.4 · France 1420 +3.6 · Canada 1180 +0.9 ·
  Netherlands 890 +12.2.
- **pricing-1** — "Pricing Based on Your Success", Monthly $7.99 (11% off) /
  Yearly $6.99 (22% off), "Start Your Journey" / "Get Started Now".
- **features-1** — Lightning Fast · Secure by Design · Real-time Sync · Global
  Scale, with their one-line descriptions.
- **integrations-1** — Vercel, OpenAI, Supabase, Notion.
- **testimonials-1** — Guillermo Rauch, CEO Vercel, quoting efferd.
- **cta-1** — "Let your plans shape the future." / Contact Sales / Get Started.
- **The install line**, verbatim from the homepage terminal:
  `npx shadcn@latest add @efferd/auth-1` → ✔ Checking registry. ✔ Installing
  dependencies. ✔ Created 1 file. `- components/auth-page.tsx` ✔ Done.
- **The category counts**, verbatim: Auth 14 · Hero 9 · Features 10 ·
  Dashboard 10 · App Shell 10 · Header 14 · Footer 14 · CTA 20 ·
  Integrations 12 · Logo Cloud 11 · FAQs 8 · Contact 11 · Pricing 7 ·
  Testimonials 8 · Blog 5.

Two efferd signatures worth stealing as *drawing*, not as decoration:
- **`DecorIcon`** — a thin `+` crosshair pinned half-outside each corner of a
  card. It is on the pricing block and it is the most recognisable efferd tell.
- **`FullWidthDivider`** and the faded vertical hairlines in hero-1 — efferd
  draws the *page grid*, not just the card.

## Non-goals

- No `staticFile` and no remote images: this is a standalone project inside the
  parent repo, so assets are inline SVG or nothing. Third-party wordmarks that
  only exist as remote SVG (`storage.efferd.com`) are re-drawn inline only where
  the path is authentic, otherwise the block is shown without them.
- No Tailwind. This project has no `@remotion/tailwind-v4`; the UI layer is
  inline styles driven by the extracted tokens. That also removes the
  `transition-*`-on-wall-clock hazard for free.
- No abstract "what is a component" scene.
