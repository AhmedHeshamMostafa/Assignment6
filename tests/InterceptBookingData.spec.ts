import { expect, test } from '@playwright/test';
import { BookingPage } from './bookingPage';
import { bookingTestData, getLoginCredentials } from './bookingTestData';

test('intercept booking data', async ({ page }) => {
  const credentials = getLoginCredentials();
  const bookings = new BookingPage(page);
  const data = bookingTestData;
  let bookingId: number | string;
  let customerEmail: string;
  let detailBooking: any;

  await bookings.signIn(credentials.email, credentials.password);

  await page.route(data.listEndpoint, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    const booking = body.data[1];

    booking.quantity = data.expectedQuantity;
    booking.totalPrice = data.expectedTotal;
    booking.bookingRef = data.expectedReference;
    booking.event.title = data.expectedTitle;
    bookingId = booking.id;
    customerEmail = booking.customerEmail;

    await route.fulfill({ response, json: body });
  });

  await bookings.openBookings();

  const eventCard = bookings.eventCard(data.expectedTitle);
  await expect(page.getByRole('heading', { name: 'My Bookings', level: 1 })).toBeVisible();
  await expect(eventCard.getByRole('heading', { name: data.expectedTitle, level: 3 })).toBeVisible();
  await expect(eventCard.getByText(/\b10\s+tickets?\b/)).toBeVisible();
  await expect(eventCard.getByText('$10,000', { exact: true })).toBeVisible();
  await expect(
    page.getByTestId('booking-card').getByRole('heading', { name: data.expectedTitle, exact: true }),
  ).toHaveCount(1);

  await page.route(data.detailEndpoint(bookingId!), async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    detailBooking = body.data;
    await route.fulfill({ response, json: body });
  });

  const detailResponse = page.waitForResponse((response) =>
    response.url().includes(`/api/bookings/${bookingId}`),
  );
  await eventCard.getByRole('button', { name: 'View Details' }).click();
  await detailResponse;

  await expect(page.getByText('Booking ID', { exact: true }).locator('xpath=following-sibling::span'))
    .toHaveText(`#${bookingId}`);
  expect(detailBooking).toMatchObject({
    quantity: data.expectedQuantity,
    totalPrice: data.expectedTotal,
    bookingRef: data.expectedReference,
    customerEmail,
  });
  expect(detailBooking.event.title).toBe(data.expectedTitle);

  const paymentSummary = page.getByRole('heading', { name: 'Payment Summary' }).locator('..');
  const customerDetails = page.getByRole('heading', { name: 'Customer Details' }).locator('..');
  const breadcrumb = page.getByRole('main').getByRole('navigation');

  await expect(breadcrumb.getByText(data.expectedReference, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(data.expectedTitle);
  await expect(bookings.rowValue(paymentSummary, 'Tickets')).toHaveText(String(data.expectedQuantity));
  await expect(bookings.rowValue(paymentSummary, 'Total Paid')).toContainText('10,000');
  await expect(bookings.rowValue(customerDetails, 'Email')).toHaveText(customerEmail!);

  await page.getByRole('button', { name: 'Back to Bookings' }).click();
  await expect(bookings.eventCard(data.expectedTitle).getByText('$10,000', { exact: true })).toBeVisible();
});
