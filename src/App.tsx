import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CartItem, DeliveryLocation, OrderResult, Product, ShopSettings } from '@/lib/types';
import { addToCart as addToCartUtil, cartCount, clearCartStorage, loadCartFromStorage, removeCartItem, saveCartToStorage, updateCartQuantity } from '@/lib/cart';
import { AdminAuthProvider, useAdminAuth } from '@/lib/admin-auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminProducts } from '@/components/admin/AdminProducts';
import { AdminProductForm } from '@/components/admin/AdminProductForm';
import { AdminOrders } from '@/components/admin/AdminOrders';
import { AdminInventory } from '@/components/admin/AdminInventory';
import { AdminLocations } from '@/components/admin/AdminLocations';
import { AdminSettings } from '@/components/admin/AdminSettings';
import { SITE_NAME, SITE_URL, breadcrumbLd, organizationLd, productLd, setJsonLd, setMeta, setSeoHead, slugify, webSiteLd } from '@/lib/seo';
import { FAQ_ITEMS, pageSeo } from '@/lib/site-content';
import { brandImage, categories, Footer, Header, MaintenancePage, NotFound, productImage } from '@/components/storefront/shared';
import { About, CollectionPage, Contact, DeliveryInfoPage, FaqPage, Home, ProductDetails, Shop } from '@/components/storefront/pages';
import { OrderPage } from '@/components/storefront/OrderPage';

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<DeliveryLocation[]>([]);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);
  const navigate = (to: string) => { window.history.pushState({}, '', to); setPath(to); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Load cart from localStorage on mount
  useEffect(() => {
    setCart(loadCartFromStorage());
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    const load = async () => {
      if (!supabase) { setLoading(false); return; }
      const [productResponse, locationResponse, settingsResponse] = await Promise.all([
        supabase.from('products').select('*, product_images(*)').eq('active', true).order('featured', { ascending: false }).order('created_at', { ascending: false }),
        supabase.from('delivery_locations').select('*').eq('active', true).order('sort_order'),
        supabase.from('shop_settings').select('*').limit(1).maybeSingle(),
      ]);
      if (!productResponse.error) setProducts((productResponse.data || []) as Product[]);
      if (!locationResponse.error) setLocations((locationResponse.data || []) as DeliveryLocation[]);
      if (!settingsResponse.error && settingsResponse.data) setSettings(settingsResponse.data as ShopSettings);
      setLoading(false);
    }; load();
  }, []);

  const addToCart = (product: Product, size: string, quantity: number) => {
    setCart((current) => addToCartUtil(current, product, size, quantity));
  };

  const updateItemQty = (productId: string, size: string, quantity: number) => {
    setCart((current) => updateCartQuantity(current, productId, size, quantity));
  };

  const removeItem = (productId: string, size: string) => {
    setCart((current) => removeCartItem(current, productId, size));
  };

  const clearCart = () => {
    setCart([]);
    clearCartStorage();
  };

  const filtered = useMemo(() => products.filter((product) => `${product.team_name} ${product.product_name} ${product.season} ${product.category} ${product.classification}`.toLowerCase().includes(search.toLowerCase())), [products, search]);
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const productPathMatch = path.startsWith('/product/') || path.startsWith('/products/') ? path.split('/')[2] : undefined;
  const routeProduct = productPathMatch
    ? products.find((product) => product.id === productPathMatch)
    || products.find((product) => slugify(`${product.team_name}-${product.product_name}`) === productPathMatch)
    : undefined;
  const showAdmin = path.startsWith('/admin');

  // Page-level SEO: title, meta description, canonical URL, robots and JSON-LD
  useEffect(() => {
    setJsonLd('ld-page', null);
    setJsonLd('ld-breadcrumb', null);
    if (path.startsWith('/admin')) {
      setSeoHead({ title: `Admin | ${SITE_NAME}`, description: 'Mapunjan Sportswear administration.', canonicalPath: '/admin' });
      setMeta('name', 'robots', 'noindex, nofollow');
      return;
    }
    if (routeProduct) {
      const canonicalPath = `/products/${slugify(`${routeProduct.team_name}-${routeProduct.product_name}`)}`;
      const name = `${routeProduct.team_name} ${routeProduct.product_name}`;
      const description = routeProduct.description?.trim()
        ? routeProduct.description
        : `${name} — ${routeProduct.season} ${routeProduct.jersey_type} jersey. Sizes ${routeProduct.available_sizes.join(', ')}. Available at MAPUNJAN SPORTS WEAR with delivery in Kenya.`;
      setSeoHead({ title: `${name} | ${SITE_NAME}`, description, canonicalPath, ogType: 'product', ogImage: productImage(routeProduct) });
      setMeta('name', 'robots', 'index, follow');
      setJsonLd('ld-page', productLd({
        name,
        description,
        imageUrl: productImage(routeProduct),
        price: Number(routeProduct.current_price),
        currency: 'KES',
        inStock: routeProduct.stock_quantity > 0,
        url: `${SITE_URL}${canonicalPath}`,
        brand: SITE_NAME,
        sku: routeProduct.id,
      }));
      setJsonLd('ld-breadcrumb', breadcrumbLd([
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        { name, path: canonicalPath },
      ]));
      return;
    }
    const seo = pageSeo[path];
    if (seo) {
      setSeoHead({ title: seo.title, description: seo.description, canonicalPath: seo.path, ogImage: path === '/' ? `${SITE_URL}/images/branding/WhatsApp_Image_2026-10-09_at_00.05.46_(1).jpeg` : undefined });
      setMeta('name', 'robots', 'index, follow');
      if (path === '/') {
        setJsonLd('ld-org', organizationLd());
        setJsonLd('ld-website', webSiteLd());
      }
      if (path === '/faq') {
        setJsonLd('ld-page', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ_ITEMS.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
        });
      }
      setJsonLd('ld-breadcrumb', breadcrumbLd([
        { name: 'Home', path: '/' },
        ...(path !== '/' ? [{ name: seo.title.split('|')[0].trim(), path: seo.path }] : []),
      ]));
    } else {
      setSeoHead({ title: `Page not found | ${SITE_NAME}`, description: 'The page you are looking for does not exist.', canonicalPath: path });
      setMeta('name', 'robots', 'noindex, nofollow');
    }
  }, [path, products, routeProduct]);

  if (showAdmin) return <AdminApp navigate={navigate} />;

  // Maintenance mode check — admin routes are handled above, so this only affects public pages
  if (settings?.maintenance_mode) {
    return <MaintenancePage settings={settings} navigate={navigate} />;
  }

  return <div className="site-shell">
    <Header navigate={navigate} cartCount={cartCount(cart)} searchOpen={searchOpen} setSearchOpen={setSearchOpen} search={search} setSearch={setSearch} />
    {path === '/' && <Home navigate={navigate} featured={featured} categories={categories} settings={settings} products={products} />}
    {path === '/shop' && <Shop products={filtered} loading={loading} navigate={navigate} search={search} setSearch={setSearch} categories={categories} />}
    {path === '/retro-kits' && <CollectionPage title="Retro Kits" subtitle="Classic kits, timeless colours." classification="Retro Kit" products={products} loading={loading} navigate={navigate} search={search} setSearch={setSearch} />}
    {path === '/original-jerseys' && <CollectionPage title="Original Jerseys" subtitle="Authentic. Official. The real thing." classification="Original Jersey" products={products} loading={loading} navigate={navigate} search={search} setSearch={setSearch} />}
    {routeProduct && <ProductDetails product={routeProduct} products={products} navigate={navigate} addToCart={addToCart} cartCount={cartCount(cart)} />}
    {path === '/order' && <OrderPage cart={cart} setCart={setCart} updateItemQty={updateItemQty} removeItem={removeItem} clearCart={clearCart} locations={locations} settings={settings} setOrderResult={setOrderResult} orderResult={orderResult} navigate={navigate} />}
    {path === '/about' && <About navigate={navigate} />}
    {path === '/contact' && <Contact settings={settings} navigate={navigate} />}
    {path === '/faq' && <FaqPage navigate={navigate} />}
    {path === '/delivery-information' && <DeliveryInfoPage navigate={navigate} settings={settings} locations={locations} />}
    {!routeProduct && !['/', '/shop', '/retro-kits', '/original-jerseys', '/order', '/about', '/contact', '/faq', '/delivery-information'].includes(path) && <NotFound navigate={navigate} />}
    <Footer navigate={navigate} settings={settings} />
  </div>;
}

function AdminApp({ navigate }: { navigate: (to: string) => void }) {
  return (
    <AdminAuthProvider>
      <AdminRoutes navigate={navigate} />
    </AdminAuthProvider>
  );
}

function AdminRoutes({ navigate }: { navigate: (to: string) => void }) {
  const { session, loading, isAdmin } = useAdminAuth();
  const path = window.location.pathname;
  const isLogin = path === '/admin/login';

  useEffect(() => {
    if (!loading && !session && !isLogin) {
      navigate('/admin/login');
    }
  }, [loading, session, isLogin, navigate]);

  if (isLogin) {
    return <AdminLogin navigate={navigate} />;
  }

  if (loading) {
    return <div className="admin-shell"><main className="admin-main"><div className="admin-page-loader"><span className="admin-spinner" /></div></main></div>;
  }

  if (!session) {
    return <AdminLogin navigate={navigate} />;
  }

  if (!isAdmin) {
    return (
      <div className="admin-access-denied">
        <ShieldCheck size={36} />
        <h1>Access denied</h1>
        <p>Your account does not have administrator access. Contact the shop owner to be added as an administrator.</p>
        <button className="admin-btn admin-btn-dark" onClick={async () => { await supabase?.auth.signOut(); navigate('/admin/login'); }}>Back to sign in</button>
      </div>
    );
  }

  let activeKey = 'dashboard';
  if (path === '/admin/products' || (path.startsWith('/admin/products/') && !path.endsWith('/new') && !path.endsWith('/duplicate'))) activeKey = 'products';
  if (path === '/admin/products/new') activeKey = 'add-product';
  if (path === '/admin/orders') activeKey = 'orders';
  if (path === '/admin/inventory') activeKey = 'inventory';
  if (path === '/admin/delivery-locations') activeKey = 'locations';
  if (path === '/admin/settings') activeKey = 'settings';

  let content: ReactNode = null;
  if (path === '/admin') content = <AdminDashboard navigate={navigate} />;
  else if (path === '/admin/products') content = <AdminProducts navigate={navigate} />;
  else if (path === '/admin/products/new') content = <AdminProductForm navigate={navigate} />;
  else if (path.startsWith('/admin/products/') && path.endsWith('/edit')) {
    const editId = path.split('/')[3];
    content = <AdminProductForm productId={editId} navigate={navigate} />;
  }
  else if (path.startsWith('/admin/products/') && path.endsWith('/duplicate')) {
    const sourceId = path.split('/')[3];
    content = <AdminProductForm sourceProductId={sourceId} navigate={navigate} />;
  }
  else if (path === '/admin/orders') content = <AdminOrders />;
  else if (path === '/admin/inventory') content = <AdminInventory />;
  else if (path === '/admin/delivery-locations') content = <AdminLocations />;
  else if (path === '/admin/settings') content = <AdminSettings />;

  return (
    <AdminShell activeKey={activeKey} navigate={navigate}>
      {content}
    </AdminShell>
  );
}

function AdminLogin({ navigate }: { navigate: (to: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { session, isAdmin } = useAdminAuth();

  useEffect(() => {
    if (session && isAdmin) navigate('/admin');
  }, [session, isAdmin, navigate]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) { setError('Connect Supabase before signing in.'); return; }
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) { setError('Those sign-in details could not be verified.'); return; }
  };

  return (
    <div className="admin-login">
      <div className="admin-login-art" style={{ backgroundImage: `url(${brandImage})` }} />
      <div className="admin-login-panel">
        <button className="brand-mark" onClick={() => navigate('/')}><span className="brand-word">MAPUNJAN</span><span className="brand-sub">SPORTSWEAR</span></button>
        <div>
          <p className="eyebrow">Staff access</p>
          <h1>Welcome back.</h1>
          <p className="muted">Sign in to manage your collection and orders.</p>
        </div>
        <form onSubmit={login}>
          <label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" /></label>
          {error && <div className="form-error">{error}</div>}
          <button className="button button-dark button-wide">Sign in <ArrowRight size={16} /></button>
        </form>
        <button className="text-button" onClick={() => navigate('/')}>Back to storefront <ArrowRight size={14} /></button>
      </div>
    </div>
  );
}

export default App;
