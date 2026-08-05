# Quickstart: Shortcut Memory Game

Validates this feature end-to-end. Builds on the same site from `001`-`004` —
no new setup.

## Prerequisites

- Everything from `specs/001-mac-windows-shortcut-lookup/quickstart.md`
  already in place

## Setup

```bash
npm install
npm run dev
```

## Validate User Story 1 — play the game (P1)

```bash
npm run test:unit -- game
npm run test:e2e -- game
```

**Manual check** (equivalent to SC-001 through SC-005):
1. Open `/game/`. Confirm a question appears (an action name only, no
   shortcut shown) within a couple seconds, with no setup screen.
2. Note the action shown (e.g., "Copy"). Press the real Mac shortcut for it
   (⌘C). Confirm a celebratory message appears, mentioning both the Mac combo
   and its Windows equivalent, the score increases to 1, and a new question
   appears.
3. On the new question, press a deliberately wrong key combination. Confirm a
   "try again" message appears, the score does **not** change, and the same
   question remains active.
4. Press the correct combo for that same question. Confirm it now succeeds
   and advances, and the score increases by 1 from wherever it was.
5. Select "New Question" without answering. Confirm a different question
   appears and the score is unchanged.
6. Play through at least 20 rounds. Confirm every question shown is one of
   the 14 safe shortcuts listed in `research.md` §1 — none of the
   OS-level/browser-reserved/disruptive ones ever appear (SC-003).
7. Reload the page. Confirm the score resets to 0 (FR-008).
8. Confirm the site's header search bar is still present and functional on
   `/game/` (Constitution Principle IV check).

## Full validation run

```bash
npm run test:unit && npm run test:e2e
```

All tests passing, plus the manual checks above, is the exit criterion.
