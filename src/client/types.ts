export type State = 'off' | 'connecting' | 'connected' | 'retrying' | 'needs-login' | 'error'
export interface Tool { name: string; title?: string; description: string; enabled: boolean }
export interface Row {
  spec: any
  status: { state: State; message: string; tools: Tool[]; retryAt?: number; signingIn?: boolean; serverName?: string; serverVersion?: string }
  secrets: { bearer: boolean; clientSecret: boolean; signedIn: boolean }
}
