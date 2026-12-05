export const bookingTestData = {
  listEndpoint: '**/api/bookings?page=1&limit=10',
  detailEndpoint: (bookingId: number | string) => `**/api/bookings/${bookingId}`,
  expectedTitle: 'Test Event',
  expectedQuantity: 10,
  expectedTotal: 10_000,
  expectedReference: 'Test-Event-10',
};

export function getLoginCredentials() {
  const email = process.env.PLAYWRIGHT_LOGIN_EMAIL;
  const password = process.env.PLAYWRIGHT_LOGIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Set PLAYWRIGHT_LOGIN_EMAIL and PLAYWRIGHT_LOGIN_PASSWORD before running this test.',
    );
  }

  return { email, password };
}
