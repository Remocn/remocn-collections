Build episode 9 of the "This is not After Effects" TikTok series (1080x1920 @ 30fps, 8s, sound-off safe, loops): a pricing card whose reels are already turning on frame one, dropping $49 to $0.

`slot-machine-roll` is not a slot machine. It is ONE staggered flip — two strings, a two-cell strip per column, a spring per column offset by four frames — with no spin, no deceleration, and its own overshoot clamped away. So the spin is built out of the component rather than around it: a chain of nine real flips, each mounted in its own Sequence so its clock restarts, each starting from the value the last one landed on. The deceleration everyone reads as "the machine slowing down" is only the schedule.

The flips themselves stay fast (eight frames of travel, one constant `speed`) and the SLOTS get longer around them — 8, 8, 9, 10, 12, 14, 17, 20 frames — because that is how a real reel decelerates: longer holds between stops, not slower stops. Slowing the flips instead shows the mechanism, since the window is exactly one cell tall and a mid-travel frame held for twenty frames is the bottom half of one glyph above the top half of the next.

Motion blur belongs to the flip, not the film: it pulses over the eight frames of travel and clears while the value holds, so the long late holds are sharp and readable for free. Two things the component cannot do are added on top — a two-frame kick on the frame the reels stop (it clamps its own overshoot away) and a half-column slide home on the last flip, because a two-character value gets padded to " $0" and every reel turns, the $ stepping right a column as the tens digit empties.

The card is white on the house obsidian, which is also where the component's pinned white background stops being a bug: it IS the card. Nothing else moves — a static shade top and bottom is the only chrome, so the digits look like they are turning behind glass.

Then the house shape: hard cut to `glass-code-block` with the exact call that lands the price, the `typewriter` install line, and a tail where the reel spins back up under the Remocn lockup. The tail loops the first flip, so the last frame is that flip's last frame and f0 is its first — the wrap is just another flip boundary, of which the spin has nine.

`value-swap`, the brief's loop-out component, does not exist in the registry; the Loop-of-one-flip is the honest version of it.
