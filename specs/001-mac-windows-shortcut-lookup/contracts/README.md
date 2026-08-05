# Contracts

This feature has no runtime API — it is a static site generated at build time from
data files. The meaningful "contract" is therefore the **shape of the data files**
that content authors write and that the build (page generation + search index)
consumes. `data-validation.test.ts` (see `tasks.md`) validates repository content
against these schemas as part of CI, playing the same role a request/response
contract test would play for a web service.

- `shortcut-entry.schema.json` — shape of one record in `mac-shortcuts.json` or
  `windows-shortcuts.json`, matching the `ShortcutEntry` entity in `data-model.md`.
- `category.schema.json` — shape of one record in `categories.json`, matching the
  `Category` entity in `data-model.md`.
