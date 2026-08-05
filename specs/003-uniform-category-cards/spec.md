# Feature Specification: Uniform Category Card Sizing

**Feature Branch**: `[003-uniform-category-cards]`

**Created**: 2026-08-05

**Status**: Draft

**Input**: User description: "there's a bug when I open mac repository/windows repository page the cards aren't identical in sizes, please calculate the best card size and apply it to all 9 cards in the page and consider this bug for future addition in cards or categories or commands"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Uniform category cards on the repository index pages (Priority: P1)

A user opens the Mac repository page or the Windows repository page — the page
that lists all categories to browse — and every category card is the same size
as every other card on that page, regardless of how long its name or description
text is or which row it falls in.

**Why this priority**: This is the specific bug reported: category cards on these
two index pages currently vary in height from row to row because only cards
within the same grid row are equalized today — cards in different rows are not
compared against each other, so a page with several rows of categories still
looks visually inconsistent overall.

**Independent Test**: Open the Mac repository page and the Windows repository
page and visually confirm every category card on each page shares the same
height and width as every other card on that page, not just its row-mates.

**Acceptance Scenarios**:

1. **Given** the Mac repository index page listing all categories, **When** the
   page is viewed, **Then** every category card has the same height and width as
   every other card on the page, including cards in different rows.
2. **Given** category descriptions of varying lengths (from a short one-line
   description to a longer two-line description), **When** the cards are
   displayed, **Then** all cards remain the same size and no description text is
   cut off, truncated, or overflows its card.
3. **Given** the Windows repository index page, **When** it is viewed, **Then**
   the same uniform card sizing holds independently for that page.

---

### User Story 2 - Sizing that keeps working as content is added (Priority: P2)

A content author adds a new category, renames an existing category, lengthens a
description, or adds new shortcuts to a category, and the repository index pages
continue to show uniformly sized cards without anyone needing to manually adjust
layout code for the new content.

**Why this priority**: Directly requested — the fix must "consider this bug for
future addition in cards or categories or commands," not just patch today's
specific card count and content. A fix sized only for the current catalog would
silently reintroduce the same bug the next time a category is added or edited.

**Independent Test**: Add a category with a longer-than-usual name or
description (or simulate one in test data) and confirm the repository index page
still renders every card at a uniform size, with no code change required beyond
adding the category's data.

**Acceptance Scenarios**:

1. **Given** a new category is added with a longer description than any existing
   category, **When** the repository index page is viewed, **Then** it renders at
   the same size as all other cards, without any additional styling work.
2. **Given** the total number of categories changes (more or fewer than today),
   **When** the repository index page is viewed, **Then** the grid still lays out
   uniformly sized cards, reflowing responsively as needed.
3. **Given** the uniform-sizing approach already established for shortcut cards
   (on category detail pages and search results), **When** the same approach is
   applied to category cards, **Then** it uses the same systemic method so future
   fixes don't need to be repeated a third time for a different card type.

---

### Edge Cases

- What happens when a category description is unusually long — longer than any
  description in today's catalog? The card size must still accommodate it
  without breaking uniformity with other cards, and without cutting the text off.
- What happens when a category has no description at all (an optional field)?
  Its card must still match the uniform size of cards that do have a
  description — it must not appear visibly shorter or emptier.
- What happens with very few categories (e.g., only 2-3) or many more than
  today's count (e.g., 15-20)? The grid must still lay out uniformly sized cards
  responsively at any count.
- What happens on a narrow (mobile-width) screen where cards reflow to a single
  column? Cards must remain uniformly sized within that column, consistent with
  how shortcut cards already behave in that situation.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST render every category card on the Mac repository index
  page at a uniform height and width, regardless of its position in the grid —
  not only within the same row.
- **FR-002**: System MUST render every category card on the Windows repository
  index page at a uniform height and width, independent of the Mac repository
  page's sizing.
- **FR-003**: Category card sizing MUST accommodate the longest category name and
  description present in the catalog without truncating, clipping, or
  overflowing any card's content.
- **FR-004**: The uniform-sizing mechanism MUST NOT require a manual, per-category
  size adjustment — adding, removing, or editing a category (name or description)
  MUST NOT break the uniform sizing of the index page.
- **FR-005**: The approach used to keep category cards uniform MUST be the same
  systemic approach already used to keep shortcut cards uniform (category detail
  pages and search results), so future additions of shortcuts, categories, or
  search-result content do not reintroduce inconsistent card sizing on any
  listing page in the site.
- **FR-006**: On narrow (mobile-width) screens, category cards MUST remain
  uniformly sized as they reflow to fewer columns.

### Key Entities *(include if feature involves data)*

- No new entities. This feature changes how the existing **Category** entity
  (defined in `001-mac-windows-shortcut-lookup`'s data model) is rendered on the
  Mac and Windows repository index pages — it does not add or modify any data.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On the Mac repository index page, 100% of category cards are the
  same height and width as every other card on that page.
- **SC-002**: On the Windows repository index page, 100% of category cards are
  the same height and width as every other card on that page.
- **SC-003**: No category name or description text is cut off, truncated, or
  overflows its card at any tested screen width, from mobile to desktop.
- **SC-004**: Adding a new category to the catalog requires no code or design
  change to keep the repository index page's cards uniform.

## Assumptions

- This bug and its fix are scoped to the category-selector cards on the `/mac/`
  and `/windows/` repository index pages. The shortcut-entry cards on category
  detail pages and search results were already made uniform in
  `002-category-search-consistent-cards`; this feature reuses that same approach
  for category cards rather than inventing a second technique.
- "Calculate the best card size" means sizing is derived from the actual current
  catalog's longest name/description plus reasonable headroom for realistic
  future entries — not a size supplied directly by the user.
- The catalog currently has 8 categories; the user's mention of "9 cards" is
  treated as approximate rather than an exact target, since the fix is required
  to work correctly at any category count, today or after future additions.
