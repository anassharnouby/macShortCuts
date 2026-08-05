---

description: "Task list for feature implementation"
---

# Tasks: Production Deployment Readiness

**Input**: Design documents from `/specs/006-deploy-readiness/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md
(no `contracts/` — CI/hosting configuration plus link fixes, no new data shapes)

**Tests**: Included — plan.md's Testing section requires the existing suite to
keep passing under the new `base`-aware link handling, plus new coverage for
the subpath-build behavior specifically.

**Organization**: Single user story (P1), with a real Foundational phase —
the `withBase()` helper and the conditional `astro.config.mjs` change must
exist before any of the ten link locations can be fixed or tested.

**Important technical note carried into these tasks (not fully spelled out in
research.md)**: `npm run test:e2e` internally runs its own `npm run build`
(via Playwright's `webServer.command`). If `astro.config.mjs`'s `base` were
tied to a broad `CI`/`GITHUB_ACTIONS` check, that *internal* test build would
also pick up the GitHub Pages subpath when tests run inside GitHub Actions —
breaking every existing e2e test's navigation. T004 below uses a specific,
narrowly-scoped `DEPLOY_TARGET=github-pages` variable instead, set **only** on
the one explicit `npm run build` step in the deploy workflow (T008) — never on
the test-running steps — so local dev, `npm run test:e2e` (locally or in CI),
and the actual Pages build stay correctly isolated from each other.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1)
- Paths are relative to repository root, matching the Project Structure in plan.md

---

## Phase 1: Setup

**Purpose**: Confirm the existing `001`-`005` baseline is healthy before changing link behavior

- [X] T001 Run `npm run test:unit && npm run test:e2e` to confirm the existing 61 tests from `001`-`005` pass before starting this feature — 31/31 unit + 30/30 e2e passing

**Checkpoint**: Baseline green.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The base-path helper and config that every link fix in User Story 1 depends on

**⚠️ CRITICAL**: No link-location fixes can begin until this phase is complete

- [X] T002 [P] Write unit tests for `src/lib/url.ts` in `tests/unit/url.test.ts`: root base returns the path unchanged; subpath base prefixes correctly; a path without a leading slash and a base without a trailing slash are both handled; no double slash at the join point. Confirmed FAILING pre-implementation (module not found), 5/5 passing now.
- [X] T003 Implemented `src/lib/url.ts`: `withBase(path: string, base: string = import.meta.env.BASE_URL): string`, joining `base` and `path` without producing a double slash (research.md §2)
- [X] T004 Updated `astro.config.mjs`: `base`/`site` now conditional on `DEPLOY_TARGET === "github-pages"` (defaulting to `base: "/"`, no `site` override otherwise); `site`'s owner is read from a `GITHUB_PAGES_OWNER` env var (the workflow will pass GitHub Actions' `github.repository_owner` context automatically — no manual editing needed). Verified default `npm run build` still emits root-level paths, unaffected.

**Checkpoint**: `npm run test:unit -- url` passes; `astro.config.mjs` supports both modes without changing default (test/dev) behavior. Link-location fixes can now begin.

---

## Phase 3: User Story 1 - The site is reachable on the public internet and stays current automatically (Priority: P1)

**Goal**: Every internal link resolves correctly under a GitHub Pages subpath
deployment, a 404 page exists, and pushing to `main` triggers an automatic,
test-gated build and deploy.

**Independent Test**: Build the site with `DEPLOY_TARGET=github-pages` set and
confirm every internal link in the output HTML is prefixed with
`/macShortCuts/`; push to `main` and confirm the GitHub Actions workflow
builds, tests, and deploys automatically, with a failing build never
replacing the live site.

- [X] T005 [P] [US1] Wrote `tests/e2e/base-path.spec.ts`: builds the site with `DEPLOY_TARGET=github-pages` into an isolated `dist-github-pages/` output (separate from the shared e2e webServer's `dist/`, avoiding a build race), then inspects the generated HTML directly and confirms the header nav links, the search form's submit action, the homepage's body links, category-page breadcrumb links, and the repository index category links all carry the `/macShortCuts/` prefix; confirms `404.html` exists. Confirmed FAILING pre-implementation (links un-prefixed, no 404.html), 7/7 passing now. Two bugs found and fixed along the way: (1) a real race condition — `fullyParallel` distributed this file's tests across workers, each independently running `beforeAll`'s build into the same directory; fixed with `test.describe.configure({ mode: "serial" })`. (2) a test bug — checked the header search form's `action` on the homepage, which hides that form (`showHeaderSearch={false}`) in favor of its own `SearchBar`; fixed by checking a page where the header form actually renders.
- [X] T006 [US1] Updated the 10 hardcoded link locations to use `withBase()` (research.md §2):
  - `src/components/Layout.astro` — site title `href="/"`, Mac/Windows/Game nav `href`s, search form `action="/"`
  - `src/components/CategoryList.astro` — the assembled `href` (its `basePath` prop callers are unchanged; the fix is centralized where the final URL is built)
  - `src/pages/index.astro` — the two body links to `/mac/` and `/windows/`
  - `src/pages/mac/[category].astro` and `src/pages/windows/[category].astro` — the breadcrumb link back to the repository index
  - Verified via `grep` that zero raw `href="/...` or `action="/...` strings remain anywhere in `src/`
- [X] T007 [US1] Added `src/pages/404.astro` (FR-006): same `Layout` component, plain text "page not found" message, links home/Mac/Windows via `withBase()` — no icons or images
- [X] T008 [US1] Added `.github/workflows/deploy.yml` (research.md §4): trigger on push to `main`; `build` job runs checkout, setup-node, `npm ci`, installs Playwright's Chromium, `npm run test:unit`, `npm run test:e2e`, then `DEPLOY_TARGET=github-pages` + `GITHUB_PAGES_OWNER=${{ github.repository_owner }}` `npm run build`, uploads `dist-github-pages/` as the Pages artifact; `deploy` job depends on `build` succeeding and runs `actions/deploy-pages`

**Checkpoint**: User Story 1 is verified locally — run `npm run test:e2e -- base-path` and confirm it passes. Full end-to-end verification (an actual live deploy) requires the manual steps in `quickstart.md`, since it needs a real GitHub repository and Pages settings this environment doesn't have.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Confirm the base-path changes haven't broken anything already working

- [X] T009 Ran full `quickstart.md` local validation (`npm run test:unit && npm run test:e2e`) — 36/36 unit tests and 37/37 e2e tests passing, including all pre-existing `001`-`005` tests. Found and fixed one genuine pre-existing gap along the way (unrelated to base-path work): the game's celebration text silently said nothing about Windows for the one safe-subset shortcut (`save-as`) with no Windows equivalent, instead of stating that explicitly like the rest of the site does — fixed in `GamePlay.astro`.
- [X] T010 [P] Manually verified: ran `DEPLOY_TARGET=github-pages GITHUB_PAGES_OWNER=test-owner npm run build`, grepped the generated `dist-github-pages/*.html` and confirmed every internal `href`/`action` carries the `/macShortCuts/` prefix (also covered automatically by T005's `base-path.spec.ts`, which asserts this same thing per-file); confirmed `dist-github-pages/404.html` exists

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS User Story 1
- **User Story 1 (Phase 3)**: Depends on Foundational completion
- **Polish (Phase 4)**: Depends on User Story 1 being complete

### Within Phases

- T002 (test) is written before T003 (implementation) and confirmed to FAIL first
- T004 has no code dependency on T002/T003 but is grouped in Foundational since it's the other shared prerequisite every link fix needs
- T005 (test) is written before T006-T008 (implementation) and confirmed to FAIL first
- T006 depends on T003; T008 depends on T004, T006, and T007 (deploying before links are fixed or a 404 page exists would ship a broken subpath experience)

### Parallel Opportunities

- T002 can be drafted while T004 is being written (Foundational phase — different files)
- T005 can be drafted in parallel with T006/T007, though it can only be run meaningfully once they exist
- Within Polish, T010 is independent of T009

---

## Implementation Strategy

### MVP First (and only) — User Story 1

1. Complete Phase 1: Setup (baseline check)
2. Complete Phase 2: Foundational (`withBase()` + conditional config)
3. Complete Phase 3: User Story 1 (link fixes, 404 page, CI workflow)
4. **STOP and VALIDATE locally**: run the full test suite and the manual
   `dist/` inspection in T010
5. **Then, outside this session**: follow `quickstart.md`'s one-time GitHub
   Pages setup and push to `main` to complete the actual first deployment —
   this final step needs a real GitHub repository and cannot be done from
   within this local environment

---

## Notes

- [P] tasks touch different files and have no incomplete-task dependency
- Because `withBase()` changes touch `Layout.astro`, which every existing
  page uses, Phase 4's full regression run is the safety net against
  unintended interaction with `001`-`005`
- Actually creating the GitHub repository, enabling Pages in its Settings,
  and pushing are steps this implementation session cannot perform (no git
  remote or GitHub authentication available here) — they remain manual steps
  in `quickstart.md` for the user to complete
