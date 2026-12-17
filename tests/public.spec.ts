import { test, expect } from "@playwright/test";
import { request } from "http";

test("Get Articles with offset", async ({ request }) => {
  // 1. Get the first 10 articles to know the expected order
  const allArticlesResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles",
    {
      params: { limit: 10, offset: 0 },
    },
  );
  expect(allArticlesResponse.status()).toEqual(200);
  const allArticlesResponseJSON = await allArticlesResponse.json();
  const allSlugs = allArticlesResponseJSON.articles.map(
    (article: { slug: string }) => article.slug,
  );

  // 2. Skip the first 5 articles and take the next 5
  const offsetArticlesResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles",
    {
      params: { limit: 5, offset: 5 },
    },
  );
  expect(offsetArticlesResponse.status()).toEqual(200);
  const offsetArticlesResponseJSON = await offsetArticlesResponse.json();
  const offsetSlugs = offsetArticlesResponseJSON.articles.map(
    (article: { slug: string }) => article.slug,
  );

  // 3. They must be articles 6-10 of the full list
  expect(offsetSlugs).toEqual(allSlugs.slice(5, 10));
});
