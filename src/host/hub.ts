/** Owns every live connector plus the store, secrets and sign-in desk they share. */
import type { LoginDesk } from '../auth/login-desk.ts'
import type { Secrets } from '../auth/secrets.ts'
import { Connector } from '../connector/connector.ts'
import { normalize } from '../store/normalize.ts'
import type { ServerSpec } from '../store/server-spec.ts'
import type { ServerStore } from '../store/server-store.ts'
import type { Log } from './log.ts'

export interface HubDeps {
  tools: { register(def: any): () => void }
  store: ServerStore
  secrets: Secrets
  desk: LoginDesk
  log: Log
}

export class ConnectorHub {
  readonly connectors = new Map<string, Connector>()
  disposed = false
  /** Resolves once the saved connector list has been started. */
  readonly boot: Promise<void>

  constructor(readonly deps: HubDeps) {
    this.boot = (async () => {
      for (const spec of await deps.store.list()) {
        if (this.disposed) return
        this.add(spec)
      }
    })().catch((e) => deps.log('warn', `could not read the connector list: ${e?.message ?? e}`))
  }

  /** Create, register and start a connector for `spec`. */
  private add(spec: ServerSpec) {
    const c = new Connector(spec, {
      tools: this.deps.tools,
      secrets: this.deps.secrets,
      redirect: this.deps.desk.redirect,
      log: this.deps.log,
      onNeedsLogin: (id) => {
        const c = this.connectors.get(id)
        if (c && c.status.state !== 'needs-login') void c.stop('needs-login', 'Sign-in expired. Sign in again.')
      },
    })
    this.connectors.set(spec.id, c)
    c.start()
  }

  get(id: unknown): Connector {
    const c = this.connectors.get(String(id))
    if (!c) throw new Error('No connector with that id.')
    return c
  }

  /** The list the settings page shows: specs, live status and secret flags. */
  async view() {
    await this.boot
    const { secrets, desk } = this.deps
    const servers = []
    for (const c of this.connectors.values()) {
      const s = await secrets.read(c.spec.id).catch(() => ({} as any))
      servers.push({
        spec: c.spec,
        status: { ...c.status, signingIn: desk.hasPending(c.spec.id) },
        // Flags only. Secret values never leave the host.
        secrets: { bearer: !!s.bearer, clientSecret: !!s.clientSecret, signedIn: !!s.tokens },
      })
    }
    return { servers, redirect: desk.redirect }
  }

  /** Validate and persist a new or edited connector, then (re)start it. */
  async save(input: any, isNew: boolean): Promise<string> {
    const { store, secrets } = this.deps
    const spec = normalize(input?.spec)
    if (isNew && this.connectors.has(spec.id)) throw new Error(`A connector named "${spec.id}" already exists. Pick another id.`)
    if (!isNew) this.get(spec.id)
    const bearer = typeof input?.bearer === 'string' ? input.bearer.trim() : ''
    const clientSecret = typeof input?.clientSecret === 'string' ? input.clientSecret.trim() : ''
    if (bearer || clientSecret || isNew) {
      await secrets.patch(spec.id, (s) => {
        if (isNew) s = {}
        if (bearer) s.bearer = bearer.replace(/^Bearer\s+/i, '')
        if (clientSecret) s.clientSecret = clientSecret
        return s
      })
    }
    await store.update((list) => isNew ? [...list, spec] : list.map((s) => (s.id === spec.id ? spec : s)))
    const existing = this.connectors.get(spec.id)
    if (!existing) this.add(spec)
    // A new token only takes effect on a fresh connection.
    else if (bearer || clientSecret) { existing.spec = spec; await existing.restart() } else await existing.update(spec)
    return spec.id
  }

  dispose() {
    this.disposed = true
    void this.deps.desk.close()
    for (const c of this.connectors.values()) void c.stop()
    this.connectors.clear()
  }
}
