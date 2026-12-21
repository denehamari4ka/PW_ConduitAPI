export const invalidLogins = [
  {
    name: "empty email",
    email: "",
    password: "invalid",
    status: 422,
    errors: { email: ["can't be blank"] },
  },
  {
    name: "empty password",
    email: "invalid@test.com",
    password: "",
    status: 422,
    errors: { password: ["can't be blank"] },
  },
  {
    name: "empty email and password",
    email: "",
    password: "",
    status: 422,
    errors: { email: ["can't be blank"] },
  },
  {
    name: "wrong credentials",
    email: "invalid@test.com",
    password: "invalid",
    status: 403,
    errors: { "email or password": ["is invalid"] },
  },
];

export const InvalidTokens = [
  {
    name: "no token",
    authorization: "",
    status: 401,
    message: "missing authorization credentials",
  },
  {
    name: "invalid token",
    authorization: "Token invalid",
    status: 401,
    message: "missing authorization credentials",
  },
];
