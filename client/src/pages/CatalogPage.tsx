import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Star,
  Heart,
  ShoppingBag,
  Sparkles,
  X,
  Eye,
  Trash2,
} from 'lucide-react';
import {
  FLAGSHIP_CATEGORIES,
  FLAGSHIP_COLLECTIONS,
  FLAGSHIP_PRODUCTS,
  formatPrice,
} from '../data/flagshipCatalog';
import { useCommerceStore } from '../store/useCommerceStore';
import { commerceApi } from '../lib/api';
import type { Product } from '../types/commerce';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';
  const collectionParam = searchParams.get('collection') || 'all';

  const {
    currency,
    wishlistIds,
    toggleWishlist,
    addToCart,
    recentlyViewedSlugs,
    clearRecentlyViewed,
    privacyConsents,
  } = useCommerceStore();

  const [products, setProducts] = useState<Product[]>(FLAGSHIP_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(500000);
  const [onlyExclusive, setOnlyExclusive] = useState(false);

  useEffect(() => {
    document.title = 'Digital Showroom & Catalog | AURELIA ATELIER';
    commerceApi.getCatalog().then((res) => {
      if (res.products?.length) {
        setProducts(res.products);
      }
    });
  }, []);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (categoryParam !== 'all' && p.categorySlug !== categoryParam) return false;
        if (collectionParam !== 'all' && p.collectionSlug !== collectionParam) return false;
        if (p.basePrice > maxPrice) return false;
        if (onlyExclusive && !p.isExclusive) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            p.name.toLowerCase().includes(q) ||
            p.subtitle.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q) ||
            p.tags?.some((t) => t.toLowerCase().includes(q));
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.basePrice - b.basePrice;
        if (sortBy === 'price-desc') return b.basePrice - a.basePrice;
        if (sortBy === 'rating') return b.ratingAverage - a.ratingAverage;
        if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, categoryParam, collectionParam, maxPrice, onlyExclusive, searchQuery, sortBy]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedSlugs
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p)),
    [recentlyViewedSlugs, products]
  );

  const handleCategoryChange = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const handleCollectionChange = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('collection');
    else next.set('collection', slug);
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Header Banner */}
      <div className="border-b border-[var(--border-subtle)] pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AURELIA DIGITAL FLAGSHIP ARCHIVE</span>
          </div>
          <h1 className="font-serif-editorial text-4xl sm:text-6xl mt-2">
            Bespoke Instruments & Monoliths
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
            Every instrument is milled to order or allocated from our climate-controlled vaults in Geneva and Bengaluru, complete with individual calibration certificates.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full lg:w-80 relative">
          <Search className="w-4 h-4 text-[var(--accent-gold)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, titanium, 6K, planar..."
            aria-label="Filter catalog products"
            className="w-full pl-11 pr-4 py-3 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Category & Filter Control Bar */}
      <div className="space-y-6">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider cursor-pointer transition-all ${
              categoryParam === 'all'
                ? 'bg-[var(--accent-gold)] text-black font-semibold'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
            }`}
          >
            All Disciplines ({products.length})
          </button>
          {FLAGSHIP_CATEGORIES.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider cursor-pointer transition-all ${
                categoryParam === cat.slug
                  ? 'bg-[var(--accent-gold)] text-black font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Secondary Filter Bar */}
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <SlidersHorizontal className="w-4 h-4 text-[var(--accent-gold)]" />
              <span>Collection:</span>
              <select
                value={collectionParam}
                onChange={(e) => handleCollectionChange(e.target.value)}
                aria-label="Filter by Collection"
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="all">All Collections</option>
                {FLAGSHIP_COLLECTIONS.map((col) => (
                  <option key={col._id} value={col.slug}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <label htmlFor="price-range">Max Price:</label>
              <input
                id="price-range"
                type="range"
                min={25000}
                max={500000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-[var(--accent-gold)] cursor-pointer"
              />
              <span className="font-mono-tech text-[var(--accent-gold)]">
                {formatPrice(maxPrice, currency)}
              </span>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyExclusive}
                onChange={(e) => setOnlyExclusive(e.target.checked)}
                className="accent-[var(--accent-gold)] rounded"
              />
              <span>Atelier Exclusives Only</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              Showing {filteredProducts.length} of {products.length}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products by"
              className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="featured">Sort: Curator Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Collector Rating</option>
              <option value="newest">Newest Releases</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="luxury-card rounded-3xl p-14 text-center space-y-4">
          <h2 className="font-serif-editorial text-3xl">No Matching Instruments Found</h2>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            No instruments matched your active filters. Reset filters to view the complete flagship collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchParams({});
              setSearchQuery('');
              setMaxPrice(500000);
              setOnlyExclusive(false);
            }}
            className="px-6 py-2.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer inline-flex items-center gap-2"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlistIds.includes(product._id);
            const finishes = product.finishes?.length
              ? product.finishes
              : FLAGSHIP_PRODUCTS[0].finishes;
            const specs = product.specs?.length
              ? product.specs
              : FLAGSHIP_PRODUCTS[0].specs;

            return (
              <article
                key={product._id}
                className="luxury-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-72 overflow-hidden bg-[var(--bg-canvas)]">
                    <Link to={`/product/${product.slug}`}>
                      <img
                        src={product.heroImage}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>

                    <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                      {product.isExclusive && (
                        <span className="px-3 py-1 rounded-full bg-black/80 text-[#c9a96e] text-[10px] font-mono-tech uppercase tracking-wider border border-[#c9a96e]/40">
                          Numbered Exclusive
                        </span>
                      )}
                      {product.supports360 && (
                        <span className="px-3 py-1 rounded-full bg-black/70 text-white text-[10px] font-mono-tech uppercase tracking-wider">
                          360° Studio View
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product._id)}
                      aria-label={`Toggle wishlist for ${product.name}`}
                      className="absolute top-4 right-4 p-2.5 rounded-full bg-black/65 text-white hover:text-[#c9a96e] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWishlisted ? 'fill-[#c9a96e] text-[#c9a96e]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-7 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono-tech text-[var(--text-muted)]">
                      <span>{product.sku}</span>
                      <span className="flex items-center gap-1 text-[var(--accent-gold)]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {product.ratingAverage} ({product.ratingCount})
                      </span>
                    </div>

                    <Link to={`/product/${product.slug}`} className="block">
                      <h2 className="font-serif-editorial text-3xl text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                        {product.name}
                      </h2>
                    </Link>

                    <p className="text-xs font-medium text-[var(--accent-gold)]">
                      {product.subtitle}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {product.shortDescription}
                    </p>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <div className="flex items-center gap-1.5">
                        {finishes.map((f) => (
                          <span
                            key={f.id}
                            title={f.name}
                            className="w-4 h-4 rounded-full border border-white/25"
                            style={{ backgroundColor: f.hex }}
                          />
                        ))}
                      </div>
                      <span className="text-emerald-400 font-mono-tech">
                        ● {product.stockQuantity} in Vault
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-7 pb-7 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[var(--text-muted)] block">
                      Starting Investment
                    </span>
                    <span className="font-mono-tech text-xl font-semibold text-[var(--text-primary)]">
                      {formatPrice(product.basePrice, currency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          product,
                          finish: finishes[0],
                          spec: specs[0],
                          quantity: 1,
                        })
                      }
                      className="px-4 py-2.5 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                      <span>Quick Add</span>
                    </button>
                    <Link
                      to={`/product/${product.slug}`}
                      className="px-5 py-2.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-wider"
                    >
                      Configure
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Privacy-Conscious Recently Viewed Shelf */}
      {recentlyViewedProducts.length > 0 && (
        <section className="pt-8 border-t border-[var(--border-subtle)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[var(--accent-gold)]" />
              <h2 className="font-serif-editorial text-2xl">
                Recently Inspected in Your Session
              </h2>
              <span className="text-[10px] font-mono-tech uppercase px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                {privacyConsents.preferences ? 'Local Device Storage Only' : 'Paused'}
              </span>
            </div>
            <button
              type="button"
              onClick={clearRecentlyViewed}
              className="text-xs text-[var(--text-muted)] hover:text-red-400 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Viewing History</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyViewedProducts.map((item) => (
              <Link
                key={item._id}
                to={`/product/${item.slug}`}
                className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center gap-3.5 transition-all"
              >
                <img
                  src={item.heroImage}
                  alt={item.name}
                  className="w-14 h-14 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs font-mono-tech text-[var(--accent-gold)] mt-0.5">
                    {formatPrice(item.basePrice, currency)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
