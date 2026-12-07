import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CartItem,
  FinishVariant,
  PrivacyConsents,
  Product,
  SpecVariant,
  UserProfile,
} from '../types/commerce';
import type { SupportedCurrency } from '../data/flagshipCatalog';

interface CommerceState {
  theme: 'dark' | 'light';
  currency: SupportedCurrency;
  cart: CartItem[];
  wishlistIds: string[];
  recentlyViewedSlugs: string[];
  isBagOpen: boolean;
  isSearchOpen: boolean;
  user: UserProfile | null;
  privacyConsents: PrivacyConsents;
  hasSeenPrivacyBanner: boolean;

  // Actions
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setCurrency: (currency: SupportedCurrency) => void;
  setBagOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setUser: (user: UserProfile | null) => void;

  addToCart: (params: {
    product: Product;
    finish: FinishVariant;
    spec: SpecVariant;
    quantity?: number;
    engravingText?: string;
  }) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  toggleWishlist: (productId: string) => void;
  recordRecentlyViewed: (slug: string) => void;
  clearRecentlyViewed: () => void;

  updatePrivacyConsents: (partial: Partial<PrivacyConsents>) => void;
  dismissPrivacyBanner: () => void;
}

export const useCommerceStore = create<CommerceState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      currency: 'INR',
      cart: [],
      wishlistIds: ['prod-monolith-m1', 'prod-aether-one'],
      recentlyViewedSlugs: [],
      isBagOpen: false,
      isSearchOpen: false,
      user: null,
      privacyConsents: {
        essential: true,
        preferences: true,
        analytics: false, // Privacy-first: opt-in analytics OFF by default (DPDP & GDPR)
        conciergeUpdates: false,
        updatedAt: new Date().toISOString(),
      },
      hasSeenPrivacyBanner: false,

      setTheme: (theme) => {
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', theme);
        }
        set({ theme });
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', next);
        }
        set({ theme: next });
      },

      setCurrency: (currency) => set({ currency }),
      setBagOpen: (isBagOpen) => set({ isBagOpen }),
      setSearchOpen: (isSearchOpen) => set({ isSearchOpen }),
      setUser: (user) => set({ user }),

      addToCart: ({ product, finish, spec, quantity = 1, engravingText }) => {
        const cleanEngraving = engravingText?.trim() || undefined;
        const cartItemId = `${product._id}::${finish.id}::${spec.id}::${cleanEngraving || 'none'}`;
        const unitPrice = product.basePrice + (finish.priceDelta || 0) + (spec.priceDelta || 0);
        const existing = get().cart.find((item) => item.cartItemId === cartItemId);

        if (existing) {
          set({
            cart: get().cart.map((item) =>
              item.cartItemId === cartItemId
                ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
                : item
            ),
            isBagOpen: true,
          });
        } else {
          const newItem: CartItem = {
            cartItemId,
            productId: product._id,
            slug: product.slug,
            name: product.name,
            heroImage: product.heroImage,
            sku: `${product.sku}-${finish.skuSuffix}-${spec.skuSuffix}`,
            basePrice: product.basePrice,
            unitPrice,
            quantity,
            selectedFinish: finish,
            selectedSpec: spec,
            engravingText: cleanEngraving,
          };
          set({
            cart: [...get().cart, newItem],
            isBagOpen: true,
          });
        }
      },

      updateCartQuantity: (cartItemId, quantity) => {
        if (quantity <= 0) {
          set({ cart: get().cart.filter((i) => i.cartItemId !== cartItemId) });
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity: Math.min(10, quantity) } : i
          ),
        });
      },

      removeFromCart: (cartItemId) => {
        set({ cart: get().cart.filter((i) => i.cartItemId !== cartItemId) });
      },

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set({
          wishlistIds: exists
            ? get().wishlistIds.filter((id) => id !== productId)
            : [...get().wishlistIds, productId],
        });
      },

      recordRecentlyViewed: (slug) => {
        // Respect privacy-conscious personalization preference
        if (!get().privacyConsents.preferences) return;
        const filtered = get().recentlyViewedSlugs.filter((s) => s !== slug);
        set({ recentlyViewedSlugs: [slug, ...filtered].slice(0, 6) });
      },

      clearRecentlyViewed: () => set({ recentlyViewedSlugs: [] }),

      updatePrivacyConsents: (partial) => {
        const next: PrivacyConsents = {
          ...get().privacyConsents,
          ...partial,
          essential: true,
          updatedAt: new Date().toISOString(),
        };
        set({
          privacyConsents: next,
          hasSeenPrivacyBanner: true,
          recentlyViewedSlugs: next.preferences ? get().recentlyViewedSlugs : [],
        });
      },

      dismissPrivacyBanner: () => set({ hasSeenPrivacyBanner: true }),
    }),
    {
      name: 'aurelia-atelier-commerce-v1',
      partialize: (state) => ({
        theme: state.theme,
        currency: state.currency,
        cart: state.cart,
        wishlistIds: state.wishlistIds,
        recentlyViewedSlugs: state.recentlyViewedSlugs,
        user: state.user,
        privacyConsents: state.privacyConsents,
        hasSeenPrivacyBanner: state.hasSeenPrivacyBanner,
      }),
    }
  )
);
