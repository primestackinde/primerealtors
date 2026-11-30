import { afterEach, describe, expect, it, vi } from 'vitest'
import { handleInstagramFeed } from '../netlify/edge-functions/lib/instagramFeedHandler.js'

const ACCESS_TOKEN = 'private-test-token'
const ACCOUNT_ID = '1234567890'

function setInstagramConfig(overrides = {}) {
    const values = new Map([
        ['INSTAGRAM_ACCOUNT_ID', ACCOUNT_ID],
        ['INSTAGRAM_ACCESS_TOKEN', ACCESS_TOKEN],
        ['META_GRAPH_API_VERSION', 'v27.0'],
        // Pinned so ambient .env.local values can never leak into this test.
        ['INSTAGRAM_API_HOST', 'graph.facebook.com'],
        ...Object.entries(overrides),
    ])
    vi.stubGlobal('Netlify', { env: { get: (name) => values.get(name) || '' } })
}

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('Instagram feed edge handler', () => {
    it('requires server-side Instagram configuration', async () => {
        setInstagramConfig({ INSTAGRAM_ACCESS_TOKEN: '' })
        const fetchMock = vi.fn()
        vi.stubGlobal('fetch', fetchMock)

        const response = await handleInstagramFeed(new Request('https://prime-realtors.in/api/instagram'))

        expect(response.status).toBe(503)
        expect(await response.json()).toMatchObject({
            error: expect.stringContaining('INSTAGRAM_ACCESS_TOKEN'),
        })
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('fetches media through Graph API and returns a safe cursor without exposing the token', async () => {
        setInstagramConfig()
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({
            data: [{
                id: 'media-1',
                caption: 'A new post',
                media_type: 'CAROUSEL_ALBUM',
                media_url: null,
                permalink: 'https://www.instagram.com/p/media-1/',
                thumbnail_url: null,
                timestamp: '2026-11-25T10:00:00+0000',
                children: {
                    data: [{ media_type: 'IMAGE', media_url: 'https://cdn.example/post.jpg' }],
                },
            }],
            paging: {
                next: 'https://graph.facebook.com/next',
                cursors: { after: 'next-page-cursor' },
            },
        }), { status: 200, headers: { 'content-type': 'application/json' } }))
        vi.stubGlobal('fetch', fetchMock)

        const response = await handleInstagramFeed(new Request(
            'https://prime-realtors.in/api/instagram?after=previous-page',
        ))
        const body = await response.json()
        const requestUrl = new URL(fetchMock.mock.calls[0][0])

        expect(response.status).toBe(200)
        expect(requestUrl.hostname).toBe('graph.facebook.com')
        expect(requestUrl.pathname).toBe(`/v27.0/${ACCOUNT_ID}/media`)
        expect(requestUrl.searchParams.get('access_token')).toBe(ACCESS_TOKEN)
        expect(requestUrl.searchParams.get('after')).toBe('previous-page')
        expect(body).toMatchObject({
            nextCursor: 'next-page-cursor',
            media: [{
                id: 'media-1',
                mediaType: 'CAROUSEL_ALBUM',
                children: [{ mediaType: 'IMAGE', mediaUrl: 'https://cdn.example/post.jpg' }],
            }],
        })
        expect(JSON.stringify(body)).not.toContain(ACCESS_TOKEN)
        expect(response.headers.get('cache-control')).toContain('s-maxage=300')
    })

    it('returns an explicit error when Instagram rejects the configured access', async () => {
        setInstagramConfig()
        vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
            error: { code: 190, message: `Invalid OAuth access token: ${ACCESS_TOKEN}` },
        }), { status: 401, headers: { 'content-type': 'application/json' } })))

        const response = await handleInstagramFeed(new Request('https://prime-realtors.in/api/instagram'))

        expect(response.status).toBe(502)
        expect(await response.json()).toEqual({
            error: 'Instagram Graph API request failed (190): Invalid OAuth access token: [redacted]',
        })
    })

    it('rejects invalid pagination cursors', async () => {
        setInstagramConfig()
        const fetchMock = vi.fn()
        vi.stubGlobal('fetch', fetchMock)

        const response = await handleInstagramFeed(new Request(
            `https://prime-realtors.in/api/instagram?after=${'x'.repeat(2049)}`,
        ))

        expect(response.status).toBe(400)
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('uses graph.instagram.com when the token came from Instagram Login', async () => {
        setInstagramConfig({ INSTAGRAM_API_HOST: 'graph.instagram.com' })
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({
            data: [],
            paging: {},
        }), { status: 200, headers: { 'content-type': 'application/json' } }))
        vi.stubGlobal('fetch', fetchMock)

        const response = await handleInstagramFeed(new Request('https://prime-realtors.in/api/instagram'))

        expect(response.status).toBe(200)
        expect(new URL(fetchMock.mock.calls[0][0]).hostname).toBe('graph.instagram.com')
    })

    it('rejects an unknown API host instead of calling it', async () => {
        setInstagramConfig({ INSTAGRAM_API_HOST: 'evil.example.com' })
        const fetchMock = vi.fn()
        vi.stubGlobal('fetch', fetchMock)

        const response = await handleInstagramFeed(new Request('https://prime-realtors.in/api/instagram'))

        expect(response.status).toBe(503)
        expect(fetchMock).not.toHaveBeenCalled()
    })
})
