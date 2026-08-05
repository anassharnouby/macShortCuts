# Quickstart: Mac & Windows Shortcut Lookup Site

Validates that the feature works end-to-end against the spec's user stories and
success criteria. Implementation code and full test bodies belong in `tasks.md` and
the implementation phase — this guide only documents how to run and check them.

## Prerequisites

- Node.js 20 LTS installed
- Repository dependencies installed (`npm install`)
- Playwright's browser installed once (`npx playwright install chromium`)

Note: `npm run test:e2e` builds the site and serves it via `astro preview`, not
`astro dev` — Astro's dev server daemonizes and detaches, which Playwright's
`webServer` misreads as a startup failure even though the server is fine.

## Setup

```bash
npm install
npm run dev
```

Starts the Astro dev server (default `http://localhost:4321`).

## Validate data integrity (Principles II & III)

```bash
npm run test:unit
```

**Expected outcome**: `tests/unit/data-validation.test.ts` passes, confirming:
- Every `canonicalId` is unique within each repository file.
- Every action exists on both platforms, or the missing side is explicitly marked
  `noEquivalent: true`.
- Every `category` on every entry resolves to a defined category.
- Both repository JSON files and `categories.json` conform to the schemas in
  `contracts/`.

## Validate User Story 1 — search (P1)

```bash
npm run test:e2e -- --grep "search"
```

**Manual check** (equivalent to SC-001, SC-002):
1. Open the homepage.
2. Type `Ctrl+C` into the search box.
3. Confirm the result shows canonical name "Copy" with the Mac shortcut `⌘C`
   displayed alongside `Ctrl+C`.
4. Type `screenshot` (an action name, not a key combo).
5. Confirm matching entries appear showing both platforms' shortcuts.
6. Type a nonsense string (e.g., `zzqqxx`).
7. Confirm a "no results" state appears with suggested closest matches, not a blank
   page (FR-011).

## Validate User Story 2 — browse Mac repository (P2)

```bash
npm run test:e2e -- --grep "browse mac"
```

**Manual check** (equivalent to SC-004):
1. From the homepage, navigate to the Mac repository index.
2. Select any category.
3. Confirm all entries in that category list with canonical name and Mac shortcut
   symbols.
4. Open one entry and confirm the corresponding Windows shortcut is visible on the
   same view.
5. Count clicks from homepage to a specific entry — must be 3 or fewer.

## Validate User Story 3 — browse Windows repository (P3)

```bash
npm run test:e2e -- --grep "browse windows"
```

**Manual check**:
1. From the homepage, navigate to the Windows repository index.
2. Select any category and confirm entries list with Windows shortcut symbols/key
   names and canonical action name.
3. Find (or add to test data) an entry with `noEquivalent: true` and confirm it
   renders "No direct equivalent" rather than being absent from the list.

## Validate minimal, symbol-based rendering (Principle V, SC-003)

Visual/manual check: inspect any entry page and confirm shortcuts are rendered as
text/Unicode glyphs (⌘ ⌥ ⇧ ⌃ ⏎ ⌫) with key names, and that no `<img>`, icon font, or
illustration is used to represent a shortcut itself.

## Full validation run

```bash
npm run test:unit && npm run test:e2e
```

All tests passing is the exit criterion for this feature before moving to
`/speckit-tasks` → `/speckit-implement` sign-off.
