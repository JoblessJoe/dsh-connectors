import type { ServerSpec, Transport } from './server-spec.ts'

const ID_PATTERN = /^[a-z][a-z0-9-]{0,31}$/
const MAX_TIMEOUT_MS = 30 * 60_000

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

function strDict(v: unknown): Record<string, string> | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined
  const out: Record<string, string> = {}
  for (const [k, val] of Object.entries(v)) if (k.trim() && val != null) out[k.trim()] = String(val)
  return Object.keys(out).length ? out : undefined
}

function applyStdioFields(spec: ServerSpec, input: any) {
  spec.command = str(input?.command)
  if (!spec.command) throw new Error('A stdio server needs a command.')
  spec.args = Array.isArray(input?.args) ? input.args.map(String) : []
  if (str(input?.cwd)) spec.cwd = str(input.cwd)
  const env = strDict(input?.env)
  if (env) spec.env = env
}

function applyHttpFields(spec: ServerSpec, input: any) {
  let url: URL
  try { url = new URL(str(input?.url)) } catch { throw new Error('Enter the full server URL, e.g. https://example.com/mcp.') }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('The URL must start with https:// or http://.')
  spec.url = url.href
  spec.auth = input?.auth === 'bearer' || input?.auth === 'none' ? input.auth : 'oauth'
  const headers = strDict(input?.headers)
  if (headers) {
    // An Authorization header here would sit in a plain file; force the secret path.
    for (const k of Object.keys(headers)) if (k.toLowerCase() === 'authorization') throw new Error('Put tokens in the Bearer token field, not in headers.')
    spec.headers = headers
  }
  if (str(input?.scope)) spec.scope = str(input.scope)
  if (str(input?.clientId)) spec.clientId = str(input.clientId)
}

/**
 * Validate untrusted input (from the settings page or the file) into a spec.
 * Throws a message the settings page can show as-is.
 */
export function normalize(input: any): ServerSpec {
  const id = str(input?.id)
  if (!ID_PATTERN.test(id)) throw new Error('Id must start with a letter and use only a-z, 0-9 and "-" (max 32).')
  const transport: Transport = input?.transport === 'stdio' ? 'stdio' : 'http'
  const spec: ServerSpec = {
    id,
    label: str(input?.label) || id,
    enabled: input?.enabled !== false,
    transport,
  }
  const timeout = Number(input?.timeoutMs)
  if (Number.isFinite(timeout) && timeout >= 1000) spec.timeoutMs = Math.min(Math.round(timeout), MAX_TIMEOUT_MS)
  if (Array.isArray(input?.disabledTools)) spec.disabledTools = input.disabledTools.map(String).filter(Boolean)
  if (transport === 'stdio') applyStdioFields(spec, input)
  else applyHttpFields(spec, input)
  return spec
}
