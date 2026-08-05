import { test, expect } from "@playwright/test";

test.describe("User Story 2 — browse Mac repository", () => {
  test("category index lists categories, selecting one lists entries with Mac symbols", async ({
    page,
  }) => {
    await page.goto("/mac/");
    await expect(page.getByRole("heading", { name: "Mac Shortcuts" })).toBeVisible();

    await page.getByRole("link", { name: /Text Editing & Documents/ }).click();
    await expect(page).toHaveURL(/\/mac\/text-editing\/?$/);

    const copyEntry = page.locator('.shortcut-entry[data-id="copy"]');
    await expect(copyEntry).toBeVisible();
    await expect(copyEntry).toContainText("⌘");
  });

  test("each Mac entry also shows the corresponding Windows shortcut for comparison", async ({
    page,
  }) => {
    await page.goto("/mac/text-editing/");
    const copyEntry = page.locator('.shortcut-entry[data-id="copy"]');
    await expect(copyEntry).toContainText("Windows");
    await expect(copyEntry).toContainText("Ctrl");
  });
});
