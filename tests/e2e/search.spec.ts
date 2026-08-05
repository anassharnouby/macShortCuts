import { test, expect } from "@playwright/test";

test.describe("User Story 1 — search", () => {
  test("searching a Windows shortcut returns the Mac equivalent", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Search for a command").fill("Ctrl+C");

    const result = page.locator('.shortcut-entry[data-id="copy"]');
    await expect(result).toBeVisible();
    await expect(result).toContainText("Copy");
    await expect(result).toContainText("⌘");
    await expect(result).toContainText("Ctrl");
  });

  test("searching an action name returns matching entries with both platforms", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Search for a command").fill("screenshot");

    const result = page.locator('.shortcut-entry[data-id="screenshot-selection"]');
    await expect(result).toBeVisible();
    await expect(result).toContainText("Mac");
    await expect(result).toContainText("Windows");
  });

  test("an unmatched search shows a no-results state with suggestions, not a blank page", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Search for a command").fill("zzqqxx_nonsense");

    await expect(page.locator("#no-results")).toBeVisible();
    await expect(page.locator("#no-results")).toContainText("No exact match");
    for (const entry of await page.locator(".shortcut-entry").all()) {
      await expect(entry).toBeHidden();
    }
  });

  test("searching from the header on another page lands on the homepage with results", async ({
    page,
  }) => {
    await page.goto("/mac/text-editing/");
    await page.getByLabel("Search for a command").fill("Ctrl+C");
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/\?q=Ctrl(%2B|\+)C/);
    const result = page.locator('.shortcut-entry[data-id="copy"]');
    await expect(result).toBeVisible();
    await expect(result).toContainText("Copy");
  });

  test("searching a shortcut with spaces or dashes instead of plus signs resolves identically (FR-001/FR-002)", async ({
    page,
  }) => {
    await page.goto("/");
    const input = page.getByLabel("Search for a command");
    const result = page.locator('.shortcut-entry[data-id="lock-screen"]');

    await input.fill("win l");
    await expect(result).toBeVisible();
    await expect(result).toContainText("Lock Screen");
    await expect(page.locator("#search-status")).toContainText("1 result");

    await input.fill("win-l");
    await expect(result).toBeVisible();
    await expect(page.locator("#search-status")).toContainText("1 result");

    await input.fill("win+l");
    await expect(result).toBeVisible();
    await expect(page.locator("#search-status")).toContainText("1 result");
  });

  test("searching a category name shows that category's shortcuts (FR-003/FR-004)", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Search for a command").fill("screenshots");

    await expect(page.locator('.shortcut-entry[data-id="screenshot-selection"]')).toBeVisible();
    await expect(page.locator('.shortcut-entry[data-id="screenshot-fullscreen"]')).toBeVisible();
    await expect(page.locator('.shortcut-entry[data-id="screen-recording"]')).toBeVisible();
  });

  test("a query matching both a category and an unrelated action shows both (FR-005)", async ({
    page,
  }) => {
    await page.goto("/");
    // "system" matches the System category name AND is close to the
    // "system-search" action's own canonical name/aliases.
    await page.getByLabel("Search for a command").fill("system");

    await expect(page.locator('.shortcut-entry[data-id="lock-screen"]')).toBeVisible();
    await expect(page.locator('.shortcut-entry[data-id="system-search"]')).toBeVisible();
  });

  test("clearing the search returns to the prompt state with no visible entries", async ({
    page,
  }) => {
    await page.goto("/");
    const input = page.getByLabel("Search for a command");
    await input.fill("copy");
    await expect(page.locator('.shortcut-entry[data-id="copy"]')).toBeVisible();

    await input.fill("");
    await expect(page.locator("#search-status")).toContainText("Type a command");
    await expect(page.locator(".shortcut-entry:visible")).toHaveCount(0);
  });
});
