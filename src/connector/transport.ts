import { SSEClientTransport, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { ConnectorOAuth } from '../auth/connector-oauth.ts'
import { NeedsLogin } from '../auth/needs-login.ts'
import type { Secrets } from '../auth/secrets.ts'
import type { ServerSpec } from '../store/server-spec.ts'

export interface TransportDeps {
  secrets: Secrets
  redirect: string
  onNeedsLogin: (id: string) => void
}

function stdioTransport(spec: ServerSpec, onStderr: (chunk: string) => void) {
  const t = new StdioClientTransport({
    command: spec.command!,
    args: spec.args ?? [],
    ...(spec.cwd ? { cwd: spec.cwd } : {}),
    // Keep PATH/HOME etc. so `npx`, `uvx`, `docker` resolve like in a shell.
    env: { ...(process.env as Record<string, string>), ...(spec.env ?? {}) },
    stderr: 'pipe',
  })
  t.stderr?.on('data', (chunk: Buffer) => onStderr(chunk.toString()))
  return t
}

async function httpTransport(spec: ServerSpec, deps: TransportDeps, useSse: boolean) {
  const secret = await deps.secrets.read(spec.id)
  const headers: Record<string, string> = { ...(spec.headers ?? {}) }
  let authProvider: any
  if (spec.auth === 'bearer') {
    if (!secret.bearer) throw new Error('No bearer token saved. Edit the connector and add one.')
    headers.Authorization = `Bearer ${secret.bearer}`
  } else if (spec.auth === 'oauth') {
    if (!secret.tokens) throw new NeedsLogin('Not signed in yet')
    authProvider = new ConnectorOAuth(spec, deps.secrets, deps.redirect, () => deps.onNeedsLogin(spec.id))
  }
  const opts = { ...(authProvider ? { authProvider } : {}), requestInit: { headers } }
  return useSse ? new SSEClientTransport(new URL(spec.url!), opts) : new StreamableHTTPClientTransport(new URL(spec.url!), opts)
}

/** The wire transport for a spec; `onStderr` receives a stdio server's stderr chunks. */
export async function createTransport(spec: ServerSpec, deps: TransportDeps, useSse: boolean, onStderr: (chunk: string) => void) {
  return spec.transport === 'stdio' ? stdioTransport(spec, onStderr) : httpTransport(spec, deps, useSse)
}
