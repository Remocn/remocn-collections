Make an "introducing Neon" video. Analyse the other demos in `demos/` first;
`introducing-shadcn` and `introducing-videorc` are the references.

Pull the whole brand from https://neon.com — colours, fonts, logo, sizes,
spacing, accent elements — and take the copy from the homepage.

Make the animations unique to Neon rather than generic.

The video has to be *dynamic*. Three kinds of linearity to defeat:

1. **Within an element.** `spring()` instead of `interpolate()` is only the first
   step and is the usual trap — a default spring on everything is its own
   monotony, just rubberier. What actually helps: different curves for different
   properties of the same element (opacity linear or a short ease-out, transform
   long and with overshoot — if both run the same curve over the same length the
   brain reads one flat slide); asymmetric in/out; and exponential curves rather
   than cubic — `Easing.bezier(0.16, 1, 0.3, 1)` reads far more expensive than
   `Easing.out(Easing.cubic)` because almost all the distance is covered in the
   first 20% and the rest is settling.

2. **Between elements.** Stagger is mandatory but must not be uniform —
   `delay = i * 3` is just linearity in another dimension. Use a compressing or
   expanding stagger (`Math.pow(i, 0.8) * 4`) plus 1–2 frames of deterministic
   jitter. Add follow-through (children lag the parent and land on a different
   damping) and anticipation (2–3 frames of counter-move first).

3. **Composition — usually the real problem.** If it still feels flat after all
   the above, the issue is a constant rate of information. Vary scene lengths
   (90/60/40/120, not a flat 90). Put in holds of 15–20 frames where nothing
   moves but the camera. Treat the camera as its own layer — a constant slow
   scale (1 → 1.04 across a scene) plus per-layer parallax, which works even when
   the content is static and is what most Remotion videos are missing. And change
   transition type; if every cut is fade+slide the rhythm is predictable by the
   third scene. One hard cut or match cut changes the whole read.

Banned: eyebrow labels, letter-spacing effects, uppercase, pulsing, installation
pills. No link in the outro.
