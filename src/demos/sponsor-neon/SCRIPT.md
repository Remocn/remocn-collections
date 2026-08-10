# SCRIPT — sponsor-neon

**VO mode: none (silent narration).** Like its siblings `sponsor-reui` and
`sponsor-reactbits`, this spot has **no spoken voiceover** — the on-screen type
carries every word, under a `confident minimal tech underscore` BGM. No TTS track.

The lines below are the **locked on-screen copy**, in order. Sentence case, Inter,
no letter-spacing / uppercase / eyebrow.

Everything except the hook is **Neon's own copy, verbatim from neon.com**
(2026-07-26). Trailing periods appear only inside the two-tone paragraph, where
the lead/continuation split *is* the sentence structure; the spot's own lines
(hook, beat labels, stat caption) carry none.

**The three beat headings are the one deliberate departure**: they are set as
camelCase identifiers rather than as Neon's sentence-case feature names, because
Neon sells a backend *for apps and agents* and this names its features the way
the code calling them is named. The sublines keep normal sentence casing — a
camelCase heading is a single token, so the per-word stagger has to live in the
subline instead.

| # | beat | on-screen copy (locked) |
|---|------|--------------------------|
| 1 | Hook | Say hello to my new sponsor |
| 2 | Reveal | NEON · A Databricks company |
| 3 | Heading | Neon is the Postgres backend designed for apps and agents. / Cloud primitives for the AI Engineering era. |
| 4 | Beat 01 | `instantBranching` / Develop and test with efficient copies of any database |
| 5 | Beat 02 | `advancedAutoscaling` / Never overpay for resources you don't use |
| 6 | Beat 03 | `managedBetterAuth` / User authentication and management built into the database |
| 7 | Proof | 12,000,000 / Postgres databases started daily |
| 8 | CTA | `$ npx neon@latest init` / Integrate with a single command and the LLM does the hard work |
| 9 | Outro | Remocn ✕ NEON |

## Number rules

`12,000,000` is rendered plain, with `tabular-nums`, and counts up on an
exponential so it decelerates into its final value instead of ticking. **No `+`
suffix** — that is banned repo-wide. The figure is Neon's own homepage claim
("12,000,000 Postgres databases started daily"); the sibling claims available and
deliberately unused are `99.95%` uptime SLA and the autoscaling
degradations-prevented figure.

## The command

`npx neon@latest init` — verified against Neon's CLI docs (`npm i -g neon`,
`neon init`) and their "One Command to Bridge Cursor and Neon" launch. It
authenticates via OAuth, creates an API key, and configures Cursor / VS Code /
Claude Code to reach Neon over MCP. **Not** `npx neon init`, which is what the
earlier `introducing-neon` film shipped before the `@latest` form existed.

## Timing

626 frames · 20.9s · 30fps · 1280×720.

Dwells `70 / 104 / 96 / 174 / 70 / 72 / 180`, with the beats scene hard-cutting
internally on `56 / 62 / 56`. Boundaries `24 / 20 / 28 / 24 / 18 / 26` —
`auroraSweep → lift → dotWipe → auroraSweep → lift → dotWipe`, so the transition
type changes four times and no two adjacent boundaries share a mechanism. The
one downward `lift` (`px: -40`) is the count → CTA boundary.

`SPONSOR_NEON_DURATION` in `index.tsx` is the only source of truth for length —
if the dwells above and that constant ever disagree, the constant wins.
