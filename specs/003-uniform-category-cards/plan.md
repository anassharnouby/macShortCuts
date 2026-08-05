# Implementation Plan: Uniform Category Card Sizing

**Branch**: `003-uniform-category-cards` | **Date**: 2026-08-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-uniform-category-cards/spec.md`

## Summary

Fixes inconsistent category-card heights on the `/mac/` and `/windows/`
repository index pages by applying the same systemic technique already used for
shortcut-entry cards in `002-category-search-consistent-cards`: a stretch-grid
plus a shared, content-calculated `min-height`. The bug exists because
`.category-grid`'s CSS Grid only equalizes cards *within a row* by default —
cards in different rows (with different description lengths) were never brought
into agreement. No new dependencies, no new pages, no data changes.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (unchanged; Astro
7.1.6/TypeScript 7.0.2/Vitest 4.1.10 toolchain from `001`/`002`).

**Primary Dependencies**: None new. Pure CSS change to `src/styles/global.css`.

**Storage**: No changes — reads the same `categories.json` from `001`, unmodified.

**Testing**: Playwright (existing), extending the same bounding-box-comparison
pattern `002`'s `tests/e2e/card-layout.spec.ts` already established for
shortcut-entry cards, applied to `.category-card` on `/mac/` and `/windows/`.

**Target Platform**: Unchanged — static site, current desktop/mobile browsers.

**Project Type**: Web (single static frontend), unchanged.

**Performance Goals**: No change — this is a CSS-only fix with no runtime cost.

**Constraints**: Sizing MUST NOT truncate/clip content (spec FR-003), and MUST
NOT require a manual per-category adjustment when content changes (spec FR-004).

**Scale/Scope**: Today's catalog has 8 categories; sizing must hold at any count
per spec FR-004/User Story 2.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. Windows-to-Mac Switcher First | Not affected — this changes card layout only, not content or the Mac/Windows pairing | PASS (N/A) |
| II. Dual Repository, Single Mapping | Not affected — no data model or repository changes | PASS (N/A) |
| III. Consistent Indexing & Naming | Not affected — category `id`/`name` values are unchanged | PASS (N/A) |
| IV. Search-First Access | Not affected — this feature touches the category browse pages, not search | PASS (N/A) |
| V. Minimal, Symbol-Based Interface | Directly reinforced — fixes a visual-inconsistency bug using pure CSS (grid + min-height), no new icon/image/JS dependency, matching the same pattern already used for shortcut cards | PASS |
| Content & Platform Standards | Not affected — no content changes | PASS (N/A) |
| Development Workflow | New Playwright coverage extends the existing automated review gate | PASS |

No violations identified. Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/003-uniform-category-cards/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

No `contracts/` — this feature adds no new data shapes or interfaces, matching
`002`'s precedent for a pure-CSS/behavior change.

### Source Code (repository root)

No new top-level structure — a single-file CSS change plus one new test file, on
the same static-site project from `001`/`002`.

```text
src/
└── styles/
    └── global.css          # extend: .category-grid / .category-card sizing (research.md §1)

tests/
└── e2e/
    └── card-layout.spec.ts  # extend — add category-card uniformity assertions on /mac/ and /windows/
```

**Structure Decision**: Same single static-site project as `001`/`002`. The fix
is a single CSS rule change plus test coverage — no new pages, components, or
data.

## Complexity Tracking

*No entries — Constitution Check reported no violations.*

## Constitution Check — Post-Design Re-check

*GATE: Re-evaluated after Phase 1 design (`data-model.md`, `quickstart.md`; no
`contracts/` needed — see Phase 1 notes).*

The Phase 1 artifacts confirm no new data entities, no new dependency, and no
deviation from the CSS-only, grid-stretch-plus-min-height pattern already
established and reused verbatim from `002` (research.md §3). All seven rows of
the pre-design Constitution Check above still hold; no new violations were
introduced by the design phase.
