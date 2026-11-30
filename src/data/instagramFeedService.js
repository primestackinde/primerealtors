/**
 * Data layer for the live Instagram gallery on Our Presence.
 *
 * Every request goes through our own `/api/instagram` Netlify Edge Function
 * (netlify/edge-functions/lib/instagramFeedHandler.js), which holds
 * `INSTAGRAM_ACCESS_TOKEN` on the server — the browser never sees an Instagram
 * token and never talks to graph.facebook.com directly.
 *
 * The edge function's contract is asserted by tests/instagramFeed.test.js:
 *   200 → { media: [{ id, mediaType, mediaUrl, thumbnailUrl, permalink, ... }],
 *           nextCursor: string | null }
 *   405/400 → method or cursor problem; 503 → not configured; 502 → upstream.
 *
 * This module validates that shape defensively, maps HTTP failures to typed
 * error codes the UI can render, and resolves the image to display for each
 * media type (Instagram withholds `mediaUrl` for videos with licensed audio,
 * so those fall back to `thumbnailUrl`).
 */

const ENDPOINT = '/api/instagram'

/** Codes the UI maps to a user-facing message. */
export const FEED_ERROR_CODES = Object.freeze({
  NOT_CONNECTED: 'not-connected',
  NETWORK: 'network',
  API: 'api',
  INVALID: 'invalid',
  UNKNOWN: 'unknown',
})

export class InstagramFeedError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'InstagramFeedError'
    this.code = code
  }
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function firstString(...values) {
  return values.find((value) => typeof value === 'string' && value.length > 0) || ''
}

/**
 * Image to show for one edge-normalized media item.
 * Videos fall back to the thumbnail; carousels use their first child.
 * @returns {{ imageUrl: string, isVideo: boolean, isCarousel: boolean } | null}
 */
export function resolveMediaImage(item) {
  if (!isRecord(item)) return null
  const mediaType = typeof item.mediaType === 'string' ? item.mediaType : ''
  const isVideo = mediaType === 'VIDEO'
  const isCarousel = mediaType === 'CAROUSEL_ALBUM'
  const children = Array.isArray(item.children) ? item.children : []

  const imageUrl = firstString(
    isVideo ? '' : item.mediaUrl,
    item.thumbnailUrl,
    isVideo ? item.mediaUrl : '',
    ...children.map((child) => (isRecord(child) ? child.thumbnailUrl : '')),
    ...children.map((child) => (isRecord(child) ? child.mediaUrl : '')),
  )

  if (!imageUrl) return null
  return { imageUrl, isVideo, isCarousel }
}

function normalizeItem(raw) {
  if (!isRecord(raw)) return null
  const permalink = typeof raw.permalink === 'string' ? raw.permalink : ''
  if (!permalink) return null
  const display = resolveMediaImage(raw)
  if (!display) return null
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : permalink,
    permalink,
    imageUrl: display.imageUrl,
    isVideo: display.isVideo,
    isCarousel: display.isCarousel,
  }
}

function normalizePage(payload) {
  if (!isRecord(payload) || !Array.isArray(payload.media)) {
    throw new InstagramFeedError(FEED_ERROR_CODES.INVALID, 'The Instagram feed response was missing its media list.')
  }

  const media = payload.media.map(normalizeItem).filter(Boolean)
  const nextCursor =
    typeof payload.nextCursor === 'string' && payload.nextCursor ? payload.nextCursor : null

  return { media, nextCursor }
}

/** Map an edge-function error response to a typed UI error. */
function errorFromResponse(response, payload) {
  const message = isRecord(payload) && typeof payload.error === 'string' ? payload.error : ''
  if (response.status === 503) {
    return new InstagramFeedError(FEED_ERROR_CODES.NOT_CONNECTED, message)
  }
  if (response.status === 405 || response.status === 400) {
    return new InstagramFeedError(FEED_ERROR_CODES.INVALID, message)
  }
  if (response.status === 502) {
    return new InstagramFeedError(FEED_ERROR_CODES.API, message)
  }
  return new InstagramFeedError(FEED_ERROR_CODES.API, message)
}

/**
 * Fetch one page of posts.
 * @param {{ cursor?: string | null }} [options] cursor from a previous page
 * @returns {Promise<{ media: Array<object>, nextCursor: string | null }>}
 */
export async function fetchInstagramFeed(options = {}) {
  const cursor = typeof options.cursor === 'string' && options.cursor ? options.cursor : null
  const url = cursor ? `${ENDPOINT}?after=${encodeURIComponent(cursor)}` : ENDPOINT

  let response
  try {
    response = await fetch(url, {
      headers: { accept: 'application/json' },
      credentials: 'same-origin',
    })
  } catch {
    throw new InstagramFeedError(FEED_ERROR_CODES.NETWORK, 'The Instagram feed could not be reached.')
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    throw errorFromResponse(response, payload)
  }

  return normalizePage(payload)
}
