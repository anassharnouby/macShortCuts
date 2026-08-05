# Quickstart: Uniform Category Card Sizing

Validates this feature end-to-end. Builds on the same site from `001` and `002`
— no new setup.

## Prerequisites

- Everything from `specs/001-mac-windows-shortcut-lookup/quickstart.md` already
  in place (dependencies installed, Playwright's Chromium installed)

## Setup

```bash
npm install
npm run dev
```

## Validate User Story 1 — uniform cards on both repository index pages (P1)

```bash
npm run test:e2e -- --grep "category card"
```

**Expected outcome**: the e2e test reads the rendered bounding box of every
`.category-card` on `/mac/` and, separately, on `/windows/`, and asserts they
all share the same height and width — across every row, not just row-mates.

**Manual check** (equivalent to SC-001/SC-002/SC-003):
1. Open `/mac/`. Confirm every category card is the same size, including cards
   in different rows (e.g., compare a card in row 1 against one in row 3).
2. Confirm the longest description ("Bold, italic, underline, and paste without
   formatting") is fully visible, not cut off.
3. Repeat both checks on `/windows/`.
4. Resize to a mobile width and confirm cards reflow to one column but remain
   equal-sized within it.

## Validate User Story 2 — sizing survives future content changes (P2)

**Manual check** (equivalent to SC-004): temporarily add a category to
`src/data/categories.json` with a description longer than any existing one (e.g.
80+ characters), rebuild, and confirm the page still renders every card at a
uniform size with no code change beyond the data edit. Revert the test addition
afterward.

## Full validation run

```bash
npm run test:unit && npm run test:e2e
```

All tests passing, plus the manual checks above, is the exit criterion.
