import { readEnv } from './env.js'

const MEDIA_FIELDS = 'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,children{media_type,media_url,thumbnail_url}'
const PAGE_SIZE = 24

/**
 * Meta exposes the same media edge on two hosts, depending on how the token
 * was created:
 *
 *   graph.facebook.com   Instagram API with Facebook Login (needs a linked Page)
 *   graph.instagram.com  Instagram API with Instagram Login (no Page, no App
 *                        Review for an account you own — the recommended path)
 *
 * INSTAGRAM_API_HOST selects between them; anything else is rejected so a typo
 * can never turn into an outbound request to an arbitrary origin.
 */
const ALLOWED_API_HOSTS = new Set(['graph.facebook.com', 'graph.instagram.com'])

function jsonResponse(body, status, cacheControl = 'no-store') {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': cacheControl,
        },
    })
}

function containsControlCharacters(value) {
    return Array.from(value).some((character) => {
        const code = character.charCodeAt(0)
        return code < 32 || code === 127
    })
}

function normalizeMedia(item) {
    if (!item || typeof item.id !== 'string' || typeof item.permalink !== 'string' || typeof item.media_type !== 'string') {
        throw new Error('Instagram returned a media item with an invalid shape.')
    }

    return {
        id: item.id,
        caption: typeof item.caption === 'string' ? item.caption : '',
        mediaType: item.media_type,
        mediaUrl: typeof item.media_url === 'string' ? item.media_url : null,
        thumbnailUrl: typeof item.thumbnail_url === 'string' ? item.thumbnail_url : null,
        permalink: item.permalink,
        timestamp: typeof item.timestamp === 'string' ? item.timestamp : null,
        children: Array.isArray(item.children?.data)
            ? item.children.data.map((child) => ({
                mediaType: typeof child.media_type === 'string' ? child.media_type : null,
                mediaUrl: typeof child.media_url === 'string' ? child.media_url : null,
                thumbnailUrl: typeof child.thumbnail_url === 'string' ? child.thumbnail_url : null,
            }))
            : [],
    }
}

export async function handleInstagramFeed(request) {
    if (request.method !== 'GET') {
        return jsonResponse({ error: 'Method not allowed.' }, 405)
    }

    const accountId = readEnv('INSTAGRAM_ACCOUNT_ID')
    const accessToken = readEnv('INSTAGRAM_ACCESS_TOKEN')
    const graphVersion = readEnv('META_GRAPH_API_VERSION') || 'v27.0'
    const apiHost = readEnv('INSTAGRAM_API_HOST') || 'graph.facebook.com'
    const after = new URL(request.url).searchParams.get('after')

    if (!accountId || !accessToken) {
        return jsonResponse({
            error: 'Instagram feed is not configured. Set INSTAGRAM_ACCOUNT_ID and INSTAGRAM_ACCESS_TOKEN in Netlify environment variables.',
        }, 503)
    }

    if (!/^\d+$/.test(accountId) || !/^v\d+\.\d+$/.test(graphVersion) || !ALLOWED_API_HOSTS.has(apiHost)) {
        return jsonResponse({ error: 'Instagram feed configuration is invalid.' }, 503)
    }

    if (after !== null && (after.length > 2048 || containsControlCharacters(after))) {
        return jsonResponse({ error: 'The Instagram pagination cursor is invalid.' }, 400)
    }

    const apiUrl = new URL(`https://${apiHost}/${graphVersion}/${accountId}/media`)
    apiUrl.searchParams.set('fields', MEDIA_FIELDS)
    apiUrl.searchParams.set('limit', String(PAGE_SIZE))
    apiUrl.searchParams.set('access_token', accessToken)
    if (after) apiUrl.searchParams.set('after', after)

    let response
    try {
        response = await fetch(apiUrl, { headers: { accept: 'application/json' } })
    } catch {
        return jsonResponse({ error: 'Could not reach the Instagram Graph API. Please try again later.' }, 502)
    }

    let payload
    try {
        payload = await response.json()
    } catch {
        return jsonResponse({ error: 'Instagram returned an invalid response. Please try again later.' }, 502)
    }

    if (!response.ok) {
        const apiError = payload?.error
        const code = Number.isInteger(apiError?.code) ? ` (${apiError.code})` : ''
        const apiMessage = typeof apiError?.message === 'string'
            ? apiError.message.slice(0, 240).split(accessToken).join('[redacted]')
            : ''
        const message = apiMessage ? `: ${apiMessage}` : ''
        return jsonResponse({ error: `Instagram Graph API request failed${code}${message}` }, 502)
    }

    if (!Array.isArray(payload?.data)) {
        return jsonResponse({ error: 'Instagram returned an invalid media list.' }, 502)
    }

    let media
    try {
        media = payload.data.map(normalizeMedia)
    } catch (error) {
        return jsonResponse({ error: error.message }, 502)
    }

    const nextCursor = payload.paging?.next && typeof payload.paging?.cursors?.after === 'string'
        ? payload.paging.cursors.after
        : null

    return jsonResponse(
        { media, nextCursor },
        200,
        'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
    )
}
