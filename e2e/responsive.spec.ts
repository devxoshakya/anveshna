import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow } from "./fixtures/app";

test.describe("responsive and accessibility basics", () => {
  test("key routes fit the mobile viewport", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Mobile-only layout check");

    for (const path of [
      "/home",
      "/search",
      "/trending",
      "/history",
      "/chat",
      "/watch/212888?ep=1",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("link", { name: "Home", exact: true })).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });

  test("mobile chat stays usable with the dock visible", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Mobile-only layout check");

    await page.goto("/chat");
    await expect(page.getByRole("heading", { name: "Introducing Pippo AI" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Chat mode" })).toBeVisible();
    await expect(page.getByRole("link", { name: "History", exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("critical pages expose main landmarks, headings, and image alt text", async ({
    page,
  }) => {
    for (const path of ["/home", "/search", "/trending", "/history"]) {
      await page.goto(path);
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("heading").first()).toBeVisible();
      await expect(page.locator("img:not([alt])")).toHaveCount(0);
    }
  });

  test.fixme("watch hub exposes exactly one main landmark", async ({ page }) => {
    await page.goto("/watch");
    await expect(page.getByRole("main")).toHaveCount(1);
  });
});
