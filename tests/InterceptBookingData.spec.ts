import { test, expect } from '@playwright/test';

test('intercept booking data', async ({ page }) => {

  const loginEmail = "ahmedheshamhany9@gmail.com";
  const loginPass = "93827155aA@";
  const bookingEndPoint = "https://api.eventhub.rahulshettyacademy.com/api/bookings?page=1&limit=10";
  const myBookPageHeading = "My Bookings";

  const emailTxtFldLoc = page.locator("#email");
  const passTxtFldLoc = page.locator("#password");
  const signInBtnLoc = page.locator("#login-btn");

  const myBookingTabLoc = page.locator("#nav-bookings");
  
  const myBookingPgHeadLoc = page.getByRole('heading', { name: 'My Bookings', level: 1 });

  

  await page.goto("/login");
  //Enter login credentials and click Sign In button
  await emailTxtFldLoc.fill(loginEmail);
  await passTxtFldLoc.fill(loginPass);
  await signInBtnLoc.click();

  await expect (myBookingTabLoc).toBeVisible();


  await page.route(bookingEndPoint, async (route) => {
  const response = await route.fetch();        // sends the real request
  const respBody = await response.json();          // the real data

  // modify it
   respBody.data[1].quantity = 10;   
   respBody.data[1].totalPrice = "10000"; 
   respBody.data[1].bookingRef = "Test-Event-10";
   respBody.data[1].event.title = "Test Event";
   // return the modified version
  await route.fulfill({ response, json: respBody }); 
  }); 


  const done = page.waitForResponse(bookingEndPoint); 
  await page.goto("/bookings"); 
  await done;

  await expect(myBookingPgHeadLoc).toHaveText(myBookPageHeading);
  await expect(myBookingPgHeadLoc).toBeVisible();

  
});
