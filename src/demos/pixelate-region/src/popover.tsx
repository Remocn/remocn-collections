import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

import type { Card } from "./beats";
import { MONO, SANS } from "./fonts";
import { CARD_W } from "./layout";
import { CARD, CARD_RULE, DIM, INK, LIME, MUTED } from "./theme";

// ===========================================================================
// THE POPOVER — the film's only voice, and its only piece of chrome.
//
// It hangs off the rectangle it is talking about, which is the whole reason it
// is a popover and not a caption bar: the argument and the thing the argument
// is about are in the same place at the same time, and the frame stays a frame
// of a product rather than a slide with a screenshot on it. When the film
// selects something else, the card GOES THERE — its position and its tail both
// come from the anchor rect, so it cannot end up pointing at nothing.
//
// Everything else happens inside it: the selection readout becomes the code,
// and the code gains a line. It enters on X, never on Y — browsers snap glyph
// baselines to whole device pixels and let x-advances keep sub-pixel
// precision, so the identical curve that ticks vertically is smooth
// horizontally. Its one vertical move covers 323px in 18 frames, which is
// eighteen times the speed under which that starts to matter.
// ===========================================================================

const PAD_X = 26;
const PAD_Y = 22;
const CODE_SIZE = 20;
const CODE_LEAD = 30;
const TAIL = 11;

/** Blinks on a frame count, never on a timer — a render has no wall clock. */
const caretVisible = (frame: number, typing: boolean) =>
  typing || Math.floor(frame / 14) % 2 === 0;

// --- code colouring ---------------------------------------------------------
// Four tones, no more: the component, the prop names, the numbers, and the
// punctuation holding them together. Syntax highlighting past that is
// decoration, and this card is already the busiest object in the frame.
const TOKEN = /([A-Za-z_][A-Za-z0-9_]*|\d+)/g;

const tone = (token: string): string => {
  if (token === "PixelateRegion") return LIME;
  if (/^\d+$/.test(token)) return INK;
  if (/^[A-Za-z_]/.test(token)) return MUTED;
  return DIM;
};

const CodeLine: React.FC<{ text: string; shown: number }> = ({ text, shown }) => {
  // Unwritten characters keep their cells, so the block is at its final width
  // from the first frame and no line is ever re-laid-out while it writes.
  let i = 0;
  const parts: React.ReactNode[] = [];
  for (const chunk of text.split(TOKEN)) {
    if (!chunk) continue;
    const start = i;
    i += chunk.length;
    const cut = Math.max(0, Math.min(chunk.length, shown - start));
    parts.push(
      <span key={start} style={{ color: tone(chunk) }}>
        {chunk.slice(0, cut)}
        {/* The unwritten tail of a chunk still occupies its cells. */}
        <span style={{ opacity: 0 }}>{chunk.slice(cut)}</span>
      </span>,
    );
  }
  return <span style={{ whiteSpace: "pre" }}>{parts}</span>;
};

export const Popover: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  if (card.enter <= 0.002) return null;

  const x = interpolate(card.enter, [0, 1], [-14, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: card.x,
        top: card.y,
        // Fade and an x-slide only. No scale: a transform on a box full of type
        // re-rasters every glyph in it, and the wave that puts into 20px mono
        // is exactly what this card has to be read through.
        transform: `translateX(${x.toFixed(2)}px)`,
        opacity: card.enter,
      }}
    >
      {/* the tail, on the centre line of the rectangle the card is about */}
      {card.tailX !== null ? (
        <div
          style={{
            position: "absolute",
            left: card.tailX - TAIL / 2,
            top: -TAIL / 2,
            width: TAIL,
            height: TAIL,
            background: CARD,
            borderLeft: `1px solid ${CARD_RULE}`,
            borderTop: `1px solid ${CARD_RULE}`,
            transform: "rotate(45deg)",
          }}
        />
      ) : null}

      <div
        style={{
          position: "relative",
          // Fixed, so the card never re-lays out as the code grows a line and
          // so its right edge lands where the layout says it should.
          width: CARD_W,
          boxSizing: "border-box",
          background: CARD,
          border: `1px solid ${CARD_RULE}`,
          borderRadius: 12,
          padding: `${PAD_Y}px ${PAD_X}px`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {card.title ? (
          <div
            style={{
              fontFamily: SANS,
              fontSize: 27,
              fontWeight: 400,
              color: INK,
            }}
          >
            {card.title}
          </div>
        ) : null}

        {card.readout ? (
          <div
            style={{
              fontFamily: MONO,
              fontSize: 21,
              color: LIME,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {card.readout}
          </div>
        ) : null}

        {card.code ? (
          <div
            style={{
              fontFamily: MONO,
              fontSize: CODE_SIZE,
              lineHeight: `${CODE_LEAD}px`,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {card.code.map((line, i) => (
              <div key={line} style={{ position: "relative", height: CODE_LEAD }}>
                <CodeLine text={line} shown={card.shown?.[i] ?? line.length} />
                {card.caret && card.caret[0] === i && caretVisible(frame, true) ? (
                  <span
                    style={{
                      position: "absolute",
                      left: `${card.caret[1] * 0.6}em`,
                      top: 4,
                      width: "0.6em",
                      height: "1.05em",
                      background: LIME,
                    }}
                  />
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {card.note ? (
          <div
            style={{
              fontFamily: SANS,
              fontSize: 25,
              fontWeight: 400,
              color: INK,
              borderTop: card.code ? `1px solid ${CARD_RULE}` : undefined,
              paddingTop: card.code ? 16 : 0,
            }}
          >
            {card.note}
          </div>
        ) : null}

        {card.sub ? (
          <div
            style={{
              fontFamily: SANS,
              fontSize: 20,
              fontWeight: 400,
              color: MUTED,
              marginTop: card.note ? -6 : 0,
            }}
          >
            {card.sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};
