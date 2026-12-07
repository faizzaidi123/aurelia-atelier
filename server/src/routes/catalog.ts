import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  Category,
  Collection,
  Product,
  Review,
  SiteSettings,
  AuditLog,
} from '../models/index.js';
import { AuthenticatedRequest } from '../middleware/security.js';

export const catalogRouter = Router();

catalogRouter.get('/categories', async (_req: Request, res: Response) => {
  try {
    const [categories, collections, settings] = await Promise.all([
      Category.find().sort({ order: 1 }).lean(),
      Collection.find().lean(),
      SiteSettings.findOne().lean(),
    ]);
    res.json({
      categories,
      collections,
      settings,
    });
  } catch (err) {
    res.status(500).json({ error: 'CATALOG_ERROR', message: (err as Error).message });
  }
});

catalogRouter.get('/products/autocomplete', async (req: Request, res: Response) => {
  try {
    const rawQuery = String(req.query.q || '').trim();
    if (!rawQuery) {
      const featured = await Product.find({ isFeatured: true })
        .select('name slug subtitle category basePrice heroImage rating')
        .limit(5)
        .lean();
      res.json({ suggestions: featured });
      return;
    }

    const escaped = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    const suggestions = await Product.find({
      $or: [{ name: regex }, { subtitle: regex }, { category: regex }, { shortDescription: regex }],
    })
      .select('name slug subtitle category basePrice heroImage rating isNewLaunch')
      .limit(6)
      .lean();

    res.json({ suggestions });
  } catch (err) {
    res.status(500).json({ error: 'AUTOCOMPLETE_ERROR', message: (err as Error).message });
  }
});

catalogRouter.get('/products', async (req: Request, res: Response) => {
  try {
    const {
      category,
      collection,
      search,
      q,
      minPrice,
      maxPrice,
      featured,
      newLaunch,
      inStock,
      sort = 'featured',
    } = req.query;

    const filter: Record<string, unknown> = {};

    if (category && category !== 'all' && category !== 'All') {
      const catStr = String(category).trim();
      const escapedCat = catStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { category: new RegExp(`^${escapedCat}$`, 'i') },
        { category: new RegExp(escapedCat.replace(/-/g, ' '), 'i') },
      ];
    }

    if (collection && collection !== 'all') {
      filter.collectionSlug = String(collection).toLowerCase().trim();
    }

    const searchQuery = String(search || q || '').trim();
    if (searchQuery) {
      const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$and = [
        ...(Array.isArray(filter.$and) ? filter.$and : []),
        {
          $or: [
            { name: regex },
            { subtitle: regex },
            { shortDescription: regex },
            { category: regex },
            { sku: regex },
          ],
        },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        priceFilter.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        priceFilter.$lte = Number(maxPrice);
      }
      if (Object.keys(priceFilter).length > 0) {
        filter.basePrice = priceFilter;
      }
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (newLaunch === 'true') {
      filter.isNewLaunch = true;
    }

    if (inStock === 'true') {
      filter['finishVariants.stock'] = { $gt: 0 };
    }

    let sortSpec: Record<string, 1 | -1> = { isFeatured: -1, basePrice: -1 };
    if (sort === 'price_asc' || sort === 'price-asc') {
      sortSpec = { basePrice: 1 };
    } else if (sort === 'price_desc' || sort === 'price-desc') {
      sortSpec = { basePrice: -1 };
    } else if (sort === 'rating') {
      sortSpec = { rating: -1, reviewCount: -1 };
    } else if (sort === 'newest') {
      sortSpec = { isNewLaunch: -1, createdAt: -1 };
    }

    const products = await Product.find(filter).sort(sortSpec).lean();
    res.json({
      products,
      total: products.length,
    });
  } catch (err) {
    res.status(500).json({ error: 'PRODUCTS_FETCH_ERROR', message: (err as Error).message });
  }
});

catalogRouter.get('/products/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug).toLowerCase().trim();
    const product = await Product.findOne({ slug }).lean();
    if (!product) {
      res.status(404).json({
        error: 'PRODUCT_NOT_FOUND',
        message: `Instrument "${slug}" was not found in the Atelier catalog.`,
      });
      return;
    }

    const [reviews, relatedProducts] = await Promise.all([
      Review.find({ productSlug: slug }).sort({ createdAt: -1 }).lean(),
      Product.find({
        slug: { $ne: slug },
        $or: [{ category: product.category }, { collectionSlug: product.collectionSlug }],
      })
        .limit(3)
        .lean(),
    ]);

    res.json({
      product,
      reviews,
      relatedProducts,
    });
  } catch (err) {
    res.status(500).json({ error: 'PRODUCT_DETAIL_ERROR', message: (err as Error).message });
  }
});

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(3).max(120),
  comment: z.string().min(10).max(1500),
  authorName: z.string().min(2).max(80).optional(),
  finishPurchased: z.string().max(80).optional(),
});

catalogRouter.post('/products/:slug/reviews', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const slug = String(req.params.slug).toLowerCase().trim();
    const product = await Product.findOne({ slug });
    if (!product) {
      res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: 'Instrument not found.' });
      return;
    }

    const parsed = reviewSchema.safeParse({
      ...req.body,
      rating: Number(req.body?.rating),
    });

    if (!parsed.success) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Invalid review submission.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const authorName = req.user?.name || parsed.data.authorName || 'Private Atelier Collector';
    const authorTier = req.user?.tier || 'Verified Collector';

    const createdReview = await Review.create({
      productId: product._id,
      productSlug: product.slug,
      userId: req.user?._id || null,
      authorName,
      authorTier,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      finishPurchased:
        parsed.data.finishPurchased || product.finishVariants[0]?.name || 'Obsidian Titanium',
      isVerifiedPurchase: true,
    });

    const allReviews = await Review.find({ productSlug: product.slug });
    const avgRating =
      allReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, allReviews.length);
    product.rating = Number(avgRating.toFixed(2));
    product.reviewCount = allReviews.length;
    await product.save();

    await AuditLog.create({
      actorId: req.user ? String(req.user._id) : 'guest',
      actorEmail: req.user?.email || 'collector@aurelia.luxury',
      actorRole: req.user?.role || 'customer',
      action: 'REVIEW_SUBMITTED',
      entityType: 'Product',
      entityId: product.slug,
      ipAddress: req.ip || '127.0.0.1',
      metadata: { rating: parsed.data.rating, title: parsed.data.title },
    });

    res.status(201).json({
      review: createdReview,
      productRating: product.rating,
      reviewCount: product.reviewCount,
    });
  } catch (err) {
    res.status(500).json({ error: 'REVIEW_CREATE_ERROR', message: (err as Error).message });
  }
});
