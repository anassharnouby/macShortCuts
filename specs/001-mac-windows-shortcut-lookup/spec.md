# Feature Specification: Mac & Windows Shortcut Lookup Site

**Feature Branch**: `[001-mac-windows-shortcut-lookup]`

**Created**: 2026-08-04

**Status**: Draft

**Input**: User description: "a web based site that teach mac shortcuts 2026 to a new person switched from windows to mac, want to have mac repository and windows repository and for shortcuts with indexing and naming and search for any kind of command what is the shortcut in windows and similiar in mac, make it simple and show laptop shortcut sympols without too much graphics"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Look up a shortcut by search (Priority: P1)

A Windows switcher remembers what a command is called, or what key combination they used to press on Windows, and wants to instantly find out how to do the same thing on a Mac.

**Why this priority**: This is the core value proposition and the single most common reason a switcher visits the site: "I know what I want to do — tell me the Mac shortcut."

**Independent Test**: Can be fully tested by typing a known Windows shortcut or action name into the search box and confirming the matching Mac shortcut (with symbol glyphs) is returned. Delivers standalone value with no other feature required.

**Acceptance Scenarios**:

1. **Given** the site is loaded, **When** the user types a Windows shortcut like "Ctrl+C" into search, **Then** the result shows the action name "Copy" with the Mac shortcut "⌘C" displayed alongside "Ctrl+C".
2. **Given** the site is loaded, **When** the user types an action name like "screenshot" instead of a specific key combination, **Then** the result shows the matching entry (or entries) with both platforms' shortcuts.
3. **Given** a search term has no exact match, **When** results are displayed, **Then** the closest matching entries (by alias or partial match) are shown instead of a blank page.

---

### User Story 2 - Browse the Mac Shortcuts repository by category (Priority: P2)

A new Mac user without a specific shortcut in mind wants to learn Mac shortcuts systematically, browsing by category (e.g., Window Management, Text Editing, Finder, Screenshots) to build familiarity.

**Why this priority**: Supports the "teach" goal of the site, not just lookup — many users will want to learn shortcuts proactively rather than search reactively.

**Independent Test**: Can be tested by navigating to the Mac repository index, selecting a category, and confirming the list of relevant shortcut entries displays with symbols and names, independent of search.

**Acceptance Scenarios**:

1. **Given** the user is on the Mac repository index, **When** they select a category, **Then** all shortcut entries in that category are listed with their canonical action name and Mac shortcut symbols.
2. **Given** the user is viewing a Mac shortcut entry, **When** they look at the entry, **Then** the corresponding Windows shortcut is also visible for comparison.

---

### User Story 3 - Browse the Windows Shortcuts repository (Priority: P3)

A switcher wants to look up what they used to do on Windows (e.g., to confirm they remember correctly) using the same category structure, and cross-reference to the Mac side.

**Why this priority**: Completes the two-repository structure and reinforces learning by letting users start from either OS's vocabulary.

**Independent Test**: Can be tested by navigating to the Windows repository index, selecting a category, and confirming entries list with the same cross-linking to Mac equivalents.

**Acceptance Scenarios**:

1. **Given** the user is on the Windows repository index, **When** they select a category, **Then** all entries in that category display with Windows shortcut symbols/key names and canonical action name.
2. **Given** the user is viewing a Windows entry lacking a Mac equivalent, **When** they view it, **Then** it clearly states "No direct equivalent."

---

### Edge Cases

- What happens when a user searches for an app-specific shortcut outside the OS-level catalog (e.g., a shortcut from a specific third-party app)? The system shows a clear "no results" state rather than a blank or broken page.
- How does the system handle an action with multiple valid key combinations on one platform? All valid combinations are shown for that entry.
- What happens when a Mac shortcut has no direct Windows equivalent, or vice versa? The entry explicitly states "No direct equivalent" rather than being omitted.
- How does the system help a user unfamiliar with a symbol (e.g., ⌘)? Every symbol is paired with its key name in text (e.g., "⌘ Command").
- What happens when a search term matches entries across multiple categories? All matches are shown together, ranked by relevance.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a search function that accepts free-text input and returns matching shortcut entries whether the user searches using Windows terminology, Mac terminology, or a common alias.
- **FR-002**: System MUST maintain a Mac Shortcuts repository containing shortcut entries organized into categories.
- **FR-003**: System MUST maintain a Windows Shortcuts repository containing shortcut entries organized into the same category structure as the Mac repository.
- **FR-004**: System MUST link every shortcut entry to its cross-platform counterpart via a shared canonical action name, so a user viewing either the Mac or the Windows entry can see the equivalent on the other platform.
- **FR-005**: System MUST display "No direct equivalent" for any entry where no corresponding shortcut exists on the other platform, rather than omitting the entry.
- **FR-006**: System MUST render every shortcut using standard keyboard symbol glyphs (⌘ ⌥ ⇧ ⌃ ⏎ ⌫, etc.) plus the key name in text, without icons, illustrations, or screenshots.
- **FR-007**: System MUST allow users to browse the full shortcut catalog by category without using search.
- **FR-008**: Each shortcut entry MUST show which macOS and Windows versions it applies to.
- **FR-009**: System MUST ensure every canonical action has exactly one entry per repository (no duplicate entries for the same action).
- **FR-010**: Search MUST match against stored aliases/synonyms in addition to the canonical action name.
- **FR-011**: System MUST display a clear "no results" state, including suggested closest matches, when a search term matches nothing in the catalog.

### Key Entities *(include if feature involves data)*

- **Shortcut Entry**: Represents one action a user can perform. Attributes: canonical action name, category, Mac key combination(s), Windows key combination(s), applicable OS version(s), aliases/search terms.
- **Category**: A named grouping (e.g., "Text Editing," "Window Management," "Screenshots," "Files") used to organize and browse both repositories with a shared structure.
- **Alias**: An alternate search term (Windows or Mac vocabulary, informal phrasing) mapped to exactly one canonical Shortcut Entry.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user who knows a Windows shortcut can find its Mac equivalent via search in under 10 seconds.
- **SC-002**: Search returns a relevant result for at least 95% of common OS-level productivity commands (e.g., copy, paste, screenshot, switch app, lock screen) when queried using either Windows or Mac terminology.
- **SC-003**: 100% of shortcut entries are represented using text and keyboard symbol glyphs only — zero entries rely on an icon, illustration, or screenshot to convey the shortcut itself.
- **SC-004**: A user can locate any shortcut entry by browsing categories alone, without search, in 3 clicks or fewer from the homepage.
- **SC-005**: In user testing, at least 90% of first-time Windows switchers correctly identify the physical keys represented by a shortcut's symbols without external help.

## Assumptions

- The initial catalog covers OS-level, built-in system shortcuts for macOS and Windows (e.g., window management, Finder/Explorer, text editing, screenshots, system settings, app switching) rather than shortcuts for specific third-party applications; an app-specific catalog is a possible future expansion, not part of this feature.
- The site is a public, read-only reference — no user accounts, login, or personalization (e.g., saved favorites) are required for this feature.
- "Laptop shortcut symbols" refers to the standard built-in laptop keyboard layout (no numeric keypad); external keyboard or desktop-specific keys are out of scope.
- The catalog targets the current shipping macOS and Windows releases plus the immediately prior release of each, consistent with the project constitution.
- Content is authored and maintained by the site owner for this feature, not user-submitted or crowdsourced.
