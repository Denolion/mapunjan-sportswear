import { SITE_NAME, slugify } from '@/lib/seo';
import { Product } from '@/lib/types';

export const productUrl = (product: Product) => `/products/${slugify(`${product.team_name}-${product.product_name}`)}`;

export const FAQ_ITEMS = [
  { q: 'How do I order a football jersey?', a: 'Browse the shop, open a jersey, select your size and quantity, then add it to your cart. Complete the order form at checkout and your order is confirmed with the shop on WhatsApp.' },
  { q: 'What sizes are available?', a: 'Each jersey lists its available sizes on the product page. Select from the size options shown — availability varies per product.' },
  { q: 'How do I find available football teams?', a: 'Open the Shop All page to browse every available jersey, or use the search bar to look up a team by name. Retro Kits and Original Jerseys collections are also available.' },
  { q: 'How do I place a custom sports kit order?', a: 'Custom orders are arranged through WhatsApp. Message the shop with your requirements and the team will discuss the options with you.' },
  { q: 'What delivery locations are supported?', a: 'Delivery is available across Kakamega and surrounding areas. Choose your delivery location from the list at checkout, or enter a custom location if yours is not listed. See the delivery information page for details.' },
  { q: 'How can I contact MAPUNJAN SPORTS WEAR?', a: 'The fastest way is WhatsApp at +254 798 777 231. You can also use the contact page for more options.' },
];

export const pageSeo: Record<string, { title: string; description: string; path: string }> = {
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
