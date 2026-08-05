/**
 * Prefixes a root-relative path with Astro's configured base path, so the
 * same link works whether the site is served from "/" (local dev, tests) or
 * a GitHub Pages subpath like "/macShortCuts/" (spec 006 FR-004).
 *
 * `base` defaults to `import.meta.env.BASE_URL`, which Astro sets from
 * `astro.config.mjs`'s `base` option at build time. Accepting it as a
 * parameter (rather than always reading the env directly) keeps this
 * trivially unit-testable without stubbing Vite's env system.
 */
export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  const trimmedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${trimmedBase}${normalizedPath}`;
}
