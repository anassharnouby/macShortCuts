---

description: "Task list for feature implementation"
---

# Tasks: Shortcut Memory Game

**Input**: Design documents from `/specs/005-shortcut-memory-game/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md
(no `contracts/` — no new data shapes are exposed as an interface)

**Tests**: Included — plan.md's Testing section calls for Vitest + Playwright
coverage, consistent with `001`-`004`.

**Organization**: Single user story (P1). Unlike `002`-`004` (small
incremental fixes), this feature builds a new page from scratch, so it has a
real Foundational phase — the game's pure logic and the shared layout change
must exist before the playable UI can be built or tested.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1)
- Paths are relative to repository root, matching the Project Structure in plan.md

---

## Phase 1: Setup

**Purpose**: Confirm the existing `001`-`004` baseline is healthy before adding a new page

- [X] T001 Run `npm run test:unit && npm run test:e2e` to confirm the existing 43 tests from `001`-`004` pass before starting this feature — 20/20 unit + 23/23 e2e passing

**Checkpoint**: Baseline green. No new scaffolding/dependencies needed.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The game's pure logic and the shared layout change that User Story 1 depends on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 [P] Write unit tests for `src/lib/game.ts` in `tests/unit/game.test.ts`: `SAFE_SHORTCUT_IDS` contains exactly the 14 documented IDs (research.md §1) and none of the excluded ones; `comboFromKeyEvent()` correctly converts modifier flags + key into the catalog's canonical format; `isCorrectAnswer()` does exact (not fuzzy) comparison; `pickRandomQuestion()` never returns the same question twice in a row when called with the previous question excluded. Confirmed FAILING pre-implementation (module not found), 11/11 passing now.
- [X] T003 Implemented `src/lib/game.ts`: `SAFE_SHORTCUT_IDS` constant, `GameQuestion` type, `getGameQuestions()`, `pickRandomQuestion(pool, excludeId?)`, `comboFromKeyEvent(event)`, `isCorrectAnswer(pressedCombo, question)` (research.md §1-2, data-model.md), building `GameQuestion`s from `getAllPaired()` (`001`'s `src/lib/repository.ts`) filtered to `SAFE_SHORTCUT_IDS`
- [X] T004 [P] Extended `src/components/Layout.astro`: added `"game"` to the `activeNav` prop's type union, added a "Game" link to the header nav pointing to `/game/`

**Checkpoint**: `npm run test:unit -- game` passes; `Layout.astro` accepts and renders the new nav state. User story implementation can now begin.

---

## Phase 3: User Story 1 - Practice recalling Mac shortcuts by pressing them for real (Priority: P1)

**Goal**: A visitor can open `/game/`, see a random safe-subset question,
answer it by physically pressing the real Mac shortcut, get celebrated or
told to retry, track a running score, and skip to a new question at any time.

**Independent Test**: Load the game page, see a question, press the correct
real shortcut, confirm celebration + score increment + new question; press an
incorrect shortcut, confirm "try again" + same question stays.

- [X] T005 [P] [US1] Wrote e2e test in `tests/e2e/game.spec.ts` (7 tests): question renders on load; correct real keypress celebrates + scores + advances to a different question; incorrect keypress shows retry message + same question stays + score unchanged; "New Question" skips to a different question without changing score; reload resets score to 0; header search bar still present; celebration names the Windows equivalent. Confirmed FAILING pre-implementation (no `/game/` route), all 7 passing now.
- [X] T006 [US1] Implemented `src/components/GamePlay.astro`: renders the current question's action name (with `data-canonical-id`), running score, celebrate/"try again" feedback states, and a "New Question" control; client script wires a `keydown` listener (`event.preventDefault()` on every relevant key per FR-010) through `comboFromKeyEvent()` and `isCorrectAnswer()` to update the UI, score, and current question; shows an explanatory note on coarse-pointer (touch) devices instead of silently not working (research.md §4)
- [X] T007 [US1] Implemented `src/pages/game/index.astro`: renders `Layout` with `activeNav="game"` and mounts `GamePlay`

**Checkpoint**: User Story 1 is fully functional — run `npm run test:e2e -- game` and confirm it passes.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Confirm the game and the existing site still work together

- [X] T008 Run full `quickstart.md` validation (`npm run test:unit && npm run test:e2e`) — 31/31 unit tests and 30/30 e2e tests passing, including all pre-existing `001`-`004` tests
- [X] T009 [P] Manually verified in a browser via screenshots: initial question renders cleanly; correct real keypress (⌘Z for "Undo") shows "Correct! ⌘+Z — that's Ctrl+Z on Windows 🎉", score goes to 1, advances to a new question ("Copy"); wrong keypress on "Copy" shows "Not quite — try again!" in red, score stays at 1, same question remains

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS User Story 1
- **User Story 1 (Phase 3)**: Depends on Foundational completion
- **Polish (Phase 4)**: Depends on User Story 1 being complete

### Within Phases

- T002 (test) is written before T003 (implementation) and confirmed to FAIL first
- T004 is independent of T002/T003 — different file, no shared logic
- T005 (test) is written before T006/T007 (implementation) and confirmed to FAIL first
- T006 depends on T003 (imports `game.ts`); T007 depends on T004 and T006

### Parallel Opportunities

- T002 and T004 can run in parallel (Foundational phase — different files)
- T005 can be written in parallel with T002-T004, though it can only be run meaningfully once T003/T004 exist
- Within Polish, T009 is independent of T008

---

## Implementation Strategy

### MVP First (and only) — User Story 1

1. Complete Phase 1: Setup (baseline check)
2. Complete Phase 2: Foundational (game logic + layout change)
3. Complete Phase 3: User Story 1 (the playable game)
4. **STOP and VALIDATE**: play through the manual checklist in `quickstart.md`
5. This is the entire feature — nothing further is in scope for v1

---

## Notes

- [P] tasks touch different files and have no incomplete-task dependency
- Because this feature adds a new nav entry to `Layout.astro`, which every
  existing page uses, Phase 4's full regression run is the safety net against
  unintended interaction with `001`-`004`
