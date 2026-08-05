---

description: "Task list for feature implementation"
---

# Tasks: Mac & Windows Shortcut Lookup Site

**Input**: Design documents from `/specs/001-mac-windows-shortcut-lookup/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included — the plan's Testing strategy (Vitest data-integrity tests,
Playwright end-to-end tests) and the constitution's Development Workflow section
require automated verification of both data integrity and the rendered experience,
so test tasks are part of every phase.

**Organization**: Tasks are grouped by user story (from spec.md) to enable
independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Paths are relative to repository root, matching the Project Structure in plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project directory structure per plan.md: `src/data/`, `src/lib/`, `src/components/`, `src/pages/mac/`, `src/pages/windows/`, `src/styles/`, `tests/unit/`, `tests/e2e/`
- [X] T002 Initialize `package.json` with Astro, Fuse.js, TypeScript, ajv, Vitest, and Playwright dependencies, plus npm scripts `dev`, `build`, `test:unit`, `test:e2e` matching `quickstart.md`
- [X] T003 [P] Configure `tsconfig.json` and `astro.config.mjs` at repository root
- [X] T004 [P] Create base stylesheet in `src/styles/global.css` — typography- and symbol-first, no icon/image assets (Constitution Principle V)

**Checkpoint**: Tooling installed and runnable (`npm run dev` serves an empty site).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data, types, and shared components that every user story renders through

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 [P] Define shared TypeScript types for `ShortcutEntry` and `Category` in `src/lib/types.ts` per `data-model.md`
- [X] T006 [P] Write data-integrity unit test in `tests/unit/data-validation.test.ts` validating both repository files and `categories.json` against `contracts/shortcut-entry.schema.json` and `contracts/category.schema.json` — checks canonical ID uniqueness and cross-repository link resolution (Constitution Principles II & III). Includes negative fixtures for the schema's conditional validation.
- [X] T007 [P] Create category index in `src/data/categories.json` (5 categories: Text Editing & Documents, Window Management, App Switching, System, Screenshots) conforming to `contracts/category.schema.json`
- [X] T008 [P] Create Mac repository seed data in `src/data/mac-shortcuts.json` conforming to `contracts/shortcut-entry.schema.json` — 15 high-confidence, doc-grounded entries (see completion notes on catalog scope)
- [X] T009 [P] Create Windows repository seed data in `src/data/windows-shortcuts.json` with a matching `canonicalId` for every Mac entry (or `noEquivalent: true`), conforming to `contracts/shortcut-entry.schema.json`
- [X] T010 Implement repository loader and cross-link resolver in `src/lib/repository.ts` — loads both JSON files and `categories.json`, resolves `canonicalId` pairs, exposes `getPaired`, `getPairedByCategory`, `getAllCategories` (depends on T005, T007, T008, T009)
- [X] T011 [P] Implement shared site layout with a persistent search-bar slot in `src/components/Layout.astro` (Constitution Principle IV: search always visible) (depends on T005)
- [X] T012 [P] Implement `CategoryList` component in `src/components/CategoryList.astro` for browsing categories, shared by the Mac and Windows index pages (depends on T005)
- [X] T013 [P] Implement `ShortcutEntry` display component in `src/components/ShortcutEntry.astro`, rendering both platforms' shortcuts as keyboard glyphs + key-name text, including the "No direct equivalent" state (Constitution Principle V) (depends on T005)

**Checkpoint**: Foundation ready — `npm run test:unit` passes; user story implementation can now begin.

---

## Phase 3: User Story 1 - Look up a shortcut by search (Priority: P1) 🎯 MVP

**Goal**: A user types a Windows shortcut, a Mac shortcut, an action name, or an
alias into search and instantly sees the matching entry with both platforms'
shortcuts — or a "no results" state with suggestions if nothing matches.

**Independent Test**: Type `Ctrl+C` into search and confirm the result shows
"Copy" with `⌘C` alongside `Ctrl+C`; type an unmatched string and confirm a
non-blank "no results" state with suggestions appears.

- [X] T014 [P] [US1] Write e2e test for search flow in `tests/e2e/search.spec.ts` covering exact-shortcut search, action-name search, the no-match/suggested-results state (spec Acceptance Scenarios 1-3), and the cross-page header search path required by Constitution Principle IV. 5/5 passing against real Chromium via Playwright.
- [X] T015 [US1] Implement client-side search-index builder in `src/lib/search-index.ts` using Fuse.js over `canonicalName` and `aliases`, plus an exact shortcut-combo lookup (handles both glyph and word spellings, e.g. "⌘+C" and "cmd+c") (depends on T010)
- [X] T016 [US1] Implement `SearchBar` component in `src/components/SearchBar.astro` — pre-renders every entry via `ShortcutEntry` (hidden by default) and toggles visibility client-side from the search index, since `.astro` components can't be instantiated from client JS (depends on T015, T013)
- [X] T017 [US1] Add the "no results" state with closest-match suggestions to `SearchBar` (FR-011) (depends on T016)
- [X] T018 [US1] Wire `SearchBar` into the shared layout and build the search-first homepage in `src/pages/index.astro` (depends on T016, T011)

**Checkpoint**: User Story 1 is fully functional and testable independently — this is the MVP.

---

## Phase 4: User Story 2 - Browse the Mac Shortcuts repository by category (Priority: P2)

**Goal**: A user browses the Mac repository by category without using search, and
sees the corresponding Windows shortcut alongside each Mac entry.

**Independent Test**: Navigate to the Mac repository index, select a category, and
confirm entries list with Mac shortcut symbols and their linked Windows shortcut.

- [X] T019 [P] [US2] Write e2e test for Mac browsing flow in `tests/e2e/browse-mac.spec.ts` (category index → category entries → Windows shortcut visible for comparison, spec Acceptance Scenarios). 2/2 passing.
- [X] T020 [US2] Implement Mac repository index page in `src/pages/mac/index.astro`, listing categories via `CategoryList` (depends on T012, T010)
- [X] T021 [P] [US2] Implement Mac category detail page in `src/pages/mac/[category].astro` using `getStaticPaths()`, listing entries via `ShortcutEntry` with the linked Windows shortcut shown on each (depends on T013, T010)

**Checkpoint**: User Stories 1 AND 2 both work independently.

---

## Phase 5: User Story 3 - Browse the Windows Shortcuts repository (Priority: P3)

**Goal**: A user browses the Windows repository by the same category structure and
cross-references to the Mac side, including seeing "No direct equivalent" where it
applies.

**Independent Test**: Navigate to the Windows repository index, select a category,
and confirm entries list correctly, with an unmatched entry showing "No direct
equivalent".

- [X] T022 [P] [US3] Write e2e test for Windows browsing flow in `tests/e2e/browse-windows.spec.ts`, including an entry with no Mac equivalent rendering "No direct equivalent". 2/2 passing.
- [X] T023 [US3] Implement Windows repository index page in `src/pages/windows/index.astro`, listing categories via `CategoryList` (depends on T012, T010)
- [X] T024 [P] [US3] Implement Windows category detail page in `src/pages/windows/[category].astro` using `getStaticPaths()`, listing entries via `ShortcutEntry` (depends on T013, T010)

**Checkpoint**: All three user stories are independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T025 [P] **Deferred, not done.** Expand seed data in `src/data/mac-shortcuts.json` and `src/data/windows-shortcuts.json` to the full initial catalog (low hundreds of entries per plan.md Scale/Scope). Shipped instead with 15 high-confidence, doc-grounded entries (Windows combos verified against Microsoft's official shortcuts page; Mac combos are long-stable system conventions). Expanding further requires the same doc-verification pass — do not bulk-generate additional entries from model knowledge alone, per the constitution's Content & Platform Standards.
- [X] T026 Add cross-navigation between the homepage, Mac index, and Windows index — already satisfied by the persistent header nav in `src/components/Layout.astro` (built in Foundational phase), present on every page
- [X] T027 [P] Add accessible labels for keyboard glyphs in `src/components/ShortcutEntry.astro` using `<kbd>` with an `aria-hidden` glyph plus a `.visually-hidden` text span (Command, Option, Shift, Control, etc.) — `aria-label` on a plain `<span>` isn't reliably exposed since `span` carries the non-naming `generic` role
- [X] T028 Run full `quickstart.md` validation (`npm run test:unit && npm run test:e2e`) — 13/13 unit tests and 9/9 e2e tests passing from a cold start (`reuseExistingServer: false` so the check can't validate a stale build)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational completion; can proceed in parallel or in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational — no dependency on other stories
- **User Story 2 (P2)**: Can start after Foundational — reuses `CategoryList`/`ShortcutEntry` from Foundational, not from US1; independently testable
- **User Story 3 (P3)**: Can start after Foundational — reuses the same shared components as US2; independently testable

### Within Each User Story

- Test written first and confirmed to FAIL before implementation
- Foundational data/services before UI
- Story complete and checkpoint-validated before moving to the next priority

### Parallel Opportunities

- T003, T004 (Setup) can run in parallel
- T005-T009 (Foundational data/types) can run in parallel; T010-T013 depend on T005 and (for T010) T007-T009
- Once Foundational is complete, US1, US2, and US3 phases can be worked in parallel by different contributors
- Within each story, the e2e test task ([P]) can be written in parallel with other stories' test tasks

---

## Parallel Example: Foundational Phase

```bash
# Launch independent foundational tasks together:
Task: "Define shared TypeScript types in src/lib/types.ts"
Task: "Write data-integrity unit test in tests/unit/data-validation.test.ts"
Task: "Create category index in src/data/categories.json"
Task: "Create Mac repository seed data in src/data/mac-shortcuts.json"
Task: "Create Windows repository seed data in src/data/windows-shortcuts.json"
```

## Parallel Example: User Story 1

```bash
Task: "Write e2e test for search flow in tests/e2e/search.spec.ts"
# (implementation tasks T015-T018 are sequential — each builds on the previous)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (search)
4. **STOP and VALIDATE**: run `tests/e2e/search.spec.ts`, confirm SC-001/SC-002
5. Deploy/demo if ready — a working search-only site is already useful

### Incremental Delivery

1. Setup + Foundational → shared data, types, and components ready
2. Add User Story 1 → validate independently → deploy/demo (MVP)
3. Add User Story 2 → validate independently → deploy/demo
4. Add User Story 3 → validate independently → deploy/demo
5. Polish phase → expand catalog to full scope, add navigation and accessibility

---

## Notes

- [P] tasks touch different files and have no incomplete-task dependency
- Each user story is independently completable and testable per its Independent Test above
- Commit after each task or logical group
- Stop at any checkpoint to validate a story independently before proceeding
