import { originOf } from './http.ts'
import type { ConnectorHub } from './hub.ts'

export const CALLBACK_PATH = '/plugins/dsh-connectors/callback'

/** The `login` operation: start a browser sign-in and return the URL to open. */
export async function startLogin(hub: ConnectorHub, body: any) {
  const { desk, secrets, log } = hub.deps
  const c = hub.get(body.id)
  if (c.spec.transport !== 'http' || c.spec.auth !== 'oauth') throw new Error('This connector does not use a sign-in.')
  const done = (error?: Error) => {
    if (hub.disposed) return
    if (error) log('warn', `${c.spec.id}: sign-in failed: ${error.message}`)
    else { log('info', `${c.spec.id}: signed in`); void c.restart() }
  }
  // Back to the address this browser uses for dsh, so it finishes by itself.
  // `loopback: true` (or no origin) uses the paste-the-address fallback.
  const origin = body.loopback ? undefined : originOf(body.origin)
  const started = await desk.start(c.spec, secrets, done, origin ? origin + CALLBACK_PATH : desk.redirect)
  if (!started) await c.restart() // stored tokens were still good
  // `loopback`: this server only takes the published identity, so it returns
  // to 127.0.0.1 and the page shows the paste box when dsh runs elsewhere.
  return { url: started?.url ?? null, loopback: started?.loopback ?? false }
}
