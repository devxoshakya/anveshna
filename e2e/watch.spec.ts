import { expect, test } from "@playwright/test";
import { chooseOption, mockApiResponse } from "./fixtures/app";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test.describe("watch", () => {
  test("redirects to episode one and renders metadata and episode controls", async ({
    page,
  }) => {
    await page.goto("/watch/212888");

    await expect(page).toHaveURL(/\/watch\/212888\?ep=1$/);
    await expect(page.getByRole("heading", { name: "Overgeared", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "1. Legendary Class" })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Video Player - Overgeared - Episode 1" }),
    ).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Audio" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Server (2)" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "RELATED ANIME" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "RECOMMENDED ANIME" })).toBeVisible();
  });

  test("plays a real HLS stream", async ({ page }) => {
    await page.goto("/watch/212888?ep=1");
    const video = page.locator("video");
    await expect(video).toBeVisible();
    await expect
      .poll(() => video.evaluate((element) => (element as HTMLVideoElement).readyState), {
        timeout: 30_000,
      })
      .toBeGreaterThanOrEqual(3);
    await expect
      .poll(() => video.evaluate((element) => (element as HTMLVideoElement).duration))
      .toBeGreaterThan(0);

    const player = page.getByRole("region", {
      name: "Video Player - Overgeared - Episode 1",
    });
    if (await video.evaluate((element) => (element as HTMLVideoElement).paused)) {
      await player.focus();
      await player.press("Space");
    }

    const startTime = await video.evaluate((element) => (element as HTMLVideoElement).currentTime);
    await expect
      .poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime), {
        timeout: 15_000,
      })
      .toBeGreaterThan(startTime + 0.5);
    await expect
      .poll(() => video.evaluate((element) => (element as HTMLVideoElement).error))
      .toBeNull();
  });

  test("switches episodes through the list and player controls", async ({
    page,
  }) => {
    await page.goto("/watch/212888?ep=1");

    await page.getByRole("button", { name: /^EP 2 / }).click();
    await expect(page).toHaveURL(/ep=2/);
    await expect(
      page.getByRole("heading", { name: "2. First Step Towards Being a Blacksmith" }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Video Player - Overgeared - Episode 2" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Prev", exact: true }).click();
    await expect(page).toHaveURL(/ep=1/);

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page).toHaveURL(/ep=2/);
  });

  test("filters episodes and cycles the episode layout", async ({ page }) => {
    await page.goto("/watch/212888?ep=1");

    const filter = page.getByRole("textbox", { name: "Filter episodes..." });
    await filter.fill("Blacksmith");
    await expect(page.getByRole("button", { name: /^EP 2 / })).toBeVisible();
    await expect(page.getByRole("button", { name: /^EP 1 / })).toBeHidden();

    await filter.fill("");
    await page.getByRole("button", { name: "Change episode layout" }).click();
    await expect(page.getByRole("button", { name: "2", exact: true })).toBeVisible();
  });

  test("falls back to the MegaPlay iframe on Server 2", async ({ page }) => {
    await page.goto("/watch/212888?ep=1");

    await chooseOption(page, "Server (2)", "Server 2");
    await expect(
      page.locator('iframe[title="Overgeared - Episode 1"]'),
    ).toBeVisible();
  });

  test("copies the episode URL and saves the anime to history", async ({
    page,
  }) => {
    await page.goto("/watch/212888?ep=1");
    await page.getByRole("button", { name: "Share" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    const origin = new URL(page.url()).origin;
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(`${origin}/watch/212888?ep=1`);

    await page.getByRole("link", { name: "History", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Overgeared" })).toBeVisible();
    await expect(page.locator('a[href="/watch/212888?ep=1"]')).toBeVisible();
  });

  test("shows an error when anime details fail", async ({ page }) => {
    await mockApiResponse(page, "/api/anime/212888", { message: "not found" }, 500);
    await page.goto("/watch/212888?ep=1");

    await expect(
      page.getByText("Failed to load anime information. Please try again later."),
    ).toBeVisible();
    await page.getByRole("link", { name: "Return to home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
