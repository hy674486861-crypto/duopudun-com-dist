import { readJson } from '../_lib/read-json.js';
import { record, sameSite, validEvent } from '../_lib/metrics.js';

function empty(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  if (!sameSite(request)) return empty(403);
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return empty(415);
  let data;
  try {
    data = await readJson(request, 256);
  } catch (error) {
    return empty(error instanceof RangeError ? 413 : 400);
  }
  if (!validEvent(data)) return empty(400);
  const model = data.event === 'compare_models' ? data.model.split(',').sort().join(',') : data.model;
  record(request, env, data.event, model, data.language, data.page, data.source, data.entry);
  return empty(204);
}
