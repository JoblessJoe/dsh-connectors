/** The two routes dsh-connectors registers: the settings API and the OAuth callback. */
import { page } from '../auth/callback-page.ts'
import { json } from './http.ts'
import type { ConnectorHub } from './hub.ts'
import { CALLBACK_PATH } from './login-op.ts'
import { runOperation } from './operations.ts'

const API_PATH = '/api/dsh-connectors'

export function registerApiRoute(ctx: any, hub: ConnectorHub) {
  ctx.effect(() => ctx.connection.fetch.register({
    path: API_PATH,
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: async (request: Request) => {
      try {
        if (request.method === 'GET') return json({ ok: true, ...(await hub.view()) })
        let body: any = {}
        try { body = await request.json() } catch { /* empty body */ }
        return json({ ok: true, ...(await runOperation(hub, body)) })
      } catch (error) {
        return json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 400)
      }
    },
  }), 'dsh-connectors.route')
}

// The OAuth redirect lands here. It is a plain web-server route, outside the
// /api fence, because it must accept a cross-site navigation from the
// provider. The one-time `state` and PKCE verifier are what protect it.
export function registerCallbackRoute(ctx: any, hub: ConnectorHub) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: CALLBACK_PATH,
    handler: async (req: any, res: any) => {
      if (req.method !== 'GET') { res.writeHead(405).end(); return }
      const params = new URL(req.url ?? '/', 'http://x').searchParams
      try {
        await hub.deps.desk.finish(params)
        page(res, 200, 'Signed in', 'You can close this tab. The connector is connecting in DeepSeek Harness.', true)
      } catch (e) {
        page(res, 400, 'Sign-in failed', e instanceof Error ? e.message : String(e))
      }
    },
  }), 'dsh-connectors.callback')
}
