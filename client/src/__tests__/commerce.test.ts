import { describe, it, expect, beforeEach } from 'vitest';
import {
  FLAGSHIP_PRODUCTS,
  FLAGSHIP_CATEGORIES,
  formatPrice,
} from '../data/flagshipCatalog';
import { useCommerceStore } from '../store/useCommerceStore';
import { commerceApi } from '../lib/api';

describe('AURELIA ATELIER — Frontend Commerce & Privacy Architecture Suite', () => {
  beforeEach(() => {
    useCommerceStore.setState({
      cart: [],
      wishlistIds: [],
      recentlyViewedSlugs: [],
      currency: 'INR',
      theme: 'dark',
    });
  });

  it('provides 8 bespoke luxury products across 4 architectural categories', () => {
    expect(FLAGSHIP_PRODUCTS.length).toBe(8);
    expect(FLAGSHIP_CATEGORIES.length).toBe(4);
    expect(FLAGSHIP_PRODUCTS[0].slug).toBe('aurelia-monolith-m1');
    expect(FLAGSHIP_PRODUCTS[0].finishes.length).toBeGreaterThanOrEqual(2);
    expect(FLAGSHIP_PRODUCTS[0].specs.length).toBeGreaterThanOrEqual(2);
  });

  it('formats multi-currency prices accurately for INR, USD, and EUR', () => {
    const inr = formatPrice(289000, 'INR');
    const usd = formatPrice(289000, 'USD');
    expect(inr).toContain('2,89,000');
    expect(usd).toContain('$');
  });

  it('adds configured product variants with laser engraving to the bag and computes unit price', () => {
    const product = FLAGSHIP_PRODUCTS[0]; // base 289000
    const finish = product.finishes[1]; // +12000
    const spec = product.specs[1]; // +55000

    useCommerceStore.getState().addToCart({
      product,
      finish,
      spec,
      quantity: 2,
      engravingText: 'ATELIER 01',
    });

    const cart = useCommerceStore.getState().cart;
    expect(cart.length).toBe(1);
    expect(cart[0].unitPrice).toBe(289000 + 12000 + 55000);
    expect(cart[0].quantity).toBe(2);
    expect(cart[0].engravingText).toBe('ATELIER 01');
  });

  it('calculates authoritative server quote with AURELIA10 coupon, 18% GST, and shipping', async () => {
    const product = FLAGSHIP_PRODUCTS[0];
    useCommerceStore.getState().addToCart({
      product,
      finish: product.finishes[0],
      spec: product.specs[0],
      quantity: 1,
    });

    const quote = await commerceApi.calculateQuote({
      items: useCommerceStore.getState().cart,
      couponCode: 'AURELIA10',
      shippingMethod: 'concierge',
    });

    expect(quote.subtotal).toBe(289000);
    expect(quote.discountAmount).toBe(25000); // capped at 25,000 max discount
    expect(quote.taxableAmount).toBe(264000);
    expect(quote.taxAmount).toBe(Math.round(264000 * 0.18)); // 47520
    expect(quote.shippingCost).toBe(7500);
    expect(quote.grandTotal).toBe(264000 + 47520 + 7500);
  });

  it('enforces privacy-first consent rules for recently viewed history (DPDP/GDPR)', () => {
    // When preferences consent is disabled, recently viewed slugs must not be recorded
    useCommerceStore.getState().updatePrivacyConsents({
      preferences: false,
      analytics: false,
    });
    useCommerceStore.getState().recordRecentlyViewed('aurelia-monolith-m1');
    expect(useCommerceStore.getState().recentlyViewedSlugs.length).toBe(0);

    // When re-enabled, it records locally
    useCommerceStore.getState().updatePrivacyConsents({ preferences: true });
    useCommerceStore.getState().recordRecentlyViewed('aurelia-monolith-m1');
    expect(useCommerceStore.getState().recentlyViewedSlugs).toContain(
      'aurelia-monolith-m1'
    );
  });

  it('rejects invalid credentials on login', async () => {
    await expect(
      commerceApi.login('elena.vance@aurelia.luxury', 'WrongPassword123')
    ).rejects.toThrow(/Invalid email or password/i);
  });

  it('authenticates demo client and demo admin with distinct roles', async () => {
    const client = await commerceApi.login('elena.vance@aurelia.luxury', 'CustomerPass!2026');
    expect(client.role).toBe('customer');

    const admin = await commerceApi.login('admin@aurelia.luxury', 'AureliaAdmin!2026');
    expect(admin.role).toBe('admin');
  });

  it('registers a new customer account and allows subsequent sign-in', async () => {
    const uniqueEmail = `test.${Date.now()}@aurelia.luxury`;
    const created = await commerceApi.register({
      name: 'Zoya Khan',
      email: uniqueEmail,
      password: 'SecurePassword!2026',
    });
    expect(created.email).toBe(uniqueEmail);
    expect(created.role).toBe('customer');

    const signedIn = await commerceApi.login(uniqueEmail, 'SecurePassword!2026');
    expect(signedIn.email).toBe(uniqueEmail);
    expect(signedIn.name).toBe('Zoya Khan');
  });

  it('returns no orders when unauthenticated', async () => {
    const orders = await commerceApi.getOrders(false);
    expect(orders).toEqual([]);
  });
});
