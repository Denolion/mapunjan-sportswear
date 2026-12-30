import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronLeft, CircleUserRound, Clock3, ExternalLink, Facebook, Instagram, Mail, MapPin, Menu, Minus, Package, Phone, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Trash2, Truck, Wrench, X, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CartItem, Category, DeliveryLocation, getSavings, OrderResult, Product, ProductClassification, ShopSettings, formatKES } from '@/lib/types';
import { addToCart as addToCartUtil, cartCount, cartTotal, clearCartStorage, loadCartFromStorage, removeCartItem, saveCartToStorage, updateCartQuantity } from '@/lib/cart';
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

const brandImage = '/images/branding/WhatsApp_Image_2026-10-09_at_00.05.46_(1).jpeg';
const photoImage = 'https://images.pexels.com/photos/36737326/pexels-photo-36737326.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const categories: { name: Category; note: string; icon: string }[] = [
  { name: 'Football', note: 'Match-ready essentials', icon: '01' },
  { name: 'Basketball', note: 'Built for the court', icon: '02' },
  { name: 'Rugby', note: 'Made for the clash', icon: '03' },
  { name: 'Athletics', note: 'Move without limits', icon: '04' },
  { name: 'Other', note: 'The national edit', icon: '05' },
];

const collectionTabs: { label: string; value: 'All' | ProductClassification }[] = [
  { label: 'Shop All', value: 'All' },
  { label: 'Retro Kits', value: 'Retro Kit' },
  { label: 'Original Jerseys', value: 'Original Jersey' },
];

const productUrl = (product: Product) => `/products/${slugify(`${product.team_name}-${product.product_name}`)}`;

const FAQ_ITEMS = [
  { q: 'How do I order a football jersey?', a: 'Browse the shop, open a jersey, select your size and quantity, then add it to your cart. Complete the order form at checkout and your order is confirmed with the shop on WhatsApp.' },
  { q: 'What sizes are available?', a: 'Each jersey lists its available sizes on the product page. Select from the size options shown — availability varies per product.' },
  { q: 'How do I find available football teams?', a: 'Open the Shop All page to browse every available jersey, or use the search bar to look up a team by name. Retro Kits and Original Jerseys collections are also available.' },
  { q: 'How do I place a custom sports kit order?', a: 'Custom orders are arranged through WhatsApp. Message the shop with your requirements and the team will discuss the options with you.' },
  { q: 'What delivery locations are supported?', a: 'Delivery is available across Kakamega and surrounding areas. Choose your delivery location from the list at checkout, or enter a custom location if yours is not listed. See the delivery information page for details.' },
  { q: 'How can I contact MAPUNJAN SPORTS WEAR?', a: 'The fastest way is WhatsApp at +254 798 777 231. You can also use the contact page for more options.' },
];

const pageSeo: Record<string, { title: string; description: string; path: string }> = {
  '/': { title: `${SITE_NAME} | Football Jerseys, Sports Kits & Training Wear in Kenya`, description: 'Shop football jerseys, sports kits and training wear at MAPUNJAN SPORTS WEAR. Explore available designs, sizes and ordering options.', path: '/' },
  '/shop': { title: `Shop All Jerseys | ${SITE_NAME}`, description: 'Browse the full collection of football, basketball, rugby and athletics jerseys available at MAPUNJAN SPORTS WEAR in Kenya. Prices in KES.', path: '/shop' },
  '/retro-kits': { title: 'Retro Kits | Classic Football Jerseys in Kenya', description: 'Browse retro kits and classic football jerseys available at MAPUNJAN SPORTS WEAR. Order online with delivery in Kakamega, Kenya.', path: '/retro-kits' },
  '/original-jerseys': { title: 'Original Jerseys | Official Team Jerseys in Kenya', description: 'Shop original jerseys and official team kits at MAPUNJAN SPORTS WEAR. Authentic jerseys with delivery across Kakamega, Kenya.', path: '/original-jerseys' },
  '/order': { title: `Place Your Order | ${SITE_NAME}`, description: 'Complete your jersey order. Choose sizes, delivery location and time — confirmed with the shop on WhatsApp.', path: '/order' },
  '/about': { title: `About Us | ${SITE_NAME}`, description: 'Learn about MAPUNJAN SPORTS WEAR — quality team kits and sportswear for football, basketball, rugby and athletics in Kenya.', path: '/about' },
  '/contact': { title: `Contact Us | ${SITE_NAME}`, description: 'Contact MAPUNJAN SPORTS WEAR on WhatsApp for jersey orders, sizing help and delivery questions in Kenya.', path: '/contact' },
  '/faq': { title: `Frequently Asked Questions | ${SITE_NAME}`, description: 'Answers about ordering jerseys, available sizes, delivery locations and contacting MAPUNJAN SPORTS WEAR in Kenya.', path: '/faq' },
  '/delivery-information': { title: `Delivery Information | ${SITE_NAME}`, description: 'Delivery locations and ordering information for MAPUNJAN SPORTS WEAR customers in Kakamega, Kenya.', path: '/delivery-information' },
};

function savingsLabel(product: Product) { const saving = getSavings(product); return saving ? <span className="badge badge-gold">SAVE {saving}%</span> : null; }
function productImage(product: Product) { return product.product_images?.find((image) => image.is_primary)?.image_url || product.product_images?.[0]?.image_url || brandImage; }
function classificationBadge(product: Product) {
  if (product.classification === 'Retro Kit') return <span className="badge badge-retro">RETRO KIT</span>;
  if (product.classification === 'Original Jersey') return <span className="badge badge-original">ORIGINAL</span>;
  return null;
}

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
