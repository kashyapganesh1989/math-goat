// Online version, on Cloudflare: the game's files are served from public/, and this answers /api/ with a D1 database.
import { api } from './api.js';
export default {
  fetch: (request, env) => {
    const { protocol, hostname, pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(hostname)) return new Response('{"error":"Use https."}', { status: 403, headers: { 'content-type': 'application/json' } });
    return api(request, env.DB, request.headers.get('cf-connecting-ip') ?? 'unknown', env.ADMIN_KEY);
  },
};
