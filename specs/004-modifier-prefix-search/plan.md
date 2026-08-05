# Implementation Plan: Search by Modifier Key Prefix

**Branch**: `004-modifier-prefix-search` | **Date**: 2026-08-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-modifier-prefix-search/spec.md`

## Summary

Fixes the reported bug where typing a bare modifier-key name (e.g., "ctrl", any
case) into search returns nothing, by adding a third client-side matching path
— a first-key-of-combo index — alongside the two matching paths already added
in `001`/`002` (exact full-combo lookup, fuzzy action/alias search) and the
category-name path from `002`. No new dependencies, no new pages, no data
changes; extends `src/lib/search-index.ts` and `src/components/SearchBar.astro`.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (unchanged).

**Primary Dependencies**: None new — reuses the existing Fuse.js/vanilla-TS
search infrastructure from `001`/`002`.

**Storage**: No changes — reads the same `mac-shortcuts.json`/
`windows-shortcuts.json` from `001`, unmodified.

**Testing**: Vitest (existing) for the new first-key-variant helper in
`search-index.ts`; Playwright (existing) extending `tests/e2e/search.spec.ts`
with the "ctrl"/"Ctrl"/"CTRL" scenarios from the spec.

**Target Platform**: Unchanged — static site, current desktop/mobile browsers.

**Project Type**: Web (single static frontend), unchanged.

**Performance Goals**: Unchanged (<100ms search response) — the new index is
built once per page load from the same ~37-entry catalog already embedded.

**Constraints**: Per spec FR-005, exact full-combo search (e.g., "Ctrl+C")
MUST NOT change behavior — the new matching path only activates for queries
with no "+" separator (a bare single key name), never for multi-key queries.

**Scale/Scope**: Same 37-entry catalog from `001`; no scope change.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. Windows-to-Mac Switcher First | Directly reinforced — a switcher typing the Windows-familiar "ctrl" now also surfaces Mac Control-key shortcuts (via the existing symbol/word variant map), not just Windows ones | PASS |
| II. Dual Repository, Single Mapping | Not affected — no data model changes | PASS (N/A) |
| III. Consistent Indexing & Naming | Not affected — matching logic only, no naming changes | PASS (N/A) |
| IV. Search-First Access | Directly reinforced — closes a real gap in the single search box's coverage | PASS |
| V. Minimal, Symbol-Based Interface | Not affected — no UI/visual change, pure matching-logic fix | PASS (N/A) |
| Content & Platform Standards | Not affected — no content changes | PASS (N/A) |
| Development Workflow | New Vitest + Playwright coverage extends the existing automated review gate | PASS |

No violations identified. Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/004-modifier-prefix-search/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

No `contracts/` — matching-logic-only fix, no new data shapes or interfaces.

### Source Code (repository root)

No new top-level structure — extends two existing files on the same static-site
project from `001`/`002`/`003`.

```text
src/
├── lib/
│   └── search-index.ts          # extend: add a first-key/modifier-prefix index builder (research.md §1)
└── components/
    └── SearchBar.astro          # extend: build the prefix index client-side, union its matches into results

tests/
├── unit/
│   └── search-index.test.ts     # extend — modifier-prefix variant generation
└── e2e/
    └── search.spec.ts           # extend — "ctrl"/"Ctrl"/"CTRL" and other-modifier scenarios
```

**Structure Decision**: Same single static-site project as `001`-`003`. The fix
is confined to the search-matching logic already established — no new pages,
components, or data.

## Complexity Tracking

*No entries — Constitution Check reported no violations.*

## Constitution Check — Post-Design Re-check

*GATE: Re-evaluated after Phase 1 design (`data-model.md`, `quickstart.md`; no
`contracts/` needed — see Phase 1 notes).*

The Phase 1 artifacts confirm no new data entities, no new dependency, and the
matching-algorithm design (research.md §2) explicitly avoids reintroducing the
fuzzy-combo-matching imprecision bug fixed earlier in `001`. The intentional
cross-platform overlap (research.md §3) was checked against Principle I and
found to reinforce it, not violate it. All seven rows of the pre-design
Constitution Check above still hold; no new violations were introduced by the
design phase.
