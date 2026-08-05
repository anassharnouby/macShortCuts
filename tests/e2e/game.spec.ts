import { test, expect, type Page } from "@playwright/test";

// Playwright chord for each safe shortcut's correct Mac answer (research.md §1).
const KNOWN_ANSWERS: Record<string, string> = {
  copy: "Meta+C",
  cut: "Meta+X",
  paste: "Meta+V",
  undo: "Meta+Z",
  redo: "Meta+Shift+Z",
  "select-all": "Meta+A",
  find: "Meta+F",
  "save-as": "Meta+Shift+S",
  bold: "Meta+B",
  italic: "Meta+I",
  "paste-match-style": "Meta+Alt+Shift+V",
  "get-info": "Meta+I",
  "move-to-trash": "Meta+Backspace",
  "empty-trash": "Meta+Shift+Backspace",
};

const SAFE_IDS = Object.keys(KNOWN_ANSWERS);

async function currentQuestionId(page: Page): Promise<string> {
  const id = await page.locator("#game-question").getAttribute("data-canonical-id");
  if (!id) throw new Error("No current question rendered");
  return id;
}

test.describe("005 — shortcut memory game", () => {
  test("a question renders on load, showing only the action name", async ({ page }) => {
    await page.goto("/game/");
    const question = page.locator("#game-question");
    await expect(question).toBeVisible();
    const id = await currentQuestionId(page);
    expect(SAFE_IDS).toContain(id);
  });

  test("a correct real keypress celebrates, scores a point, and advances (FR-004)", async ({
    page,
  }) => {
    await page.goto("/game/");
    await expect(page.locator("#game-score")).toContainText("0");

    const id = await currentQuestionId(page);
    await page.keyboard.press(KNOWN_ANSWERS[id]);

    await expect(page.locator("#game-feedback")).toContainText(/correct|nice|great|🎉/i);
    await expect(page.locator("#game-score")).toContainText("1");

    // Advances to a different question immediately (pickRandomQuestion always
    // excludes the just-answered id when the pool has more than one entry).
    const nextId = await currentQuestionId(page);
    expect(SAFE_IDS).toContain(nextId);
    expect(nextId).not.toBe(id);
  });

  test("an incorrect keypress prompts retry and keeps the same question, score unchanged (FR-005)", async ({
    page,
  }) => {
    await page.goto("/game/");
    const id = await currentQuestionId(page);
    const wrongId = SAFE_IDS.find((otherId) => otherId !== id)!;

    await page.keyboard.press(KNOWN_ANSWERS[wrongId]);

    await expect(page.locator("#game-feedback")).toContainText(/try again|not quite/i);
    await expect(page.locator("#game-score")).toContainText("0");
    expect(await currentQuestionId(page)).toBe(id);

    // Now answer correctly on the same question to confirm it's still solvable.
    await page.keyboard.press(KNOWN_ANSWERS[id]);
    await expect(page.locator("#game-score")).toContainText("1");
  });

  test('selecting "New Question" skips to a different question without changing the score (FR-006)', async ({
    page,
  }) => {
    await page.goto("/game/");
    const id = await currentQuestionId(page);

    await page.locator("#new-question-btn").click();

    await expect(page.locator("#game-score")).toContainText("0");
    const afterId = await currentQuestionId(page);
    expect(SAFE_IDS).toContain(afterId);
    expect(afterId).not.toBe(id);
  });

  test("reloading the page resets the score to zero (FR-008)", async ({ page }) => {
    await page.goto("/game/");
    const id = await currentQuestionId(page);
    await page.keyboard.press(KNOWN_ANSWERS[id]);
    await expect(page.locator("#game-score")).toContainText("1");

    await page.reload();
    await expect(page.locator("#game-score")).toContainText("0");
  });

  test("the header search bar is still present on the game page (Constitution Principle IV)", async ({
    page,
  }) => {
    await page.goto("/game/");
    await expect(page.getByLabel("Search for a command")).toBeVisible();
  });

  test("celebration message names the Windows equivalent too (Constitution Principle I adaptation)", async ({
    page,
  }) => {
    await page.goto("/game/");
    const id = await currentQuestionId(page);
    await page.keyboard.press(KNOWN_ANSWERS[id]);
    await expect(page.locator("#game-feedback")).toContainText("Windows");
  });
});
