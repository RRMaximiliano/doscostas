# Dos Costas design system

The site is a study tool that feels like a small archive: real 19th-century
plates from each coast, a quiet app shell, and type that separates the
languages being learned from the interface around them.

References: aiforui.dev (app shell, restraint, docs-style navigation),
impeccable.style (what to avoid), Assemblage and Moving Image Archive
(public-domain material as the identity).

## Imagery

All images are public domain, from Wikimedia Commons, credited in
`content/plates.json` and on the About page.

- Pacific, Nawat: stone sculptures from Zapatera and Ometepe islands, drawn
  for Carl Bovallius, *Nicaraguan Antiquities* (1886).
- Caribbean, Miskito: 18th- and 19th-century charts of the Mosquito Shore.

Plates sit on a mount colour (`--mount`) in both themes, like prints in a
reading room. Engravings use `mix-blend-mode: multiply` so their paper
disappears into the mount. Never overlay text on a plate. Every plate shows
its caption and credit.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FAFAF9` | `#121314` | page |
| `--surface` | `#FFFFFF` | `#1A1B1D` | raised panels, cards |
| `--subtle` | `#F2F2EF` | `#202124` | notes, hover, active nav |
| `--mount` | `#EDEDE8` | `#E4E3DC` | behind plates (stays light) |
| `--line` | `#E6E6E2` | `#2B2C2F` | hairlines |
| `--ink` | `#1C1D1F` | `#EDEDEB` | text |
| `--ink-2` | `#5C5E63` | `#A6A8AD` | secondary text |
| `--ink-3` | `#76787D` | `#8C8E93` | metadata (≥ 13px only) |
| `--stone` | `#8A6A22` | `#D9B45E` | Nawat accent (from the plate ochre) |
| `--sea` | `#2E6B5A` | `#6FBFA5` | Miskito accent (from the chart seas) |

Accents mark which language you are in: links, the active word, small
markers. They are never used as large fills.

## Type

- **Geist**: interface and English. Headings 500–600, tracking -0.02em.
- **Newsreader**: anything in Miskito or Nawat. This is the one rule that
  carries meaning: serif means the language you are learning.
- **Geist Mono**: plate captions and source revisions only.

Scale (rem): 0.8125, 0.9375, 1.0625 (body), 1.25, 1.5, 2, 2.75, 3.5.
Body line height 1.6; measure ≤ 68ch.

## Radius and depth

Radius 8 (controls), 12 (cards), 16 (review card). One 1px border defines
a surface; no shadow plus border, no coloured side stripes, no nested cards.

## Motion

Only in response to an action: answers fade in over 120 ms. Respect
`prefers-reduced-motion`.

## Avoid (from impeccable.style)

Cream/beige palettes, side-tab borders, eyebrow labels over headings,
cards in cards, gradient text, glows, numbered labels where there is no
sequence, em-dash-heavy copy.
