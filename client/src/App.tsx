import React, { useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { LoginPage } from './pages/LoginPage';
import { useCommerceStore } from './store/useCommerceStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const user = useCommerceStore((s) => s.user);
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
};

const RequireAdmin: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const user = useCommerceStore((s) => s.user);
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-[10px] font-mono-tech uppercase tracking-[0.24em] text-[var(--accent-gold)]">
            Access Restricted · Role Check
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl">
            Executive Clearance Required
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Your current account (<strong>{user.email}</strong>) holds <strong>{user.role.toUpperCase()}</strong> access. The Executive Admin &amp; Security Suite is strictly restricted to Administrator accounts.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--accent-gold)] text-black text-xs font-semibold uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Flagship</span>
        </Link>
      </div>
    );
  }
  return children;
};

const PublicOnlyRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const user = useCommerceStore((s) => s.user);
  const location = useLocation();
  if (user) {
    const rawDest =
      (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';
    const blockedForRole = user.role !== 'admin' && rawDest === '/admin';
    const dest =
      rawDest === '/login' || rawDest === '/register' || blockedForRole ? '/' : rawDest;
    return <Navigate to={dest} replace />;
  }
  return children;
};

const AppShell: React.FC = () => {
  const user = useCommerceStore((s) => s.user);
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const showChrome = Boolean(user) && !isAuthPage;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent-gold)] selection:text-black">
      {showChrome && (
        <>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[var(--accent-gold)] focus:text-black focus:text-xs focus:font-semibold"
          >
            Skip to main content
          </a>
          <Navbar />
        </>
      )}
      <main id="main-content" className="flex-1">
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage initialMode="login" />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <LoginPage initialMode="register" />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/"
            element={
              <RequireAuth>
                <HomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/catalog"
            element={
              <RequireAuth>
                <CatalogPage />
              </RequireAuth>
            }
          />
          <Route
            path="/product/:slug"
            element={
              <RequireAuth>
                <ProductDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <CheckoutPage />
              </RequireAuth>
            }
          />
          <Route
            path="/account"
            element={
              <RequireAuth>
                <AccountPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboardPage />
              </RequireAdmin>
            }
          />
          <Route
            path="*"
            element={user ? <HomePage /> : <Navigate to="/login" replace />}
          />
        </Routes>
      </main>
      {showChrome && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  const theme = useCommerceStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
