import { test, expect, type Page } from "@playwright/test";

async function assertUniformCardSize(page: Page, sectionHeading: string) {
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: sectionHeading }),
  });
  const cards = section.locator(".shortcut-entry");
  const count = await cards.count();
  expect(count).toBeGreaterThan(1);

  const boxes = [];
  for (let i = 0; i < count; i++) {
    const box = await cards.nth(i).boundingBox();
    expect(box).not.toBeNull();
    boxes.push(box!);
  }

  const firstHeight = boxes[0].height;
  const firstWidth = boxes[0].width;
  for (const box of boxes) {
    expect(box.height).toBeCloseTo(firstHeight, 0);
    expect(box.width).toBeCloseTo(firstWidth, 0);
  }
}

test.describe("User Story 3 — consistently sized shortcut cards", () => {
  test("cards in the same section are uniformly sized on desktop (FR-006/FR-008)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto("/mac/finder-files/");

    await assertUniformCardSize(page, "Common Shortcuts");
    await assertUniformCardSize(page, "Advanced Shortcuts");
  });

  test("cards remain uniformly sized on a mobile-width viewport (FR-006/FR-008, edge case)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/mac/finder-files/");

    await assertUniformCardSize(page, "Common Shortcuts");
    await assertUniformCardSize(page, "Advanced Shortcuts");
  });

  test("no shortcut text is clipped by uniform sizing (FR-007)", async ({ page }) => {
    await page.goto("/mac/finder-files/");
    const longNameCard = page.locator('.shortcut-entry[data-id="get-info"]');
    await expect(longNameCard).toContainText("File Info / Properties");
    await expect(longNameCard.locator(".shortcut-entry__name")).toBeVisible();
  });
});
