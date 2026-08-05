# Phase 1 Data Model: Uniform Category Card Sizing

Per the spec's Key Entities section, this feature introduces **no new data
entities**. It changes how the existing `Category` entity (defined in
`specs/001-mac-windows-shortcut-lookup/data-model.md`) is rendered on the `/mac/`
and `/windows/` repository index pages. `categories.json` is a read-only input
to this feature and is not modified.

## Relationship: content length → card size (informational only)

```text
Category.name / Category.description (from categories.json)
        │
        ▼
.category-card renders name + description
        │
        ▼
Grid row stretch (same-row) + min-height: 9rem (cross-row, per research.md §2)
        │
        ▼
Every .category-card on the page is the same height and width
```

No state transitions apply — this is a pure, static build-time rendering
relationship, unchanged from how `001` already renders these cards; only the
CSS governing their size changes.
