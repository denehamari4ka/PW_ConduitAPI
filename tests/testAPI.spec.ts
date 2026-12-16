import { test, expect } from "@playwright/test";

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

test("Get Test Tags", async ({ request }) => {
  const tagsResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/tags",
  );
  const tagsResponseJSON = await tagsResponse.json();

  expect(tagsResponse.status()).toEqual(200);
  expect(tagsResponseJSON.tags[0]).toEqual("Test");
});

test("Create an Article", async ({ request }) => {
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: "Article Title",
          description: "new",
          body: "new",
          tagList: ["new"],
        },
      },
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
  const newArticleResponseJSON = await newArticleResponse.json();
  expect(newArticleResponse.status()).toEqual(201);
  expect(newArticleResponseJSON.article.title).toEqual("Article Title");
});

test("Update an Article", async ({ request }) => {
  const updateArticleResponse = await request.put(
    "https://conduit-api.bondaracademy.com/api/articles/Article-Title-99951",
    {
      data: {
        article: {
          title: "new Article Title",
          description: "new",
          body: "new",
          tagList: ["new"],
          slug: "Article-Title-99951",
        },
      },
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
  const updateArticleResponseJSON = await updateArticleResponse.json();
  expect(updateArticleResponse.status()).toEqual(200);
  expect(updateArticleResponseJSON.article.title).toEqual("new Article Title");
});

test("Delete an Article", async ({ request }) => {
  const deleteArticleResponse = await request.delete(
    "https://conduit-api.bondaracademy.com/api/articles/new-Article-Title-99951",
    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
  expect(deleteArticleResponse.status()).toEqual(204);
});
