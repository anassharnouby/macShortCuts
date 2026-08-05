# Implementation Plan: Production Deployment Readiness

**Branch**: `006-deploy-readiness` | **Date**: 2026-08-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/006-deploy-readiness/spec.md`

## Summary

Publishes the existing static site to GitHub Pages, building automatically via
GitHub Actions on every push to `main`. Since the repository will keep its
current name (not renamed to a `<username>.github.io` root-Pages repo), the
site is served from a subpath (`/macShortCuts/`), which means every hardcoded
root-absolute link in the codebase (`href="/mac/"`, the search form's
`action="/"`, etc. — 10 locations across 6 files) must be rewritten to respect
Astro's `base` config instead. Also adds a `404.astro` page (FR-006) and a CI
workflow that only deploys after a successful build+test run, so a broken push
never replaces the live site (FR-005). No new runtime dependencies.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (unchanged).

**Primary Dependencies**: No new npm dependencies. CI-only additions: GitHub's
official `actions/checkout`, `actions/setup-node`,
`actions/upload-pages-artifact`, and `actions/deploy-pages` — no third-party
Actions, keeping the deploy pipeline auditable and free.

**Storage**: No changes — same static data files from `001`.

**Testing**: The existing Vitest + Playwright suite (currently 31 unit / 30
e2e) runs in CI on every push and MUST pass before the build artifact is even
produced — this is what makes FR-005 ("a failed build must not replace the
live site") true for test failures too, not just compile errors.

**Target Platform**: GitHub Pages (static hosting), served over HTTPS at
`https://<owner>.github.io/macShortCuts/` by default (research.md §1-2).

**Project Type**: Web (single static frontend), unchanged.

**Performance Goals**: Unchanged from `001` — GitHub Pages' CDN adds no
meaningful latency for a small static site.

**Constraints**: FR-007 (no ongoing cost) requires the GitHub **repository to
be public** — GitHub Pages is free for public repositories; private-repo
Pages requires a paid GitHub plan (research.md §4). This is a real, visible
decision (the source code becomes publicly viewable) worth confirming, not
just defaulting past silently.

**Scale/Scope**: One CI workflow file, one new page (`404.astro`), ~10 link
locations updated across 6 existing files, one `astro.config.mjs` change.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. Windows-to-Mac Switcher First | Not affected — no content or pairing logic changes | PASS (N/A) |
| II. Dual Repository, Single Mapping | Not affected — no data model changes | PASS (N/A) |
| III. Consistent Indexing & Naming | Not affected | PASS (N/A) |
| IV. Search-First Access | The base-path fix specifically preserves this — the search form's `action="/"` is one of the 10 locations being fixed, since a broken search-from-any-page would otherwise silently regress under subpath deployment | PASS |
| V. Minimal, Symbol-Based Interface | Not affected — no visual changes; `404.astro` follows the same plain-text, no-icon styling as every other page | PASS |
| Content & Platform Standards | Not affected | PASS (N/A) |
| Development Workflow | Directly reinforced — CI now runs the full automated test suite on every push before anything can deploy, formalizing the "review gate" the constitution already calls for | PASS |

No violations identified. Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/006-deploy-readiness/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

No `contracts/` — no new data shapes or interfaces; this feature is CI/hosting
configuration plus link fixes.

### Source Code (repository root)

Same single static-site project from `001`-`005`, plus a new CI directory.

```text
.github/
└── workflows/
    └── deploy.yml            # new — build + test on push, deploy to Pages only on success (FR-002/FR-005)

src/
├── lib/
│   └── url.ts                # new — withBase(path) helper, prefixes import.meta.env.BASE_URL (research.md §2)
├── components/
│   ├── Layout.astro           # extend: 4 links (site title, mac, windows, game) + search form action → withBase()
│   └── CategoryList.astro     # extend: basePath prop values passed via withBase()
└── pages/
    ├── index.astro             # extend: 2 links → withBase()
    ├── 404.astro                # new (FR-006)
    ├── mac/[category].astro     # extend: 1 breadcrumb link → withBase()
    └── windows/[category].astro # extend: 1 breadcrumb link → withBase()

astro.config.mjs                # extend: set `site` and `base` for the GitHub Pages subpath (research.md §1)
```

**Structure Decision**: Same single static-site project as `001`-`005`. All
changes are additive (one CI workflow, one helper module, one new page) or
small, mechanical edits to existing link strings — no new pages beyond
`404.astro`, no new dependencies.

## Complexity Tracking

*No entries — Constitution Check reported no violations.*

## Constitution Check — Post-Design Re-check

*GATE: Re-evaluated after Phase 1 design (`data-model.md`, `quickstart.md`; no
`contracts/` needed — see Phase 1 notes).*

`data-model.md`'s deployment-flow diagram confirms the `withBase()` fix is
purely a build-time path resolution with no runtime branching, and
`quickstart.md`'s failure-path check directly exercises FR-005 (a broken push
must not replace the live site). All seven rows of the pre-design
Constitution Check above still hold; no new violations were introduced by the
design phase.
