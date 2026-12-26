// This vocabulary is shared by the browser, Pages Functions and the LAN report.
// Never substitute raw hostnames, search terms or campaign names for a code.
const providers = {
  search: ['google','bing','yahoo','baidu','duckduckgo','yandex','ecosia'],
  social: ['facebook','instagram','linkedin','youtube','tiktok','x','reddit','pinterest','wechat','whatsapp'],
  ai: ['chatgpt','perplexity','claude','gemini','copilot','deepseek'],
};
const media = new Set(['social','paid_social','cpc','ppc','display','email','organic','referral',
  'affiliate','qr','video','messaging','other','unspecified']);
const tagged = new Set([...Object.values(providers).flat(),'newsletter','email','partner','qr','other']);
export const utmOptions = { sources: [...tagged], media: [...media].filter(m => m !== 'unspecified') };
const codes = new Set(['unknown','referral','unattributed']);
for (const [group, names] of Object.entries(providers)) {
  for (const name of names) codes.add(group + ':' + name);
}

export function validSource(code) {
  if (codes.has(code)) return true;
  if (typeof code !== 'string' || code.length > 48) return false;
  const parts = code.split(':');
  return parts.length === 3 && parts[0] === 'utm' && tagged.has(parts[1]) && media.has(parts[2]);
}

const domains = {
  'ai:chatgpt':['chatgpt.com','chat.openai.com'], 'ai:gemini':['gemini.google.com'],
  'ai:perplexity':['perplexity.ai'], 'ai:claude':['claude.ai'],
  'ai:copilot':['copilot.microsoft.com'], 'ai:deepseek':['chat.deepseek.com'],
  'social:facebook':['facebook.com','fb.com','fb.me'], 'social:instagram':['instagram.com'],
  'social:linkedin':['linkedin.com','lnkd.in'], 'social:youtube':['youtube.com','youtu.be'],
  'social:tiktok':['tiktok.com'], 'social:x':['twitter.com','x.com','t.co'],
  'social:reddit':['reddit.com'], 'social:pinterest':['pinterest.com','pin.it'],
  'social:whatsapp':['whatsapp.com','wa.me'], 'social:wechat':['mp.weixin.qq.com'],
  'search:bing':['bing.com'], 'search:yahoo':['search.yahoo.com'], 'search:baidu':['baidu.com'],
  'search:duckduckgo':['duckduckgo.com'], 'search:yandex':['yandex.ru','yandex.com'],
  'search:ecosia':['ecosia.org'],
};
const google = new Set(['com','com.hk','com.tw','co.jp','co.uk','com.au','co.in','co.id','com.sg',
  'ca','de','es','fr','it','nl','com.br','com.mx','ae','com.sa','com.tr','co.za','com.ng','com.pk']);

function referral(host) {
  const root = host.replace(/^www\./, '');
  if (root.startsWith('google.') && google.has(root.slice(7))) return 'search:google';
  for (const [code, hosts] of Object.entries(domains)) {
    if (hosts.some(domain => host === domain || host.endsWith('.' + domain))) return code;
  }
  return 'referral';
}

export function classifySource(url, referrer, navigation, previous) {
  let host = '';
  try {
    const from = new URL(referrer);
    if (['http:', 'https:'].includes(from.protocol)) host = from.hostname;
  } catch { /* Missing or suppressed referrer. */ }
  const internal = host === 'duopudun.com' || host === 'www.duopudun.com';
  const repeat = navigation === 'reload' || navigation === 'back_forward';
  if (repeat || internal) {
    return { source: validSource(previous) ? previous : 'unattributed', entry: false };
  }
  const params = url.searchParams;
  const source = params.get('utm_source')?.trim().toLowerCase();
  const medium = params.get('utm_medium')?.trim().toLowerCase();
  if (source || medium || params.get('utm_campaign')) {
    const name = source?.replace(/\.com$/, '') || 'other';
    const channel = tagged.has(name) ? name : 'other';
    const kind = !medium ? 'unspecified' : media.has(medium) ? medium : 'other';
    return { source: 'utm:' + channel + ':' + kind, entry: true };
  }
  return { source: host ? referral(host) : 'unknown', entry: true };
}
