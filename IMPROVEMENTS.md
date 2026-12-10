# Member portal improvement backlog

Prioritize usability and repeatability for the offline, synthetic-data demo. A backend, live AI, or cloud deployment is not required for these improvements.

| Priority | Improvement | Benefit |
| --- | --- | --- |
| 1 | Compare providers side by side | Compare specialty, languages, simulated network status, and visit options for 2-3 providers. |
| 2 | Clearer search controls | Add removable filter chips and city/ZIP suggestions; rename "Recommended" to "Directory order" because there is no recommendation algorithm. |
| 3 | Presentation mode | Add a "Reset demo" control that clears saved preferences and restores the starting view. |
| 4 | Accessibility polish | Review text contrast, mobile tap targets, keyboard focus, and screen-reader announcements. |
| 5 | Repeatable browser checks | Preserve automated checks for search, filters, dialogs, saved providers, and storage failures instead of relying on manual verification. |
| 6 | React/offline consistency | Check that both versions produce equivalent results and that generated `portal-demo.html` stays current. |

## Development agents

Strengthen `.github/agents/quality.agent.md` with explicit acceptance criteria, offline regeneration checks, zero-external-request verification, and a standard pass/fail/blocked report. Have the orchestrator require those results before declaring completion.

## Recommended next feature

Provider comparison adds a meaningful member workflow while remaining fully offline and synthetic.

## Issue scope: clearer search controls (priority 2)

Tracked in [GitHub issue #1: Improve provider directory search controls](https://github.com/Adomonir/health-plan-portal/issues/1).

### Goal

Make applied search criteria easier to understand and modify in both the React portal and standalone offline demo.

### Acceptance criteria

- Show individually removable chips for submitted free-text search, submitted location, and enabled filters: in-network only, specialty, language, accepting new patients, and virtual visits.
- Removing a chip clears only that criterion, synchronizes its control, and updates results without changing unrelated criteria.
- Offer city and ZIP suggestions from the existing synthetic provider directory without external services or new dependencies.
- Suggestions support keyboard use and accessible labels. Name/location fields still apply only on Search; filter controls still apply immediately.
- Rename the default sort label from "Recommended" to "Directory order" without changing its ordering.
- Preserve AND filtering, truthful empty results, the default in-network search, and the initial all-network saved-provider view.
- Keep keyboard focus usable after chip removal and announce updated result counts.
- Implement equivalent behavior in `src/App.tsx` and `offline/template.html`; regenerate `portal-demo.html` with `node scripts/build-offline.mjs`.
- Add focused checks for chip removal, suggestion selection/submission, and unchanged directory ordering. Run shared search tests and browser checks; run React typecheck/build when dependencies are available, otherwise report them as blocked.
- Preserve visible synthetic-data disclosures and make no external requests from the offline demo.
