# Registry-ready: `shader-dot-grid`

A new remocn shader component built for this film and shaped to drop straight
into the main registry. It wraps `DotGrid` from `@paper-design/shaders-react`,
which is the last of paper's pattern shaders with no remocn component — the
catalog already ships `shader-dot-orbit`, and the two are unrelated: orbit is
dots moving on paths, this is a lattice you move as a whole.

## What it adds over the raw shader

`DotGrid` is documented as a **static** pattern. It has no time uniform, no
`speed`, and no `frame` — wrapping it the way `shader-dot-orbit` wraps
`DotOrbit` gives you a still image. So the motion here is the lattice itself
travelling, and the one real problem that creates is solved in the component:

`offsetX` / `offsetY` are bounded to `-1 … 1`. Feeding elapsed time into them
runs out of range in seconds and the pattern sticks. But travelling exactly one
`gapX` reproduces the lattice pixel-for-pixel, so travel is reduced modulo the
gap before it is converted to offset units. The offset stays near zero forever,
the drift is seamless in both directions, and every frame is a pure function of
`frame` — no wall-clock, no state carried between renders, identical output on a
parallel or server-side render.

The conversion carries `scale`, because the vertex shader folds the offset in
before it divides by `u_scale`. That is also why `fit` is pinned to `none`
(paper's own default for pattern shaders): `contain` and `cover` rescale the
pattern box, and the wrap would fall out of period.

## Props

Everything `DotGridProps` has except `fit`, plus:

| Prop         | Default | Meaning                                                  |
| ------------ | ------- | -------------------------------------------------------- |
| `speed`      | `1`     | Time multiplier on the drift.                            |
| `drift`      | `0`     | Travel in the pattern's own pixels per second — one `gapX` is one cell at any zoom. `0` holds it still. |
| `driftAngle` | `0`     | Direction in degrees — `0` right, `90` down.             |

`offsetX` / `offsetY` stay available as paper's plain placement props and the
drift accumulates on top of them, which is what you want when a specific cell
has to land on a specific coordinate: a lattice puts its cell centres half a gap
off the frame centre, so nothing sits exactly at the middle until you shift it
by `gap / (2 · width)`.

## Installing into the registry

```
registry/remocn/shader-dot-grid/
  index.tsx   ← copy of ../../src/components/remocn/shader-dot-grid.tsx
  config.ts   ← config.ts from this folder
```

Then append `registry-entry.json` to the `items` array in
`registry/remocn/registry.json`, and add the pair to `registry/__index__.tsx`
next to the other `shader-*` entries.

The component file is kept in `src/components/remocn/` rather than duplicated
here, so the film and the registry copy can never drift apart — it has no local
imports and is already self-contained.

## Why this folder is outside the typecheck

`config.ts` imports `@/lib/customizer-config`, which is an alias in the
**remocn** repo, not this one. The parent `tsconfig.json` therefore excludes
`src/demos/*/registry` — these files are templates for another project, and
checking them here would only ever report a missing module that is missing on
purpose.
