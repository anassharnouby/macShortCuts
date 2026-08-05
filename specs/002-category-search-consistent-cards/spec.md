# Feature Specification: Flexible Search & Consistent Card Layout

**Feature Branch**: `[002-category-search-consistent-cards]`

**Created**: 2026-08-05

**Status**: Draft

**Input**: User description: "I want add another feature, to search by category/action/button or search by windows shortcut like "win l" and search get the relevant of mac, also make sure in the design all blocks are same sizes, as I see in the repository that blocks aren't identical and it's bad for design"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Search a shortcut without knowing the exact separator (Priority: P1)

A user types a shortcut the way they naturally think of it — keys separated by spaces
("win l"), dashes ("win-l"), or plus signs ("win+l") — and gets the same correct
result no matter which they used, including the matching Mac shortcut.

**Why this priority**: This is the specific breakage the user hit — searching a
shortcut in a natural, unpunctuated form must work exactly as well as the "correct"
form, or the search feature feels unreliable for its core purpose.

**Independent Test**: Can be fully tested by searching the same shortcut three ways
(spaces, dashes, plus signs) and confirming all three return the identical result.

**Acceptance Scenarios**:

1. **Given** the search box is empty, **When** the user types "win l", **Then** the
   result shows "Lock Screen" with the Windows shortcut and its Mac equivalent.
2. **Given** the search box is empty, **When** the user types "win-l" or "win+l",
   **Then** the same "Lock Screen" result appears as with "win l".
3. **Given** the search box is empty, **When** the user types a Mac shortcut using
   spaces (e.g., "cmd l" or "cmd space"), **Then** the matching action and its
   Windows equivalent are returned the same way.

---

### User Story 2 - Search by category name (Priority: P2)

A user who doesn't know a specific command but knows the general area they're
interested in (e.g., "screenshots", "text formatting") types that category name
into search and is shown the shortcuts in that category, without needing to leave
the search box and go browse manually.

**Why this priority**: Extends the existing "search by action name" and "search by
literal shortcut" paths to a third natural way people look things up — by topic —
so the single search box truly covers category, action, and shortcut lookups as
requested.

**Independent Test**: Can be tested by typing a category's name into search and
confirming the entries belonging to that category are shown (or a clear link to
that category's full list is offered), independent of any other search path.

**Acceptance Scenarios**:

1. **Given** the search box is empty, **When** the user types a category name (e.g.,
   "screenshots"), **Then** shortcuts belonging to that category are shown.
2. **Given** the search box is empty, **When** the user types a partial or
   differently-cased category name (e.g., "Screenshot"), **Then** the same category
   match is found.
3. **Given** a search term matches both a category name and an unrelated action
   name, **When** results are shown, **Then** both the category's shortcuts and the
   matching action are presented together, not silently dropped.

---

### User Story 3 - Consistently sized shortcut cards (Priority: P3)

A user scanning a list of shortcuts (search results or a category page) sees every
shortcut presented in a uniformly sized card, so the list looks orderly and is easy
to scan, regardless of how long a shortcut's name is, how many key combinations it
has, or whether one side says "No direct equivalent."

**Why this priority**: A visual quality issue the user flagged directly ("blocks
aren't identical and it's bad for design") — it doesn't block any functional task,
but it undermines the "simple, clean reference" impression the whole site is meant
to give.

**Independent Test**: Can be tested by viewing any category page or search-results
list and visually confirming every card in that list shares the same height and
width, regardless of content differences between cards.

**Acceptance Scenarios**:

1. **Given** a category page with shortcuts of varying name lengths and varying
   numbers of key combinations, **When** the page is viewed, **Then** every card in
   the list has the same height and width as the others in that list.
2. **Given** a card whose Windows or Mac side reads "No direct equivalent" (shorter
   content than a card with multiple key combinations), **When** viewed alongside
   other cards, **Then** it is still the same size as the rest — it does not appear
   visually smaller or empty.
3. **Given** a shortcut with a long name or a long list of aliases-derived text,
   **When** displayed in a card, **Then** the text wraps within the fixed card size
   rather than stretching the card larger than its neighbors or being cut off
   unreadably.

---

### Edge Cases

- What happens when a search term is short and generic enough to match many
  categories and actions at once (e.g., "s")? Results should still be ranked/shown
  without overwhelming the user with irrelevant noise (existing relevance ranking
  applies).
- What happens when someone searches a shortcut with extra spaces or mixed
  separators (e.g., "win   l", "win - l")? It should still resolve the same as a
  cleanly separated query.
- What happens when a category name search matches zero categories and zero
  actions? The existing "no results" state with suggestions is shown, not a blank
  page.
- What happens on very narrow (mobile-width) screens where fixed-size cards might
  not fit the content at all? Cards remain uniformly sized within that viewport,
  reflowing to a single column rather than breaking the equal-size rule.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST treat spaces, dashes, and plus signs as equivalent key
  separators when matching a literal shortcut query, so "win l", "win-l", and
  "win+l" all resolve to the same result.
- **FR-002**: System MUST normalize repeated or mixed whitespace/separators in a
  literal shortcut query (e.g., "win   l") to the same result as a single-separator
  query.
- **FR-003**: System MUST match search queries against category names, in addition
  to the existing action-name and alias/shortcut matching.
- **FR-004**: When a query matches a category name, System MUST show that
  category's shortcuts as part of the search results.
- **FR-005**: When a query matches both a category and an unrelated action name,
  System MUST show both, rather than one silently suppressing the other.
- **FR-006**: System MUST render every shortcut card within the same list (a
  category page or a search-results list) at a uniform height and width.
- **FR-007**: Uniform card sizing MUST NOT hide, truncate, or clip any shortcut
  name, key combination, or "No direct equivalent" text — longer content wraps
  within the fixed card size instead.
- **FR-008**: Uniform card sizing MUST hold across all card content states,
  including cards with multiple key combinations and cards where one platform has
  no equivalent.

### Key Entities *(include if feature involves data)*

- No new data entities. This feature extends how existing **Shortcut Entry** and
  **Category** data (defined in the `001-mac-windows-shortcut-lookup` data model)
  are matched during search and rendered in listings.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Searching the same shortcut with spaces, dashes, or plus signs
  returns an identical result 100% of the time.
- **SC-002**: A user can find a category's shortcuts by typing only the category
  name into search, without needing to navigate to a browse page first.
- **SC-003**: In a visual review of any listing page, 100% of shortcut cards in
  that list are the same height and width as one another.
- **SC-004**: No shortcut information (name, key combination, or equivalence
  status) is cut off or hidden as a result of uniform card sizing, on both desktop
  and mobile-width screens.

## Assumptions

- Category-name search results appear inline in the same search box/results area
  used for action and shortcut search (Constitution Principle IV: one primary
  search entry point), rather than a separate category-search UI.
- "Uniform size" means cards within the same list (the same category page, or the
  same search-results view) match each other; it does not require a search-results
  card to be pixel-identical to a category-page card, since those are different
  contexts with potentially different available width.
- This feature only changes how existing shortcut and category data is searched
  and displayed — it does not add new shortcut entries or categories itself.
