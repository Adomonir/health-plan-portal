# Evergreen Health member portal

A local React + TypeScript demonstration of a health plan provider directory. All providers, practices, addresses, ratings, reviews, network information, and availability are synthetic. There is no backend, authentication, appointment booking, medical advice, or real member data.

## Offline demo (no installation)

Open **`portal-demo.html`** directly in a modern Edge or Chrome browser. This self-contained version needs no npm packages, network access, build step, or server. It includes search, combined filters, sorting, profile dialogs, and saved providers. Browser storage for local files varies; unavailable storage is reported visibly and selections remain usable for the current session.

The React source below is preserved. To regenerate the offline file after changing shared provider data, search logic, or styling, run `node scripts/build-offline.mjs` using Node.js 22.18+; no installation is needed. Edit offline interactions in `offline/template.html`, not the generated HTML. The generator embeds `src/providers.ts` and `src/styles.css`, removing the optional remote font import. The offline page blocks external connections.

## Run React locally

Requires Node.js 22.18+ (or a newer supported Node release) and npm.

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite. Run `npm test` for directory-search tests, `npm run typecheck` for TypeScript checks, and `npm run build` for a production build. `npm run preview` serves that build locally.

## Directory features

- Search by provider name, specialty, practice, or language; narrow by city or ZIP code. Search fields apply on submission; filters apply immediately.
- Combine specialty, language, network, new-patient, and virtual-visit filters. Results default to in-network providers.
- Sort by directory order (Recommended), highest synthetic rating, or provider first name.
- Open accessible provider-profile dialogs, or save providers using the heart button. Saved selections persist in this browser's local storage; the saved view initially includes all networks.
- Navigation items outside Find care and Saved providers display an explanatory demo notice rather than pretend to implement member services.

The app loads optional Google Fonts; system sans-serif fallbacks work without internet. No health data is sent to an AI service.

## Accessibility checks

Targeted Chromium checks on both the React app and the generated offline file included:

- Keyboard: opened profiles with Enter, moved focus to the save action, dismissed with Escape, and checked focus returned to the profile control.
- Screen-reader support: inspected accessible names, result status and dialog save/status and simulated storage-error alerts in the accessibility tree. Actual screen-reader speech and interruption behavior were not tested; further testing with assistive technology is needed.
- Mobile: at 320 and 375 CSS pixels wide, visible controls measured at least 24 by 24 pixels and the page did not overflow horizontally.
- Contrast: computed foreground/background checks on visible text in sampled directory and dialog states found no text below 4.5:1; the shared focus color contrasts with white at 9.82:1. This is not an exhaustive audit of every state or a compliance certification.
- Offline: opened `portal-demo.html` as a local file, exercised a profile and a simulated storage failure, and observed no external network requests.

## Copilot development agents

`.github/copilot-instructions.md` defines project-wide guidance. Select **Orchestrator** in a compatible GitHub Copilot agent picker to coordinate the **Portal Frontend**, **Provider Search**, and **Quality** subagents. The orchestrator can delegate bounded tasks and provides manual handoffs. These are development agents, not an in-app assistant, and availability depends on your Copilot host.

## Production boundary

This is not a production health plan system or a claim of HIPAA compliance. Before using real data, add approved identity/access controls, a trusted provider directory and benefits service, server-side authorization and validation, secure persistence, appropriate audit controls, privacy review, and verified network/availability information. Do not put protected health information or credentials into source code, fixtures, logs, or agent prompts.
