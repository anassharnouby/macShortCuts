# Implementation Plan: Shortcut Memory Game

**Branch**: `005-shortcut-memory-game` | **Date**: 2026-08-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-shortcut-memory-game/spec.md`

## Summary

A new `/game/` page presents one random Mac action at a time (e.g., "Copy")
and listens for the visitor's real keypress. A correct press celebrates,
scores a point, and advances to a new random question; an incorrect press
prompts a retry on the same question. Questions are drawn only from a curated
14-shortcut safe subset of the existing catalog — shortcuts that are both
reliably capturable by a webpage and harmless if the browser's own
`preventDefault()` handling fails for any reason (spec FR-009). No new
dependencies; a new page, one new library module, and one new component on
the existing static-site project.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (unchanged).

**Primary Dependencies**: None new. Keypress capture uses the browser's native
`KeyboardEvent` API — no gesture/hotkey library needed for a 14-entry,
exact-match answer check.

**Storage**: No changes to persisted data. Reads the existing Mac repository
from `001-mac-windows-shortcut-lookup`, filtered client-side to the safe
subset (research.md §1); score is an in-memory value only, never written to
any storage API (spec FR-008 — resets every page load, which is the simplest
possible reading of "session only").

**Testing**: Vitest for the pure logic (safe-subset membership, KeyboardEvent
→ combo-string conversion, answer comparison); Playwright for the real
end-to-end loop, using its keyboard chord support (e.g. `page.keyboard.press
("Meta+C")`) to simulate real Mac keypresses against a running page.

**Target Platform**: Unchanged — static site, current desktop browsers. (The
game's core mechanic — physical keyboard shortcuts — has no meaningful mobile
equivalent; see research.md §4 for how the page behaves on a phone/tablet.)

**Project Type**: Web (single static frontend), unchanged.

**Performance Goals**: Question transitions and answer feedback must feel
instant (<100ms) — everything happens client-side against an already-loaded,
14-entry in-memory list, so this is not a meaningful engineering constraint.

**Constraints**: FR-009/FR-010 — every keypress evaluated by the game MUST be
`preventDefault()`-ed, and the question pool MUST NEVER include a shortcut
outside the pre-vetted safe subset, even after future catalog additions
(research.md §1 explains how this stays true automatically).

**Scale/Scope**: One new page, 14 safe shortcuts (of today's 37) as the
question pool, no accounts, no persistence beyond the current page load.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. Windows-to-Mac Switcher First | The judged answer is Mac-only (per spec Assumptions), which on its face doesn't pair every screen with Windows text. Mitigated in design: the celebration feedback on a correct answer also names the Windows equivalent (e.g., "Correct! ⌘C — that's Ctrl+C on Windows 🎉"), so the switcher-pairing habit continues even in a Mac-only quiz (data-model.md) | PASS (with adaptation) |
| II. Dual Repository, Single Mapping | No data model changes; game reads the existing paired Mac/Windows entries to build that celebration text | PASS |
| III. Consistent Indexing & Naming | Safe-subset list references existing `canonicalId`s only; no new naming surface | PASS |
| IV. Search-First Access | The game page keeps the persistent header search bar like every other page (Layout.astro's default) — a visitor can still search from `/game/` | PASS |
| V. Minimal, Symbol-Based Interface | Celebration/retry feedback is text + the same `.kbd` glyph styling already used sitewide — no images, animation libraries, or icon fonts | PASS |
| Content & Platform Standards | No content changes; the safe-subset list is a code-level filter, not new catalog data | PASS (N/A) |
| Development Workflow | New Vitest + Playwright coverage extends the existing automated review gate | PASS |

No violations identified. Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/005-shortcut-memory-game/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

No `contracts/` — no new data shapes are exposed as an interface; the safe-
subset list is an internal implementation detail (data-model.md).

### Source Code (repository root)

One new page, one new library module, one new component, on the same
static-site project from `001`-`004`.

```text
src/
├── lib/
│   └── game.ts                  # SAFE_SHORTCUT_IDS list, pickRandomQuestion(), comboFromKeyEvent(), isCorrectAnswer()
├── components/
│   ├── Layout.astro             # extend: accept "game" as an activeNav value, add a "Game" nav link
│   └── GamePlay.astro           # new — question display, score, celebrate/retry states, keyboard listener wiring
└── pages/
    └── game/
        └── index.astro          # new route: /game/

tests/
├── unit/
│   └── game.test.ts             # new — safe-subset membership, KeyboardEvent→combo conversion, answer checking
└── e2e/
    └── game.spec.ts             # new — full play loop via Playwright's keyboard chord support
```

**Structure Decision**: Same single static-site project as `001`-`004`. The
game's pure logic (question selection, keypress-to-combo conversion, answer
checking) lives in a plain `.ts` module so it's unit-testable without a DOM,
matching the `search-index.ts` precedent from `001`/`004`.

## Complexity Tracking

*No entries — Constitution Check reported no violations.*

## Constitution Check — Post-Design Re-check

*GATE: Re-evaluated after Phase 1 design (`data-model.md`, `quickstart.md`; no
`contracts/` needed — see Phase 1 notes).*

`data-model.md` confirms the `GameQuestion` shape carries `windowsCombo`
specifically to support the Principle I celebration-text adaptation identified
pre-design, and introduces no new persisted data or dependency. All seven rows
of the pre-design Constitution Check above still hold; no new violations were
introduced by the design phase.
