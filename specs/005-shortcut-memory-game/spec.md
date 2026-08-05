# Feature Specification: Shortcut Memory Game

**Feature Branch**: `[005-shortcut-memory-game]`

**Created**: 2026-08-05

**Status**: Draft

**Input**: User description: "build another page for users to play a simple game to test user memory of shortcuts to have random shortcut with a button for a new or retry and score and score stored per session only don't make this game complex, this game just for memorizing shortcuts and having fun, also I want this game when question is asked, let the user make the command and capture the command, if the command is true then celeberate and ask another question, it's wrong, let user try again" — refined through follow-up clarification on question format, answer input method, and handling of unsafe-to-press shortcuts.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Practice recalling Mac shortcuts by pressing them for real (Priority: P1)

A visitor opens a new game page, sees the name of an action (e.g., "Copy"), and
presses the actual Mac keyboard shortcut for that action on their own keyboard.
A correct press is celebrated and immediately followed by a new random
question; an incorrect press tells them to try again on the same question.

**Why this priority**: This is the entire feature — one self-contained loop
that is either built or it isn't.

**Independent Test**: Load the game page, see a question, press the correct
real shortcut, confirm a celebration appears, the score increases by one, and a
new question appears. Press an incorrect shortcut and confirm a "try again"
message appears while the same question stays active.

**Acceptance Scenarios**:

1. **Given** the game page is open, **When** a question is shown, **Then** it
   displays the name of an action only — not its shortcut.
2. **Given** a question is shown, **When** the visitor presses the exact,
   correct Mac keyboard shortcut for that action, **Then** the game shows a
   celebratory success message, increases the score by one, and shows a new
   random question.
3. **Given** a question is shown, **When** the visitor presses an incorrect key
   combination, **Then** the game shows a "not quite, try again" message and
   keeps the same question active for another attempt.
4. **Given** the visitor wants a different question, **When** they choose "New
   Question," **Then** a different random question appears without changing
   the score.
5. **Given** the visitor has answered several questions correctly, **When**
   they look at the score, **Then** it reflects the running count of correct
   answers for the current visit.

---

### Edge Cases

- What happens if the visitor reloads the page or leaves and comes back later?
  The score resets to zero at the start of every new page load — it is
  session-only, per the request.
- What happens when the correct shortcut for one question happens to be shared
  by a different, unrelated action elsewhere in the catalog? Only the specific
  action being asked about is checked; a shared key combination used by
  another action doesn't affect this question's correctness.
- What happens when the visitor's keypress would normally be intercepted by
  the operating system before a webpage could ever see it (a system-level
  shortcut)? Such shortcuts are excluded from the question pool entirely, so
  this situation cannot occur during play (see Assumptions and FR-009).
- What happens if the visitor presses a key combination that isn't a real
  shortcut at all? Treated the same as any other incorrect answer.
- What happens if the game page loses keyboard focus (e.g., the visitor clicks
  elsewhere on the page)? The question must remain answerable once focus
  returns to the game; exact focus handling is an implementation detail.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a dedicated game page, separate from the
  existing shortcut lookup and browse pages.
- **FR-002**: System MUST present one question at a time, showing only the
  name of a Mac action — not its shortcut.
- **FR-003**: System MUST detect the visitor's real keyboard input and compare
  it to the correct Mac shortcut for the current question.
- **FR-004**: On a correct answer, System MUST show positive, celebratory
  feedback, increase the visitor's score by one, and automatically present a
  new random question.
- **FR-005**: On an incorrect answer, System MUST show a clear "try again"
  message and keep the same question active, without changing the score.
- **FR-006**: System MUST let the visitor request a new random question at any
  time, skipping the current one, without any penalty.
- **FR-007**: System MUST display the visitor's current score at all times
  during play.
- **FR-008**: System MUST reset the score to zero at the start of each new
  visit or page load — scores are not saved or shared between visits or
  between visitors.
- **FR-009**: System MUST draw random questions only from shortcuts that can
  be reliably and safely tested by an actual keypress — excluding any
  shortcut that either (a) cannot be detected by a webpage at all because the
  operating system handles it before the browser does, or (b) would trigger a
  real, disruptive effect on the visitor's computer if the browser fails to
  fully suppress its default action (e.g., quitting the browser, closing the
  tab, opening a native OS dialog, taking an actual screenshot, or changing
  system display settings).
- **FR-010**: System MUST prevent a question's key combination from actually
  performing its normal action on the visitor's computer — every relevant
  keypress during play is used only to answer the question, never actually
  executed.

### Key Entities *(include if feature involves data)*

- **Game Question** *(transient, not persisted)*: the action being asked about
  and its correct Mac shortcut, drawn at random from the safe subset (FR-009)
  of the existing Shortcut Entry catalog defined in
  `001-mac-windows-shortcut-lookup`'s data model. No new catalog data is added.
- **Score** *(transient, session-only)*: a running count of correct answers for
  the current page visit. Not stored beyond the browser session and not shared
  across visitors.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can see and attempt their first question
  within a few seconds of opening the game page, with no setup required beyond
  what's shown on screen.
- **SC-002**: 100% of correct real-keypress answers are recognized and
  celebrated on the first correct attempt.
- **SC-003**: 100% of questions presented during play are drawn from shortcuts
  that cannot cause an unintended real action on the visitor's computer, even
  if the browser fails to block the key combination.
- **SC-004**: The displayed score always exactly matches the number of
  questions answered correctly since the page was last loaded.
- **SC-005**: A visitor can play an unlimited number of rounds in one visit
  without the game becoming unresponsive or requiring a page reload.

## Assumptions

- **Question format**: Each question shows the action's name and expects the
  **Mac** shortcut as the answer (confirmed by user choice); Windows shortcuts
  are not quizzed in this game.
- **Answer input**: The visitor answers by physically pressing the real key
  combination, which the game detects (confirmed by user choice), rather than
  typing the shortcut as text.
- **Safe question pool**: Because real keypresses are used, roughly half of
  today's 37-shortcut catalog is excluded from the question pool — mainly
  system-level shortcuts a webpage cannot detect at all (app switching,
  Spotlight, Mission Control, Force Quit, Lock Screen), shortcuts commonly
  reserved by browsers for their own use (Save, Print, View Source, Bookmark,
  New Window), and shortcuts with a real disruptive effect if not blocked
  (Quit App, the screenshot shortcuts, the accessibility display toggles).
  Roughly 14 shortcuts (copy, cut, paste, undo, redo, select all, find, and
  similar low-risk text/document actions) remain safely usable today. The
  exact list is a build-time detail to work out during planning, not fixed by
  this spec, so it can grow safely as more shortcuts are added or re-verified.
- **Controls**: A single "New Question" control is sufficient — a wrong answer
  already lets the visitor retry the same question immediately by pressing
  again, and reloading the page is how a visitor starts a fresh, zeroed score,
  so no separate "restart game" control is required for this version.
- **Access**: The game is public and requires no login, consistent with the
  rest of the site.
- **No history**: No leaderboard, high-score history, or score sharing between
  visitors — score exists only for the current visit, per the explicit request
  to keep this simple.
