import { test, expect } from "@playwright/test";
import { request } from "http";

test("Get an Articles", async ({ request }) => {
  const getArticleResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles",
  );
  const getArtickleResponseJSON = await getArticleResponse.json();
  console.log(getArtickleResponseJSON);
  expect(getArticleResponse.status()).toEqual(200);
  expect(getArtickleResponseJSON.articles.length).toBeGreaterThan(0);
  expect(typeof getArtickleResponseJSON.articlesCount).toEqual("number");
});

test("Create an Article with Token", async ({ request }) => {
  const title = `Article ${Date.now()}`;

  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: title,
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
  expect(newArticleResponseJSON.article.title).toEqual(title);

  // Check that the article was really saved
  const slug = newArticleResponseJSON.article.slug;
  const getResponse = await request.get(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
  );
  expect(getResponse.status()).toEqual(200);
  const getResponseJSON = await getResponse.json();
  expect(getResponseJSON.article.title).toEqual(title);

  // Clean up: delete the article this test created
  await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
});

test("Update an Article with Token", async ({ request }) => {
  // 1. Create an article to update
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: `Article ${Date.now()}`,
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
  const slug = newArticleResponseJSON.article.slug;

  // 2. Update it using its slug
  const newTitle = `Updated Article ${Date.now()}`;
  const updateArticleResponse = await request.put(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
    {
      data: {
        article: {
          title: newTitle,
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
  const updateArticleResponseJSON = await updateArticleResponse.json();
  expect(updateArticleResponse.status()).toEqual(200);
  expect(updateArticleResponseJSON.article.title).toEqual(newTitle);

  // 3. Clean up: a new title gives a new slug, so delete by the new one
  const newSlug = updateArticleResponseJSON.article.slug;
  await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${newSlug}`,
    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
});

test("Delete an Article with Token", async ({ request }) => {
  // 1. Create an article to delete
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: `Article ${Date.now()}`,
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
  const slug = newArticleResponseJSON.article.slug;

  // 2. Delete it using its slug
  const deleteArticleResponse = await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
  expect(deleteArticleResponse.status()).toEqual(204);

  // 3. Check that the article is really gone
  const getResponse = await request.get(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
  );
  expect(getResponse.status()).toEqual(404);
});

test("Create an Article without Token", async ({ request }) => {
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: `Article ${Date.now()}`,
          description: "new",
          body: "new",
          tagList: ["new"],
        },
      },
    },
  );
  const newArticleResponseJSON = await newArticleResponse.json();
  expect(newArticleResponse.status()).toEqual(401);
  console.log(newArticleResponseJSON);
  expect(newArticleResponseJSON.message).toEqual(
    "missing authorization credentials",
  );
});

test("Delete an Article without Token", async ({ request }) => {
  // 1. Create an article (with token)
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: `Article ${Date.now()}`,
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
  const slug = newArticleResponseJSON.article.slug;

  // 2. Try to delete it without a token
  const deleteArticleResponse = await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
  );
  expect(deleteArticleResponse.status()).toEqual(401);

  // 3. Clean up with the token
  await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
});

test("Create an Article with empty name", async ({ request }) => {
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: "",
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
  expect(newArticleResponse.status()).toEqual(422);
  expect(newArticleResponseJSON.errors.title).toEqual(["can't be blank"]);
});

test("Create an Article with already used name", async ({ request }) => {
  const title = `Article ${Date.now()}`;

  // 1. Create an article with this title
  const firstArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: title,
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
  const firstArticleResponseJSON = await firstArticleResponse.json();
  expect(firstArticleResponse.status()).toEqual(201);
  const slug = firstArticleResponseJSON.article.slug;

  // 2. Try to create another article with the same title
  const newArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles/",
    {
      data: {
        article: {
          title: title,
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
  expect(newArticleResponse.status()).toEqual(422);
  expect(newArticleResponseJSON.errors.title[0]).toEqual("must be unique");

  // 3. Clean up the first article
  await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slug}`,
    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
});

test("Get an Feed Articles without Token", async ({ request }) => {
  const getArticleResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles/feed",
  );
  const getArtickleResponseJSON = await getArticleResponse.json();
  console.log(getArtickleResponseJSON);
  expect(getArticleResponse.status()).toEqual(401);
  expect(getArtickleResponseJSON.message).toEqual(
    "missing authorization credentials",
  );
});
