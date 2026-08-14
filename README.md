# Playwright Login E2E Tests

Setup follows the official Playwright Test flow.

## Install

```powershell
npm install
npx playwright install
```

This project uses TypeScript. `@types/node` and a `tsconfig.json` are included so
`process.env` resolves correctly in tests and config files.

## Run

Run the UI tests:

```powershell
npm run test:e2e
```

Run only the task API tests:

```powershell
npm run test:api
```

Useful options:

```powershell
npm run test:e2e:headed
npm run test:e2e:ui
```

## Configure

Set the required environment variables before running the relevant tests.

```powershell
$env:BASE_URL="https://your-frontend-url"
$env:LOGIN_PATH="/login"
$env:E2E_LOGIN_EMAIL="qa@example.com"
$env:E2E_LOGIN_PASSWORD="valid-password"
$env:E2E_LOGIN_INVALID_PASSWORD="invalid-password"
$env:E2E_LOGIN_SUCCESS_URL="https://your-frontend-url/dashboard"
$env:E2E_POST_LOGIN_HEADING="Dashboard"
$env:E2E_LOGIN_FAILURE_TEXT="Invalid email or password"
```

The test expects user-facing locators: exact labels named `Email` and `Password`, an exact `Log in` button, a post-login heading matching `E2E_POST_LOGIN_HEADING`, and an error exposed through `role="alert"`.

## Covered Tests

1. Successful login redirects to the expected page and shows the expected post-login heading.
2. Invalid password shows the expected alert message and confirms the app stays on the login page.

## Task API Tests

Set the API base URL before running:

```powershell
$env:API_BASE_URL="http://localhost:3000"
npm run test:api
```

Expected task shape:

```json
{
  "id": "task-id",
  "title": "Task title",
  "completed": false
}
```

Expected endpoint behavior:

| Endpoint | Expected status | Expected response |
| --- | --- | --- |
| `POST /tasks` | `201 Created` | JSON task with generated `id`, requested `title`, and requested `completed` value. |
| `GET /tasks/{id}` | `200 OK` | JSON task matching the created task. |
| `PUT /tasks/{id}` | `200 OK` | JSON task with the same `id` and updated fields. |
| `DELETE /tasks/{id}` | `204 No Content` | Empty response body; a follow-up `GET /tasks/{id}` returns `404 Not Found`. |

## Structure

```
tests/
  pages/
    login.spec.ts          Login UI test spec
    login-page.ts         Login Page Object Model
  api/
    tasks.spec.ts          Task API test spec
    tasks-api.ts            Task API client
  utils/
    env.ts                   Shared requiredEnv() helper
playwright.config.ts
tsconfig.json
package.json
```

`npm run test:e2e` runs only `tests/login.spec.ts`. `npm run test:api` runs everything under `tests/api`. `npm run test:all` runs the full suite.
