# Conduit API test plan

**API:** `https://conduit-api.bondaracademy.com/api/`
**Tool:** Playwright Test. API tests use the `request` fixture (no browser); the mocked UI test runs in Chromium.

## Scope

**In scope:** tags, articles, authentication, current user, comments, favorites, profiles, and one UI test with a mocked API response.

**Out of scope:** other UI tests, performance, security scanning. This is a shared public practice site, so don't put load on it.


## How to read the tables

- **Priority:** P1 = most important, P2 = next, P3 = extra practice.
- **Expected:** ✔ = observed on the live API. **?** = assumption: check the real response before asserting it.
- **Status:** Done = the test covers the check. Partial = a test exists but misses part of the check (see [Gaps](#gaps-in-existing-tests)). Manual = a test exists but is skipped unless you turn it on. To do = no test yet.

## Test cases

### 1. Public endpoints: `tests/public.spec.ts`

PUB-1 is currently in `tests/social.spec.ts`, and PUB-2 is in `tests/articles.spec.ts`.

| ID | Request | Check | Expected | Priority | Status |
|---|---|---|---|---|---|
| PUB-1 | `GET tags` | First tag is `Test` | 200 ✔ | P1 | Done |
| PUB-2 | `GET articles` | `articles` is a non-empty list; `articlesCount` is a number | 200 ✔ | P1 | Partial |
| PUB-3 | `GET articles/{slug}`, slug taken from the list | Returned slug matches the requested one | 200 ✔ | P1 | To do |
| PUB-4 | `GET articles?tag=Test` | Every article has `Test` in `tagList` | 200 ✔ (check tags ?) | P2 | To do |
| PUB-5 | `GET articles?tag={unknown}` | Empty `articles`, `articlesCount` is 0 | 200 ✔ | P2 | To do |
| PUB-6 | `GET articles?limit=1&offset=1000` | Empty `articles`, `articlesCount` above 0 | 200 ✔ | P2 | To do |
| PUB-7 | `GET articles/{unknown slug}` | `errors.article` is `["not found"]` | 404 ✔ | P2 | To do |
| PUB-8 | `GET articles/{slug}/comments` | `comments` is an array | 200 ✔ | P3 | To do |
| PUB-9 | `GET profiles/{unknown user}` | Not found | 404 ✔ | P3 | To do |
| PUB-10 | `GET articles?limit=5&offset=5` | Returns articles 6-10 of the full list, in the same order | 200 ✔ | P1 | Done |

### 2. Authentication: `tests/authentication.spec.ts`

AUTH-2, 3, 4 and 9 are one data-driven test using `invalidLogins`. AUTH-6 and 7 are another, using `InvalidTokens`. Both data sets are in `test-data/loginData.ts`. AUTH-8, 10, 11 and 12 are a third, using `invalidRegistrations` in `test-data/registrationData.ts`.

| ID | Request | Check | Expected | Priority | Status |
|---|---|---|---|---|---|
| AUTH-1 | `POST users/login`, valid credentials | `user.token` is not empty; email matches | 200 ✔ | P1 | Done |
| AUTH-2 | `POST users/login`, wrong credentials | `errors["email or password"]` is `["is invalid"]` | 403 ✔ | P1 | Done |
| AUTH-3 | `POST users/login`, empty email | `errors.email` is `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-4 | `POST users/login`, empty password | `errors.password` is `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-5 | `GET user`, valid token | Email matches the logged-in user; `user.token` is not empty (it differs from the token sent) | 200 ✔ | P1 | Done |
| AUTH-6 | `GET user`, no token | `message` is `missing authorization credentials` | 401 ✔ | P1 | Done |
| AUTH-7 | `GET user`, invalid token | `message` is `missing authorization credentials` | 401 ✔ | P2 | Partial |
| AUTH-8 | `POST users`, all fields empty | `errors.email`, `errors.username` and `errors.password` are each `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-9 | `POST users/login`, empty email and password | Only `errors.email` is returned: `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-10 | `POST users`, empty email | Only `errors.email` is returned: `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-11 | `POST users`, empty username | Only `errors.username` is returned: `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-12 | `POST users`, empty password | Only `errors.password` is returned: `["can't be blank"]` | 422 ✔ | P2 | Done |
| AUTH-13 | `POST users`, email already used | Only `errors.email` is returned: `["has already been taken"]` | 422 ✔ | P2 | Done |
| AUTH-14 | `POST users`, valid data | Email and username match; `user.token` is not empty | 201 ? | P3 | Manual |

AUTH-14 is skipped by default, because each run leaves another account on the shared site. To run it, set the `RUN_REGISTRATION` environment variable to `1`.

### 3. Articles: `tests/articles.spec.ts`

All need a token unless noted.

| ID | Request | Check | Expected | Priority | Status |
|---|---|---|---|---|---|
| ART-1 | `POST articles` | Response has the title sent; `GET` by slug finds the article | 201 ✔ | P1 | Partial |
| ART-2 | `PUT articles/{slug}` | Title is updated. The slug changes with the title, so clean up using the returned one | 200 ✔ | P1 | Done |
| ART-3 | `DELETE articles/{slug}` | A following `GET` returns 404 | 204 ✔ | P1 | Partial |
| ART-4 | `POST articles`, no token | `message` is `missing authorization credentials` | 401 ✔ | P1 | Done |
| ART-5 | `DELETE articles/{slug}`, no token | Rejected. The test uses its own article | 401 ✔ | P2 | Done |
| ART-6 | `POST articles`, empty title | `errors.title` is `["can't be blank"]` | 422 ✔ | P2 | Done |
| ART-7 | `POST articles`, title already used | First `errors.title` message is `must be unique` | 422 ✔ | P3 | Done |
| ART-8 | `GET articles/feed`, no token | `message` is `missing authorization credentials` | 401 ✔ | P3 | Done |

### 4. Comments, favorites and follows: `tests/social.spec.ts`

Use an article created by the test.

| ID | Request | Check | Expected | Priority | Status |
|---|---|---|---|---|---|
| SOC-1 | `POST articles/{slug}/comments` | Comment appears in the comments list | 200 ? | P2 | To do |
| SOC-2 | `DELETE articles/{slug}/comments/{id}` | Comment is gone from the list | 200 ? | P2 | To do |
| SOC-3 | `POST`, then `DELETE articles/{slug}/favorite` | `favorited` and `favoritesCount` change, then return | 200 ? | P2 | To do |
| SOC-4 | `POST`, then `DELETE profiles/{username}/follow` | `following` changes, then returns | 200 ? | P3 | To do |

### 5. Mocked UI: `tests/mockAPI.spec.ts`

| ID | Scenario | Check | Priority | Status |
|---|---|---|---|---|
| UI-1 | Open the home page with `GET tags` mocked to return `["Playwright"]` | The sidebar shows the `Playwright` tag | P3 | Done |

## Gaps in existing tests

| ID | Gap | Fix |
|---|---|---|
| AUTH-7 | The invalid-token case has `authorization: ""` in `loginData.ts`, so it repeats AUTH-6 | Use a wrong value, such as `"Token invalid"` |
| PUB-2 | Asserts `articlesCount` is exactly 10, which can change on a shared site | Check that `articles` is not empty and `articlesCount` is a number |
| ART-1 | Checks only the `POST` response | Add a `GET` by slug and compare the title |
| ART-3 | Checks only the 204 status | Add a `GET` by slug and expect 404 |

## Test data rules

1. Use one dedicated practice account. Keep `CONDUIT_TOKEN`, `CONDUIT_EMAIL` and `CONDUIT_PASSWORD` in `.env` locally and in GitHub secrets for CI. Never commit them.
2. Keep non-secret test data, such as invalid logins and expected errors, in `test-data/`.
3. Give articles unique titles. `Date.now()` can repeat when tests run in parallel; `crypto.randomUUID()` is safer.
4. Each test creates its own data and doesn't depend on another test or on run order.
5. Delete created articles in `afterEach` or a fixture, so cleanup happens even when a test fails. Today, cleanup is the last step of each test, so a failed test leaves its article behind.
6. Don't assert exact totals such as `articlesCount === 10`: other people use this site too.

## Next steps

1. Close the four gaps above.
2. Add `CONDUIT_EMAIL` and `CONDUIT_PASSWORD` to the GitHub secrets and to `env` in `playwright.yml`. AUTH-1, AUTH-5 and AUTH-13 need them in CI.
3. Write PUB-3, the last P1 test.
4. Move article cleanup into `afterEach`.
5. Write the remaining P2 tests: PUB-4 to PUB-7, and SOC-1 to SOC-3.
6. Write the P3 tests: PUB-8, PUB-9 and SOC-4. Run AUTH-14 once to confirm its status code.
7. Replace the saved token with a login at the start of each run, so an expired token can't break the tests.

## Done when

- All P1 and P2 tests pass three times in a row with parallel workers, and pass in CI.
- No case is marked Partial, and every **?** has been replaced with observed behavior.
- No test articles are left behind after a run.
