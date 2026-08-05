# Phase 1 Data Model: Shortcut Memory Game

Per the spec's Key Entities section, both entities here are **transient and
non-persisted** — no data file is added or modified. This document gives them
concrete shape for implementation.

## GameQuestion (transient, client-side only)

Built at page load from the existing `PairedShortcut` data (`001`'s
`getAllPaired()`), filtered to `SAFE_SHORTCUT_IDS` (research.md §1).

| Field | Type | Notes |
|---|---|---|
| `canonicalId` | string | One of the 14 safe IDs; identifies which entry this question is about. |
| `canonicalName` | string | Displayed to the visitor as the question (e.g., "Copy"). |
| `macCombo` | string | The expected answer, in the catalog's canonical format (e.g., `"⌘+C"`). Compared against the converted keypress (research.md §2). |
| `windowsCombo` | string \| null | The paired Windows combo, if one exists, shown only in the celebration message on a correct answer (Constitution Principle I adaptation) — `null` when `windows.noEquivalent` is true for that entry (not expected among the 14 safe IDs today, but handled defensively). |

A new `GameQuestion` is selected by picking a random entry from the filtered
list, excluding the just-answered question so two consecutive questions are
never identical (small UX nicety, not spec-mandated but implied by "random").

## Score (transient, in-memory only)

| Field | Type | Notes |
|---|---|---|
| `correctCount` | number | Starts at 0 on every page load; incremented by 1 on each correct answer (FR-004); never decremented, never written to any storage API (FR-008). |

No fields for streaks, time, or history — the spec explicitly scopes this to
a single running count, nothing more (Assumptions: "no leaderboard, high-score
history, or sharing").

## Relationships

```text
categories.json / mac-shortcuts.json / windows-shortcuts.json (001, read-only)
        │
        ▼
getAllPaired()  ──filter by SAFE_SHORTCUT_IDS──►  GameQuestion pool (14 entries)
        │
        ▼
pickRandomQuestion() ──► current GameQuestion
        │
        ▼
visitor keypress ──comboFromKeyEvent()──► pressed combo string
        │
        ▼
isCorrectAnswer(pressed, current.macCombo)
        │
   ┌────┴────┐
   ▼         ▼
correct   incorrect
   │         │
   ▼         └─► same GameQuestion stays active, no Score change
Score.correctCount += 1
   │
   ▼
pickRandomQuestion() ──► next GameQuestion
```

No state transitions beyond this single request/response cycle — the whole
model is stateless across page loads by design (FR-008).
