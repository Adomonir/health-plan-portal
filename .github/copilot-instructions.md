# Health plan member portal instructions

## Project and commands

- This repository is a local React + TypeScript + Vite demo, not a production insurance or clinical system.
- Use `npm run dev`, `npm test`, `npm run typecheck`, and `npm run build`.
- Keep UI in `src/App.tsx`, styling in `src/styles.css`, and typed synthetic directory data and search logic in `src/providers.ts`. Search behavior tests live in `src/providers.test.ts`.
- Preserve strict TypeScript. Reuse existing types and helpers; do not introduce `any`, unnecessary dependencies, or a backend unless requested.
- A standalone offline demo is generated as `portal-demo.html`. Edit `offline/template.html`, then run `node scripts/build-offline.mjs`; reuse shared provider data/search/styles, avoid external resources, and preserve the React app.

## Product and privacy boundaries

- Keep all fixtures fictional and visibly label simulated network status, ratings, and availability.
- Never add real member information, protected health information, credentials, or production endpoints.
- Do not claim benefits eligibility, real-time availability, appointment confirmation, medical advice, or regulatory compliance.
- No remote AI calls or cloud provisioning without explicit user approval.
- Saved provider IDs are demo preferences stored locally, not member medical records. Surface persistence failures in the UI.

## UX and implementation

- Preserve the responsive green/neutral visual language, semantic HTML, keyboard navigation, visible focus, accessible labels, and result announcements.
- Use native dialog behavior for focus containment and Escape dismissal. Make interactive controls functional or clearly explain demo limitations.
- Name/location fields apply on Search; filter controls update immediately. Combine filters with AND and require each free-text query token to match.
- Do not silently relax filters, replace empty results with fabricated matches, or equate in-network status with coverage confirmation.
- Preserve the default in-network search and all-network initial saved-provider view.
- Keep changes surgical, document directly affected behavior, and avoid unrelated refactors.

## Agent collaboration

- Use Orchestrator to break substantial tasks into bounded frontend, directory-search, and quality work.
- Each subagent must report files changed, behavior affected, verification performed, and any unresolved limitation.
- Avoid concurrent edits to the same file. The orchestrator owns integration and final validation.
- Run focused tests plus typecheck/build when code changes. Add tests for changed behavior, not implementation details.
