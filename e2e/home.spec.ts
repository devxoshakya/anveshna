import { expect, test } from "@playwright/test";
import { mockApiResponse, seedHistory } from "./fixtures/app";

test.describe("home", () => {
  test("loads the carousel, tabs, sidebar, and live cards", async ({ page }) => {
    await page.goto("/home");

    await expect(page.getByRole("button", { name: "WATCH NOW" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "TOP AIRING" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /UPCOMING/ })).toBeVisible();
    await expect(page.getByRole("heading", { level: 6 }).first()).toBeVisible();

    const grid = page.locator("main");
    const before = await grid.getByRole("heading", { level: 6 }).first().textContent();
    await page.getByRole("button", { name: "POPULAR" }).click();
    await expect(page.getByRole("button", { name: "POPULAR" })).toHaveAttribute(
      "data-state",
      "active",
    );
    await expect
      .poll(async () => grid.getByRole("heading", { level: 6 }).first().textContent())
      .not.toBe(before);
  });

  test("moves the carousel and opens the featured watch page", async ({
    page,
  }) => {
    await page.goto("/home");
    const heading = page.getByRole("heading", { level: 2 }).first();
    await expect(heading).toBeVisible();
    const before = await heading.textContent();

    await page.getByRole("button", { name: "Next slide" }).click();
    await expect(heading).not.toHaveText(before ?? "");

    await page.getByRole("button", { name: "WATCH NOW" }).click();
    await expect(page).toHaveURL(/\/watch\/\d+/);
  });

  test("opens a genre search from the category rail", async ({ page }) => {
    await page.goto("/home");
    await page.getByRole("button", { name: "Action", exact: true }).click();

    await expect(page).toHaveURL(/\/search\?genres=Action/);
    await expect(page.getByRole("combobox", { name: "Genres" })).toBeVisible();
  });

  test("paginates the feed", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByRole("heading", { level: 6 }).first()).toBeVisible();
    await expect(page.getByText("1 / 10")).toBeVisible();

    await page.getByRole("button", { name: "Next page" }).click();
    await expect(page.getByText("2 / 10")).toBeVisible();
    await expect(page.getByRole("button", { name: "Previous page" })).toBeEnabled();

    await page.getByRole("button", { name: "Previous page" }).click();
    await expect(page.getByText("1 / 10")).toBeVisible();
  });

  test("shows seeded continue watching history", async ({ page }) => {
    await seedHistory(page, [
      {
        animeId: "212888",
        animeTitle: "Overgeared",
        episodeNumber: 1,
        episodeId: "212888::ep=1",
        timestamp: Date.now(),
        playback: { currentTime: 60, playbackPercentage: 4 },
      },
    ]);
    await page.goto("/home");

    await expect(page.getByRole("heading", { name: "Continue Watching" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Overgeared", level: 3 }),
    ).toBeVisible();
    await expect(page.locator('a[href="/watch/212888?ep=1"]')).toBeVisible();
    await expect(page.getByText("01:00")).toBeVisible();
  });

  test("shows an error when the home feed fails", async ({ page }) => {
    await mockApiResponse(page, "/api/home", { message: "upstream failed" }, 500);
    await page.goto("/home");

    await expect(page.getByText("ERROR: An unexpected error occurred")).toBeVisible();
  });
});
