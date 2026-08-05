# Implementation Plan: Mac & Windows Shortcut Lookup Site

**Branch**: `001-mac-windows-shortcut-lookup` | **Date**: 2026-08-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-mac-windows-shortcut-lookup/spec.md`

## Summary

A static, content-driven reference site that lets a Windows-to-Mac switcher search
any command by either OS's terminology and instantly see the matching Mac and
Windows keyboard shortcuts side by side, or browse both platforms' shortcuts by
category. Content lives in two structured, author-maintained data files (one per
platform) linked by a shared canonical action ID; the site is generated at build
time from that data and ships with a client-side search index so lookups are
instant and require no backend or database.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS (build tooling only; shipped
site is static HTML/CSS/JS)

**Primary Dependencies**: Astro (static site generator, renders pages from the data
files at build time) + Fuse.js (lightweight client-side fuzzy search over canonical
names and aliases)

**Storage**: Two structured JSON data files checked into the repo — one Mac
repository, one Windows repository — plus a shared categories file. No database;
content is author-maintained, not user-submitted (per spec Assumptions), so there
is no runtime write path.

**Testing**: Vitest for data-integrity unit tests (schema validation, canonical ID
uniqueness, cross-repository link resolution); Playwright for end-to-end tests that
exercise the three user stories (search, browse Mac, browse Windows) in a real
browser.

**Target Platform**: Static site served from any CDN/static host; must render
correctly in current desktop and mobile browsers (Safari, Chrome, Edge, Firefox).

**Project Type**: Web (single static frontend project; no separate backend service
because content is static and build-time generated)

**Performance Goals**: First meaningful content visible in under 2s on a typical
broadband connection; search results update within 100ms of a keystroke (in-browser
index, no network round trip).

**Constraints**: No backend/database and no login/auth (spec Assumptions); shortcuts
MUST render as Unicode keyboard glyphs + text only, never as icons or images
(Constitution Principle V); must work without any third-party graphics/icon
libraries.

**Scale/Scope**: Initial catalog on the order of low hundreds of OS-level shortcut
entries per platform across roughly 8-12 categories (e.g., Window Management, Text
Editing, Finder/Explorer, Screenshots, System, App Switching); English-only content
for this feature.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|---|---|---|
| I. Windows-to-Mac Switcher First | Every entry always carries both the Mac and Windows term/shortcut; data schema makes the Windows field mandatory-or-explicitly-absent, never silently missing | PASS |
| II. Dual Repository, Single Mapping | Two data files (mac / windows), joined by a shared `canonicalId`; entries without a cross-platform equivalent are rendered as "No direct equivalent," never omitted | PASS |
| III. Consistent Indexing & Naming | `canonicalId` + `canonicalName` are unique per action across both files; aliases are a field on the entry, not separate entries; enforced by a Vitest uniqueness check that fails the build on violation | PASS |
| IV. Search-First Access | Search bar is a persistent layout element on every page (not a sub-page); Fuse.js indexes canonical names and aliases from both repositories together | PASS |
| V. Minimal, Symbol-Based Interface | Rendering uses Unicode glyphs (⌘ ⌥ ⇧ ⌃ etc.) plus key-name text via CSS/HTML only; no icon font, image asset, or illustration library is a dependency | PASS |
| Content & Platform Standards | Each per-platform entry carries an `osVersions` field recording which OS versions it applies to, per spec FR-008 | PASS |
| Development Workflow | Data-integrity tests (uniqueness, required fields, no orphaned cross-links) run in CI on every content change, satisfying the constitution's review checklist in an automated form | PASS |

No violations identified. Complexity Tracking table is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-mac-windows-shortcut-lookup/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

There is no backend/API service: content is static and generated at build time, so
this feature is a single static-site project.

```text
src/
├── data/
│   ├── mac-shortcuts.json       # Mac repository (Principle II)
│   ├── windows-shortcuts.json   # Windows repository (Principle II)
│   └── categories.json          # shared category list used to index/browse both repos
├── lib/
│   └── search-index.ts          # builds the Fuse.js index from both data files at build time
├── components/
│   ├── ShortcutEntry.astro      # renders one entry: symbols + key names, both platforms
│   ├── SearchBar.astro          # persistent search entry point (Principle IV)
│   └── CategoryList.astro       # category index/browse view
├── pages/
│   ├── index.astro              # homepage: search-first landing page
│   ├── mac/
│   │   ├── index.astro          # Mac repository category index
│   │   └── [category].astro     # Mac entries within one category
│   └── windows/
│       ├── index.astro          # Windows repository category index
│       └── [category].astro     # Windows entries within one category
└── styles/
    └── global.css                # symbol/typography-first styling, no icon assets

tests/
├── unit/
│   └── data-validation.test.ts  # canonical ID uniqueness, required fields, cross-link resolution
└── e2e/
    └── search-and-browse.spec.ts # covers User Stories 1-3 acceptance scenarios
```

**Structure Decision**: Single static-site project rooted at `src/`, using Astro to
generate pages from the two JSON data repositories at build time. No `backend/`
directory exists because there is no server-side logic or database — this most
directly satisfies the constitution's simplicity expectations (Principle V) and
matches the spec's read-only, author-maintained content model.

## Constitution Check — Post-Design Re-check

*GATE: Re-evaluated after Phase 1 design (`data-model.md`, `contracts/`,
`quickstart.md`).*

The Phase 1 artifacts introduce a `ShortcutEntry`/`Category` schema, JSON Schema
contracts, and a validation-driven quickstart — none of it adds a backend, a
graphics/icon dependency, a duplicate-entry path, or a way for an action to exist
on one platform without either a shortcut or an explicit `noEquivalent` marker.
All seven rows of the pre-design Constitution Check above still hold; no new
violations were introduced by the design phase and the Complexity Tracking table
remains unnecessary.
