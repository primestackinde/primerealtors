import { handleArticleMeta, handleLegacyBlog } from './lib/articleMetaHandler.js'
import { handleInstagramFeed } from './lib/instagramFeedHandler.js'
import { handleRouteStatus } from './lib/routeStatusHandler.js'
import { handleSitemap } from './lib/sitemapHandler.js'

/**
 * Single Netlify Edge Function for the whole site (`path = "/*"` in
 * netlify.toml), dispatching by URL. One entry point keeps the order of
 * operations explicit instead of relying on how multiple edge functions
 * would be chained:
 *
 *   /sitemap.xml      → dynamic sitemap (published articles + static pages)
 *   /news-update/...  → 301 to the canonical /blog/... URL
 *   /blog/...         → SEO head injection or real 404 for the article
 *   everything else   → per-route meta, /admin noindex, real 404 for unknown
 *
 * Handlers only *add* metadata or status codes; the document itself always
 * comes from `context.next()` (the SPA + the `/*` rewrite), so what a browser
 * executes is exactly what `npm run build` produced.
 */
const FILE_LIKE = /\.[a-z0-9]+$/i

export default async function handler(request, context) {
  const { pathname } = new URL(request.url)

  if (pathname === '/api/instagram') return handleInstagramFeed(request)

  if (pathname === '/sitemap.xml') return handleSitemap(request, context)

  if (pathname.startsWith('/assets/') || FILE_LIKE.test(pathname)) {
    return context.next()
  }

  if (pathname === '/news-update' || pathname.startsWith('/news-update/')) {
    return handleLegacyBlog(request)
  }

  if (pathname.startsWith('/blog/')) {
    // `/blog/` (trailing slash, no slug) is the article index page.
    if (!pathname.slice('/blog/'.length)) return context.next()
    return handleArticleMeta(request, context)
  }

  return handleRouteStatus(request, context)
}
