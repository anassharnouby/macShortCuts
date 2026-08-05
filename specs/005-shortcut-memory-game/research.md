# Phase 0 Research: Shortcut Memory Game

## 1. The safe-subset shortcut list (spec FR-009)

**Decision**: Draw questions only from these 14 `canonicalId`s (of today's 37):

| `canonicalId` | Action | Mac combo |
|---|---|---|
| `copy` | Copy | ⌘+C |
| `cut` | Cut | ⌘+X |
| `paste` | Paste | ⌘+V |
| `undo` | Undo | ⌘+Z |
| `redo` | Redo | ⇧+⌘+Z |
| `select-all` | Select All | ⌘+A |
| `find` | Find | ⌘+F |
| `save-as` | Save As | ⇧+⌘+S |
| `bold` | Bold | ⌘+B |
| `italic` | Italic | ⌘+I |
| `paste-match-style` | Paste and Match Style | ⌥+⇧+⌘+V |
| `get-info` | File Info / Properties | ⌘+I |
| `move-to-trash` | Move to Trash | ⌘+⌫ |
| `empty-trash` | Empty Trash | ⇧+⌘+⌫ |

**Methodology**: every one of today's 37 Mac shortcuts was classified into one
of four buckets by checking the current catalog (`src/data/mac-shortcuts.json`)
against known macOS/browser reservation behavior:

1. **OS-level, uncapturable by any webpage** — macOS routes these to the
   system before the browser process ever receives the keystroke, so no
   amount of in-page code can detect or block them: `switch-apps` (⌘Tab),
   `show-all-windows` (⌃▲, Mission Control), `show-desktop` (Fn+F11),
   `system-search` (⌘Space, Spotlight), `lock-screen` (⌃⌘Q — also
   destructive), `force-quit` (⌥⌘⎋), `emoji-picker` (⌃⌘Space).
2. **Browser-reserved, deliberately unblockable** — the browser itself ignores
   `preventDefault()` on these specifically to stop a page from trapping the
   user: `quit-app` (⌘Q), `close-window` (⌘W), `open-file-manager` (⌘N — "New
   Window"), `duplicate` (⌘D — "Bookmark this page" in every major browser),
   `new-folder` (⇧⌘N — "New Incognito Window" in Chrome), `open-settings`
   (⌘, — opens the browser's own Settings in Safari/Chrome), `underline`
   (⌘U — "View Source," which navigates away from the game entirely).
3. **Reliably capturable but disruptive if the browser doesn't actually block
   it** — `save` (⌘S, native Save dialog), `print` (⌘P, native Print dialog),
   `minimize-window` (⌘M), `hide-app` (⌘H), `screenshot-selection` (⇧⌘4),
   `screenshot-fullscreen` (⇧⌘3), `screen-recording` (⇧⌘5, all three are
   OS-level *and* would take a real screenshot), `invert-colors` (⌃⌥⌘8),
   `contrast` (⌃⌥⌘, / ⌃⌥⌘. — both are real macOS Accessibility toggles).
4. **Safe** — the 14 listed above: reliably capturable, and even in the
   unlikely case the browser doesn't fully suppress the default action, the
   worst case is a harmless, dismissible, in-page/in-browser-chrome nuisance
   (e.g., `find`'s fallback is the browser's own non-modal find bar) — nothing
   that leaves the page, changes system state, or produces a permanent effect.

**Rationale**: This directly satisfies FR-009's two exclusion criteria and
SC-003's "100% of questions... cannot cause an unintended real action." Basing
the list on a documented classification (not just "these seemed fine") makes
it reviewable and extensible — a future catalog addition gets checked against
the same four buckets before being added to `SAFE_SHORTCUT_IDS`, rather than
guessed at again from scratch.

**Alternatives considered**:
- **Derive "safe" from a data property already on `ShortcutEntry`**: rejected
  — safety-for-physical-keypress is a property of *this feature* and of
  browser/OS behavior, not an inherent property of the shortcut itself; adding
  a `safeForGame` field to the shared catalog schema would leak one feature's
  concern into `001`'s general-purpose data model. A small array in `game.ts`
  keeps the concern local.
- **Try to detect "did the default action actually fire" at runtime and
  react**: rejected — there's no reliable cross-browser signal for "the OS
  intercepted this and the page never found out," which is exactly bucket 1's
  problem; the only robust fix is not asking those questions in the first
  place.

## 2. Keypress → combo-string conversion

**Decision**: On every `keydown` where the pressed key is not itself a
modifier (`Meta`/`Control`/`Alt`/`Shift`), build a combo string from the
event's modifier flags in the same fixed order the catalog already uses
(`⌃` then `⌥` then `⇧` then `⌘`, matching `⌥+⇧+⌘+V`'s ordering in the data),
followed by the main key — letters uppercased (`event.key.toUpperCase()`),
`Backspace` mapped to `⌫`. Compare the resulting string directly against the
current question's stored Mac combo (already in that exact format).

**Rationale**: `KeyboardEvent` correctly reports all currently-held modifiers
(`metaKey`, `ctrlKey`, `altKey`, `shiftKey`) on the final key's `keydown`
regardless of press order, so a single event handler is enough — no need to
track multi-key state across separate events. Building the string in the
catalog's own canonical order means comparison is a plain string equality
check, not a fuzzy/permutation match — appropriate for a game where the
answer must be exactly right, unlike the deliberately-forgiving site search.

**Alternatives considered**:
- **Reuse `comboVariants()`/`normalizeCombo()` from `001`/`004`**: considered,
  but those are built for *lenient* matching (accepting "cmd" for "⌘", any
  separator) across a whole search query — the game needs the opposite:
  confirming the visitor pressed the actual physical keys, not a lenient
  textual synonym. A small, dedicated conversion function is clearer here.

## 3. Preventing the default action (spec FR-010)

**Decision**: Call `event.preventDefault()` on every `keydown` the game
handles while a question is active, regardless of whether the combo turns out
correct or incorrect.

**Rationale**: Even though the safe subset (§1) is chosen to be harmless if
prevention *fails*, actually calling `preventDefault()` is still correct
practice — for the bucket-4 shortcuts, prevention reliably works, and skipping
it would let e.g. `find`'s native find-bar nuisance appear on every question
for no reason.

## 4. Behavior without a physical keyboard (touch devices)

**Decision**: The game page still renders and explains itself on a touch
device, but the spec's mechanic (press a real key combo) has no touch
equivalent — visitors on a phone/tablet see the question and score UI but
cannot answer via touch. A short on-page note states the game needs a
physical keyboard.

**Rationale**: Spec FR-003 requires detecting *real keyboard input*; inventing
a separate touch-based answer mode would be a second, more complex feature the
spec never asked for (and directly contradicts "don't make this game
complex"). Making the limitation visible, rather than silently broken, is the
minimal honest choice.

**Alternatives considered**: An on-screen keyboard for touch devices was
considered and rejected — meaningfully more UI/complexity for a mechanic
(physical muscle-memory practice) that's conceptually pointless on a device
without physical keys.
