# Design

DocMind is a tool for reading documents, so it is set like one: a warm
paper background, ink text, serif for the words you actually read, and
hairlines instead of boxes. The restraint is deliberate — the first
version looked like a generic AI product (navy/purple palette, emoji,
chat bubbles, pill chips), and it was redesigned to remove those tells.

## Principles

- **No AI-product tells.** No emoji anywhere in the UI, no gradients, no
  purple/indigo palette, no glassmorphism, no glow shadows, no pill
  chips, no "AI-powered" marketing copy, no uppercase letter-spaced
  micro-labels on every section, no uniform rounded cards, no fake stats.
- **Reading first.** Answers are plain text in a 720px column at 17px /
  1.75 line-height, set in a serif stack. The question sits above the
  answer as a heading, the way a document would be laid out — there are
  no chat bubbles.
- **Citations like footnotes.** Reference numbers are superscript and
  link down to a sources list with ruled separators, not cards or chips.
- **One accent, used sparingly.** Burnt sienna appears only on citation
  numbers, link hovers, focus rings, and the thin retrieval score bars.
  Primary buttons are ink on paper (paper on ink in dark mode).
- **Plain copy.** Sentences say what happens: "Demo mode: no API key is
  set, so answers are quoted word for word from the documents."

## Layout

```
┌──────────────────┬────────────────────────────────────────────┐
│ Sidebar (300px)  │  Reading column (max 720px, centered)      │
│  DocMind (serif) │                                            │
│  Dark/Light link │   Empty state: serif headline, two lines   │
│  mode note       │   of explanation, suggested questions as   │
│  Documents       │   a ruled list of links                    │
│   ruled file list│                                            │
│   remove on hover│   Question as serif heading                │
│  Add file / paste│   Answer as plain serif text, superscript  │
│  Retrieval toggle│   citation numbers                         │
│  stack note      │   Sources: reference list, ruled rows      │
│                  │   Retrieval details: plain table, 2px bars │
│                  │   Composer: bordered box, Ask button,      │
│                  │   "Enter to ask" hint                      │
└──────────────────┴────────────────────────────────────────────┘
Mobile (<820px): single column, sidebar stacks on top.
```

## States

- **Empty:** headline, two lines explaining what to do, suggested
  questions as a plain list (one click asks).
- **Loading:** "Looking through the documents…" in italic serif with a
  blinking caret; Ask button disabled.
- **Answering:** typing-effect reveal; citation markers render as
  superscript numbers linking to the sources list.
- **Sources:** numbered reference list — document title, match score,
  exact passage text, hairline between entries.
- **Retrieval details:** one summary sentence plus a table of chunk ids
  with thin (2px) score bars. Toggleable from the sidebar.
- **Error:** plain message with a red rule on the left, naming the fix.
- **No documents:** sidebar says so and points at the add controls;
  backend falls back to the sample documents.

## Colour

Warm paper light theme is the default. Dark is warm charcoal, not navy.
Tokens are CSS variables in `frontend/src/styles.css`, switched with
`data-theme` on `<html>`.

| Token | Light (default) | Dark | Use |
|---|---|---|---|
| `--bg` | `#faf9f6` | `#1d1a17` | page background |
| `--bg-side` | `#f3f0e9` | `#23201c` | sidebar |
| `--bg-input` | `#ffffff` | `#26221e` | inputs, composer |
| `--ink` | `#211e1a` | `#e9e3d8` | primary text, buttons |
| `--ink-soft` | `#4a453e` | `#c9c1b2` | secondary text |
| `--muted` | `#756e63` | `#a29887` | notes, section headings |
| `--faint` | `#a39b8d` | `#7c7466` | sizes, hints, scores |
| `--line` | `#e2ddd1` | `#37322b` | hairlines |
| `--line-strong` | `#cfc8b8` | `#4a443a` | input borders, rules |
| `--accent` | `#a34a24` | `#d08a5c` | citations, focus, bars |
| `--selection` | `#f0ddc8` | `#4a3a2c` | text selection, focus halo |
| `--danger` | `#a33327` | `#d98a7d` | errors, remove hover |

## Typography

No webfont dependency.

- **Serif** (Charter, Georgia, "Iowan Old Style", Times): brand, empty
  headline, questions, answers, loading line.
- **System sans** (-apple-system, "Segoe UI", Roboto…): sidebar, lists,
  sources, controls, metadata.
- **Monospace** (ui-monospace, Menlo…): chunk ids in retrieval details.
- Sizes: 26px brand, 30px empty headline, 21px question, 17px answer,
  15px UI body, 12–14px metadata. Headings are sentence case; nothing is
  set in tracked-out uppercase.

## Details

- Radii are small: 6px controls, 8px composer. Nothing is a pill.
- Borders are 1px hairlines; the only shadow is a 2px selection-coloured
  halo on focused inputs. Focus rings are visible (2px accent outline).
- Hover states are quiet: underline on links, ink darkening on buttons,
  document remove (×) appears on row hover or keyboard focus.
- Scrollbars are thin and neutral; text selection uses `--selection`.
- Composer is a bordered box with a plain "Ask" button; Enter asks,
  Shift+Enter adds a line, and the hint under the box says so.
- `prefers-reduced-motion` stops the loading caret blink.
