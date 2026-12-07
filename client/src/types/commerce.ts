export interface FinishVariant {
  id: string;
  name: string;
  hex: string;
  priceDelta: number;
  skuSuffix: string;
  inStock: boolean;
}

export interface SpecVariant {
  id: string;
  label: string;
  groupName: string;
  description: string;
  priceDelta: number;
  skuSuffix: string;
}

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface ProductStoryHighlight {
  eyebrow: string;
  title: string;
  description: string;
  metric?: string;
}

export interface Product {
  _id: string;
  slug: string;
  name: string;
  subtitle: string;
  tagline: string;
  shortDescription: string;
  editorialDescription: string;
  categorySlug: string;
  categoryName: string;
  collectionSlug: string;
  collectionName: string;
  basePrice: number; // INR
  compareAtPrice?: number;
  currency: string;
  sku: string;
  heroImage: string;
  gallery: string[];
  videoPreviewUrl?: string;
  finishes: FinishVariant[];
  specs: SpecVariant[];
  technicalSpecs: ProductSpecItem[];
  storyHighlights: ProductStoryHighlight[];
  craftsmanshipNotes: string;
  warrantyYears: number;
  deliveryEstimateDays: string;
  stockQuantity: number;
  lowStockThreshold: number;
  ratingAverage: number;
  ratingCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isExclusive: boolean;
  supports360: boolean;
  tags: string[];
}

export interface Category {
  _id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  heroImage: string;
  productCount?: number;
}

export interface Collection {
  _id: string;
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  heroImage: string;
  accentColor: string;
}

export interface Review {
  _id: string;
  productId: string;
  productSlug?: string;
  userName: string;
  userTitle?: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  finishPurchased?: string;
  helpfulCount: number;
  createdAt: string;
}

export interface CartItem {
  cartItemId: string; // composite key: productId + finishId + specId
  productId: string;
  slug: string;
  name: string;
  heroImage: string;
  sku: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  selectedFinish: FinishVariant;
  selectedSpec: SpecVariant;
  engravingText?: string;
}

export interface ShippingOption {
  id: 'standard' | 'express' | 'concierge';
  name: string;
  description: string;
  eta: string;
  price: number;
}

export interface CheckoutQuoteResponse {
  items: Array<{
    productId: string;
    slug: string;
    name: string;
    sku: string;
    finishName: string;
    specLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    heroImage: string;
    engravingText?: string;
  }>;
  subtotal: number;
  discountAmount: number;
  appliedCoupon: {
    code: string;
    description: string;
    discountType: 'percentage' | 'fixed';
    value: number;
  } | null;
  taxableAmount: number;
  gstRatePercent: number;
  taxAmount: number;
  shippingMethod: string;
  shippingCost: number;
  grandTotal: number;
  currency: string;
  serverCalculatedAt: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderTimelineEvent {
  status: string;
  title: string;
  description: string;
  timestamp: string;
  location?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  userId?: string;
  guestEmail?: string;
  items: CheckoutQuoteResponse['items'];
  shippingAddress: ShippingAddress;
  shippingMethod: string;
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  taxAmount: number;
  shippingCost: number;
  grandTotal: number;
  currency: string;
  paymentProvider: 'razorpay' | 'stripe';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentReference?: string;
   paymentSignatureVerified?: boolean;
  orderStatus: 'processing' | 'crafted' | 'shipped' | 'delivered' | 'cancelled' | 'return_requested' | 'refunded';
  trackingNumber: string;
  carrier: string;
  estimatedDelivery: string;
  timeline: OrderTimelineEvent[];
  returnReason?: string;
  createdAt: string;
}

export interface PrivacyConsents {
  essential: boolean;
  preferences: boolean;
  analytics: boolean;
  conciergeUpdates: boolean;
  updatedAt: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'manager' | 'admin';
  phone?: string;
  mfaEnabled: boolean;
  tier: 'Private Client' | 'Collector' | 'Founders Circle';
  savedAddresses: ShippingAddress[];
  privacyConsents: PrivacyConsents;
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  active: boolean;
  usageCount: number;
  usageLimit: number;
  expiresAt: string;
}

export interface AuditLogEntry {
  _id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress: string;
  status: 'success' | 'blocked' | 'warning';
  details: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  conversionRate: number;
  activeCustomers: number;
  lowStockCount: number;
  pendingRefundsCount: number;
  revenueSeries: Array<{ label: string; revenue: number; orders: number }>;
  categoryBreakdown: Array<{ category: string; share: number; revenue: number }>;
  securitySummary: {
    csrfProtected: boolean;
    helmetActive: boolean;
    rateLimiterActive: boolean;
    mfaAdminsCount: number;
    recentAuditEventsCount: number;
  };
}
