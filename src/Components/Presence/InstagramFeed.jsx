import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchInstagramFeed } from '../../data/instagramFeedService.js'

/**
 * Live Instagram gallery for the "From our social channels" section.
 *
 * Media only: tiles show the post image or video thumbnail, never captions,
 * likes, comments or follower counts. Every tile links out to the post on
 * Instagram. All data comes from our own `/api/instagram` endpoint, so the
 * access token never reaches the browser.
 */

const ERROR_MESSAGES = {
  'not-connected': 'The Instagram feed isn’t connected yet — new posts will appear here as soon as it is.',
  network: 'We couldn’t reach the Instagram feed. Check your connection and try again.',
  api: 'Instagram is temporarily unavailable. Please try again in a few minutes.',
  invalid: 'Instagram sent an unexpected response. Please try again.',
  unknown: 'We couldn’t load Instagram posts right now.',
}

/** How many tiles appear up front, and how many each "Load more" reveals. */
const PAGE_SIZE = 12
const SKELETON_COUNT = 8

function PlayBadge() {
  return (
    <span className="presence-instagram-badge presence-instagram-play" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="m9 6 10 6-10 6z" />
      </svg>
    </span>
  )
}

function CarouselBadge() {
  return (
    <span className="presence-instagram-badge presence-instagram-stack" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <rect x="7.5" y="3.5" width="13" height="13" rx="2.5" />
        <path d="M16.5 20.5h-11a2.5 2.5 0 0 1-2.5-2.5v-11" />
      </svg>
    </span>
  )
}

function InstagramFeed() {
  const [items, setItems] = useState([])
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [nextCursor, setNextCursor] = useState(null)
  const [phase, setPhase] = useState('loading')
  const [errorCode, setErrorCode] = useState('unknown')
  const [errorDetail, setErrorDetail] = useState('')
  const [loadMoreError, setLoadMoreError] = useState('')
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  // Bumped by the retry button; the effect below re-runs when it changes.
  const [reloadKey, setReloadKey] = useState(0)
  const isMounted = useRef(false)

  // StrictMode runs mount → cleanup → mount in development, so the flag is
  // set on every mount rather than assumed from the initial ref value.
  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const page = await fetchInstagramFeed()
        if (cancelled) return
        setItems(page.media)
        setVisibleCount(PAGE_SIZE)
        setNextCursor(page.nextCursor)
        setPhase('ready')
      } catch (err) {
        if (cancelled) return
        setErrorCode(err?.code || 'unknown')
        setErrorDetail(err?.message || '')
        setPhase('error')
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  /** Manual retry: show the skeleton again, then refetch. */
  const retry = useCallback(() => {
    setPhase('loading')
    setErrorCode('')
    setErrorDetail('')
    setLoadMoreError('')
    setReloadKey((key) => key + 1)
  }, [])

  const loadMore = useCallback(async () => {
    // Reveal already-fetched tiles first; only hit the network when empty.
    if (visibleCount < items.length) {
      setVisibleCount((count) => count + PAGE_SIZE)
      return
    }
    if (!nextCursor || isLoadingMore) return

    setIsLoadingMore(true)
    setLoadMoreError('')
    try {
      const page = await fetchInstagramFeed({ cursor: nextCursor })
      if (!isMounted.current) return
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id))
        return [...current, ...page.media.filter((item) => !seen.has(item.id))]
      })
      setVisibleCount((count) => count + PAGE_SIZE)
      setNextCursor(page.nextCursor)
    } catch (err) {
      if (!isMounted.current) return
      // Keep the tiles already on screen and report the failure inline.
      setLoadMoreError(ERROR_MESSAGES[err?.code] || ERROR_MESSAGES.unknown)
    } finally {
      if (isMounted.current) setIsLoadingMore(false)
    }
  }, [items.length, nextCursor, visibleCount, isLoadingMore])

  const hasMore = visibleCount < items.length || Boolean(nextCursor)

  return (
    <>
      {phase === 'loading' && (
        <div
          className="presence-instagram-feed presence-instagram-skeleton"
          role="status"
          aria-label="Loading Instagram posts"
        >
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <span className="presence-instagram-tile" key={`skeleton-${index}`} aria-hidden="true" />
          ))}
        </div>
      )}

      {phase === 'error' && (
        <div className="presence-instagram-error" role="alert">
          <p>{ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.unknown}</p>
          {import.meta.env.DEV && errorDetail ? <small>{errorDetail}</small> : null}
          {errorCode !== 'not-connected' && (
            <button type="button" onClick={retry}>
              Try Again
            </button>
          )}
        </div>
      )}

      {phase === 'ready' && items.length === 0 && (
        <div className="presence-instagram-empty">
          <p>No Instagram posts yet.</p>
          <p>New photos and Reels will appear here as soon as they are shared.</p>
        </div>
      )}

      {phase === 'ready' && items.length > 0 && (
        <div className="presence-instagram-feed">
          {items.slice(0, visibleCount).map((item) => (
            <a
              className="presence-instagram-tile"
              key={item.id}
              href={item.permalink}
              target="_blank"
              rel="noreferrer"
              aria-label={
                item.isVideo
                  ? 'Open this video on Instagram'
                  : item.isCarousel
                    ? 'Open this carousel post on Instagram'
                    : 'Open this photo on Instagram'
              }
            >
              <img
                src={item.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                width="480"
                height="480"
              />
              {item.isVideo && <PlayBadge />}
              {item.isCarousel && <CarouselBadge />}
            </a>
          ))}
        </div>
      )}

      {loadMoreError && (
        <div className="presence-instagram-more-error" role="alert">
          <p>{loadMoreError}</p>
          <button type="button" onClick={loadMore}>
            Try Again
          </button>
        </div>
      )}

      {phase === 'ready' && items.length > 0 && hasMore && (
        <div className="presence-instagram-more">
          <button type="button" onClick={loadMore} disabled={isLoadingMore}>
            {isLoadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </>
  )
}

export default InstagramFeed
