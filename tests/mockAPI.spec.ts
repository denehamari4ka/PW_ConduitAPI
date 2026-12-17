import { test, expect } from "@playwright/test";
import { request } from "http";

test.beforeEach(async ({ page }) => {
  await page.route(
    "https://conduit-api.bondaracademy.com/api/tags",
    async (route) => {
      const tags = {
        tags: ["Playwright"],
      };

      await route.fulfill({
        json: tags,
      });
    },
  );
  await page.goto("/");
});

test("shows mocked tags in the sidebar", async ({ page }) => {
  await expect(page.locator(".sidebar .tag-pill")).toContainText([
    "Playwright",
  ]);
});
