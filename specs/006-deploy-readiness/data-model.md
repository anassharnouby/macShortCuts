# Phase 1 Data Model: Production Deployment Readiness

Per the spec's Key Entities section, this feature has **no data entities** —
it concerns how the existing site (`001`-`005`) is built, linked, and
published. No data file is added or modified.

## Deployment flow (informational, not a data model)

```text
git push to main
        │
        ▼
GitHub Actions: "build" job
        │  checkout → npm ci → npm run test:unit → npm run test:e2e
        │  (any failure stops here — nothing below runs)
        ▼
npm run build ──► dist/ (using astro.config.mjs's base: "/macShortCuts/")
        │
        ▼
actions/upload-pages-artifact  (uploads dist/ as a Pages deployment artifact)
        │
        ▼
GitHub Actions: "deploy" job (only runs if "build" succeeded)
        │
        ▼
actions/deploy-pages ──► https://<owner>.github.io/macShortCuts/
```

Every internal link in the built HTML resolves through `withBase()`
(research.md §2) at build time, so the same source code produces correct
absolute paths whether run locally (`base` defaults to `/`) or built for
deployment (`base` is `/macShortCuts/`) — no runtime branching, no
environment-detection code.

No state transitions apply beyond this single, linear pipeline — there is no
persisted deployment state to track (GitHub's Pages deployment history serves
that purpose natively, outside this project's code).
