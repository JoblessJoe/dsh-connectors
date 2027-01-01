export type State = 'off' | 'connecting' | 'connected' | 'retrying' | 'needs-login' | 'error'

export interface ToolInfo { name: string; title?: string; description: string; enabled: boolean }

export interface Status {
  state: State
  message: string
  tools: ToolInfo[]
  /** Epoch ms of the next reconnect attempt while `retrying`. */
  retryAt?: number
  serverName?: string
  serverVersion?: string
  since: number
}
