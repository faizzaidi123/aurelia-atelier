import mongoose, { Schema, Document } from 'mongoose';

// 1. USER MODEL
export interface IAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface IPrivacyConsent {
  essential: boolean;
  analytics: boolean;
  conciergeMarketing: boolean;
  updatedAt: Date;
}

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  role: 'customer' | 'admin';
  tier: 'Atelier Member' | 'Private Client' | 'Collector Tier';
  addresses: IAddress[];
  wishlist: string[];
  mfaEnabled: boolean;
  mfaSecret?: string;
  privacyConsent: IPrivacyConsent;
  failedLoginAttempts: number;
  lockoutUntil?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>(
  {
    id: { type: String, required: true },
    label: { type: String, default: 'Primary Residence' },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'India' },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: '+91 98201 44900' },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer', index: true },
    tier: {
      type: String,
      enum: ['Atelier Member', 'Private Client', 'Collector Tier'],
      default: 'Atelier Member',
    },
    addresses: { type: [AddressSchema], default: [] },
    wishlist: { type: [String], default: [] },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String },
    privacyConsent: {
      essential: { type: Boolean, default: true },
      analytics: { type: Boolean, default: true },
      conciergeMarketing: { type: Boolean, default: false },
      updatedAt: { type: Date, default: Date.now },
    },
    failedLoginAttempts: { type: Number, default: 0 },
    lockoutUntil: { type: Date, default: null },
  },
  { timestamps: true }
);

// 2. SESSION MODEL
export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  createdAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    userAgent: { type: String, default: '' },
    ipAddress: { type: String, default: '' },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

// 3. CATEGORY MODEL
export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string;
  heroImage: string;
  order: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    heroImage: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// 4. COLLECTION MODEL
export interface ICollection extends Document {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  heroImage: string;
  featuredProductSlugs: string[];
  accentColor: string;
}

const CollectionSchema = new Schema<ICollection>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    heroImage: { type: String, required: true },
    featuredProductSlugs: { type: [String], default: [] },
    accentColor: { type: String, default: '#C8A96A' },
  },
  { timestamps: true }
);

// 5. PRODUCT MODEL
export interface IFinishVariant {
  id: string;
  name: string;
  colorHex: string;
  priceDelta: number;
  stock: number;
  skuSuffix: string;
  image: string;
}

export interface ISpecVariant {
  id: string;
  label: string;
  groupName: string;
  priceDelta: number;
  stock: number;
  badge?: string;
}

export interface IProductSpec {
  label: string;
  value: string;
}

export interface IStorySection {
  title: string;
  subtitle: string;
  body: string;
  metricLabel: string;
  metricValue: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  subtitle: string;
  shortDescription: string;
  description: string;
  category: string;
  collectionSlug: string;
  basePrice: number;
  compareAtPrice?: number;
  currency: string;
  sku: string;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNewLaunch: boolean;
  heroImage: string;
  gallery: string[];
  finishVariants: IFinishVariant[];
  specVariants: ISpecVariant[];
  highlights: string[];
  specs: IProductSpec[];
  storySections: IStorySection[];
  careInstructions: string;
  warrantyYears: number;
  shippingEstimate: string;
  createdAt: Date;
  updatedAt: Date;
}

const FinishVariantSchema = new Schema<IFinishVariant>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    colorHex: { type: String, required: true },
    priceDelta: { type: Number, default: 0 },
    stock: { type: Number, required: true, min: 0 },
    skuSuffix: { type: String, required: true },
    image: { type: String, required: true },
  },
  { _id: false }
);

const SpecVariantSchema = new Schema<ISpecVariant>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    groupName: { type: String, default: 'Configuration' },
    priceDelta: { type: Number, default: 0 },
    stock: { type: Number, required: true, min: 0 },
    badge: { type: String },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    subtitle: { type: String, required: true },
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    collectionSlug: { type: String, default: 'the-obsidian-series', index: true },
    basePrice: { type: Number, required: true, min: 0, index: true },
    compareAtPrice: { type: Number },
    currency: { type: String, default: 'INR' },
    sku: { type: String, required: true, unique: true },
    rating: { type: Number, default: 4.9 },
    reviewCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isNewLaunch: { type: Boolean, default: false, index: true },
    heroImage: { type: String, required: true },
    gallery: { type: [String], default: [] },
    finishVariants: { type: [FinishVariantSchema], default: [] },
    specVariants: { type: [SpecVariantSchema], default: [] },
    highlights: { type: [String], default: [] },
    specs: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: String, required: true },
        },
      ],
      default: [],
    },
    storySections: {
      type: [
        {
          title: { type: String, required: true },
          subtitle: { type: String, required: true },
          body: { type: String, required: true },
          metricLabel: { type: String, required: true },
          metricValue: { type: String, required: true },
        },
      ],
      default: [],
    },
    careInstructions: {
      type: String,
      default: 'Clean exclusively with the included dry micro-suede cloth. Avoid abrasive solvents.',
    },
    warrantyYears: { type: Number, default: 5 },
    shippingEstimate: { type: String, default: 'Dispatched within 24 hours via Armored White-Glove Courier' },
  },
  { timestamps: true }
);

// 6. ORDER MODEL
export interface IOrderItem {
  productId: string;
  productSlug: string;
  name: string;
  heroImage: string;
  sku: string;
  finishId: string;
  finishName: string;
  specId?: string;
  specLabel?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface IOrderTimelineEvent {
  status: string;
  title: string;
  description: string;
  timestamp: Date;
}

export interface IOrder extends Document {
  orderNumber: string;
  idempotencyKey: string;
  userId?: mongoose.Types.ObjectId | null;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  isGuest: boolean;
  items: IOrderItem[];
  shippingAddress: IAddress;
  billingAddress: IAddress;
  shippingMethod: 'standard' | 'express' | 'concierge';
  paymentMethod: 'razorpay' | 'stripe' | 'concierge_wire';
  paymentGateway: 'razorpay' | 'stripe';
  subtotal: number;
  discountTotal: number;
  couponCode?: string;
  taxTotal: number;
  shippingTotal: number;
  grandTotal: number;
  currency: string;
  status: 'pending_payment' | 'confirmed' | 'atelier_inspection' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
  timeline: IOrderTimelineEvent[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true },
    productSlug: { type: String, required: true },
    name: { type: String, required: true },
    heroImage: { type: String, required: true },
    sku: { type: String, required: true },
    finishId: { type: String, required: true },
    finishName: { type: String, required: true },
    specId: { type: String, default: '' },
    specLabel: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    isGuest: { type: Boolean, default: false },
    items: { type: [OrderItemSchema], required: true },
    shippingAddress: { type: AddressSchema, required: true },
    billingAddress: { type: AddressSchema, required: true },
    shippingMethod: {
      type: String,
      enum: ['standard', 'express', 'concierge'],
      default: 'standard',
    },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'stripe', 'concierge_wire'],
      default: 'razorpay',
    },
    paymentGateway: {
      type: String,
      enum: ['razorpay', 'stripe'],
      default: 'razorpay',
    },
    subtotal: { type: Number, required: true },
    discountTotal: { type: Number, default: 0 },
    couponCode: { type: String },
    taxTotal: { type: Number, required: true },
    shippingTotal: { type: Number, required: true },
    grandTotal: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: [
        'pending_payment',
        'confirmed',
        'atelier_inspection',
        'shipped',
        'delivered',
        'cancelled',
        'refunded',
      ],
      default: 'pending_payment',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    gatewayOrderId: { type: String, required: true },
    gatewayPaymentId: { type: String },
    gatewaySignature: { type: String },
    timeline: {
      type: [
        {
          status: { type: String, required: true },
          title: { type: String, required: true },
          description: { type: String, required: true },
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    notes: { type: String },
  },
  { timestamps: true }
);
OrderSchema.index({ createdAt: -1 });

// 7. COUPON MODEL
export interface ICoupon extends Document {
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  expiresAt: Date;
  createdAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String, required: true },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscountAmount: { type: Number },
    usageLimit: { type: Number, default: 500 },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// 8. REVIEW MODEL
export interface IReview extends Document {
  productId: mongoose.Types.ObjectId;
  productSlug: string;
  userId?: mongoose.Types.ObjectId | null;
  authorName: string;
  authorTier: string;
  rating: number;
  title: string;
  comment: string;
  finishPurchased: string;
  isVerifiedPurchase: boolean;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    productSlug: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, required: true },
    authorTier: { type: String, default: 'Verified Collector' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    comment: { type: String, required: true },
    finishPurchased: { type: String, default: 'Obsidian Titanium' },
    isVerifiedPurchase: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 9. RETURN REQUEST MODEL
export interface IReturnRequest extends Document {
  rmaNumber: string;
  orderId: mongoose.Types.ObjectId;
  orderNumber: string;
  userId?: mongoose.Types.ObjectId | null;
  customerEmail: string;
  reason: string;
  condition: 'unopened' | 'opened_mint' | 'transit_damage' | 'calibration_issue';
  items: { productSlug: string; name: string; quantity: number }[];
  resolutionType: 'refund' | 'replacement' | 'atelier_calibration';
  status: 'requested' | 'approved' | 'white_glove_pickup_scheduled' | 'completed' | 'rejected';
  pickupInstructions: string;
  notes?: string;
  createdAt: Date;
}

const ReturnRequestSchema = new Schema<IReturnRequest>(
  {
    rmaNumber: { type: String, required: true, unique: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    orderNumber: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    customerEmail: { type: String, required: true, lowercase: true },
    reason: { type: String, required: true },
    condition: {
      type: String,
      enum: ['unopened', 'opened_mint', 'transit_damage', 'calibration_issue'],
      default: 'opened_mint',
    },
    items: {
      type: [
        {
          productSlug: { type: String, required: true },
          name: { type: String, required: true },
          quantity: { type: Number, default: 1 },
        },
      ],
      default: [],
    },
    resolutionType: {
      type: String,
      enum: ['refund', 'replacement', 'atelier_calibration'],
      default: 'refund',
    },
    status: {
      type: String,
      enum: ['requested', 'approved', 'white_glove_pickup_scheduled', 'completed', 'rejected'],
      default: 'white_glove_pickup_scheduled',
    },
    pickupInstructions: {
      type: String,
      default: 'Armored Atelier Courier will collect the instrument in its bespoke flight case within 48 hours.',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

// 10. AUDIT LOG MODEL
export interface IAuditLog extends Document {
  actorId?: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  ipAddress: string;
  metadata?: Record<string, unknown>;
  severity: 'info' | 'warning' | 'critical';
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: String, default: 'system' },
    actorEmail: { type: String, required: true, index: true },
    actorRole: { type: String, default: 'system' },
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true },
    entityId: { type: String, default: '' },
    ipAddress: { type: String, default: '127.0.0.1' },
    metadata: { type: Schema.Types.Mixed, default: {} },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'info' },
  },
  { timestamps: true }
);
AuditLogSchema.index({ createdAt: -1 });

// 11. SITE SETTINGS MODEL
export interface ISiteSettings extends Document {
  brandName: string;
  announcementText: string;
  announcementEnabled: boolean;
  freeShippingThreshold: number;
  gstRatePercent: number;
  conciergeEmail: string;
  conciergePhone: string;
  featuredCollectionSlug: string;
  maintenanceMode: boolean;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    brandName: { type: String, default: 'AURELIA ATELIER' },
    announcementText: {
      type: String,
      default: 'COMPLIMENTARY ARMORED WHITE-GLOVE COURIER ON ALL ATELIER ORDERS ABOVE ₹25,000',
    },
    announcementEnabled: { type: Boolean, default: true },
    freeShippingThreshold: { type: Number, default: 25000 },
    gstRatePercent: { type: Number, default: 18 },
    conciergeEmail: { type: String, default: 'concierge@aurelia.luxury' },
    conciergePhone: { type: String, default: '+91 (22) 6690-8800' },
    featuredCollectionSlug: { type: String, default: 'the-obsidian-series' },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User: mongoose.Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export const Session: mongoose.Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);
export const Category: mongoose.Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);
export const Collection: mongoose.Model<ICollection> =
  mongoose.models.Collection || mongoose.model<ICollection>('Collection', CollectionSchema);
export const Product: mongoose.Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
export const Order: mongoose.Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
export const Coupon: mongoose.Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>('Coupon', CouponSchema);
export const Review: mongoose.Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
export const ReturnRequest: mongoose.Model<IReturnRequest> =
  mongoose.models.ReturnRequest || mongoose.model<IReturnRequest>('ReturnRequest', ReturnRequestSchema);
export const AuditLog: mongoose.Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
export const SiteSettings: mongoose.Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
