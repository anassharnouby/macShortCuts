# Quickstart: Flexible Search & Consistent Card Layout

Validates this feature end-to-end against its user stories and success criteria.
Builds on the same site from `001-mac-windows-shortcut-lookup` — no new setup
beyond what that feature already requires.

## Prerequisites

- Everything from `specs/001-mac-windows-shortcut-lookup/quickstart.md`
  (dependencies installed, Playwright's Chromium installed)

## Setup

```bash
npm install
npm run dev
```

## Validate User Story 1 — separator-flexible shortcut search (P1)

```bash
npm run test:unit -- search-index
```

**Expected outcome**: a new/extended test in `tests/unit/` confirms
`normalizeCombo("win l")`, `normalizeCombo("win-l")`, and `normalizeCombo("win+l")`
all produce the same value.

**Manual check** (equivalent to SC-001):
1. Open the homepage.
2. Type `win l` into search. Confirm the "Lock Screen" entry appears with `⌃⌘Q`
   (Mac) shown alongside `Win L`.
3. Clear the box, type `win-l`. Confirm the identical result appears.
4. Clear the box, type `win+l`. Confirm the identical result appears again.

## Validate User Story 2 — search by category name (P2)

```bash
npm run test:e2e -- --grep "category search"
```

**Manual check** (equivalent to SC-002):
1. Open the homepage.
2. Type `screenshots` into search.
3. Confirm every entry in the Screenshots category appears (Screenshot Selected
   Area, Screenshot Full Screen, Screen Recording), without navigating to
   `/mac/screenshots/` first.
4. Type a query expected to match both a category and an unrelated action name;
   confirm both appear together (FR-005) rather than one replacing the other.

## Validate User Story 3 — uniform card sizing (P3)

```bash
npm run test:e2e -- --grep "card layout"
```

**Expected outcome**: the e2e test reads the rendered bounding box of every
`.shortcut-entry` card in a listing (e.g., `/mac/finder-files/`, which mixes
single-combo, multi-combo, and "No direct equivalent" cards) and asserts they all
share the same height and width.

**Manual check** (equivalent to SC-003/SC-004):
1. Visit `/mac/finder-files/` — a category with a mix of short ("Move to Trash")
   and long ("File Info / Properties") entries, plus a "No direct equivalent" card
   (Empty Trash, Duplicate File).
2. Confirm every card in the "Common Shortcuts" section is the same size as its
   neighbors, and every card in "Advanced Shortcuts" is the same size as its
   neighbors.
3. Confirm no shortcut name, key combination, or "No direct equivalent" text is
   cut off.
4. Resize the browser to a narrow (mobile) width and repeat — cards should reflow
   to one column but remain equal-sized within that column.

## Full validation run

```bash
npm run test:unit && npm run test:e2e
```

All tests passing, plus the manual checks above, is the exit criterion for this
feature.
