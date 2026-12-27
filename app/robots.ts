import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/i18n';

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent', 'MistralAI-User', 'CCBot'];

export default function robots(): MetadataRoute.Robots {
  return {
    // Open to search engines and to AI search/assistant crawlers (ChatGPT, Claude, Perplexity, Gemini…), same private paths blocked.
    rules: ['*', ...AI_BOTS].map((userAgent) => ({ userAgent, allow: '/', disallow: ['/api/relay', '/api/t', '/status', '/cp', '/go/'] })),
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
