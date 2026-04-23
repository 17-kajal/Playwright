import { test, expect } from '@playwright/test';

test('invalid login shows error', async ({ page }) => {
  // Navigate and attempt invalid login
  await page.goto('https://www.saucedemo.com');
  await page.fill('#user-name', 'invalid_user');
  await page.fill('#password', 'bad_password');
  await page.click('#login-button');

  // Saucedemo shows an inline error element with data-test="error"
  const loginError = page.locator('[data-test="error"]').first();
  await expect(loginError).toBeVisible();
  await expect(loginError).toContainText(/username and password do not match|Epic sadface/i);
});

test.describe('Sauce Demo checkout flows', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate and login with standard account
    await page.goto('https://www.saucedemo.com');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');

    // Wait for inventory to be ready (add-to-cart buttons present)
    await page.waitForSelector('button[id^="add-to-cart"]');
    await expect(page).toHaveURL(/inventory/);
  });

  test('Happy path: add one item and complete checkout', async ({ page }) => {
    // Add first product to cart
    const addButtons = page.locator('button[id^="add-to-cart"]');
    await addButtons.first().click();

    // Open cart and verify one item present
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(1);

    // Start checkout
    await page.click('#checkout');

    // Fill checkout info
    await page.fill('input[data-test="firstName"]', 'Kajal');
    await page.fill('input[data-test="lastName"]', 'Trivedi');
    await page.fill('input[data-test="postalCode"]', '12345');
    await page.click('#continue');

    // Verify overview contains product details and proceed
    await expect(page.locator('.cart_item')).toHaveCount(1);
    await page.click('#finish');

    // Verify complete page
    const completeHeader = page.locator('.complete-header');
    await expect(completeHeader).toBeVisible();
    await expect(completeHeader).toContainText(/thank you/i);
  });

  test('Multiple items: add multiple items and checkout with all items', async ({ page }) => {
    const addButtons = page.locator('button[id^="add-to-cart"]');
    // Add first two products
    await addButtons.nth(0).click();
    await addButtons.nth(1).click();

    // Go to cart and verify two items
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(2);

    // Checkout flow
    await page.click('#checkout');
    await page.fill('input[data-test="firstName"]', 'Multi');
    await page.fill('input[data-test="lastName"]', 'Buyer');
    await page.fill('input[data-test="postalCode"]', '54321');
    await page.click('#continue');

    // Verify both items present in overview, then finish
    await expect(page.locator('.cart_item')).toHaveCount(2);
    await page.click('#finish');
    await expect(page.locator('.complete-header')).toContainText(/thank you/i);
  });

  test('Remove item: add items then remove one from cart', async ({ page }) => {
    const addButtons = page.locator('button[id^="add-to-cart"]');
    await addButtons.nth(0).click();
    await addButtons.nth(1).click();

    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(2);

    // Click a remove button (cart/remove buttons use ids starting with "remove")
    const removeButtons = page.locator('button[id^="remove"]');
    await removeButtons.first().click();

    // Now expect only one cart item
    await expect(page.locator('.cart_item')).toHaveCount(1);
  });

  test('Checkout negative: missing first name shows error', async ({ page }) => {
    // Add an item and proceed to checkout
    await page.locator('button[id^="add-to-cart"]').first().click();
    await page.click('.shopping_cart_link');
    await page.click('#checkout');

    // Leave first name empty
    await page.fill('input[data-test="lastName"]', 'NoFirst');
    await page.fill('input[data-test="postalCode"]', '00000');
    await page.click('#continue');

    // Expect inline error
    const err = page.locator('[data-test="error"]').first();
    await expect(err).toBeVisible();
    await expect(err).toContainText(/first name is required|First Name is required/i);
  });

  test('Checkout negative: missing last name shows error', async ({ page }) => {
    await page.locator('button[id^="add-to-cart"]').first().click();
    await page.click('.shopping_cart_link');
    await page.click('#checkout');

    // Leave last name empty
    await page.fill('input[data-test="firstName"]', 'NoLast');
    await page.fill('input[data-test="postalCode"]', '00000');
    await page.click('#continue');

    const err = page.locator('[data-test="error"]').first();
    await expect(err).toBeVisible();
    await expect(err).toContainText(/last name is required|Last Name is required/i);
  });

  test('Checkout negative: missing postal code shows error', async ({ page }) => {
    await page.locator('button[id^="add-to-cart"]').first().click();
    await page.click('.shopping_cart_link');
    await page.click('#checkout');

    // Leave postal code empty
    await page.fill('input[data-test="firstName"]', 'NoPostal');
    await page.fill('input[data-test="lastName"]', 'Test');
    await page.click('#continue');

    const err = page.locator('[data-test="error"]').first();
    await expect(err).toBeVisible();
    await expect(err).toContainText(/postal code is required|Postal Code is required/i);
  });

  test('Cart persistence: item remains in cart after page reload', async ({ page }) => {
    // Add one item
    await page.locator('button[id^="add-to-cart"]').first().click();

    // Reload inventory page
    await page.reload();
    // Make sure cart still shows the item
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(1);
  });

  test('Navigation/back flow: back navigation retains cart state', async ({ page }) => {
    // Add item and go to cart
    await page.locator('button[id^="add-to-cart"]').first().click();
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(1);

    // Start checkout then go back in history and ensure cart still has the item
    await page.click('#checkout');
    await expect(page).toHaveURL(/checkout-step-one/);
    await page.goBack(); // back to cart or inventory depending on history
    // If back goes to cart, assert cart item; otherwise navigate to cart explicitly
    if ((await page.locator('.cart_item').count()) === 0) {
      await page.click('.shopping_cart_link');
    }
    await expect(page.locator('.cart_item')).toHaveCount(1);
  });

  test('UI validation: product details page shows name, description, and price', async ({ page }) => {
    // Open first product's details - click the product name (inventory item names are links)
    const firstProductName = page.locator('.inventory_item_name').first();
    await firstProductName.click();

    // Wait for product details selectors
    const name = page.locator('.inventory_details_name');
    const desc = page.locator('.inventory_details_desc');
    const price = page.locator('.inventory_details_price');

    await expect(name).toBeVisible();
    await expect(desc).toBeVisible();
    await expect(price).toBeVisible();

    // Values should not be empty
    await expect(name).not.toHaveText('');
    await expect(desc).not.toHaveText('');
    await expect(price).not.toHaveText('');
  });
});
