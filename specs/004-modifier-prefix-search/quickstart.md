# Quickstart: Search by Modifier Key Prefix

Validates this feature end-to-end. Builds on the same site from `001`-`003` —
no new setup.

## Prerequisites

- Everything from `specs/001-mac-windows-shortcut-lookup/quickstart.md` already
  in place

## Setup

```bash
npm install
npm run dev
```

## Validate User Story 1 — modifier-key prefix search (P1)

```bash
npm run test:unit -- search-index
npm run test:e2e -- --grep "modifier"
```

**Manual check** (equivalent to SC-001/SC-002/SC-003/SC-004):
1. Open the homepage.
2. Type `ctrl` into search. Confirm multiple results appear — at minimum Copy,
   Cut, Paste, Undo, Select All (all Windows `Ctrl+...` shortcuts).
3. Clear the box, type `Ctrl`. Confirm the identical result set appears.
4. Clear the box, type `CTRL`. Confirm the identical result set appears again.
5. Repeat with `win`, `alt`, `shift`, `cmd`, `option`, `control` — each should
   return the shortcuts whose combo starts with that key, on the relevant
   platform(s) (including the intentional Mac-Control-via-"ctrl" overlap
   documented in research.md §3).
6. Type a complete combo, e.g. `Ctrl+C`. Confirm it still returns only "Copy",
   unchanged from before this feature.

## Full validation run

```bash
npm run test:unit && npm run test:e2e
```

All tests passing, plus the manual checks above, is the exit criterion.
