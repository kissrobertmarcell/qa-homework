import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorAlert: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = this.page.getByLabel('Email', { exact: true });
    this.passwordInput = this.page.getByLabel('Password', { exact: true });
    this.submitButton = this.page.getByRole('button', {
      name: 'Log in',
      exact: true,
    });
    this.errorAlert = this.page.getByRole('alert');
  }

  async goto(path = '/login'): Promise<void> {
    await this.page.goto(path);
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async expectLoggedIn(expectedUrl: string, headingText: string): Promise<void> {
    await expect(this.page).toHaveURL(expectedUrl);
    await expect(
      this.page.getByRole('heading', {
        name: headingText,
        exact: true,
      }),
    ).toBeVisible();
  }

  async expectLoginError(message: string, expectedPath: string): Promise<void> {
    await expect(this.errorAlert).toContainText(message);
    await expect(this.page).toHaveURL(expectedPath);
  }
}