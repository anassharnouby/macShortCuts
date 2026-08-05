# Implementation Plan: Flexible Search & Consistent Card Layout

**Branch**: `002-category-search-consistent-cards` | **Date**: 2026-08-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-category-search-consistent-cards/spec.md`

## Summary

Extends the search box built in `001-mac-windows-shortcut-lookup` to also match
category names (not just action names, aliases, and literal shortcuts), and fixes
inconsistent shortcut-card heights on category and search-result listings so every
card in a list is the same size. This is an incremental change to the existing
static site — no new dependencies, no new pages, no new data entities.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (unchanged from `001`; the
installed toolchain has since moved to Astro 7.1.6 / TypeScript 7.0.2 / Vitest
4.1.10 per `package.json`, all within the same static-site architecture).

**Primary Dependencies**: Astro (existing), Fuse.js (existing) — no new
dependencies. Category search reuses the same client-side Fuse.js approach already
built for action/alias search.

**Storage**: No changes. Still the two JSON repositories plus `categories.json`
from `001`; this feature reads `categories.json` at build time the same way
`CategoryList.astro` already does, adding no new fields to any data file.

**Testing**: Vitest (existing) for a targeted unit test on the separator
normalization already implemented in `src/lib/search-index.ts`; Playwright
(existing) for the new category-search e2e path and for a card-uniformity check
(reading rendered card bounding boxes).

**Target Platform**: Unchanged — static site, current desktop/mobile browsers.

**Project Type**: Web (single static frontend), unchanged.

**Performance Goals**: Unchanged from `001` (search results within 100ms of a
keystroke); adding category names to the client-side index adds at most ~8 short
records, no measurable performance impact.

**Constraints**: No backend/database (unchanged). Card-uniformity styling MUST NOT
truncate or hide content (spec FR-007) — rules out simply clipping with
`overflow: hidden` as a shortcut.

**Scale/Scope**: Same 37-entry, 8-category catalog from `001`; this feature changes
matching and layout behavior, not catalog size.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. Windows-to-Mac Switcher First | Category search still always returns paired Mac+Windows entries via the existing `ShortcutEntry` rendering — no change to that guarantee | PASS |
| II. Dual Repository, Single Mapping | No data model changes; category search reads the same `categories.json` already used for browsing | PASS |
| III. Consistent Indexing & Naming | Category matching uses the canonical category `name`/`id` already defined once in `categories.json` — no new duplicate naming surface | PASS |
| IV. Search-First Access | Directly strengthens this principle: one search box now covers actions, aliases, literal shortcuts, *and* categories, per spec FR-003/FR-004/FR-005 | PASS |
| V. Minimal, Symbol-Based Interface | Card-uniformity fix is pure CSS (grid stretch + shared min-height) — no icons, images, or JS-driven layout measurement added | PASS |
| Content & Platform Standards | No content changes in this feature | PASS (N/A) |
| Development Workflow | New Playwright checks (category search, card-height equality) extend the existing automated review gate rather than replacing it | PASS |

No violations identified. Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/002-category-search-consistent-cards/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

No new top-level structure — this feature modifies files already established in
`001-mac-windows-shortcut-lookup`'s single static-site project.

```text
src/
├── data/
│   └── categories.json          # read (unchanged) — source for the new category search index
├── lib/
│   ├── types.ts                 # extend: add a CategorySearchRecord shape
│   ├── repository.ts            # unchanged
│   └── search-index.ts          # extend: category-name Fuse index + normalizeCombo tests
├── components/
│   ├── SearchBar.astro          # extend: embed category records, merge category matches into results
│   ├── ShortcutEntry.astro      # unchanged
│   └── TieredEntryList.astro    # unchanged
└── styles/
    └── global.css                # extend: .entry-list becomes a stretch-grid; .shortcut-entry gets a shared min-height

tests/
├── unit/
│   └── search-index.test.ts     # new — normalizeCombo separator equivalence (FR-001/FR-002)
└── e2e/
    ├── search.spec.ts           # extend — category-name search assertions (FR-003/FR-004/FR-005)
    └── card-layout.spec.ts      # new — uniform card bounding-box check (FR-006/FR-007/FR-008)
```

**Structure Decision**: Same single static-site project as `001`. All changes are
extensions to existing files (search index, one component, one stylesheet) plus
two small new test files — no new pages, routes, or data files.

## Complexity Tracking

*No entries — Constitution Check reported no violations.*

## Constitution Check — Post-Design Re-check

*GATE: Re-evaluated after Phase 1 design (`data-model.md`, `quickstart.md`; no
`contracts/` needed — see Phase 1 notes).*

The Phase 1 artifacts confirm this feature adds no new data entities, no new
backend/service surface, and no graphics/icon dependency — the category-search
design (§2 in `research.md`) reuses the existing single search box and the
existing show/hide-by-`canonicalId` rendering, and the card-sizing design (§3)
is pure CSS. All seven rows of the pre-design Constitution Check above still
hold; no new violations were introduced by the design phase.
