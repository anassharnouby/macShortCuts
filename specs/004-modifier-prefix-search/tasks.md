---

description: "Task list for feature implementation"
---

# Tasks: Search by Modifier Key Prefix

**Input**: Design documents from `/specs/004-modifier-prefix-search/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md
(no `contracts/` — matching-logic-only fix, no new data shapes)

**Tests**: Included — plan.md's Testing section calls for Vitest + Playwright
coverage, consistent with `001`-`003`.

**Organization**: Single user story (P1). Small, focused fix confined to two
existing files — no shared Foundational phase needed.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1)
- Paths are relative to repository root, matching the Project Structure in plan.md

---

## Phase 1: Setup

**Purpose**: Confirm the existing `001`-`003` baseline is healthy before changing it

- [X] T001 Run `npm run test:unit && npm run test:e2e` to confirm the existing 36 tests from `001`-`003` pass before starting this feature — 16/16 unit + 20/20 e2e passing

**Checkpoint**: Baseline green. No new scaffolding needed.

---

## Phase 2: Foundational

**Purpose**: N/A for this feature

A matching-logic-only change confined to two existing files, with no shared
prerequisite beyond the Phase 1 baseline check — no tasks in this phase.

---

## Phase 3: User Story 1 - Find every shortcut that uses a modifier key (Priority: P1)

**Goal**: Typing a bare modifier-key name (any case) returns every shortcut
whose key combination begins with it; exact full-combo search is unaffected.

**Independent Test**: Type "ctrl" into search and confirm multiple results
appear; repeat with "Ctrl" and "CTRL" and confirm identical results.

- [X] T002 [P] [US1] Write unit test in `tests/unit/search-index.test.ts` for a new `firstKeyVariants(combo)` helper: `firstKeyVariants("⌘+C")` includes `"cmd"` and `"command"`; `firstKeyVariants("Ctrl+Shift+Esc")` includes `"ctrl"`; `firstKeyVariants("Delete")` (a single-token combo with no `+`) returns its own normalized token. Confirmed FAILING pre-implementation (`firstKeyVariants is not a function`), 7/7 passing now.
- [X] T003 [P] [US1] Extend `tests/e2e/search.spec.ts`: searching "ctrl", "Ctrl", and "CTRL" all return the identical result set (20 matches, spanning Windows Ctrl-first shortcuts and Mac Control-key shortcuts, verified against actual catalog data); searching "win", "shift", "cmd" each return their respective matching shortcuts; searching the exact combo "Ctrl+C" still returns only "Copy" (FR-005 regression check). All passing.
- [X] T004 [US1] Added `firstKeyVariants(combo: string): string[]` to `src/lib/search-index.ts`, reusing `normalizeCombo` and `comboVariants` on just the combo's first `"+"`-separated segment (research.md §1-2)
- [X] T005 [US1] Extended `src/components/SearchBar.astro`'s client script: built a `modifierPrefixLookup: Map<string, Set<string>>` from every entry's Mac/Windows combos using `firstKeyVariants`; in `runSearch`, when the normalized query contains no `"+"`, unions `modifierPrefixLookup.get(normalizedQuery)` into the matched-ID set alongside the existing exact-combo, fuzzy action/alias, and category matches

**Checkpoint**: User Story 1 is verified — run `npm run test:unit -- search-index && npm run test:e2e -- --grep "modifier"` and confirm both pass.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Confirm the fix and the existing site still work together

- [X] T006 Run full `quickstart.md` validation (`npm run test:unit && npm run test:e2e`) — 20/20 unit tests and 23/23 e2e tests passing, including all pre-existing `001`-`003` tests
- [X] T007 [P] Manually verified in a browser: screenshotted "Ctrl" search — 20 results (Copy, Cut, Paste, Undo, Redo, Select All, and more), matching the test-computed expectation exactly

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: No tasks
- **User Story 1 (Phase 3)**: Depends only on Phase 1's baseline check
- **Polish (Phase 4)**: Depends on User Story 1 being complete

### Within the User Story

- Both test tasks (T002, T003) written first and confirmed to FAIL before implementation (T004, T005)
- T005 depends on T004 (imports `firstKeyVariants`)

### Parallel Opportunities

- T002 and T003 can be written in parallel — different files, both testing not-yet-implemented behavior
- T004 and T005 are sequential (T005 imports what T004 adds)

---

## Implementation Strategy

### MVP First (and only) — User Story 1

1. Complete Phase 1: Setup (baseline check)
2. Complete Phase 3: User Story 1 (the actual bug fix)
3. **STOP and VALIDATE**: confirm "ctrl"/"Ctrl"/"CTRL" all return the same results, and "Ctrl+C" still returns only "Copy"
4. This closes the reported bug — the feature is complete at this point

---

## Notes

- [P] tasks touch different files and have no incomplete-task dependency
- Because this feature modifies `SearchBar.astro` and `search-index.ts`, which
  `001`-`003` also rely on for search generally, Phase 4's full regression run
  is the safety net against unintended interaction
