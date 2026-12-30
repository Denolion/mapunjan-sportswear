export const SITE_URL = 'https://mapunjan-sportswear.vercel.app';
export const SITE_NAME = 'MAPUNJAN SPORTS WEAR';
export const SITE_TAGLINE = 'QUALITY SPORTSWEAR. BOLD PERFORMANCE.';
export const CURRENCY = 'KES';

const SITE_URL_TRIMMED = SITE_URL.replace(/\/$/, '');

export function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function setSeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImage,
}: {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'product';
  ogImage?: string;
}) {
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('name', 'robots', 'index, follow');

  const canonicalUrl = `${SITE_URL_TRIMMED}${canonicalPath}`;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);

  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:type', ogType);
  setMeta('property', 'og:site_name', SITE_NAME);
  if (ogImage) setMeta('property', 'og:image', ogImage);

  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  if (ogImage) setMeta('name', 'twitter:image', ogImage);
}

type Json = { [key: string]: Json } | Json[] | string | number | boolean | null;

export function setJsonLd(id: string, data: unknown) {
  const existing = document.getElementById(id);
  if (existing) existing.remove();
  if (!data || typeof data !== 'object') return;
  const script = document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

export function breadcrumbLd(items: { name: string; path: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL_TRIMMED}${item.path}`,
    })),
  };
}

export function organizationLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL_TRIMMED}/`,
    slogan: SITE_TAGLINE,
    areaServed: 'Kenya',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      url: `${SITE_URL_TRIMMED}/contact`,
    },
  };
}

export function webSiteLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL_TRIMMED}/`,
  };
}

export function productLd(product: {
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  currency: string;
  inStock: boolean;
  url: string;
  brand?: string;
  sku?: string;
}): Json {
  const data: Json = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    offers: {
      '@type': 'Offer',
      url: product.url,
      priceCurrency: product.currency,
      price: product.price.toFixed(2),
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };
  if (product.brand) {
    (data as Record<string, Json>).brand = { '@type': 'Brand', name: product.brand };
  }
  if (product.sku) {
    (data as Record<string, Json>).sku = product.sku;
  }
  return data;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
