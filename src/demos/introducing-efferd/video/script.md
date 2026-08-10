# Script — introducing efferd

**1202 frames · 40.1 s · 1920×1080 · 30 fps · no voice-over, no music track.**

> **Revision, after the first cut was watched.** Two notes came back and both
> were right.
>
> **The drift is gone.** The slow `1 → 1.08` grow on every card is removed. It
> was the source of the shimmer, and once the shimmer had been chased through
> integer geometry twice it was clear the cost was permanent and the benefit was
> a scale change nobody could name. "Nothing reaches zero speed" now rests on
> the parts that were always doing the work: data ramps that outlive their tile,
> content still arriving when the crouch starts, and the crouch-stretch-launch.
>
> **Breaks were added, and they are the bigger change.** Eight slabs in a row is
> a list. The wrapper kept changing and nothing else did — the exact failure
> recorded against three earlier films. A break is not a card: no slab, no
> border, type and geometry straight on the ground, so after three seconds of
> framed UI the absence of the frame is the event.
>
> There are now **seven of them, and no two slabs are adjacent** — the second
> pass added three, the third pass took it to one between every block after the
> note that the cards were still all arriving the same way. Each is a different
> shape; all the copy is efferd's own, from the homepage, the wall of love and
> the FAQ.
>
> The beat map below is current; the eight blocks and their copy are unchanged
> apart from `integrations-1`, whose hold was cut from 90 to 78 frames because
> its body copy is efferd's lorem placeholder and it does not reward a long
> look.

Revised down from the 36 s working assumption in `analysis.md`. The conveyor
rhythm the person asked for costs ~2.6–3.8 s per tile, and at eight tiles plus
an opener and a lockup the film lands at exactly 30 s with nothing padded. If a
longer cut is wanted, it is more tiles, not longer holds — a longer hold is a
scene coming to rest, which is the one thing this film may not do.

## The shape

The film is a **vertical conveyor**. Blocks whip up into frame from below, become
real efferd UI, and launch off the top while the next one is already on its way
up. Nothing ever arrives and waits. The mark is the first thing on the belt and
the last thing off it.

There is no narration and there are no captions written for this film. **Every
word on screen is efferd's own** — from the site or from the block source in
their public registry. The only line the film authors is the arrangement.

## Scene 1 — the mark assembles · f0–96 · 3.2 s

**On screen.** Frame 0 is already in motion: six black-on-black block tiles are
mid-flight, tracking along the grid axes toward centre. They interlock into the
efferd mark — the stepped E — which is exactly what those tiles are in the real
logo. The mark then creeps 1 → 1.05, crouches, and launches off the top on the
same curve every card in the film will use.

**Text.** None. The opener is the mark assembling; the name is held for the end.

**Why.** A company that sells blocks has a logo made of blocks. Establishing the
tile as the unit here means the film never has to explain what a "block" is —
the first card that flies up is visibly the same object at product scale.

**Beats.** f0–30 tiles arrive and lock (staggered, power4.out) · f26–52 the mark
grows 1 → 1.05 · f76–84 crouch scaleY 0.93 · f84–96 launch. Tile 1's icon is
already rising at f84.

## The beat map

**Seven breaks, and no two slabs are ever adjacent.** That is the rule. Eight
cards arriving the same way in a row reads as a list however good each one is.

| # | beat | frames | kind |
| --- | --- | --- | --- |
| 1 | the mark assembles | 0–90 | opener |
| 2 | `auth-1` | 84–174 | slab |
| 3 | **the headline** | 168–222 | break · statement |
| 4 | `features-1` | 216–306 | slab |
| 5 | **"Introducing Dashboards"** | 300–342 | break · banner |
| 6 | `dashboard-2` | 336–444 | slab |
| 7 | **"efferd, for shadcn nerd."** | 438–486 | break · one-liner |
| 8 | `pricing-1` | 480–570 | slab |
| 9 | **the mark swaps its own blocks** | 564–630 | break · wordless |
| 10 | `integrations-1` | 624–702 | slab |
| 11 | **five claims** | 696–750 | break · list |
| 12 | `testimonials-1` | 744–834 | slab |
| 13 | **"Can I use Efferd for client projects?"** | 828–876 | break · question |
| 14 | the catalogue | 870–960 | slab |
| 15 | **shadcn: "Stunning. Amazing job."** | 954–1008 | break · quote |
| 16 | the install | 1002–1110 | slab |
| 17 | the lockup | 1104–1200 | close |

Every break is a different **shape**, because seven identical statement cards
would only be a second kind of list:

| break | copy source | shape |
| --- | --- | --- |
| headline | the homepage H1 | 92 px, two-tone |
| banner | their own top-of-page pill | 40 px next to 104 px on one baseline |
| one-liner | wall of love, @Spacing_Whale | one line alone; sparsest frame in the film |
| mark swap | — | no words at all |
| claims | five section headings | five short lines stacked, rules wiping |
| question | the FAQ's first entry | a question, then its answer — two beats in one break |
| quote | wall of love, @shadcn | attribution first, quote second, frameless |

Three of them are worth their placement specifically:

- **"Introducing Dashboards"** sits immediately before the dashboard slab, so
  the film says the word and then shows the thing. It is efferd's own current
  announcement banner doing an editor's job.
- **shadcn's quote** lands just before the install beat — the moment a viewer is
  deciding whether to type the command. The author of shadcn/ui endorsing a
  shadcn/ui block library needs no framing, so it gets none. It is kept far from
  the Rauch testimonial slab so the film never plays two quotes in a row.
- **The FAQ** is the only thing in the cut that answers a buying objection, and
  it is the objection a developer actually has.

### Break 1 · the headline — f258–312 · 1.8 s

efferd's actual homepage H1, full frame, no card:

> Beautiful ◍ **shadcn/ui** Blocks
> for **Busy** & **Smart** devs.
> Save hours of design time with clean, ready-to-use shadcn blocks
> that just work — modern, responsive, and built for speed.

Placed after two real blocks rather than before them: the claim is worth more
once you have seen an auth screen and a feature row. The two-tone is theirs —
the run sits at 62% and the words they bold come back to full white. (Their
actual `bg-clip-text` gradient could not survive the word-window device; the
reason is in `review.md`.)

### Break 2 · the mark swaps its own blocks — f492–558 · 2.2 s

No words at all, and the only beat in the film with none.

The mark's six tiles fire out sideways on `pow5In` — the launch curve, turned
90° — and six arrive from the opposite side on a spring to take their place.
Because every tile is a clip of the same real logo, the mark that re-locks is
byte-identical to the one that left. **Blocks go, blocks come, the thing stays
itself**: efferd's whole pitch performed by its own trademark.

It sits at the centre of the film because that is where the conveyor was
starting to read as a list.

### Break 3 · five claims — f720–774 · 1.8 s

efferd's five section headings, verbatim, stacked as a list with a rule wiping
in under each:

> **Shadcn Everywhere** — Next.js, TanStack — any React framework you choose.
> **Powered by Primitives** — Radix UI and Base UI, both supported.
> **Iconic Flexibility** — Lucide, Tabler, HugeIcons, Phosphor, Remix Icon.
> **Registry Ready** — The code lives in your project, not in node_modules.
> **Responsive by Default** — From mobile to ultra-wide.

Five short lines arriving six frames apart is a deliberately different shape
from break 1's single 92 px statement. A viewer reads two identical treatments
as repetition however good the copy is.

## The slabs

Eight tiles. Each one is a **real efferd block, with its real copy and its real
numbers**, rebuilt from the source at `https://efferd.com/r/<name>.json`. Frame
numbers in the sections below predate the breaks — the table above is current.
The copy is not affected.

Every tile runs the same cycle (`motion.md` has the frame math): icon whips up
from below → morphs into the full card → card grows through the whole hold →
crouch → launch off the top, with the next icon already rising through the last
twelve frames.

### T1 · `auth-1` — f84–174 · 3.0 s

**On screen.** The efferd auth screen. The efferd mark, small, top-left of the
card; then the heading; then the two provider buttons stacking in; the legal
line last. A field of slow particles behind it, which is what `auth-1` actually
ships (`<Particles color="#666666" quantity={120} />`).

**Text** — verbatim from `auth-1/index.tsx`:
> **Sign In or Join Now!**
> login or create your efferd account.
> ⌾ Continue with Google
> ⌾ Continue with GitHub
> By clicking continue, you agree to our Terms of Service and Privacy Policy.

**Why first.** It is the simplest block to read at speed, and it is the exact
block the install line in T8 installs. That is the film's one long rhyme.

### T2 · `features-1` — f162–252 · 3.0 s

**On screen.** The four-up feature row, split by the vertical hairlines that
fade at both ends (`from-foreground/6 via-foreground/25 to-foreground/6`) —
efferd draws the page grid, not just the card. Each icon strokes on as its
column arrives.

**Text** — verbatim:
> **Lightning Fast** · Blazing fast edge performance.
> **Secure by Design** · Security by design, zero config.
> **Real-time Sync** · Real-time sync across devices.
> **Global Scale** · Instant global deployment.

### T3 · `dashboard-2` — f240–354 · 3.8 s · the long one

**On screen.** A fragment of the real dashboard grid: the four stat cards across
the top, the **Net revenue** bar chart below, square-cornered and separated by
1 px of border colour exactly as `dashboard-2/dashboard.tsx` lays them out.

The four counters roll up. The seven bars grow. **Neither finishes.** The crouch
starts while the numbers are still climbing and the Sunday bar is still short —
this is the tile that proves the brief's point, so it gets the longest hold and
the most unfinished business.

**Text / data** — verbatim from `stats.tsx` and `net-revenue-chart.tsx`:
> Active users **847** ▲3.1% vs last week
> Revenue **$18,290** ▲12.4% vs last week
> Conversion Rate **3.28%** ▼0.4% vs last week
> New signups **142** ▲8.7% vs last week
> **Net revenue** ▲66.9% — Daily net sales, last 7 days.
> Mon 3200 · Tue 3001 · Wed 3780 · Thu 4100 · Fri 4520 · Sat 4004 · Sun 5340

Bars in `--chart-2` (#00bb7f), drawn efferd's way: a 50%→0% vertical gradient
body with a solid 2 px cap on top.

### T4 · `pricing-1` — f342–438 · 3.2 s

**On screen.** The two-up pricing card with a **`+` crosshair pinned half-outside
each of the four corners** — `DecorIcon`, the most recognisable efferd tell. The
Yearly half sits raised on `--card` with a shadow; the Monthly half is flat on
`--background`. Both prices count up; the struck-through $8.99 is already there.

**Text** — verbatim:
> Pricing · **Pricing Based on Your Success**
> Monthly — ~~$8.99~~ [11% off] — Best value for growing businesses! — **$7.99**/month — Start Your Journey
> Yearly — ~~$8.99~~ [22% off] — Unlock savings with an annual commitment! — **$6.99**/month — Get Started Now
> ✓ Access to all features with no hidden fees

### T5 · `integrations-1` — f426–516 · 3.0 s

**On screen.** Four tiles inside one `--secondary` well, each a `--background`
card with a real logo and a real name. Authentic marks, inlined from
`storage.efferd.com`: Vercel, OpenAI, Supabase, Notion. Supabase keeps its own
green; Vercel and OpenAI get the `dark:invert` that efferd's own code applies to
them — a legibility flip they specified, not a recolour.

**Text** — verbatim: **Vercel · OpenAI · Supabase · Notion**, each over their
placeholder line, and the footer link **View all integrations ↗**.

### T6 · `testimonials-1` — f504–594 · 3.0 s

**On screen.** The Vercel triangle and wordmark, the pull-quote, their masked
hairline rule, the attribution, and the `GR` avatar fallback (their own
fallback — the real avatar is a remote image this project may not fetch).

**Text** — verbatim:
> ▲ Vercel
> **"Efferd** is why I still have hair. No more worrying about UI blocks.**"**
> Guillermo Rauch · CEO, Vercel

### T7 · the catalogue — f582–678 · 3.2 s

**On screen.** efferd's own block-category grid, which is what their homepage
puts under the hero. Fifteen cells, each a category and its count, the counts
rolling up as the grid assembles column by column.

**Text** — verbatim counts from the live site:
> Auth 14 · Hero Sections 9 · Features 10 · Dashboard 10 · App Shell 10
> Header 14 · Footer 14 · Call to Action 20 · Integrations 12 · Logo Cloud 11
> FAQs 8 · Contact 11 · Pricing 7 · Testimonials 8 · Blog Sections 5

No total is stated. The site does not state one, the registry index and the
category sums disagree by three, and a number the film cannot verify is not
worth the risk. The grid reads as "a lot" without asserting a figure.

### T8 · the install — f666–780 · 3.8 s

**On screen.** A terminal in Geist Mono, typing the line from efferd's own
"Registry Ready" section, then the check-lines ticking through. On the last
line, `components/auth-page.tsx` — and behind the terminal, small, the auth
screen from T1 comes back. The rhyme closes: *that* is the block that just
landed in your project.

**Text** — verbatim:
> `$ npx shadcn@latest add @efferd/auth-1`
> ✔ Checking registry.
> ✔ Installing dependencies.
> ✔ Created 1 file.
> `- components/auth-page.tsx`
> ✔ Done.
> **Zero abstraction. The code lives in your project, not in node_modules.**

## Scene 3 — the lockup · f768–900 · 4.4 s

**On screen.** The mark whips up one last time — the same object that opened the
film, at the same size, in the same place. It holds still and the **letters open
out of it**, left to right, because in efferd's real logo file the mark inside
the wordmark is byte-identical to the mark on its own: nothing has to be handed
over. The tagline pushes up under it.

Then the film stops moving. This is the only rest in thirty seconds, and it is
the last frame — the one someone screenshots.

**Text:**
> **efferd**
> Less effort. More effect.

Nothing else. No URL, no price, no badge — there is nothing left to say and a
fourth thing to read would be noise.

## Standing rules this script honours

- Not one line of copy was written for this film; all of it is efferd's.
- No plus-suffixed counts. The category counts are plain numbers; the "+3 Free"
  on the site's hero row is dropped rather than shown.
- No uppercase headlines, no letter-spacing, no badges beyond the two efferd
  ships on its own pricing card, no install pill.
- No metaphor scene. Every tile is a block you can actually run
  `npx shadcn@latest add @efferd/<name>` for.
