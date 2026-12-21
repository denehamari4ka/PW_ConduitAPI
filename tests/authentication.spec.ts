import { test, expect } from "@playwright/test";
import { invalidLogins, InvalidTokens } from "../test-data/loginData";

test("Login with valid data", async ({ request }) => {
  const loginResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/users/login",
    {
      data: {
        user: {
          email: process.env.CONDUIT_EMAIL,
          password: process.env.CONDUIT_PASSWORD,
        },
      },
    },
  );
  expect(loginResponse.status()).toEqual(200);
  const loginResponseJSON = await loginResponse.json();
  expect(loginResponseJSON.user.email).toEqual("test&123@test.com");
  expect(loginResponseJSON.user.token).toBeTruthy();
});

for (const { name, email, password, status, errors } of invalidLogins) {
  test(`Login with ${name}`, async ({ request }) => {
    const loginResponse = await request.post(
      "https://conduit-api.bondaracademy.com/api/users/login",
      {
        data: { user: { email, password } },
      },
    );
    expect(loginResponse.status()).toEqual(status);
    const loginResponseJSON = await loginResponse.json();
    expect(loginResponseJSON.errors).toEqual(errors);
  });
}

test("Get a user with valid token", async ({ request }) => {
  const getUser = await request.get(
    "https://conduit-api.bondaracademy.com/api/user",

    {
      headers: {
        Authorization: `Token ${process.env.CONDUIT_TOKEN}`,
      },
    },
  );
  expect(getUser.status()).toEqual(200);
  const getUserJSON = await getUser.json();
  expect(getUserJSON.user.email).toEqual(process.env.CONDUIT_EMAIL);
  expect(getUserJSON.user.token).toBeTruthy();
});

for (const { name, authorization, status, message } of InvalidTokens) {
  test(`Get a user with ${name}`, async ({ request }) => {
    const getUser = await request.get(
      "https://conduit-api.bondaracademy.com/api/user",

      {
        headers: {
          Authorization: authorization,
        },
      },
    );
    expect(getUser.status()).toEqual(status);
    const getUserJSON = await getUser.json();
    expect(getUserJSON.message).toEqual(message);
  });
}
