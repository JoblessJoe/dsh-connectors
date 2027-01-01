import { homedir } from 'node:os'
import { join } from 'node:path'
import { LoginDesk } from '../auth/login-desk.ts'
import { Secrets } from '../auth/secrets.ts'
import { ServerStore } from '../store/server-store.ts'
import { ConnectorHub } from './hub.ts'
import { createLog } from './log.ts'
import { registerApiRoute, registerCallbackRoute } from './routes.ts'
import { registerUpdateHost } from 'dsh-update-kit/host'

export interface Config {
  /** Where the (non-secret) connector list lives. Default: `$DSH_HOME/connectors.json`. */
  file?: string
  /** Loopback port for the OAuth redirect. Keep it fixed: client registrations are bound to it. */
  callbackPort?: number
}

export function apply(ctx: any, config: Config = {}) {
  ctx.effect(() => registerUpdateHost(ctx), 'dsh-connectors: update restart route')
  const log = createLog(ctx)
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  const hub = new ConnectorHub({
    tools: ctx.tools,
    store: new ServerStore(config.file || join(home, 'connectors.json')),
    secrets: new Secrets(ctx.credentials),
    desk: new LoginDesk(config.callbackPort || 47391, (m) => log('info', m)),
    log,
  })
  registerApiRoute(ctx, hub)
  registerCallbackRoute(ctx, hub)
  ctx.effect(() => () => hub.dispose(), 'dsh-connectors.connectors')
}
