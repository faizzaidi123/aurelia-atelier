import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
  UserPlus,
} from 'lucide-react';
import { commerceApi } from '../lib/api';
import { useCommerceStore } from '../store/useCommerceStore';

interface LoginPageProps {
  initialMode?: 'login' | 'register';
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, setUser } = useCommerceStore();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);

  useEffect(() => {
    document.title =
      mode === 'register'
        ? 'Create Private Account | AURELIA ATELIER'
        : 'Private Member Sign In | AURELIA ATELIER';
  }, [mode]);

  const redirectTarget =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';

  const finishAuth = (role: string, targetPath?: string) => {
    const blockedForRole = role !== 'admin' && targetPath === '/admin';
    const dest =
      targetPath && targetPath !== '/login' && targetPath !== '/register' && !blockedForRole
        ? targetPath
        : '/';
    navigate(dest, { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const profile =
        mode === 'register'
          ? await commerceApi.register({ name, email, password, phone })
          : await commerceApi.login(email, password, mfaCode || undefined);
      setUser(profile);
      finishAuth(profile.role, redirectTarget);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: 'customer' | 'admin') => {
    setError(null);
    setSubmitting(true);
    const demoEmail =
      role === 'admin' ? 'admin@aurelia.luxury' : 'elena.vance@aurelia.luxury';
    const demoPassword = role === 'admin' ? 'AureliaAdmin!2026' : 'CustomerPass!2026';
    setEmail(demoEmail);
    setPassword(demoPassword);
    try {
      const profile = await commerceApi.login(demoEmail, demoPassword);
      setUser(profile);
      finishAuth(profile.role, role === 'admin' && redirectTarget === '/admin' ? '/admin' : redirectTarget);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    navigate(next === 'register' ? '/register' : '/login', {
      replace: true,
      state: location.state,
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
      {/* Top-right Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle Light/Dark Theme"
        className="fixed top-4 right-4 z-30 w-10 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:border-[var(--border-strong)] transition-all cursor-pointer shadow-lg"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* Left Luxury Brand Showcase Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden flex-col justify-between p-12 xl:p-16 bg-[#070709] text-[#f5f5f7] border-r border-white/10">
        <img
          src="/images/products/hero-flagship.jpg"
          alt="Aurelia Monolith Flagship"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-[#070709]/55" />

        <div className="relative z-10 flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#c9a96e]" />
          <span className="font-serif-editorial text-2xl tracking-[0.22em] uppercase font-semibold">
            AURELIA ATELIER
          </span>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-[#c9a96e]/35 text-[10px] font-mono-tech uppercase tracking-[0.24em] text-[#c9a96e]">
            <Lock className="w-3 h-3" />
            Private Members-Only Maison
          </span>
          <h1 className="font-serif-editorial text-5xl xl:text-6xl leading-[1.05] text-white">
            Precision craft, reserved exclusively for members.
          </h1>
          <p className="text-sm text-[#a1a1aa] leading-relaxed max-w-lg">
            Sign in to explore the flagship collection, configure serialized titanium commissions, manage armored deliveries, and access your DPDP &amp; GDPR sovereign vault.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div className="space-y-1.5">
              <Truck className="w-4 h-4 text-[#c9a96e]" />
              <p className="text-xs font-semibold text-white">Armored Transit</p>
              <p className="text-[11px] text-[#a1a1aa]">White-glove insured dispatch</p>
            </div>
            <div className="space-y-1.5">
              <ShieldCheck className="w-4 h-4 text-[#c9a96e]" />
              <p className="text-xs font-semibold text-white">Role-Based Access</p>
              <p className="text-[11px] text-[#a1a1aa]">Admin vault strictly restricted</p>
            </div>
            <div className="space-y-1.5">
              <KeyRound className="w-4 h-4 text-[#c9a96e]" />
              <p className="text-xs font-semibold text-white">DPDP &amp; GDPR</p>
              <p className="text-[11px] text-[#a1a1aa]">Zero third-party ad tracking</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#6e6e77]">
          © {new Date().getFullYear()} Aurelia Atelier · Crafted by Sayyed Faiz Zaidi
        </p>
      </aside>

      {/* Mobile Compact Luxury Header */}
      <div className="lg:hidden relative overflow-hidden px-5 py-6 bg-[#070709] text-[#f5f5f7] border-b border-white/10">
        <img
          src="/images/products/hero-flagship.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#070709]/80 to-[#070709]/65" />
        <div className="relative z-10 flex items-center gap-2 pr-12">
          <Sparkles className="w-4 h-4 text-[#c9a96e]" />
          <span className="font-serif-editorial text-lg tracking-[0.2em] uppercase font-semibold">
            AURELIA ATELIER
          </span>
        </div>
        <p className="relative z-10 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#c9a96e] mt-1.5">
          Private Members-Only Maison
        </p>
      </div>

      {/* Right Authentication Form Panel */}
      <main className="flex-1 lg:col-span-6 xl:col-span-5 flex items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)]">
              {mode === 'login' ? 'Member Authentication' : 'Private Registration'}
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl">
              {mode === 'login' ? 'Enter the Atelier' : 'Create Private Account'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Please sign in to unlock the storefront, catalog, and client vault.'
                : 'Register your private profile to explore and commission flagship pieces.'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[var(--accent-gold)] text-black font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-[var(--accent-gold)] text-black font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-400"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="luxury-card rounded-3xl p-5 sm:p-6 space-y-4">
            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Singhania"
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] focus:outline-none text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="auth-phone" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                    Phone (Optional)
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98201 44910"
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] focus:outline-none text-sm"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@aurelia.luxury"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] focus:outline-none text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] focus:outline-none text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'login' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-mfa" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                  MFA Code (Optional)
                </label>
                <input
                  id="auth-mfa"
                  type="text"
                  inputMode="numeric"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="6-digit authenticator code"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] focus:outline-none text-sm font-mono-tech"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-black text-xs font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {mode === 'register' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{submitting ? 'Creating Account…' : 'Create Private Account'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{submitting ? 'Verifying…' : 'Sign In to Atelier'}</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Access */}
          {mode === 'login' && (
            <div className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
              <p className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[var(--text-muted)] text-center">
                Quick Demo Access (Verified Credentials)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('customer')}
                  className="py-2.5 px-3 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--accent-gold)] border border-[var(--border-subtle)] text-xs font-medium transition-all cursor-pointer"
                >
                  <span className="block font-semibold text-[var(--accent-gold)]">Demo Client</span>
                  <span className="block text-[10px] text-[var(--text-muted)] truncate">elena.vance@aurelia.luxury</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin('admin')}
                  className="py-2.5 px-3 rounded-xl bg-[var(--bg-elevated)] hover:border-emerald-500/60 border border-[var(--border-subtle)] text-xs font-medium transition-all cursor-pointer"
                >
                  <span className="block font-semibold text-emerald-400">Demo Admin</span>
                  <span className="block text-[10px] text-[var(--text-muted)] truncate">admin@aurelia.luxury</span>
                </button>
              </div>
            </div>
          )}

          <p className="lg:hidden text-center text-[10px] font-mono-tech uppercase tracking-[0.16em] text-[var(--text-muted)] pt-2">
            © {new Date().getFullYear()} Aurelia Atelier · Sayyed Faiz Zaidi
          </p>
        </div>
      </main>
    </div>
  );
};
