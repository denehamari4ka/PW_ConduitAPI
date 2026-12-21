# Conduit API tests

[![Playwright Tests](https://github.com/denehamari4ka/PW_ConduitAPI/actions/workflows/playwright.yml/badge.svg)](https://github.com/denehamari4ka/PW_ConduitAPI/actions/workflows/playwright.yml)

Automated API tests for [Conduit](https://conduit.bondaracademy.com/), a practice blogging site, written with [Playwright Test](https://playwright.dev/) and TypeScript.

The tests cover articles, login, registration, the current user and tags. One UI test checks the home page with a mocked API response. [TEST_PLAN.md](TEST_PLAN.md) lists every test case and its status.

## Setup

You need a current LTS version of [Node.js](https://nodejs.org/) and a Conduit account used only for testing.

1. Install the dependencies and the browser:

   ```
   npm ci
   npx playwright install chromium
   ```

2. Create a `.env` file in the project root:

   ```
   CONDUIT_EMAIL="your-test-account@example.com"
   CONDUIT_PASSWORD="your-password"
   CONDUIT_TOKEN=your-token
   ```

   To get the token, sign in on the Conduit site and copy the `jwtToken` value from Local Storage in your browser's DevTools. It must belong to the same account as the email. Tokens expire after about 60 days; when tests that need a token start failing with `401`, replace it.

`.env` is ignored by git. Never commit it.

## Running the tests

| Command | What it does |
|---|---|
| `npx playwright test` | Runs all tests |
| `npx playwright test tests/articles.spec.ts` | Runs one file |
| `npx playwright test -g "Create an Article"` | Runs tests whose name matches the text |
| `npx playwright show-report` | Opens the HTML report of the last run |

For a failed test, the report includes a trace with each API request and response.

"Register with valid data" is skipped by default, because every run creates an account that can't be deleted. To run it, set the `RUN_REGISTRATION` environment variable to `1`.

## Project structure

| Path | Contents |
|---|---|
| `tests/articles.spec.ts` | Creating, updating, deleting and listing articles |
| `tests/authentication.spec.ts` | Login, registration and current user |
| `tests/public.spec.ts` | Article list pagination |
| `tests/social.spec.ts` | Tags; comments, favorites and follows are planned |
| `tests/mockAPI.spec.ts` | UI test with a mocked tags response |
| `test-data/` | Inputs and expected errors for the data-driven tests |
| `playwright.config.ts` | Playwright settings |

## Continuous integration

GitHub Actions runs all tests on every push and pull request to `main` or `master`. It needs three repository secrets, added under **Settings → Secrets and variables → Actions**: `CONDUIT_EMAIL`, `CONDUIT_PASSWORD` and `CONDUIT_TOKEN`. Enter the values without quotes.

To see the report of a run, download `playwright-report` from the **Artifacts** section of the run's page, unzip it, and run `npx playwright show-report <folder>`.
