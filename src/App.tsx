import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Product, Collection, Order, FileEntry, Customer, Discount, CustomPage, CartItem, BlogPost, LayoutSettings, MenuItem, RecycleBinItem
} from './types';
import { 
  INITIAL_PRODUCTS, INITIAL_COLLECTIONS, INITIAL_ORDERS, INITIAL_FILES, INITIAL_CUSTOMERS, INITIAL_DISCOUNTS, DEFAULT_PAGES, INITIAL_BLOGS 
} from './initialData';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductsGrid from './components/ProductsGrid';
import SubscriptionBuilder from './components/SubscriptionBuilder';
import BrandList from './components/BrandList';
import CustomerAccount from './components/CustomerAccount';
import CartDrawer from './components/CartDrawer';
import CustomerDrawer from './components/CustomerDrawer';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import PageRenderer from './components/PageRenderer';
import StylistEditorialHome from './components/StylistEditorialHome';
import PrivacyPolicy from './components/PrivacyPolicy';
import ShippingPolicy from './components/ShippingPolicy';
import RefundPolicy from './components/RefundPolicy';
import TermsConditions from './components/TermsConditions';
import ProductDetailView from './components/ProductDetailView';
import CollectionDetailView from './components/CollectionDetailView';
import CheckoutView from './components/CheckoutView';
import PasswordProtectionGate from './components/PasswordProtectionGate';
import { RazorpayGatewaySimulator, PaymentSuccessScreen, PaymentFailedScreen, PaymentCancelledScreen } from './components/PaymentStatusScreens';
import { 
  Sparkles, ShieldCheck, Truck, RefreshCw, Star, ArrowRight, Package, ShoppingCart, Check, Heart, User, CheckCircle2, Save, AlertTriangle, Search, Mail, X
} from 'lucide-react';
import { 
  initKlaviyo, 
  klaviyoIdentify, 
  klaviyoReset, 
  klaviyoTrack, 
  klaviyoTrackViewedProduct, 
  klaviyoTrackAddedToCart, 
  klaviyoTrackStartedCheckout, 
  klaviyoTrackPlacedOrder 
} from './utils/klaviyo';

const ALLOWED_BRANDS = [
  'Atelier',
  'Essentials',
  'Studio',
  'Knitwear',
  'Footwear',
  'Nordic Studio',
  'European Workshop',
  'Heritage Atelier',
  'Florence Atelier'
];

export const mapVendorToAllowedBrand = (vendor: string | undefined): string => {
  if (!vendor) return 'Atelier';
  const vLower = vendor.trim().toLowerCase();
  for (const b of ALLOWED_BRANDS) {
    if (vLower === b.toLowerCase() || vLower.includes(b.toLowerCase()) || b.toLowerCase().includes(vLower)) {
      return b;
    }
  }
  return vendor.trim() || 'Atelier';
};

export default function App() {
  // Helper for safe JSON parsing from LocalStorage
  const safeLoadFromLocalStorage = <T,>(key: string, defaultValue: T): T => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return defaultValue;
      const parsed = JSON.parse(saved);
      if (parsed === null || parsed === undefined) return defaultValue;
      return parsed as T;
    } catch (e) {
      console.warn(`[LocalStorage] Failed to parse key "${key}", reverting to default.`, e);
      return defaultValue;
    }
  };

  // Helper to safely write to LocalStorage
  const safeSaveToLocalStorage = (key: string, value: any) => {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch (e) {
      console.warn(`[LocalStorage] Failed to write key "${key}" to localStorage:`, e);
    }
  };

  // --- Persistent Storage State Initialization ---
  const [productsState, setProductsState] = useState<Product[]>(() => {
    const raw = safeLoadFromLocalStorage<Product[]>('ps_products', INITIAL_PRODUCTS);
    const seen = new Set<string>();
    const deduplicated: Product[] = [];
    for (const p of raw) {
      if (p && p.id && !seen.has(p.id)) {
        seen.add(p.id);
        const variantSeen = new Set<string>();
        const cleanVariants = (p.concreteVariants || []).filter(v => {
          if (v && v.id && !variantSeen.has(v.id)) {
            variantSeen.add(v.id);
            return true;
          }
          return false;
        });
        deduplicated.push({
          ...p,
          vendor: mapVendorToAllowedBrand(p.vendor),
          concreteVariants: cleanVariants
        });
      }
    }
    return deduplicated;
  });

  const products = productsState;
  const setProducts = (value: Product[] | ((prev: Product[]) => Product[])) => {
    setProductsState((prev) => {
      const resolved = typeof value === 'function' ? value(prev) : value;
      const seen = new Set<string>();
      const deduplicated: Product[] = [];
      for (const p of resolved) {
        if (p && p.id && !seen.has(p.id)) {
          seen.add(p.id);
          const variantSeen = new Set<string>();
          const cleanVariants = (p.concreteVariants || []).filter(v => {
            if (v && v.id && !variantSeen.has(v.id)) {
              variantSeen.add(v.id);
              return true;
            }
            return false;
          });
          deduplicated.push({
            ...p,
            vendor: mapVendorToAllowedBrand(p.vendor),
            concreteVariants: cleanVariants
          });
        }
      }
      return deduplicated;
    });
  };

  const [collections, setCollections] = useState<Collection[]>(() => {
    return safeLoadFromLocalStorage<Collection[]>('ps_collections', INITIAL_COLLECTIONS);
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    return safeLoadFromLocalStorage<Order[]>('ps_orders', INITIAL_ORDERS);
  });

  const [files, setFiles] = useState<FileEntry[]>(() => {
    return safeLoadFromLocalStorage<FileEntry[]>('ps_files', INITIAL_FILES);
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    return safeLoadFromLocalStorage<Customer[]>('ps_customers', INITIAL_CUSTOMERS);
  });

  const [discounts, setDiscounts] = useState<Discount[]>(() => {
    return safeLoadFromLocalStorage<Discount[]>('ps_discounts', INITIAL_DISCOUNTS);
  });

  const normalizeBlogPost = (b: any): BlogPost => {
    const title = (b?.title || 'Untitled Post').toString();
    const rawSlug = (b?.slug || '').toString().trim();
    const fallbackSlug = title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-') || (b?.id || `post-${Date.now()}`);
    const tags = Array.isArray(b?.tags)
      ? b.tags.filter(Boolean).map((t: any) => String(t))
      : typeof b?.tags === 'string'
        ? b.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
        : b?.category
          ? [String(b.category)]
          : ['General'];
    return {
      id: b?.id || `blog-${Date.now()}`,
      title,
      slug: rawSlug || fallbackSlug,
      excerpt: b?.excerpt || '',
      content: b?.content || '',
      image: b?.image || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80',
      author: b?.author || 'Jade Tailor',
      category: b?.category || 'General',
      status: b?.status || 'Active',
      publishedAt: b?.publishedAt || b?.date || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      readTime: b?.readTime || '4 min read',
      tags
    };
  };

  const [blogs, setBlogs] = useState<BlogPost[]>(() => {
    const loaded = safeLoadFromLocalStorage<BlogPost[]>('ps_blogs', INITIAL_BLOGS);
    return Array.isArray(loaded) ? loaded.filter(Boolean).map(normalizeBlogPost) : INITIAL_BLOGS;
  });

  const [layoutSettings, setLayoutSettings] = useState<LayoutSettings>(() => {
    const fallbackDefaultMenu: MenuItem[] = [
      { id: '1', label: 'HOME', tab: 'frontend-home', type: 'tab' },
      { id: '2', label: 'SHOP', tab: 'frontend-shop', type: 'tab' },
      { id: '3', label: 'WORK WITH ME', tab: '#appointment-section', type: 'tab' },
      { id: '4', label: 'MY SERVICES', tab: '#services-section', type: 'tab' },
      { id: '5', label: 'STYLING PACKAGES', tab: '#pricing-section', type: 'tab' },
      { id: '6', label: 'STYLE JOURNAL', tab: 'blogs', type: 'tab' },
    ];

    const loaded = safeLoadFromLocalStorage<LayoutSettings>('ps_layout_settings', {
      headerLogoText: 'JADE TAILOR',
      headerLogoSubtext: 'PERSONAL STYLIST',
      headerLogoImage: '',
      footerLogoText: 'JADE TAILOR',
      footerLogoDescription: 'Luxury personal styling, bespoke capsule curations, and private boutique shopping tours designed to elevate your effortless style.',
      footerLogoImage: '',
      klaviyoPublicKey: '',
      phone: '800 123 4444',
      address: '0665 Broadway NY, New York 10001 United States of America',
      email: 'jade@tailorand.com',
      menuItems: fallbackDefaultMenu
    });

    // Sanitize any stale fake items from earlier sessions (e.g. 'frontend-brands', 'about')
    let currentItems = Array.isArray(loaded.menuItems) && loaded.menuItems.length > 0 ? loaded.menuItems : fallbackDefaultMenu;
    const hasFakeOrStale = currentItems.some(i => i.tab === 'about' || i.tab === 'frontend-brands' || i.tab === 'frontend-subscribe');
    const hasShopLink = currentItems.some(i => i.tab === 'frontend-shop' || i.url === '/collections/all' || i.label.toLowerCase() === 'shop');
    
    if (hasFakeOrStale || !hasShopLink) {
      currentItems = currentItems
        .filter(i => i.tab !== 'about' && i.tab !== 'frontend-brands')
        .map(i => {
          if (i.tab === 'frontend-subscribe') return { ...i, tab: '#appointment-section' };
          return i;
        });
      if (!currentItems.some(i => i.tab === 'frontend-shop' || i.url === '/collections/all')) {
        currentItems.splice(1, 0, { id: 'shop-all', label: 'SHOP', tab: 'frontend-shop', type: 'tab' });
      }
    }

    return {
      ...loaded,
      menuItems: currentItems
    };
  });

  const handleUpdateLayoutSettings = (newSettings: LayoutSettings | ((prev: LayoutSettings) => LayoutSettings)) => {
    setLayoutSettings(prev => {
      const resolved = typeof newSettings === 'function' ? newSettings(prev) : newSettings;
      localStorage.setItem('ps_layout_settings', JSON.stringify(resolved));
      
      // Persist to the server's layout settings API endpoint
      fetch('/api/layoutsettings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resolved)
      }).catch(err => console.error("Failed to sync layout settings to server:", err));

      return resolved;
    });
  };

  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(null);
  const [frontendBlogQuery, setFrontendBlogQuery] = useState('');
  const [selectedFrontCategory, setSelectedFrontCategory] = useState('All');

  const [customPages, setCustomPages] = useState<CustomPage[]>(() => {
    const loaded = safeLoadFromLocalStorage<CustomPage[]>('ps_custom_pages', DEFAULT_PAGES);
    const list = Array.isArray(loaded) ? loaded : DEFAULT_PAGES;
    let finalPages = [...list].filter(Boolean);
    const defaultHome = DEFAULT_PAGES.find((p: any) => p && p.isHomepage);

    const liveSectionTypes = [
      'Hero banner',
      'About Jade Tailor',
      'My Services',
      'Service Pillars',
      'Video banner',
      'Styling Packages',
      'Client Reviews',
      'My Portfolio',
      'Editorial Shop Banner',
      'News & Blog',
      'Make An Appointment',
      'Brand Logos'
    ];

    // Guaranteed presence check & full 12-section sync for Homepage in Pages list
    const existingHomeIdx = finalPages.findIndex((p: any) => p && p.isHomepage);
    if (existingHomeIdx === -1) {
      if (defaultHome) {
        finalPages = [defaultHome, ...finalPages];
      }
    } else if (defaultHome) {
      const currentHome = finalPages[existingHomeIdx];
      const hasAllLiveSections = currentHome.sections &&
        currentHome.sections.length === 12 &&
        liveSectionTypes.every(t => currentHome.sections.some((s: any) => s.type === t));
      if (!hasAllLiveSections) {
        // Automatically sync homepage to have the exact 12 sections matching live storefront design
        finalPages[existingHomeIdx] = {
          ...currentHome,
          title: 'Home Page',
          slug: '',
          isHomepage: true,
          visibility: 'Visible',
          sections: JSON.parse(JSON.stringify(defaultHome.sections))
        };
        try {
          localStorage.setItem('ps_custom_pages', JSON.stringify(finalPages));
        } catch (e) {}
      }
    }
    // Guaranteed presence check for Subscribe page
    if (!finalPages.some((p: any) => p && p.slug === 'subscribe')) {
      const defaultSub = DEFAULT_PAGES.find((p: any) => p.slug === 'subscribe');
      if (defaultSub) {
        finalPages = [...finalPages, defaultSub];
      }
    }
    return finalPages;
  });

  // Shopping Cart & User session statuses
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    return safeLoadFromLocalStorage<CartItem[]>('ps_cart', []);
  });

  const [recycleBin, setRecycleBin] = useState<RecycleBinItem[]>(() => {
    return safeLoadFromLocalStorage<RecycleBinItem[]>('ps_recycle_bin', []);
  });

  const [loggedInCustomer, setLoggedInCustomer] = useState<Customer | null>(() => {
    try {
      const saved = localStorage.getItem('ps_logged_in_customer');
      if (!saved || saved === 'undefined') return null;
      const parsed = JSON.parse(saved);
      return parsed && parsed.id ? parsed : null;
    } catch (e) {
      console.warn('[LocalStorage] Failed to read ps_logged_in_customer:', e);
      return null;
    }
  });

  const [isInitialLoadDone, setIsInitialLoadDone] = useState(false);
  const [isDbOffline, setIsDbOffline] = useState<boolean>(false);

  // Developer Mode Settings (Custom CSS, Custom JS, Site Protection Mode)
  const [devSettings, setDevSettings] = useState<{
    customCssEnabled?: boolean;
    customCss?: string;
    customJsEnabled?: boolean;
    customJs?: string;
    siteProtectionMode?: 'live' | 'password_protected';
    comingSoonTitle?: string;
    comingSoonSubtitle?: string;
    comingSoonMessage?: string;
    comingSoonLaunchDate?: string;
    comingSoonShowNewsletter?: boolean;
    comingSoonBackgroundUrl?: string;
    projectName?: string;
  }>({});

  const [isStorefrontUnlocked, setIsStorefrontUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('storefront_unlocked') === 'true';
    } catch (_) {
      return false;
    }
  });

  // Load public developer settings
  const loadDevPublicSettings = async () => {
    try {
      const res = await fetch('/api/developer-mode/public');
      if (res.ok) {
        const data = await res.json();
        setDevSettings(data);
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadDevPublicSettings();

    const handleDevUpdate = (e: any) => {
      if (e.detail) {
        setDevSettings(prev => ({ ...prev, ...e.detail }));
      } else {
        loadDevPublicSettings();
      }
    };

    window.addEventListener('devmode-settings-updated', handleDevUpdate);
    return () => window.removeEventListener('devmode-settings-updated', handleDevUpdate);
  }, []);

  // Dynamically inject Custom CSS into document head
  useEffect(() => {
    let existingStyle = document.getElementById('custom-developer-css');
    if (devSettings.customCssEnabled && devSettings.customCss) {
      if (!existingStyle) {
        existingStyle = document.createElement('style');
        existingStyle.id = 'custom-developer-css';
        document.head.appendChild(existingStyle);
      }
      existingStyle.textContent = devSettings.customCss;
    } else if (existingStyle) {
      existingStyle.remove();
    }
  }, [devSettings.customCss, devSettings.customCssEnabled]);

  // Dynamically execute Custom JavaScript safely
  useEffect(() => {
    if (devSettings.customJsEnabled && devSettings.customJs) {
      try {
        const runner = new Function(devSettings.customJs);
        runner();
      } catch (err) {
        console.warn('[Custom JavaScript Error]:', err);
      }
    }
  }, [devSettings.customJs, devSettings.customJsEnabled]);

  // Reusable, highly robust sync engine that checks database connectivity headers
  const syncToApi = async (resource: string, payload: any[]) => {
    try {
      const res = await fetch(`/api/${resource}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const offlineHeader = res.headers.get("X-Database-Offline");
        if (offlineHeader === "true") {
          setIsDbOffline(true);
        } else {
          setIsDbOffline(false);
        }
      }
    } catch (err) {
      console.error(`[Sync Engine] Failed to sync ${resource}:`, err);
    }
  };

  const loadedProductsSuccess = useRef(false);
  const loadedCollectionsSuccess = useRef(false);
  const loadedOrdersSuccess = useRef(false);
  const loadedFilesSuccess = useRef(false);
  const loadedCustomersSuccess = useRef(false);
  const loadedDiscountsSuccess = useRef(false);
  const loadedPagesSuccess = useRef(false);
  const loadedBlogsSuccess = useRef(false);

  // Load all central database arrays on mount
  useEffect(() => {
    async function loadDataFromDb() {
      try {
        // Fetch store data
        const [
          prodsRes, collsRes, ordersRes, filesRes,
          custsRes, discsRes, pagesRes, blogsRes, layoutRes, recycleRes
        ] = await Promise.all([
          fetch('/api/products').then(r => r.ok ? r.json() : null),
          fetch('/api/collections').then(r => r.ok ? r.json() : null),
          fetch('/api/orders').then(r => r.ok ? r.json() : null),
          fetch('/api/files').then(r => r.ok ? r.json() : null),
          fetch('/api/customers').then(r => r.ok ? r.json() : null),
          fetch('/api/discounts').then(r => r.ok ? r.json() : null),
          fetch('/api/custompages').then(r => r.ok ? r.json() : null),
          fetch('/api/blogs').then(r => r.ok ? r.json() : null),
          fetch('/api/layoutsettings').then(r => r.ok ? r.json() : null),
          fetch('/api/recyclebin').then(r => r.ok ? r.json() : null),
        ]);

        const normalizeUrl = (url?: string): string => {
          if (!url) return '';
          const m = url.match(/^https?:\/\/[^\/]+(\/(?:api\/images|uploads)\/[^?#]+.*)$/);
          return m && m[1] ? m[1] : url;
        };

        if (Array.isArray(prodsRes)) {
          const sanitizedProds = prodsRes.map(p => ({
            ...p,
            image: normalizeUrl(p.image),
            media: Array.isArray(p.media) ? p.media.map(normalizeUrl) : p.media
          }));
          setProducts(sanitizedProds);
          loadedProductsSuccess.current = true;
        }
        if (Array.isArray(collsRes)) {
          const sanitizedColls = collsRes.map(c => ({
            ...c,
            image: normalizeUrl(c.image)
          }));
          setCollections(sanitizedColls);
          loadedCollectionsSuccess.current = true;
        }
        if (Array.isArray(ordersRes)) {
          setOrders(ordersRes);
          loadedOrdersSuccess.current = true;
        }
        if (Array.isArray(filesRes)) {
          const sanitizedFiles = filesRes.map(f => ({
            ...f,
            url: normalizeUrl(f.url)
          }));
          setFiles(sanitizedFiles);
          loadedFilesSuccess.current = true;
        }
        if (Array.isArray(custsRes)) {
          setCustomers(custsRes);
          loadedCustomersSuccess.current = true;
          
          // Sync currently logged-in customer's details immediately on load
          const savedStr = localStorage.getItem('ps_logged_in_customer');
          if (savedStr && savedStr !== 'undefined') {
            try {
              const savedObj = JSON.parse(savedStr);
              if (savedObj && savedObj.email) {
                const fresh = custsRes.find(c => c.id === savedObj.id || c.email.toLowerCase() === savedObj.email.toLowerCase());
                if (fresh) {
                  setLoggedInCustomer(fresh);
                }
              }
            } catch (e) {}
          }
        }
        if (Array.isArray(discsRes)) {
          setDiscounts(discsRes);
          loadedDiscountsSuccess.current = true;
        }
        if (Array.isArray(pagesRes)) {
          const defaultHome = DEFAULT_PAGES.find((p: any) => p && p.isHomepage);
          const liveSectionTypes = [
            'Hero banner',
            'About Jade Tailor',
            'My Services',
            'Service Pillars',
            'Video banner',
            'Styling Packages',
            'Client Reviews',
            'My Portfolio',
            'Editorial Shop Banner',
            'News & Blog',
            'Make An Appointment',
            'Brand Logos'
          ];
          let sanitizedPages = [...pagesRes];
          // Preserve any custom pages created locally that might not yet be in the backend response
          try {
            const local = safeLoadFromLocalStorage<CustomPage[]>('ps_custom_pages', []);
            if (Array.isArray(local) && local.length > 0) {
              local.forEach(lp => {
                if (!lp) return;
                const existingIdx = sanitizedPages.findIndex(sp => sp && (sp.id === lp.id || (lp.slug && sp.slug === lp.slug)));
                if (existingIdx === -1) {
                  sanitizedPages.push(lp);
                } else if ((lp.sections?.length || 0) > (sanitizedPages[existingIdx]?.sections?.length || 0)) {
                  sanitizedPages[existingIdx] = lp;
                }
              });
            }
          } catch (e) {}

          const homeIdx = sanitizedPages.findIndex((p: any) => p && p.isHomepage);
          if (homeIdx === -1 && defaultHome) {
            sanitizedPages = [defaultHome, ...sanitizedPages];
          } else if (defaultHome) {
            const currentHome = sanitizedPages[homeIdx];
            const hasAllLiveSections = currentHome.sections &&
              currentHome.sections.length === 12 &&
              liveSectionTypes.every(t => currentHome.sections.some((s: any) => s.type === t));
            if (!hasAllLiveSections) {
              sanitizedPages[homeIdx] = {
                ...currentHome,
                title: 'Home Page',
                slug: '',
                isHomepage: true,
                visibility: 'Visible',
                sections: JSON.parse(JSON.stringify(defaultHome.sections))
              };
              syncToApi('custompages', sanitizedPages);
              try {
                localStorage.setItem('ps_custom_pages', JSON.stringify(sanitizedPages));
              } catch (e) {}
            }
          }
          setCustomPages(sanitizedPages);
          loadedPagesSuccess.current = true;
        }
        if (Array.isArray(blogsRes)) {
          const sanitizedBlogs = blogsRes.filter(Boolean).map(b => normalizeBlogPost({
            ...b,
            image: normalizeUrl(b.image)
          }));
          setBlogs(sanitizedBlogs);
          loadedBlogsSuccess.current = true;
        }
        
        if (layoutRes) {
          const rawLayout = layoutRes.data || layoutRes;
          const cleanedItems = (Array.isArray(rawLayout.menuItems) && rawLayout.menuItems.length > 0)
            ? rawLayout.menuItems
                .filter((item: any) => item && item.tab !== 'about' && item.tab !== 'frontend-brands' && item.label !== 'All Brands' && item.label !== 'About')
                .map((item: any) => {
                  if (item.tab === 'frontend-subscribe') {
                    return { ...item, label: item.label === 'Subscribe' ? 'WORK WITH ME' : item.label, tab: '#appointment-section' };
                  }
                  return item;
                })
            : [];

          setLayoutSettings(prev => ({
            ...prev,
            ...rawLayout,
            headerLogoImage: normalizeUrl(rawLayout.headerLogoImage),
            footerLogoImage: normalizeUrl(rawLayout.footerLogoImage),
            menuItems: cleanedItems.length > 0 ? cleanedItems : prev.menuItems
          }));
        }

        if (Array.isArray(recycleRes)) {
          setRecycleBin(recycleRes);
          try {
            localStorage.setItem('ps_recycle_bin', JSON.stringify(recycleRes));
          } catch (_) {}
        }
      } catch (err) {
        console.error("[State Loader] Failed to connect to backend Neon Postgres API. Using local backup state.", err);
      } finally {
        setIsInitialLoadDone(true);
      }
    }
    loadDataFromDb();
  }, []);

  const handleMoveToRecycleBin = async (items: Array<{ type: RecycleBinItem['type']; originalId: string; title: string; subtitle?: string; data: any }>) => {
    try {
      const res = await fetch('/api/recyclebin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items)
      });
      if (res.ok) {
        const updated = await res.json();
        if (Array.isArray(updated)) {
          setRecycleBin(updated);
          try { localStorage.setItem('ps_recycle_bin', JSON.stringify(updated)); } catch (_) {}
          return;
        }
      }
    } catch (e) {
      console.error("Failed to move to recycle bin via API:", e);
    }

    // Fallback local update
    const formatted: RecycleBinItem[] = items.map(it => ({
      id: `rb_${it.type}_${it.originalId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: it.type,
      originalId: it.originalId,
      title: it.title,
      subtitle: it.subtitle,
      deletedAt: new Date().toISOString(),
      data: it.data
    }));
    setRecycleBin(prev => {
      const next = [...formatted, ...prev];
      try { localStorage.setItem('ps_recycle_bin', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  };

  const handleRestoreFromRecycleBin = async (ids: string[]) => {
    try {
      const toRestore = recycleBin.filter(item => ids.includes(item.id));
      for (const item of toRestore) {
        if (item.type === 'product') {
          setProducts(prev => prev.some(p => p.id === item.originalId) ? prev : [item.data, ...prev]);
        } else if (item.type === 'collection') {
          setCollections(prev => prev.some(c => c.id === item.originalId) ? prev : [item.data, ...prev]);
        } else if (item.type === 'page') {
          setCustomPages(prev => prev.some(p => p.id === item.originalId) ? prev : [item.data, ...prev]);
        } else if (item.type === 'blog') {
          setBlogs(prev => prev.some(b => b.id === item.originalId) ? prev : [item.data, ...prev]);
        } else if (item.type === 'discount') {
          setDiscounts(prev => prev.some(d => d.id === item.originalId) ? prev : [item.data, ...prev]);
        } else if (item.type === 'header_footer') {
          setLayoutSettings(prev => {
            const curItems = Array.isArray(prev.menuItems) ? prev.menuItems : [];
            if (curItems.some((m: any) => m.id === item.originalId)) return prev;
            const updatedLayout = { ...prev, menuItems: [...curItems, item.data] };
            handleUpdateLayoutSettings(updatedLayout);
            return updatedLayout;
          });
        }
      }

      const res = await fetch('/api/recyclebin/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.remaining)) {
          setRecycleBin(data.remaining);
          try { localStorage.setItem('ps_recycle_bin', JSON.stringify(data.remaining)); } catch (_) {}
          return;
        }
      }
    } catch (e) {
      console.error("Failed to restore from recycle bin:", e);
    }

    setRecycleBin(prev => {
      const next = prev.filter(item => !ids.includes(item.id));
      try { localStorage.setItem('ps_recycle_bin', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  };

  const handleDeleteFromRecycleBin = async (ids: string[]) => {
    try {
      const res = await fetch('/api/recyclebin/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.remaining)) {
          setRecycleBin(data.remaining);
          try { localStorage.setItem('ps_recycle_bin', JSON.stringify(data.remaining)); } catch (_) {}
          return;
        }
      }
    } catch (e) {
      console.error("Failed to delete from recycle bin:", e);
    }

    setRecycleBin(prev => {
      const next = prev.filter(item => !ids.includes(item.id));
      try { localStorage.setItem('ps_recycle_bin', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  };

  const handleClearRecycleBin = async () => {
    try {
      await fetch('/api/recyclebin/clear', { method: 'POST' });
    } catch (e) {
      console.error("Failed to clear recycle bin via API:", e);
    }
    setRecycleBin([]);
    try { localStorage.setItem('ps_recycle_bin', JSON.stringify([])); } catch (_) {}
  };

  // App Routing Navigation
  const [currentTab, setCurrentTab] = useState<string>('frontend-home');

  // Fix pages opening directly at the bottom or middle: scroll to top on every navigation change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentTab]);
  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');
  const [isAdminActive, setIsAdminActive] = useState<boolean>(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('ps_admin_authenticated') === 'true';
  });
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [customerDrawerOpen, setCustomerDrawerOpen] = useState<boolean>(false);
  const [customerDrawerTab, setCustomerDrawerTab] = useState<'orders' | 'addresses' | 'wishlist' | 'emails'>('orders');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [accountSubTab, setAccountSubTab] = useState<string>('dashboard');

  // Razorpay checkout persistent states
  const [checkoutDiscount, setCheckoutDiscount] = useState<Discount | null>(null);
  const [checkoutTotal, setCheckoutTotal] = useState<number>(0);

  // Unified SPA navigation helper mapping state shifts to matching browser URLs
  const navigateToTab = (tab: string, productId?: string, collectionId?: string) => {
    let url = '/';
    if (tab === 'frontend-home' || tab === '/' || tab === '') {
      url = '/';
      tab = 'frontend-home';
    } else if (tab === 'frontend-shop' || tab === '/collections/all' || tab === 'collections/all' || tab === 'shop') {
      url = '/collections/all';
      tab = 'frontend-shop';
      setActiveCollectionId('all');
    } else if (tab.startsWith('/collections/')) {
      const colId = tab.replace('/collections/', '');
      if (colId === 'all') {
        url = '/collections/all';
        tab = 'frontend-shop';
        setActiveCollectionId('all');
      } else {
        tab = 'collection-detail';
        collectionId = colId;
      }
    } else if (tab.startsWith('collection-')) {
      const colId = tab.replace('collection-', '');
      if (colId === 'all') {
        url = '/collections/all';
        tab = 'frontend-shop';
        setActiveCollectionId('all');
      } else {
        tab = 'collection-detail';
        collectionId = colId;
      }
    } else if (tab === 'frontend-brands') {
      url = '/pages/brands';
    } else if (tab === 'frontend-subscribe') {
      url = '/pages/subscribe';
    } else if (tab === 'frontend-account' || tab === 'account' || tab.startsWith('account/')) {
      let sub = 'dashboard';
      if (tab.startsWith('account/')) {
        sub = tab.replace('account/', '');
        url = `/pages/account/${sub}`;
      } else {
        const currentP = typeof window !== 'undefined' ? window.location.pathname : '';
        if (currentP.startsWith('/pages/account/')) {
          url = currentP;
          sub = currentP.replace('/pages/account/', '').split('/')[0] || 'dashboard';
        } else {
          url = '/pages/account/dashboard';
          sub = 'dashboard';
        }
      }
      setAccountSubTab(sub);
      tab = 'frontend-account';
    } else if (tab === 'frontend-checkout') {
      url = '/pages/checkout';
    } else if (tab === 'blogs' || tab === '/blogs' || tab === '/blogs/') {
      url = '/blogs';
      tab = 'blogs';
    } else if (tab === 'blog-detail' && productId) {
      const cleanSlug = productId.replace(/^\/+/, '').replace(/^blogs\//, '');
      url = `/blogs/${cleanSlug}`;
      productId = cleanSlug;
    } else if (tab.startsWith('/blogs/') || tab.startsWith('blogs/')) {
      const cleanSlug = tab.replace(/^\/+/, '').replace(/^blogs\//, '').replace(/\/+$/, '');
      if (cleanSlug) {
        url = `/blogs/${cleanSlug}`;
        tab = 'blog-detail';
        productId = cleanSlug;
      } else {
        url = '/blogs';
        tab = 'blogs';
      }
    } else if (tab === 'product-detail' && productId) {
      const [cleanProdId, queryStr] = productId.split('?');
      const prod = products.find(p => p.id === cleanProdId || p.slug === cleanProdId);
      url = `/products/${prod?.slug || cleanProdId}${queryStr ? `?${queryStr}` : ''}`;
    } else if (tab === 'collection-detail' && collectionId) {
      const col = collections.find(c => 
        c.id === collectionId || 
        c.slug === collectionId || 
        slugify(c.title) === collectionId ||
        c.id.toLowerCase() === collectionId.toLowerCase() ||
        (c.slug && c.slug.toLowerCase() === collectionId.toLowerCase())
      );
      url = `/collections/${col?.slug || col?.id || collectionId}`;
    } else {
      url = `/pages/${tab}`;
    }

    let currentPathname = '';
    try {
      currentPathname = window.location.pathname;
    } catch (e) {
      console.warn('[History] Failed to read location pathname:', e);
    }

    if (currentPathname !== url) {
      try {
        window.history.pushState({}, '', url);
      } catch (e) {
        console.warn('[History] Failed to pushState (sandboxed iframe constraint):', e);
      }
    }
    
    setCurrentTab(tab);
    if (tab === 'blog-detail' && productId) {
      setSelectedBlogSlug(productId);
    }
    if (productId !== undefined) {
      const [cleanProdId] = productId.split('?');
      setSelectedProductId(cleanProdId);
    }
    if (collectionId !== undefined) {
      setActiveCollectionId(collectionId);
    }
    setIsAdminActive(false);
  };

  // Unsaved changes sync dialog states
  const [isAdminDirty, setIsAdminDirty] = useState<boolean>(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState<boolean>(false);
  const [pendingNavAction, setPendingNavAction] = useState<{
    type: 'toggle-admin' | 'change-tab';
    payload?: string;
  } | null>(null);
  const [adminActionTrigger, setAdminActionTrigger] = useState<{
    action: 'save' | 'discard';
    timestamp: number;
  } | null>(null);

  const slugify = (text: string) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
  };

  const normalizeSlug = (s?: string) => (s || '').toLowerCase().trim().replace(/^\/+/, '').replace(/\/+$/, '').replace(/^pages\//, '').replace(/^page-/, '');

  const findCustomPage = (tab: string) => {
    const norm = normalizeSlug(tab);
    if (!norm) return null;
    let match = customPages.find(p => 
      !p.isHomepage && (
        p.slug === tab ||
        normalizeSlug(p.slug) === norm ||
        p.id === tab ||
        slugify(p.slug) === norm ||
        slugify(p.title) === norm
      )
    ) || null;

    // Check localStorage fallback to ensure newly added pages/sections in Page Builder are immediately previewable
    try {
      const local = safeLoadFromLocalStorage<CustomPage[]>('ps_custom_pages', []);
      if (Array.isArray(local) && local.length > 0) {
        const localMatch = local.find(p => 
          !p.isHomepage && (
            p.slug === tab ||
            normalizeSlug(p.slug) === norm ||
            p.id === tab ||
            slugify(p.slug) === norm ||
            slugify(p.title) === norm
          )
        );
        if (localMatch) {
          if (!match || (localMatch.sections?.length || 0) > (match.sections?.length || 0)) {
            match = localMatch;
          }
        }
      }
    } catch (e) {}

    return match;
  };
  
  // Checkout Successful Indicator modal
  const [checkoutSuccessful, setCheckoutSuccessful] = useState<{ id: string; amount: number } | null>(null);

  // Synchronize path and load links successfully in iframe/new tab
  useEffect(() => {
    const handleLocationChange = () => {
      let path = '';
      try {
        path = window.location.pathname;
      } catch (e) {
        console.warn('[History] Failed to read location pathname:', e);
      }

      if (path === '/admin-dashboard' || path.startsWith('/admin-dashboard/')) {
        setIsAdminActive(true);
        return;
      } else {
        setIsAdminActive(false);
      }

      if (path.startsWith('/payment/')) {
        const sub = path.replace('/payment/', '');
        if (sub.startsWith('razorpay-gateway')) {
          setCurrentTab('payment-razorpay-gateway');
        } else if (sub.startsWith('success')) {
          setCartItems([]);
          localStorage.removeItem('ps_cart');
          setCurrentTab('payment-success');
        } else if (sub.startsWith('failed')) {
          setCurrentTab('payment-failed');
        } else if (sub.startsWith('cancelled')) {
          setCurrentTab('payment-cancelled');
        }
        return;
      }

      if (path === '/' || path === '') {
        setCurrentTab('frontend-home');
      } else if (path === '/blogs' || path === '/blogs/') {
        setCurrentTab('blogs');
      } else if (path.startsWith('/blogs/')) {
        const slug = decodeURIComponent(path.replace('/blogs/', '').replace(/\/+$/, ''));
        setSelectedBlogSlug(slug);
        setCurrentTab('blog-detail');
      } else if (path.startsWith('/pages/')) {
        const rawSlug = path.replace('/pages/', '');
        const slug = normalizeSlug(rawSlug);
        if (slug === 'subscribe' || slug.startsWith('subscribe/')) {
          setCurrentTab('frontend-subscribe');
        } else if (slug === 'brands') {
          setCurrentTab('frontend-brands');
        } else if (slug === 'account' || slug.startsWith('account/')) {
          const sub = slug.startsWith('account/') ? slug.replace('account/', '').split('/')[0] : 'dashboard';
          setAccountSubTab(sub || 'dashboard');
          setCurrentTab('frontend-account');
        } else if (slug === 'checkout') {
          setCurrentTab('frontend-checkout');
        } else {
          setCurrentTab(slug);
        }
      } else if (path === '/shop' || path === '/shop/' || path === '/collections' || path === '/collections/') {
        try { window.history.replaceState({}, '', '/collections/all'); } catch (e) {}
        setActiveCollectionId('all');
        setCurrentTab('frontend-shop');
      } else if (path.startsWith('/collections/')) {
        const colId = path.replace('/collections/', '');
        if (colId === 'all' || colId === '') {
          setActiveCollectionId('all');
          setCurrentTab('frontend-shop');
        } else {
          const matchedCol = collections.find(c => 
            c.id === colId || 
            (c.slug && c.slug === colId) || 
            slugify(c.title) === colId || 
            c.id.toLowerCase() === colId.toLowerCase() ||
            (c.slug && c.slug.toLowerCase() === colId.toLowerCase()) ||
            slugify(c.id) === colId.toLowerCase()
          );
          if (matchedCol) {
            setActiveCollectionId(matchedCol.id);
            setCurrentTab('collection-detail');
          } else {
            setActiveCollectionId('all');
            setCurrentTab('frontend-shop');
          }
        }
      } else if (path.startsWith('/products/')) {
        const prodId = path.replace('/products/', '');
        setSelectedProductId(decodeURIComponent(prodId));
        setCurrentTab('product-detail');
      } else {
        const cleanPath = normalizeSlug(path);
        if (cleanPath) {
          const customMatch = customPages.find(p => !p.isHomepage && (normalizeSlug(p.slug) === cleanPath || slugify(p.title) === cleanPath));
          if (customMatch) {
            setCurrentTab(customMatch.slug);
          }
        }
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, [collections, customPages]);

  // Synchronize browser URL when isAdminActive state changes in React UI
  useEffect(() => {
    let path = '';
    try {
      path = window.location.pathname;
    } catch (e) {
      console.warn('[History] Failed to read location pathname:', e);
    }

    if (isAdminActive) {
      if (!path.startsWith('/admin-dashboard')) {
        try {
          window.history.pushState({}, '', '/admin-dashboard/analytics');
        } catch (e) {
          console.warn('[History] Failed to pushState (sandboxed iframe constraint):', e);
        }
      }
    } else {
      if (path.startsWith('/admin-dashboard')) {
        // Switch back to matching URL for the currently active tab
        let url = '/';
        if (currentTab === 'frontend-home') {
          url = '/';
        } else if (currentTab === 'frontend-shop') {
          url = '/collections/all';
        } else if (currentTab === 'frontend-brands') {
          url = '/pages/brands';
        } else if (currentTab === 'frontend-subscribe') {
          url = '/pages/subscribe';
        } else if (currentTab === 'frontend-account') {
          url = '/pages/account';
        } else if (currentTab === 'blogs') {
          url = '/blogs';
        } else if (currentTab === 'blog-detail' && selectedBlogSlug) {
          url = `/blogs/${selectedBlogSlug}`;
        } else if (currentTab === 'product-detail' && selectedProductId) {
          const prod = products.find(p => p.id === selectedProductId || p.slug === selectedProductId);
          url = `/products/${prod?.slug || selectedProductId}`;
        } else if (currentTab === 'collection-detail' && activeCollectionId) {
          const col = collections.find(c => c.id === activeCollectionId || c.slug === activeCollectionId);
          url = `/collections/${col?.slug || activeCollectionId}`;
        } else {
          url = `/pages/${currentTab}`;
        }
        try {
          window.history.pushState({}, '', url);
        } catch (e) {
          console.warn('[History] Failed to pushState (sandboxed iframe constraint):', e);
        }
      }
    }
  }, [isAdminActive]);

  // Listen for image uploads/URL entries across components and auto-add to files list
  useEffect(() => {
    const handleImageUploaded = (event: Event) => {
      const customEvent = event as CustomEvent<{ url: string; fileName: string }>;
      const { url, fileName } = customEvent.detail;
      if (!url) return;

      setFiles((prevFiles) => {
        const exists = prevFiles.some((f) => f.url === url);
        if (exists) return prevFiles;

        const cleanName = fileName || 'Uploaded Image';
        const fileEntry: FileEntry = {
          id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          fileName: cleanName.endsWith('.png') || cleanName.endsWith('.jpg') || cleanName.endsWith('.jpeg') || cleanName.endsWith('.webp') || cleanName.endsWith('.svg') ? cleanName : `${cleanName}.png`,
          altText: 'Uploaded via Product/Collection/Page Editor',
          dateAdded: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          size: `${(Math.random() * 400 + 40).toFixed(2)} KB`,
          references: 'Used in Editor',
          url: url
        };

        return [fileEntry, ...prevFiles];
      });
    };

    window.addEventListener('app-image-uploaded', handleImageUploaded);
    return () => {
      window.removeEventListener('app-image-uploaded', handleImageUploaded);
    };
  }, []);

  // --- Write to LocalStorage AND Neon Postgres Database on Changes ---
  useEffect(() => {
    safeSaveToLocalStorage('ps_products', products);
    if (isInitialLoadDone && loadedProductsSuccess.current) {
      syncToApi('products', products);
    }
  }, [products, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_collections', collections);
    if (isInitialLoadDone && loadedCollectionsSuccess.current) {
      syncToApi('collections', collections);
    }
  }, [collections, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_orders', orders);
    if (isInitialLoadDone && loadedOrdersSuccess.current) {
      syncToApi('orders', orders);
    }
  }, [orders, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_files', files);
    if (isInitialLoadDone && loadedFilesSuccess.current) {
      syncToApi('files', files);
    }
  }, [files, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_customers', customers);
    if (isInitialLoadDone && loadedCustomersSuccess.current) {
      syncToApi('customers', customers);
    }
  }, [customers, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_discounts', discounts);
    if (isInitialLoadDone && loadedDiscountsSuccess.current) {
      syncToApi('discounts', discounts);
    }
  }, [discounts, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_custom_pages', customPages);
    if (isInitialLoadDone && loadedPagesSuccess.current) {
      syncToApi('custompages', customPages);
    }
  }, [customPages, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_blogs', blogs);
    if (isInitialLoadDone && loadedBlogsSuccess.current) {
      syncToApi('blogs', blogs);
    }
  }, [blogs, isInitialLoadDone]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_cart', cartItems);
  }, [cartItems]);

  useEffect(() => {
    safeSaveToLocalStorage('ps_logged_in_customer', loggedInCustomer);
    if (loggedInCustomer) {
      // Auto-update to new format if missing or old format
      const hasOldFormat = loggedInCustomer.referralCode && !loggedInCustomer.referralCode.startsWith("REF-PS-");
      if (!loggedInCustomer.referralCode || hasOldFormat) {
        const codeSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
        const cleanFirstName = loggedInCustomer.name.trim().split(" ")[0].replace(/[^a-zA-Z]/g, "").toUpperCase() || "USER";
        const newReferralCode = `REF-PS-${cleanFirstName}-${codeSuffix}`;
        
        const updated = {
          ...loggedInCustomer,
          referralCode: newReferralCode
        };
        setLoggedInCustomer(updated);
        return;
      }

      // Keep customer object in the master listing synced as well, adding them if they do not exist
      setCustomers(prev => {
        const exists = prev.some(c => c.id === loggedInCustomer.id || c.email.toLowerCase() === loggedInCustomer.email.toLowerCase());
        if (exists) {
          return prev.map(c => (c.id === loggedInCustomer.id || c.email.toLowerCase() === loggedInCustomer.email.toLowerCase()) ? { ...c, ...loggedInCustomer } : c);
        } else {
          return [...prev, loggedInCustomer];
        }
      });
      // Klaviyo profile integration
      klaviyoIdentify(loggedInCustomer);
    } else {
      klaviyoReset();
    }
  }, [loggedInCustomer]);

  // Keep loggedInCustomer in sync with any updates in the master customers database list (e.g. referral rewards)
  useEffect(() => {
    if (loggedInCustomer && isInitialLoadDone) {
      const fresh = customers.find(c => c.id === loggedInCustomer.id || c.email.toLowerCase() === loggedInCustomer.email.toLowerCase());
      if (fresh) {
        const hasDiff = 
          fresh.storeCredit !== loggedInCustomer.storeCredit ||
          fresh.referralCode !== loggedInCustomer.referralCode ||
          fresh.ordersCount !== loggedInCustomer.ordersCount ||
          fresh.amountSpent !== loggedInCustomer.amountSpent ||
          fresh.subscriptionStatus !== loggedInCustomer.subscriptionStatus;
        if (hasDiff) {
          console.log(`[Sync Engine] Synchronizing loggedInCustomer state with master customers list. Store credit: £${fresh.storeCredit}`);
          setLoggedInCustomer(fresh);
        }
      }
    }
  }, [customers, isInitialLoadDone]);

  // Initialize Klaviyo script when Public API Key/Site ID changes
  useEffect(() => {
    if (layoutSettings.klaviyoPublicKey) {
      initKlaviyo(layoutSettings.klaviyoPublicKey);
    }
  }, [layoutSettings.klaviyoPublicKey]);

  // Track "Viewed Product" in Klaviyo
  useEffect(() => {
    if (currentTab === 'product-detail' && selectedProductId) {
      const product = productsState.find(p => p.id === selectedProductId);
      if (product) {
        klaviyoTrackViewedProduct(product);
      }
    }
  }, [currentTab, selectedProductId, productsState]);

  // Synchronize customers list with any completed order records automatically
  useEffect(() => {
    if (!isInitialLoadDone) return;

    setCustomers(prevCustomers => {
      let changed = false;
      const updatedCustomers = prevCustomers.map(cust => {
        const emailLower = cust.email.toLowerCase();
        const custOrders = orders.filter(o => o.customerEmail.toLowerCase() === emailLower);
        const actualOrdersCount = custOrders.length;
        const actualAmountSpent = custOrders.reduce((sum, o) => sum + (o.paymentStatus === 'Failed' ? 0 : o.total), 0);
        
        // Collect any unique non-placeholder destinations from their orders
        const orderAddresses = custOrders
          .map(o => o.destination.trim())
          .filter(dest => dest && dest !== "100 Main Street, New York, NY, 10001");
        
        // Merge with existing addresses
        const existingAddresses = cust.addresses || [];
        const mergedAddresses = Array.from(new Set([...existingAddresses, ...orderAddresses]))
          .filter(addr => addr !== "100 Main Street, New York, NY, 10001");

        const addressesChanged = JSON.stringify(cust.addresses) !== JSON.stringify(mergedAddresses);
        if (
          cust.ordersCount !== actualOrdersCount ||
          Math.abs(cust.amountSpent - actualAmountSpent) > 0.01 ||
          addressesChanged
        ) {
          changed = true;
          return {
            ...cust,
            ordersCount: actualOrdersCount,
            amountSpent: actualAmountSpent,
            addresses: mergedAddresses
          };
        }
        return cust;
      });

      // Find any emails in orders that do not exist in customers list
      const existingEmails = new Set(prevCustomers.map(c => c.email.toLowerCase()));
      const newCustomersToAdd: Customer[] = [];

      orders.forEach(order => {
        const emailLower = order.customerEmail.toLowerCase();
        if (emailLower && !existingEmails.has(emailLower)) {
          // Construct customer object from this order
          const custOrders = orders.filter(o => o.customerEmail.toLowerCase() === emailLower);
          const actualOrdersCount = custOrders.length;
          const actualAmountSpent = custOrders.reduce((sum, o) => sum + (o.paymentStatus === 'Failed' ? 0 : o.total), 0);
          
          const orderAddresses = custOrders
            .map(o => o.destination.trim())
            .filter(dest => dest && dest !== "100 Main Street, New York, NY, 10001");
          const uniqueAddresses = Array.from(new Set(orderAddresses)) as string[];

          const cleanName = order.customerName || emailLower.split('@')[0];

          newCustomersToAdd.push({
            id: `cust-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            name: cleanName,
            email: order.customerEmail.toLowerCase().trim(),
            subscriptionStatus: 'Not subscribed',
            location: order.destination || 'India',
            ordersCount: actualOrdersCount,
            amountSpent: actualAmountSpent,
            addresses: uniqueAddresses,
            wishlist: []
          });

          // Prevent duplicates if multiple orders for this email are processed in the same loop
          existingEmails.add(emailLower);
          changed = true;
        }
      });

      if (changed) {
        return [...updatedCustomers, ...newCustomersToAdd];
      }
      return prevCustomers;
    });
  }, [orders, isInitialLoadDone]);

  // --- Cart actions handlers ---
  const handleAddToCart = (product: Product, quantity: number) => {
    setCartItems(prev => {
      const idx = prev.findIndex(item => item.productId === product.id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx].quantity += quantity;
        return copy;
      } else {
        return [...prev, {
          productId: product.id,
          productTitle: product.title,
          price: product.price,
          image: product.image,
          quantity,
          vendor: product.vendor
        }];
      }
    });
    setCartOpen(true);
    // Track in Klaviyo
    klaviyoTrackAddedToCart(product, quantity);
  };

  // Add customized subscription pack package directly to cart
  const handleAddSubBoxToCart = (
    packName: string, 
    items: { product: Product; quantity: number }[], 
    frequency: string,
    flatPrice: number
  ) => {
    const listSummary = items.map(i => {
      const vendorName = i.product.vendor || '';
      const productTitle = i.product.title || '';
      let cleanTitle = productTitle;
      if (vendorName && productTitle.toLowerCase().startsWith(vendorName.toLowerCase())) {
        cleanTitle = productTitle.substring(vendorName.length).trim();
      }
      return `${cleanTitle} (Qty:${i.quantity})`;
    }).join(', ');
    const desc = `${packName} [${frequency}] - (${listSummary})`;

    setCartItems(prev => [
      ...prev,
      {
        productId: `sub-pack-${Date.now()}`,
        productTitle: desc,
        price: flatPrice,
        image: '/placeholder.png',
        quantity: 1,
        vendor: 'Subscription Pack'
      }
    ]);
    setCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, action: 'inc' | 'dec') => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.productId === productId) {
          const newQty = action === 'inc' ? item.quantity + 1 : item.quantity - 1;
          return { ...item, quantity: Math.max(newQty, 1) };
        }
        return item;
      });
    });
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
  };

  // --- Wishlist handlers ---
  const handleToggleWishlist = (productId: string) => {
    if (!loggedInCustomer) return;
    setLoggedInCustomer(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      if (copy.wishlist.includes(productId)) {
        copy.wishlist = copy.wishlist.filter(id => id !== productId);
      } else {
        copy.wishlist = [...copy.wishlist, productId];
      }
      return copy;
    });
  };

  const handleUpdateWishlistAction = (productId: string, action: 'add' | 'remove') => {
    if (!loggedInCustomer) return;
    setLoggedInCustomer(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      if (action === 'remove') {
        copy.wishlist = copy.wishlist.filter(id => id !== productId);
      } else if (!copy.wishlist.includes(productId)) {
        copy.wishlist = [...copy.wishlist, productId];
      }
      return copy;
    });
  };

  // --- Customer login and details update ---
  const handleCustomerLogin = (customer: Customer) => {
    setLoggedInCustomer(customer);
  };

  const handleCustomerLogout = () => {
    setLoggedInCustomer(null);
  };

  const handleUpdateProfile = (updated: Customer) => {
    setLoggedInCustomer(updated);
    setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const handleUpdateOrder = (updated: Order) => {
    setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
  };

  const handleAddAddress = (address: string) => {
    if (!loggedInCustomer) return;
    setLoggedInCustomer(prev => {
      if (!prev) return null;
      // Filter out any default placeholder addresses if the customer adds a proper one
      const filtered = prev.addresses.filter(addr => addr !== "100 Main Street, New York, NY, 10001");
      return {
        ...prev,
        addresses: [...filtered, address]
      };
    });
  };

  const handleRemoveAddress = (index: number) => {
    if (!loggedInCustomer) return;
    setLoggedInCustomer(prev => {
      if (!prev) return null;
      return {
        ...prev,
        addresses: prev.addresses.filter((_, idx) => idx !== index)
      };
    });
  };

  // --- Checkout sequence logic ---
  const handleTriggerCheckout = (discountApplied: Discount | null, finalTotal: number) => {
    setCheckoutDiscount(discountApplied);
    setCheckoutTotal(finalTotal);
    setCartOpen(false);
    navigateToTab('frontend-checkout');

    // Track Started Checkout in Klaviyo
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = Math.max(0, subtotal - finalTotal);
    klaviyoTrackStartedCheckout(cartItems, subtotal, discountAmount);
  };

  const handleCompleteCheckout = (paymentDetails: {
    orderId: string;
    customerName: string;
    customerEmail: string;
    address: string;
    total: number;
    discountApplied: Discount | null;
    items: { productId: string; productTitle: string; price: number; quantity: number; image?: string; }[];
    razorpayPaymentId?: string;
    razorpayOrderId?: string;
    razorpaySignature?: string;
    cardBrand: string;
    storeCreditApplied?: number;
  }) => {
    // Generate Royal Mail Track & Trace ID
    const generatedTrackingId = 'RN' + Math.floor(100000000 + Math.random() * 900000000) + 'GB';

    // Construct order
    const newOrder: Order = {
      id: paymentDetails.orderId,
      customerName: paymentDetails.customerName,
      customerEmail: paymentDetails.customerEmail,
      tags: paymentDetails.discountApplied ? ['coupon', paymentDetails.discountApplied.title] : [],
      fulfillmentStatus: 'Unfulfilled',
      paymentStatus: 'Paid',
      razorpayPaymentId: paymentDetails.razorpayPaymentId,
      razorpayOrderId: paymentDetails.razorpayOrderId,
      razorpaySignature: paymentDetails.razorpaySignature,
      cardBrand: paymentDetails.cardBrand,
      total: paymentDetails.total,
      destination: paymentDetails.address,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      deliveryMethod: 'Priority Courier Shipping via Razorpay | Tracked',
      items: paymentDetails.items,
      trackingId: generatedTrackingId,
      carrier: 'Royal Mail',
      trackingHistory: [
        {
          status: 'Sender dispatching item',
          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          location: 'Atelier Fulfillment Hub, London',
          description: 'We have received sender advice. Royal Mail is awaiting receipt of the physical package.'
        }
      ]
    };

    setOrders(prev => [newOrder, ...prev]);

    // Send Simulated Outbound Emails to Customer and concierge@atelier-studio.com
    const itemsHtml = paymentDetails.items.map(item => `
      <div style="display: flex; justify-content: space-between; font-size: 13px; padding: 6px 0; border-bottom: 1px solid #f1f5f9;">
        <span style="color: #334155; font-weight: 600;">${item.productTitle} &times; ${item.quantity}</span>
        <span style="font-family: monospace; font-weight: bold; color: #1e293b;">£${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join('');

    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 550px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); color: #334155;">
        <div style="background-color: #0f172a; padding: 25px 20px; text-align: center;">
          <span style="font-size: 20px; font-weight: 900; color: #ffffff; letter-spacing: 2px;">ATELIER DISPATCH ADVICE</span>
          <div style="font-size: 10px; font-weight: bold; color: #cbd5e1; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px;">Atelier Studio Order Confirmation Advice</div>
        </div>
        
        <div style="padding: 24px; text-align: left;">
          <p style="font-size: 14px; font-weight: bold; color: #0f172a; margin-top: 0;">Dear ${paymentDetails.customerName || 'Customer'},</p>
          <p style="font-size: 13px; color: #475569; line-height: 1.6; margin-bottom: 20px;">
            Thank you for shopping with <strong>Atelier Studio</strong>. Your garment order has been securely processed via <strong>Razorpay Secure Gateway</strong> and is preparing for immediate delivery partner handoff.
          </p>

          <!-- Royal Mail Tracking Box -->
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
              <span style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #0f172a; letter-spacing: 0.5px;">Delivery Partner Integration</span>
              <span style="font-size: 10px; font-weight: bold; color: #0f172a; background-color: #e2e8f0; padding: 2px 8px; border-radius: 4px;">ROYAL MAIL TRACKED</span>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
              <tr>
                <td style="color: #64748b; padding: 4px 0;">Carrier service:</td>
                <td style="font-weight: bold; color: #0f172a; text-align: right; padding: 4px 0;">Royal Mail 1st Class Tracked</td>
              </tr>
              <tr>
                <td style="color: #64748b; padding: 4px 0;">Tracking reference number:</td>
                <td style="font-family: monospace; font-weight: 900; color: #0f172a; text-align: right; padding: 4px 0; font-size: 13px; letter-spacing: 0.5px;">${generatedTrackingId}</td>
              </tr>
              <tr>
                <td style="color: #64748b; padding: 4px 0;">Parcel Status:</td>
                <td style="font-weight: bold; color: #15803d; text-align: right; padding: 4px 0;">Sender advice received</td>
              </tr>
            </table>

            <div style="margin-top: 15px; text-align: center;">
              <span style="display: inline-block; background-color: #0f172a; color: #ffffff; font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 10px 20px; border-radius: 8px; letter-spacing: 1px;">
                Royal Mail Tracked 24
              </span>
            </div>
          </div>

          <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
            <div style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #94a3b8; border-bottom: 1px solid #f1f5f9; padding-bottom: 6px; margin-bottom: 10px; letter-spacing: 0.5px;">
              Purchased Items Summary
            </div>
            <div style="margin-bottom: 12px;">
              ${itemsHtml}
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: bold; color: #0f172a; padding-top: 8px; border-top: 1px dashed #e2e8f0;">
              <span>Total Payment Confirmed:</span>
              <span>£${paymentDetails.total.toFixed(2)}</span>
            </div>
          </div>

          <div style="font-size: 11.5px; color: #64748b; line-height: 1.5; background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 12px; margin-bottom: 15px;">
            <strong>Secure Razorpay Reference:</strong><br/>
            Payment ID: <span style="font-family: monospace;">${paymentDetails.razorpayPaymentId || 'N/A'}</span><br/>
            Order ID: <span style="font-family: monospace;">${paymentDetails.razorpayOrderId || paymentDetails.orderId}</span>
          </div>

          <p style="font-size: 11.5px; color: #64748b; line-height: 1.5; margin-bottom: 0;">
            If you have any questions, please contact our helpline or reach us directly at <a href="mailto:concierge@atelier-studio.com" style="color: #0f172a; font-weight: bold; text-decoration: none;">concierge@atelier-studio.com</a>.
          </p>
        </div>
        
        <div style="background-color: #f8fafc; padding: 15px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 10px; color: #94a3b8;">
          Thank you for choosing Atelier Studio London Ltd.
        </div>
      </div>
    `;

    const customerEmailObj = {
      to: paymentDetails.customerEmail,
      subject: `Your Atelier Studio Order Despatch Advice [Royal Mail: ${generatedTrackingId}]`,
      preview: `Your order #${paymentDetails.orderId} is being prepared. Royal Mail tracking reference: ${generatedTrackingId}.`,
      body: emailHtml,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const adminEmailObj = {
      to: 'concierge@atelier-studio.com',
      subject: `[Copy] Atelier Studio Order Dispatch Reference #${paymentDetails.orderId} [Royal Mail: ${generatedTrackingId}]`,
      preview: `Dispatched notification for customer ${paymentDetails.customerName} (${paymentDetails.customerEmail}) with RM ID: ${generatedTrackingId}.`,
      body: emailHtml,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    try {
      const stored = localStorage.getItem('ps_simulated_emails');
      const emails = stored ? JSON.parse(stored) : [];
      localStorage.setItem('ps_simulated_emails', JSON.stringify([customerEmailObj, adminEmailObj, ...emails]));
    } catch (err) {
      console.error("Failed to save simulated emails", err);
    }

    // Dispatch global event for visual updates
    window.dispatchEvent(new CustomEvent('ps-emails-updated'));

    // Handle coupon used increase
    if (paymentDetails.discountApplied) {
      setDiscounts(prev => prev.map(d => d.id === paymentDetails.discountApplied!.id ? { ...d, used: d.used + 1 } : d));
    }

    // Handle spent stats, store credit deduction, and referral rewards
    if (loggedInCustomer) {
      const creditUsed = paymentDetails.storeCreditApplied || 0;
      const hasSubscription = cartItems.some(item => item.productId && (item.productId.startsWith('sub-pack') || item.productId.includes('sub-pack')));
      const subItem = cartItems.find(item => item.productId && (item.productId.startsWith('sub-pack') || item.productId.includes('sub-pack')));

      const updatedCust = {
        ...loggedInCustomer,
        ordersCount: loggedInCustomer.ordersCount + 1,
        amountSpent: loggedInCustomer.amountSpent + paymentDetails.total,
        storeCredit: Math.max(0, (loggedInCustomer.storeCredit || 0) - creditUsed),
        subscriptionStatus: hasSubscription ? 'Subscribed' : (loggedInCustomer.subscriptionStatus || 'Not subscribed'),
        subStatus: hasSubscription ? 'Active' : (loggedInCustomer.subStatus || 'Inactive'),
        subPlan: hasSubscription ? (subItem?.productId?.replace('sub-pack-', '') || 'core') : (loggedInCustomer.subPlan || 'core'),
        subFrequency: hasSubscription ? 'Every 4 Weeks' : (loggedInCustomer.subFrequency || 'Every 4 Weeks'),
        subCansCount: hasSubscription ? (subItem?.quantity || 8) : (loggedInCustomer.subCansCount || 8),
        subPrice: hasSubscription ? (subItem?.price || 35.99) : (loggedInCustomer.subPrice || 35.99),
        nextPayment: hasSubscription ? new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : (loggedInCustomer.nextPayment || '19 June 2026'),
        nextDelivery: hasSubscription ? new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : (loggedInCustomer.nextDelivery || '24 June 2026')
      };

      // Check if this customer was referred and is placing an order using their 10% welcome coupon
      const isVirtualReferral = paymentDetails.discountApplied && paymentDetails.discountApplied.id.startsWith('disc-ref-virtual-');
      const referrerIdFromVirtual = isVirtualReferral ? paymentDetails.discountApplied!.id.replace('disc-ref-virtual-', '') : null;

      const usedReferralCoupon = paymentDetails.discountApplied && (
        paymentDetails.discountApplied.id === `disc-ref-${loggedInCustomer.id}` ||
        paymentDetails.discountApplied.title.startsWith('REF10-') ||
        isVirtualReferral
      );

      setCustomers(prev => {
        let list = prev.map(c => c.id === loggedInCustomer.id ? updatedCust : c);
        
        if (updatedCust.referredByCode && usedReferralCoupon) {
          const referrerCode = updatedCust.referredByCode.toUpperCase();
          list = list.map(c => {
            if (c.referralCode && c.referralCode.toUpperCase() === referrerCode) {
              const newCredit = (c.storeCredit || 0) + 5;
              console.log(`[Referral System] Rewarding referrer ${c.name} with £5 store credit (referred order placed by ${loggedInCustomer.email})`);
              return {
                ...c,
                storeCredit: newCredit
              };
            }
            return c;
          });
        }

        if (isVirtualReferral && referrerIdFromVirtual) {
          list = list.map(c => {
            if (c.id === referrerIdFromVirtual) {
              const newCredit = (c.storeCredit || 0) + 5;
              console.log(`[Referral System] Rewarding referrer ${c.name} with £5 store credit via virtual coupon (order placed by ${loggedInCustomer.email})`);
              return {
                ...c,
                storeCredit: newCredit
              };
            }
            return c;
          });
        }
        return list;
      });

      setLoggedInCustomer(updatedCust);
    } else {
      // Guest order using virtual referral coupon
      const isVirtualReferral = paymentDetails.discountApplied && paymentDetails.discountApplied.id.startsWith('disc-ref-virtual-');
      const referrerIdFromVirtual = isVirtualReferral ? paymentDetails.discountApplied!.id.replace('disc-ref-virtual-', '') : null;

      if (isVirtualReferral && referrerIdFromVirtual) {
        setCustomers(prev => {
          return prev.map(c => {
            if (c.id === referrerIdFromVirtual) {
              const newCredit = (c.storeCredit || 0) + 5;
              console.log(`[Referral System] Rewarding referrer ${c.name} with £5 store credit via virtual coupon (order placed by Guest)`);
              return {
                ...c,
                storeCredit: newCredit
              };
            }
            return c;
          });
        });
      }
    }

    // Track Placed Order in Klaviyo
    klaviyoTrackPlacedOrder(
      paymentDetails.orderId,
      cartItems,
      paymentDetails.total,
      paymentDetails.discountApplied ? paymentDetails.discountApplied.title : ''
    );

    // Clear cart
    setCartItems([]);
    setCartOpen(false);
  };

  if (!isInitialLoadDone) {
    return (
      <div className="min-h-screen bg-[#f6f6f7] flex flex-col items-center justify-center p-6" id="app-loading-state">
        <div className="space-y-4 max-w-md w-full text-center flex flex-col items-center">
          {/* Elegant spinning logo indicator */}
          <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center shadow-md animate-pulse mb-2">
            <div className="w-5 h-5 border-2 border-white rounded-sm"></div>
          </div>
          <h2 className="font-extrabold text-slate-950 tracking-widest text-lg uppercase">ATELIER STUDIO</h2>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest font-mono">Loading Wardrobe Catalog...</p>
          <div className="h-0.5 w-24 bg-slate-200 rounded-full overflow-hidden relative">
            <div className="absolute top-0 left-0 bottom-0 bg-slate-900 rounded-full animate-[shimmer_1.5s_infinite]" style={{ width: '60%' }}></div>
          </div>
          <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed max-w-xs">
            Preparing curated contemporary collections, capsule lines, and atelier inventories...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f6f7] text-slate-800 flex flex-col font-sans">
      
      {isDbOffline && !isAdminActive && (
        <div className="bg-amber-600 text-white px-4 py-2.5 text-center text-[11px] font-bold flex flex-col sm:flex-row items-center justify-center gap-2 relative z-50 shadow-md">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white animate-ping shrink-0" />
            <span>⚠️ Neon Postgres Connection Offline:</span>
          </div>
          <span className="opacity-95">Ensure your NEON_DATABASE_URL or DATABASE_URL connection string is configured in your environment or Settings.</span>
          <button 
            type="button"
            onClick={() => setIsAdminActive(true)}
            className="underline hover:text-slate-100 font-black cursor-pointer text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded border border-white/30 hover:border-white transition-colors shrink-0"
          >
            Open Portal
          </button>
        </div>
      )}

      {/* Universal header layout */}
      {!isAdminActive && !(devSettings.siteProtectionMode === 'password_protected' && !isStorefrontUnlocked) && (
        <Header
          currentTab={currentTab}
          onTabChange={(tab) => {
            if (isAdminDirty) {
              setPendingNavAction({ type: 'change-tab', payload: tab });
              setShowUnsavedModal(true);
            } else {
              navigateToTab(tab);
            }
          }}
          loggedInCustomer={loggedInCustomer}
          cartItems={cartItems}
          onOpenCart={() => setCartOpen(true)}
          onOpenCustomer={() => {
            setCustomerDrawerTab('orders');
            setCustomerDrawerOpen(true);
          }}
          onOpenWishlist={() => {
            setCustomerDrawerTab('wishlist');
            setCustomerDrawerOpen(true);
          }}
          onOpenAdmin={() => {
            if (isAdminActive && isAdminDirty) {
              setPendingNavAction({ type: 'toggle-admin' });
              setShowUnsavedModal(true);
            } else {
              setIsAdminActive(!isAdminActive);
            }
          }}
          isAdminActive={isAdminActive}
          allProducts={products}
          allCollections={collections}
          onNavigateDetail={navigateToTab}
          layoutSettings={layoutSettings}
        />
      )}

      {/* Primary view content sandbox */}
      <main className="flex-1">
        {isAdminActive ? (
          !isAdminAuthenticated ? (
            <AdminLogin
              onLoginSuccess={() => {
                setIsAdminAuthenticated(true);
                sessionStorage.setItem('ps_admin_authenticated', 'true');
              }}
              onCancel={() => {
                setIsAdminActive(false);
              }}
            />
          ) : (
            /* VIEW 1: ADMIN REPLICA DASHBOARD */
            <AdminDashboard
              products={products}
              onUpdateProducts={setProducts}
              collections={collections}
              onUpdateCollections={setCollections}
              orders={orders}
              onUpdateOrders={setOrders}
              files={files}
              onUpdateFiles={setFiles}
              customers={customers}
              onUpdateCustomers={setCustomers}
              discounts={discounts}
              onUpdateDiscounts={setDiscounts}
              customPages={customPages}
              onUpdateCustomPages={setCustomPages}
              blogs={blogs}
              onUpdateBlogs={(nextBlogs) => {
                loadedBlogsSuccess.current = true;
                setBlogs(nextBlogs);
              }}
              layoutSettings={layoutSettings}
              onUpdateLayoutSettings={handleUpdateLayoutSettings}
              recycleBin={recycleBin}
              onMoveToRecycleBin={handleMoveToRecycleBin}
              onRestoreFromRecycleBin={handleRestoreFromRecycleBin}
              onDeleteFromRecycleBin={handleDeleteFromRecycleBin}
              onClearRecycleBin={handleClearRecycleBin}
              onDirtyChange={setIsAdminDirty}
              adminActionTrigger={adminActionTrigger}
              onAdminActionComplete={(actionHandled) => {
                setIsAdminDirty(false);
                setAdminActionTrigger(null);
                setShowUnsavedModal(false);

                if (pendingNavAction) {
                  if (pendingNavAction.type === 'toggle-admin') {
                    setIsAdminActive(!isAdminActive);
                  } else if (pendingNavAction.type === 'change-tab' && pendingNavAction.payload) {
                    const tab = pendingNavAction.payload;
                    navigateToTab(tab);
                  }
                  setPendingNavAction(null);
                }
              }}
              onExitAdmin={() => {
                if (isAdminDirty) {
                  setPendingNavAction({ type: 'toggle-admin' });
                  setShowUnsavedModal(true);
                } else {
                  setIsAdminActive(false);
                }
              }}
              onNavigateToPage={(slug) => {
                setIsAdminActive(false);
                if (!slug || slug === 'homepage') {
                  navigateToTab('frontend-home');
                } else {
                  navigateToTab(slug);
                }
              }}
              onLogoutAdmin={() => {
                setIsAdminAuthenticated(false);
                sessionStorage.removeItem('ps_admin_authenticated');
                setIsAdminActive(false);
              }}
            />
          )
        ) : devSettings.siteProtectionMode === 'password_protected' && !isStorefrontUnlocked ? (
          <PasswordProtectionGate
            title={devSettings.comingSoonTitle}
            subtitle={devSettings.comingSoonSubtitle}
            message={devSettings.comingSoonMessage}
            launchDate={devSettings.comingSoonLaunchDate}
            showNewsletter={devSettings.comingSoonShowNewsletter}
            backgroundUrl={devSettings.comingSoonBackgroundUrl}
            projectName={devSettings.projectName || 'Jade Tailor'}
            onUnlocked={() => {
              setIsStorefrontUnlocked(true);
            }}
            onAdminLoginClick={() => {
              setIsAdminActive(true);
            }}
          />
        ) : (
          
          /* VIEW 2: FRONTEND VIEW NAVIGATION */
          <>
            {/* FRONTEND VIEW - HOME (Aesthetic Jade Tailor Stylist Design) */}
            {currentTab === 'frontend-home' && (
              <StylistEditorialHome 
                sections={customPages.find(p => p.isHomepage)?.sections}
                onNavigate={(target, arg) => {
                  if (target === 'frontend-shop' || target === 'frontend-subscribe' || target === 'frontend-brands') {
                    if (target === 'frontend-shop' && arg) {
                      navigateToTab('collection-detail', undefined, arg);
                    } else {
                      navigateToTab(target);
                    }
                  } else if (target.startsWith('/pages/') || target.startsWith('page-')) {
                    const slug = target.replace('/pages/', '').replace('page-', '');
                    navigateToTab(slug);
                  } else if (target.startsWith('/collections/') || target.startsWith('collection-')) {
                    const colId = target.replace('/collections/', '').replace('collection-', '');
                    navigateToTab('collection-detail', undefined, colId);
                  } else if (target.startsWith('/products/') || target.startsWith('product-')) {
                    const prodId = target.replace('/products/', '').replace('product-', '');
                    navigateToTab('product-detail', prodId);
                  } else {
                    navigateToTab(target);
                  }
                }}
                onAddToCart={handleAddToCart}
                allProducts={products}
                allCollections={collections}
                allBlogs={blogs}
              />
            )}

            {/* FRONTEND VIEW - CUSTOMIZABLE BUILDER SUBPAGES */}
            {(() => {
              const matchedPage = findCustomPage(currentTab);
              if (!matchedPage) return null;
              return (
                <PageRenderer 
                  page={matchedPage} 
                  allProducts={products}
                  allCollections={collections}
                  loggedInCustomer={loggedInCustomer}
                  onAddToCart={handleAddToCart} 
                  onToggleWishlist={handleToggleWishlist}
                  allBlogs={blogs}
                  onNavigate={(target, arg) => {
                    if (target === 'frontend-shop' || target === 'frontend-subscribe' || target === 'frontend-brands') {
                      if (target === 'frontend-shop' && arg) {
                        navigateToTab('collection-detail', undefined, arg);
                      } else {
                        navigateToTab(target);
                      }
                    } else if (target.startsWith('/pages/') || target.startsWith('page-')) {
                      const slug = target.replace('/pages/', '').replace('page-', '');
                      navigateToTab(slug);
                    } else if (target.startsWith('/collections/') || target.startsWith('collection-')) {
                      const colId = target.replace('/collections/', '').replace('collection-', '');
                      navigateToTab('collection-detail', undefined, colId);
                    } else if (target.startsWith('/products/') || target.startsWith('product-')) {
                      const prodId = target.replace('/products/', '').replace('product-', '');
                      navigateToTab('product-detail', prodId);
                    } else {
                      navigateToTab(target);
                    }
                  }} 
                />
              );
            })()}

            {/* FRONTEND VIEW - PRODUCT DETAIL PAGE */}
            {currentTab === 'product-detail' && (() => {
              const matchedProduct = products.find(p => p.id === selectedProductId || p.slug === selectedProductId || slugify(p.title) === selectedProductId);
              if (!matchedProduct) {
                return (
                  <div className="max-w-6xl mx-auto py-24 px-4 text-center space-y-6">
                    <span className="text-7xl block">🔍</span>
                    <div className="space-y-1.5">
                      <span className="text-[10px] bg-red-100 text-red-700 font-extrabold py-1 px-3 rounded-full uppercase tracking-widest inline-block">
                        Error 404 - Product Not Found
                      </span>
                      <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Product Not Found</h1>
                    </div>
                    <p className="text-slate-500 max-w-sm mx-auto text-xs leading-relaxed">
                      We couldn't locate the garment or accessory you requested. It might have been unlisted, archived, or deleted.
                    </p>
                    <button
                      onClick={() => navigateToTab('frontend-shop')}
                      className="bg-slate-950 hover:bg-black text-white font-black py-3 px-8 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer shadow-xs"
                    >
                      Back to Catalog
                    </button>
                  </div>
                );
              }
              return (
                <ProductDetailView
                  product={matchedProduct}
                  allProducts={products}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  onNavigate={(target, arg) => {
                    if (target === 'product-detail' && arg) {
                      navigateToTab('product-detail', arg);
                    } else if (target === 'collection-detail' && arg) {
                      navigateToTab('collection-detail', undefined, arg);
                    } else {
                      navigateToTab(target);
                    }
                  }}
                />
              );
            })()}

            {/* FRONTEND VIEW - COLLECTION DETAIL PAGE */}
            {currentTab === 'collection-detail' && (() => {
              const matchedCollection = collections.find(c => c.id === activeCollectionId || c.slug === activeCollectionId || slugify(c.title) === activeCollectionId);
              if (!matchedCollection) {
                return (
                  <div className="max-w-6xl mx-auto py-24 px-4 text-center space-y-6">
                    <span className="text-7xl block">📦</span>
                    <div className="space-y-1.5">
                      <span className="text-[10px] bg-red-100 text-red-700 font-extrabold py-1 px-3 rounded-full uppercase tracking-widest inline-block">
                        Error 404 - Collection Not Found
                      </span>
                      <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Collection Not Found</h1>
                    </div>
                    <p className="text-slate-500 max-w-sm mx-auto text-xs leading-relaxed">
                      The curated collection category you requested doesn't exist, or has been unregistered from the vendor portfolio.
                    </p>
                    <button
                      onClick={() => navigateToTab('frontend-shop')}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 px-8 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer shadow-xs"
                    >
                      Back to Catalog
                    </button>
                  </div>
                );
              }
              return (
                <CollectionDetailView
                  collection={matchedCollection}
                  allProducts={products}
                  loggedInCustomer={loggedInCustomer}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  onNavigate={(target, arg) => {
                    if (arg) {
                      navigateToTab('product-detail', arg);
                    } else {
                      navigateToTab(target);
                    }
                  }}
                />
              );
            })()}

            {/* FRONTEND VIEW - SUBSCRIBE BUILDER */}
            {currentTab === 'frontend-subscribe' && (() => {
              const subPage = customPages.find(p => p.slug === 'subscribe');
              const plansSection = subPage?.sections.find(s => s.type === 'Plans');
              return (
                <SubscriptionBuilder
                  allProducts={products}
                  collections={collections}
                  onAddSubToCart={handleAddSubBoxToCart}
                  plansSection={plansSection}
                />
              );
            })()}

            {/* FRONTEND VIEW - SHOP/CATALOG */}
            {currentTab === 'frontend-shop' && (
              <ProductsGrid
                products={products}
                collections={collections}
                activeCollectionId={activeCollectionId}
                onActiveCollectionChange={setActiveCollectionId}
                loggedInCustomer={loggedInCustomer}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onOpenLoginModal={() => navigateToTab('frontend-account')}
              />
            )}

            {/* FRONTEND VIEW - BRANDS DIRECTORY */}
            {currentTab === 'frontend-brands' && (() => {
              const matchedPage = customPages.find(p => p.slug === 'brands');
              if (matchedPage) {
                return (
                  <PageRenderer 
                    page={matchedPage} 
                    allProducts={products}
                    allCollections={collections}
                    loggedInCustomer={loggedInCustomer}
                    onAddToCart={handleAddToCart} 
                    onToggleWishlist={handleToggleWishlist}
                    allBlogs={blogs}
                    onNavigate={(target, arg) => {
                      if (target === 'frontend-shop' || target === 'frontend-subscribe' || target === 'frontend-brands') {
                        if (target === 'frontend-shop' && arg) {
                          navigateToTab('collection-detail', undefined, arg);
                        } else {
                          navigateToTab(target);
                        }
                      } else if (target.startsWith('/pages/') || target.startsWith('page-')) {
                        const slug = target.replace('/pages/', '').replace('page-', '');
                        navigateToTab(slug);
                      } else if (target.startsWith('/collections/') || target.startsWith('collection-')) {
                        const colId = target.replace('/collections/', '').replace('collection-', '');
                        navigateToTab('collection-detail', undefined, colId);
                      } else if (target.startsWith('/products/') || target.startsWith('product-')) {
                        const prodId = target.replace('/products/', '').replace('product-', '');
                        navigateToTab('product-detail', prodId);
                      } else {
                        navigateToTab(target);
                      }
                    }}
                  />
                );
              }
              return (
                <BrandList
                  collections={collections}
                  onBrandClick={(colId) => {
                    navigateToTab('collection-detail', undefined, colId);
                  }}
                />
              );
            })()}

            {/* FRONTEND VIEW - CUSTOMER ACCOUNT */}
            {currentTab === 'frontend-account' && (
              <CustomerAccount
                customers={customers}
                loggedInCustomer={loggedInCustomer}
                onLogin={handleCustomerLogin}
                onLogout={handleCustomerLogout}
                onUpdateWishlist={handleUpdateWishlistAction}
                allProducts={products}
                orders={orders}
                onAddAddress={handleAddAddress}
                onRemoveAddress={handleRemoveAddress}
                onUpdateProfile={handleUpdateProfile}
                onUpdateOrder={handleUpdateOrder}
                discounts={discounts}
                initialSubTab={accountSubTab}
                onNavigateToTab={(targetTab) => {
                  navigateToTab(targetTab);
                }}
              />
            )}

            {/* FRONTEND VIEW - SECURE RAZORPAY CHECKOUT */}
            {currentTab === 'frontend-checkout' && (
              <CheckoutView
                cartItems={cartItems}
                discountApplied={checkoutDiscount}
                totalAmount={checkoutTotal}
                loggedInCustomer={loggedInCustomer}
                onNavigate={navigateToTab}
                onCompleteCheckout={handleCompleteCheckout}
                activeDiscounts={discounts}
                customers={customers}
                onApplyDiscount={setCheckoutDiscount}
              />
            )}

            {/* FRONTEND VIEW - RAZORPAY SECURE GATEWAY */}
            {currentTab === 'payment-razorpay-gateway' && (
              <RazorpayGatewaySimulator 
                onReturnToShop={() => {
                  window.history.pushState({}, '', '/collections/all');
                  window.dispatchEvent(new Event('popstate'));
                }}
              />
            )}

            {/* FRONTEND VIEW - SECURE PAYMENT SUCCESS */}
            {currentTab === 'payment-success' && (
              <PaymentSuccessScreen 
                onReturnToShop={() => {
                  window.history.pushState({}, '', '/collections/all');
                  window.dispatchEvent(new Event('popstate'));
                }}
              />
            )}

            {/* FRONTEND VIEW - SECURE PAYMENT FAILED */}
            {currentTab === 'payment-failed' && (
              <PaymentFailedScreen 
                onReturnToCheckout={() => {
                  window.history.pushState({}, '', '/pages/checkout');
                  window.dispatchEvent(new Event('popstate'));
                }}
              />
            )}

            {/* FRONTEND VIEW - SECURE PAYMENT CANCELLED */}
            {currentTab === 'payment-cancelled' && (
              <PaymentCancelledScreen 
                onReturnToCheckout={() => {
                  window.history.pushState({}, '', '/pages/checkout');
                  window.dispatchEvent(new Event('popstate'));
                }}
              />
            )}

            {/* FRONTEND VIEW - CURATED STORES BLOG/MAGAZINE HUB */}
            {currentTab === 'blogs' && (() => {
              const activeBlogs = blogs.filter(b => b.status === 'Active');
              
              // Filter active articles by query & category
              const filteredFrontBlogs = activeBlogs.filter(blog => {
                const q = frontendBlogQuery.toLowerCase();
                const safeTags = Array.isArray(blog.tags) ? blog.tags : [];
                const matchesQuery = (blog.title || '').toLowerCase().includes(q) || 
                                     (blog.excerpt || '').toLowerCase().includes(q) ||
                                     safeTags.some(t => (t || '').toLowerCase().includes(q));
                const matchesCategory = selectedFrontCategory === 'All' || blog.category === selectedFrontCategory;
                return matchesQuery && matchesCategory;
              });

              const featuredBlog = activeBlogs[0]; // Take latest active blog as hero header article

              return (
                <div className="bg-slate-50 min-h-screen">
                  
                  {/* Hero Banner Header */}
                  <div className="bg-slate-900 text-white relative py-8 px-4 overflow-hidden">
                    <div className="absolute inset-0 opacity-15 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-slate-200 via-slate-900 to-black pointer-events-none" />
                    <div className="max-w-6xl mx-auto space-y-4 relative z-10 text-center sm:text-left">
                      <span className="text-[10px] bg-slate-800 text-slate-300 font-extrabold uppercase tracking-widest py-1.5 px-3 rounded-full border border-slate-700">
                        Editorial & Notes
                      </span>
                      <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight font-serif">The Atelier Journal</h1>
                      <p className="text-slate-400 max-w-lg text-xs sm:text-sm leading-relaxed">
                        Style essays, seasonal capsule guides, fabric craftsmanship, and styling notes compiled by creative directors.
                      </p>
                    </div>
                  </div>

                  {/* Filter Toolbar & Category Chips */}
                  <div className="max-w-6xl mx-auto py-8 px-4">
                    <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white border p-4 rounded-2xl shadow-xs">
                      
                      {/* Search Bar */}
                      <div className="relative w-full md:w-80">
                        <input
                          type="text"
                          placeholder="Search articles & themes..."
                          value={frontendBlogQuery}
                          onChange={(e) => setFrontendBlogQuery(e.target.value)}
                          className="w-full text-xs p-2.5 pb-2.5 pl-9 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-500 bg-slate-50"
                        />
                        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      </div>

                      {/* Categories chips list */}
                      <div className="flex flex-wrap gap-1.5 w-full md:w-auto overflow-x-auto scrollbar-none">
                        {['All', ...Array.from(new Set(activeBlogs.map(b => b.category).filter(Boolean)))].map(cat => (
                          <button
                            key={cat}
                            onClick={() => setSelectedFrontCategory(cat)}
                            className={`text-[10px] font-black uppercase tracking-wider px-3.5 py-2.5 rounded-full border transition cursor-pointer shrink-0 ${
                              selectedFrontCategory === cat 
                                ? 'bg-slate-900 border-slate-900 text-white shadow-xs' 
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                    </div>

                    {/* Featured Article Hero Panel (if matches 'All' or matches its category, and not searching) */}
                    {featuredBlog && !frontendBlogQuery && selectedFrontCategory === 'All' && (
                      <div className="mt-10 bg-white border border-slate-150 rounded-3xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 hover:shadow-md transition duration-350 group">
                        
                        <div className="lg:col-span-7 h-64 sm:h-96 overflow-hidden relative border-b lg:border-b-0 lg:border-r">
                          <img 
                            src={featuredBlog.image} 
                            alt={featuredBlog.title} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103" 
                          />
                          <span className="absolute top-4 left-4 bg-slate-900 text-white font-extrabold text-[9px] uppercase px-3 py-1 rounded-full shadow-md tracking-wider">
                            Latest Article
                          </span>
                        </div>

                        <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between space-y-6 text-left">
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] text-slate-400 font-extrabold uppercase bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                                {featuredBlog.category}
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium">{featuredBlog.publishedAt}</span>
                            </div>

                            <h2 
                              onClick={() => navigateToTab('blog-detail', featuredBlog.slug)}
                              className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight leading-tight hover:text-indigo-650 transition cursor-pointer"
                            >
                              {featuredBlog.title}
                            </h2>

                            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{featuredBlog.excerpt}</p>
                            
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {(featuredBlog.tags || []).map((t, idx) => (
                                <span key={idx} className="bg-slate-50 text-[10px] text-slate-500 rounded px-2 py-0.5 border">#{t}</span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-6 border-t flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-black text-xs uppercase shadow-sm">
                                {featuredBlog.author ? featuredBlog.author.charAt(0) : 'A'}
                              </div>
                              <div>
                                <h5 className="text-[11px] font-black text-slate-800">{featuredBlog.author || 'Atelier Editorial'}</h5>
                                <p className="text-[9px] text-slate-400">{featuredBlog.readTime || '5 min read'}</p>
                              </div>
                            </div>

                            <button 
                              onClick={() => navigateToTab('blog-detail', featuredBlog.slug)}
                              className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-wider py-2.5 px-4 rounded-xl cursor-pointer"
                            >
                              Read Full Story
                            </button>
                          </div>
                        </div>

                      </div>
                    )}

                    {/* Standard Search Results grid */}
                    <div className="mt-10 space-y-4">
                      {frontendBlogQuery || selectedFrontCategory !== 'All' ? (
                        <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest text-left">
                          Search found {filteredFrontBlogs.length} articles
                        </h3>
                      ) : (
                        <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest text-left mt-8 mb-6">
                          Recent Publications
                        </h3>
                      )}

                      {filteredFrontBlogs.length === 0 ? (
                        <div className="bg-white border rounded-2xl py-8 px-4 text-center space-y-4">
                          <span className="text-5xl block">🗒️</span>
                          <h4 className="font-bold text-slate-800 text-sm">No Publications Match Filter Criteria</h4>
                          <p className="text-slate-400 text-xs max-w-sm mx-auto">Try resetting categories or typing a different keyword to browse our editorial articles.</p>
                          <button
                            onClick={() => {
                              setFrontendBlogQuery('');
                              setSelectedFrontCategory('All');
                            }}
                            className="bg-slate-900 text-white text-[10px] font-black uppercase px-4 py-2.5 rounded-xl cursor-pointer"
                          >
                            Reset Filters
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                          {filteredFrontBlogs.map(blog => (
                            <div 
                              key={blog.id} 
                              className="bg-white border border-slate-150 rounded-2xl overflow-hidden hover:shadow-md transition duration-300 flex flex-col group"
                            >
                              <div className="h-48 overflow-hidden relative shrink-0 border-b">
                                <img 
                                  src={blog.image} 
                                  alt={blog.title} 
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102" 
                                />
                                <span className="absolute top-3 left-3 bg-white/95 text-slate-800 font-extrabold text-[9px] uppercase px-2.5 py-0.5 rounded shadow-sm border">
                                  {blog.category}
                                </span>
                              </div>

                              <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                                <div className="space-y-2.5">
                                  <span className="text-[9px] text-slate-400 font-semibold block">{blog.publishedAt}</span>
                                  
                                  <h4 
                                    onClick={() => navigateToTab('blog-detail', blog.slug)}
                                    className="text-sm font-black text-slate-900 group-hover:text-indigo-650 transition cursor-pointer line-clamp-2 leading-snug uppercase tracking-tight"
                                  >
                                    {blog.title}
                                  </h4>

                                  <p className="text-slate-500 text-xs line-clamp-3 leading-relaxed">{blog.excerpt}</p>
                                </div>

                                <div className="pt-4 border-t flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-black text-[9px] uppercase border">
                                      {blog.author ? blog.author.charAt(0) : 'A'}
                                    </div>
                                    <div>
                                      <h5 className="text-[9px] font-bold text-slate-700">{blog.author}</h5>
                                      <p className="text-[8px] text-slate-400 font-medium">{blog.readTime}</p>
                                    </div>
                                  </div>

                                  <button
                                    onClick={() => navigateToTab('blog-detail', blog.slug)}
                                    className="text-[10px] font-black text-slate-900 group-hover:text-indigo-650 flex items-center gap-1 transition cursor-pointer"
                                  >
                                    Read Article <ArrowRight className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              );
            })()}

            {/* FRONTEND VIEW - SINGLE EDITORIAL BLOG POST READER */}
            {currentTab === 'blog-detail' && (() => {
              const matchedBlog = blogs.find(b => b.slug === selectedBlogSlug || b.slug?.toLowerCase() === (selectedBlogSlug || '').toLowerCase());
              
              if (!matchedBlog) {
                return (
                  <div className="max-w-6xl mx-auto py-24 px-4 text-center space-y-6">
                    <span className="text-7xl block">📝</span>
                    <div className="space-y-1.5">
                      <span className="text-[10px] bg-red-100 text-red-700 font-extrabold py-1 px-3 rounded-full uppercase tracking-widest inline-block">
                        Error 404 - Article Not Found
                      </span>
                      <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Article Not Found</h1>
                    </div>
                    <p className="text-slate-500 max-w-sm mx-auto text-xs leading-relaxed">
                      This specific editorial article does not exist, or has been temporarily unpublished by the store administrators.
                    </p>
                    <button
                      onClick={() => navigateToTab('blogs')}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 px-8 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer shadow-xs"
                    >
                      View All Articles
                    </button>
                  </div>
                );
              }

              // Render both rich HTML from BlogContentEditor and plain-text / markdown posts
              const renderArticleContent = (text: string) => {
                if (!text) return null;
                const looksLikeHtml = /<(p|div|h1|h2|h3|h4|ul|ol|li|table|img|iframe|strong|em|blockquote|br|a)\b/i.test(text);
                if (looksLikeHtml) {
                  return (
                    <div
                      className="text-xs sm:text-sm leading-relaxed text-slate-700 space-y-4 [&_h1]:text-2xl sm:[&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-slate-900 [&_h1]:mt-8 [&_h1]:mb-3 [&_h2]:text-lg sm:[&_h2]:text-xl [&_h2]:font-black [&_h2]:text-slate-900 [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:border-b [&_h2]:border-slate-100 [&_h2]:pb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-slate-800 [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_ol]:space-y-1.5 [&_a]:text-indigo-600 [&_a]:underline [&_img]:rounded-xl [&_img]:my-4 [&_img]:max-w-full"
                      dangerouslySetInnerHTML={{ __html: text }}
                    />
                  );
                }

                return text.split('\n\n').map((paragraph, index) => {
                  const trimmed = paragraph.trim();
                  if (!trimmed) return null;

                  if (trimmed.startsWith('### ')) {
                    return <h3 key={index} className="text-sm sm:text-base font-black text-slate-900 mt-6 mb-3 uppercase tracking-tight">{trimmed.replace('### ', '')}</h3>;
                  }
                  if (trimmed.startsWith('## ')) {
                    return <h2 key={index} className="text-base sm:text-lg font-black text-slate-900 mt-8 mb-4 uppercase tracking-tight border-b-2 pb-2 border-slate-100">{trimmed.replace('## ', '')}</h2>;
                  }
                  if (trimmed.startsWith('# ')) {
                    return <h1 key={index} className="text-lg sm:text-2xl font-black text-slate-900 mt-10 mb-4 uppercase tracking-tight">{trimmed.replace('# ', '')}</h1>;
                  }
                  if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    const listItems = trimmed.split('\n').map(item => item.replace(/^[-*]\s+/, ''));
                    return (
                      <ul key={index} className="list-disc pl-5 my-3 text-slate-650 space-y-1.5">
                        {listItems.map((item, i) => (
                          <li key={i} dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>') }} />
                        ))}
                      </ul>
                    );
                  }
                  
                  const cleanHTML = trimmed
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>');
                    
                  return (
                    <p 
                      key={index}
                      className="mb-4 text-xs sm:text-sm leading-relaxed text-slate-650"
                      dangerouslySetInnerHTML={{ __html: cleanHTML }}
                    />
                  );
                });
              };

              // Fetch 3 recent other articles
              const otherArticles = blogs
                .filter(b => b.status === 'Active' && b.id !== matchedBlog.id)
                .slice(0, 3);

              return (
                <div className="bg-slate-50 min-h-screen py-10 px-4">
                  <div className="max-w-4xl mx-auto">
                    
                    {/* Breadcrumbs */}
                    <button 
                      onClick={() => navigateToTab('blogs')}
                      className="text-slate-500 hover:text-slate-900 text-xs font-bold uppercase tracking-wider mb-8 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      ← Back to Journal Index
                    </button>

                    {/* Main White Reader Box Container */}
                    <article className="bg-white border rounded-3xl overflow-hidden shadow-xs text-left">
                      
                      {/* Image cover photo */}
                      <div className="h-64 sm:h-96 relative w-full">
                        <img 
                          src={matchedBlog.image} 
                          alt={matchedBlog.title} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent pointer-events-none" />
                        <div className="absolute bottom-6 left-6 right-6 text-white text-left">
                          <span className="text-[9px] bg-indigo-650 text-white font-extrabold uppercase py-1 px-2.5 rounded-md border border-indigo-500 mr-3">
                            {matchedBlog.category}
                          </span>
                          <span className="text-xs text-slate-200 font-medium">{matchedBlog.publishedAt}</span>
                        </div>
                      </div>

                      {/* Post Header Meta details */}
                      <div className="p-6 sm:p-10 pb-4 border-b border-slate-100">
                        <h1 className="text-xl sm:text-3xl font-black text-slate-900 leading-tight uppercase tracking-tight">
                          {matchedBlog.title}
                        </h1>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs uppercase border shadow-xs">
                              {matchedBlog.author ? matchedBlog.author.charAt(0) : 'A'}
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-slate-800">{matchedBlog.author || 'Store Owner'}</h4>
                              <p className="text-[9px] text-slate-400">Published Article • {matchedBlog.readTime || '5 min read'}</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {(matchedBlog.tags || []).map((t, idx) => (
                              <span key={idx} className="bg-slate-50 text-[9px] text-slate-500 font-bold px-2 py-0.5 rounded border">#{t}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Excerpt spotlight */}
                      {matchedBlog.excerpt && (
                        <div className="mx-6 sm:mx-10 mt-6 p-4 rounded-xl border-l-4 border-slate-900 bg-slate-50 text-xs sm:text-sm text-slate-650 font-medium leading-relaxed">
                          {matchedBlog.excerpt}
                        </div>
                      )}

                      {/* Article Story Box */}
                      <div className="p-6 sm:p-10 pt-4">
                        {renderArticleContent(matchedBlog.content)}
                      </div>

                    </article>

                    {/* Footer Sidebar Relevant articles */}
                    {otherArticles.length > 0 && (
                      <div className="mt-14 space-y-6">
                        <div className="border-b pb-3 flex justify-between items-center text-left">
                          <h3 className="text-xs text-slate-500 font-black uppercase tracking-widest">More From Atelier Journal</h3>
                          <button onClick={() => navigateToTab('blogs')} className="text-[10px] text-slate-800 font-black uppercase hover:underline">View All</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                          {otherArticles.map(blog => (
                            <div 
                              key={blog.id} 
                              onClick={() => navigateToTab('blog-detail', blog.slug)}
                              className="bg-white border rounded-xl overflow-hidden hover:shadow-sm cursor-pointer transition group"
                            >
                              <div className="h-32 overflow-hidden border-b relative">
                                <img src={blog.image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102" alt="" referrerPolicy="no-referrer" />
                              </div>
                              <div className="p-4 space-y-2">
                                <span className="text-[9px] text-slate-400 font-bold block">{blog.publishedAt}</span>
                                <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-650 truncate uppercase tracking-tight">{blog.title}</h4>
                                <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{blog.excerpt}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              );
            })()}

            {/* FRONTEND VIEW - PRIVACY POLICY */}
            {currentTab === 'privacy-policy' && (
              <PrivacyPolicy onNavigate={navigateToTab} />
            )}

            {/* FRONTEND VIEW - SHIPPING POLICY */}
            {currentTab === 'shipping-policy' && (
              <ShippingPolicy onNavigate={navigateToTab} />
            )}

            {/* FRONTEND VIEW - REFUND POLICY */}
            {currentTab === 'refund-policy' && (
              <RefundPolicy onNavigate={navigateToTab} />
            )}

            {/* FRONTEND VIEW - TERMS & CONDITIONS */}
            {currentTab === 'terms-conditions' && (
              <TermsConditions onNavigate={navigateToTab} />
            )}

            {/* FRONTEND VIEW - 404 NOT FOUND FOR NONEXISTENT PAGES */}
            {!['frontend-home', 'frontend-shop', 'frontend-brands', 'frontend-subscribe', 'frontend-account', 'product-detail', 'collection-detail', 'blogs', 'blog-detail', 'privacy-policy', 'shipping-policy', 'refund-policy', 'terms-conditions', 'frontend-checkout', 'payment-razorpay-gateway', 'payment-success', 'payment-failed', 'payment-cancelled'].includes(currentTab) && !findCustomPage(currentTab) && (
              <div className="max-w-6xl mx-auto py-24 px-4 text-center space-y-6">
                <span className="text-7xl block">🔍</span>
                <div className="space-y-1.5">
                  <span className="text-[10px] bg-red-100 text-red-700 font-extrabold py-1 px-3 rounded-full uppercase tracking-widest inline-block">
                    Error 404 - Page Not Found
                  </span>
                  <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">This page does not exist</h1>
                </div>
                <p className="text-slate-500 max-w-sm mx-auto text-xs leading-relaxed">
                  We searched far and wide, but the custom page or theme layout you linked doesn't exist inside our merchant records.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => navigateToTab('frontend-home')}
                    className="bg-slate-900 hover:bg-black text-white font-black py-3 px-6 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer shadow-xs"
                  >
                    Go Back Home
                  </button>
                  <button
                    onClick={() => navigateToTab('frontend-shop')}
                    className="bg-white border hover:bg-slate-50 text-slate-700 font-extrabold py-3 px-6 rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer"
                  >
                    Explore Collection
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Global Shopping Cart slide out drawer panel */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        activeDiscounts={discounts}
        onTriggerCheckout={handleTriggerCheckout}
        products={products}
        collections={collections}
        customers={customers}
        loggedInCustomer={loggedInCustomer}
      />

      {/* Global Customer Dashboard slide out drawer panel */}
      <CustomerDrawer
        isOpen={customerDrawerOpen}
        onClose={() => setCustomerDrawerOpen(false)}
        customers={customers}
        loggedInCustomer={loggedInCustomer}
        onLogin={handleCustomerLogin}
        onLogout={handleCustomerLogout}
        onUpdateWishlist={handleUpdateWishlistAction}
        onAddToCart={handleAddToCart}
        allProducts={products}
        orders={orders}
        onAddAddress={handleAddAddress}
        onRemoveAddress={handleRemoveAddress}
        onOpenCart={() => setCartOpen(true)}
        initialTab={customerDrawerTab}
        onNavigateToPortal={(targetSlug?: string) => {
          setCustomerDrawerOpen(false);
          const sub = targetSlug || 'dashboard';
          navigateToTab(`account/${sub}`);
        }}
      />

      {/* Checkout Successful Modal */}
      {checkoutSuccessful && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl relative">
            
            <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-bold animate-bounce mt-2">
              <Check className="h-8 w-8" />
            </div>

            <h2 className="text-xl font-black text-slate-850">Checkout Successful!</h2>
            <p className="text-xs text-slate-400">Order ID: <span className="font-mono font-bold text-slate-800">{checkoutSuccessful.id}</span></p>
            
            <div className="bg-slate-50 border p-4 rounded-xl text-left space-y-1 text-xs">
              <div className="flex justify-between font-bold text-slate-700">
                <span>Shipping Method</span>
                <span>Tracked courier courier</span>
              </div>
              <div className="flex justify-between font-bold text-slate-705 pt-2 border-t mt-2">
                <span>Charged Amount</span>
                <span className="text-emerald-700">£{checkoutSuccessful.amount.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400">Your mock order was registered within our active database. Toggle to the **Admin Portal** to fulfill this order and check revenue updates!</p>

            <button
              onClick={() => {
                setCheckoutSuccessful(null);
                navigateToTab('frontend-account');
              }}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs py-3 rounded-lg cursor-pointer transition-colors"
            >
              Check My Orders History
            </button>
          </div>
        </div>
      )}

      {/* Unsaved Changes Confirmation Modal */}
      {showUnsavedModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl relative">
            <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-xl font-bold animate-pulse mt-2">
              <AlertTriangle className="h-6 w-6" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-900">You have unsaved changes.</h3>
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                You modified content, settings, layout or sections inside the current session. Your updates will be lost if you leave without saving.
              </p>
            </div>

            <div className="space-y-2 pt-2 text-xs">
              <button
                onClick={() => {
                  setAdminActionTrigger({ action: 'save', timestamp: Date.now() });
                }}
                className="w-full bg-[#05164e] hover:bg-[#092275] text-white font-black py-2.5 rounded-xl uppercase tracking-widest transition cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </button>

              <button
                onClick={() => {
                  setAdminActionTrigger({ action: 'discard', timestamp: Date.now() });
                }}
                className="w-full bg-red-50 text-red-700 hover:bg-red-100 font-extrabold py-2.5 rounded-xl uppercase tracking-widest transition cursor-pointer border border-red-150"
              >
                Discard Changes
              </button>

              <button
                onClick={() => {
                  setShowUnsavedModal(false);
                  setPendingNavAction(null);
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold py-2 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Universal Footer layout */}
      {!isAdminActive && !(devSettings.siteProtectionMode === 'password_protected' && !isStorefrontUnlocked) && !['payment-razorpay-gateway', 'payment-success', 'payment-failed', 'payment-cancelled', 'frontend-checkout'].includes(currentTab) && (
        <Footer onNavigate={navigateToTab} layoutSettings={layoutSettings} />
      )}

    </div>
  );
}
