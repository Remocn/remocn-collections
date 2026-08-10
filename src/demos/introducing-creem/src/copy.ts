/**
 * ===========================================================================
 * The script — one purchase, start to finish
 * ===========================================================================
 *
 * The film is a story, not a feature tour: a Creemie walks up to some indie
 * product's page, wants it, presses Buy, pays through Creem, gets its key — and
 * then we cross to the seller's side, where the same money has already arrived
 * with the tax filed and the payout scheduled.
 *
 * That inversion is the whole pitch. Merchant of Record, 100 countries and the
 * payout are not slides here; they are what the viewer watches HAPPEN as a
 * consequence of a press they just saw somebody make.
 *
 * WHAT IS CREEM'S AND WHAT IS NOT:
 *
 * · Every line about Creem is creem.io's own copy, re-read off the live homepage.
 * · The PRODUCT being bought is a placeholder — "Sunlit", a focus timer — in the
 *   same spirit as the site's own `prod_abc123` and "PRO Plan". It is not a real
 *   Creem customer and is not meant to read as one.
 * · The arithmetic is real: $29.00 × 21% VAT = $6.09, total $35.09, of which
 *   $29.00 is the seller's payout. 21% is the Dutch rate, and Creem's own cookie
 *   banner says "We're proudly EU-based".
 * · `•••• 4242` is the universal test card, which every developer watching will
 *   recognise as a placeholder rather than a real number.
 *
 * House rules: no "+" suffix on a count (the site's "100+ Countries" appears as
 * "100 countries"); no uppercase headlines, eyebrow pills or badges.
 */

// ── the product being bought (placeholder) ─────────────────────────────────
export const PRODUCT = {
  name: "Sunlit",
  tag: "Focus timer for makers",
  plan: "Pro · lifetime",
  price: "$29",
  cta: "Buy now",
} as const;

// ── the money ──────────────────────────────────────────────────────────────
export const MONEY = {
  net: 29,
  vatRate: 21,
  vat: 6.09,
  total: 35.09,
  country: "Netherlands",
  card: "•••• 4242",
} as const;

export const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// ── checkout ───────────────────────────────────────────────────────────────
export const CHECKOUT = {
  title: "Checkout",
  by: "Secure checkout by Creem",
  lineLabel: "Sunlit · Pro",
  countryLabel: "Billing country",
  vatLabel: `VAT ${MONEY.vatRate}%`,
  /** the site's own framing of what it is doing here */
  vatNote: "calculated and handled by Creem",
  totalLabel: "Total",
  cardLabel: "Card",
  pay: "Pay",
} as const;

// ── paid ───────────────────────────────────────────────────────────────────
export const PAID = {
  title: "Payment complete",
  amount: usd(MONEY.total),
  what: "Sunlit · Pro · lifetime",
  keyLabel: "Your license key",
  /** the site prints keys in this shape in its Digital Products section */
  key: "CREEM-7F3A-9B2C-4E11",
  download: "Download",
} as const;

// ── the seller's side ──────────────────────────────────────────────────────
/** headline verbatim from the homepage's opening section */
export const SELLER_H_A = "Focus on your product,";
export const SELLER_H_B = "we handle the rest.";
export const SELLER = {
  panel: "Sunlit · Revenue",
  saleLabel: "New sale",
  sale: `Sunlit · Pro · ${MONEY.country}`,
  rows: [
    {
      amount: usd(MONEY.vat),
      what: `VAT ${MONEY.vatRate}% · filed & remitted`,
      by: "by Creem",
      tone: "green",
    },
    {
      amount: usd(MONEY.net),
      what: "Your payout · Feb 9",
      by: "Bank account",
      tone: "peach",
    },
  ],
  /** creem.io: "Your tax paperwork … $0" against a struck-through "~$15k/yr" */
  quiet: "0 forms. 0 filings. 100 countries.",
} as const;

// ── the close ──────────────────────────────────────────────────────────────
export const CTA = "Get started";
export const URL = "creem.io";
