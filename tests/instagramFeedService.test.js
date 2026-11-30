import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  FEED_ERROR_CODES,
  InstagramFeedError,
  fetchInstagramFeed,
  resolveMediaImage,
} from '../src/data/instagramFeedService.js'

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('resolveMediaImage', () => {
  it('uses mediaUrl for image posts', () => {
    const result = resolveMediaImage({ mediaType: 'IMAGE', mediaUrl: 'https://cdn/image.jpg' })
    expect(result).toEqual({ imageUrl: 'https://cdn/image.jpg', isVideo: false, isCarousel: false })
  })

  it('prefers the thumbnail for videos (mediaUrl is withheld for licensed audio)', () => {
    const result = resolveMediaImage({
      mediaType: 'VIDEO',
      mediaUrl: 'https://cdn/withheld.mp4',
      thumbnailUrl: 'https://cdn/thumb.jpg',
    })
    expect(result).toEqual({ imageUrl: 'https://cdn/thumb.jpg', isVideo: true, isCarousel: false })
  })

  it('falls back to mediaUrl when a video has no thumbnail', () => {
    const result = resolveMediaImage({ mediaType: 'VIDEO', mediaUrl: 'https://cdn/video.mp4' })
    expect(result.imageUrl).toBe('https://cdn/video.mp4')
  })

  it('uses the first carousel child when the album has no own image', () => {
    const result = resolveMediaImage({
      mediaType: 'CAROUSEL_ALBUM',
      children: [{ mediaType: 'IMAGE', mediaUrl: 'https://cdn/child1.jpg' }],
    })
    expect(result).toEqual({ imageUrl: 'https://cdn/child1.jpg', isVideo: false, isCarousel: true })
  })

  it('returns null when nothing is displayable', () => {
    expect(resolveMediaImage({ mediaType: 'IMAGE' })).toBeNull()
    expect(resolveMediaImage({ mediaType: 'VIDEO' })).toBeNull()
    expect(resolveMediaImage(null)).toBeNull()
  })
})

describe('fetchInstagramFeed', () => {
  it('requests our own endpoint and returns normalized media', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        media: [
          {
            id: '1',
            mediaType: 'IMAGE',
            mediaUrl: 'https://cdn/1.jpg',
            permalink: 'https://www.instagram.com/p/1/',
          },
          {
            id: '2',
            mediaType: 'VIDEO',
            thumbnailUrl: 'https://cdn/2.jpg',
            permalink: 'https://www.instagram.com/p/2/',
          },
          // Invalid item (no permalink) is dropped, not fatal.
          { id: '3', mediaType: 'IMAGE', mediaUrl: 'https://cdn/3.jpg' },
        ],
        nextCursor: 'cursor-abc',
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const page = await fetchInstagramFeed()

    expect(fetchMock).toHaveBeenCalledWith('/api/instagram', expect.anything())
    expect(page.media).toHaveLength(2)
    expect(page.media[0]).toEqual({
      id: '1',
      permalink: 'https://www.instagram.com/p/1/',
      imageUrl: 'https://cdn/1.jpg',
      isVideo: false,
      isCarousel: false,
    })
    expect(page.media[1].isVideo).toBe(true)
    expect(page.media[1].imageUrl).toBe('https://cdn/2.jpg')
    expect(page.nextCursor).toBe('cursor-abc')
  })

  it('encodes the cursor on follow-up pages using the `after` parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ media: [], nextCursor: null }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchInstagramFeed({ cursor: 'a/b c' })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/instagram?after=a%2Fb%20c')
  })

  it('maps transport failures to the network error code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchInstagramFeed()).rejects.toMatchObject({
      name: 'InstagramFeedError',
      code: FEED_ERROR_CODES.NETWORK,
    })
  })

  it('maps a 503 (missing env vars) to the not-connected code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      jsonResponse({ error: 'Instagram feed is not configured.' }, 503),
    ))

    await expect(fetchInstagramFeed()).rejects.toMatchObject({
      code: FEED_ERROR_CODES.NOT_CONNECTED,
      message: 'Instagram feed is not configured.',
    })
  })

  it('maps a 502 (Graph API failure) to the api code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      jsonResponse({ error: 'Instagram Graph API request failed (#100)' }, 502),
    ))

    await expect(fetchInstagramFeed()).rejects.toMatchObject({
      code: FEED_ERROR_CODES.API,
      message: 'Instagram Graph API request failed (#100)',
    })
  })

  it('maps a 400 (bad cursor) to the invalid code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      jsonResponse({ error: 'The Instagram pagination cursor is invalid.' }, 400),
    ))

    await expect(fetchInstagramFeed()).rejects.toMatchObject({ code: FEED_ERROR_CODES.INVALID })
  })

  it('rejects a malformed success payload', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ media: 'nope' })))

    await expect(fetchInstagramFeed()).rejects.toMatchObject({ code: FEED_ERROR_CODES.INVALID })
  })

  it('rejects a non-JSON body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>oops</html>', { status: 200 })))

    await expect(fetchInstagramFeed()).rejects.toMatchObject({ code: FEED_ERROR_CODES.INVALID })
  })

  it('exposes a typed error class', () => {
    const error = new InstagramFeedError('api', 'x')
    expect(error).toBeInstanceOf(Error)
    expect(error.code).toBe('api')
  })
})
