# Phase 1 Data Model: Search by Modifier Key Prefix

Per the spec's Key Entities section, this feature introduces **no new data
entities** — it changes how search queries are matched against the existing
`ShortcutEntry` key-combination fields (defined in
`specs/001-mac-windows-shortcut-lookup/data-model.md`). No data file is
modified.

## Derived (non-persisted) shape: modifier-prefix index

A transient, client-side-only structure built at page-load time, alongside the
existing `shortcutLookup` map from `001` (see `SearchBar.astro`).

| Aspect | Description |
|---|---|
| Key | A normalized first-key token (e.g., `"ctrl"`, `"cmd"`, `"command"`, `"shift"`, `"alt"`, `"option"`, `"win"`, `"control"`) |
| Value | `Set<canonicalId>` — every action whose Mac or Windows combo begins with a key that normalizes/maps to this token |
| Built from | `PairedShortcut.mac.shortcuts` and `PairedShortcut.windows.shortcuts`, taking only each combo's first `"+"`-separated segment |

**Validation rules**: None beyond what already governs `ShortcutEntry.shortcuts`
(`001`'s schema) — this index is a derived, unvalidated projection over
already-validated data, same pattern as `002`'s `CategorySearchRecord`.

## Relationship: query → matched entries

```text
search query (no "+")
        │
        ▼
normalizeCombo(query)
        │
        ▼
modifier-prefix index lookup ──► Set<canonicalId> ──► union into visible results
                                                        (alongside exact-combo,
                                                         fuzzy action/alias, and
                                                         category matches —
                                                         unchanged from 001/002)
```

No state transitions apply — recomputed on every keystroke, identical in
nature to the existing search paths.
