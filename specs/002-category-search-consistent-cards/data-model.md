# Phase 1 Data Model: Flexible Search & Consistent Card Layout

Per the spec's Key Entities section, this feature introduces **no new persisted
data entities** — it changes how the existing `ShortcutEntry` and `Category`
entities (defined in `specs/001-mac-windows-shortcut-lookup/data-model.md`) are
matched during search and rendered in listings. `mac-shortcuts.json`,
`windows-shortcuts.json`, and `categories.json` are read-only inputs to this
feature and are not modified.

## Derived (non-persisted) shape: CategorySearchRecord

A transient, client-side-only structure built at build time from
`categories.json`, embedded in the page the same way `SearchIndexRecord` already
is (see `001`'s `data-model.md`). Not stored anywhere — recomputed on every build.

| Field | Type | Notes |
|---|---|---|
| `id` | string | The category's `id`, used to look up which `ShortcutEntry` records belong to it. |
| `name` | string | The category's display `name` — the primary field matched against a search query. |
| `description` | string (optional) | Included as a secondary matchable field, since a query like "capturing your screen" should still find the Screenshots category via its description. |

**Validation rules**: None beyond what `001`'s `category.schema.json` already
enforces on `categories.json` — this record is a direct, unvalidated projection of
already-validated data.

## Relationship: category match → entry visibility

```text
search query
     │
     ├─► CategorySearchRecord fuzzy match ──► category.id ──► every ShortcutEntry
     │                                                         where category === id
     │
     └─► existing SearchIndexRecord fuzzy/exact match ──► individual ShortcutEntry
                                                            (unchanged from 001)

     Both paths union into one "visible canonicalId" set (FR-005) — no ranking,
     no suppression (see research.md §4).
```

No state transitions apply — this is a pure, stateless query-to-visibility
mapping recomputed on every keystroke, exactly like `001`'s existing search.
