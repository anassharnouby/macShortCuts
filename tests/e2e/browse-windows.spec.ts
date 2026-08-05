import { test, expect } from "@playwright/test";

test.describe("User Story 3 — browse Windows repository", () => {
  test("category index lists categories, selecting one lists entries with Windows symbols", async ({
    page,
  }) => {
    await page.goto("/windows/");
    await expect(page.getByRole("heading", { name: "Windows Shortcuts" })).toBeVisible();

    await page.getByRole("link", { name: /Text Editing & Documents/ }).click();
    await expect(page).toHaveURL(/\/windows\/text-editing\/?$/);

    const copyEntry = page.locator('.shortcut-entry[data-id="copy"]');
    await expect(copyEntry).toBeVisible();
    await expect(copyEntry).toContainText("Ctrl");
  });

  test('an action with no Mac equivalent renders "No direct equivalent"', async ({ page }) => {
    await page.goto("/windows/window-management/");
    const quitEntry = page.locator('.shortcut-entry[data-id="quit-app"]');
    await expect(quitEntry).toBeVisible();
    await expect(quitEntry).toContainText("No direct equivalent");
  });
});
