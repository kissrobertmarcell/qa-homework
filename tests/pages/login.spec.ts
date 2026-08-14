import { expect, test } from '@playwright/test';
import { LoginPage } from './login-page';

const loginPath = process.env.LOGIN_PATH ?? '/login';
const validEmail = requiredEnv('E2E_LOGIN_EMAIL');
const validPassword = requiredEnv('E2E_LOGIN_PASSWORD');
const invalidPassword = requiredEnv('E2E_LOGIN_INVALID_PASSWORD');
const successUrl = requiredEnv('E2E_LOGIN_SUCCESS_URL');
const postLoginHeading = requiredEnv('E2E_POST_LOGIN_HEADING');
const failureMessage = requiredEnv('E2E_LOGIN_FAILURE_TEXT');

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

test.describe('Login', () => {
  test('logs in with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login(validEmail, validPassword);
    await loginPage.expectLoggedIn(successUrl, postLoginHeading);
  });

  test('shows an error for an invalid password', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login(validEmail, invalidPassword);

    await expect(loginPage.errorAlert).toBeVisible();
    await loginPage.expectLoginError(failureMessage, loginPath);
  });

  test('shows an error when both email and password are empty', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login('', '');

    await expect(loginPage.errorAlert).toBeVisible();
    await loginPage.expectLoginError(failureMessage, loginPath);
  });

  test('shows an error when the email is wrong but the password is valid', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login('wrong@example.com', validPassword);

    await expect(loginPage.errorAlert).toBeVisible();
    await loginPage.expectLoginError(failureMessage, loginPath);
  });

  test('shows an error when only the email is supplied', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login(validEmail, '');

    await expect(loginPage.errorAlert).toBeVisible();
    await loginPage.expectLoginError(failureMessage, loginPath);
  });

  test('shows an error when only the password is supplied', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login('', validPassword);

    await expect(loginPage.errorAlert).toBeVisible();
    await loginPage.expectLoginError(failureMessage, loginPath);
  });

  test('shows an error when the submitted values contain only whitespace', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginPath);
    await loginPage.login('   ', '   ');

    await expect(loginPage.errorAlert).toBeVisible();
    await loginPage.expectLoginError(failureMessage, loginPath);
  });
});