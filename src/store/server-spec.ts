export type Transport = 'http' | 'stdio'
export type AuthMode = 'oauth' | 'bearer' | 'none'

export interface ServerSpec {
  /** Stable id: tool names become `mcp__<id>__<tool>`; also the credential id. */
  id: string
  /** Display name. */
  label: string
  enabled: boolean
  transport: Transport
  // --- http ---
  url?: string
  auth?: AuthMode
  /** Extra non-secret headers. */
  headers?: Record<string, string>
  /** OAuth scope to ask for; empty = whatever the server advertises. */
  scope?: string
  /** Pre-registered OAuth client id, for servers without dynamic registration. */
  clientId?: string
  // --- stdio ---
  command?: string
  args?: string[]
  cwd?: string
  env?: Record<string, string>
  // --- both ---
  /** Per-call timeout in ms. */
  timeoutMs?: number
  /** Server tool names the agent must not see. */
  disabledTools?: string[]
}
