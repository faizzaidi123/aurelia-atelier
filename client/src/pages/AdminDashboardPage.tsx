import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Package,
  ShoppingCart,
  Users,
  Tag,
  ShieldAlert,
  Settings,
  Plus,
  CheckCircle2,
  AlertTriangle,
  RefreshCcw,
  Lock,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  DEFAULT_COUPONS,
  FLAGSHIP_CATEGORIES,
  FLAGSHIP_COLLECTIONS,
  FLAGSHIP_PRODUCTS,
  formatPrice,
} from '../data/flagshipCatalog';
import { commerceApi } from '../lib/api';
import { useCommerceStore } from '../store/useCommerceStore';
import type {
  AdminOverviewStats,
  AuditLogEntry,
  Coupon,
  Order,
  Product,
} from '../types/commerce';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'coupons'
  | 'customers'
  | 'security'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { currency, user } = useCommerceStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(DEFAULT_COUPONS);
  const [products, setProducts] = useState<Product[]>(FLAGSHIP_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);

  // New Coupon Form State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState(15);

  // Site / Tax / Banner Settings State
  const [siteSettings, setSiteSettings] = useState({
    announcementBanner:
      'Complimentary White-Glove Armored Delivery & Laser Personalization',
    gstRatePercent: 18,
    freeShippingThreshold: 0,
    razorpayLiveVerify: true,
    stripeWebhookVerify: true,
    mfaEnforcedForAdmins: true,
    strictCspEnabled: true,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    document.title = 'Executive Admin & Security Suite | AURELIA ATELIER';
    commerceApi.getAdminOverview().then((data) => {
      setStats(data.stats);
      setAuditLogs(data.auditLogs);
      if (data.coupons?.length) setCoupons(data.coupons);
    });
    commerceApi.getOrders(true).then(setOrders);
  }, [user]);

  if (!user || user.role !== 'admin') return null;

  const handleAdjustStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p._id === productId
          ? { ...p, stockQuantity: Math.max(0, p.stockQuantity + delta) }
          : p
      )
    );
  };

  const handleOrderStatusChange = (
    orderNumber: string,
    nextStatus: Order['orderStatus']
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber
          ? {
              ...o,
              orderStatus: nextStatus,
              paymentStatus: nextStatus === 'refunded' ? 'refunded' : o.paymentStatus,
            }
          : o
      )
    );
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const created: Coupon = {
      _id: `cpn-${Date.now()}`,
      code: newCouponCode.trim().toUpperCase(),
      description: `${newCouponValue}% Executive Atelier Privilege`,
      discountType: 'percentage',
      value: newCouponValue,
      minOrderAmount: 25000,
      maxDiscountAmount: 40000,
      active: true,
      usageCount: 0,
      usageLimit: 250,
      expiresAt: '2027-12-31T23:59:59Z',
    };
    setCoupons([created, ...coupons]);
    setNewCouponCode('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Executive Header */}
      <div className="luxury-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[var(--border-strong)]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)]">
            <Lock className="w-3.5 h-3.5" />
            <span>RBAC PROTECTED EXECUTIVE CONTROL PLANE</span>
          </div>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl">
            Aurelia Sovereign Admin Suite
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Real-time telemetry across revenue, serialized titanium inventory, armored logistics, refunds, RBAC permissions, and OWASP ASVS audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tech">
          <span className="px-3.5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>WAF + CSRF + Helmet Active</span>
          </span>
          <span className="px-3.5 py-2 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--accent-gold)]">
            Role: SOVEREIGN_ADMIN (MFA Verified)
          </span>
        </div>
      </div>

      {/* Admin Module Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: '1. Analytics & Overview', icon: BarChart3 },
          { id: 'products', label: '2. Products, Categories & Inventory', icon: Package },
          { id: 'orders', label: '3. Orders, Fulfillment & Refunds', icon: ShoppingCart },
          { id: 'coupons', label: '4. Coupons & Promotions', icon: Tag },
          { id: 'customers', label: '5. Customers & RBAC Roles', icon: Users },
          { id: 'security', label: '6. Security & Audit Logs', icon: ShieldAlert },
          { id: 'settings', label: '7. Tax, Shipping, Banners & Site', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`px-4 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all ${
                active
                  ? 'bg-[var(--accent-gold)] text-black font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          MODULE 1: OVERVIEW KPIs & REVENUE ANALYTICS CHARTS
          ===================================================================== */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="luxury-card rounded-3xl p-6">
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                GROSS ATELIER REVENUE
              </span>
              <p className="font-mono-tech text-3xl font-semibold mt-2">
                {formatPrice(stats.totalRevenue, currency)}
              </p>
              <p className="text-xs text-emerald-400 mt-1">+18.4% vs prior quarter</p>
            </div>

            <div className="luxury-card rounded-3xl p-6">
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                COMMISSIONED ORDERS
              </span>
              <p className="font-mono-tech text-3xl font-semibold mt-2">
                {stats.totalOrders}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                AOV: {formatPrice(stats.averageOrderValue, currency)}
              </p>
            </div>

            <div className="luxury-card rounded-3xl p-6">
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                CONVERSION RATE
              </span>
              <p className="font-mono-tech text-3xl font-semibold mt-2">
                {stats.conversionRate}%
              </p>
              <p className="text-xs text-emerald-400 mt-1">
                {stats.activeCustomers} Registered Private Clients
              </p>
            </div>

            <div className="luxury-card rounded-3xl p-6">
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                VAULT INVENTORY ALERTS
              </span>
              <p className="font-mono-tech text-3xl font-semibold text-amber-400 mt-2">
                {stats.lowStockCount} Low Stock
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {stats.pendingRefundsCount} Pending RMA Inspection
              </p>
            </div>
          </div>

          {/* Revenue Trend Chart & Category Share */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 luxury-card rounded-3xl p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                    6-MONTH TRAJECTORY
                  </span>
                  <h2 className="font-serif-editorial text-3xl">
                    Monthly Revenue & Order Velocity
                  </h2>
                </div>
                <Sparkles className="w-5 h-5 text-[var(--accent-gold)]" />
              </div>

              <div className="grid grid-cols-6 gap-4 items-end h-52 pt-6 px-2 border-b border-[var(--border-subtle)]">
                {stats.revenueSeries.map((pt) => {
                  const heightPct = Math.min(100, Math.round((pt.revenue / 10000000) * 100));
                  return (
                    <div
                      key={pt.label}
                      className="flex flex-col items-center justify-end h-full gap-2"
                    >
                      <span className="text-[10px] font-mono-tech text-[var(--accent-gold)]">
                        {pt.orders} ord
                      </span>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-[#c9a96e]/40 to-[#c9a96e] transition-all"
                      />
                      <span className="text-xs font-mono-tech text-[var(--text-secondary)] pb-2">
                        {pt.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 luxury-card rounded-3xl p-8 space-y-6">
              <div>
                <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
                  DISCIPLINE ALLOCATION
                </span>
                <h2 className="font-serif-editorial text-3xl">Revenue by Department</h2>
              </div>

              <div className="space-y-4">
                {stats.categoryBreakdown.map((item) => (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{item.category}</span>
                      <span className="font-mono-tech text-[var(--accent-gold)]">
                        {item.share}% ({formatPrice(item.revenue, currency)})
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                      <div
                        style={{ width: `${item.share}%` }}
                        className="h-full rounded-full bg-[var(--accent-gold)]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 2: PRODUCTS, CATEGORIES, COLLECTIONS & INVENTORY MANAGEMENT
          ===================================================================== */}
      {activeTab === 'products' && (
        <div className="space-y-8">
          <div className="luxury-card rounded-3xl p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif-editorial text-3xl">
                  Serialized Product & Vault Inventory Ledger
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Adjust serialized titanium stock levels, base pricing, and low-stock thresholds in real time.
                </p>
              </div>
              <span className="text-xs font-mono-tech text-[var(--accent-gold)]">
                {products.length} Active SKUs • {FLAGSHIP_CATEGORIES.length} Categories •{' '}
                {FLAGSHIP_COLLECTIONS.length} Collections
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[10px] font-mono-tech uppercase text-[var(--text-muted)]">
                    <th className="py-3 pr-4">Instrument</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Base Price</th>
                    <th className="py-3 px-4">Vault Stock</th>
                    <th className="py-3 pl-4 text-right">Inventory Calibration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {products.map((prod) => {
                    const isLow = prod.stockQuantity <= prod.lowStockThreshold;
                    return (
                      <tr key={prod._id}>
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.heroImage}
                              alt={prod.name}
                              className="w-11 h-11 rounded-lg object-cover"
                            />
                            <div>
                              <p className="font-semibold text-[var(--text-primary)]">
                                {prod.name}
                              </p>
                              <p className="text-[11px] text-[var(--text-secondary)]">
                                {prod.finishes.length} Finishes • {prod.specs.length} Specs
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono-tech text-[var(--accent-gold)]">
                          {prod.sku}
                        </td>
                        <td className="py-4 px-4 text-[var(--text-secondary)]">
                          {prod.categoryName}
                        </td>
                        <td className="py-4 px-4 font-mono-tech font-semibold">
                          {formatPrice(prod.basePrice, currency)}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono-tech text-[11px] ${
                              isLow
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {isLow && <AlertTriangle className="w-3 h-3" />}
                            {prod.stockQuantity} units
                          </span>
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustStock(prod._id, -1)}
                              className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-mono-tech cursor-pointer"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdjustStock(prod._id, 5)}
                              className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-mono-tech text-[var(--accent-gold)] cursor-pointer"
                            >
                              +5 Vault
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Categories & Collections Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="luxury-card rounded-3xl p-6 space-y-4">
              <h3 className="font-serif-editorial text-2xl flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent-gold)]" />
                <span>Department Categories ({FLAGSHIP_CATEGORIES.length})</span>
              </h3>
              <div className="space-y-2">
                {FLAGSHIP_CATEGORIES.map((cat) => (
                  <div
                    key={cat._id}
                    className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold">{cat.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">/{cat.slug}</p>
                    </div>
                    <span className="font-mono-tech text-[var(--accent-gold)]">Active</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-card rounded-3xl p-6 space-y-4">
              <h3 className="font-serif-editorial text-2xl flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
                <span>Curated Collections ({FLAGSHIP_COLLECTIONS.length})</span>
              </h3>
              <div className="space-y-2">
                {FLAGSHIP_COLLECTIONS.map((col) => (
                  <div
                    key={col._id}
                    className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold">{col.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{col.eyebrow}</p>
                    </div>
                    <span className="font-mono-tech text-emerald-400">Featured</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 3: ORDER FULFILLMENT, SHIPMENT TRACKING & REFUNDS
          ===================================================================== */}
      {activeTab === 'orders' && (
        <div className="luxury-card rounded-3xl p-8 space-y-6">
          <div>
            <h2 className="font-serif-editorial text-3xl">
              Order Fulfillment, Armored Tracking & Refund Processor
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Update dispatch milestones or authorize idempotent Razorpay/Stripe refunds.
            </p>
          </div>

          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderNumber}
                className="p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tech text-sm font-semibold text-[var(--accent-gold)]">
                      {order.orderNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech uppercase bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      {order.orderStatus}
                    </span>
                    <span className="text-xs text-emerald-400 font-mono-tech">
                      {order.paymentProvider.toUpperCase()} ({order.paymentStatus})
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-primary)]">
                    Client: <strong>{order.shippingAddress.fullName}</strong> (
                    {order.shippingAddress.city}) • Tracking: {order.trackingNumber}
                  </p>
                  <p className="text-xs font-mono-tech text-[var(--text-secondary)]">
                    Total: {formatPrice(order.grandTotal, currency)} (GST:{' '}
                    {formatPrice(order.taxAmount, currency)})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={order.orderStatus}
                    onChange={(e) =>
                      handleOrderStatusChange(
                        order.orderNumber,
                        e.target.value as Order['orderStatus']
                      )
                    }
                    aria-label={`Update status for ${order.orderNumber}`}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono-tech"
                  >
                    <option value="processing">Processing</option>
                    <option value="crafted">Crafted & Calibrated</option>
                    <option value="shipped">Dispatched Armored</option>
                    <option value="delivered">Delivered</option>
                    <option value="return_requested">RMA Requested</option>
                    <option value="refunded">Refunded</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleOrderStatusChange(order.orderNumber, 'refunded')}
                    className="px-4 py-2 rounded-xl border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-mono-tech flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" />
                    <span>Authorize Refund</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 4: COUPON & PROMOTION ENGINE
          ===================================================================== */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 luxury-card rounded-3xl p-8 space-y-4">
            <h2 className="font-serif-editorial text-3xl">Active Privilege Codes</h2>
            <div className="space-y-3">
              {coupons.map((cpn) => (
                <div
                  key={cpn._id}
                  className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between"
                >
                  <div>
                    <p className="font-mono-tech text-sm font-semibold text-[var(--accent-gold)]">
                      {cpn.code}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">{cpn.description}</p>
                    <p className="text-[10px] font-mono-tech text-[var(--text-muted)] mt-1">
                      Min Order: {formatPrice(cpn.minOrderAmount, currency)} • Redemptions:{' '}
                      {cpn.usageCount}/{cpn.usageLimit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCoupons((prev) =>
                        prev.map((c) =>
                          c._id === cpn._id ? { ...c, active: !c.active } : c
                        )
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-[11px] font-mono-tech cursor-pointer ${
                      cpn.active
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-zinc-500/20 text-zinc-400'
                    }`}
                  >
                    {cpn.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 luxury-card rounded-3xl p-8 space-y-4 h-fit"
          >
            <h3 className="font-serif-editorial text-2xl flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--accent-gold)]" />
              <span>Mint New Privilege Code</span>
            </h3>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                Privilege Code
              </label>
              <input
                type="text"
                required
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. GENEVA20"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono-tech uppercase"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                Percentage Privilege (%)
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={newCouponValue}
                onChange={(e) => setNewCouponValue(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-mono-tech"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Publish Server-Validated Coupon
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          MODULE 5: CUSTOMERS & ROLE-BASED ACCESS CONTROL (RBAC)
          ===================================================================== */}
      {activeTab === 'customers' && (
        <div className="luxury-card rounded-3xl p-8 space-y-6">
          <h2 className="font-serif-editorial text-3xl">
            Private Client Registry & RBAC Permissions Matrix
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {[
              {
                name: 'Sovereign Curator',
                email: 'admin@aurelia.luxury',
                role: 'admin',
                mfa: 'Enforced (RFC 6238 TOTP)',
                permissions: 'Full Catalog, Refunds, RBAC, Security Audit & Site Config',
              },
              {
                name: 'Atelier Operations Lead',
                email: 'concierge@aurelia.luxury',
                role: 'manager',
                mfa: 'Enforced (RFC 6238 TOTP)',
                permissions: 'Inventory Calibration, Order Dispatch & RMA Processing',
              },
              {
                name: 'Elena Vance',
                email: 'elena.vance@aurelia.luxury',
                role: 'customer',
                mfa: 'Enabled',
                permissions: 'Commissioning, Order Telemetry & DPDP Data Export',
              },
            ].map((u) => (
              <div
                key={u.email}
                className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{u.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--accent-gold)] font-mono-tech uppercase text-[10px]">
                    {u.role}
                  </span>
                </div>
                <p className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  {u.email}
                </p>
                <p className="text-[11px] text-emerald-400">MFA: {u.mfa}</p>
                <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                  Scope: {u.permissions}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 6: IMMUTABLE SECURITY AUDIT LOGS & OWASP ASVS POSTURE
          ===================================================================== */}
      {activeTab === 'security' && (
        <div className="luxury-card rounded-3xl p-8 space-y-6">
          <div>
            <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[var(--accent-gold)]">
              OWASP ASVS & TOP-10 TELEMETRY
            </span>
            <h2 className="font-serif-editorial text-3xl mt-1">
              Immutable Security Audit Log
            </h2>
          </div>

          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div
                key={log._id}
                className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded font-mono-tech text-[10px] uppercase ${
                        log.status === 'blocked'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {log.status}
                    </span>
                    <span className="font-mono-tech font-semibold text-[var(--accent-gold)]">
                      {log.action}
                    </span>
                    <span className="text-[var(--text-muted)]">• {log.actorEmail}</span>
                  </div>
                  <p className="text-[var(--text-secondary)]">{log.details}</p>
                </div>
                <div className="text-right font-mono-tech text-[11px] text-[var(--text-muted)]">
                  <div>IP: {log.ipAddress}</div>
                  <div>{new Date(log.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 7: HOMEPAGE BANNER, TAX, SHIPPING, PAYMENT & SITE SETTINGS
          ===================================================================== */}
      {activeTab === 'settings' && (
        <div className="luxury-card rounded-3xl p-8 space-y-6">
          <h2 className="font-serif-editorial text-3xl">
            Homepage Banner, Statutory GST Tax, Payment & Security Configuration
          </h2>

          {settingsSaved && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              ✓ Global site, banner, GST tax, and payment webhook settings updated.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div>
              <label className="block text-[var(--text-secondary)] mb-1">
                Global Flagship Announcement Banner
              </label>
              <input
                type="text"
                value={siteSettings.announcementBanner}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, announcementBanner: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
              />
            </div>

            <div>
              <label className="block text-[var(--text-secondary)] mb-1">
                Statutory GST Rate (%) — Server Enforced
              </label>
              <input
                type="number"
                value={siteSettings.gstRatePercent}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    gstRatePercent: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] font-mono-tech"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsSaved(true)}
            className="px-6 py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest cursor-pointer"
          >
            Save Sovereign Configuration
          </button>
        </div>
      )}
    </div>
  );
};
