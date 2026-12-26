import { modelOrder } from './models.js';
import { isAutomated } from './traffic.js';
import { contentPages, sitePages } from './pages.js';

const languages = new Set(['zh', 'zh-Hant', 'en', 'fr', 'es', 'ar', 'id']);
const productEvents = new Set(['product_view', 'spec_download', 'inquiry_click']);
const production = 'https://www.duopudun.com';

export function validEvent(data) {
  if (!data || !languages.has(data.language) || typeof data.model !== 'string') return false;
  if (Object.keys(data).some(key => !['event', 'model', 'language', 'page'].includes(key))) return false;
  const { event, model } = data;
  if (data.page !== undefined) {
    if (event === 'page_view') {
      if (!contentPages.has(data.page)) return false;
    } else if (!['inquiry_click', 'whatsapp_click'].includes(event) || !sitePages.has(data.page)) return false;
  }
  if (event === 'page_view') return model === '';
  if (event === 'whatsapp_click') return !model || modelOrder.includes(model);
  if (event === 'compare_models') {
    const models = model.split(',');
    return models.length >= 2 && models.length <= 3 && new Set(models).size === models.length
      && models.every(id => modelOrder.includes(id));
  }
  return productEvents.has(event) && modelOrder.includes(model);
}

export function sameSite(request) {
  return new URL(request.url).origin === production && request.headers.get('Origin') === production;
}

export function record(request, env, event, model, language, page) {
  if (!env.SITE_METRICS || !sameSite(request) || isAutomated(request)) return;
  const country = request.cf?.country;
  const region = /^[A-Z]{2}$/.test(country ?? '') ? country : 'XX';
  try {
    // Keep high-volume views and rare conversions in separate sampling groups.
    env.SITE_METRICS.writeDataPoint({
      indexes: [event],
      blobs: [model || 'none', region, language, ...(sitePages.has(page) ? [page] : [])],
    });
  } catch {
    // Analytics Engine writes are non-blocking and must never change mail delivery.
    console.warn('site_metrics_write_failed');
  }
}

export function recordInquiry(request, env, measurement, product) {
  if (!measurement || !languages.has(measurement.language)) return;
  if (measurement.kind !== 'sales' && measurement.kind !== 'policy') return;
  const id = product.toLowerCase();
  const model = modelOrder.includes(id) ? id : '';
  const event = measurement.kind === 'policy' ? 'policy_inquiry' : 'generate_lead';
  record(request, env, event, model, measurement.language, measurement.page);
}
