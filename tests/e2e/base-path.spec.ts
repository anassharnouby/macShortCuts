import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Verifies the actual built artifact rather than a live server: this build
// uses a separate outDir (dist-github-pages/) so it can't race with the
// shared e2e webServer's own dist/ build (see specs/006-deploy-readiness/tasks.md).
test.describe("006 — GitHub Pages subpath build", () => {
  // fullyParallel would otherwise distribute this file's tests across
  // multiple workers, each running its own beforeAll — causing concurrent
  // `npm run build` invocations to race on the same dist-github-pages/ dir.
  test.describe.configure({ mode: "serial" });

  test.beforeAll(() => {
    execSync("npm run build", {
      env: {
        ...process.env,
        DEPLOY_TARGET: "github-pages",
        GITHUB_PAGES_OWNER: "test-owner",
      },
      cwd: path.resolve(here, "../.."),
      stdio: "pipe",
    });
  });

  function readDistFile(relativePath: string): string {
    return readFileSync(
      path.resolve(here, "../../dist-github-pages", relativePath),
      "utf-8",
    );
  }

  test("the homepage's header nav resolves under /macShortCuts/", () => {
    const html = readDistFile("index.html");
    expect(html).toContain('href="/macShortCuts/"');
    expect(html).toContain('href="/macShortCuts/mac/"');
    expect(html).toContain('href="/macShortCuts/windows/"');
    expect(html).toContain('href="/macShortCuts/game/"');
  });

  test("the header search form (rendered on non-homepage pages) resolves under /macShortCuts/", () => {
    // The homepage hides the header form (showHeaderSearch={false}) in favor
    // of its own SearchBar, so check a page where Layout's default form renders.
    const html = readDistFile("mac/text-editing/index.html");
    expect(html).toContain('action="/macShortCuts/"');
  });

  test("the homepage's body links resolve under /macShortCuts/", () => {
    const html = readDistFile("index.html");
    // Every occurrence of the mac/windows repository links must carry the
    // prefix — none should be left as a bare root-relative "/mac/" or "/windows/".
    expect(html).not.toContain('href="/mac/"');
    expect(html).not.toContain('href="/windows/"');
  });

  test("a category page's breadcrumb link resolves under /macShortCuts/", () => {
    const html = readDistFile("mac/text-editing/index.html");
    expect(html).toContain('href="/macShortCuts/mac/"');
    expect(html).not.toContain('href="/mac/"');
  });

  test("the Windows category page's breadcrumb link resolves under /macShortCuts/", () => {
    const html = readDistFile("windows/text-editing/index.html");
    expect(html).toContain('href="/macShortCuts/windows/"');
    expect(html).not.toContain('href="/windows/"');
  });

  test("the Mac and Windows repository index pages' category links resolve under /macShortCuts/", () => {
    const macHtml = readDistFile("mac/index.html");
    expect(macHtml).toContain('href="/macShortCuts/mac/text-editing/"');

    const windowsHtml = readDistFile("windows/index.html");
    expect(windowsHtml).toContain('href="/macShortCuts/windows/text-editing/"');
  });

  test("a 404 page exists in the build output", () => {
    const html = readDistFile("404.html");
    expect(html.length).toBeGreaterThan(0);
  });
});
