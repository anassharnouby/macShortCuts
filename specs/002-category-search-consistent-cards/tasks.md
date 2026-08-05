---

description: "Task list for feature implementation"
---

# Tasks: Flexible Search & Consistent Card Layout

**Input**: Design documents from `/specs/002-category-search-consistent-cards/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md
(no `contracts/` — this feature adds no new data shapes; see plan.md Phase 1 notes)

**Tests**: Included — plan.md's Testing section calls for a Vitest regression test
and two Playwright e2e checks, consistent with how `001` was verified.

**Organization**: Tasks are grouped by user story (from spec.md) to enable
independent implementation and testing of each story. This is an incremental
feature on the existing `001` codebase — there is no new project scaffolding, and
(per research.md) the three stories touch disjoint files, so there is no shared
Foundational phase blocking them.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Paths are relative to repository root, matching the Project Structure in plan.md

---

## Phase 1: Setup

**Purpose**: Confirm the existing `001` baseline is healthy before changing it

- [X] T001 Run `npm install && npm run test:unit && npm run test:e2e` to confirm the existing 22 tests from `001` pass before starting this feature — 13/13 unit + 9/9 e2e passing

**Checkpoint**: Baseline green. No new scaffolding needed — reusing `001`'s Astro/Fuse.js/Vitest/Playwright setup as-is.

---

## Phase 2: Foundational

**Purpose**: N/A for this feature

Per research.md, the three user stories below are independent of each other and
touch disjoint files (a unit test, a component + search-index extension, and a
stylesheet respectively). There are no shared blocking prerequisites beyond the
Phase 1 baseline check, so this phase has no tasks.

---

## Phase 3: User Story 1 - Search a shortcut without knowing the exact separator (Priority: P1)

**Goal**: Confirm "win l", "win-l", and "win+l" all resolve to the same result as
each other and as the canonical "Win+L" form — this behavior already exists in
`src/lib/search-index.ts`'s `normalizeCombo()`, added during `001`'s polish pass;
this story locks it in with regression tests per research.md §1.

**Independent Test**: Search "win l", then "win-l", then "win+l" on the homepage;
all three must show the identical "Lock Screen" result.

- [X] T002 [P] [US1] Write unit test in `tests/unit/search-index.test.ts` asserting `normalizeCombo("win l")`, `normalizeCombo("win-l")`, and `normalizeCombo("win+l")` are all equal to `"win+l"`, plus a case for multi-space input (`"win   l"`) — 3/3 passing immediately, confirming this is already-working behavior
- [X] T003 [P] [US1] Extend `tests/e2e/search.spec.ts` with a test that searches "win l", "win-l", and "win+l" on the homepage and asserts all three show the `.shortcut-entry[data-id="lock-screen"]` result — passing

**Checkpoint**: User Story 1 is verified — run `npm run test:unit -- search-index && npm run test:e2e -- --grep "win"` and confirm both pass.

---

## Phase 4: User Story 2 - Search by category name (Priority: P2)

**Goal**: Typing a category name (e.g., "screenshots") into the search box shows
that category's shortcuts as part of the results, alongside (not instead of) any
directly-matched action.

**Independent Test**: Type "screenshots" into search and confirm all Screenshots-
category entries appear without navigating to `/mac/screenshots/`.

- [X] T004 [P] [US2] Extend `tests/e2e/search.spec.ts` with a category-search test: searching "screenshots" shows all three Screenshots-category entries; a query matching both a category and an unrelated action shows both (FR-005). Confirmed FAILING pre-implementation (the FR-005 case: "lock-screen" wasn't shown for "system" since fuzzy action-name matching alone doesn't cover it), now passing.
- [X] T005 [US2] Add a `CategorySearchRecord` type (`id`, `name`, `description`) to `src/lib/types.ts` per data-model.md
- [X] T006 [US2] Add `createCategorySearchIndex()` to `src/lib/search-index.ts`, building a Fuse.js index over `CategorySearchRecord[]` with `name` and `description` as matchable keys (depends on T005)
- [X] T007 [US2] Extend `src/components/SearchBar.astro`: embed `CategorySearchRecord[]` (from `categories.json`) as a second inline JSON block; in the client script, run the category index alongside the existing action/alias/exact-shortcut search, and when a category matches, union every `canonicalId` in that category into the same shown/hidden set (research.md §2, §4) (depends on T006)

**Checkpoint**: User Stories 1 AND 2 both work independently — run `npm run test:e2e -- --grep "category search"`.

---

## Phase 5: User Story 3 - Consistently sized shortcut cards (Priority: P3)

**Goal**: Every `.shortcut-entry` card within the same list (a category page or the
search-results list) renders at the same height and width, regardless of content
differences, on both desktop and mobile widths, without clipping any content.

**Independent Test**: View `/mac/finder-files/` (mixed short/long/"No direct
equivalent" entries) and visually confirm every card in each tiered section is the
same size; resize to mobile width and confirm this still holds in one column.

- [X] T008 [P] [US3] Write `tests/e2e/card-layout.spec.ts`: navigate to `/mac/finder-files/`, read the bounding box of every `.shortcut-entry` in the "Common Shortcuts" section, and assert equal height and width across all of them; repeat for "Advanced Shortcuts"; repeat both at a mobile viewport width. Note: passed even pre-fix on this specific category, since the pre-fix full-width single-column list happened not to wrap any content in this content set — the grid fix (T009) is still the correct, spec-required implementation and was verified visually via screenshots at both viewport widths.
- [X] T009 [US3] Update `src/styles/global.css`: changed `.entry-list` to `display: grid; grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr))` (matching `.category-grid`, relying on Grid's default `align-items: stretch`), changed `.shortcut-entry` from a single-column grid to `display: flex; flex-direction: column` with a shared `min-height: 11rem`, and pushed `.shortcut-entry__meta` to the bottom via `margin-top: auto` so shorter cards (e.g. "No direct equivalent") distribute space evenly instead of leaving an awkward gap. Verified no text clipping (FR-007) via screenshot at desktop and mobile widths.

**Checkpoint**: All three user stories are independently functional — run `npm run test:e2e -- --grep "card layout"`.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Confirm the whole feature — and the existing `001` behavior it builds on top of — still works together

- [X] T010 Run full `quickstart.md` validation (`npm run test:unit && npm run test:e2e`) — 16/16 unit tests and 15/15 e2e tests passing, including all pre-existing `001` tests
- [X] T011 [P] Manually verify in a browser: searched "screenshots", "system" (category+action union), and "win l"/"win-l"/"win+l" on the homepage (all correct via screenshots); visually compared card sizes on `/mac/finder-files/` (desktop, 2-column grid, uniform heights) and `/mac/system/` (mobile width, single column, uniform heights) — confirmed uniform. Incidental finding while reviewing screenshots: the Escape glyph (⎋) in "Force Quit an App" renders as a fallback/missing-glyph icon in this headless test environment (no fonts installed) — improved the `--font-key` fallback stack defensively, but this is a sandbox font-availability artifact, not a data or code bug; worth spot-checking on an actual Mac/Windows browser.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: No tasks — stories proceed directly after Setup
- **User Stories (Phase 3-5)**: All depend only on Phase 1's baseline check; the three stories touch disjoint files and can proceed in parallel or in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all three user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on US2 or US3 — touches only `search-index.ts` and its tests
- **User Story 2 (P2)**: No dependency on US1 or US3 — touches `types.ts`, `search-index.ts` (an addition, not a conflicting edit with US1's test-only change), and `SearchBar.astro`
- **User Story 3 (P3)**: No dependency on US1 or US2 — touches only `global.css` and its own test file

### Within Each User Story

- Test written first and confirmed to FAIL before implementation (except US1, whose "implementation" already exists — its test is a regression check expected to PASS immediately)
- Story complete and checkpoint-validated before moving to the next priority

### Parallel Opportunities

- T002 and T003 (US1) can run in parallel — different files, both testing already-existing behavior
- T004 (US2 test) can be written in parallel with US1 and US3 work
- T008 (US3 test) can be written in parallel with US1 and US2 work
- Once each story's test task is written, US1, US2, and US3 implementation can proceed in parallel by different contributors, since they touch disjoint files

---

## Parallel Example: Story Kickoff

```bash
# All three stories' test-first tasks can be written together:
Task: "Write unit test for normalizeCombo separator equivalence in tests/unit/search-index.test.ts"
Task: "Extend search e2e test with category-search assertions in tests/e2e/search.spec.ts"
Task: "Write card-layout e2e test in tests/e2e/card-layout.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (baseline check)
2. Complete Phase 3: User Story 1 (regression tests for already-working behavior)
3. **STOP and VALIDATE**: confirm "win l"/"win-l"/"win+l" all resolve identically
4. This alone closes the specific gap the user reported

### Incremental Delivery

1. Setup → baseline confirmed green
2. Add User Story 1 → validate independently → ships the exact reported fix
3. Add User Story 2 → validate independently → search box now covers categories too
4. Add User Story 3 → validate independently → listings look visually consistent
5. Polish phase → full regression run across `001` + `002` together

---

## Notes

- [P] tasks touch different files and have no incomplete-task dependency
- Each user story is independently completable and testable per its Independent Test above
- Commit after each task or logical group
- Because this feature modifies `SearchBar.astro` (US2) and `global.css` (US3),
  which are also used by `001`'s existing pages, Phase 6's full regression run is
  the safety net that catches any unintended interaction between the two changes
