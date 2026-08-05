# Phase 0 Research: Flexible Search & Consistent Card Layout

## 1. Separator normalization for literal shortcut search (FR-001/FR-002)

**Decision**: Already implemented — no new work required, only a regression test.

**Rationale**: `src/lib/search-index.ts`'s `normalizeCombo()` (added during the
`001` polish pass, in response to an earlier review) already does:
```
combo.trim().toLowerCase().replace(/[\s-]+/g, "+").replace(/\+{2,}/g, "+")
```
This collapses any run of spaces and/or dashes to a single `+`, so `"win l"`,
`"win-l"`, `"win  l"`, and `"win+l"` all normalize to `"win+l"` — the same key
`comboVariants()` generates from the stored `"Win+L"` combo. Manually verified: all
four spellings resolve to the `lock-screen` entry today. The only gap is that this
behavior has no dedicated unit test, so a future edit could silently break it.

**Alternatives considered**: N/A — this is a verification task, not a design
decision. The only "alternative" is adding a regression test vs. not; a test is
required per FR-001/FR-002 being testable requirements.

## 2. Category-name search (FR-003, FR-004, FR-005)

**Decision**: Build a second, small Fuse.js index over `{id, name, description}`
from `categories.json` (8 records), embedded in the same inline JSON block
`SearchBar.astro` already uses for action records. On every keystroke, run both
indexes; if the category index returns a hit, union every `canonicalId` whose
`category` equals that matched category's `id` into the same "matched" set already
produced by the action/alias/exact-shortcut paths, then show/hide DOM entries from
that unioned set exactly as today.

**Rationale**: Reuses the existing show/hide-by-`canonicalId` mechanism from `001`
instead of introducing a second rendering path — satisfies FR-004 (category
matches appear as part of search results, not a separate UI) and FR-005 (union,
not replacement, so an unrelated action match isn't suppressed by a category
match). An 8-record Fuse index has no measurable cost.

**Alternatives considered**:
- **Match category name via the existing single Fuse index** (add `category` name
  as another weighted key on every action record): rejected — would attach a
  category name to every one of 37 records redundantly, and a single index can't
  cleanly express "if this matches, add other records" the way a second lookup +
  union step can.
- **Separate category-search UI element** (e.g., a dropdown filter): rejected —
  contradicts the Assumption (and Constitution Principle IV) that one primary
  search box is the sole entry point; the spec explicitly frames this as the same
  search box gaining a third matching path, not a new control.

## 3. Uniform card sizing (FR-006, FR-007, FR-008)

**Decision**: Two CSS changes, no JavaScript:
1. Change `.entry-list` from a plain stacked list (`list-style: none` only) to a
   CSS Grid (`grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr))`), the
   same pattern `.category-grid` already uses. Grid's default `align-items:
   stretch` makes every card in a row match the tallest card in that row
   automatically, with no measurement code.
2. Give `.shortcut-entry` a shared `min-height`, so cards are still equal-height
   even in a single-column (mobile) layout where there is no "row" for grid stretch
   to equalize against (spec Edge Case: mobile reflow must not break uniformity).

**Rationale**: Native CSS Grid stretch is the standard, zero-JS way to equalize
row heights and is exactly what `.category-grid` already relies on one page over —
reusing a pattern already proven in this codebase. `min-height` (not fixed
`height`) is required by FR-007: content taller than the minimum must still be
fully visible (wraps/grows the card) rather than being clipped.

**Alternatives considered**:
- **JavaScript-measured equal heights** (measure tallest card, apply to all):
  rejected — adds a JS dependency and a resize-listener maintenance burden for a
  problem CSS Grid already solves declaratively; conflicts with Constitution
  Principle V's minimalism.
- **Fixed `height` with `overflow: hidden`**: rejected outright — directly
  violates FR-007 (must not truncate/clip content).
- **`display: flex` with `align-items: stretch` instead of Grid**: viable
  alternative with similar behavior for a single row, but Grid's `auto-fill` +
  `minmax` combination handles wrapping to multiple rows (and each row stretching
  independently) more predictably than flex-wrap, and matches the existing
  `.category-grid` convention already in the codebase.

## 4. Ambiguous query ranking (edge case: query matches both a category and an unrelated action)

**Decision**: No explicit ranking/ordering is introduced — both the category's
entries and any directly-matched action are added to the same "visible" set and
rendered in the existing DOM order (grouped by category, as authored in the data
files).

**Rationale**: FR-005 only requires that neither match silently suppresses the
other; it does not require a specific visual ordering or a "matched via category"
label. Keeping the existing DOM-order rendering avoids introducing new UI states
for a case the spec doesn't ask to be visually distinguished.

**Alternatives considered**: A labeled "Matched category: X" section header was
considered but rejected as scope creep beyond FR-005's literal requirement; can be
revisited if user feedback shows the merged list is confusing in practice.
