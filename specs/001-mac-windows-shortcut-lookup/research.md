# Phase 0 Research: Mac & Windows Shortcut Lookup Site

All Technical Context choices below were made directly (no `NEEDS CLARIFICATION`
markers remained after `/speckit-specify`); this document records the reasoning so
the decisions are auditable during `/speckit-tasks` and `/speckit-implement`.

## 1. Rendering approach: static site generator vs. SPA vs. plain HTML

**Decision**: Astro, generating fully static HTML at build time from the two JSON
data repositories.

**Rationale**: Content is entirely author-maintained and read-only (spec
Assumptions) — there is no case where a page needs to be computed per-request or
per-user, so a build-time static generator is sufficient and avoids running any
server. Astro in particular ships zero JavaScript by default and only hydrates the
interactive search component, keeping pages fast and free of framework overhead —
directly supporting Constitution Principle V (minimal interface) and the
Performance Goals (fast first paint).

**Alternatives considered**:
- **Client-rendered SPA (React/Vue app)**: rejected — ships a JS framework runtime
  for content that never changes per-request; adds bundle weight and a build step
  with no corresponding benefit for a read-only reference site.
- **Hand-written plain HTML pages**: rejected — with ~8-12 categories × two
  platforms plus per-entry detail, hand-maintaining HTML would violate Principle
  III (consistent indexing/naming) the moment content is edited in one place but
  not the other; a generator driven by the data files guarantees the two
  repositories and their indexes stay structurally identical.

## 2. Client-side search

**Decision**: Fuse.js, indexing `canonicalName` + `aliases` from both repositories
into a single client-side index shipped with the page.

**Rationale**: FR-001/FR-010 require matching on Windows terms, Mac terms, and
aliases, including close/partial matches (edge case: no exact match). Fuse.js
provides lightweight fuzzy matching entirely in the browser, meeting the <100ms
Performance Goal without a search backend — consistent with the "no
backend/database" Constraint.

**Alternatives considered**:
- **Server-side search (e.g., Elasticsearch/Algolia)**: rejected — requires
  running or paying for a backend service for a catalog of a few hundred static
  entries; unjustified operational complexity for this scope.
- **Exact-substring match only**: rejected — fails the edge case requiring
  closest-match suggestions when a search term has no exact hit (spec Acceptance
  Scenario 3, FR-011).

**Implementation note (added during `/speckit-implement`)**: `.astro` components
only render at build time, so a matched entry cannot be instantiated from client
JS at query time. The homepage instead pre-renders every `ShortcutEntry` at build
time with a `hidden` attribute, and the client script built in `search-index.ts`
only toggles that attribute based on which `canonicalId`s match — no client-side
templating engine is needed. Search also short-circuits to an exact lookup
(`comboVariants`/`normalizeCombo`) over the literal shortcut strings before
falling back to Fuse.js fuzzy matching over `canonicalName`/`aliases` only; an
earlier version fed the raw shortcut strings into the fuzzy index too, which
caused unrelated entries to match (e.g. "Ctrl+C" fuzzy-matching "Cut"). This was
caught by an advisor review before merging and fixed by splitting exact
key-combo lookup from fuzzy name/alias search.
- **Lunr.js**: viable alternative with similar tradeoffs to Fuse.js; Fuse.js was
  preferred for its simpler API for typo-tolerant matching on short strings like
  shortcut names.

## 3. Data storage format

**Decision**: Two hand-editable JSON files (`mac-shortcuts.json`,
`windows-shortcuts.json`) plus a shared `categories.json`, validated by a schema
(see `contracts/`) and a uniqueness/link-integrity test.

**Rationale**: Content is authored by the site owner, not user-submitted (spec
Assumptions), so a database with a write API is unnecessary. JSON is directly
consumable by both the Astro build (page generation) and the search-index builder
without a parsing/ORM layer, keeping the stack minimal per the constitution.

**Alternatives considered**:
- **YAML**: more human-friendly for hand-editing, but adds a parsing dependency
  and a second syntax to validate against a schema; rejected as an unnecessary
  addition for this scope. Can be revisited if content volume grows large enough
  to make YAML's readability benefit outweigh the extra dependency.
- **SQLite or a hosted database**: rejected — implies a write path and query
  layer that this read-only, build-time-generated site does not need.

## 4. Testing strategy

**Decision**: Vitest for data-integrity unit tests; Playwright for end-to-end
coverage of the three user stories.

**Rationale**: Data-integrity tests are the automated form of the constitution's
Development Workflow review checklist (unique canonical names, both platforms
present or explicitly marked absent, no orphaned cross-links) and must run fast and
in CI on every content edit. Playwright validates the actual rendered experience
(search returns results, browsing works, symbols render as text/glyphs and not
images) end-to-end in a real browser, which a unit test cannot confirm.

**Alternatives considered**:
- **Jest**: comparable to Vitest but slower to configure with Astro/TypeScript's
  native ESM tooling; Vitest was chosen for tighter integration with the Vite-based
  Astro build.
- **Skipping E2E tests**: rejected — Success Criteria (SC-001, SC-003, SC-004) are
  about the rendered, browsable experience and cannot be verified by data tests
  alone.

## 5. Hosting/deployment target

**Decision**: Any static-file/CDN host (e.g., Netlify, Vercel, GitHub Pages,
Cloudflare Pages) can serve the build output; no specific provider is required by
this feature.

**Rationale**: Because the site is fully static with no server-side runtime,
hosting is a deployment-configuration decision independent of the application
design, and is intentionally left open rather than locked to one vendor.

**Alternatives considered**: N/A — this is an explicit non-decision; any static
host satisfies the Target Platform requirement.
