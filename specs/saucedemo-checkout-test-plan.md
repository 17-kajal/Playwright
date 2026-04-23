# Sauce Demo — Checkout Test Plan

User story  
"As a shopper, I want to add a product to cart and complete checkout so I can purchase an item."

Acceptance criteria
- Successful login with valid credentials.
- Add one or more products to cart and see them in cart.
- Complete checkout with valid customer info and receive order confirmation.
- Form validation and visible error handling for missing required checkout fields (first name, last name, postal code).
- Navigation flows work (back, remove item, cart badge update, persistence across navigation).

Test data (global)
- Base URL: https://www.saucedemo.com
- Credentials:
  - username: standard_user
  - password: secret_sauce
- Common products:
  - Sauce Labs Backpack
  - Sauce Labs Bike Light
  - Sauce Labs Bolt T-Shirt

Test cases (10)

---

## Test Case 1 — Happy Path: Add single product and complete checkout
- Prerequisites:
  - Browser opened to base URL.
  - Test user account exists.
- Steps:
  1. Login with `standard_user` / `secret_sauce`.
  2. On Products page, add "Sauce Labs Backpack" to cart.
  3. Click cart icon and verify item is listed.
  4. Click `Checkout`.
  5. Fill First Name, Last Name, Postal Code with valid values (e.g., "Alex", "Doe", "90210").
  6. Click `Continue`, review order, then click `Finish`.
- Expected result:
  - Login succeeds and navigates to Products.
  - Cart contains "Sauce Labs Backpack".
  - Checkout completes and order confirmation page is shown (confirmation message present).
- Test data:
  - username: standard_user, password: secret_sauce
  - product: Sauce Labs Backpack
  - customer: Alex Doe, 90210

---

## Test Case 2 — Add multiple items and verify totals on checkout overview
- Prerequisites:
  - Logged in as `standard_user`.
- Steps:
  1. From Products, add "Sauce Labs Backpack" and "Sauce Labs Bike Light".
  2. Open cart, verify both items present and quantities = 1.
  3. Click `Checkout`, enter valid customer info, click `Continue`.
  4. On Overview, verify item list, item prices, subtotal, tax and total are displayed and calculated.
  5. Click `Finish`.
- Expected result:
  - Both items appear in cart and on Overview.
  - Price calculations show subtotal + tax = total, and order completes to confirmation.
- Test data:
  - products: Sauce Labs Backpack, Sauce Labs Bike Light
  - customer: Jamie Smith, 10001

---

## Test Case 3 — Remove item from cart before checkout
- Prerequisites:
  - Logged in as `standard_user`.
- Steps:
  1. Add "Sauce Labs Backpack" and "Sauce Labs Bolt T-Shirt".
  2. Open cart.
  3. Remove "Sauce Labs Bolt T-Shirt".
  4. Verify only "Sauce Labs Backpack" remains; cart badge updates.
  5. Proceed to checkout and finish with valid info.
- Expected result:
  - Removed item disappears from cart; cart badge reflects remaining items.
  - Checkout proceeds with remaining item and completes successfully.
- Test data:
  - products: Sauce Labs Backpack, Sauce Labs Bolt T-Shirt
  - customer: Taylor Green, 30303

---

## Test Case 4 — Negative: Checkout with missing First Name (validation)
- Prerequisites:
  - Logged in and at cart with at least one item.
- Steps:
  1. Click `Checkout`.
  2. Leave First Name blank; enter Last Name and Postal Code.
  3. Click `Continue`.
- Expected result:
  - Checkout page does not proceed; visible error indicating first name is required.
- Test data:
  - product: Sauce Labs Backpack
  - customer: First Name = (empty), Last Name = Lee, Postal Code = 12345

---

## Test Case 5 — Negative: Checkout with missing Last Name (validation)
- Prerequisites:
  - Logged in and at cart with at least one item.
- Steps:
  1. Click `Checkout`.
  2. Enter First Name and Postal Code; leave Last Name blank.
  3. Click `Continue`.
- Expected result:
  - Checkout page does not proceed; visible error indicating last name is required.
- Test data:
  - product: Sauce Labs Bike Light
  - customer: First Name = Morgan, Last Name = (empty), Postal Code = 12345

---

## Test Case 6 — Negative: Checkout with missing Postal Code (validation)
- Prerequisites:
  - Logged in and at cart with at least one item.
- Steps:
  1. Click `Checkout`.
  2. Enter First Name and Last Name; leave Postal Code blank.
  3. Click `Continue`.
- Expected result:
  - Checkout page does not proceed; visible error indicating postal code is required.
- Test data:
  - product: Sauce Labs Bolt T-Shirt
  - customer: First Name = Riley, Last Name = Park, Postal Code = (empty)

---

## Test Case 7 — Negative: Invalid login credentials
- Prerequisites:
  - Browser opened to base URL.
- Steps:
  1. On login page, attempt login with invalid username or password (e.g., `locked_out_user` / `wrong_pass`).
  2. Click `Login`.
- Expected result:
  - Login fails; visible error message indicating credentials are invalid and user remains on login page.
- Test data:
  - username: locked_out_user, password: wrong_pass

---

## Test Case 8 — Edge: Cart badge and cart persistence after navigation/refresh
- Prerequisites:
  - Logged in as `standard_user`.
- Steps:
  1. Add "Sauce Labs Backpack" to cart.
  2. Verify cart badge shows `1`.
  3. Click product title to view details, then click browser back to Products.
  4. Refresh Products page.
  5. Open cart and verify "Sauce Labs Backpack" still present and badge still shows `1`.
- Expected result:
  - Cart badge correctly updates and persists across navigation and refresh; items remain in cart.
- Test data:
  - product: Sauce Labs Backpack

---

## Test Case 9 — Navigation flow: Back button during checkout preserves cart
- Prerequisites:
  - Logged in and cart contains items.
- Steps:
  1. From cart, click `Checkout`.
  2. On Checkout Customer Info page, click browser back or on-screen back to return to Cart.
  3. Verify cart contents unchanged.
  4. Re-enter checkout, fill valid data, continue and finish.
- Expected result:
  - Back navigation returns to cart without losing items; checkout can resume and complete.
- Test data:
  - product: Sauce Labs Bike Light
  - customer: Casey Nguyen, 60606

---

## Test Case 10 — UI validation: Product details page shows required fields and controls
- Prerequisites:
  - Logged in as `standard_user`.
- Steps:
  1. From Products, click "Sauce Labs Backpack" to open product details.
  2. Verify product name, description, price and `Add to cart` button are visible.
  3. Click `Add to cart`, then verify `Remove` button appears in place of `Add to cart` and cart badge increments.
- Expected result:
  - Product detail page displays name/description/price/UI controls; add/remove actions work and update cart badge.
- Test data:
  - product: Sauce Labs Backpack

---

Notes and test execution tips
- Run happy-path tests first to validate baseline environment (login, add, checkout).
- For negative validation tests, assert presence and content of visible error banners or alerts.
- When verifying totals (Test Case 2), allow for slight differences by confirming subtotal + tax equals displayed total.
- Reuse global credentials and product names; reset application state between tests (use logout or new browser session) to avoid cross-test contamination.
