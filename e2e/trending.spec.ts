import { expect, test } from "@playwright/test";
import { chooseOption, mockApiResponse } from "./fixtures/app";

test.describe("trending", () => {
  test("loads the current season and changes season and year", async ({
    page,
  }) => {
    await page.goto("/trending");

    const heading = page
      .getByRole("heading", { level: 2 })
      .filter({ hasText: /\d{4}/ })
      .first();
    await expect(heading).toBeVisible();
    await expect(
      page
        .getByRole("heading", { level: 2 })
        .filter({ hasNotText: /Trending Anime from/ })
        .first(),
    ).toBeVisible();

    await page.getByRole("button", { name: "Winter", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Winter", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(heading).toContainText("Winter");

    await chooseOption(page, "Select year", "2025");
    await expect(heading).toContainText("2025");
    await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });

  test("moves to the next and previous feed pages", async ({ page }) => {
    await page.goto("/trending");
    const cards = page.getByRole("heading", { level: 2 }).filter({
      hasNotText: /Trending Anime from/,
    });
    await expect(cards.first()).toBeVisible();
    const before = await cards.first().textContent();

    await page.getByRole("button", { name: "Next page" }).click();
    await expect
      .poll(async () =>
        cards.first().textContent().catch(() => null),
      )
      .not.toBe(before);
    await expect(page.getByRole("button", { name: "Previous page" })).toBeEnabled();

    await page.getByRole("button", { name: "Previous page" }).click();
    await expect
      .poll(async () => cards.first().textContent().catch(() => null))
      .toBe(before);
  });

  test("shows the empty state for a season with no titles", async ({ page }) => {
    await mockApiResponse(
      page,
      "/api/trending",
      {
        data: [],
        pagination: {
          page: 1,
          perPage: 21,
          hasNextPage: false,
          lastPage: 1,
          total: 0,
        },
      },
      200,
    );
    await page.goto("/trending");

    await expect(page.getByText(/No anime found for/)).toBeVisible();
    await expect(page.getByText("Try selecting a different season or year.")).toBeVisible();
  });
});
