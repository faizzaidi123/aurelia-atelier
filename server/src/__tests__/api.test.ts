import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabase } from '../seed.js';

describe('AURELIA ATELIER — Full-Stack Backend & Cybersecurity Integration Suite', () => {
  beforeAll(async () => {
    process.env.USE_MEMORY_DB = 'true';
    process.env.NODE_ENV = 'test';
    await connectDatabase();
    await seedDatabase(true);
  }, 60000);

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('1. GET /api/v1/health & /api/v1/openapi.json report healthy security posture', async () => {
    const healthRes = await request(app).get('/api/v1/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('ok');
    expect(healthRes.body.security.scryptTimingSafeAuth).toBe(true);
    expect(healthRes.headers['x-content-type-options']).toBe('nosniff');

    const openApiRes = await request(app).get('/api/v1/openapi.json');
    expect(openApiRes.status).toBe(200);
    expect(openApiRes.body.openapi).toBe('3.1.0');
  });

  it('2. GET /api/v1/products & /api/v1/categories return all 8 seeded luxury instruments', async () => {
    const catRes = await request(app).get('/api/v1/categories');
    expect(catRes.status).toBe(200);
    expect(catRes.body.categories.length).toBe(5);
    expect(catRes.body.collections.length).toBe(3);

    const prodRes = await request(app).get('/api/v1/products');
    expect(prodRes.status).toBe(200);
    expect(prodRes.body.products.length).toBe(8);

    const acousticsRes = await request(app)
      .get('/api/v1/products')
      .query({ category: 'Acoustics', sort: 'price_desc' });
    expect(acousticsRes.status).toBe(200);
    expect(acousticsRes.body.products.length).toBe(2);
    expect(acousticsRes.body.products[0].basePrice).toBeGreaterThanOrEqual(
      acousticsRes.body.products[1].basePrice
    );

    const autoRes = await request(app).get('/api/v1/products/autocomplete').query({ q: 'Aether' });
    expect(autoRes.status).toBe(200);
    expect(autoRes.body.suggestions.length).toBeGreaterThan(0);
    expect(autoRes.body.suggestions[0].slug).toBe('aether-one-spatial-headphones');
  });

  it('3. GET /api/v1/products/:slug returns full product dossier & allows submitting verified reviews', async () => {
    const detailRes = await request(app).get('/api/v1/products/aether-one-spatial-headphones');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.product.basePrice).toBe(84900);
    expect(detailRes.body.product.finishVariants.length).toBe(3);

    const reviewRes = await request(app)
      .post('/api/v1/products/aether-one-spatial-headphones/reviews')
      .send({
        rating: 5,
        title: 'Reference-grade planar transient response',
        comment: 'Tested against studio monitors in Geneva. Titanium machining is flawless.',
        authorName: 'Rohan Kapoor',
        finishPurchased: 'Champagne Gold',
      });
    expect(reviewRes.status).toBe(201);
    expect(reviewRes.body.review.title).toContain('Reference-grade');
  });

  it('4. POST /api/v1/checkout/quote ignores client-tampered prices & applies coupons + 18% GST accurately', async () => {
    const tamperedQuoteRes = await request(app)
      .post('/api/v1/checkout/quote')
      .send({
        items: [
          {
            productSlug: 'aether-one-spatial-headphones',
            finishId: 'champagne-gold', // +4500 delta -> 89,400
            specId: 'standard-planar', // +0 delta
            quantity: 1,
            unitPrice: 1, // Malicious client price tampering attempt!
            price: 1,
          },
        ],
        shippingMethod: 'standard',
        couponCode: 'AURELIA10', // 10% off -> 8,940 discount
      });

    expect(tamperedQuoteRes.status).toBe(200);
    const { quote } = tamperedQuoteRes.body;
    expect(quote.items[0].unitPrice).toBe(89400);
    expect(quote.subtotal).toBe(89400);
    expect(quote.discountTotal).toBe(8940);
    // Taxable = 89400 - 8940 = 80460; 18% GST = 14483
    expect(quote.taxTotal).toBe(14483);
    expect(quote.shippingTotal).toBe(0); // Free standard shipping >= 25,000
    expect(quote.grandTotal).toBe(80460 + 14483);
  });

  it('5. POST /api/v1/checkout/create-order & /api/v1/checkout/verify-payment enforce idempotency & HMAC signatures', async () => {
    const orderPayload = {
      idempotencyKey: 'idem-integration-test-2026-001',
      customerEmail: 'guest.collector@aurelia.luxury',
      customerName: 'Siddharth Malhotra',
      customerPhone: '+91 98205 11223',
      shippingMethod: 'express',
      paymentMethod: 'razorpay',
      shippingAddress: {
        fullName: 'Siddharth Malhotra',
        phone: '+91 98205 11223',
        line1: '12 Pali Hill, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
        country: 'India',
      },
      items: [
        {
          productSlug: 'stylus-prime-drafting-instrument',
          finishId: 'matte-titanium',
          quantity: 1,
        },
      ],
    };

    const createRes1 = await request(app)
      .post('/api/v1/checkout/create-order')
      .send(orderPayload);
    expect(createRes1.status).toBe(201);
    expect(createRes1.body.idempotentReplay).toBe(false);
    const orderNumber = createRes1.body.order.orderNumber;
    const { gatewayOrderId, demoPaymentId, demoSignature } = createRes1.body.paymentSession;

    // Replay with identical idempotencyKey -> must not create duplicate order
    const createRes2 = await request(app)
      .post('/api/v1/checkout/create-order')
      .send(orderPayload);
    expect(createRes2.status).toBe(200);
    expect(createRes2.body.idempotentReplay).toBe(true);
    expect(createRes2.body.order.orderNumber).toBe(orderNumber);

    // Attempt payment verification with forged signature -> must fail with 400
    const badVerifyRes = await request(app)
      .post('/api/v1/checkout/verify-payment')
      .send({
        orderNumber,
        gatewayOrderId,
        gatewayPaymentId: demoPaymentId,
        signature: 'forged_invalid_hmac_signature_0000',
      });
    expect(badVerifyRes.status).toBe(400);
    expect(badVerifyRes.body.error).toBe('INVALID_PAYMENT_SIGNATURE');

    // Verify with genuine server HMAC signature -> must succeed
    const goodVerifyRes = await request(app)
      .post('/api/v1/checkout/verify-payment')
      .send({
        orderNumber,
        gatewayOrderId,
        gatewayPaymentId: demoPaymentId,
        signature: demoSignature,
      });
    expect(goodVerifyRes.status).toBe(200);
    expect(goodVerifyRes.body.verified).toBe(true);
    expect(goodVerifyRes.body.order.paymentStatus).toBe('paid');
    expect(goodVerifyRes.body.order.status).toBe('confirmed');
  });

  it('6. Customer Authentication, Order History, White-Glove RMA Return & GDPR Data Export', async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'elena.vance@aurelia.luxury',
      password: 'CustomerPass!2026',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe('elena.vance@aurelia.luxury');
    const customerToken = loginRes.body.token;

    const myOrdersRes = await request(app)
      .get('/api/v1/orders/my')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(myOrdersRes.status).toBe(200);
    expect(myOrdersRes.body.orders.length).toBeGreaterThanOrEqual(2);

    const rmaRes = await request(app)
      .post('/api/v1/orders/AUR-2026-8841/return')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        reason: 'Requesting acoustic re-calibration & lambskin cushion swap',
        condition: 'opened_mint',
        resolutionType: 'atelier_calibration',
      });
    expect(rmaRes.status).toBe(201);
    expect(rmaRes.body.returnRequest.rmaNumber).toMatch(/^RMA-2026-/);

    const exportRes = await request(app)
      .get('/api/v1/privacy/export')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(exportRes.status).toBe(200);
    expect(exportRes.body.profile.email).toBe('elena.vance@aurelia.luxury');
    expect(exportRes.body.orders.length).toBeGreaterThanOrEqual(2);

    // Verify Customer is forbidden (403) from Admin endpoints
    const forbiddenAdminRes = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(forbiddenAdminRes.status).toBe(403);
  });

  it('7. Admin RBAC Suite: Executive Overview, Product Creation, Order Refund & Audit Logs', async () => {
    // Unauthenticated request -> 401
    const unauthRes = await request(app).get('/api/v1/admin/overview');
    expect(unauthRes.status).toBe(401);

    // Admin login
    const adminLoginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@aurelia.luxury',
      password: 'AureliaAdmin!2026',
    });
    expect(adminLoginRes.status).toBe(200);
    expect(adminLoginRes.body.user.role).toBe('admin');
    const adminToken = adminLoginRes.body.token;

    const overviewRes = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.kpis.totalRevenue).toBeGreaterThan(100000);
    expect(overviewRes.body.kpis.totalProducts).toBe(8);

    // Create a new bespoke product as Admin
    const createProdRes = await request(app)
      .post('/api/v1/admin/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Aurelia Acoustic Turntable Reference',
        category: 'Acoustics',
        basePrice: 340000,
        subtitle: 'Magnetic-Levitation Platter in Quarried Basalt',
        stock: 6,
      });
    expect(createProdRes.status).toBe(201);
    expect(createProdRes.body.product.slug).toBe('aurelia-acoustic-turntable-reference');

    // Refund an order as Admin
    const refundRes = await request(app)
      .post('/api/v1/admin/orders/AUR-2026-9104/refund')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Private Client Concierge Upgrade Exchange' });
    expect(refundRes.status).toBe(200);
    expect(refundRes.body.order.status).toBe('refunded');
    expect(refundRes.body.order.paymentStatus).toBe('refunded');

    // Verify Audit Logs captured the refund action
    const auditRes = await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(
      auditRes.body.auditLogs.some(
        (log: { action: string }) => log.action === 'ADMIN_ORDER_REFUNDED'
      )
    ).toBe(true);
  });
});
