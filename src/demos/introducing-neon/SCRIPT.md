# Introducing Neon — script

1124 frames · 30fps · 1280×720 · 37.5s

Every line of copy below is verbatim from neon.com (2026-07-26). Nothing is
paraphrased and nothing is invented.

| # | frames | dwell | scene | on screen |
|---|---|---|---|---|
| 1 | 0–118 | 118 | the field | *(no type)* the hero bar field builds outward from centre; the mark assembles out of the lattice on the spike |
| 2 | 92–184 | 92 | the mark | **NEON** · A Databricks company |
| 3 | 164–310 | 146 | the headline | **Neon is the Postgres backend designed for apps and agents.** · Get started / Read the docs |
| 4 | 266–414 | 148 | the primitives | **Postgres Database.** Serverless Postgres that scales and branches with your app. · **Managed Better Auth.** Authentication with users and sessions stored in Postgres. · **Functions.** Long-running, without timeouts, and closer to your database. · **Object Storage.** S3-compatible blob storage that branches with your projects. · **AI Gateway.** All models, one API, one bill. Powered by Databricks. |
| 5 | 414–564 | 150 | one command | **Cloud primitives for the AI Engineering era.** Integrate with a single command and the LLM does the hard work. · `$ npx neon init` · Try for yourself, start building with Neon now. |
| 6 | 520–698 | 178 | autoscaling | **Advanced autoscaling.** Keep scaling without worrying about capacity. Never overpay for resources you don't use. · Neon autoscaling / Database load / Fixed-resource provisioned |
| 7 | 672–830 | 158 | branching | **Instant branching.** Develop and test with efficient copies of any database to eliminate surprises in production deploys. · main · Copy-on-write · Anonymization · Ephemerality |
| 8 | 812–928 | 116 | no platform fees | **No platform fees.** Enterprise-grade features available to everyone, without fixed fees or monthly minimums. · HIPAA and SOC2. · Private networking. · Logs & metrics export. · Uptime SLAs. · Point-in-time recovery. · Single sign-on. |
| 9 | 908–1012 | 104 | one number | **12,000,000** · Postgres databases started daily. |
| 10 | 972–1124 | 152 | the close | **The world's most advanced backend platform.** · Trusted by developers, ready for agents. |

## Boundaries

| between | transition | frames |
|---|---|---|
| 1 → 2 | `barShutter({ from: "left" })` | 26 |
| 2 → 3 | `lift({ px: 44 })` | 20 |
| 3 → 4 | `dotFieldCover({ angleIn: 18, angleOut: 205 })` | 44 |
| 4 → 5 | **hard cut — no transition element** | 0 |
| 5 → 6 | `dotFieldCover({ angleIn: 200, angleOut: 12 })` | 44 |
| 6 → 7 | `barShutter({ from: "right" })` | 26 |
| 7 → 8 | `lift({ px: 38 })` | 18 |
| 8 → 9 | `lift({ px: 52 })` | 20 |
| 9 → 10 | `dotFieldCover({ angleIn: 190, angleOut: 24 })` | 40 |

## Deliberately absent

No eyebrow labels. No letter-spacing effects (the only tracking in the film is
Neon's own `-0.04em`, which is negative and is typography, not animation). No
uppercase outside the logo's own letterforms. No pulsing. No installation pills.
No link in the outro.

## Render

```bash
npx remotion render introducing-neon out/introducing-neon.mp4 \
  --scale=2 --crf=15 --x264-preset=slower --jpeg-quality=95 --gl=angle
```

`--gl=angle` is required: the hero field in `aurora.tsx` is raw WebGL.
