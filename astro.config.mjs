import { defineConfig } from "astro/config";

// Only the deploy workflow's production build step sets this — never local
// dev, never the test suite's own internal build (see tasks.md's isolation
// note in specs/006-deploy-readiness) — so `base` stays "/" everywhere else.
const isGitHubPagesDeploy = process.env.DEPLOY_TARGET === "github-pages";

// The workflow passes the repository owner automatically via GitHub Actions'
// `github.repository_owner` context, so no manual editing is needed here.
const githubPagesOwner = process.env.GITHUB_PAGES_OWNER ?? "your-username";

export default defineConfig({
  // Isolated from the default "./dist" so a subpath verification build never
  // races with (or clobbers) the build the main e2e test suite's shared
  // webServer is concurrently serving from (see specs/006-deploy-readiness/tasks.md).
  outDir: isGitHubPagesDeploy ? "./dist-github-pages" : "./dist",
  build: {
    format: "directory",
  },
  site: isGitHubPagesDeploy ? `https://${githubPagesOwner}.github.io` : undefined,
  base: isGitHubPagesDeploy ? "/macShortCuts/" : "/",
});
