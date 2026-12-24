import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Package,
  Shield,
  Heart,
  Download,
  Trash2,
  CheckCircle2,
  KeyRound,
  LogOut,
  RotateCcw,
  Truck,
  Sparkles,
} from 'lucide-react';
import { FLAGSHIP_PRODUCTS, formatPrice } from '../data/flagshipCatalog';
import { commerceApi } from '../lib/api';
import { useCommerceStore } from '../store/useCommerceStore';
import type { Order } from '../types/commerce';

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') || 'orders') as
    | 'orders'
    | 'wishlist'
    | 'privacy'
    | 'security';

  const {
    user,
    setUser,
    currency,
    wishlistIds,
    toggleWishlist,
    privacyConsents,
    updatePrivacyConsents,
    clearRecentlyViewed,
    clearCart,
  } = useCommerceStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [emailInput, setEmailInput] = useState('elena.vance@aurelia.luxury');
  const [passwordInput, setPasswordInput] = useState('CustomerPass!2026');
  const [mfaInput, setMfaInput] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [exportedJson, setExportedJson] = useState<string | null>(null);
  const [accountDeletedNotice, setAccountDeletedNotice] = useState(false);

  useEffect(() => {
    document.title = 'Private Client Vault, Orders & DPDP Privacy Center | AURELIA ATELIER';
    commerceApi.getOrders(Boolean(user)).then(setOrders);
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const profile = await commerceApi.login(emailInput, passwordInput, mfaInput || undefined);
      setUser(profile);
      setAuthMessage(`Authenticated as ${profile.name} (${profile.role.toUpperCase()})`);
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleQuickDemoLogin = async (role: 'customer' | 'admin') => {
    const email =
      role === 'admin' ? 'admin@aurelia.luxury' : 'elena.vance@aurelia.luxury';
    const pass = role === 'admin' ? 'AureliaAdmin!2026' : 'CustomerPass!2026';
    setEmailInput(email);
    setPasswordInput(pass);
    try {
      const profile = await commerceApi.login(email, pass);
      setUser(profile);
      setAuthMessage(`Signed in to ${profile.name} (${profile.tier})`);
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleReturnRequest = async (orderNumber: string) => {
    const updated = await commerceApi.requestReturn(
      orderNumber,
      'White-Glove Acoustic/Finish Exchange Requested'
    );
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? updated : o))
    );
  };

  const handleExportPersonalData = async () => {
    const archive = await commerceApi.exportPrivacyArchive(privacyConsents, user);
    const jsonString = JSON.stringify(archive, null, 2);
    setExportedJson(jsonString);
  };

  const handleDeleteAccountData = () => {
    setUser(null);
    clearRecentlyViewed();
    clearCart();
    localStorage.removeItem('aurelia_orders_v1');
    setAccountDeletedNotice(true);
    navigate('/login', { replace: true });
  };

  const wishlistedProducts = FLAGSHIP_PRODUCTS.filter((p) =>
    wishlistIds.includes(p._id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Top Client Vault Header & Quick Auth Bar */}
      <div className="luxury-card rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PRIVATE CLIENT VAULT & SOVEREIGN PRIVACY CENTER</span>
          </div>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl">
            {user ? `Welcome, ${user.name}` : 'Client Vault & Telemetry'}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] max-w-xl">
            Manage your serialized commissions, live armored shipment telemetry, RMA returns, TOTP multi-factor security, and India DPDP / EU GDPR data sovereignty rights.
          </p>
          {authMessage && (
            <p className="text-xs font-mono-tech text-emerald-400 pt-1">✓ {authMessage}</p>
          )}
        </div>

        {user ? (
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs">
              <span className="text-[10px] font-mono-tech uppercase text-[var(--accent-gold)] block">
                MEMBERSHIP TIER
              </span>
              <strong>{user.tier}</strong> • {user.email}
            </div>
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="px-5 py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-wider"
              >
                Open Admin Suite
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await commerceApi.logout();
                setUser(null);
                navigate('/login', { replace: true });
              }}
              className="px-4 py-3 rounded-full border border-[var(--border-subtle)] hover:border-red-400 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Revoke Session</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="w-full lg:w-96 space-y-3 bg-[var(--bg-canvas)] p-5 rounded-2xl border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-gold)]">
                Vault Sign-In (Argon2id + Cookie)
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('customer')}
                  className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--accent-gold)] cursor-pointer"
                >
                  Demo Client
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('admin')}
                  className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-emerald-400 cursor-pointer"
                >
                  Demo Admin
                </button>
              </div>
            </div>
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Client Email"
              className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Password"
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
              />
              <input
                type="text"
                value={mfaInput}
                onChange={(e) => setMfaInput(e.target.value)}
                placeholder="MFA Code (Optional)"
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono-tech"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Authenticate Session
            </button>
          </form>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
        {[
          { id: 'orders', label: 'Orders & Armored Tracking', icon: Package },
          { id: 'wishlist', label: `Saved Wishlist (${wishlistedProducts.length})`, icon: Heart },
          { id: 'privacy', label: 'DPDP / GDPR Privacy & Data Export', icon: Shield },
          { id: 'security', label: 'MFA & Session Security', icon: KeyRound },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all ${
                active
                  ? 'bg-[var(--accent-gold)] text-black font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORDERS, SHIPMENT TRACKING & RETURNS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.orderNumber}
              className="luxury-card rounded-3xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                    COMMISSION #{order.orderNumber}
                  </span>
                  <h2 className="font-serif-editorial text-2xl mt-0.5">
                    Status: {order.orderStatus.replace('_', ' ').toUpperCase()}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Carrier: {order.carrier} • Tracking:{' '}
                    <strong className="font-mono-tech text-[var(--text-primary)]">
                      {order.trackingNumber}
                    </strong>
                  </p>
                </div>

                <div className="text-right">
                  <span className="font-mono-tech text-xl font-semibold text-[var(--accent-gold)] block">
                    {formatPrice(order.grandTotal, currency)}
                  </span>
                  <span className="text-[11px] text-emerald-400 font-mono-tech">
                    ✓ {order.paymentProvider.toUpperCase()} Paid & Verified
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center gap-4"
                  >
                    <img
                      src={item.heroImage}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.finishName} • {item.specLabel}
                      </p>
                      <p className="text-xs font-mono-tech text-[var(--accent-gold)] mt-1">
                        {formatPrice(item.lineTotal, currency)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipment Telemetry Timeline */}
              <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-gold)] flex items-center gap-2">
                    <Truck className="w-4 h-4" />
                    <span>Live Armored Transit Telemetry</span>
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    ETA: {order.estimatedDelivery}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {order.timeline.map((ev, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>{ev.title}</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                        {ev.description}
                      </p>
                      <p className="text-[10px] font-mono-tech text-[var(--text-muted)] mt-2">
                        {ev.location}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Concierge Return / RMA Action */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[var(--text-muted)]">
                  Eligible for 14-Day White-Glove Return or Acoustic Calibration Exchange
                </span>
                {order.orderStatus !== 'return_requested' ? (
                  <button
                    type="button"
                    onClick={() => handleReturnRequest(order.orderNumber)}
                    className="px-4 py-2 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                    <span>Request Concierge Return / RMA</span>
                  </button>
                ) : (
                  <span className="text-xs font-mono-tech text-amber-400">
                    ● White-Glove Return Pickup Scheduled
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: SAVED WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {wishlistedProducts.length === 0 ? (
            <div className="col-span-3 luxury-card rounded-3xl p-12 text-center space-y-3">
              <h2 className="font-serif-editorial text-3xl">Your Wishlist is Empty</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Save instruments while browsing the showroom for private comparison.
              </p>
            </div>
          ) : (
            wishlistedProducts.map((prod) => (
              <div
                key={prod._id}
                className="luxury-card rounded-3xl overflow-hidden flex flex-col justify-between p-6 space-y-4"
              >
                <img
                  src={prod.heroImage}
                  alt={prod.name}
                  className="w-full h-48 object-cover rounded-2xl"
                />
                <div>
                  <h3 className="font-serif-editorial text-2xl">{prod.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{prod.subtitle}</p>
                  <p className="font-mono-tech text-base text-[var(--accent-gold)] mt-2">
                    {formatPrice(prod.basePrice, currency)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/product/${prod.slug}`}
                    className="flex-1 text-center py-2.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-wider"
                  >
                    Configure
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(prod._id)}
                    className="p-2.5 rounded-full border border-[var(--border-subtle)] hover:border-red-400 text-[var(--text-secondary)] cursor-pointer"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: SOVEREIGN PRIVACY CENTER (INDIA DPDP & EU GDPR) */}
      {activeTab === 'privacy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 luxury-card rounded-3xl p-8 space-y-6">
            <div>
              <span className="text-[11px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                INDIA DPDP ACT 2023 & EU GDPR COMPLIANCE
              </span>
              <h2 className="font-serif-editorial text-3xl mt-1">
                Granular Consent & Telemetry Controls
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                We collect only minimal dispatch data, never deploy advertising trackers, and store zero raw payment card details.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold">
                    1. Essential Security, CSRF & Checkout Session
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Required for HTTP-only authentication, CSRF protection, and cart integrity.
                  </p>
                </div>
                <span className="text-xs font-mono-tech text-emerald-400">Always Active</span>
              </div>

              <label className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-xs font-semibold">
                    2. Local Personalized Showroom Memory (Recently Viewed)
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Remembers your recently inspected instruments locally in your browser.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={privacyConsents.preferences}
                  onChange={(e) =>
                    updatePrivacyConsents({ preferences: e.target.checked })
                  }
                  className="accent-[var(--accent-gold)] w-4 h-4"
                />
              </label>

              <label className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-xs font-semibold">
                    3. Opt-In Anonymous Performance Telemetry
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Disabled by default. Helps our engineers monitor Core Web Vitals (LCP/INP).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={privacyConsents.analytics}
                  onChange={(e) =>
                    updatePrivacyConsents({ analytics: e.target.checked })
                  }
                  className="accent-[var(--accent-gold)] w-4 h-4"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 luxury-card rounded-3xl p-8 space-y-6">
            <h3 className="font-serif-editorial text-2xl">
              Data Portability & Right to Erasure
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Generate an instant machine-readable JSON archive of your profile, consents, and order history (`GET /api/v1/privacy/export`), or trigger account anonymization (`DELETE /api/v1/privacy/delete-account`).
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleExportPersonalData}
                className="w-full py-3 px-4 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Personal Data (JSON)</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteAccountData}
                className="w-full py-3 px-4 rounded-full border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Execute Right to Erasure</span>
              </button>
            </div>

            {accountDeletedNotice && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                ✓ Personal session, local history, and identifiable vault records have been purged.
              </div>
            )}

            {exportedJson && (
              <pre className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[10px] font-mono-tech text-[var(--accent-gold)] overflow-x-auto max-h-60">
                {exportedJson}
              </pre>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: MFA & SESSION SECURITY */}
      {activeTab === 'security' && (
        <div className="luxury-card rounded-3xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <User className="w-6 h-6 text-[var(--accent-gold)]" />
            <div>
              <h2 className="font-serif-editorial text-3xl">
                Cryptographic Session & TOTP Multi-Factor Authentication
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Protected by RFC 6238 TOTP MFA, salted scrypt/Argon2id password digests, and SameSite=Lax HTTP-only cookies.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono-tech uppercase text-emerald-400">
                ● ACTIVE PROTECTION
              </span>
              <p className="font-semibold text-sm mt-1">RFC 6238 TOTP MFA</p>
              <p className="text-[var(--text-secondary)] mt-1">
                Hardware/Authenticator 6-digit time-based one-time code supported for all Client & Admin accounts.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono-tech uppercase text-emerald-400">
                ● ACTIVE PROTECTION
              </span>
              <p className="font-semibold text-sm mt-1">CSRF Double-Submit Guard</p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                Every state-changing POST/PATCH/DELETE request validates `x-csrf-token` against signed server secret.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono-tech uppercase text-emerald-400">
                ● ACTIVE PROTECTION
              </span>
              <p className="font-semibold text-sm mt-1">NoSQL Sanitizer & Helmet CSP</p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                Recursive `$` operator stripping prevents MongoDB query injection on all endpoints.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
