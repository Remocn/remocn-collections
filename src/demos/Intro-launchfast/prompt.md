# introducing-launchfast

An introducing film for **LaunchFast** ([launchfa.st](https://www.launchfa.st/)),
built 2026-07-28. Standalone Remotion project: one composition, `Main`,
1920×1080 at 30 fps, **914 frames (30.5 s)**, silent.

- **`SCRIPT.md`** — the register, THE FIND, and the eight beats.
- **`MOTION.md`** — the motion language, written against the three linearities.

```bash
bun run studio     # preview
bun run render     # out/video.mp4
```

## What the brief asked for, and where it lives

> *The product is not visually rich, so the video has to carry it, and the
> movement has to be dynamic.*

The site is genuinely spare — black, white, Inter, dotted borders, and one
amber on a star rating. Rather than invent a palette on top of it, the film
takes the absence as the thesis: **a product whose pitch is "bring your own
provider" has no colour because the colour is what you plug into it.** The board
stays black and white; every hue on screen belongs to Stripe, Supabase,
Cloudflare or PostHog. The one texture the brand owns — `border-dotted` — is
promoted from a border style to the ground, where it reads as graph paper on
white and as a starfield on black.

The motion language comes from the mark, not from a style guide. Traced off the
favicon, it is a rocket **plus three separate 45° speed streaks** — an object
and its own motion blur. The film opens by *showing that motion*: the rocket
fires inside the filling ring, and the exhaust **is those three streaks** —
sliding out along the axis and back, each on its own period. No particle system:
the mark already contains exactly the three shapes an exhaust needs. When the
ring closes and floods, the sine is blended out and they land where the logo
puts them. The exhaust freezes into the logo, literally. Then the axis is
withheld through the flat middle and returns at `launch`, taking the ground with
it — two axes, one rotation.

Against the specific notes in the brief:

| ask | where |
| --- | --- |
| different curves per property | `motion.ts` — opacity on an 8-frame quad, transform on a 24-frame exponential, never shared |
| asymmetric in/out | every exit is ~0.45× its entrance and accelerates where the entrance settled — asymmetric in *curve*, not in direction: a travelling shot leaves on its own vector |
| exponential over cubic | `EXPO = bezier(.16, 1, .3, 1)` is the house curve; `EXPO_HARD` on the launch axis |
| non-uniform stagger | `stagger()` compresses (`i^0.78`) with deterministic ±1.4-frame jitter; `staggerOut()` decompresses for failures |
| follow-through | children lag 3–6 frames on `SETTLE_SOFT`, a looser spring than the parent's |
| anticipation | the framework marquee pulls back three frames before every jump |
| unequal scene lengths | 132 · 118 · 100 · 66 · 60 · 76 · 92 · 92 |
| holds | `swap` holds every wire and dependent perfectly still while only the occupant changes — signal bars run the wires, but nothing moves by a pixel |
| camera as its own layer | `camera()` runs a depth-split push under every scene, moving or not |
| vary the transition type | wipe ↗ / push / slide → / flick ↗ / flick ↗ / slide ↑ / wipe ↗ dragging — seven seams; the last is the opening device again, this time hauling the lockup up the axis behind its front |

## The negative list

No letter-spacing, no uppercase, no eyebrows, no badges, no install pills, no
pulsing. No scene carries more than one line of type and no scene is a bulleted
list — every feature is a diagram or it is not in the film. Provider marks keep
their own colours.
