# Phase 1 Data Model: Mac & Windows Shortcut Lookup Site

Derived from the spec's Key Entities (Shortcut Entry, Category, Alias) and the
Functional Requirements that constrain them.

## ShortcutEntry

Represents one action a user can perform, and how to perform it on a given
platform. One `ShortcutEntry` record exists per platform per action — a Mac record
in `mac-shortcuts.json` and, where an equivalent exists, a Windows record in
`windows-shortcuts.json` — joined by `canonicalId`.

| Field | Type | Required | Notes |
|---|---|---|---|
| `canonicalId` | string (slug) | yes | Shared identifier joining the Mac and Windows records for the same action (e.g., `"copy"`, `"switch-app"`). MUST be unique within each repository file (Principle III / FR-009). |
| `canonicalName` | string | yes | Human-readable action name, identical across both repositories for the same `canonicalId` (e.g., `"Copy"`). |
| `category` | string | yes | Foreign key into `categories.json`. MUST match a defined category id (FR-002/FR-003). |
| `platform` | `"mac"` \| `"windows"` | yes | Which repository this record belongs to; set implicitly by which file it lives in but stored for validation convenience. |
| `shortcuts` | string[] | yes, unless `noEquivalent` is true | One or more valid key-combination strings for this action on this platform (edge case: multiple valid combos), expressed as ordered key-name tokens (e.g., `["Cmd+C"]`), rendered as glyphs at build time (Principle V, FR-006). |
| `noEquivalent` | boolean | **yes, always explicit** | `true` when this platform has no shortcut for an action that exists on the other platform, `false` otherwise. Always written explicitly (never omitted/defaulted) so a missing `shortcuts` array can't silently pass validation as "no equivalent" (see `contracts/shortcut-entry.schema.json`). When `true`, `shortcuts` MUST be empty and the UI renders "No direct equivalent" (FR-005). |
| `osVersions` | string[] | yes | Which OS versions this shortcut is confirmed to apply to (e.g., `["macOS 15", "macOS 14"]`), per FR-008 and the constitution's Content & Platform Standards. |
| `aliases` | string[] | no (default `[]`) | Alternate search terms — the other OS's vocabulary, informal phrasing — attached to this entry rather than duplicated as separate entries (Principle III, FR-010). |
| `tier` | `"common"` \| `"advanced"` | yes | Groups the entry within its category page: everyday actions (`common`) vs. less-frequent or power-user actions (`advanced`). Both sides of a `canonicalId` pair SHOULD use the same tier since it describes the action, not the platform. |

**Validation rules** (enforced by `tests/unit/data-validation.test.ts`):
- `canonicalId` is unique within each repository file.
- Every `canonicalId` present in one repository either has a matching record in the
  other repository, or that other-repository record exists with `noEquivalent:
  true` — no `canonicalId` may be silently absent from one side (Principle II).
- `shortcuts` is non-empty whenever `noEquivalent` is `false`, and empty when it is
  `true`.
- `category` resolves to an id present in `categories.json`.
- No two entries in the same repository share an alias that would make search
  results ambiguous between two different `canonicalId`s without both being
  legitimately returned (i.e., aliases map to exactly one canonical entry, per the
  spec's Alias entity definition).

## Category

A named grouping used to organize and browse both repositories with an identical
structure (spec Key Entities; FR-002/FR-003).

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string (slug) | yes | Unique category identifier (e.g., `"window-management"`). |
| `name` | string | yes | Display name (e.g., `"Window Management"`). |
| `description` | string | no | One-line description shown on the category index page. |

**Validation rules**:
- `id` is unique across `categories.json`.
- Every category referenced by a `ShortcutEntry.category` exists in this file.
- The same category list is used for both the Mac and Windows browse indexes —
  there is no per-platform category set — so both repositories index and browse
  identically (Principle II, User Stories 2 & 3).

## Alias

Not a separate stored record — modeled as the `aliases` field on `ShortcutEntry`,
per the spec's definition ("An alternate search term ... mapped to exactly one
canonical Shortcut Entry"). Kept out of a standalone file/table deliberately: a
separate alias-to-entry mapping table would allow the same alias to be attached to
multiple entries by mistake, which the flat-field-on-entry model prevents by
construction.

## Relationships

```text
categories.json (Category[])
        ▲
        │ category (FK)
        │
mac-shortcuts.json (ShortcutEntry[], platform="mac")   ─┐
                                                          │ canonicalId (shared key)
windows-shortcuts.json (ShortcutEntry[], platform="windows") ─┘
```

There is no runtime mutation of these records — they are read at build time by the
Astro pages and by the search-index builder (`src/lib/search-index.ts`), and read
again by the data-integrity tests. No state transitions apply.
