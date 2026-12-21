# Chatbot UI Design

## Layout

```
┌──────────────────┬────────────────────────────────────────────┐
│ Sidebar (320px)  │  Chat column (max 880px, centered)         │
│  🧠 DocMind      │                                            │
│  theme toggle    │   Empty state: headline + suggested        │
│  mode badge      │   question chips                           │
│  Documents list  │                                            │
│  Upload / paste  │   User bubble (right, accent)              │
│  Debug toggle    │   Assistant bubble (left, surface)         │
│                  │     └ citation chips [1] [2] inline        │
│                  │     └ Sources panel: passage cards + score │
│                  │   Retrieval debug panel (toggleable)       │
│                  │   Composer: input + Ask button             │
└──────────────────┴────────────────────────────────────────────┘
Mobile (<820px): single column, sidebar stacks on top.
```

## States

- **Empty:** headline, explanation, suggested-question chips (one click asks).
- **Loading:** "Retrieving passages…" bubble; Ask button disabled.
- **Answering:** typing-effect reveal; citation markers render as chips.
- **Sources:** one card per cited passage — citation number, document title,
  similarity score, exact passage text.
- **Debug:** chunk count/size/overlap, per-chunk score bars.
- **Error:** inline message naming the fix (start uvicorn on :8000).
- **No documents:** sidebar hint; backend falls back to sample documents.

## Design tokens (CSS variables in `frontend/src/styles.css`)

Dark (default) / Light (toggle in sidebar, `data-theme` on `<html>`):

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#0f1220` | `#f4f6fb` | page background |
| `--surface` | `#151936` | `#ffffff` | sidebar, source cards |
| `--surface-2` | `#1b2047` | `#eef1fb` | bubbles, doc items, chips |
| `--border` | `#262b52` | `#dde2f2` | dividers |
| `--text` | `#e8eaf2` | `#171b33` | primary text |
| `--text-muted` | `#aab1d6` | `#4c5478` | secondary text |
| `--accent` | `#5b6cff` | `#4353e8` | user bubble, buttons, bars |
| `--accent-soft` | `#232a5e` | `#e3e7ff` | citation chips, badge |
| `--warn` | `#f2c879` | `#9a6a12` | demo-mode note |
| `--danger` | `#ff9aa8` | `#c2334b` | errors, remove buttons |

- **Typography:** Inter, system-ui fallback. 28px brand, 16px body,
  13–14px metadata, uppercase 13px section labels with letter-spacing.
- **Radius:** 10px controls, 12px panels, 16px bubbles, 999px chips.
- **Spacing:** 24–28px page padding, 14–18px component gaps.
