import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

/**
 * Dev-only: mount the real Netlify edge handler for `/api/instagram` so the
 * Our Presence gallery works under `npm run dev` without netlify-cli.
 *
 * The handler reads INSTAGRAM_ACCOUNT_ID / INSTAGRAM_ACCESS_TOKEN from the
 * environment (loaded from `.env.local`, which is git-ignored) and fetches
 * from graph.facebook.com exactly as it does in production. Without those
 * variables it answers 503 with `code: "not-connected"`, which the UI renders
 * as the honest "not connected yet" state — no mock data is ever served.
 *
 * This middleware never runs in the production bundle.
 */
function instagramFeedDevMiddleware() {
  let handlerPromise = null

  const loadHandler = () => {
    if (!handlerPromise) {
      handlerPromise = import('./netlify/edge-functions/lib/instagramFeedHandler.js')
        .then((module) => module.handleInstagramFeed)
        .catch(() => null)
    }
    return handlerPromise
  }

  return {
    name: 'prime-realtors:instagram-feed-dev',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = (request.url || '').split('?')[0]
        if (pathname !== '/api/instagram' && pathname !== '/api/instagram/') {
          next()
          return
        }
        const url = new URL(request.url, 'http://localhost')
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          response.statusCode = 405
          response.setHeader('content-type', 'application/json; charset=utf-8')
          response.end(JSON.stringify({ ok: false, code: 'invalid', error: 'Method not allowed.' }))
          return
        }

        loadHandler()
          .then(async (handleInstagramFeed) => {
            if (!handleInstagramFeed) {
              throw new Error('Instagram feed handler could not be loaded.')
            }
            const upstream = await handleInstagramFeed(
              new Request(url, {
                method: request.method,
                headers: { accept: request.headers.accept || 'application/json' },
              }),
            )
            response.statusCode = upstream.status
            upstream.headers.forEach((value, key) => response.setHeader(key, value))
            const body = upstream.status === 204
              ? null
              : new Uint8Array(await upstream.arrayBuffer())
            response.end(body)
          })
          .catch((error) => {
            response.statusCode = 500
            response.setHeader('content-type', 'application/json; charset=utf-8')
            response.end(
              JSON.stringify({
                ok: false,
                code: 'unknown',
                error: error ? String(error.message || error) : 'Instagram feed failed.',
              }),
            )
          })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Surface `.env.local` / `.env` values to the shared edge handler, which
  // reads them through readEnv() → process.env. Only the documented feed
  // variables are copied; nothing is exposed to the client bundle.
  const localEnv = loadEnv(mode, process.cwd(), '')
  for (const name of ['INSTAGRAM_ACCOUNT_ID', 'INSTAGRAM_ACCESS_TOKEN', 'META_GRAPH_API_VERSION', 'INSTAGRAM_API_HOST']) {
    if (localEnv[name] && !process.env[name]) process.env[name] = localEnv[name]
  }

  return {
    plugins: [react(), instagramFeedDevMiddleware()],
  }
})
