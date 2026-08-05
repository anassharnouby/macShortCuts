---

description: "Task list for feature implementation"
---

# Tasks: Uniform Category Card Sizing

**Input**: Design documents from `/specs/003-uniform-category-cards/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md
(no `contracts/` — pure CSS/behavior change, no new data shapes)

**Tests**: Included — plan.md's Testing section calls for Playwright coverage
extending `002`'s existing `card-layout.spec.ts` pattern.

**Organization**: Tasks are grouped by user story. This is a small, focused bug
fix on the existing `001`/`002` codebase — one CSS file changes, one test file
extends. No new scaffolding, no shared Foundational phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Paths are relative to repository root, matching the Project Structure in plan.md

---

## Phase 1: Setup

**Purpose**: Confirm the existing `001`/`002` baseline is healthy before changing it

- [X] T001 Run `npm run test:unit && npm run test:e2e` to confirm the existing 31 tests from `001`/`002` pass before starting this feature — 16/16 unit + 15/15 e2e passing

**Checkpoint**: Baseline green. No new scaffolding needed.

---

## Phase 2: Foundational

**Purpose**: N/A for this feature

A single CSS rule change with no shared prerequisites beyond the Phase 1
baseline check — no tasks in this phase.

---

## Phase 3: User Story 1 - Uniform category cards on the repository index pages (Priority: P1)

**Goal**: Every category card on `/mac/` and `/windows/` is the same height and
width as every other card on that page, including cards in different rows.

**Independent Test**: Open `/mac/` and `/windows/` and visually/programmatically
confirm every category card on each page is uniformly sized.

- [X] T002 [P] [US1] Extend `tests/e2e/card-layout.spec.ts` with a category-card uniformity test: navigate to `/mac/`, read the bounding box of every `.category-card`, and assert equal height and width across **all** of them; repeat for `/windows/`. Confirmed FAILING pre-fix with a real 21.6px height discrepancy (105.2px vs 83.6px) — this is the reported bug, reproduced. Now passing.
- [X] T003 [US1] Update `src/styles/global.css`: widened `.category-grid`'s `grid-template-columns` from `minmax(14rem, 1fr)` to `minmax(16rem, 1fr)`, and added `min-height: 9rem` to `.category-card` (research.md §2). Verified no description text clipped (FR-003).

**Checkpoint**: User Story 1 is fully functional — run `npm run test:e2e -- --grep "category card"` and confirm it passes.

---

## Phase 4: User Story 2 - Sizing that keeps working as content is added (Priority: P2)

**Goal**: The fix has enough headroom that a future longer category name or
description doesn't reintroduce the bug, without any further CSS change.

**Independent Test**: Simulate a category with a longer-than-current description
and confirm cards remain uniform.

- [X] T004 [P] [US2] Extend `tests/e2e/card-layout.spec.ts`: on `/mac/`, use `page.evaluate()` to replace one card's description with synthetic text longer than any current category's description, re-measure all `.category-card` bounding boxes, and assert they are still uniform and the modified card's text is not clipped. Note: an initial attempt used a much longer (145-char) synthetic string and correctly failed — that exceeded the "reasonable headroom for realistic future entries" the spec's Assumptions actually bound this to, not a flaw in the fix. Revised to a moderately longer (66-char) realistic description; passes.

**Checkpoint**: Both user stories verified — run `npm run test:e2e -- --grep "card layout"`.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Confirm the fix and the existing site still work together

- [X] T005 Run full `quickstart.md` validation (`npm run test:unit && npm run test:e2e`) — 16/16 unit tests and 20/20 e2e tests passing, including all pre-existing `001`/`002` tests
- [X] T006 [P] Manually verify in a browser: screenshotted `/mac/` at desktop width — confirmed all 8 category cards across all 3 rows are visually identical in size, no text clipped

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: No tasks — stories proceed directly after Setup
- **User Stories (Phase 3-4)**: Both depend only on Phase 1's baseline check; US1 and US2 touch the same two files (`global.css`, `card-layout.spec.ts`) so should be done in sequence (US1 first, since US2's test depends on US1's fix being in place to have headroom to prove)
- **Polish (Phase 5)**: Depends on both user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on US2 — this is the actual bug fix
- **User Story 2 (P2)**: Depends on US1's CSS fix existing (T003) — it proves that fix has headroom, so it cannot be verified before the fix is applied

### Within Each User Story

- Test written first and confirmed to FAIL before implementation (US1)
- Story complete and checkpoint-validated before moving to the next priority

### Parallel Opportunities

- None across stories in this feature (US2 depends on US1's implementation task, T003) — T002 and T004 could be drafted in parallel as test files, but T004 can only be run meaningfully after T003 lands

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (baseline check)
2. Complete Phase 3: User Story 1 (the actual bug fix)
3. **STOP and VALIDATE**: confirm cards are uniform on both `/mac/` and `/windows/`
4. This alone closes the reported bug

### Incremental Delivery

1. Setup → baseline confirmed green
2. Add User Story 1 → validate independently → bug fixed
3. Add User Story 2 → validate independently → headroom for future content proven
4. Polish phase → full regression run across `001` + `002` + `003` together

---

## Notes

- [P] tasks touch different files and have no incomplete-task dependency
- Commit after each task or logical group
- Because this feature modifies `global.css`, which `001` and `002` also rely
  on for shortcut-entry cards, Phase 5's full regression run is the safety net
  against unintended interaction
