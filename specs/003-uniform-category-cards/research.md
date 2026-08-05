# Phase 0 Research: Uniform Category Card Sizing

## 1. Root cause

**Finding**: `.category-grid` (in `src/styles/global.css`) is `display: grid`
with no explicit `align-items`, so it uses Grid's default `align-items: stretch`.
Stretch equalizes card heights **within a row**, but each row's height is set
independently by that row's tallest card — a row of short-description cards is
shorter than a row containing a two-line description. This is the same class of
bug already fixed for shortcut-entry cards in `002-category-search-consistent-cards`
(`.entry-list`/`.shortcut-entry`), but `.category-grid`/`.category-card` were
never updated with the same `min-height` floor, so the bug persists specifically
for the category-selector cards on `/mac/` and `/windows/`.

## 2. Calculating the card size (per spec: "calculate the best card size")

**Decision**: Widen the grid's minimum column width from `14rem` to `16rem`, and
give `.category-card` a `min-height: 9rem`, derived as follows from the actual
current catalog content (computed from `src/data/categories.json`):

| Input | Value |
|---|---|
| Longest category name | "Text Editing & Documents" — 24 characters |
| Longest category description | "Bold, italic, underline, and paste without formatting" — 53 characters |
| Card padding (existing) | `1rem` top + `1rem` bottom = `2rem` |
| Name: font-weight 600, ~16px, line-height 1.5 | ~1.5rem per line |
| Description: `0.9rem` (~14.4px), line-height 1.5 | ~1.35rem per line |

At the current `minmax(14rem, 1fr)` column width, usable text width per card is
roughly `14rem - 2rem padding = 12rem` (~192px). At that width, bold 16px text
fits roughly 21 characters/line (the 24-character longest name would wrap to 2
lines) and 0.9rem text fits roughly 25 characters/line (the 53-character longest
description would wrap to 3 lines) — worst case: `2rem` padding + `3rem` (2-line
name) + `0.25rem` (existing description margin-top) + `4.05rem` (3-line
description) ≈ **9.3rem**.

Widening the minimum column to `16rem` (~224px usable text width after padding)
raises the per-line character budget to roughly 24-25 characters (name) and
29-30 characters (description) — the current longest name now fits on one line
and the current longest description wraps to only 2 lines. Recalculated at this
width: `2rem` + `3rem` (still reserving 2 name lines, for future longer names) +
`0.25rem` + `2.7rem` (2-line description) ≈ **7.95rem**.

**Final value — `min-height: 9rem`**: chosen between the two calculations above
(7.95rem "fits today's longest content exactly" vs. 9.3rem "worst case at the
old narrower column") so the card comfortably fits today's content with room to
spare for a moderately longer future name or description (spec FR-004/FR-005)
without being so tall that short-content cards look excessively padded.

**Rationale**: Deriving the number from actual content (rather than guessing) is
literally what the spec asked for, and matches the same reasoning `002` used to
arrive at `11rem` for shortcut-entry cards (which have more content — two
platform columns and a meta line — hence the larger value there).

**Alternatives considered**:
- **Keep `14rem` minimum column, only add `min-height`**: rejected — would need
  a taller `min-height` (~9.3+rem) purely to compensate for excess wrapping at
  an unnecessarily narrow column, producing more empty space in typical cards
  than the wider-column approach.
- **JavaScript-measured equal heights**: rejected for the same reason as `002`
  §3 — CSS Grid stretch + a calculated `min-height` solves this declaratively
  with no JS, consistent with Constitution Principle V.
- **Fixed `height` instead of `min-height`**: rejected — FR-003 requires content
  never be clipped; `min-height` lets a future unusually long description still
  grow the card (and, via grid stretch, its row-mates) rather than overflowing.

## 3. Reuse of the `002` pattern (spec FR-005)

**Decision**: Apply the exact same two-part technique used for shortcut-entry
cards: (a) the grid container relies on Grid's default `align-items: stretch`
for same-row equalization, (b) the card itself gets a calculated `min-height` so
single-column (mobile) layouts are equalized too, where there is no "row" for
Grid stretch to act on.

**Rationale**: Spec FR-005 explicitly requires the *same systemic approach* be
reused, not a second bespoke technique — this keeps exactly one documented
pattern in the codebase for "how we make a list of cards uniform," so a future
third instance of this bug (a new listing type) has an established, findable
precedent to copy.

**Alternatives considered**: N/A — the spec requires reuse, not a fresh
evaluation of alternatives already settled in `002`.
