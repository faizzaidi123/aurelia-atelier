import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  Award,
  Layers,
  Cpu,
  Volume2,
  Star,
  Heart,
  Check,
  ShoppingBag,
} from 'lucide-react';
import {
  FLAGSHIP_CATEGORIES,
  FLAGSHIP_COLLECTIONS,
  FLAGSHIP_PRODUCTS,
  FLAGSHIP_REVIEWS,
  formatPrice,
} from '../data/flagshipCatalog';
import { useCommerceStore } from '../store/useCommerceStore';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { currency, addToCart, wishlistIds, toggleWishlist } = useCommerceStore();

  // Interactive Homepage Product Configurator State (Section 5)
  const showcaseProduct = FLAGSHIP_PRODUCTS[0]; // Aurelia Monolith M1
  const [selectedFinish, setSelectedFinish] = useState(showcaseProduct.finishes[0]);
  const [selectedSpec, setSelectedSpec] = useState(showcaseProduct.specs[0]);
  const [activeStoryTab, setActiveStoryTab] = useState<'metallurgy' | 'optics' | 'acoustics'>('metallurgy');

  const configuredPrice =
    showcaseProduct.basePrice + selectedFinish.priceDelta + selectedSpec.priceDelta;

  return (
    <div className="space-y-28 pb-24">
      {/* =====================================================================
          SECTION 2 & 3: IMMERSIVE HERO & EDITORIAL HEADLINE
          ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] pt-10 pb-20 lg:py-24">
        {/* Subtle radial atmospheric gold spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(201,169,110,0.45) 0%, rgba(201,169,110,0.05) 55%, transparent 75%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                <span className="text-[11px] font-mono-tech uppercase tracking-[0.22em] text-[var(--accent-gold)]">
                  SERIES 01 // THE MONOLITH COMMISSION
                </span>
              </div>

              <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-7xl leading-[1.03] tracking-tight font-medium">
                Architecture You Can Hold.{' '}
                <span className="gold-gradient-text italic font-normal">
                  Silence You Can Hear.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
                Carved from solid aerospace Grade-5 titanium billets and calibrated to master-reference tolerances. Experience Aurelia Monolith M1, Aether One Planar Acoustics, and Chronos Sapphire Horology.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/product/aurelia-monolith-m1"
                  className="px-7 py-4 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-[0.2em] hover:opacity-90 transition-all inline-flex items-center gap-2.5 shadow-lg"
                >
                  <span>Commission Monolith M1</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/catalog"
                  className="px-7 py-4 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:border-[var(--accent-gold)] transition-all inline-flex items-center gap-2"
                >
                  <span>Explore Digital Showroom</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--accent-gold)]" />
                </Link>
              </div>

              <div className="pt-6 grid grid-cols-3 gap-6 border-t border-[var(--border-subtle)]">
                <div>
                  <p className="font-mono-tech text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                    19 hrs
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                    5-Axis CNC Milling
                  </p>
                </div>
                <div>
                  <p className="font-mono-tech text-xl sm:text-2xl font-semibold text-[var(--accent-gold)]">
                    ΔE &lt; 0.4
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                    6K Tandem Micro-OLED
                  </p>
                </div>
                <div>
                  <p className="font-mono-tech text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                    5-Year
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mt-0.5">
                    Atelier Vault Care
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden luxury-card group">
                <img
                  src="/images/products/hero-flagship.jpg"
                  alt="Aurelia Monolith M1 CNC Titanium Workstation"
                  className="w-full h-[420px] sm:h-[520px] object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase tracking-[0.24em] text-[#c9a96e]">
                      SERIALIZED EDITION // 001–500
                    </span>
                    <h2 className="font-serif-editorial text-3xl mt-1">
                      Aurelia Monolith M1
                    </h2>
                    <p className="text-xs text-zinc-300">
                      16.2" 6K Tandem Micro-OLED • Grade-5 Titanium • 28h Autonomy
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tech text-lg font-semibold text-[#c9a96e]">
                      {formatPrice(289000, currency)}
                    </span>
                    <Link
                      to="/product/aurelia-monolith-m1"
                      className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#c9a96e] transition-colors"
                    >
                      Configure
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8: PREMIUM CATEGORY NAVIGATION SHELF
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
              ARCHITECTURAL DISCIPLINES
            </p>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl mt-2">
              The Four Pillars of the Atelier
            </h2>
          </div>
          <Link
            to="/catalog"
            className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[var(--accent-gold)] hover:underline inline-flex items-center gap-1.5"
          >
            <span>View Complete Index ({FLAGSHIP_PRODUCTS.length} Instruments)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FLAGSHIP_CATEGORIES.map((cat) => (
            <Link
              key={cat._id}
              to={`/catalog?category=${cat.slug}`}
              className="group luxury-card rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={cat.heroImage}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-4 text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#c9a96e]">
                  {cat.productCount} Models Available
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                  <span>Enter Gallery</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--accent-gold)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: FEATURED COLLECTIONS — ARCHITECTURAL BENTO SHOWCASE
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
            CURATED MONOLITH SERIES
          </p>
          <h2 className="font-serif-editorial text-4xl sm:text-5xl mt-2">
            Signature Collections
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary Large Bento */}
          <div className="lg:col-span-7 relative rounded-3xl overflow-hidden luxury-card min-h-[440px] flex flex-col justify-end p-8 sm:p-10 group">
            <img
              src={FLAGSHIP_COLLECTIONS[0].heroImage}
              alt={FLAGSHIP_COLLECTIONS[0].name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            <div className="relative z-10 max-w-lg space-y-3 text-white">
              <span className="text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#c9a96e]">
                {FLAGSHIP_COLLECTIONS[0].eyebrow}
              </span>
              <h3 className="font-serif-editorial text-4xl">
                {FLAGSHIP_COLLECTIONS[0].name}
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {FLAGSHIP_COLLECTIONS[0].description}
              </p>
              <div className="pt-2">
                <Link
                  to={`/catalog?collection=${FLAGSHIP_COLLECTIONS[0].slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c9a96e] text-black text-xs font-semibold uppercase tracking-widest"
                >
                  <span>Explore Monolith Series</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Stacked Bentos */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            {FLAGSHIP_COLLECTIONS.slice(1).map((col) => (
              <div
                key={col._id}
                className="relative rounded-3xl overflow-hidden luxury-card min-h-[210px] flex flex-col justify-end p-7 group"
              >
                <img
                  src={col.heroImage}
                  alt={col.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                <div className="relative z-10 space-y-2 text-white">
                  <span className="text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#c9a96e]">
                    {col.eyebrow}
                  </span>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-serif-editorial text-2xl">{col.name}</h3>
                      <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                        {col.description}
                      </p>
                    </div>
                    <Link
                      to={`/catalog?collection=${col.slug}`}
                      aria-label={`Explore ${col.name}`}
                      className="p-3 rounded-full bg-white/15 hover:bg-[#c9a96e] text-white hover:text-black transition-colors flex-shrink-0"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: INTERACTIVE PRODUCT CONFIGURATOR SHOWCASE
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl luxury-card p-6 sm:p-10 lg:p-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <img
                  src={showcaseProduct.heroImage}
                  alt={showcaseProduct.name}
                  className="w-full h-[360px] sm:h-[420px] object-cover"
                />
                <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full luxury-glass text-[11px] font-mono-tech text-[var(--accent-gold)]">
                  SKU: {showcaseProduct.sku}-{selectedFinish.skuSuffix}-{selectedSpec.skuSuffix}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {showcaseProduct.storyHighlights.map((hl) => (
                  <div
                    key={hl.eyebrow}
                    className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                  >
                    <p className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                      {hl.eyebrow}
                    </p>
                    <p className="font-mono-tech text-sm font-semibold text-[var(--text-primary)] mt-1">
                      {hl.metric}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-[11px] font-mono-tech uppercase tracking-[0.22em] text-[var(--accent-gold)]">
                  INTERACTIVE BESPOKE STUDIO
                </span>
                <h2 className="font-serif-editorial text-4xl sm:text-5xl mt-1">
                  Configure {showcaseProduct.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-2">
                  Select your chassis metallurgy and unified silicon architecture for instant price & SKU telemetry.
                </p>
              </div>

              {/* Finish Selector */}
              <div className="space-y-3">
                <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                  1. Select Metallurgy Finish —{' '}
                  <strong className="text-[var(--text-primary)]">{selectedFinish.name}</strong>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {showcaseProduct.finishes.map((fin) => {
                    const active = fin.id === selectedFinish.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => setSelectedFinish(fin)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                          active
                            ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/25 flex-shrink-0"
                          style={{ backgroundColor: fin.hex }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {fin.name}
                          </p>
                          <p className="text-[10px] font-mono-tech text-[var(--accent-gold)]">
                            {fin.priceDelta === 0
                              ? 'Included'
                              : `+${formatPrice(fin.priceDelta, currency)}`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spec Selector */}
              <div className="space-y-3">
                <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                  2. Compute & Storage Vault
                </label>
                <div className="space-y-2.5">
                  {showcaseProduct.specs.map((spec) => {
                    const active = spec.id === selectedSpec.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => setSelectedSpec(spec)}
                        className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-4 ${
                          active
                            ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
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
                            ? 'Base'
                            : `+${formatPrice(spec.priceDelta, currency)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Configured Total & CTA */}
              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--text-muted)]">
                    CONFIGURED ATELIER PRICE
                  </span>
                  <p className="font-mono-tech text-3xl font-semibold text-[var(--text-primary)]">
                    {formatPrice(configuredPrice, currency)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        product: showcaseProduct,
                        finish: selectedFinish,
                        spec: selectedSpec,
                        quantity: 1,
                      })
                    }
                    className="px-6 py-3.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-[0.18em] hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Configuration to Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${showcaseProduct.slug}`)}
                    className="px-4 py-3.5 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    360° Inspect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6 & 9: NEW ARRIVALS, EXCLUSIVE LAUNCHES & CURATED MATRIX
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
              NUMBERED RELEASES & CURATED INSTRUMENTS
            </p>
            <h2 className="font-serif-editorial text-4xl sm:text-5xl mt-2">
              Flagship Instruments
            </h2>
          </div>
          <Link
            to="/catalog"
            className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[var(--accent-gold)] hover:underline inline-flex items-center gap-1.5"
          >
            <span>Compare & Filter All Models</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FLAGSHIP_PRODUCTS.map((product) => {
            const isWishlisted = wishlistIds.includes(product._id);
            return (
              <div
                key={product._id}
                className="luxury-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-64 overflow-hidden bg-[var(--bg-canvas)]">
                    <Link to={`/product/${product.slug}`}>
                      <img
                        src={product.heroImage}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>

                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {product.isExclusive && (
                        <span className="px-2.5 py-1 rounded-full bg-black/80 text-[#c9a96e] text-[10px] font-mono-tech uppercase tracking-wider border border-[#c9a96e]/40">
                          Atelier Exclusive
                        </span>
                      )}
                      {product.isNewArrival && (
                        <span className="px-2.5 py-1 rounded-full bg-[var(--accent-gold)] text-black text-[10px] font-mono-tech font-semibold uppercase tracking-wider">
                          New Release
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product._id)}
                      aria-label={`Save ${product.name} to wishlist`}
                      className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:text-[#c9a96e] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWishlisted ? 'fill-[#c9a96e] text-[#c9a96e]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono-tech">
                      <span>{product.categoryName.split(' ')[0].toUpperCase()}</span>
                      <span className="flex items-center gap-1 text-[var(--accent-gold)]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {product.ratingAverage} ({product.ratingCount})
                      </span>
                    </div>

                    <Link to={`/product/${product.slug}`} className="block mt-2">
                      <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                      {product.subtitle}
                    </p>

                    {/* Finish color dots preview */}
                    <div className="mt-4 flex items-center gap-2">
                      {product.finishes.map((f) => (
                        <span
                          key={f.id}
                          title={f.name}
                          className="w-3.5 h-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: f.hex }}
                        />
                      ))}
                      <span className="text-[10px] text-[var(--text-muted)] ml-1">
                        {product.finishes.length} Finishes
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                      From
                    </span>
                    <span className="font-mono-tech text-base font-semibold text-[var(--text-primary)]">
                      {formatPrice(product.basePrice, currency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          product,
                          finish: product.finishes[0],
                          spec: product.specs[0],
                          quantity: 1,
                        })
                      }
                      aria-label={`Quick add ${product.name} to bag`}
                      className="p-2.5 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/product/${product.slug}`}
                      className="px-4 py-2 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--accent-gold)] text-[var(--text-primary)] hover:text-black text-xs font-semibold transition-colors"
                    >
                      Inspect
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 7 & 10: LUXURY STORYTELLING & CRAFTSMANSHIP PHILOSOPHY
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl luxury-card overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <span className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
                  ATELIER MANIFESTO & MATERIAL SCIENCE
                </span>
                <h2 className="font-serif-editorial text-4xl sm:text-5xl leading-tight">
                  Engineered for Decades, Not Product Cycles.
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Where mass-market electronics rely on glued polycarbonate and planned obsolescence, every Aurelia instrument is assembled with modular Torx-titanium fasteners, solid brass acoustic chambers, and user-serviceable solid-state power vaults.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStoryTab('metallurgy')}
                  className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2 ${
                    activeStoryTab === 'metallurgy'
                      ? 'bg-[var(--accent-gold)] text-black font-semibold'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>01. Grade-5 Titanium</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStoryTab('optics')}
                  className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2 ${
                    activeStoryTab === 'optics'
                      ? 'bg-[var(--accent-gold)] text-black font-semibold'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>02. Tandem Micro-OLED</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStoryTab('acoustics')}
                  className={`px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2 ${
                    activeStoryTab === 'acoustics'
                      ? 'bg-[var(--accent-gold)] text-black font-semibold'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>03. Planar Acoustics</span>
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                {activeStoryTab === 'metallurgy' && (
                  <div className="space-y-2">
                    <h3 className="font-serif-editorial text-2xl text-[var(--accent-gold)]">
                      Cryo-Stabilized Ti-6Al-4V Monoblock
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Each chassis undergoes cryogenic stress relief at -196°C before diamond PVD chamfering, achieving 3.4× the strength-to-weight ratio of standard aluminum unibodies.
                    </p>
                  </div>
                )}
                {activeStoryTab === 'optics' && (
                  <div className="space-y-2">
                    <h3 className="font-serif-editorial text-2xl text-[var(--accent-gold)]">
                      Dual-Stack Reference Emissive Architecture
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Two synchronized organic light-emitting layers double peak luminance to 2,000 nits while quadrupling panel longevity and eliminating burn-in for mastering studios.
                    </p>
                  </div>
                )}
                {activeStoryTab === 'acoustics' && (
                  <div className="space-y-2">
                    <h3 className="font-serif-editorial text-2xl text-[var(--accent-gold)]">
                      1.8-Micron Nano-Planar Diaphragms
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Suspended within a custom N55 neodymium push-pull magnetic array, delivering electrostatic-grade speed and micro-detail without an external amplifier.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[380px] bg-black">
              <img
                src={
                  activeStoryTab === 'metallurgy'
                    ? '/images/products/chronos-atelier-watch.jpg'
                    : activeStoryTab === 'optics'
                    ? '/images/products/lumina-pro-display.jpg'
                    : '/images/products/aether-one-headphones.jpg'
                }
                alt="Aurelia Craftsmanship"
                className="w-full h-full object-cover transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white">
                <div className="flex items-center gap-2 text-xs">
                  <Award className="w-4 h-4 text-[#c9a96e]" />
                  <span>Hand-Inspected in Geneva & Bengaluru</span>
                </div>
                <span className="font-mono-tech text-xs text-[#c9a96e]">ISO-14644 CLEANROOM</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 11: VERIFIED COLLECTOR TESTIMONIALS & TRUST SIGNALS
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[var(--accent-gold)]">
            VERIFIED COLLECTOR REGISTRY
          </p>
          <h2 className="font-serif-editorial text-4xl sm:text-5xl mt-2">
            Trusted by Principals & Mastering Studios
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FLAGSHIP_REVIEWS.map((rev) => (
            <div
              key={rev._id}
              className="luxury-card rounded-3xl p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[var(--accent-gold)]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech uppercase tracking-wider text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Owner
                  </span>
                </div>

                <h3 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
                  “{rev.title}”
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {rev.comment}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)]">
                <p className="text-xs font-semibold text-[var(--text-primary)]">{rev.userName}</p>
                <p className="text-[11px] text-[var(--text-muted)]">{rev.userTitle}</p>
                {rev.finishPurchased && (
                  <p className="text-[10px] font-mono-tech text-[var(--accent-gold)] mt-1">
                    Edition: {rev.finishPurchased}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
