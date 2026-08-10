# ref/ — provenance only

Nothing in `src/` reads these. They are the sources the film was built from, kept
so the brand values can be re-verified without re-fetching creem.io.

| file | from |
|---|---|
| `logo-full.svg` | `/new-branding/Logo/SVG/creem logo_black_full.svg` — the six paths in `src/brand/logo.tsx` are lifted from here verbatim |
| `eyes-5.svg` | `/new-branding/oldMascot/Constructor/SVG/eyes-5.svg` — the googly eyes in `src/brand/surface.tsx` |
| `mascot-hello.svg` | `/new-branding/Mascot/SVG/Hello.svg` — one of twelve. Kept because it shows the find: the mascot's hat IS the Creem mark. None of them are in the film; each would need its own beat |
| `gasoek-latin.woff2` | Google Fonts latin subset of Gasoek One (SIL OFL), the same face `@font-face{font-family:gasoekOne}` serves |
| `geist-latin.woff2` | Google Fonts latin subset of Geist (SIL OFL), likewise for `GeistSans` |

Both fonts are base64-inlined into `src/fonts.data.ts`; these are the payloads
that file was generated from.

The brand register itself came from `/_next/static/css/68b81951f125f527.css` and
is transcribed with its original custom-property names in `src/theme.ts`.
