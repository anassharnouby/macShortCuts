# Feature Specification: Search by Modifier Key Prefix

**Feature Branch**: `[004-modifier-prefix-search]`

**Created**: 2026-08-05

**Status**: Draft

**Input**: User description: "when I try to type Ctrl by any case upper or lower it doesn't work at all, re-validate that when I type ctrl by any case upper or lower, search get me all shortcuts start with ctrl, and do it for all commands" (memory-game portion of the original request deferred to a separate feature per user direction)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find every shortcut that uses a modifier key (Priority: P1)

A user types the name of a single modifier key — such as "ctrl", "Ctrl", or
"CTRL" — into search, with no other text, and sees every shortcut whose key
combination begins with that modifier, instead of seeing no results at all.

**Why this priority**: This is the reported bug. Today, typing a bare modifier
name returns nothing, in any letter case — a natural way a switcher searches
("what uses Ctrl?", "what are all the Cmd shortcuts?") is currently completely
broken.

**Independent Test**: Type "ctrl" into search and confirm multiple results
appear (e.g., Copy, Cut, Paste, Undo — all of whose Windows shortcut starts with
Ctrl); repeat with "Ctrl" and "CTRL" and confirm identical results each time.

**Acceptance Scenarios**:

1. **Given** the search box is empty, **When** the user types "ctrl"
   (lowercase), **Then** every shortcut whose Windows key combination begins
   with "Ctrl" is shown.
2. **Given** the search box is empty, **When** the user types "Ctrl" or "CTRL"
   instead of "ctrl", **Then** the exact same set of results appears as with the
   lowercase form.
3. **Given** the search box is empty, **When** the user types any other modifier
   key name used in the catalog (e.g., "win", "alt", "shift", "cmd", "command",
   "option", "control"), **Then** every shortcut whose key combination begins
   with that modifier is shown, on the platform(s) where it applies — not just
   Ctrl.

---

### Edge Cases

- What happens when a modifier appears later in a combination rather than
  first (e.g., the "Shift" in "Ctrl+Shift+N")? Matching is based on the
  combination's first key, per the user's own framing ("shortcuts start with
  ctrl") — a modifier that only appears later in a combo is not required to
  match under this rule.
- What happens when the modifier name also happens to overlap with an existing
  action name or alias match? Both sets of matches are combined, consistent
  with how category-name and action-name matches are already combined today —
  neither suppresses the other.
- What happens when the user types a complete key combination (e.g.,
  "Ctrl+C") rather than a bare modifier name? It continues to return only that
  one exact action, unchanged from today's behavior.
- What happens when the modifier name is a substring of a longer typed word
  (e.g., "controlling")? Out of scope — this feature addresses the bare
  modifier-name case reported as broken; unrelated longer words are handled by
  existing fuzzy matching as before.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST treat a search query consisting of a single
  modifier-key name (e.g., "Ctrl", "Shift", "Alt", "Win", "Cmd", "Command",
  "Option", "Control") as matching every shortcut whose key combination begins
  with that modifier.
- **FR-002**: This modifier-prefix matching MUST work identically for every
  modifier key used anywhere in the catalog on both platforms — not special-
  cased to "Ctrl" alone, since the bug and its fix apply to "all commands" per
  the report.
- **FR-003**: Modifier-prefix matches MUST be combined with any existing
  action-name, alias, or category matches for the same query, not replace them.
- **FR-004**: Modifier-prefix matching MUST be case-insensitive.
- **FR-005**: Searching a complete, exact key combination (e.g., "Ctrl+C")
  MUST continue to return only that one matching action, unaffected by this
  change.

### Key Entities *(include if feature involves data)*

- No new entities. This feature changes how search queries are matched against
  the existing **Shortcut Entry** key-combination data (defined in
  `001-mac-windows-shortcut-lookup`'s data model) — it does not add or modify
  any catalog data.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Typing "ctrl" in any letter case returns at least one result
  every time, for as long as the catalog contains any Ctrl-based shortcut.
- **SC-002**: The results returned for "ctrl", "Ctrl", and "CTRL" are identical.
- **SC-003**: Every modifier key present in the catalog returns its correct,
  complete set of matching shortcuts when typed alone, on both the Mac and
  Windows repositories' vocabulary (Cmd/Command, Option, Shift, Control on Mac;
  Ctrl, Alt, Shift, Win on Windows).
- **SC-004**: Typing a complete key combination continues to return exactly the
  one matching action, with no change in behavior from before this feature.

## Assumptions

- "Shortcuts start with ctrl" is interpreted literally as a **prefix** match on
  the key combination (the modifier is the first key), not a "contains
  anywhere" match — matching the user's own wording. No shortcut in today's
  catalog has Ctrl (or any modifier) in a non-first position where this
  distinction would currently change a result, so this only matters for future
  catalog entries.
- This applies to both the Mac and Windows repositories and all of their
  respective modifier vocabularies, since the user asked for this "for all
  commands," not only the Windows "Ctrl" case used to report the bug.
- No catalog data changes are needed — this is purely a fix to how search
  interprets and matches a bare modifier-key query.
