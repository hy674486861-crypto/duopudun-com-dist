import { modelOrder } from './models.js';

// Only locale-independent public routes, never raw URLs or user-supplied query strings.
export const contentPages = new Set([
  '/', '/products/', '/about/', '/contact/', '/blog/',
  '/blog/how-to-choose-a-home-energy-storage-system/',
  '/privacy-policy/', '/shipping-policy/', '/warranty-policy/',
  '/return-refund-policy/', '/terms-of-service/',
]);
export const sitePages = new Set([...contentPages, ...modelOrder.map(id => '/products/' + id + '/')]);
