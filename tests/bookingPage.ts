import { expect, type Locator, type Page } from '@playwright/test';

export class BookingPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async signIn(email: string, password: string) {
    await this.page.goto('/login');
    await this.page.locator('#email').fill(email);
    await this.page.locator('#password').fill(password);
    await this.page.locator('#login-btn').click();
    await expect(this.page.locator('#nav-bookings')).toBeVisible();
  }

  eventCard(title: string): Locator {
    return this.page.getByTestId('booking-card').filter({ hasText: title });
  }

  rowValue(section: Locator, label: string): Locator {
    return section.getByText(label, { exact: true }).locator('xpath=following-sibling::span');
  }

  async openBookings() {
    const response = this.page.waitForResponse((response) =>
      response.url().includes('/api/bookings?page=1&limit=10'),
    );
    await this.page.goto('/bookings');
    await response;
  }
}
