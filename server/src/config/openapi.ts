export const openApiSpecification = {
  openapi: '3.1.0',
  info: {
    title: 'AURELIA ATELIER — Luxury Commerce & Security API',
    version: '1.0.0',
    description:
      'Production-hardened REST API powering AURELIA ATELIER flagship e-commerce, server-authoritative checkout, cryptographic HMAC payment verification, RBAC admin suite, and GDPR/DPDP privacy compliance.',
    contact: {
      name: 'Aurelia Atelier Engineering & Security',
      email: 'security@aurelia.luxury',
    },
  },
  servers: [
    {
      url: 'http://localhost:5000/api/v1',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'aurelia_session',
      },
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
      },
      csrfToken: {
        type: 'apiKey',
        in: 'header',
        name: 'x-csrf-token',
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'System health, security posture, and database status',
        tags: ['System'],
        responses: { '200': { description: 'Healthy status response' } },
      },
    },
    '/csrf-token': {
      get: {
        summary: 'Issue signed HMAC CSRF token for state-mutating requests',
        tags: ['Security'],
        responses: { '200': { description: 'Signed CSRF token' } },
      },
    },
    '/categories': {
      get: {
        summary: 'List all luxury categories and collections',
        tags: ['Catalog'],
        responses: { '200': { description: 'Categories and collections list' } },
      },
    },
    '/products': {
      get: {
        summary: 'List and filter products by category, collection, search, price range, and sort order',
        tags: ['Catalog'],
        responses: { '200': { description: 'Filtered product catalog with facets' } },
      },
    },
    '/products/autocomplete': {
      get: {
        summary: 'Instant predictive search autocomplete with finish thumbnails',
        tags: ['Catalog'],
        responses: { '200': { description: 'Predictive suggestions' } },
      },
    },
    '/products/{slug}': {
      get: {
        summary: 'Get flagship product detail, finishes, specs, story sections, and verified reviews',
        tags: ['Catalog'],
        responses: {
          '200': { description: 'Detailed product dossier' },
          '404': { description: 'Instrument not found' },
        },
      },
    },
    '/products/{slug}/reviews': {
      post: {
        summary: 'Submit a collector review for a product',
        tags: ['Catalog'],
        responses: { '201': { description: 'Review recorded' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new Private Client account',
        tags: ['Authentication'],
        responses: { '201': { description: 'Account created and session cookie issued' } },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate customer or administrator with scrypt timing-safe verification',
        tags: ['Authentication'],
        responses: { '200': { description: 'Authenticated session' } },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Revoke active server session and clear HTTP-only cookie',
        tags: ['Authentication'],
        responses: { '200': { description: 'Session terminated' } },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Retrieve current authenticated user profile',
        tags: ['Authentication'],
        responses: { '200': { description: 'Current user profile' } },
      },
    },
    '/auth/profile': {
      put: {
        summary: 'Update user profile, addresses, and wishlist',
        tags: ['Authentication'],
        responses: { '200': { description: 'Updated user profile' } },
      },
    },
    '/auth/mfa/setup': {
      post: {
        summary: 'Generate or enable RFC 6238 TOTP MFA secret for account protection',
        tags: ['Authentication'],
        responses: { '200': { description: 'MFA secret and current TOTP preview code' } },
      },
    },
    '/checkout/quote': {
      post: {
        summary: '100% Server-recalculated cart quote (line items, coupons, 18% GST, shipping)',
        tags: ['Checkout'],
        responses: { '200': { description: 'Authoritative server quote' } },
      },
    },
    '/checkout/create-order': {
      post: {
        summary: 'Idempotent order creation with stock reservation and gateway HMAC token generation',
        tags: ['Checkout'],
        responses: { '201': { description: 'Order created and ready for payment verification' } },
      },
    },
    '/checkout/verify-payment': {
      post: {
        summary: 'Verify Razorpay/Stripe HMAC-SHA256 payment signature and mark order paid',
        tags: ['Checkout'],
        responses: { '200': { description: 'Payment verified and order confirmed' } },
      },
    },
    '/orders/my': {
      get: {
        summary: 'List authenticated client order history',
        tags: ['Orders'],
        responses: { '200': { description: 'Client orders list' } },
      },
    },
    '/orders/track/{orderNumber}': {
      get: {
        summary: 'Public/Client order tracking by orderNumber',
        tags: ['Orders'],
        responses: { '200': { description: 'Order status and telemetry timeline' } },
      },
    },
    '/orders/{orderNumber}/return': {
      post: {
        summary: 'Initiate a White-Glove Return or Calibration RMA request',
        tags: ['Orders'],
        responses: { '201': { description: 'RMA created' } },
      },
    },
    '/privacy/consent': {
      put: {
        summary: 'Update granular GDPR / DPDP privacy and telemetry consent',
        tags: ['Privacy'],
        responses: { '200': { description: 'Consent preferences saved' } },
      },
    },
    '/privacy/export': {
      get: {
        summary: 'Export complete portable JSON archive of personal data and orders',
        tags: ['Privacy'],
        responses: { '200': { description: 'Portable GDPR/DPDP JSON dossier' } },
      },
    },
    '/privacy/delete-account': {
      delete: {
        summary: 'Right-to-erasure account deletion and order anonymization',
        tags: ['Privacy'],
        responses: { '200': { description: 'Account erased and sessions revoked' } },
      },
    },
    '/admin/overview': {
      get: {
        summary: 'Admin executive KPIs, revenue telemetry, low-stock alerts, and recent orders',
        tags: ['Admin'],
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { '200': { description: 'Executive overview' } },
      },
    },
  },
};
