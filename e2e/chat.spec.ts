import { expect, test } from "@playwright/test";
import { ONE_PIXEL_PNG } from "./fixtures/app";

const recommendation = {
  success: true,
  recommendation: [
    {
      id: 154587,
      malId: 52991,
      title: {
        romaji: "Sousou no Frieren",
        english: "Frieren: Beyond Journey's End",
        native: "葬送のフリーレン",
        userPreferred: "Frieren: Beyond Journey's End",
      },
      status: "FINISHED",
      episodes: 28,
      image: "/placeholder-anime.jpg",
      imageHash: "",
      cover: "/placeholder-anime.jpg",
      coverHash: "",
      rating: 90,
      type: "TV",
      releaseDate: "2023-09-29",
      seasonYear: 2023,
      startDate: { year: 2023 },
    },
  ],
};

test.describe("chat", () => {
  test("switches modes and enforces the image requirement", async ({ page }) => {
    await page.goto("/chat");
    await expect(page.getByRole("heading", { name: "Introducing Pippo AI" })).toBeVisible();

    const composer = page.getByRole("textbox", {
      name: "Upload an image to identify anime...",
    });
    await composer.fill("who is this?");
    await expect(page.getByText("Search mode requires an image.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send message" })).toBeDisabled();

    await page.getByLabel("Chat mode").click();
    await expect(
      page.getByRole("textbox", { name: "Chat with Pippo AI..." }),
    ).toBeVisible();
    await expect(page.getByText("Search mode requires an image.")).toBeHidden();
    await expect(page.getByRole("button", { name: "Send message" })).toBeEnabled();

    await page.getByLabel("Recommendation mode").click();
    await expect(
      page.getByRole("textbox", { name: "Ask for anime recommendations..." }),
    ).toBeVisible();
    await expect(page.getByText("Recommendation mode:")).toBeVisible();
    await expect(page.getByRole("button", { name: "Upload image" })).toBeDisabled();
  });

  test("streams a chat response and disables send while waiting", async ({
    page,
  }) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/generate", async (route) => {
      await gate;
      await route.fulfill({
        status: 200,
        contentType: "text/plain",
        body: "Pippo recommends Frieren.",
      });
    });

    const requestPromise = page.waitForRequest((request) =>
      request.url().endsWith("/generate"),
    );
    await page.goto("/chat");
    await page.getByRole("button", { name: "Chat mode" }).click();
    await page
      .getByRole("textbox", { name: "Chat with Pippo AI..." })
      .fill("hello Pippo");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("hello Pippo")).toBeVisible();
    await expect(page.getByRole("button", { name: "Stop generation" })).toBeVisible();
    release();

    await expect(page.getByText("Pippo recommends Frieren.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();

    const request = await requestPromise;
    expect(request.postDataJSON()).toMatchObject({ prompt: "hello Pippo" });
    expect(request.postDataJSON().sessionId).toMatch(/^session-/);
  });

  test("renders mocked recommendations", async ({ page }) => {
    await page.route("**/recommendation", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(recommendation),
      });
    });

    await page.goto("/chat");
    await page.getByRole("button", { name: "Recommendation mode" }).click();
    await page
      .getByRole("textbox", { name: "Ask for anime recommendations..." })
      .fill("something quiet");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Anime Recommendations.")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Frieren: Beyond Journey's End" }),
    ).toBeVisible();
  });

  test("identifies an uploaded anime image", async ({ page }) => {
    await page.route("**/identify-anime", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          id: 16498,
          result: {
            anilist_id: 16498,
            anime: "Attack on Titan",
            overview: "Humanity fights giant humanoids.",
            episodes: 25,
            genres: ["Action", "Drama"],
            review: "A landmark anime.",
            confidence: "High",
          },
          media: {
            id: 16498,
            title: {
              romaji: "Shingeki no Kyojin",
              english: "Attack on Titan",
              native: "進撃の巨人",
              userPreferred: "Attack on Titan",
            },
            image: "/placeholder-anime.jpg",
            cover: "/placeholder-anime.jpg",
            type: "TV",
            status: "FINISHED",
            episodes: 25,
            rating: 85,
          },
        }),
      });
    });

    await page.goto("/chat");
    await page.locator('input[type="file"]').setInputFiles({
      name: "anime.png",
      mimeType: "image/png",
      buffer: ONE_PIXEL_PNG,
    });
    await expect(page.getByRole("button", { name: "Send message" })).toBeEnabled();
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("What anime is this?")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Attack on Titan" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(page.getByText("Humanity fights giant humanoids.")).toBeVisible();
  });

  test.fixme("shows one error when the AI stream fails", async ({ page }) => {
    await page.route("**/generate", async (route) => {
      await route.fulfill({ status: 500, body: "Internal Server Error" });
    });

    await page.goto("/chat");
    await page.getByRole("button", { name: "Chat mode" }).click();
    await page
      .getByRole("textbox", { name: "Chat with Pippo AI..." })
      .fill("this will fail");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText(/Sorry, I encountered an error/)).toHaveCount(1);
    await expect(page.getByText(/An error occurred/)).toHaveCount(0);
  });
});
