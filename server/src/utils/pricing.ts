import mongoose from 'mongoose';
import { Product, Coupon, IOrderItem } from '../models/index.js';

export interface CartItemInput {
  productId?: string;
  productSlug?: string;
  slug?: string;
  finishId?: string;
  specId?: string;
  quantity: number;
  // Client-supplied prices are accepted in payload only to be explicitly ignored by server
  unitPrice?: number;
  price?: number;
}

export interface ServerQuoteResult {
  items: IOrderItem[];
  subtotal: number;
  discountTotal: number;
  couponCode?: string;
  couponDescription?: string;
  couponError?: string;
  taxRatePercent: number;
  taxTotal: number;
  shippingMethod: 'standard' | 'express' | 'concierge';
  shippingTotal: number;
  grandTotal: number;
  currency: string;
}

export async function calculateServerQuote(
  rawItems: CartItemInput[],
  shippingMethod: 'standard' | 'express' | 'concierge' = 'standard',
  couponCode?: string
): Promise<ServerQuoteResult> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('CART_EMPTY: At least one instrument is required for checkout.');
  }

  const resolvedItems: IOrderItem[] = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const qty = Math.max(1, Math.min(20, Math.floor(Number(raw.quantity) || 1)));
    const slugCandidate = raw.productSlug || raw.slug;
    let product = null;

    if (slugCandidate) {
      product = await Product.findOne({ slug: slugCandidate.toLowerCase().trim() });
    }
    if (!product && raw.productId) {
      if (mongoose.Types.ObjectId.isValid(raw.productId)) {
        product = await Product.findById(raw.productId);
      }
      if (!product) {
        product = await Product.findOne({ slug: raw.productId.toLowerCase().trim() });
      }
    }

    if (!product) {
      throw new Error(`PRODUCT_NOT_FOUND: Instrument "${slugCandidate || raw.productId}" does not exist.`);
    }

    const finishVariant =
      product.finishVariants.find((f) => f.id === raw.finishId || f.name === raw.finishId) ||
      product.finishVariants[0];

    if (!finishVariant) {
      throw new Error(`VARIANT_NOT_FOUND: No finish configuration available for ${product.name}.`);
    }

    if (finishVariant.stock < qty) {
      throw new Error(
        `INSUFFICIENT_STOCK: Only ${finishVariant.stock} units of ${product.name} (${finishVariant.name}) remain in the vault.`
      );
    }

    const specVariant =
      (raw.specId
        ? product.specVariants.find((s) => s.id === raw.specId || s.label === raw.specId)
        : product.specVariants[0]) || undefined;

    // 100% Server-Authoritative Unit Price Calculation (ignores any client-supplied price)
    const unitPrice =
      product.basePrice + (finishVariant.priceDelta || 0) + (specVariant?.priceDelta || 0);
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;

    resolvedItems.push({
      productId: String(product._id),
      productSlug: product.slug,
      name: product.name,
      heroImage: finishVariant.image || product.heroImage,
      sku: `${product.sku}-${finishVariant.skuSuffix}`,
      finishId: finishVariant.id,
      finishName: finishVariant.name,
      specId: specVariant?.id || '',
      specLabel: specVariant?.label || '',
      quantity: qty,
      unitPrice,
      lineTotal,
    });
  }

  // Validate Coupon if provided
  let discountTotal = 0;
  let validCouponCode: string | undefined;
  let couponDescription: string | undefined;
  let couponError: string | undefined;

  if (couponCode && couponCode.trim().length > 0) {
    const normalizedCode = couponCode.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalizedCode });

    if (!coupon || !coupon.isActive) {
      couponError = `Privilege code "${normalizedCode}" is invalid or inactive.`;
    } else if (coupon.expiresAt < new Date()) {
      couponError = `Privilege code "${normalizedCode}" has expired.`;
    } else if (coupon.usedCount >= coupon.usageLimit) {
      couponError = `Privilege code "${normalizedCode}" allocation has been exhausted.`;
    } else if (subtotal < coupon.minOrderAmount) {
      couponError = `Code "${normalizedCode}" requires a minimum acquisition of ₹${coupon.minOrderAmount.toLocaleString('en-IN')}.`;
    } else {
      if (coupon.discountType === 'percentage') {
        discountTotal = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscountAmount && discountTotal > coupon.maxDiscountAmount) {
          discountTotal = coupon.maxDiscountAmount;
        }
      } else {
        discountTotal = coupon.discountValue;
      }
      discountTotal = Math.min(discountTotal, subtotal);
      validCouponCode = coupon.code;
      couponDescription = coupon.description;
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountTotal);
  const taxRatePercent = 18;
  const taxTotal = Math.round(taxableAmount * (taxRatePercent / 100));

  let shippingTotal = 0;
  if (shippingMethod === 'express') {
    shippingTotal = 1490;
  } else if (shippingMethod === 'concierge') {
    shippingTotal = 3500;
  } else {
    shippingTotal = subtotal >= 25000 ? 0 : 490;
  }

  const grandTotal = taxableAmount + taxTotal + shippingTotal;

  return {
    items: resolvedItems,
    subtotal,
    discountTotal,
    couponCode: validCouponCode,
    couponDescription,
    couponError,
    taxRatePercent,
    taxTotal,
    shippingMethod,
    shippingTotal,
    grandTotal,
    currency: 'INR',
  };
}
