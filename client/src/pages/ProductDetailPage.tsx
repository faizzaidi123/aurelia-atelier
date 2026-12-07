import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Heart,
  ShoppingBag,
  Sparkles,
  ZoomIn,
  Check,
  Award,
  ChevronRight,
  Box,
} from 'lucide-react';
import { FLAGSHIP_PRODUCTS, formatPrice } from '../data/flagshipCatalog';
import { commerceApi } from '../lib/api';
import { useCommerceStore } from '../store/useCommerceStore';
import type { Product, Review } from '../types/commerce';

export const ProductDetailPage: React.FC = () => {
  const { slug = 'aurelia-monolith-m1' } = useParams<{ slug: string }>();
  const {
    currency,
    addToCart,
    wishlistIds,
    toggleWishlist,
    recordRecentlyViewed,
  } = useCommerceStore();

  const fallbackProduct =
    FLAGSHIP_PRODUCTS.find((p) => p.slug === slug) || FLAGSHIP_PRODUCTS[0];

  const [product, setProduct] = useState<Product>(fallbackProduct);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(
    FLAGSHIP_PRODUCTS.filter((p) => p.slug !== fallbackProduct.slug).slice(0, 3)
  );

  const finishes = product.finishes?.length ? product.finishes : fallbackProduct.finishes;
  const specs = product.specs?.length ? product.specs : fallbackProduct.specs;

  const [selectedFinish, setSelectedFinish] = useState(finishes[0]);
  const [selectedSpec, setSelectedSpec] = useState(specs[0]);
  const [activeImage, setActiveImage] = useState(product.heroImage);
  const [engravingText, setEngravingText] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Interactive 360-degree & Zoom inspection state
  const [viewMode, setViewMode] = useState<'gallery' | '360' | 'zoom'>('gallery');
  const [rotationAngle, setRotationAngle] = useState(0);
  const [zoomCoords, setZoomCoords] = useState({ x: 50, y: 50 });

  // Review submission state
  const [reviewName, setReviewName] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    let mounted = true;
    commerceApi.getProductBySlug(slug).then((data) => {
      if (!mounted) return;
      const mergedProduct: Product = {
        ...fallbackProduct,
        ...data.product,
        finishes: data.product.finishes?.length
          ? data.product.finishes
          : fallbackProduct.finishes,
        specs: data.product.specs?.length ? data.product.specs : fallbackProduct.specs,
        technicalSpecs: data.product.technicalSpecs?.length
          ? data.product.technicalSpecs
          : fallbackProduct.technicalSpecs,
        storyHighlights: data.product.storyHighlights?.length
          ? data.product.storyHighlights
          : fallbackProduct.storyHighlights,
      };
      setProduct(mergedProduct);
      setSelectedFinish(mergedProduct.finishes[0]);
      setSelectedSpec(mergedProduct.specs[0]);
      setActiveImage(mergedProduct.heroImage);
      setReviews(data.reviews);
      setRelatedProducts(data.related);
      document.title = `${mergedProduct.name} — ${mergedProduct.subtitle} | AURELIA ATELIER`;
    });
    recordRecentlyViewed(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const liveUnitPrice = useMemo(
    () =>
      product.basePrice +
      (selectedFinish?.priceDelta || 0) +
      (selectedSpec?.priceDelta || 0),
    [product.basePrice, selectedFinish, selectedSpec]
  );

  const liveSku = `${product.sku}-${selectedFinish?.skuSuffix || 'STD'}-${
    selectedSpec?.skuSuffix || 'BASE'
  }`;

  const isWishlisted = wishlistIds.includes(product._id);

  // Structured Data JSON-LD for SEO (Product + BreadcrumbList)
  const jsonLdData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.shortDescription,
      sku: liveSku,
      image: [product.heroImage, ...(product.gallery || [])],
      brand: {
        '@type': 'Brand',
        name: 'AURELIA ATELIER',
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: liveUnitPrice,
        availability:
          product.stockQuantity > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.ratingAverage,
        reviewCount: product.ratingCount,
      },
    }),
    [product, liveSku, liveUnitPrice]
  );

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewTitle.trim() || !reviewComment.trim()) return;
    const created = await commerceApi.submitReview(product.slug, {
      userName: reviewName,
      title: reviewTitle,
      comment: reviewComment,
      rating: reviewRating,
    });
    setReviews((prev) => [created, ...prev]);
    setReviewSubmitted(true);
    setReviewName('');
    setReviewTitle('');
    setReviewComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-28 space-y-20">
      {/* Inject SEO JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Link to="/" className="hover:text-[var(--text-primary)]">
          Showroom
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          to={`/catalog?category=${product.categorySlug}`}
          className="hover:text-[var(--text-primary)]"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[var(--accent-gold)] font-medium">{product.name}</span>
      </nav>

      {/* Main Product Configurator & Studio Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Sticky Gallery + 360° Studio + Loupe Zoom */}
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-full p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`px-4 py-1.5 rounded-full text-xs font-mono-tech uppercase tracking-wider cursor-pointer ${
                  viewMode === 'gallery'
                    ? 'bg-[var(--accent-gold)] text-black font-semibold'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Studio Gallery
              </button>
              <button
                type="button"
                onClick={() => setViewMode('360')}
                className={`px-4 py-1.5 rounded-full text-xs font-mono-tech uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                  viewMode === '360'
                    ? 'bg-[var(--accent-gold)] text-black font-semibold'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>360° Orbital Inspect</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('zoom')}
                className={`px-4 py-1.5 rounded-full text-xs font-mono-tech uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'zoom'
                    ? 'bg-[var(--accent-gold)] text-black font-semibold'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Macro Loupe</span>
              </button>
            </div>

            <span className="text-xs font-mono-tech text-[var(--text-muted)]">
              SKU: {liveSku}
            </span>
          </div>

          {/* Primary Viewport */}
          <div
            className="relative rounded-3xl overflow-hidden luxury-card bg-[var(--bg-canvas)] h-[420px] sm:h-[520px] flex items-center justify-center"
            onMouseMove={(e) => {
              if (viewMode !== 'zoom') return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomCoords({ x, y });
            }}
          >
            <img
              src={activeImage}
              alt={product.name}
              style={
                viewMode === '360'
                  ? {
                      transform: `perspective(1000px) rotateY(${rotationAngle}deg) scale(1.04)`,
                      transition: 'transform 0.15s ease-out',
                    }
                  : viewMode === 'zoom'
                  ? {
                      transformOrigin: `${zoomCoords.x}% ${zoomCoords.y}%`,
                      transform: 'scale(1.85)',
                    }
                  : undefined
              }
              className="w-full h-full object-cover transition-transform duration-300"
            />

            {/* Finish Swatch Badge Overlay */}
            <div className="absolute bottom-5 left-5 px-4 py-2 rounded-full luxury-glass flex items-center gap-2.5 text-xs">
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/40"
                style={{ backgroundColor: selectedFinish?.hex }}
              />
              <span className="text-[var(--text-primary)] font-medium">
                {selectedFinish?.name}
              </span>
            </div>

            {viewMode === '360' && (
              <div className="absolute bottom-5 right-5 left-5 sm:left-auto sm:w-72 p-4 rounded-2xl luxury-glass space-y-2">
                <div className="flex justify-between text-[10px] font-mono-tech uppercase text-[var(--accent-gold)]">
                  <span>360° Orbital Angle</span>
                  <span>{rotationAngle}°</span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={rotationAngle}
                  onChange={(e) => setRotationAngle(Number(e.target.value))}
                  aria-label="Rotate 360 degree product preview"
                  className="w-full accent-[var(--accent-gold)] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {(product.gallery?.length ? product.gallery : [product.heroImage]).map(
              (imgUrl, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setActiveImage(imgUrl);
                    setViewMode('gallery');
                  }}
                  className={`w-24 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${
                    activeImage === imgUrl
                      ? 'border-[var(--accent-gold)] scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              )
            )}
          </div>
        </div>

        {/* Right Bespoke Configuration Column */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)]">
                {product.collectionName}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-mono-tech text-[var(--accent-gold)]">
                <Star className="w-4 h-4 fill-current" />
                {product.ratingAverage} ({product.ratingCount} Reviews)
              </span>
            </div>

            <h1 className="font-serif-editorial text-4xl sm:text-5xl text-[var(--text-primary)]">
              {product.name}
            </h1>
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              {product.subtitle}
            </p>

            <div className="pt-2 flex items-baseline gap-3">
              <span className="font-mono-tech text-3xl font-semibold text-[var(--text-primary)]">
                {formatPrice(liveUnitPrice, currency)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono-tech text-sm text-[var(--text-muted)] line-through">
                  {formatPrice(product.compareAtPrice, currency)}
                </span>
              )}
              <span className="text-[11px] text-emerald-400 font-mono-tech ml-auto">
                ● {product.stockQuantity} Serialized Units Ready
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-2">
              {product.editorialDescription}
            </p>
          </div>

          {/* Step 1: Finish Selection */}
          <div className="space-y-3">
            <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
              1. Finish Metallurgy —{' '}
              <strong className="text-[var(--text-primary)]">{selectedFinish?.name}</strong>
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {finishes.map((fin) => {
                const active = fin.id === selectedFinish?.id;
                return (
                  <button
                    key={fin.id}
                    type="button"
                    onClick={() => setSelectedFinish(fin)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      active
                        ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-6 h-6 rounded-full border border-white/30"
                        style={{ backgroundColor: fin.hex }}
                      />
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {fin.name}
                      </span>
                    </div>
                    <span className="text-xs font-mono-tech text-[var(--accent-gold)]">
                      {fin.priceDelta === 0
                        ? 'Included'
                        : `+${formatPrice(fin.priceDelta, currency)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Architecture Specification */}
          <div className="space-y-3">
            <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
              2. Architecture & Capacity
            </label>
            <div className="space-y-2.5">
              {specs.map((spec) => {
                const active = spec.id === selectedSpec?.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSelectedSpec(spec)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-4 cursor-pointer ${
                      active
                        ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {spec.label}
                        </span>
                        {active && <Check className="w-4 h-4 text-[var(--accent-gold)]" />}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {spec.description}
                      </p>
                    </div>
                    <span className="text-xs font-mono-tech text-[var(--accent-gold)] flex-shrink-0">
                      {spec.priceDelta === 0
                        ? 'Included'
                        : `+${formatPrice(spec.priceDelta, currency)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Complimentary Laser Monogramming */}
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="engraving-input"
                className="text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-gold)] flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>3. Complimentary Diamond Laser Monogram</span>
              </label>
              <span className="text-[10px] text-[var(--text-muted)]">Optional • Free</span>
            </div>
            <input
              id="engraving-input"
              type="text"
              maxLength={28}
              value={engravingText}
              onChange={(e) => setEngravingText(e.target.value)}
              placeholder="E.g., INITIALS OR EDITION MARK (MAX 28 CHARS)"
              className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono-tech text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
            />
          </div>

          {/* Purchase CTA Controls */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-3 text-sm cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 text-xs font-mono-tech">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="px-3 py-3 text-sm cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart({
                    product,
                    finish: selectedFinish,
                    spec: selectedSpec,
                    quantity,
                    engravingText,
                  })
                }
                className="flex-1 py-4 px-6 rounded-full bg-[var(--accent-gold)] text-black font-semibold text-xs uppercase tracking-[0.2em] hover:opacity-95 transition-opacity flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  Add to Atelier Bag • {formatPrice(liveUnitPrice * quantity, currency)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                aria-label="Save to Wishlist"
                className="p-4 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-primary)] cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' : ''
                  }`}
                />
              </button>
            </div>

            {/* Delivery & Vault Guarantees */}
            <div className="grid grid-cols-3 gap-2 pt-3 text-[11px] text-[var(--text-secondary)]">
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[var(--accent-gold)] flex-shrink-0" />
                <span>{product.deliveryEstimateDays || '2–4 Business Days'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-gold)] flex-shrink-0" />
                <span>{product.warrantyYears || 3}-Year Vault Care</span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[var(--accent-gold)] flex-shrink-0" />
                <span>14-Day Concierge Return</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Architecture & Specifications Matrix */}
      <section className="rounded-3xl luxury-card p-8 sm:p-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <span className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
              ENGINEERING DOSSIER
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl mt-1">
              Technical Specifications & Tolerances
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono-tech">
            <Award className="w-4 h-4 text-[var(--accent-gold)]" />
            {product.craftsmanshipNotes}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(product.technicalSpecs || []).map((spec) => (
            <div
              key={spec.label}
              className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
            >
              <dt className="text-[11px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                {spec.label}
              </dt>
              <dd className="text-sm text-[var(--text-primary)] mt-1.5 font-medium">
                {spec.value}
              </dd>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Collector Reviews & Submission */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
              VERIFIED OWNER REGISTRY
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl mt-1">
              Collector Impressions ({reviews.length})
            </h2>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              Be the first verified collector to record an impression for {product.name}.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[var(--accent-gold)]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono-tech uppercase text-emerald-400">
                      ✓ Verified Serialized Owner
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-2xl">{rev.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {rev.comment}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                    <strong className="text-[var(--text-primary)]">{rev.userName}</strong> •{' '}
                    {rev.userTitle || 'Private Collector'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit a Verified Review Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="p-7 rounded-3xl luxury-card space-y-4"
          >
            <h3 className="font-serif-editorial text-2xl">Record Your Impression</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Share your acoustic, optical, or horological experience with fellow collectors.
            </p>

            {reviewSubmitted && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                ✓ Thank you. Your collector review has been published to the registry.
              </div>
            )}

            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                Your Name & Title
              </label>
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="e.g. Kabir Malhotra, Principal Colorist"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                Rating
              </label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
              >
                <option value={5}>5 Stars — Reference Masterpiece</option>
                <option value={4}>4 Stars — Exceptional Craft</option>
                <option value={3}>3 Stars — Satisfactory</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                Headline
              </label>
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summarize your impression..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                Detailed Review
              </label>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Describe build quality, acoustics, or display performance..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Publish Collector Review
            </button>
          </form>
        </div>
      </section>

      {/* Related Companion Instruments */}
      <section className="space-y-6 pt-8 border-t border-[var(--border-subtle)]">
        <h2 className="font-serif-editorial text-3xl">Companion Atelier Instruments</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedProducts.map((rel) => (
            <Link
              key={rel._id}
              to={`/product/${rel.slug}`}
              className="luxury-card rounded-2xl overflow-hidden flex items-center gap-4 p-4 group"
            >
              <img
                src={rel.heroImage}
                alt={rel.name}
                className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
              />
              <div>
                <h3 className="font-serif-editorial text-xl text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                  {rel.name}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                  {rel.subtitle}
                </p>
                <p className="text-xs font-mono-tech text-[var(--accent-gold)] mt-1">
                  {formatPrice(rel.basePrice, currency)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Sticky Mobile / Bottom Purchase Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 luxury-glass border-t border-[var(--border-subtle)] py-3 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-[var(--text-primary)]">{product.name}</p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {selectedFinish?.name} • {selectedSpec?.label}
            </p>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="font-mono-tech text-lg font-semibold text-[var(--accent-gold)]">
              {formatPrice(liveUnitPrice * quantity, currency)}
            </span>
            <button
              type="button"
              onClick={() =>
                addToCart({
                  product,
                  finish: selectedFinish,
                  spec: selectedSpec,
                  quantity,
                  engravingText,
                })
              }
              className="px-6 py-2.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
