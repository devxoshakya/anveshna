import { expect, test } from "@playwright/test";

test("falls back to the iframe server when every stream provider fails", async ({
  page,
}) => {
  await page.route(/\/api\/data\?url=.*streams/, (route) =>
    route.fulfill({
      status: 502,
      contentType: "application/json",
      body: JSON.stringify({ message: "upstream unavailable" }),
    }),
  );

  await page.goto("/watch/212888?ep=1");

  await expect(
    page.locator('iframe[title="Overgeared - Episode 1"]'),
  ).toBeVisible();
});
