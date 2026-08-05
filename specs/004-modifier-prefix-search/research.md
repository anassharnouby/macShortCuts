# Phase 0 Research: Search by Modifier Key Prefix

## 1. Root cause

**Finding**: `SearchBar.astro`'s client script currently has exactly two ways a
query can match a shortcut: (a) `shortcutLookup` — an exact match against a
**complete, normalized combo string** (e.g., `"ctrl+c"`), built by
`comboVariants()` in `search-index.ts`; (b) fuzzy Fuse.js matching against
`canonicalName`/`aliases` text. A bare modifier name like `"ctrl"` matches
neither: no stored combo *equals* `"ctrl"` alone (every stored combo has at
least one more key), and no action name or alias contains the literal word
"ctrl" (they're user-facing names like "Copy", not key names). The `002`
category-name index doesn't help either — no category is named "Ctrl". Net
result: zero matches, in any letter case, confirming the report ("doesn't work
at all") is accurate for every modifier, not case-specific.

## 2. Matching algorithm

**Decision**: Add a third client-side index — a map from a normalized
**first-key token** to the set of `canonicalId`s whose Mac or Windows combo
begins with that token — built the same way `shortcutLookup` already is
(iterating every entry's `mac.shortcuts`/`windows.shortcuts`), but keyed on
only the first `"+"`-separated segment of each combo instead of the whole
string, and only consulted when the search query itself contains no `"+"`
(i.e., is a bare single-key query, not a multi-key combo query).

```text
"⌘+C"        → first token "⌘"   → variants: cmd, command       → canonicalId "copy"
"Ctrl+C"     → first token "Ctrl" → variant: ctrl                → canonicalId "copy"
"Ctrl+Shift+Esc" → first token "Ctrl" → variant: ctrl            → canonicalId "force-quit"
```

Query `"ctrl"` (normalized, no `"+"`) → looked up directly against this new
index → unions in every `canonicalId` registered under `"ctrl"`.

**Rationale**: Reuses the exact same building blocks already in
`search-index.ts` (`normalizeCombo`, the `SYMBOL_WORDS` glyph↔word map) rather
than inventing new normalization rules — the only new piece is indexing by
first-token instead of whole-combo. This keeps the fix small, consistent with
the constitution's simplicity principle, and with how `002`'s category index
was added as a third path alongside the first two.

**Alternatives considered**:
- **Fuzzy-match the query against combo strings directly** (feed raw combos
  into the Fuse index): rejected — this is exactly what caused the "Ctrl+C
  matches 9 unrelated entries" bug fixed during `001`'s implementation; reusing
  Fuse for this would reintroduce that imprecision. A dedicated exact-prefix
  index avoids it entirely.
- **Treat any substring match, not just first-token, as "starts with"**:
  rejected — the spec explicitly frames this as prefix matching ("shortcuts
  start with ctrl"), and first-token-only is simpler to reason about and test
  than general substring search over combo strings.

## 3. Cross-platform bleed is intentional

**Finding/Decision**: Because `SYMBOL_WORDS` already maps macOS's Control glyph
(`⌃`) to the words `"control"`/`"ctrl"` (added in `001` specifically so a
Windows-minded switcher can type "ctrl" and find the Mac equivalent), a query
of `"ctrl"` will also match Mac entries whose *Mac* combo begins with `⌃`, even
when their Windows combo doesn't start with Ctrl (e.g., "Lock Screen" — Mac
`⌃+⌘+Q` — would appear for a "ctrl" search even though its Windows shortcut is
`Win+L`). This is kept as intentional, not filtered out, because it matches the
whole site's Principle I (Windows-to-Mac Switcher First): a switcher typing a
Windows-familiar word to find "everything that uses the key I'd call ctrl" is
exactly the scenario the site exists for, on either platform.

**Alternatives considered**: Restricting matches to only the platform whose
literal word matches (e.g., "ctrl" → Windows combos only, "control" →
Mac-only) was considered and rejected — it would silently contradict the
existing, deliberate `SYMBOL_WORDS` design from `001`, and the spec places no
such platform restriction on FR-001/FR-002.
