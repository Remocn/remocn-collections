# Introducing Creem — script

1920×1080 · 30fps · 1200 frames · 40.0s · silent (no VO, no music)

**The film is a story, not a feature tour.** A Creemie — Creem's own mascot —
walks up to some indie product's page, wants it, presses Buy, pays through Creem
and gets its licence key. Then the film crosses to the seller's side, where that
same $35.09 has already arrived with the VAT filed and the payout scheduled.

That inversion is the whole pitch. Merchant of Record, 100 countries and the
payout are not stated here — they are what the viewer watches HAPPEN as a
consequence of a press they just saw somebody make.

> `src/Main.tsx` → `BEATS` is the only source of truth for frame numbers. The
> numbers below are a copy and will drift.

---

## What changed from the first cut, and why

The first cut was seven scenes of feature cards: the funnel drowning in
paperwork, the hero line, a Merchant-of-Record card ($0 vs ~$15k/yr), a
revenue-splits diagram, "3.9% + 40¢" against the competitors' add-ons, and a code
window. Every one of them was a claim on a card.

- **The pricing and SDK scenes are gone.** The payment itself carries them: the
  fee is not a number on a slide, it is a line on a receipt somebody is paying.
- **The abstract opening is gone.** A funnel being buried in paperwork is a
  metaphor for a problem; a character deciding to spend $29 is a person.
- **Merchant of Record moved from a card to an event.** It is now the VAT line
  computing itself in the checkout, and the $6.09 splitting off on the seller's
  dashboard afterwards.

---

## Product truth

| | |
|---|---|
| **Audience** | software founders and indie devs selling to the world |
| **Pain** | payments are the easy part. Tax, VAT, filing and payouts in a hundred jurisdictions are not |
| **Promise** | "Focus on your product, we handle the rest." |
| **Proof** | a real purchase, end to end, with the tax handled inside it |
| **CTA** | Get started · creem.io |

---

## Beats

### 1 · `buy` — somebody wants something · f0–300 · light
**type** hook · **persuasion** desire · **beat** want
**blueprint** `cta-morph-press`, adapted — the widget is a real product card and
somebody actually presses it.

No headline. The Creemie walks in from off-frame left, stops at a product card —
**Sunlit · Focus timer for makers · $29 · Pro · lifetime** — reads the price
(eyes open, mouth `o`), decides, and raises its hand to **Buy now**. The button
goes to `:hover` under it and everything holds for three and a half seconds.

Then it presses, and the whole page presses with it.

### 2 · `checkout` — the payment · f300–606 · violet
**type** key_feature · **persuasion** friction reduction · **beat** ease
**blueprint** `device-surface-showcase` — the product doing its core loop once.

The Creem checkout rises out of the ground the last frame pressed into.

> **Checkout** · Secure checkout by Creem
> Sunlit · Pro — $29.00
> Billing country — **Netherlands**
> VAT 21% ✓ *calculated and handled by Creem* — $6.09
> **Total $35.09**
> ▭ •••• 4242
> **Pay $35.09**

The country appears by itself. The VAT counts up from 0.00 to 6.09. The total
rolls from 29.00 to 35.09. Nobody typed any of it and the seller is not on
screen — which is the entire point of a merchant of record, said as arithmetic.

Then the hand comes up to **Pay**, holds, and presses.

### 3 · `paid` — it worked · f606–792 · violet
**type** benefit_highlight · **persuasion** relief · **beat** joy
**blueprint** `titlecard-reveal`, adapted.

The checkout presses down and this rises out of the same socket. A green card, a
check drawing itself, **$35.09 · Sunlit · Pro · lifetime**. The Creemie throws
both arms up and hops — once. Then the licence key: **CREEM-7F3A-9B2C-4E11** and
a Download.

### 4 · `seller` — the other side of the same payment · f792–1032 · night
**type** social_proof / key_feature · **persuasion** show-don't-tell
· **beat** peace of mind · **blueprint** `panel-edit-live-sync`.

The wave carries the film to the seller's dashboard, and the same number arrives.

> **Sunlit · Revenue** · live
> **New sale** — Sunlit · Pro · Netherlands — **$35.09**
> ↓
> ✓ VAT 21% · filed & remitted — *by Creem* — **$6.09**
> ✓ Your payout · Feb 9 — *Bank account* — **$29.00**
>
> **Focus on your product,**
> **we handle the rest.**
> 0 forms. 0 filings. 100 countries.

No character here. The Creemie is the buyer; putting it on the seller's side
would make the protagonist ambiguous at the exact moment the film changes point
of view. The contrast — a frame full of character, then a quiet ledger — is the
beat.

### 5 · `outro` — the lockup, and one last press · f1032–1200 · violet
**type** cta · **persuasion** risk reversal · **beat** urgency-to-act

The lockup, the Creemie, and **Get started** — which it presses once and
releases. Then `creem.io` simply appears: the only fade in forty seconds.
Nothing moves for the last second.

---

## What is Creem's and what is not

- Every line about Creem is creem.io's own copy, re-read off the live homepage.
- The **character** is Creem's own mascot, rebuilt as a rig (see MOTION.md).
- The **product being bought** is a placeholder — "Sunlit" — in the same spirit
  as the site's own `prod_abc123` and "PRO Plan". Not a real Creem customer.
- The **arithmetic is real**: $29.00 × 21% VAT = $6.09, total $35.09, payout
  $29.00. 21% is the Dutch rate, and Creem's own cookie banner says
  "We're proudly EU-based".
- `•••• 4242` is the universal test card.

House rules applied: no "+" suffix on a count (the site's "100+ Countries" is
"100 countries"); no uppercase headlines, eyebrow pills or badges.
