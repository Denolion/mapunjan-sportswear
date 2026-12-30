import { useState } from 'react';
import { ArrowRight, ExternalLink, Facebook, Instagram, Menu, Package, Phone, Search, ShoppingBag, Sparkles, Wrench, X } from 'lucide-react';
import { Category, Product, ProductClassification, ShopSettings, formatKES, getSavings } from '@/lib/types';
import { productUrl } from '@/lib/site-content';

export const brandImage = '/images/branding/WhatsApp_Image_2026-10-09_at_00.05.46_(1).jpeg';
export const photoImage = 'https://images.pexels.com/photos/36737326/pexels-photo-36737326.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export type CategoryList = { name: Category; note: string; icon: string }[];

export const categories: CategoryList = [
  { name: 'Football', note: 'Match-ready essentials', icon: '01' },
  { name: 'Basketball', note: 'Built for the court', icon: '02' },
  { name: 'Rugby', note: 'Made for the clash', icon: '03' },
  { name: 'Athletics', note: 'Move without limits', icon: '04' },
  { name: 'Other', note: 'The national edit', icon: '05' },
];

export const collectionTabs: { label: string; value: 'All' | ProductClassification }[] = [
  { label: 'Shop All', value: 'All' },
  { label: 'Retro Kits', value: 'Retro Kit' },
  { label: 'Original Jerseys', value: 'Original Jersey' },
];

export function savingsLabel(product: Product) { const saving = getSavings(product); return saving ? <span className="badge badge-gold">SAVE {saving}%</span> : null; }
export function productImage(product: Product) { return product.product_images?.find((image) => image.is_primary)?.image_url || product.product_images?.[0]?.image_url || brandImage; }
export function classificationBadge(product: Product) {
  if (product.classification === 'Retro Kit') return <span className="badge badge-retro">RETRO KIT</span>;
  if (product.classification === 'Original Jersey') return <span className="badge badge-original">ORIGINAL</span>;
  return null;
}

export function Header({ navigate, cartCount: count, searchOpen, setSearchOpen, search, setSearch }: { navigate: (to: string) => void; cartCount: number; searchOpen: boolean; setSearchOpen: (value: boolean) => void; search: string; setSearch: (value: string) => void }) {
  const [menu, setMenu] = useState(false);
  return <header className="site-header"><div className="container header-inner">
    <button className="brand-mark" onClick={() => navigate('/')} aria-label="Mapunjan home"><span className="brand-word">MAPUNJAN</span><span className="brand-sub">SPORTSWEAR</span></button>
    <nav className={menu ? 'main-nav is-open' : 'main-nav'}>
      <button onClick={() => { navigate('/'); setMenu(false); }}>Home</button>
      <button onClick={() => { navigate('/shop'); setMenu(false); }}>Shop All</button>
      <button onClick={() => { navigate('/retro-kits'); setMenu(false); }}>Retro Kits</button>
      <button onClick={() => { navigate('/original-jerseys'); setMenu(false); }}>Original Jerseys</button>
      <button onClick={() => { navigate('/about'); setMenu(false); }}>About</button>
      <button onClick={() => { navigate('/contact'); setMenu(false); }}>Contact</button>
    </nav>
    <div className="header-actions"><button className="icon-button" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={19} /></button><button className="cart-button" onClick={() => navigate('/order')}><ShoppingBag size={18} /><span>Order</span>{count > 0 && <b>{count}</b>}</button><button className="menu-toggle" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X size={21} /> : <Menu size={21} />}</button></div>
  </div>{searchOpen && <div className="search-drawer"><div className="container search-inner"><Search size={18} /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && navigate('/shop')} placeholder="Search jerseys, teams or seasons..." /><button onClick={() => { setSearch(''); setSearchOpen(false); }}><X size={17} /></button></div></div>}</header>;
}

export function ProductCard({ product, navigate }: { product: Product; navigate: (to: string) => void }) { return <article className="product-card"><button className="product-image" onClick={() => navigate(productUrl(product))}><img src={productImage(product)} alt={`${product.team_name} ${product.product_name} — ${product.season} ${product.jersey_type} jersey`} loading="lazy" />{savingsLabel(product)}{classificationBadge(product)}{product.stock_quantity < 1 && <span className="badge badge-dark">Sold out</span>}</button><div className="product-info"><div><p className="product-team">{product.team_name}</p><h3>{product.product_name}</h3></div><span className="product-arrow"><ArrowRight size={17} /></span><div className="product-meta"><span>{product.season} · {product.jersey_type}</span><span className="price">{formatKES(product.current_price)}{product.previous_price > product.current_price && <del>{formatKES(product.previous_price)}</del>}</span></div></div></article>; }
export function EmptyProducts({ navigate }: { navigate: (to: string) => void }) { return <div className="empty-state"><Package size={28} /><h3>The collection is loading.</h3><p>Check back shortly for the latest Mapunjan drops.</p><button className="button button-dark" onClick={() => navigate('/contact')}>Contact us</button></div>; }

export function MaintenancePage({ settings, navigate }: { settings: ShopSettings; navigate: (to: string) => void }) {
  const whatsappNumber = settings.whatsapp_number?.replace(/\D/g, '') || '254798777231';
  return (
    <main className="page-main maintenance-page">
      <div className="maintenance-container">
        <button className="brand-mark maintenance-brand" onClick={() => navigate('/')}>
          <span className="brand-word">MAPUNJAN</span>
          <span className="brand-sub">SPORTSWEAR</span>
        </button>
        <div className="maintenance-icon"><Wrench size={36} /></div>
        <h1>WE'LL BE BACK SOON</h1>
        <p className="maintenance-message">
          {settings.maintenance_message || 'MAPUNJAN SPORTS WEAR is currently undergoing scheduled maintenance. We\'re working to improve your shopping experience.'}
        </p>
        <p className="maintenance-help">Need assistance? Contact us on WhatsApp.</p>
        <a className="button button-gold" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
          <Phone size={16} /> Contact us on WhatsApp <ExternalLink size={15} />
        </a>
        <button className="text-button centered maintenance-admin-link" onClick={() => navigate('/admin/login')}>
          Admin login <ArrowRight size={14} />
        </button>
      </div>
    </main>
  );
}

export function VisitShop({ settings }: { settings: ShopSettings | null }) { const maps = settings?.latitude && settings?.longitude ? `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}` : settings?.google_maps_url || '#'; return <section className="visit-shop"><div className="container visit-inner"><div><p className="eyebrow light">Come through</p><h2>Visit our shop.</h2><p>{settings?.shop_address || 'Kakamega, Kenya'} · Find your next favourite kit in person.</p></div><a className="button button-outline-light" href={maps} target="_blank" rel="noreferrer">Take me to the shop <ExternalLink size={15} /></a></div></section>; }
export function Footer({ navigate, settings }: { navigate: (to: string) => void; settings: ShopSettings | null }) { return <footer><div className="container footer-grid"><div><button className="brand-mark footer-brand" onClick={() => navigate('/')}><span className="brand-word">MAPUNJAN</span><span className="brand-sub">SPORTSWEAR</span></button><p>Original team kits<br />& sportswear.</p><div className="social-row"><a href={`https://wa.me/${settings?.whatsapp_number?.replace(/\D/g, '') || '254798777231'}`} target="_blank" rel="noreferrer"><Phone size={16} /></a><a href="#"><Instagram size={16} /></a><a href="#"><Facebook size={16} /></a></div></div><div><h4>Shop</h4><button onClick={() => navigate('/shop')}>Shop All</button><button onClick={() => navigate('/retro-kits')}>Retro Kits</button><button onClick={() => navigate('/original-jerseys')}>Original Jerseys</button></div><div><h4>Explore</h4><button onClick={() => navigate('/about')}>About us</button><button onClick={() => navigate('/contact')}>Contact</button><button onClick={() => navigate('/faq')}>FAQ</button><button onClick={() => navigate('/delivery-information')}>Delivery information</button></div><div><h4>Contact</h4><p>{settings?.shop_address || 'Kakamega, Kenya'}</p><p>{settings?.whatsapp_number || '+254 798 777 231'}</p><button className="text-button footer-link" onClick={() => navigate('/contact')}>Get directions <ArrowRight size={14} /></button></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Mapunjan Sportswear</span><span>Original team kits & sportswear</span><button onClick={() => navigate('/admin/login')}>Admin</button></div></footer>; }
export function NotFound({ navigate }: { navigate: (to: string) => void }) { return <main className="page-main"><div className="empty-state not-found"><Sparkles size={30} /><h1>That page moved.</h1><p>Let's get you back to the collection.</p><button className="button button-dark" onClick={() => navigate('/')}>Back home</button></div></main>; }
