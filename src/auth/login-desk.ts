/**
 * Runs browser sign-ins: hands out the authorization URL, then finishes the
 * attempt from either dsh's own callback route, the loopback listener or a
 * pasted redirect address.
 *
 * The redirect normally goes back to the address the user opened dsh at
 * (`<origin>/plugins/dsh-connectors/callback`, a plain web-server route, since
 * dsh's /api routes refuse cross-site requests by design), so it finishes by
 * itself on any device. Fallback: a loopback listener on the dsh machine plus
 * "paste the address", for providers that refuse that redirect.
 */
import { createServer, type Server } from 'node:http'
import { auth, discoverOAuthServerInfo } from '@modelcontextprotocol/client'
import type { ServerSpec } from '../store/server-spec.ts'
import { page } from './callback-page.ts'
import { CLIENT_METADATA_URL, isLoopback } from './client-identity.ts'
import { ConnectorOAuth } from './connector-oauth.ts'
import type { Secrets } from './secrets.ts'

interface Pending {
  id: string
  provider: ConnectorOAuth
  serverUrl: string
  scope?: string
  expires: number
  done: (error?: Error) => void
}

const LOGIN_TTL_MS = 15 * 60_000

export class LoginDesk {
  private pending = new Map<string, Pending>()
  private server?: Server
  readonly redirect: string

  constructor(private port: number, private log: (msg: string) => void) {
    this.redirect = `http://127.0.0.1:${port}/callback`
  }

  /**
   * Start a sign-in for one connector. Resolves with the URL to open (and
   * whether it returns to the loopback listener), or `undefined` when stored
   * tokens were still good (no browser needed).
   *
   * How the client gets its identity, best first:
   *  1. a client id the user entered (pre-registered),
   *  2. self-registration (DCR) for `redirect`, the user's own dsh address: no paste,
   *  3. the published identity (CIMD) with the loopback return: automatic when
   *     dsh runs on this computer, paste when it runs on a server.
   */
  async start(spec: ServerSpec, secrets: Secrets, onFinished: (error?: Error) => void, redirect = this.redirect): Promise<{ url: string; loopback: boolean } | undefined> {
    this.sweep()
    for (const [state, p] of this.pending) if (p.id === spec.id) this.pending.delete(state)
    const cimd = await this.wantsPublishedIdentity(spec, redirect)
    if (cimd) redirect = this.redirect
    let url: URL | undefined
    let state: string | undefined
    const provider = new ConnectorOAuth(spec, secrets, redirect, (u, s) => { url = u; state = s }, true)
    if (cimd) provider.clientMetadataUrl = CLIENT_METADATA_URL
    const result = await auth(provider, { serverUrl: spec.url!, ...(spec.scope ? { scope: spec.scope } : {}) })
    if (result === 'AUTHORIZED') return undefined
    if (!url || !state) throw new Error('The server did not start a sign-in.')
    const loopback = redirect === this.redirect
    if (loopback) await this.listen()
    this.pending.set(state, { id: spec.id, provider, serverUrl: spec.url!, scope: spec.scope, expires: Date.now() + LOGIN_TTL_MS, done: onFinished })
    return { url: url.href, loopback }
  }

  /** True when the published client identity (CIMD) should be used; throws when no registration is possible. */
  private async wantsPublishedIdentity(spec: ServerSpec, redirect: string): Promise<boolean> {
    if (spec.clientId) return false
    const meta: any = (await discoverOAuthServerInfo(spec.url!).catch(() => undefined))?.authorizationServerMetadata
    const dcr = !!meta?.registration_endpoint
    const cimd = meta?.client_id_metadata_document_supported === true && (!dcr || isLoopback(redirect))
    if (meta && !dcr && !cimd) {
      throw new Error('This server needs an OAuth client you register yourself. Register one with return address ' +
        `${redirect}, then enter its client id (and secret) under Edit → Advanced.`)
    }
    return cimd
  }

  /** Finish from a pasted address (or anything containing `code=` and `state=`). */
  async finishFromText(text: string): Promise<string> {
    const raw = text.trim()
    let params: URLSearchParams
    try { params = new URL(raw).searchParams } catch { params = new URLSearchParams(raw.replace(/^[^?]*\?/, '')) }
    return this.finish(params)
  }

  /** Cancel the pending sign-in of one connector, if any. */
  cancel(id: string) {
    for (const [state, p] of this.pending) if (p.id === id) this.pending.delete(state)
    this.idle()
  }

  hasPending(id: string) {
    this.sweep()
    return [...this.pending.values()].some((p) => p.id === id)
  }

  async close() {
    this.pending.clear()
    await this.stopListening()
  }

  /** Finish from the redirect's query string (dsh's own callback route or the loopback listener). */
  async finish(params: URLSearchParams): Promise<string> {
    this.sweep()
    const state = params.get('state') ?? ''
    const pending = this.pending.get(state)
    if (!pending) throw new Error('No sign-in is waiting for this address. It may have expired; start it again.')
    this.pending.delete(state)
    this.idle()
    const error = params.get('error')
    if (error) {
      const failure = new Error(`The server refused the sign-in: ${params.get('error_description') || error}`)
      pending.done(failure)
      throw failure
    }
    const code = params.get('code')
    if (!code) throw new Error('That address has no sign-in code in it.')
    await this.exchangeCode(pending, code, params.get('iss') ?? undefined)
    pending.done()
    return pending.id
  }

  private async exchangeCode(pending: Pending, code: string, iss?: string) {
    try {
      // RFC 9207: servers that advertise it send `iss` back; the SDK checks it.
      const result = await auth(pending.provider, { serverUrl: pending.serverUrl, authorizationCode: code, ...(iss ? { iss } : {}), ...(pending.scope ? { scope: pending.scope } : {}) } as any)
      if (result !== 'AUTHORIZED') throw new Error('The server did not accept the sign-in code.')
    } catch (e) {
      pending.done(e as Error)
      throw e
    }
  }

  private sweep() {
    const now = Date.now()
    for (const [state, p] of this.pending) if (p.expires < now) this.pending.delete(state)
    this.idle()
  }

  /** The listener only runs while a sign-in waits. */
  private idle() {
    if (!this.pending.size) void this.stopListening()
  }

  private async listen() {
    if (this.server) return
    const server = createServer((req, res) => {
      const url = new URL(req.url ?? '/', this.redirect)
      if (url.pathname !== '/callback') { res.writeHead(404).end(); return }
      this.finish(url.searchParams).then(
        () => page(res, 200, 'Signed in', 'You can close this tab and go back to DeepSeek Harness.'),
        (e) => page(res, 400, 'Sign-in failed', e instanceof Error ? e.message : String(e)),
      )
    })
    await new Promise<void>((resolve, reject) => {
      server.once('error', (e: any) => reject(e?.code === 'EADDRINUSE'
        ? new Error(`Port ${this.port} is busy. Set another callbackPort for dsh-connectors.`)
        : e))
      server.listen(this.port, '127.0.0.1', () => resolve())
    })
    this.server = server
    this.log(`sign-in listener on ${this.redirect}`)
  }

  private async stopListening() {
    const server = this.server
    this.server = undefined
    if (!server) return
    server.closeAllConnections()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
}
