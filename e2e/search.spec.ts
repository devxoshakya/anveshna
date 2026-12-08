import { expect, test } from "@playwright/test";
import {
  chooseOption,
  mockApiResponse,
  waitForCardResults,
} from "./fixtures/app";

test.describe("search", () => {
  test("loads live default results and a deep-linked query", async ({ page }) => {
    await page.goto("/search");
    await expect(page.getByRole("combobox", { name: "Genres" })).toBeVisible();
    await waitForCardResults(page);

    await page.goto("/search?query=naruto&sort=POPULARITY_DESC");
    await expect(
      page.getByRole("heading", { name: "Naruto", exact: true, level: 6 }),
    ).toBeVisible();
  });

  test("applies a type filter, preserves the query, and clears filters", async ({
    page,
  }) => {
    await page.goto("/search?query=naruto");
    await waitForCardResults(page);

    await chooseOption(page, "Type", "Movie");
    await expect(page).toHaveURL(/format=MOVIE/);
    await expect(page).toHaveURL(/query=naruto/);
    await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page).toHaveURL(/\/search\?query=naruto&sort=POPULARITY_DESC$/);
    await expect(page.getByRole("button", { name: "Clear filters" })).toBeHidden();
  });

  test("shows no results for a nonsensical query", async ({ page }) => {
    await page.goto("/search?query=zzzz-not-an-anime&sort=POPULARITY_DESC");
    await expect(page.getByText("No Results")).toBeVisible();
  });

  test("loads another page when scrolled to the bottom", async ({ page }) => {
    await page.goto("/search");
    await waitForCardResults(page);
    const cards = page.getByRole("heading", { level: 6 });
    const initial = await cards.count();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => cards.count()).toBeGreaterThan(initial);
  });

  test("stops loading and stays usable when search fails", async ({ page }) => {
    await mockApiResponse(page, "/api/search", { message: "upstream failed" }, 500);
    await page.goto("/search");

    await expect(page.getByText("No Results")).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Type" })).toBeEnabled();
  });
});
