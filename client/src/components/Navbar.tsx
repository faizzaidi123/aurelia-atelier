import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  User,
  ShieldCheck,
  Menu,
  X,
  ArrowUpRight,
  Trash2,
  Plus,
  Minus,
  Check,
  ChevronDown,
  Lock,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useCommerceStore } from '../store/useCommerceStore';
import { commerceApi } from '../lib/api';
import {
  FLAGSHIP_CATEGORIES,
  FLAGSHIP_PRODUCTS,
  formatPrice,
  type SupportedCurrency,
} from '../data/flagshipCatalog';

const REGION_OPTIONS: Array<{
  id: string;
  label: string;
  currency: SupportedCurrency;
}> = [
  { id: 'IN', label: 'India (₹ INR)', currency: 'INR' },
  { id: 'US', label: 'United States ($ USD)', currency: 'USD' },
  { id: 'EU', label: 'Switzerland & Europe (€ EUR)', currency: 'EUR' },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    cart,
    wishlistIds,
    isBagOpen,
    setBagOpen,
    isSearchOpen,
    setSearchOpen,
    updateCartQuantity,
    removeFromCart,
    user,
    setUser,
  } = useCommerceStore();

  const handleSignOut = async () => {
    await commerceApi.logout();
    setUser(null);
    setBagOpen(false);
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate('/login', { replace: true });
  };

  const [showRegionBar, setShowRegionBar] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState('IN');
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setBagOpen(false);
        setMegaMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen, setBagOpen]);

  const totalBagCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const bagSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FLAGSHIP_PRODUCTS.slice(0, 4);
    return FLAGSHIP_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleRegionContinue = () => {
    const found = REGION_OPTIONS.find((r) => r.id === selectedRegion);
    if (found) {
      setCurrency(found.currency);
    }
    setShowRegionBar(false);
  };

  return (
    <>
      {/* Country / Region Selector Bar (Matches Reference Design) */}
      {showRegionBar && (
        <div className="bg-[#1d1d1f] text-[#f5f5f7] border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs sm:text-[13px] text-[#d2d2d7] leading-snug max-w-md">
              Choose another country or region to see content specific to your location and shop online.
            </p>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <div className="relative flex-1 sm:w-64">
                <Check className="w-3.5 h-3.5 text-[#f5f5f7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Choose country or region"
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full appearance-none rounded-lg bg-[#2c2c2e] border border-white/15 pl-9 pr-9 py-2 text-xs sm:text-[13px] text-white focus:outline-none focus:border-white/40 cursor-pointer"
                >
                  {REGION_OPTIONS.map((reg) => (
                    <option key={reg.id} value={reg.id} className="bg-[#1d1d1f] text-white">
                      {reg.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#a1a1a6] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={handleRegionContinue}
                className="px-4 py-2 rounded-lg bg-white text-[#1d1d1f] text-xs sm:text-[13px] font-medium hover:bg-[#e8e8ed] transition-colors cursor-pointer flex-shrink-0"
              >
                Continue
              </button>

              <button
                type="button"
                onClick={() => setShowRegionBar(false)}
                aria-label="Dismiss region bar"
                className="p-1.5 text-[#a1a1a6] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sleek Minimalist Flagship Navigation Bar */}
      <header
        className="sticky top-0 z-40 bg-[#121214]/90 backdrop-blur-2xl border-b border-white/10 text-[#d2d2d7]"
        onMouseLeave={() => setMegaMenuOpen(false)}
      >
        <nav
          aria-label="Primary Flagship Navigation"
          className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-2"
        >
          {/* Brand Crest */}
          <Link
            to="/"
            aria-label="Aurelia Atelier Flagship Home"
            className="flex items-center gap-1.5 text-[#f5f5f7] hover:text-[var(--accent-gold)] transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
            <span className="font-serif-editorial text-lg tracking-[0.2em] uppercase font-semibold">
              AURELIA
            </span>
          </Link>

          {/* Horizontal Product Line Links (Reference Style) */}
          <div className="hidden lg:flex items-center gap-6 text-[12px] font-normal tracking-wide whitespace-nowrap">
            <button
              type="button"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onClick={() => navigate('/catalog')}
              className="text-[#d2d2d7] hover:text-white transition-colors cursor-pointer"
            >
              Store
            </button>
            <Link
              to="/product/aurelia-monolith-m1"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Monolith
            </Link>
            <Link
              to="/product/lumina-pro-6k-display"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Lumina 6K
            </Link>
            <Link
              to="/product/chronos-atelier-s1"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Watch
            </Link>
            <Link
              to="/product/aether-one-acoustic"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              AetherPods
            </Link>
            <Link
              to="/product/sonos-sphere-spatial"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Home & Sphere
            </Link>
            <Link
              to="/product/key-atelier-tactile"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Key Atelier
            </Link>
            <Link
              to="/catalog?category=atelier-instruments"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Accessories
            </Link>
            <Link
              to="/account"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              Support & Vault
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="text-[var(--accent-gold)] hover:text-white transition-colors flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}
          </div>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Showroom"
              className="text-[#d2d2d7] hover:text-white transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Theme"
              className="text-[#d2d2d7] hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative text-[#d2d2d7] hover:text-white transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -right-2 w-3.5 h-3.5 rounded-full bg-[var(--accent-gold)] text-black text-[9px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/account"
              aria-label="Client Vault Account"
              className="text-[#d2d2d7] hover:text-white transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Shopping Bag (${totalBagCount} items)`}
              className="relative text-[#d2d2d7] hover:text-white transition-colors cursor-pointer flex items-center gap-1"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalBagCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[var(--accent-gold)] text-black text-[10px] font-bold flex items-center justify-center">
                  {totalBagCount}
                </span>
              )}
            </button>

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign Out"
                title="Sign Out"
                className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#d2d2d7] hover:text-red-400 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Mobile Menu"
              className="lg:hidden text-[#d2d2d7] hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>

        {/* Refined Mega Menu Panel */}
        {megaMenuOpen && (
          <div
            onMouseEnter={() => setMegaMenuOpen(true)}
            onMouseLeave={() => setMegaMenuOpen(false)}
            className="hidden lg:block border-t border-white/10 bg-[#161617]/95 backdrop-blur-2xl shadow-2xl"
          >
            <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-12 gap-8">
              <div className="col-span-4 space-y-3 border-r border-white/10 pr-6">
                <p className="text-[11px] text-[#86868b]">Shop Flagship Departments</p>
                <div className="space-y-2">
                  {FLAGSHIP_CATEGORIES.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/catalog?category=${cat.slug}`}
                      className="block text-xl font-serif-editorial text-[#f5f5f7] hover:text-[var(--accent-gold)] transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-5 space-y-3">
                <p className="text-[11px] text-[#86868b]">Featured Instruments</p>
                <div className="grid grid-cols-2 gap-3">
                  {FLAGSHIP_PRODUCTS.slice(0, 4).map((prod) => (
                    <Link
                      key={prod._id}
                      to={`/product/${prod.slug}`}
                      className="group flex items-center gap-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all"
                    >
                      <img
                        src={prod.heroImage}
                        alt={prod.name}
                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate group-hover:text-[var(--accent-gold)]">
                          {prod.name}
                        </p>
                        <p className="text-[11px] font-mono-tech text-[var(--accent-gold)]">
                          {formatPrice(prod.basePrice, currency)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-3 space-y-2 text-xs">
                <p className="text-[11px] text-[#86868b]">Quick Links</p>
                <ul className="space-y-2 text-[#d2d2d7]">
                  <li>
                    <Link to="/account?tab=orders" className="hover:text-white flex items-center gap-1">
                      <span>Order Status & Tracking</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/checkout" className="hover:text-white">
                      Privilege Financing & Checkout
                    </Link>
                  </li>
                  <li>
                    <Link to="/account?tab=privacy" className="hover:text-white">
                      DPDP & GDPR Privacy Vault
                    </Link>
                  </li>
                  {user?.role === 'admin' && (
                    <li>
                      <Link to="/admin" className="text-[var(--accent-gold)] hover:underline">
                        Executive Admin Suite
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#161617] px-6 py-6 space-y-3 text-sm text-[#f5f5f7]">
            <Link to="/catalog" className="block py-1.5">Store</Link>
            <Link to="/product/aurelia-monolith-m1" className="block py-1.5">Monolith M1</Link>
            <Link to="/product/lumina-pro-6k-display" className="block py-1.5">Lumina 6K</Link>
            <Link to="/product/chronos-atelier-s1" className="block py-1.5">Watch</Link>
            <Link to="/product/aether-one-acoustic" className="block py-1.5">AetherPods</Link>
            <Link to="/account" className="block py-1.5">Support & Client Vault</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="block py-1.5 text-[var(--accent-gold)]">Executive Admin Suite</Link>
            )}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full text-left py-2 pt-3 border-t border-white/10 text-red-400 flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out ({user.name})</span>
              </button>
            )}
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center pt-16 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global Product Search"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
              <Search className="w-5 h-5 text-[var(--accent-gold)]" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Monolith, AetherPods, Chronos, Accessories..."
                className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
                aria-label="Close Search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-2.5">
              {searchResults.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/product/${item.slug}`);
                  }}
                  className="w-full text-left flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-[var(--bg-elevated)] transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.heroImage}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-sm font-mono-tech text-[var(--accent-gold)]">
                    {formatPrice(item.basePrice, currency)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Shopping Bag Drawer */}
      {isBagOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Your Atelier Shopping Bag"
        >
          <div className="w-full max-w-md bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] h-full flex flex-col justify-between shadow-2xl">
            <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono-tech uppercase tracking-[0.22em] text-[var(--accent-gold)]">
                  PRIVATE ATELIER BAG
                </span>
                <h2 className="font-serif-editorial text-2xl text-[var(--text-primary)]">
                  Your Selection ({totalBagCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="p-2 rounded-full hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-pointer"
                aria-label="Close Bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <ShoppingBag className="w-12 h-12 text-[var(--text-muted)] stroke-[1.25]" />
                  <h3 className="font-serif-editorial text-2xl">Your Bag is Empty</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setBagOpen(false);
                      navigate('/catalog');
                    }}
                    className="px-6 py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer"
                  >
                    Explore Showroom
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex gap-4"
                  >
                    <img
                      src={item.heroImage}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setBagOpen(false)}
                          className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] truncate"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {item.selectedFinish.name} • {item.selectedSpec.label}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartItemId, item.quantity - 1)
                            }
                            className="p-1.5 text-[var(--text-secondary)] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-mono-tech">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartItemId, item.quantity + 1)
                            }
                            className="p-1.5 text-[var(--text-secondary)] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-mono-tech font-semibold">
                          {formatPrice(item.unitPrice * item.quantity, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-4">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Estimated Subtotal</span>
                  <span className="font-mono-tech text-sm font-semibold">
                    {formatPrice(bagSubtotal, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    navigate('/checkout');
                  }}
                  className="w-full py-3.5 rounded-full bg-[var(--accent-gold)] text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Proceed to Vault Checkout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
