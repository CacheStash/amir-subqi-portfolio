/**
 * Cloudflare Worker Guard for /metrics/* (Font Security & Anti-Download Protection)
 * - Blocks direct browser tab navigation with auto-close HTML (never 302)
 * - Blocks external downloaders (IDM, cURL, Wget, Postman) with 403 Forbidden
 * - Enforces Cache-Control: private, no-cache, no-store on client responses
 */

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>
  }
}

const AUTO_CLOSE_HTML = `<!doctype html><html><head><meta charset="utf-8"><title>Redirecting</title></head><body><script>try{window.close();}catch(e){}window.location.replace('/');</script></body></html>`

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/metrics/')) {
      const secFetchMode = (request.headers.get('Sec-Fetch-Mode') || '').toLowerCase()
      const secFetchDest = (request.headers.get('Sec-Fetch-Dest') || '').toLowerCase()
      const accept = (request.headers.get('Accept') || '').toLowerCase()
      const clientHeader = request.headers.get('X-Requested-With') || ''
      const ua = (request.headers.get('User-Agent') || '').toLowerCase()

      // 1. Direct browser navigation -> 200 HTML auto-close
      if (
        secFetchMode === 'navigate' ||
        secFetchDest === 'document' ||
        accept.includes('text/html')
      ) {
        return new Response(AUTO_CLOSE_HTML, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
          },
        })
      }

      // 2. Block external downloaders / scrapers / unauthorized fetches -> 403
      const blockedUa =
        /curl|wget|aria2|postman|insomnia|python|httpie|idm|internet download manager|httrack/.test(
          ua,
        )
      const validFetchContext =
        clientHeader === 'FontMetricsClient' &&
        (secFetchMode === 'cors' || secFetchMode === 'same-origin') &&
        secFetchDest === 'empty'

      if (blockedUa || !validFetchContext) {
        return new Response('Forbidden', {
          status: 403,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'private, no-store',
          },
        })
      }

      // 3. Serve masked asset from static ASSETS binding with strict no-store client headers
      const assetRes = await env.ASSETS.fetch(request)
      const headers = new Headers(assetRes.headers)
      headers.set('Content-Type', 'application/octet-stream')
      headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate, max-age=0')
      headers.set('Pragma', 'no-cache')
      headers.set('Expires', '0')
      headers.set('X-Content-Type-Options', 'nosniff')

      return new Response(assetRes.body, {
        status: assetRes.status,
        headers,
      })
    }

    return env.ASSETS.fetch(request)
  },
}
