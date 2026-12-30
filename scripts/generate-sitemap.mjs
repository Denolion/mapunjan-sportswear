/**
 * Generates public/sitemap.xml at build time using the live Supabase product list.
 * Runs before `vite build` (see package.json). Falls back to static pages only
 * if Supabase is unreachable, so the build never fails.
 */
import { createClient } from '@supabase/supabase-js';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SITE_URL = 'https://mapunjan-sportswear.vercel.app';

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const staticPages = [
    { path: '/', priority: '1.0' },
    { path: '/shop', priority: '0.9' },
    { path: '/retro-kits', priority: '0.8' },
    { path: '/original-jerseys', priority: '0.8' },
    { path: '/order', priority: '0.6' },
    { path: '/about', priority: '0.5' },
    { path: '/contact', priority: '0.5' },
    { path: '/faq', priority: '0.5' },
    { path: '/delivery-information', priority: '0.5' },
  ];

  let productUrls = '';
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (url && key) {
    try {
      const supabase = createClient(url, key);
      const { data, error } = await supabase
        .from('products')
        .select('id, team_name, product_name, updated_at')
        .eq('active', true);
      if (!error && data) {
        productUrls = data
          .map((p) => {
            const slug = slugify(`${p.team_name}-${p.product_name}`);
            const lastmod = (p.updated_at || today).slice(0, 10);
            return `  <url><loc>${SITE_URL}/products/${slug}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`;
          })
          .join('\n');
      }
    } catch {
      // fall through with static pages only
    }
  }

  const staticUrls = staticPages
    .map((p) => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${p.priority}</priority></url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls}
${productUrls}
</urlset>
`;

  writeFileSync(resolve(process.cwd(), 'public/sitemap.xml'), xml);
  console.log(`sitemap.xml generated with ${staticPages.length} static pages${productUrls ? ' + products' : ' (no products fetched)'}`);
}

main();
