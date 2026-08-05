<!--
Sync Impact Report
- Version change: (template, unratified) → 1.0.0
- Rationale: Initial ratification. All placeholder tokens filled with concrete,
  project-specific principles derived from the product description supplied by
  the user (Mac-shortcuts reference site for Windows switchers).
- Modified principles: n/a (first adoption; no prior named principles existed)
- Added sections:
  - Core Principles I–V (Windows-to-Mac Switcher First; Dual Repository, Single
    Mapping; Consistent Indexing & Naming; Search-First Access; Minimal,
    Symbol-Based Interface)
  - Content & Platform Standards (SECTION_2)
  - Development Workflow (SECTION_3)
  - Governance
- Removed sections: none
- Templates requiring follow-up: none — .specify/templates/*.md read this file
  at runtime and were not modified by this command (out of scope per scope guard).
- Deferred / TODO placeholders: none remaining.
-->

# Mac Shortcuts Constitution

## Core Principles

### I. Windows-to-Mac Switcher First
Every piece of content and every feature MUST be written for someone whose primary
mental model is still Windows, not for an existing Mac user. Wherever a Mac concept,
app, or shortcut is introduced, the Windows equivalent term or shortcut MUST be shown
alongside it (e.g., "Explorer → Finder", "Ctrl+C → ⌘C"). No content may assume prior
macOS knowledge.

**Rationale**: The product's entire reason to exist is lowering the cost of switching
operating systems. Any content that assumes Mac familiarity defeats that purpose.

### II. Dual Repository, Single Mapping
The system MUST maintain two structured, independently browsable data repositories —
a Mac Shortcuts repository and a Windows Shortcuts repository. Every action (e.g.,
"Copy", "Switch Application", "Take a Screenshot") MUST exist as a single canonical
entry that links its Mac shortcut and its Windows shortcut through a shared action ID.
When no direct equivalent exists on one platform, the entry MUST be explicitly marked
"No direct equivalent" rather than silently omitted.

**Rationale**: The core value is cross-referencing between platforms, not two
disconnected shortcut lists. Explicit "no equivalent" marking preserves trust in the
data instead of leaving silent gaps.

### III. Consistent Indexing & Naming
Every shortcut entry MUST have one unique, canonical action name, used identically
across both repositories, all indexes, and all listing pages. Alternate terms a user
might search for (Windows vocabulary, Mac vocabulary, informal names) MUST be stored
as aliases attached to the canonical entry, never as duplicate entries.

**Rationale**: Reliable search and a trustworthy index depend on one entry per action.
Duplicate or inconsistently named entries fragment the catalog as it grows and erode
user trust in results.

### IV. Search-First Access
Keyword search MUST be a primary, always-visible entry point on every page — not
buried in a menu — and MUST return correct results whether the user types the
Windows term, the Mac term, or a common alias. Browsing by category is a secondary
navigation path, never a required one.

**Rationale**: Users arrive already knowing the task they want to do and need the
matching shortcut immediately; they will not browse a directory structure to find it.

### V. Minimal, Symbol-Based Interface
Shortcuts MUST be rendered using standard keyboard symbol glyphs and key names
(⌘ ⌥ ⇧ ⌃ ⏎ ⌫ etc.), not icons, illustrations, screenshots, or decorative imagery.
Visual design MUST prioritize legibility and information density over decoration;
any visual element that does not directly help a user identify or read a shortcut
MUST be justified or removed.

**Rationale**: This is a fast-reference lookup tool, not a marketing site. Every
non-essential graphic is friction between the user and the answer they came for.

## Content & Platform Standards

All shortcut data MUST be verified against current official Apple and Microsoft
documentation before publication; entries MUST record which macOS and Windows
versions they apply to, and deprecated or version-specific shortcuts MUST be labeled
as such rather than presented as universal. The catalog targets the current shipping
macOS release plus the immediately prior release, and the current shipping Windows
release plus the immediately prior release; older platform versions are out of scope
unless a shortcut is unchanged across versions.

## Development Workflow

New or edited shortcut entries MUST pass a content review confirming: (a) the
canonical action name is unique and not a duplicate of an existing entry (Principle
III), (b) both the Mac and Windows sides are filled in or explicitly marked as having
no equivalent (Principle II), and (c) the entry renders using symbol/text only, with
no added graphics (Principle V). Any UI change MUST be checked against Principle IV
(search remains primary and always visible) before merging.

## Governance

This constitution supersedes all other project practices and documentation where a
conflict exists. Amendments are made by editing this file directly, MUST include a
Sync Impact Report describing what changed and why, and MUST update the version
according to semantic versioning: MAJOR for backward-incompatible removals or
redefinitions of a principle, MINOR for adding a new principle or materially
expanding guidance, PATCH for wording or clarification fixes that do not change
meaning. Every feature spec and plan produced by the Spec Kit workflow MUST be
checked against these principles before implementation begins; unjustified
deviations MUST be resolved or explicitly documented as an exception before work
proceeds.

**Version**: 1.0.0 | **Ratified**: 2026-08-04 | **Last Amended**: 2026-08-04
