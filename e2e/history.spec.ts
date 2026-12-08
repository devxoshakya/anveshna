import { expect, test } from "@playwright/test";
import { chooseOption, seedHistory } from "./fixtures/app";

const seeded = [
  {
    animeId: "212888",
    animeTitle: "Overgeared",
    episodeNumber: 1,
    episodeId: "212888::ep=1",
    timestamp: 2_000,
    playback: { currentTime: 60, playbackPercentage: 4 },
  },
  {
    animeId: "20",
    animeTitle: "Naruto",
    episodeNumber: 2,
    episodeId: "20::ep=2",
    timestamp: 1_000,
    playback: { currentTime: 0, playbackPercentage: 0 },
  },
];

test.describe("history", () => {
  test("shows the empty state and links back to the catalog", async ({ page }) => {
    await page.goto("/history");

    await expect(page.getByText("No watch history found")).toBeVisible();
    await page.getByRole("button", { name: "Browse Anime" }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("renders seeded cards with progress and resume links", async ({ page }) => {
    await seedHistory(page, seeded);
    await page.goto("/history");

    await expect(page.getByRole("heading", { name: "Overgeared" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Naruto" })).toBeVisible();
    await expect(page.locator('a[href="/watch/212888?ep=1"]')).toBeVisible();
    await expect(page.locator('a[href="/watch/20?ep=2"]')).toBeVisible();

    await page.locator('a[href="/watch/20?ep=2"]').click();
    await expect(page).toHaveURL(/\/watch\/20\?ep=2/);
  });

  test("filters cards by title and shows the filtered empty state", async ({
    page,
  }) => {
    await seedHistory(page, seeded);
    await page.goto("/history");

    const filter = page.getByRole("textbox", { name: "Filter by title" });
    await filter.fill("over");
    await expect(page.getByRole("heading", { name: "Overgeared" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Naruto" })).toBeHidden();

    await filter.fill("not-an-anime");
    await expect(page.getByText("No anime found matching your search")).toBeVisible();
    await expect(page.getByText("Try searching for a different anime title")).toBeVisible();
  });

  test("sorts by title and removes one entry", async ({ page }) => {
    await seedHistory(page, seeded);
    await page.goto("/history");
    const headings = page.getByRole("heading", { level: 3 });
    await expect(headings.first()).toHaveText("Overgeared");

    await chooseOption(page, "Sort watch history", "Title A-Z");
    await expect(headings.first()).toHaveText("Naruto");

    const card = page.locator("div.group").filter({ hasText: "Overgeared" });
    await card.hover();
    await card.getByRole("button", { name: "Remove from watch history" }).click();
    await expect(page.getByRole("heading", { name: "Overgeared" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "Naruto" })).toBeVisible();
  });

  test("clears all history after confirmation", async ({ page }) => {
    await seedHistory(page, seeded);
    await page.goto("/history");

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Clear All" }).click();

    await expect(page.getByText("No watch history found")).toBeVisible();
    await expect(page.getByRole("button", { name: "Clear All" })).toBeHidden();
  });
});
