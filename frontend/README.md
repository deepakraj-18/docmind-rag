# DocMind Frontend — React + TypeScript (Vite)

Chat UI for DocMind: sidebar documents, message bubbles with citation
chips, sources panel, retrieval debug panel, dark/light theme.

```bash
npm install
npm run dev       # http://localhost:5173, proxies /api -> localhost:8000
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build
```

Structure: `src/components/` (Sidebar, ChatMessage, SourcesPanel,
DebugPanel, Composer), `src/hooks/useChat.ts`, `src/lib/api.ts`,
`src/types/index.ts`. Design tokens: see `../docs/DESIGN.md`.
Production: set `VITE_API_URL` to the deployed backend origin.
