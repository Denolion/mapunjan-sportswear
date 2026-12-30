import { FormEvent, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ExternalLink, Mail, MapPin, Minus, Phone, Plus, Search, ShieldCheck, Truck, Zap } from 'lucide-react';
import { DeliveryLocation, Product, ProductClassification, ShopSettings, formatKES } from '@/lib/types';
import { FAQ_ITEMS, productUrl } from '@/lib/site-content';
import { brandImage, categories, collectionTabs, classificationBadge, EmptyProducts, photoImage, productImage, ProductCard, savingsLabel, VisitShop } from '@/components/storefront/shared';

type Nav = (to: string) => void;

export function Home({ navigate, featured, categories: categoryList, settings, products }: { navigate: Nav; featured: Product[]; categories: typeof categories; settings: ShopSettings | null; products: Product[] }) {
  const retroCount = products.filter((p) => p.classification === 'Retro Kit').length;
  const originalCount = products.filter((p) => p.classification === 'Original Jersey').length;
  return <main>
    <section className="hero"><div className="hero-backdrop" style={{ backgroundImage: `url(${brandImage})` }} /><div className="hero-overlay" /><div className="container hero-content"><p className="eyebrow light"><span className="eyebrow-line" /> KAKAMEGA · KENYA</p><h1>WEAR YOUR TEAM.<br /><em>OWN THE GAME.</em></h1><p className="hero-copy">Original team kits and sportswear for football, basketball, rugby and athletics.</p><div className="button-row"><button className="button button-gold" onClick={() => navigate('/shop')}>Shop jerseys <ArrowRight size={16} /></button><button className="button button-outline-light" onClick={() => navigate('/order')}>Order now</button></div><div className="hero-foot"><span><ShieldCheck size={16} /> Quality team kits</span><span><Truck size={16} /> Local delivery</span><span><Zap size={16} /> Fast WhatsApp ordering</span></div></div></section>
    <section className="collection-strip">
      <div className="container">
        <div className="section-heading compact">
          <div><p className="eyebrow">Browse the collections</p><h2>Find your fit.</h2></div>
        </div>
        <div className="collection-cards">
          <button className="collection-card collection-card-all" onClick={() => navigate('/shop')}>
            <span className="collection-card-label">SHOP ALL</span>
            <span className="collection-card-count">{products.length} jerseys</span>
            <span className="collection-card-arrow"><ArrowRight size={18} /></span>
          </button>
          <button className="collection-card collection-card-retro" onClick={() => navigate('/retro-kits')}>
            <span className="collection-card-label">RETRO KITS</span>
            <span className="collection-card-count">{retroCount} jerseys</span>
            <span className="collection-card-sub">Classic kits, timeless colours</span>
            <span className="collection-card-arrow"><ArrowRight size={18} /></span>
          </button>
          <button className="collection-card collection-card-original" onClick={() => navigate('/original-jerseys')}>
            <span className="collection-card-label">ORIGINAL JERSEYS</span>
            <span className="collection-card-count">{originalCount} jerseys</span>
            <span className="collection-card-sub">Authentic. Official. The real thing.</span>
            <span className="collection-card-arrow"><ArrowRight size={18} /></span>
          </button>
        </div>
      </div>
    </section>
    <section className="category-strip"><div className="container"><div className="section-heading compact"><div><p className="eyebrow">Find your edge</p><h2>Shop by sport</h2></div><button className="text-button" onClick={() => navigate('/shop')}>View all <ArrowRight size={15} /></button></div><div className="category-grid">{categoryList.map((category) => <button className="category-card" key={category.name} onClick={() => navigate('/shop')}><span className="category-number">{category.icon}</span><span className="category-name">{category.name}</span><span className="category-note">{category.note}</span><ArrowRight size={16} /></button>)}</div></div></section>
    <section className="featured-section"><div className="container"><div className="section-heading"><div><p className="eyebrow">The latest rotation</p><h2>Featured jerseys</h2><p className="section-lede">The pieces that move fastest. Selected for the true supporters and serious players.</p></div><button className="button button-dark" onClick={() => navigate('/shop')}>Shop the collection <ArrowRight size={16} /></button></div>{featured.length ? <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}</div> : <EmptyProducts navigate={navigate} />}</div></section>
    <section className="editorial"><div className="container editorial-grid"><div className="editorial-image"><img src={photoImage} alt="Football player under stadium lights" loading="lazy" /><span className="editorial-stamp">MAPUNJAN<br /><small>SPORTSWEAR</small></span></div><div className="editorial-copy"><p className="eyebrow">The Mapunjan standard</p><h2>Gear that carries<br /><em>your colours.</em></h2><p>From the terraces to the track, we source team kits and sportswear made for people who show up for their game. Wear it with pride, play it with purpose.</p><button className="text-button" onClick={() => navigate('/about')}>Our story <ArrowRight size={15} /></button></div></div></section>
    <VisitShop settings={settings} />
  </main>;
}

export function Shop({ products, loading, navigate, search, setSearch, categories: categoryList }: { products: Product[]; loading: boolean; navigate: Nav; search: string; setSearch: (value: string) => void; categories: typeof categories }) {
  const [category, setCategory] = useState('All');
  const [classification, setClassification] = useState<'All' | ProductClassification>('All');
  let shown = products;
  if (classification !== 'All') shown = shown.filter((p) => p.classification === classification);
  if (category !== 'All') shown = shown.filter((p) => p.category === category);
  return <main className="page-main">
    <div className="container shop-top"><div><p className="eyebrow">The full rotation</p><h1>Shop jerseys.</h1><p>Find your colours, your club, your moment.</p></div><div className="shop-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jerseys, teams or seasons..." /></div></div>
    <div className="container shop-toolbar">
      <div className="filter-pills">
        {collectionTabs.map((tab) => <button key={tab.value} className={classification === tab.value ? 'active' : ''} onClick={() => setClassification(tab.value)}>{tab.label}</button>)}
        <span className="filter-divider" />
        <button className={category === 'All' ? 'active' : ''} onClick={() => setCategory('All')}>All sports</button>
        {categoryList.map((item) => <button className={category === item.name ? 'active' : ''} key={item.name} onClick={() => setCategory(item.name)}>{item.name}</button>)}
      </div>
      <span className="result-count">{shown.length} pieces</span>
    </div>
    <div className="container">{loading ? <div className="loading-state"><span className="spinner" /> Loading the collection...</div> : shown.length ? <div className="product-grid product-grid-shop">{shown.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}</div> : <EmptyProducts navigate={navigate} />}</div>
  </main>;
}

export function CollectionPage({ title, subtitle, classification, products, loading, navigate, search, setSearch }: { title: string; subtitle: string; classification: ProductClassification; products: Product[]; loading: boolean; navigate: Nav; search: string; setSearch: (value: string) => void }) {
  const [category, setCategory] = useState('All');
  const [teamSearch, setTeamSearch] = useState('');
  let shown = products.filter((p) => p.classification === classification);
  if (category !== 'All') shown = shown.filter((p) => p.category === category);
  if (teamSearch.trim()) {
    const q = teamSearch.toLowerCase();
    shown = shown.filter((p) => `${p.team_name} ${p.product_name} ${p.season}`.toLowerCase().includes(q));
  }
  return <main className="page-main">
    <div className="container shop-top"><div><p className="eyebrow">{classification}</p><h1>{title}.</h1><p>{subtitle}</p></div><div className="shop-search"><Search size={18} /><input value={teamSearch} onChange={(event) => setTeamSearch(event.target.value)} placeholder="Search by team or season..." /></div></div>
    <div className="container shop-toolbar">
      <div className="filter-pills">
        <button className="active">{title}</button>
        <span className="filter-divider" />
        <button className={category === 'All' ? 'active' : ''} onClick={() => setCategory('All')}>All sports</button>
        {categories.map((item) => <button className={category === item.name ? 'active' : ''} key={item.name} onClick={() => setCategory(item.name)}>{item.name}</button>)}
      </div>
      <span className="result-count">{shown.length} pieces</span>
    </div>
    <div className="container">{loading ? <div className="loading-state"><span className="spinner" /> Loading {title.toLowerCase()}...</div> : shown.length ? <div className="product-grid product-grid-shop">{shown.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} />)}</div> : <EmptyProducts navigate={navigate} />}</div>
  </main>;
}

export function ProductDetails({ product, products, navigate, addToCart, cartCount: count }: { product: Product; products: Product[]; navigate: Nav; addToCart: (product: Product, size: string, quantity: number) => void; cartCount: number }) {
  const [size, setSize] = useState(product.available_sizes[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(productImage(product));
  const [added, setAdded] = useState(false);
  const related = products.filter((p) => p.id !== product.id && (p.category === product.category || p.team_name === product.team_name)).slice(0, 4);
  const handleAdd = () => {
    addToCart(product, size, quantity);
    setAdded(true);
    setTimeout(() => navigate('/order'), 600);
  };
  return <main className="page-main">
    <div className="container breadcrumb"><button onClick={() => navigate('/shop')}><ChevronLeft size={15} /> Back to shop</button><span><a href="/shop" onClick={(e) => { e.preventDefault(); navigate('/shop'); }}>Shop</a> / {product.team_name}</span></div>
    <div className="container detail-grid">
      <div className="detail-gallery">
        <div className="detail-main-image"><img src={activeImage} alt={`${product.team_name} ${product.product_name}`} /></div>
        {product.product_images && product.product_images.length > 1 && <div className="thumb-row">{product.product_images.map((image) => <button className={activeImage === image.image_url ? 'active' : ''} key={image.id} onClick={() => setActiveImage(image.image_url)}><img src={image.image_url} alt="" /></button>)}</div>}
      </div>
      <div className="detail-copy">
        <p className="eyebrow">{product.category} · {product.season}{product.classification !== 'Regular' && ` · ${product.classification}`}</p>
        <p className="product-team detail-team">{product.team_name}</p>
        <h1>{product.product_name}</h1>
        <div className="detail-price"><strong>{formatKES(product.current_price)}</strong>{product.previous_price > product.current_price && <><del>{formatKES(product.previous_price)}</del>{savingsLabel(product)}</>}</div>
        <p className="detail-description">{product.description || 'An authentic Mapunjan team kit selected for comfort, movement and unmistakable team pride.'}</p>
        <div className="selection-block"><div className="selection-label"><span>Select size</span><button>Size guide <ArrowRight size={13} /></button></div><div className="size-row">{product.available_sizes.map((item) => <button key={item} className={size === item ? 'selected' : ''} onClick={() => setSize(item)}>{item}</button>)}</div></div>
        <div className="selection-block"><div className="selection-label"><span>Quantity</span></div><div className="quantity-control"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock_quantity || 20, quantity + 1))}><Plus size={15} /></button></div></div>
        <button className="button button-dark button-wide" disabled={!size || product.stock_quantity < 1 || added} onClick={handleAdd}>{added ? <><Check size={17} /> Added to cart</> : product.stock_quantity < 1 ? 'Sold out' : 'Add to cart'} {!added && <ArrowRight size={17} />}</button>
        {count > 0 && !added && <button className="text-button centered" onClick={() => navigate('/order')}>View cart ({count} items) <ArrowRight size={14} /></button>}
        <div className="trust-row"><span><Truck size={16} /> Local delivery</span><span><ShieldCheck size={16} /> Quality checked</span></div>
        <div className="trust-row"><span>Order online or on WhatsApp · Delivery in Kakamega, Kenya</span></div>
      </div>
    </div>
    {related.length > 0 && <div className="container related-section">
      <div className="section-heading compact"><div><p className="eyebrow">You may also like</p><h2>Related jerseys.</h2></div><button className="text-button" onClick={() => navigate('/shop')}>View all <ArrowRight size={15} /></button></div>
      <div className="product-grid">{related.map((p) => <ProductCard key={p.id} product={p} navigate={navigate} />)}</div>
    </div>}
  </main>;
}

export function FaqPage({ navigate }: { navigate: Nav }) {
  return <main className="page-main">
    <div className="container about-hero">
      <p className="eyebrow">Help centre</p>
      <h1>Frequently asked<br /><em>questions.</em></h1>
      <p>Everything you need to know about ordering jerseys, sizes, delivery and reaching us.</p>
    </div>
    <div className="container faq-list">
      {FAQ_ITEMS.map((item) => <div className="faq-item" key={item.q}>
        <h3>{item.q}</h3>
        <p>{item.a}</p>
      </div>)}
      <div className="faq-item">
        <h3>Still have a question?</h3>
        <p>Message us on WhatsApp and we&apos;ll be glad to help.</p>
        <button className="button button-dark" onClick={() => navigate('/contact')}>Contact us <ArrowRight size={16} /></button>
      </div>
    </div>
  </main>;
}

export function DeliveryInfoPage({ navigate, settings, locations }: { navigate: Nav; settings: ShopSettings | null; locations: DeliveryLocation[] }) {
  return <main className="page-main">
    <div className="container about-hero">
      <p className="eyebrow">Delivery &amp; ordering</p>
      <h1>Delivery<br /><em>information.</em></h1>
      <p>How ordering works and where we deliver. Prices are in Kenyan Shillings (KES).</p>
    </div>
    <div className="container faq-list">
      <div className="faq-item">
        <h3>How to order</h3>
        <p>Add the jerseys and sizes you want to your cart, then complete the order form at checkout. Your order is recorded with the shop and confirmed with you on WhatsApp ({settings?.whatsapp_number || '+254 798 777 231'}).</p>
      </div>
      <div className="faq-item">
        <h3>Delivery locations</h3>
        {locations.length > 0
          ? <p>We currently deliver to: {locations.map((l) => l.name).join(', ')}. If your area is not listed, choose &ldquo;Other / Custom Location&rdquo; at checkout and tell us where to bring your order.</p>
          : <p>Delivery is available across Kakamega and surrounding areas. Choose your location at checkout, or enter a custom location.</p>}
      </div>
      <div className="faq-item">
        <h3>Delivery time and charges</h3>
        <p>Choose your preferred delivery date and time window at checkout. The shop confirms delivery details, including any delivery charge for your area, with you on WhatsApp after you place your order.</p>
      </div>
      <div className="faq-item">
        <h3>Payment</h3>
        <p>Order and payment details are confirmed with you directly on WhatsApp when your order is confirmed. Prices shown on the site are in Kenyan Shillings (KES).</p>
      </div>
      <div className="faq-item">
        <h3>Need something custom?</h3>
        <p>Custom sports kits are arranged through WhatsApp. Message the shop with your team, colours and requirements.</p>
        <button className="button button-dark" onClick={() => navigate('/contact')}>Contact us <ArrowRight size={16} /></button>
      </div>
    </div>
  </main>;
}

export function About({ navigate }: { navigate: Nav }) { return <main className="page-main"><div className="container about-hero"><p className="eyebrow">About Mapunjan</p><h1>For the ones who<br /><em>wear the moment.</em></h1><p>MAPUNJAN SPORTS WEAR provides quality team kits and sportswear for football fans, athletes and sports enthusiasts.</p></div><div className="container about-grid"><div className="about-image"><img src={brandImage} alt="Mapunjan Sportswear brand banner" /></div><div className="about-copy"><p className="eyebrow">Our point of view</p><h2>Team spirit is<br />a daily uniform.</h2><p>We believe what you wear is part of how you show up. Whether you're backing your club, representing Kenya, or putting in the work on the track, our collection is built around that feeling.</p><p>Find your colours. Find your fit. Then take it everywhere.</p><button className="button button-dark" onClick={() => navigate('/shop')}>Explore the collection <ArrowRight size={16} /></button></div></div></main>; }

export function Contact({ settings, navigate }: { settings: ShopSettings | null; navigate: Nav }) { const maps = settings?.latitude && settings?.longitude ? `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}` : settings?.google_maps_url || '#'; return <main className="page-main"><div className="container contact-hero"><p className="eyebrow">Let's talk sportswear</p><h1>Bring your<br /><em>colours.</em></h1><p>Questions about a jersey, sizing or delivery? We're one WhatsApp message away.</p><a className="button button-gold" href={`https://wa.me/${settings?.whatsapp_number?.replace(/\D/g, '') || '254798777231'}`} target="_blank" rel="noreferrer">Message on WhatsApp <ExternalLink size={16} /></a></div><div className="container contact-grid"><div className="contact-card"><MapPin size={20} /><div><span>Visit our shop</span><strong>{settings?.shop_address || 'Kakamega, Kenya'}</strong><a href={maps} target="_blank" rel="noreferrer">Take me to the shop <ArrowRight size={14} /></a></div></div><div className="contact-card"><Phone size={20} /><div><span>Call / WhatsApp</span><strong>{settings?.whatsapp_number || '+254 798 777 231'}</strong><a href={`tel:${settings?.business_phone || settings?.whatsapp_number || '+254798777231'}`}>Get in touch <ArrowRight size={14} /></a></div></div><div className="contact-card"><Mail size={20} /><div><span>Email</span><strong>hello@mapunjan.co.ke</strong><a onClick={() => navigate('/shop')}>Browse jerseys <ArrowRight size={14} /></a></div></div></div></main>; }
