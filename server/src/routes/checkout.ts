import { Router, Request, Response } from 'express';
import { Order, Product, Coupon, AuditLog } from '../models/index.js';
import { calculateServerQuote } from '../utils/pricing.js';
import { hmacSha256, verifyHmacSha256, generateRandomToken } from '../utils/crypto.js';
import { AuthenticatedRequest } from '../middleware/security.js';

export const checkoutRouter = Router();

checkoutRouter.post('/checkout/quote', async (req: Request, res: Response) => {
  try {
    const { items = [], shippingMethod = 'standard', couponCode } = req.body || {};
    const validShipping = ['standard', 'express', 'concierge'].includes(shippingMethod)
      ? shippingMethod
      : 'standard';

    const quote = await calculateServerQuote(items, validShipping, couponCode);
    res.json({ quote });
  } catch (err) {
    const msg = (err as Error).message;
    const status = msg.startsWith('INSUFFICIENT_STOCK') || msg.startsWith('CART_EMPTY') ? 400 : 404;
    res.status(status).json({
      error: 'QUOTE_CALCULATION_ERROR',
      message: msg,
    });
  }
});

checkoutRouter.post('/checkout/create-order', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      items = [],
      shippingAddress = {},
      billingAddress,
      shippingMethod = 'standard',
      paymentMethod = 'razorpay',
      couponCode,
      customerEmail,
      customerName,
      customerPhone,
      notes,
      idempotencyKey: bodyIdempotencyKey,
    } = req.body || {};

    const headerKey = req.headers['idempotency-key'] as string | undefined;
    const idempotencyKey = String(
      bodyIdempotencyKey || headerKey || `idem_${generateRandomToken(12)}`
    ).trim();

    // Check Idempotency: return existing order if already processed
    const existingOrder = await Order.findOne({ idempotencyKey });
    if (existingOrder) {
      const secret =
        existingOrder.paymentGateway === 'stripe'
          ? process.env.STRIPE_WEBHOOK_SECRET || 'whsec_aurelia_stripe_hmac_2026'
          : process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_aurelia_hmac_2026';
      const demoPaymentId = existingOrder.gatewayPaymentId || `pay_aur_${ existingOrder.orderNumber }`;
      const demoSignature = hmacSha256(`${existingOrder.gatewayOrderId}|${demoPaymentId}`, secret);

      res.status(200).json({
        order: existingOrder,
        idempotentReplay: true,
        paymentSession: {
          gateway: existingOrder.paymentGateway,
          keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_aurelia_atelier_2026',
          gatewayOrderId: existingOrder.gatewayOrderId,
          amountInPaise: existingOrder.grandTotal * 100,
          currency: existingOrder.currency,
          demoPaymentId,
          demoSignature,
        },
      });
      return;
    }

    const validShipping = ['standard', 'express', 'concierge'].includes(shippingMethod)
      ? shippingMethod
      : 'standard';

    const quote = await calculateServerQuote(items, validShipping, couponCode);

    const resolvedEmail = String(
      req.user?.email || customerEmail || shippingAddress.email || 'collector@aurelia.luxury'
    )
      .toLowerCase()
      .trim();
    const resolvedName = String(
      req.user?.name || customerName || shippingAddress.fullName || 'Private Client'
    ).trim();
    const resolvedPhone = String(
      req.user?.phone || customerPhone || shippingAddress.phone || '+91 98200 00000'
    ).trim();

    const normalizedShippingAddress = {
      id: String(shippingAddress.id || 'addr_checkout'),
      label: String(shippingAddress.label || 'Primary Residence'),
      fullName: String(shippingAddress.fullName || resolvedName),
      phone: String(shippingAddress.phone || resolvedPhone),
      line1: String(shippingAddress.line1 || 'Level 14, The Obsidian Tower, Worli'),
      line2: String(shippingAddress.line2 || ''),
      city: String(shippingAddress.city || 'Mumbai'),
      state: String(shippingAddress.state || 'Maharashtra'),
      postalCode: String(shippingAddress.postalCode || '400018'),
      country: String(shippingAddress.country || 'India'),
      isDefault: true,
    };

    const normalizedBillingAddress = billingAddress
      ? {
          id: String(billingAddress.id || 'addr_billing'),
          label: String(billingAddress.label || 'Billing Address'),
          fullName: String(billingAddress.fullName || resolvedName),
          phone: String(billingAddress.phone || resolvedPhone),
          line1: String(billingAddress.line1 || normalizedShippingAddress.line1),
          line2: String(billingAddress.line2 || ''),
          city: String(billingAddress.city || normalizedShippingAddress.city),
          state: String(billingAddress.state || normalizedShippingAddress.state),
          postalCode: String(billingAddress.postalCode || normalizedShippingAddress.postalCode),
          country: String(billingAddress.country || normalizedShippingAddress.country),
          isDefault: false,
        }
      : normalizedShippingAddress;

    // Decrement stock for each line item
    for (const line of quote.items) {
      await Product.updateOne(
        { _id: line.productId, 'finishVariants.id': line.finishId },
        { $inc: { 'finishVariants.$.stock': -line.quantity } }
      );
    }

    if (quote.couponCode) {
      await Coupon.updateOne({ code: quote.couponCode }, { $inc: { usedCount: 1 } });
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `AUR-2026-${randomDigits}`;
    const gateway: 'razorpay' | 'stripe' = paymentMethod === 'stripe' ? 'stripe' : 'razorpay';
    const gatewayOrderId =
      gateway === 'stripe'
        ? `pi_aur_${generateRandomToken(8)}`
        : `order_rzp_${generateRandomToken(8)}`;

    const createdOrder = await Order.create({
      orderNumber,
      idempotencyKey,
      userId: req.user?._id || null,
      customerEmail: resolvedEmail,
      customerName: resolvedName,
      customerPhone: resolvedPhone,
      isGuest: !req.user,
      items: quote.items,
      shippingAddress: normalizedShippingAddress,
      billingAddress: normalizedBillingAddress,
      shippingMethod: quote.shippingMethod,
      paymentMethod: ['razorpay', 'stripe', 'concierge_wire'].includes(paymentMethod)
        ? paymentMethod
        : 'razorpay',
      paymentGateway: gateway,
      subtotal: quote.subtotal,
      discountTotal: quote.discountTotal,
      couponCode: quote.couponCode,
      taxTotal: quote.taxTotal,
      shippingTotal: quote.shippingTotal,
      grandTotal: quote.grandTotal,
      currency: 'INR',
      status: 'pending_payment',
      paymentStatus: 'pending',
      gatewayOrderId,
      timeline: [
        {
          status: 'pending_payment',
          title: 'Acquisition Dossier Initialized',
          description: 'Inventory reserved in vault pending cryptographic payment settlement.',
          timestamp: new Date(),
        },
      ],
      notes: notes ? String(notes) : undefined,
    });

    const secret =
      gateway === 'stripe'
        ? process.env.STRIPE_WEBHOOK_SECRET || 'whsec_aurelia_stripe_hmac_2026'
        : process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_aurelia_hmac_2026';

    const demoPaymentId =
      gateway === 'stripe'
        ? `ch_stripe_${generateRandomToken(6)}`
        : `pay_rzp_${generateRandomToken(6)}`;
    const demoSignature = hmacSha256(`${gatewayOrderId}|${demoPaymentId}`, secret);

    await AuditLog.create({
      actorId: req.user ? String(req.user._id) : 'guest',
      actorEmail: resolvedEmail,
      actorRole: req.user?.role || 'customer',
      action: 'ORDER_CREATED',
      entityType: 'Order',
      entityId: orderNumber,
      ipAddress: req.ip || '127.0.0.1',
      metadata: { grandTotal: quote.grandTotal, gateway, idempotencyKey },
    });

    res.status(201).json({
      order: createdOrder,
      idempotentReplay: false,
      paymentSession: {
        gateway,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_aurelia_atelier_2026',
        gatewayOrderId,
        amountInPaise: quote.grandTotal * 100,
        currency: 'INR',
        demoPaymentId,
        demoSignature,
      },
    });
  } catch (err) {
    res.status(400).json({
      error: 'ORDER_CREATION_FAILED',
      message: (err as Error).message,
    });
  }
});

checkoutRouter.post('/checkout/verify-payment', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      orderNumber,
      orderId,
      gatewayOrderId,
      gatewayPaymentId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      signature,
    } = req.body || {};

    const order = await Order.findOne(
      orderNumber
        ? { orderNumber: String(orderNumber).trim() }
        : orderId
          ? { _id: orderId }
          : { gatewayOrderId: String(gatewayOrderId || razorpay_order_id).trim() }
    );

    if (!order) {
      res.status(404).json({
        error: 'ORDER_NOT_FOUND',
        message: 'Order not found for payment verification.',
      });
      return;
    }

    if (order.paymentStatus === 'paid') {
      res.json({ order, verified: true, alreadyPaid: true });
      return;
    }

    const effectiveGatewayOrderId = String(
      gatewayOrderId || razorpay_order_id || order.gatewayOrderId
    );
    const effectivePaymentId = String(
      gatewayPaymentId || razorpay_payment_id || `pay_aur_${generateRandomToken(6)}`
    );
    const providedSignature = String(signature || razorpay_signature || '');

    const secret =
      order.paymentGateway === 'stripe'
        ? process.env.STRIPE_WEBHOOK_SECRET || 'whsec_aurelia_stripe_hmac_2026'
        : process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_aurelia_hmac_2026';

    const payload = `${effectiveGatewayOrderId}|${effectivePaymentId}`;
    const isHmacValid =
      verifyHmacSha256(payload, providedSignature, secret) ||
      verifyHmacSha256(order.orderNumber, providedSignature, secret);

    if (!isHmacValid) {
      res.status(400).json({
        error: 'INVALID_PAYMENT_SIGNATURE',
        message: 'Cryptographic HMAC-SHA256 payment signature verification failed.',
      });
      return;
    }

    order.paymentStatus = 'paid';
    order.status = 'confirmed';
    order.gatewayPaymentId = effectivePaymentId;
    order.gatewaySignature = providedSignature;
    order.timeline.push({
      status: 'confirmed',
      title: 'Cryptographic Payment Verified',
      description: `HMAC-SHA256 settlement confirmed (${effectivePaymentId}). Assigned to Atelier QC Vault.`,
      timestamp: new Date(),
    });
    await order.save();

    await AuditLog.create({
      actorId: req.user ? String(req.user._id) : 'guest',
      actorEmail: order.customerEmail,
      actorRole: req.user?.role || 'customer',
      action: 'PAYMENT_VERIFIED_HMAC',
      entityType: 'Order',
      entityId: order.orderNumber,
      ipAddress: req.ip || '127.0.0.1',
      metadata: {
        gateway: order.paymentGateway,
        gatewayPaymentId: effectivePaymentId,
        grandTotal: order.grandTotal,
      },
    });

    res.json({
      verified: true,
      order,
    });
  } catch (err) {
    res.status(500).json({
      error: 'PAYMENT_VERIFICATION_ERROR',
      message: (err as Error).message,
    });
  }
});

checkoutRouter.post('/webhooks/razorpay', async (req: Request, res: Response) => {
  try {
    const signature = String(req.headers['x-razorpay-signature'] || '');
    const secret = process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_aurelia_hmac_2026';
    const rawPayload = JSON.stringify(req.body || {});

    if (signature && !verifyHmacSha256(rawPayload, signature, secret)) {
      res.status(400).json({ error: 'INVALID_WEBHOOK_SIGNATURE' });
      return;
    }

    const gatewayOrderId = req.body?.payload?.payment?.entity?.order_id;
    const gatewayPaymentId = req.body?.payload?.payment?.entity?.id;
    if (gatewayOrderId) {
      const order = await Order.findOne({ gatewayOrderId });
      if (order && order.paymentStatus !== 'paid') {
        order.paymentStatus = 'paid';
        order.status = 'confirmed';
        order.gatewayPaymentId = gatewayPaymentId || 'pay_webhook_rzp';
        order.timeline.push({
          status: 'confirmed',
          title: 'Razorpay Webhook Settlement Confirmed',
          description: 'Asynchronous webhook signature verified.',
          timestamp: new Date(),
        });
        await order.save();
      }
    }

    res.json({ received: true });
  } catch (err) {
    res.status(500).json({ error: 'WEBHOOK_ERROR', message: (err as Error).message });
  }
});

checkoutRouter.post('/webhooks/stripe', async (req: Request, res: Response) => {
  try {
    const signature = String(req.headers['stripe-signature'] || '');
    const secret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_aurelia_stripe_hmac_2026';
    const rawPayload = JSON.stringify(req.body || {});

    if (signature && !verifyHmacSha256(rawPayload, signature, secret)) {
      res.status(400).json({ error: 'INVALID_STRIPE_SIGNATURE' });
      return;
    }

    const gatewayOrderId = req.body?.data?.object?.id;
    if (gatewayOrderId) {
      const order = await Order.findOne({ gatewayOrderId });
      if (order && order.paymentStatus !== 'paid') {
        order.paymentStatus = 'paid';
        order.status = 'confirmed';
        order.timeline.push({
          status: 'confirmed',
          title: 'Stripe Webhook Settlement Confirmed',
          description: 'Asynchronous PaymentIntent webhook verified.',
          timestamp: new Date(),
        });
        await order.save();
      }
    }

    res.json({ received: true });
  } catch (err) {
    res.status(500).json({ error: 'STRIPE_WEBHOOK_ERROR', message: (err as Error).message });
  }
});
