# AGENTS.md: mount-replay

Vite + TypeScript + Three.js, no framework. `public/data/` is generated; do not hand-edit it (`npm run lint` checks `MANIFEST.sha256`).

Judgment rules
- Never invent numbers. Heights, distances and times come from the cited sources in README; anything else is labelled "typical" or "estimate" in all three languages.
- Media stays client-side: no network requests with user files, no analytics.

Checks (CI runs these)
- `npm run typecheck && npm run i18n && npm run lint && npm run build`
- `npm run smoke` and `npm run smoke:base` (Chrome via `CHROME_PATH`; Linux uses SwiftShader)

Placement, layout and data-source notes: `README.md`. Visual deviations: `DESIGN.md`. Screen map: `docs/architecture.md`. After changing the page, prove it with [`.cursor/skills/verify-mount-replay/SKILL.md`](.cursor/skills/verify-mount-replay/SKILL.md).
