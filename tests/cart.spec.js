// @ts-check
const { test, expect } = require('@playwright/test');

// REQ-2: When an authenticated user adds one available product to an empty cart,
// the cart count becomes 1 and the product appears in the cart.
test.describe('REQ-2 cart', () => {
  test('adding one available product to an empty cart shows count 1 and the product', async ({ page }) => {
    await page.goto('/shop');

    const cartLink = page.getByRole('link', { name: /^Cart/ });
    const cart = page.getByRole('region', { name: 'Cart' });

    // Precondition: cart is empty
    await expect(cartLink).toHaveText('Cart (0)');
    await expect(cart.getByRole('listitem')).toHaveCount(0);

    await page
      .getByRole('article', { name: 'Notebook' })
      .getByRole('button', { name: 'Add to cart' })
      .click();

    // Auto-waiting web-first assertions: no fixed sleeps
    await expect(cartLink).toHaveText('Cart (1)');
    await expect(cart.getByRole('listitem')).toHaveCount(1);
    await expect(cart.getByRole('listitem')).toHaveText('Notebook');
  });
});
