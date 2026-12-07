import { Router, Response } from 'express';
import mongoose from 'mongoose';
import {
  User,
  Product,
  Order,
  Coupon,
  ReturnRequest,
  AuditLog,
  SiteSettings,
} from '../models/index.js';
import { AuthenticatedRequest, requireAdmin } from '../middleware/security.js';

export const adminRouter = Router();

// Protect all /admin/* routes with RBAC requireAdmin
adminRouter.use('/admin', requireAdmin);

adminRouter.get('/admin/overview', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const [orders, products, customersCount, returns, recentAudits] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).lean(),
      Product.find().lean(),
      User.countDocuments({ role: 'customer' }),
      ReturnRequest.find().sort({ createdAt: -1 }).limit(10).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    const activeOrders = orders.filter(
      (o) => o.status !== 'cancelled' && o.status !== 'refunded'
    );
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.grandTotal, 0);
    const averageOrderValue =
      activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

    const lowStockVariants: {
      productId: string;
      productName: string;
      slug: string;
      finishName: string;
      stock: number;
    }[] = [];

    for (const p of products) {
      for (const f of p.finishVariants) {
        if (f.stock <= 10) {
          lowStockVariants.push({
            productId: String(p._id),
            productName: p.name,
            slug: p.slug,
            finishName: f.name,
            stock: f.stock,
          });
        }
      }
    }

    const categoryMap: Record<string, number> = {};
    for (const o of activeOrders) {
      for (const item of o.items) {
        const prod = products.find((p) => p.slug === item.productSlug);
        const cat = prod?.category || 'Atelier Editions';
        categoryMap[cat] = (categoryMap[cat] || 0) + item.lineTotal;
      }
    }

    res.json({
      kpis: {
        totalRevenue,
        totalOrders: orders.length,
        paidOrdersCount: activeOrders.length,
        averageOrderValue,
        totalCustomers: customersCount,
        totalProducts: products.length,
        lowStockCount: lowStockVariants.length,
        openReturnsCount: returns.length,
      },
      lowStockVariants,
      revenueByCategory: Object.entries(categoryMap).map(([category, revenue]) => ({
        category,
        revenue,
      })),
      recentOrders: orders.slice(0, 8),
      returnRequests: returns,
      recentAudits,
    });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_OVERVIEW_ERROR', message: (err as Error).message });
  }
});

// ADMIN PRODUCTS CRUD
adminRouter.get('/admin/products', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_PRODUCTS_ERROR', message: (err as Error).message });
  }
});

adminRouter.post('/admin/products', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Product name is required.' });
      return;
    }

    const slug = String(
      body.slug ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
    );

    const basePrice = Number(body.basePrice) || 50000;
    const sku = String(body.sku || `AUR-${Math.floor(100 + Math.random() * 900)}`);
    const heroImage = String(body.heroImage || '/images/products/hero-flagship.jpg');

    const finishVariants =
      Array.isArray(body.finishVariants) && body.finishVariants.length > 0
        ? body.finishVariants
        : [
            {
              id: 'obsidian-titanium',
              name: 'Obsidian Titanium',
              colorHex: '#18181B',
              priceDelta: 0,
              stock: Number(body.stock ?? 15),
              skuSuffix: 'OBS',
              image: heroImage,
            },
          ];

    const specVariants =
      Array.isArray(body.specVariants) && body.specVariants.length > 0
        ? body.specVariants
        : [
            {
              id: 'standard-edition',
              label: 'Atelier Reference Edition',
              groupName: 'Configuration',
              priceDelta: 0,
              stock: Number(body.stock ?? 15),
              badge: 'Signature',
            },
          ];

    const created = await Product.create({
      name,
      slug,
      subtitle: String(body.subtitle || 'Bespoke Architectural Instrument'),
      shortDescription: String(
        body.shortDescription ||
          'Precision-engineered in Grade-5 titanium and natural stone at Aurelia Atelier.'
      ),
      description: String(
        body.description ||
          'Hand-assembled and individually calibrated in our acoustic and horological studio.'
      ),
      category: String(body.category || 'Acoustics'),
      collectionSlug: String(body.collectionSlug || 'the-obsidian-series'),
      basePrice,
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
      currency: 'INR',
      sku,
      rating: 5.0,
      reviewCount: 1,
      isFeatured: Boolean(body.isFeatured ?? true),
      isNewLaunch: Boolean(body.isNewLaunch ?? true),
      heroImage,
      gallery: Array.isArray(body.gallery) ? body.gallery : [heroImage],
      finishVariants,
      specVariants,
      highlights: Array.isArray(body.highlights)
        ? body.highlights
        : ['5-Axis CNC Grade-5 Titanium Chassis', 'Individual Calibration Certificate'],
      specs: Array.isArray(body.specs)
        ? body.specs
        : [{ label: 'Material', value: 'Grade-5 Titanium & Solid Brass' }],
      storySections: Array.isArray(body.storySections) ? body.storySections : [],
    });

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_PRODUCT_CREATED',
      entityType: 'Product',
      entityId: created.slug,
      ipAddress: req.ip || '127.0.0.1',
      metadata: { name: created.name, basePrice: created.basePrice },
    });

    res.status(201).json({ product: created });
  } catch (err) {
    res.status(400).json({ error: 'PRODUCT_CREATE_ERROR', message: (err as Error).message });
  }
});

adminRouter.put('/admin/products/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const idOrSlug = String(req.params.id);
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const product = await Product.findOne(query);
    if (!product) {
      res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: 'Product not found.' });
      return;
    }

    const updates = req.body || {};
    if (updates.name !== undefined) product.name = String(updates.name);
    if (updates.subtitle !== undefined) product.subtitle = String(updates.subtitle);
    if (updates.shortDescription !== undefined)
      product.shortDescription = String(updates.shortDescription);
    if (updates.description !== undefined) product.description = String(updates.description);
    if (updates.category !== undefined) product.category = String(updates.category);
    if (updates.basePrice !== undefined) product.basePrice = Number(updates.basePrice);
    if (updates.isFeatured !== undefined) product.isFeatured = Boolean(updates.isFeatured);
    if (updates.isNewLaunch !== undefined) product.isNewLaunch = Boolean(updates.isNewLaunch);
    if (updates.heroImage !== undefined) product.heroImage = String(updates.heroImage);
    if (Array.isArray(updates.finishVariants)) product.finishVariants = updates.finishVariants;
    if (Array.isArray(updates.specVariants)) product.specVariants = updates.specVariants;
    if (updates.stock !== undefined && product.finishVariants.length > 0) {
      product.finishVariants[0].stock = Number(updates.stock);
    }

    await product.save();

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_PRODUCT_UPDATED',
      entityType: 'Product',
      entityId: product.slug,
      ipAddress: req.ip || '127.0.0.1',
      metadata: { basePrice: product.basePrice },
    });

    res.json({ product });
  } catch (err) {
    res.status(400).json({ error: 'PRODUCT_UPDATE_ERROR', message: (err as Error).message });
  }
});

adminRouter.delete('/admin/products/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const idOrSlug = String(req.params.id);
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const deleted = await Product.findOneAndDelete(query);
    if (!deleted) {
      res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: 'Product not found.' });
      return;
    }

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_PRODUCT_DELETED',
      entityType: 'Product',
      entityId: deleted.slug,
      ipAddress: req.ip || '127.0.0.1',
      severity: 'warning',
    });

    res.json({ deleted: true, slug: deleted.slug });
  } catch (err) {
    res.status(500).json({ error: 'PRODUCT_DELETE_ERROR', message: (err as Error).message });
  }
});

// ADMIN ORDERS & REFUNDS
adminRouter.get('/admin/orders', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_ORDERS_ERROR', message: (err as Error).message });
  }
});

adminRouter.patch('/admin/orders/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const idOrNumber = String(req.params.id);
    const query = mongoose.Types.ObjectId.isValid(idOrNumber)
      ? { _id: idOrNumber }
      : { orderNumber: idOrNumber.toUpperCase() };

    const order = await Order.findOne(query);
    if (!order) {
      res.status(404).json({ error: 'ORDER_NOT_FOUND', message: 'Order not found.' });
      return;
    }

    const { status, note } = req.body || {};
    const validStatuses = [
      'pending_payment',
      'confirmed',
      'atelier_inspection',
      'shipped',
      'delivered',
      'cancelled',
      'refunded',
    ];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'INVALID_STATUS', message: `Invalid order status: ${status}` });
      return;
    }

    order.status = status;
    order.timeline.push({
      status,
      title: `Status Updated to ${status.replace(/_/g, ' ').toUpperCase()}`,
      description: String(note || `Updated by Chief Curator (${req.user!.email}).`),
      timestamp: new Date(),
    });
    await order.save();

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_ORDER_STATUS_UPDATED',
      entityType: 'Order',
      entityId: order.orderNumber,
      ipAddress: req.ip || '127.0.0.1',
      metadata: { newStatus: status },
    });

    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: 'ORDER_STATUS_UPDATE_ERROR', message: (err as Error).message });
  }
});

adminRouter.post('/admin/orders/:id/refund', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const idOrNumber = String(req.params.id);
    const query = mongoose.Types.ObjectId.isValid(idOrNumber)
      ? { _id: idOrNumber }
      : { orderNumber: idOrNumber.toUpperCase() };

    const order = await Order.findOne(query);
    if (!order) {
      res.status(404).json({ error: 'ORDER_NOT_FOUND', message: 'Order not found.' });
      return;
    }

    const reason = String(req.body?.reason || 'Executive Concierge Refund Authorization');

    // Restore stock if not already refunded
    if (order.status !== 'refunded') {
      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.productId, 'finishVariants.id': item.finishId },
          { $inc: { 'finishVariants.$.stock': item.quantity } }
        );
      }
    }

    order.status = 'refunded';
    order.paymentStatus = 'refunded';
    order.timeline.push({
      status: 'refunded',
      title: 'Full Cryptographic Refund Issued & Inventory Restored',
      description: `${reason} — Authorized by ${req.user!.email}`,
      timestamp: new Date(),
    });
    await order.save();

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_ORDER_REFUNDED',
      entityType: 'Order',
      entityId: order.orderNumber,
      ipAddress: req.ip || '127.0.0.1',
      metadata: { refundedAmount: order.grandTotal, reason },
      severity: 'warning',
    });

    res.json({
      refunded: true,
      order,
    });
  } catch (err) {
    res.status(500).json({ error: 'ORDER_REFUND_ERROR', message: (err as Error).message });
  }
});

// ADMIN COUPONS
adminRouter.get('/admin/coupons', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    res.json({ coupons });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_COUPONS_ERROR', message: (err as Error).message });
  }
});

adminRouter.post('/admin/coupons', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      code,
      description = 'Bespoke Atelier Privilege Code',
      discountType = 'percentage',
      discountValue = 10,
      minOrderAmount = 25000,
      maxDiscountAmount = 20000,
      usageLimit = 200,
      expiresAt,
    } = req.body || {};

    if (!code) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Coupon code is required.' });
      return;
    }

    const coupon = await Coupon.create({
      code: String(code).toUpperCase().trim(),
      description: String(description),
      discountType: discountType === 'fixed' ? 'fixed' : 'percentage',
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount),
      maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : undefined,
      usageLimit: Number(usageLimit),
      isActive: true,
      expiresAt: expiresAt ? new Date(expiresAt) : new Date('2027-12-31T23:59:59Z'),
    });

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_COUPON_CREATED',
      entityType: 'Coupon',
      entityId: coupon.code,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.status(201).json({ coupon });
  } catch (err) {
    res.status(400).json({ error: 'COUPON_CREATE_ERROR', message: (err as Error).message });
  }
});

adminRouter.patch('/admin/coupons/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const idOrCode = String(req.params.id);
    const query = mongoose.Types.ObjectId.isValid(idOrCode)
      ? { _id: idOrCode }
      : { code: idOrCode.toUpperCase() };

    const coupon = await Coupon.findOne(query);
    if (!coupon) {
      res.status(404).json({ error: 'COUPON_NOT_FOUND', message: 'Coupon not found.' });
      return;
    }

    if (req.body?.isActive !== undefined) {
      coupon.isActive = Boolean(req.body.isActive);
    }
    if (req.body?.discountValue !== undefined) {
      coupon.discountValue = Number(req.body.discountValue);
    }
    await coupon.save();

    res.json({ coupon });
  } catch (err) {
    res.status(400).json({ error: 'COUPON_UPDATE_ERROR', message: (err as Error).message });
  }
});

// ADMIN CUSTOMERS, AUDIT LOGS & SITE SETTINGS
adminRouter.get('/admin/customers', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const users = await User.find()
      .select('-passwordHash -mfaSecret')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ customers: users });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_CUSTOMERS_ERROR', message: (err as Error).message });
  }
});

adminRouter.get('/admin/audit-logs', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ auditLogs: logs });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_AUDIT_LOGS_ERROR', message: (err as Error).message });
  }
});

adminRouter.get('/admin/settings', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_SETTINGS_ERROR', message: (err as Error).message });
  }
});

adminRouter.put('/admin/settings', async (req: AuthenticatedRequest, res: Response) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }

    const {
      brandName,
      announcementText,
      announcementEnabled,
      freeShippingThreshold,
      gstRatePercent,
      conciergeEmail,
      conciergePhone,
      featuredCollectionSlug,
      maintenanceMode,
    } = req.body || {};

    if (brandName !== undefined) settings.brandName = String(brandName);
    if (announcementText !== undefined) settings.announcementText = String(announcementText);
    if (announcementEnabled !== undefined)
      settings.announcementEnabled = Boolean(announcementEnabled);
    if (freeShippingThreshold !== undefined)
      settings.freeShippingThreshold = Number(freeShippingThreshold);
    if (gstRatePercent !== undefined) settings.gstRatePercent = Number(gstRatePercent);
    if (conciergeEmail !== undefined) settings.conciergeEmail = String(conciergeEmail);
    if (conciergePhone !== undefined) settings.conciergePhone = String(conciergePhone);
    if (featuredCollectionSlug !== undefined)
      settings.featuredCollectionSlug = String(featuredCollectionSlug);
    if (maintenanceMode !== undefined) settings.maintenanceMode = Boolean(maintenanceMode);

    await settings.save();

    await AuditLog.create({
      actorId: String(req.user!._id),
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ADMIN_SETTINGS_UPDATED',
      entityType: 'SiteSettings',
      entityId: String(settings._id),
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'ADMIN_SETTINGS_UPDATE_ERROR', message: (err as Error).message });
  }
});
