# Quickstart: Production Deployment Readiness

Validates this feature end-to-end. Builds on the same site from `001`-`005`.

## Prerequisites

- A GitHub repository for this project (public — research.md §3), with this
  code pushed to it
- Everything from `specs/001-mac-windows-shortcut-lookup/quickstart.md`
  already in place locally

## One-time manual setup (cannot be done from within the repo)

1. On GitHub, open the repository's **Settings → Pages**.
2. Under "Build and deployment", set **Source** to **GitHub Actions** (not
   "Deploy from a branch").
3. Confirm the repository is public (Settings → General → Danger Zone, if it
   needs changing).

## Validate locally before pushing

```bash
npm install
npm run test:unit && npm run test:e2e
npm run build
npm run preview
```

**Manual check**: open the preview URL and confirm every internal link (nav,
search, category browsing, breadcrumbs, the game) still resolves correctly —
this exercises the same `withBase()`-driven paths the production build uses.

## Validate the deployment pipeline (equivalent to FR-002/FR-005/SC-002)

1. Push a small, visible change to `main` (e.g., edit this file).
2. In the repository's **Actions** tab, confirm a workflow run starts
   automatically.
3. Confirm the `build` job runs the full test suite before `npm run build`,
   and that `deploy` only starts after `build` succeeds.
4. Once `deploy` completes, open `https://<owner>.github.io/macShortCuts/`
   and confirm the change is live.
5. **Failure-path check**: temporarily introduce a failing test (or a build
   error) on a branch, open a PR, merge it, and confirm the workflow fails
   and the live site is **unchanged** — the previous successful deployment
   stays published (FR-005). Revert the change afterward.

## Validate the live site itself (equivalent to SC-001, SC-003, SC-005)

1. Open the live URL directly (not via `localhost`) and confirm the padlock/
   HTTPS indicator shows no warning.
2. Visit a category page and the game page via **direct URL** (paste the full
   URL into a fresh tab, not by clicking through from the homepage) and
   confirm each loads correctly.
3. Visit a URL that doesn't exist (e.g., append `/nonexistent/` to the site
   URL) and confirm the custom 404 page appears, styled consistently with the
   rest of the site.

## Full validation run

```bash
npm run test:unit && npm run test:e2e
```

All tests passing locally, the CI workflow succeeding on push, and the manual
checks above, is the exit criterion for this feature.
