# Conduit API test plan

**API:** `https://conduit-api.bondaracademy.com/api/`
**Tool:** Playwright Test, using the `request` fixture (no browser)

## Scope

**In scope:** tags, articles, authentication, current user, comments, favorites, profiles.

**Out of scope:** UI tests, performance, security scanning. This is a shared public practice site, so don't put load on it.

## How to read the tables

- **Priority:** P1 = write first, P2 = next, P3 = extra practice.
- **Expected:** results marked ✔ were observed on the live API on 2026-12-15. Results marked **?** are assumptions: check the real response in DevTools or a first run before asserting it.

## Test cases

### 1. Public endpoints: `tests/public.spec.ts`

| ID | Request | Check | Expected | Priority |
|---|---|---|---|---|
| PUB-1 | `GET tags` | `tags` is a non-empty array of strings | 200 ✔ | P1 |
| PUB-2 | `GET articles?limit=5&offset=0` | At most 5 articles; `articlesCount` is a number | 200 ✔ | P1 |
| PUB-3 | `GET articles/{slug}`, slug taken from the list | Returned slug matches the requested one | 200 ✔ | P1 |
| PUB-4 | `GET articles?tag=Test` | Every article has `Test` in `tagList` | 200 ✔ (check tags ?) | P2 |
| PUB-5 | `GET articles?tag={unknown}` | Empty `articles`, `articlesCount` is 0 | 200 ✔ | P2 |
| PUB-6 | `GET articles?limit=1&offset=1000` | Empty `articles`, `articlesCount` above 0 | 200 ✔ | P2 |
| PUB-7 | `GET articles/{unknown slug}` | `errors.article` is `["not found"]` | 404 ✔ | P2 |
| PUB-8 | `GET articles/{slug}/comments` | `comments` is an array | 200 ✔ | P3 |
| PUB-9 | `GET profiles/{unknown user}` | Not found | 404 ✔ | P3 |

### 2. Authentication: `tests/auth.spec.ts`

| ID | Request | Check | Expected | Priority |
|---|---|---|---|---|
| AUTH-1 | `POST users/login`, valid credentials | `user.token` is a non-empty string; email matches | 200 ? | P1 |
| AUTH-2 | `POST users/login`, wrong credentials | `errors["email or password"]` is `["is invalid"]` | 403 ✔ | P1 |
| AUTH-3 | `POST users/login`, empty email | `errors.email` is `["can't be blank"]` | 422 ✔ | P2 |
| AUTH-4 | `POST users/login`, empty password | `errors.password` is `["can't be blank"]` | 422 ✔ | P2 |
| AUTH-5 | `GET user`, valid token | Returns the logged-in user | 200 ? | P1 |
| AUTH-6 | `GET user`, no token | `missing authorization credentials` | 401 ✔ | P1 |
| AUTH-7 | `GET user`, invalid token | Rejected | 401 ✔ | P2 |
| AUTH-8 | `POST users`, all fields empty | Errors for email, username and password | 422 ✔ | P2 |

Successful registration isn't automated: each run would leave another account on the shared site.

### 3. Articles: `tests/articles.spec.ts`

All need a token unless noted.

| ID | Request | Check | Expected | Priority |
|---|---|---|---|---|
| ART-1 | `POST articles` | Response matches the data sent; `GET` by slug finds it | 201 ? | P1 |
| ART-2 | `PUT articles/{slug}` | Changed fields are updated. The slug may change with the title, so use the returned one | 200 ? | P1 |
| ART-3 | `DELETE articles/{slug}` | A following `GET` returns 404 | 204 ? | P1 |
| ART-4 | `POST articles`, no token | Rejected | 401 ✔ | P1 |
| ART-5 | `DELETE articles/{slug}`, no token | Rejected. Use an unknown slug or your own article | 401 ✔ | P2 |
| ART-6 | `POST articles`, empty title | Validation error | 422 ? | P2 |
| ART-7 | `POST articles`, title already used | Find out what happens, then assert it | ? | P3 |
| ART-8 | `GET articles/feed`, no token | Rejected | 401 ✔ | P3 |

### 4. Comments, favorites and follows: `tests/social.spec.ts`

Use an article created by the test.

| ID | Request | Check | Expected | Priority |
|---|---|---|---|---|
| SOC-1 | `POST articles/{slug}/comments` | Comment appears in the comments list | 200 ? | P2 |
| SOC-2 | `DELETE articles/{slug}/comments/{id}` | Comment is gone from the list | 200 ? | P2 |
| SOC-3 | `POST`, then `DELETE articles/{slug}/favorite` | `favorited` and `favoritesCount` change, then return | 200 ? | P2 |
| SOC-4 | `POST`, then `DELETE profiles/{username}/follow` | `following` changes, then returns | 200 ? | P3 |

## Test data rules

1. Use one dedicated practice account. Keep its credentials in `.env`, and add `.env` to `.gitignore`.
2. Give articles unique titles, for example `` `PW article ${Date.now()}-${test.info().workerIndex}` ``.
3. Each test creates its own data and doesn't depend on another test or on run order.
4. Delete created articles in `afterEach` or a fixture, so cleanup happens even when a test fails.
5. Don't assert exact totals such as `articlesCount === 10`: other people use this site too.

## Order of work

1. Set `baseURL` in the config and write the P1 public tests.
2. Write the P1 auth tests (AUTH-1, 2, 5, 6), then move login into a fixture.
3. Write ART-1 to ART-4, with cleanup.
4. Add the P2 tests, then P3.
5. Run everything in CI, with credentials stored as GitHub secrets.

## Done when

- All P1 and P2 tests pass three times in a row with parallel workers.
- Every **?** has been replaced with observed behavior.
- No test articles are left behind after a run.
