// Unique values, so only the empty field causes an error
const username = `pw${Date.now()}`;
const email = `${username}@test.com`;
const password = "Test12345";

export const invalidRegistrations = [
  {
    name: "all fields empty",
    user: { email: "", username: "", password: "" },
    errors: {
      email: ["can't be blank"],
      username: ["can't be blank"],
      password: ["can't be blank"],
    },
  },
  {
    name: "empty email",
    user: { email: "", username, password },
    errors: { email: ["can't be blank"] },
  },
  {
    name: "empty username",
    user: { email, username: "", password },
    errors: { username: ["can't be blank"] },
  },
  {
    name: "empty password",
    user: { email, username, password: "" },
    errors: { password: ["can't be blank"] },
  },
];
