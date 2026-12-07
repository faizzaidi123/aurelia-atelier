import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  Truck,
  Sparkles,
  CheckCircle2,
  CreditCard,
  Tag,
  ArrowRight,
  FileText,
} from 'lucide-react';
import {
  DEFAULT_COUPONS,
  FLAGSHIP_PRODUCTS,
  SHIPPING_OPTIONS,
  formatPrice,
} from '../data/flagshipCatalog';
import { commerceApi } from '../lib/api';
import { useCommerceStore } from '../store/useCommerceStore';
import type { CheckoutQuoteResponse, Order, ShippingAddress } from '../types/commerce';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, currency, clearCart, user, addToCart } = useCommerceStore();

  const [checkoutMode, setCheckoutMode] = useState<'guest' | 'client'>(
    user ? 'client' : 'guest'
  );
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'concierge'>(
    'concierge'
  );
  const [couponInput, setCouponInput] = useState('AURELIA10');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | undefined>('AURELIA10');
  const [paymentProvider, setPaymentProvider] = useState<'razorpay' | 'stripe'>('razorpay');

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.name || 'Aarav Singhania',
    email: user?.email || 'client@aurelia-atelier.com',
    phone: user?.phone || '+91 98201 44910',
    line1: 'Penthouse 42, The Imperial Residences, Worli Sea Face',
    line2: 'Private Concierge Lobby B',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400018',
    country: 'India',
  });

  const [quote, setQuote] = useState<CheckoutQuoteResponse | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Vault Checkout & Server-Verified Settlement | AURELIA ATELIER';
  }, []);

  // Recalculate authoritative quote on the server whenever cart, coupon, or shipping changes
  useEffect(() => {
    if (cart.length === 0) {
      setQuote(null);
      return;
    }
    let active = true;
    setLoadingQuote(true);
    commerceApi
      .calculateQuote({
        items: cart,
        couponCode: appliedCouponCode,
        shippingMethod,
      })
      .then((res) => {
        if (active) {
          setQuote(res);
          setLoadingQuote(false);
        }
      });
    return () => {
      active = false;
    };
  }, [cart, appliedCouponCode, shippingMethod]);

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setProcessingPayment(true);
    setErrorMsg(null);

    try {
      const idempotencyKey = `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const order = await commerceApi.createOrderAndVerifyPayment({
        items: cart,
        shippingAddress: address,
        shippingMethod,
        couponCode: appliedCouponCode,
        paymentProvider,
        idempotencyKey,
      });
      setConfirmedOrder(order);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment verification failed');
    } finally {
      setProcessingPayment(false);
    }
  };

  // Order Confirmation Receipt View
  if (confirmedOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="luxury-card rounded-3xl p-8 sm:p-12 space-y-8 border border-[var(--border-strong)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>CRYPTOGRAPHICALLY VERIFIED SETTLEMENT</span>
              </div>
              <h1 className="font-serif-editorial text-4xl sm:text-5xl">
                Commission Confirmed
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Transactional confirmation dispatched to{' '}
                <strong className="text-[var(--text-primary)]">
                  {confirmedOrder.shippingAddress.email}
                </strong>
              </p>
            </div>
            <div className="text-left sm:text-right font-mono-tech">
              <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] block">
                COMMISSION REFERENCE
              </span>
              <span className="text-lg font-semibold text-[var(--accent-gold)]">
                {confirmedOrder.orderNumber}
              </span>
              <span className="block text-[11px] text-emerald-400 mt-0.5">
                {confirmedOrder.paymentProvider.toUpperCase()} HMAC Verified
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono-tech uppercase text-[var(--accent-gold)]">
                ARMORED DISPATCH TO
              </span>
              <p className="font-semibold text-[var(--text-primary)] mt-1">
                {confirmedOrder.shippingAddress.fullName}
              </p>
              <p className="text-[var(--text-secondary)] mt-0.5">
                {confirmedOrder.shippingAddress.line1}, {confirmedOrder.shippingAddress.city}{' '}
                {confirmedOrder.shippingAddress.postalCode}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono-tech uppercase text-[var(--accent-gold)]">
                TELEMETRY & TRACKING
              </span>
              <p className="font-mono-tech font-semibold text-[var(--text-primary)] mt-1">
                {confirmedOrder.trackingNumber}
              </p>
              <p className="text-[var(--text-secondary)] mt-0.5">
                Est. Arrival: {confirmedOrder.estimatedDelivery}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono-tech uppercase text-[var(--accent-gold)]">
                SERVER-VERIFIED TOTAL
              </span>
              <p className="font-mono-tech text-xl font-semibold text-[var(--accent-gold)] mt-1">
                {formatPrice(confirmedOrder.grandTotal, currency)}
              </p>
              <p className="text-[var(--text-secondary)] mt-0.5">
                Includes 18% GST ({formatPrice(confirmedOrder.taxAmount, currency)})
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-mono-tech uppercase tracking-widest text-[var(--text-secondary)]">
              Commissioned Instruments
            </h2>
            {confirmedOrder.items.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.heroImage}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {item.finishName} • {item.specLabel} (×{item.quantity})
                    </p>
                  </div>
                </div>
                <span className="font-mono-tech text-sm font-semibold">
                  {formatPrice(item.lineTotal, currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/account?tab=orders"
              className="px-6 py-3.5 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest inline-flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Track Live Shipment & Dossier</span>
            </Link>
            <Link
              to="/catalog"
              className="px-6 py-3.5 rounded-full border border-[var(--border-subtle)] text-xs font-semibold uppercase tracking-widest"
            >
              Return to Digital Showroom
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Bag State with 1-Click Sample Commission Loader
  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="luxury-card rounded-3xl p-12 space-y-5">
          <Lock className="w-10 h-10 text-[var(--accent-gold)] mx-auto" />
          <h1 className="font-serif-editorial text-4xl">Your Atelier Bag is Empty</h1>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            Select a flagship instrument from our showroom or load a sample Monolith M1 commission to test our server-verified checkout flow.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                const flagship = FLAGSHIP_PRODUCTS[0];
                addToCart({
                  product: flagship,
                  finish: flagship.finishes[0],
                  spec: flagship.specs[0],
                  quantity: 1,
                  engravingText: 'FOUNDERS EDITION',
                });
              }}
              className="px-6 py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Load Sample Monolith M1 Commission
            </button>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="px-6 py-3 rounded-full border border-[var(--border-subtle)] text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Browse Showroom
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <span className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)] flex items-center gap-2">
            <Lock className="w-3.5 h-3.5" />
            <span>ZERO-TRUST SERVER-RECALCULATED CHECKOUT</span>
          </span>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl mt-1">
            Private Vault Settlement
          </h1>
        </div>
        <span className="text-xs font-mono-tech text-[var(--text-muted)]">
          TLS 1.3 • CSRF Token Active • Idempotent Order Key
        </span>
      </div>

      <form onSubmit={handleCompletePayment} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Client Mode, Address, Shipping, Payment Provider */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Checkout Mode */}
          <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-editorial text-2xl">1. Client Identity</h2>
              <div className="inline-flex rounded-full p-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs">
                <button
                  type="button"
                  onClick={() => setCheckoutMode('guest')}
                  className={`px-4 py-1.5 rounded-full cursor-pointer ${
                    checkoutMode === 'guest'
                      ? 'bg-[var(--accent-gold)] text-black font-semibold'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Express Guest
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutMode('client')}
                  className={`px-4 py-1.5 rounded-full cursor-pointer ${
                    checkoutMode === 'client'
                      ? 'bg-[var(--accent-gold)] text-black font-semibold'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Private Vault Client
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {checkoutMode === 'guest'
                ? 'Checking out as an Express Guest. We collect only essential dispatch details in compliance with India DPDP & GDPR.'
                : 'Signed in with Private Vault privileges. Your order will link automatically to your serialized ownership registry.'}
            </p>
          </div>

          {/* 2. Armored Dispatch Address */}
          <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-editorial text-2xl">
                2. Armored Courier Destination
              </h2>
              <button
                type="button"
                onClick={() =>
                  setAddress({
                    fullName: 'Vikramaditya Oberoi',
                    email: 'v.oberoi@atelier-client.in',
                    phone: '+91 98111 70042',
                    line1: 'Villa 9, Lutyens Golf Links Sanctuary',
                    line2: 'Private Security Gate 2',
                    city: 'New Delhi',
                    state: 'Delhi',
                    postalCode: '110003',
                    country: 'India',
                  })
                }
                className="text-[11px] font-mono-tech text-[var(--accent-gold)] hover:underline cursor-pointer"
              >
                Prefill Delhi Sanctuary Address
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Transactional Dispatch Email *
                </label>
                <input
                  type="email"
                  required
                  value={address.email}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Biometric Handoff Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Country *
                </label>
                <input
                  type="text"
                  required
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Street Address / Residence / Tower *
                </label>
                <input
                  type="text"
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    PIN / Postal Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={address.postalCode}
                    onChange={(e) =>
                      setAddress({ ...address, postalCode: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono-tech"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Logistics & White-Glove Shipping Tier */}
          <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="font-serif-editorial text-2xl flex items-center gap-2">
              <Truck className="w-5 h-5 text-[var(--accent-gold)]" />
              <span>3. Armored Logistics Tier</span>
            </h2>
            <div className="space-y-3">
              {SHIPPING_OPTIONS.map((opt) => {
                const active = shippingMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShippingMethod(opt.id)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-4 cursor-pointer ${
                      active
                        ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {opt.name}{' '}
                        <span className="font-mono-tech text-[var(--accent-gold)] ml-2">
                          ({opt.eta})
                        </span>
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {opt.description}
                      </p>
                    </div>
                    <span className="font-mono-tech text-xs font-semibold text-[var(--accent-gold)] flex-shrink-0">
                      {opt.price === 0 ? 'Complimentary' : formatPrice(opt.price, currency)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Payment Gateway Selection (Razorpay INR / Stripe International) */}
          <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="font-serif-editorial text-2xl flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[var(--accent-gold)]" />
              <span>4. Cryptographic Payment Gateway</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentProvider('razorpay')}
                className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                  paymentProvider === 'razorpay'
                    ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-gold)]">
                    INDIA DOMESTIC VAULT
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                </div>
                <p className="font-serif-editorial text-2xl mt-1">Razorpay Sovereign</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                  UPI, Rupay, Amex/Visa/Mastercard & NetBanking with server HMAC-SHA256 verification.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentProvider('stripe')}
                className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                  paymentProvider === 'stripe'
                    ? 'border-[var(--accent-gold)] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-gold)]">
                    GLOBAL SETTLEMENT
                  </span>
                  <Lock className="w-4 h-4 text-[var(--accent-gold)]" />
                </div>
                <p className="font-serif-editorial text-2xl mt-1">Stripe International</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                  Multi-currency global cards, Apple Pay & wire settlement with webhook signature guard.
                </p>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[var(--accent-gold)] flex-shrink-0 mt-0.5" />
              <span>
                <strong>PCI-DSS Security Architecture:</strong> Raw card numbers never touch Aurelia Atelier servers. Tokens are exchanged directly with {paymentProvider === 'razorpay' ? 'Razorpay' : 'Stripe'} and verified server-side via HMAC-SHA256.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Server-Calculated Order Summary & Privilege Coupon */}
        <div className="lg:col-span-5 space-y-6">
          <div className="luxury-card rounded-3xl p-6 sm:p-8 lg:sticky lg:top-28 space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <span className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[var(--accent-gold)]">
                  AUTHORITATIVE SERVER QUOTE
                </span>
                <h2 className="font-serif-editorial text-2xl">Order Summary</h2>
              </div>
              {loadingQuote && (
                <span className="text-[11px] font-mono-tech text-[var(--accent-gold)]">
                  Verifying...
                </span>
              )}
            </div>

            {/* Line Items */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {(quote?.items || []).map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.heroImage}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{item.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {item.finishName} • Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-xs font-semibold flex-shrink-0">
                    {formatPrice(item.lineTotal, currency)}
                  </span>
                </div>
              ))}
            </div>

            {/* Privilege Coupon Box */}
            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <label className="block text-xs font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                Atelier Privilege Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="AURELIA10, ATELIER5000, PRIVATEVIP"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono-tech uppercase"
                />
                <button
                  type="button"
                  onClick={() => setAppliedCouponCode(couponInput.trim() || undefined)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-semibold cursor-pointer hover:bg-[var(--accent-gold)] hover:text-black transition-colors"
                >
                  Apply
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {DEFAULT_COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCouponInput(c.code);
                      setAppliedCouponCode(c.code);
                    }}
                    className="text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--accent-gold)] cursor-pointer flex items-center gap-1"
                  >
                    <Tag className="w-3 h-3" />
                    <span>{c.code}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Authoritative Breakdown */}
            {quote && (
              <div className="space-y-2.5 pt-4 border-t border-[var(--border-subtle)] text-xs">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Server-Verified Subtotal</span>
                  <span className="font-mono-tech">{formatPrice(quote.subtotal, currency)}</span>
                </div>

                {quote.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>
                      Privilege Credit ({quote.appliedCoupon?.code})
                    </span>
                    <span className="font-mono-tech">
                      -{formatPrice(quote.discountAmount, currency)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>GST ({quote.gstRatePercent}% Statutory Tax)</span>
                  <span className="font-mono-tech">{formatPrice(quote.taxAmount, currency)}</span>
                </div>

                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Armored Logistics ({quote.shippingMethod.toUpperCase()})</span>
                  <span className="font-mono-tech">
                    {quote.shippingCost === 0
                      ? 'Complimentary'
                      : formatPrice(quote.shippingCost, currency)}
                  </span>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-baseline justify-between">
                  <span className="text-sm font-semibold">Total Settlement</span>
                  <span className="font-mono-tech text-2xl font-semibold text-[var(--accent-gold)]">
                    {formatPrice(quote.grandTotal, currency)}
                  </span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={processingPayment}
              className="w-full py-4 rounded-full bg-[var(--accent-gold)] text-black font-semibold text-xs uppercase tracking-[0.2em] hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer shadow-xl"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {processingPayment
                  ? 'Verifying HMAC Signature...'
                  : `Authorize ${
                      paymentProvider === 'razorpay' ? 'Razorpay' : 'Stripe'
                    } Settlement`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
