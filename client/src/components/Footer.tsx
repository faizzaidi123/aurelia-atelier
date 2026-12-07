import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useCommerceStore } from '../store/useCommerceStore';
import type { SupportedCurrency } from '../data/flagshipCatalog';

const FOOTER_REGIONS: Array<{
  id: string;
  name: string;
  currency: SupportedCurrency;
}> = [
  { id: 'IN', name: 'India', currency: 'INR' },
  { id: 'US', name: 'United States', currency: 'USD' },
  { id: 'CH', name: 'Switzerland (Geneva)', currency: 'EUR' },
  { id: 'UK', name: 'United Kingdom', currency: 'EUR' },
  { id: 'AE', name: 'United Arab Emirates', currency: 'USD' },
];

export const Footer: React.FC = () => {
  const {
    currency,
    setCurrency,
    setSearchOpen,
    setBagOpen,
    hasSeenPrivacyBanner,
    privacyConsents,
    updatePrivacyConsents,
    dismissPrivacyBanner,
  } = useCommerceStore();

  const [selectedCountry, setSelectedCountry] = useState(
    currency === 'USD' ? 'US' : currency === 'EUR' ? 'CH' : 'IN'
  );
  const [showFooterRegionBar, setShowFooterRegionBar] = useState(true);

  const activeRegionObj =
    FOOTER_REGIONS.find((r) => r.id === selectedCountry) || FOOTER_REGIONS[0];

  const handleApplyFooterRegion = () => {
    setCurrency(activeRegionObj.currency);
  };

  return (
    <>
      <footer className="bg-[#121214] text-[#86868b] border-t border-white/10 text-[12px] leading-relaxed select-none">
        {/* ===================================================================
            1. REFERENCE-STYLE COUNTRY / REGION SWITCHER BAR + NAV STRIP
            (Exact match to user-uploaded reference screenshot)
            =================================================================== */}
        {showFooterRegionBar && (
          <div className="bg-[#1d1d1f] text-[#f5f5f7] border-b border-white/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-xs sm:text-[13px] text-[#d2d2d7] max-w-md leading-snug">
                Choose another country or region to see content specific to your location and shop online.
              </p>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                <div className="relative flex-1 md:w-72">
                  <Check className="w-4 h-4 text-[#f5f5f7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    aria-label="Footer country or region selector"
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="w-full appearance-none rounded-lg bg-[#2c2c2e] border border-white/15 pl-10 pr-10 py-2.5 text-[13px] text-white focus:outline-none focus:border-white/40 cursor-pointer"
                  >
                    {FOOTER_REGIONS.map((reg) => (
                      <option key={reg.id} value={reg.id} className="bg-[#1d1d1f] text-white">
                        {reg.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#a1a1a6] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <button
                  type="button"
                  onClick={handleApplyFooterRegion}
                  className="px-5 py-2.5 rounded-lg bg-white text-[#1d1d1f] text-[13px] font-medium hover:bg-[#e8e8ed] transition-colors cursor-pointer flex-shrink-0"
                >
                  Continue
                </button>

                <button
                  type="button"
                  onClick={() => setShowFooterRegionBar(false)}
                  aria-label="Close region switcher"
                  className="p-1.5 text-[#a1a1a6] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reference Horizontal Store Bar inside Footer */}
        <div className="bg-[#161617] border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-4 overflow-x-auto">
            <Link
              to="/"
              aria-label="Aurelia Home"
              className="text-[#d2d2d7] hover:text-white transition-colors flex items-center gap-1.5 flex-shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            </Link>

            <div className="flex items-center gap-6 sm:gap-8 text-[12px] text-[#d2d2d7] whitespace-nowrap">
              <Link to="/catalog" className="hover:text-white transition-colors">
                Store
              </Link>
              <Link to="/product/aurelia-monolith-m1" className="hover:text-white transition-colors">
                Monolith
              </Link>
              <Link to="/product/lumina-pro-6k-display" className="hover:text-white transition-colors">
                Lumina
              </Link>
              <Link to="/product/stylus-prime-instrument" className="hover:text-white transition-colors">
                Stylus
              </Link>
              <Link to="/product/chronos-atelier-s1" className="hover:text-white transition-colors">
                Watch
              </Link>
              <Link to="/catalog?category=spatial-computing" className="hover:text-white transition-colors">
                Vision
              </Link>
              <Link to="/product/aether-one-acoustic" className="hover:text-white transition-colors">
                AetherPods
              </Link>
              <Link to="/product/sonos-sphere-spatial" className="hover:text-white transition-colors">
                Home
              </Link>
              <Link to="/product/key-atelier-tactile" className="hover:text-white transition-colors">
                Instruments
              </Link>
              <Link to="/product/power-monolith-valet" className="hover:text-white transition-colors">
                Accessories
              </Link>
              <Link to="/account" className="hover:text-white transition-colors">
                Support
              </Link>
            </div>

            <div className="flex items-center gap-4 text-[#d2d2d7] flex-shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search Store"
                className="hover:text-white transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                aria-label="Open Shopping Bag"
                className="hover:text-white transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            2. APPLE-STORE-STYLE FOOTNOTES, BREADCRUMB & 5-COLUMN DIRECTORY
            =================================================================== */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* Footnotes */}
          <div className="space-y-2 text-[11px] text-[#6e6e73] border-b border-white/10 pb-5">
            <p>
              ◊ All prices include statutory 18% GST and complimentary armored insured transit across India. Server-side pricing and privilege credits (`AURELIA10`, `ATELIER5000`, `PRIVATEVIP`) are cryptographically verified at checkout via Razorpay (INR) and Stripe.
            </p>
            <p>
              ‡ Security & Privacy Architecture: Aurelia Atelier enforces OWASP ASVS controls, Argon2id/scrypt hashing, RFC 6238 TOTP MFA, and strict compliance with India’s Digital Personal Data Protection (DPDP) Act and EU GDPR. Zero raw card details are stored on our servers.
            </p>
          </div>

          {/* Breadcrumb Bar */}
          <div className="flex items-center gap-2 text-[12px] text-[#d2d2d7] border-b border-white/10 pb-4">
            <Link to="/" className="hover:text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              <span className="font-medium">Aurelia Atelier</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#6e6e73]" />
            <Link to="/catalog" className="hover:text-white">
              Flagship Store Online
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#6e6e73]" />
            <span className="text-[#86868b]">{activeRegionObj.name} Showroom</span>
          </div>

          {/* 5-Column Directory Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 py-2 text-[12px]">
            {/* Column 1 */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">Shop and Learn</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/catalog" className="hover:underline hover:text-[#d2d2d7]">Store</Link></li>
                  <li><Link to="/product/aurelia-monolith-m1" className="hover:underline hover:text-[#d2d2d7]">Monolith M1</Link></li>
                  <li><Link to="/product/lumina-pro-6k-display" className="hover:underline hover:text-[#d2d2d7]">Lumina Pro 6K</Link></li>
                  <li><Link to="/product/chronos-atelier-s1" className="hover:underline hover:text-[#d2d2d7]">Chronos Watch</Link></li>
                  <li><Link to="/product/aether-one-acoustic" className="hover:underline hover:text-[#d2d2d7]">AetherPods Planar</Link></li>
                  <li><Link to="/product/sonos-sphere-spatial" className="hover:underline hover:text-[#d2d2d7]">Sphere Omnisound</Link></li>
                  <li><Link to="/product/key-atelier-tactile" className="hover:underline hover:text-[#d2d2d7]">Key Atelier 75</Link></li>
                  <li><Link to="/product/stylus-prime-instrument" className="hover:underline hover:text-[#d2d2d7]">Stylus Prime</Link></li>
                  <li><Link to="/product/power-monolith-valet" className="hover:underline hover:text-[#d2d2d7]">Accessories</Link></li>
                </ul>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">Account & Vault</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/account" className="hover:underline hover:text-[#d2d2d7]">Manage Your Aurelia ID</Link></li>
                  <li><Link to="/account?tab=orders" className="hover:underline hover:text-[#d2d2d7]">Aurelia Store Account</Link></li>
                  <li><Link to="/account?tab=wishlist" className="hover:underline hover:text-[#d2d2d7]">Saved Wishlist Registry</Link></li>
                  <li><Link to="/account?tab=security" className="hover:underline hover:text-[#d2d2d7]">TOTP Multi-Factor Security</Link></li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">Atelier Services</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/product/aurelia-monolith-m1" className="hover:underline hover:text-[#d2d2d7]">Diamond Laser Engraving</Link></li>
                  <li><Link to="/checkout" className="hover:underline hover:text-[#d2d2d7]">Razorpay & Stripe Vault</Link></li>
                </ul>
              </div>
            </div>

            {/* Column 3 */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">Aurelia Store</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/catalog" className="hover:underline hover:text-[#d2d2d7]">Find a Flagship Boutique</Link></li>
                  <li><Link to="/product/aurelia-monolith-m1" className="hover:underline hover:text-[#d2d2d7]">360° Orbital Studio</Link></li>
                  <li><Link to="/account?tab=orders" className="hover:underline hover:text-[#d2d2d7]">Order Status & Telemetry</Link></li>
                  <li><Link to="/account?tab=orders" className="hover:underline hover:text-[#d2d2d7]">White-Glove Returns (RMA)</Link></li>
                  <li><Link to="/checkout" className="hover:underline hover:text-[#d2d2d7]">Shopping Help</Link></li>
                </ul>
              </div>
            </div>

            {/* Column 4 */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">For Studios & Enterprise</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/catalog?category=spatial-computing" className="hover:underline hover:text-[#d2d2d7]">Aurelia and Architecture</Link></li>
                  <li><Link to="/catalog?category=bespoke-acoustics" className="hover:underline hover:text-[#d2d2d7]">Mastering & Film Studios</Link></li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">Executive Governance</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/admin" className="text-[var(--accent-gold)] hover:underline">Executive Admin Dashboard</Link></li>
                  <li><a href="/api/v1/openapi.json" target="_blank" rel="noreferrer" className="hover:underline hover:text-[#d2d2d7]">OpenAPI 3.1 Specification</a></li>
                  <li><a href="/api/v1/health" target="_blank" rel="noreferrer" className="hover:underline hover:text-[#d2d2d7]">System & Security Telemetry</a></li>
                </ul>
              </div>
            </div>

            {/* Column 5 */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-[#f5f5f7]">Aurelia Values</h4>
                <ul className="space-y-1.5">
                  <li><Link to="/account?tab=privacy" className="hover:underline hover:text-[#d2d2d7]">Accessibility (WCAG 2.2 AA)</Link></li>
                  <li><Link to="/account?tab=privacy" className="hover:underline hover:text-[#d2d2d7]">DPDP & GDPR Privacy</Link></li>
                  <li><Link to="/account?tab=privacy" className="hover:underline hover:text-[#d2d2d7]">1-Click Personal Data Export</Link></li>
                  <li><Link to="/account?tab=privacy" className="hover:underline hover:text-[#d2d2d7]">Supply Chain Provenance</Link></li>
                </ul>
              </div>
            </div>
          </div>

          {/* More Ways to Shop Line */}
          <div className="pt-4 border-b border-white/10 pb-3 text-[11px] text-[#6e6e73]">
            More ways to shop:{' '}
            <Link to="/catalog" className="text-[#2997ff] hover:underline">
              Find an Aurelia Flagship Atelier
            </Link>{' '}
            in Mumbai, New Delhi, Bengaluru, or Geneva, or call{' '}
            <span className="text-[#d2d2d7]">000800 040 1966</span>.
          </div>

          {/* Bottom Copyright, Legal Pipe Links & Country Name */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-[#6e6e73]">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span>Copyright © {new Date().getFullYear()} Aurelia Atelier Inc. All rights reserved.</span>
              <div className="flex flex-wrap items-center gap-3 text-[#d2d2d7]">
                <Link to="/account?tab=privacy" className="hover:underline">Privacy Policy</Link>
                <span className="text-white/20">|</span>
                <Link to="/account?tab=privacy" className="hover:underline">Terms of Use</Link>
                <span className="text-white/20">|</span>
                <Link to="/checkout" className="hover:underline">Sales and Refunds</Link>
                <span className="text-white/20">|</span>
                <Link to="/admin" className="hover:underline">Security & Legal</Link>
                <span className="text-white/20">|</span>
                <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:underline">Site Map</a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFooterRegionBar(true)}
              className="text-[#d2d2d7] hover:underline text-left sm:text-right cursor-pointer"
            >
              {activeRegionObj.name} ({activeRegionObj.currency})
            </button>
          </div>
        </div>
      </footer>

      {/* Privacy-First DPDP & GDPR Non-Dark-Pattern Consent Bar */}
      {!hasSeenPrivacyBanner && (
        <div
          role="region"
          aria-label="Privacy & Data Protection Preferences"
          className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:w-[420px] z-50 rounded-2xl bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] border border-[var(--border-strong)]"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[var(--accent-gold)]">
              PRIVACY BY ARCHITECTURE (DPDP &amp; GDPR)
            </span>
            <button
              type="button"
              onClick={dismissPrivacyBanner}
              aria-label="Dismiss privacy banner"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <h3 className="font-serif-editorial text-xl text-[var(--text-primary)] mt-1">
            Zero Ad Trackers. Your Data, Your Vault.
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
            We never load third-party advertising pixels. Analytics is strictly opt-in and disabled by default.
          </p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                updatePrivacyConsents({ preferences: true, analytics: false });
                dismissPrivacyBanner();
              }}
              className="py-2.5 px-4 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-gold)] whitespace-nowrap transition-colors cursor-pointer"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => {
                updatePrivacyConsents({
                  preferences: true,
                  analytics: !privacyConsents.analytics,
                });
                dismissPrivacyBanner();
              }}
              className="py-2.5 px-4 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-black text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              Accept Personalized
            </button>
          </div>
        </div>
      )}
    </>
  );
};
