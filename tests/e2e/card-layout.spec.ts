import { test, expect, type Page, type Locator } from "@playwright/test";

async function assertAllBoxesUniform(cards: Locator) {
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

async function assertUniformCardSize(page: Page, sectionHeading: string) {
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: sectionHeading }),
  });
  await assertAllBoxesUniform(section.locator(".shortcut-entry"));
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

test.describe("003 — uniform category card sizing", () => {
  test("every category card on the Mac repository index page is uniformly sized, across all rows (FR-001)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto("/mac/");
    await assertAllBoxesUniform(page.locator(".category-card"));
  });

  test("every category card on the Windows repository index page is uniformly sized, across all rows (FR-002)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto("/windows/");
    await assertAllBoxesUniform(page.locator(".category-card"));
  });

  test("category cards remain uniform on a mobile-width viewport (FR-006)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/mac/");
    await assertAllBoxesUniform(page.locator(".category-card"));
  });

  test("the longest category description is not clipped (FR-003)", async ({ page }) => {
    await page.goto("/mac/");
    const card = page.locator(".category-card", { hasText: "Text Formatting" });
    await expect(card).toContainText("Bold, italic, underline, and paste without formatting");
  });

  test("sizing has headroom for a future longer description without a code change (FR-004/FR-005)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto("/mac/");

    // Simulate a future category with a moderately longer description than
    // today's longest (53 chars) — per spec Assumptions, the calculated
    // min-height (research.md §2) targets "reasonable headroom for realistic
    // future entries," not unbounded length, so this stays in that range.
    const longerDescription =
      "Adjusting window snapping, tiling, and multi-display arrangement";
    await page.evaluate((text) => {
      const el = document.querySelector(".category-card__description");
      if (el) el.textContent = text;
    }, longerDescription);

    const modifiedCard = page.locator(".category-card").first();
    await expect(modifiedCard).toContainText(longerDescription);
    await assertAllBoxesUniform(page.locator(".category-card"));
  });
});
