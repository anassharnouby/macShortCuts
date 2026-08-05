# Phase 0 Research: Production Deployment Readiness

## 1. Hosting platform: GitHub Pages

**Decision**: GitHub Pages, deployed via GitHub Actions (not the legacy
"deploy from a branch" mode).

**Rationale**: The repository is going to live on GitHub regardless (per the
request), so GitHub Pages needs no second account or external service — push
to `main`, a workflow builds and publishes. The site has no server-side logic,
no edge functions, and no traffic-scale concerns, so it needs nothing beyond
what GitHub Pages already provides for free: HTTPS, a CDN, a stable URL,
custom-domain support if wanted later.

**Alternatives considered**:
- **Cloudflare Pages**: a strong alternative — broader/faster global CDN,
  automatic PR preview deployments. Rejected as the *default* only because it
  requires a second account/service to wire up for no functional gain at this
  site's current scale; genuinely worth switching to later if traffic or
  preview-deploy workflows start to matter. The build output (`dist/`) is
  identical either way, so switching later is low-cost.
- **Netlify, Vercel**: similar tradeoffs to Cloudflare Pages (separate
  account, more capability than this static site needs); not pursued for the
  same reason.

## 2. Subpath deployment and the `withBase()` fix

**Decision**: Keep the repository's current name (`macShortCuts`) rather than
renaming it to `<owner>.github.io`. This means the site deploys to a
**subpath** — `https://<owner>.github.io/macShortCuts/` — not the domain
root. Set `astro.config.mjs`'s `base: "/macShortCuts/"` and `site:
"https://<owner>.github.io"`, and route every internal link through a new
`withBase(path)` helper (`src/lib/url.ts`) that prefixes
`import.meta.env.BASE_URL` (Astro's build-time constant reflecting `base`),
handling the trailing-slash join correctly. Ten hardcoded root-absolute
locations across 6 files need this (found via a full-repo search):
`Layout.astro` (site title, Mac/Windows/Game nav links, search form
`action`), `CategoryList.astro` (the `basePath` values passed in from
`mac/index.astro` and `windows/index.astro`), `index.astro` (2 body links),
and one breadcrumb link each in `mac/[category].astro` and
`windows/[category].astro`.

**Rationale**: A `<owner>.github.io` root-Pages repo would avoid this entirely
(GitHub only allows one such repo per account, serving at the domain root
with no subpath) — but that repo name is conventionally reserved for
someone's primary personal site/portfolio, and renaming this project to claim
it wasn't part of the request. Keeping the current name and fixing the ~10
link locations is more code churn but keeps the repository's identity
independent of any one hosting slot, and a custom domain can still be added
later to serve from the root anyway without undoing this work (a custom
domain overrides the subpath).

**Alternatives considered**:
- **Rename the repo to `<owner>.github.io`**: rejected as the default — zero
  link-rewriting work, but ties this specific project to the one root-Pages
  slot on the account, which is a bigger identity decision than this feature
  should make unilaterally. Noted here in case the user prefers it instead.
- **Hardcode `/macShortCuts/` directly into every link** instead of a
  `BASE_URL`-driven helper: rejected — breaks local dev (where `base`
  defaults to `/`) and breaks silently if the repo is ever renamed; a single
  helper reading Astro's own `base` config stays correct automatically.

## 3. Public repository requirement (FR-007)

**Decision**: The GitHub repository must be **public** for GitHub Pages to be
free. This is treated as a requirement of choosing GitHub Pages, not
something to silently assume.

**Rationale**: GitHub Pages hosting itself is free regardless of repo
visibility on paid plans, but *free GitHub plans* (which this project has no
indication of upgrading from) only get Pages on **public** repositories.
Given the project's content — a shortcuts reference site with no secrets,
credentials, or private data — a public repository has no obvious downside,
but it is still a real, visible change (source code and full commit history
become publicly readable) worth surfacing explicitly rather than assuming.

**Alternatives considered**: Cloudflare Pages supports free deployment from
*private* GitHub repositories too — if repository privacy turns out to matter
more than the "already on GitHub, one less account" convenience from §1,
that's the concrete reason to revisit the platform choice.

## 4. CI workflow: test-gated deploy

**Decision**: A single `.github/workflows/deploy.yml` workflow, triggered on
push to `main`, with two jobs: `build` (checkout → `npm ci` → `npm run
test:unit` → `npm run test:e2e` → `npm run build` → upload the `dist/`
directory as a Pages artifact) and `deploy` (depends on `build` succeeding;
runs `actions/deploy-pages` to publish that artifact). Only GitHub's own
official Actions are used (`actions/checkout`, `actions/setup-node`,
`actions/upload-pages-artifact`, `actions/deploy-pages`).

**Rationale**: Because the `deploy` job only runs after `build` succeeds,
GitHub's Pages deployment mechanism never receives a new artifact from a
broken build or a failing test run — the previously deployed version simply
stays live (FR-005), with no extra logic needed to implement that guarantee.
Running the existing Vitest + Playwright suite as part of `build` extends
"broken" to include functional regressions, not just compile errors, which is
a stronger, more useful gate than a bare `astro build` alone would be.

**Alternatives considered**:
- **Third-party deploy actions** (e.g., `peaceiris/actions-gh-pages`):
  rejected — GitHub's own official Pages Actions do the same job with no
  third-party trust surface, and are the currently documented, standard
  approach.
- **Deploy without running tests first**: rejected — would satisfy FR-002
  (auto-deploy) but weaken FR-005's "failed build" guarantee to only mean
  "failed compile," missing the far more likely failure mode of a passing
  build with broken functionality.

## 5. 404 page (FR-006)

**Decision**: Add `src/pages/404.astro`, styled consistently with the rest of
the site (same `Layout`, no icons/images), linking back to the homepage and
repeating the site's search box.

**Rationale**: Astro's static build automatically emits this as `404.html` at
the output root, which both GitHub Pages (and Cloudflare Pages, if adopted
later) recognize natively as the not-found page for any unmatched path — no
platform-specific configuration required beyond the file existing.
