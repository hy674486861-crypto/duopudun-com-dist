// Shared by the browser and Pages Functions. Match explicit crawler identities,
// not whole browsers, networks, countries or ordinary messaging app webviews.
const crawler = /\b(?:Googlebot(?:-[a-z]+)?|GoogleOther|Google-InspectionTool|AdsBot-Google|bingbot|BingPreview|Baiduspider|YandexBot|DuckDuckBot|Applebot|PetalBot|AhrefsBot|SemrushBot|MJ12bot|GPTBot|OAI-SearchBot|ClaudeBot|Claude-SearchBot|PerplexityBot|facebookexternalhit|meta-externalagent|Twitterbot|LinkedInBot|TelegramBot|Slackbot(?:-LinkExpanding)?|Discordbot|Chrome-Lighthouse)\b/i;

export function isCrawler(agent) {
  return crawler.test(agent || '');
}

export function isAutomated(request) {
  return request.cf?.botManagement?.verifiedBot === true ||
    isCrawler(request.headers.get('User-Agent')) ||
    /\b(?:prefetch|prerender)\b/i.test(request.headers.get('Sec-Purpose') || request.headers.get('Purpose') || '');
}
