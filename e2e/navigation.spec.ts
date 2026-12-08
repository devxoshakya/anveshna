import { expect, test } from "@playwright/test";
import {
  expectNoHorizontalOverflow,
  openLandingPalette,
  openNavbarSearch,
} from "./fixtures/app";

test.describe("landing and global navigation", () => {
  test("opens the app from the landing hero and nav", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /Anime, held in a quieter light/ }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Open app" }).click();
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole("button", { name: "WATCH NOW" })).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: "Start watching" }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("opens, filters, and closes the command palette", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Anime, held in a quieter light/ }),
    ).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 200));
    await openLandingPalette(page);
    const dialog = page.getByRole("dialog", { name: "Search Anveshna" });
    await expect(dialog).toBeVisible();

    const input = dialog.getByRole("textbox", {
      name: "Search a title, a studio, or a feeling",
    });
    await input.fill("Home");
    await expect(
      dialog.getByRole("button", { name: /^Home/ }),
    ).toBeVisible();

    await input.press("Escape");
    await expect(dialog).toBeHidden();

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole("textbox", { name: "Search a title, a studio, or a feeling" })
      .fill("Home");
    await dialog
      .getByRole("textbox", { name: "Search a title, a studio, or a feeling" })
      .press("ArrowDown");
    await dialog
      .getByRole("textbox", { name: "Search a title, a studio, or a feeling" })
      .press("Enter");
    await expect(page).toHaveURL(/\/home$/);
  });

  test("routes unmatched palette queries to Pippo", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Anime, held in a quieter light/ }),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 200));
    await openLandingPalette(page);

    const dialog = page.getByRole("dialog", { name: "Search Anveshna" });
    await dialog
      .getByRole("textbox", { name: "Search a title, a studio, or a feeling" })
      .fill("zzzz-not-an-anime");
    await dialog
      .getByRole("button", { name: /^Ask Pippo about/ })
      .click();

    await expect(page).toHaveURL(/\/chat$/);
    await expect(page.getByRole("heading", { name: "Introducing Pippo AI" })).toBeVisible();
  });

  test("navigates every main app route from the dock", async ({ page }) => {
    await page.goto("/home");
    const routes = [
      { link: "Chat", url: "/chat", heading: "Introducing Pippo AI" },
      { link: "Trending", url: "/trending", control: "Winter" },
      { link: "Search", url: "/search", result: true },
      { link: "History", url: "/history", heading: "Watch History" },
      { link: "Home", url: "/home", watch: true },
    ];

    for (const route of routes) {
      const link = page.getByRole("link", { name: route.link, exact: true });
      await link.focus();
      await link.press("Enter");
      await expect(page).toHaveURL(new RegExp(`${route.url.replace("/", "\\/")}`));
      if ("heading" in route && route.heading) {
        await expect(
          page.getByRole("heading", { name: route.heading }).first(),
        ).toBeVisible();
      }
      if ("control" in route && route.control) {
        await expect(
          page.getByRole("button", { name: route.control, exact: true }),
        ).toBeVisible();
      }
      if ("watch" in route && route.watch) {
        await expect(
          page.getByRole("button", { name: "WATCH NOW" }),
        ).toBeVisible();
      }
      if ("result" in route && route.result) {
        await expect(page.getByRole("combobox", { name: "Genres" })).toBeVisible();
      }
    }
  });

  test("keeps history across browser back and forward", async ({ page }) => {
    await page.goto("/home");
    await page.getByRole("link", { name: "Trending", exact: true }).click();
    await expect(page).toHaveURL(/\/trending$/);

    await page.getByRole("link", { name: "History", exact: true }).click();
    await expect(page).toHaveURL(/\/history$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/trending$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/history$/);
  });

  test("renders static content pages and the not-found page", async ({ page }) => {
    const pages = [
      { path: "/about", heading: "About Anveshna" },
      { path: "/privacy-policy", heading: "Privacy Policy" },
      { path: "/dmca-policy", heading: "DMCA Policy" },
      { path: "/watch", heading: "Watch anime on Anveshna." },
    ];

    for (const entry of pages) {
      await page.goto(entry.path);
      await expect(
        page.getByRole("heading", { name: entry.heading, exact: true }),
      ).toBeVisible();
    }

    await page.goto("/definitely-not-a-route");
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to home" }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("persists the theme toggle across reloads", async ({ page }) => {
    await page.goto("/home");
    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);

    await page.getByRole("button", { name: "Toggle theme" }).click();
    await expect(html).toHaveClass(/light/);

    await page.reload();
    await expect(html).toHaveClass(/light/);
  });

  test("searches from the navbar preview and submits all results", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/home");
    const search = await openNavbarSearch(page);

    await search.fill("naruto");
    const listbox = page.getByRole("listbox", { name: "Search results" });
    await expect(listbox).toBeVisible();
    await expect(listbox.getByRole("option").first()).toBeVisible();
    await listbox.getByRole("option").first().click();
    await expect(page).toHaveURL(/\/watch\/\d+/);

    if (isMobile) return;

    const desktopSearch = await openNavbarSearch(page);
    await desktopSearch.fill("naruto");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/\/search\?query=naruto/);
    await expect(page.getByRole("combobox", { name: "Genres" })).toBeVisible();
  });

  test("supports keyboard selection, clear, and shuffle in search", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Desktop navbar actions only");
    await page.goto("/home");
    const search = await openNavbarSearch(page);

    await search.fill("naruto");
    await expect(page.getByRole("listbox", { name: "Search results" })).toBeVisible();
    await expect(page.getByRole("option").first()).toBeVisible();
    await search.press("ArrowDown");
    await expect(page.getByRole("option").first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await search.press("Enter");
    await expect(page).toHaveURL(/\/watch\/\d+/);

    await page.getByRole("combobox", { name: "Search anime" }).fill("naruto");
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(page.getByRole("combobox", { name: "Search anime" })).toHaveValue("");
    await expect(page.getByRole("listbox", { name: "Search results" })).toBeHidden();

    await page.getByRole("button", { name: "Shuffle to a random anime" }).click();
    await expect(page).toHaveURL(/\/watch\/[^?]+/);
  });

  test("mobile search panel submits without horizontal overflow", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Mobile-only navigation");
    await page.goto("/home");
    await expectNoHorizontalOverflow(page);

    const search = await openNavbarSearch(page);
    await search.fill("naruto");
    await search.press("Enter");

    await expect(page).toHaveURL(/\/search\?query=naruto/);
    await expect(page.getByRole("combobox", { name: "Genres" })).toBeVisible();
  });
});
