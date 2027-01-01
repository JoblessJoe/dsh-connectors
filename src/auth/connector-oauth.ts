/**
 * OAuth storage for one connector, backed by its credential record. The MCP
 * SDK runs the OAuth 2.1 dance (discovery, dynamic client registration, PKCE,
 * refresh); this class only supplies storage and the redirect.
 * `onRedirect` fires when the SDK decides a browser sign-in is unavoidable.
 */
import { randomBytes } from 'node:crypto'
import type { OAuthClientProvider } from '@modelcontextprotocol/client'
import type { ServerSpec } from '../store/server-spec.ts'
import { CLIENT_METADATA_URL, isLoopback } from './client-identity.ts'
import { NeedsLogin } from './needs-login.ts'
import type { Secrets } from './secrets.ts'

export class ConnectorOAuth implements OAuthClientProvider {
  private verifier?: string
  private nextState?: string
  private discovery?: unknown
  /** Set for a sign-in that uses the published identity instead of self-registration. */
  clientMetadataUrl?: string

  constructor(
    private spec: ServerSpec,
    private secrets: Secrets,
    private redirect: string,
    private onRedirect: (url: URL, state: string | undefined) => void,
    /** Sign-in mode: only reuse a client registered for this exact redirect. */
    private strict = false,
  ) {}

  get redirectUrl() { return this.redirect }

  get clientMetadata() {
    return {
      client_name: 'DeepSeek Harness (dsh-connectors)',
      client_uri: 'https://github.com/JoblessJoe/dsh-connectors',
      redirect_uris: [this.redirect],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      ...(this.spec.scope ? { scope: this.spec.scope } : {}),
    } as any
  }

  state() {
    this.nextState = randomBytes(24).toString('base64url')
    return this.nextState
  }

  async clientInformation() {
    const secret = await this.secrets.read(this.spec.id)
    if (this.spec.clientId) {
      return { client_id: this.spec.clientId, ...(secret.clientSecret ? { client_secret: secret.clientSecret } : {}) } as any
    }
    const client: any = secret.client
    if (!client?.client_id) return undefined
    // Refreshing keeps whatever client issued the tokens.
    if (!this.strict) return client
    return this.registrationForSignIn(client)
  }

  /**
   * Signing in: a registration is bound to its return addresses, so another
   * address registers anew. The published identity only lists loopback.
   */
  private registrationForSignIn(client: any) {
    if (client.client_id === CLIENT_METADATA_URL) return isLoopback(this.redirect) && this.clientMetadataUrl ? client : undefined
    if (this.clientMetadataUrl) return undefined
    if (!Array.isArray(client.redirect_uris) || client.redirect_uris.includes(this.redirect)) return client
    return undefined
  }

  async saveClientInformation(info: any) {
    await this.secrets.patch(this.spec.id, (s) => ({ ...s, client: info }))
  }

  async tokens() {
    return (await this.secrets.read(this.spec.id)).tokens as any
  }

  async saveTokens(tokens: any) {
    await this.secrets.patch(this.spec.id, (s) => ({ ...s, tokens }))
  }

  redirectToAuthorization(url: URL) {
    this.onRedirect(url, this.nextState)
  }

  saveCodeVerifier(verifier: string) { this.verifier = verifier }

  // The SDK binds the code exchange to the server that issued the code (SEP-2352).
  saveDiscoveryState(state: unknown) { this.discovery = state }
  discoveryState() { return this.discovery as any }

  codeVerifier() {
    if (!this.verifier) throw new NeedsLogin('Sign-in expired. Start it again.')
    return this.verifier
  }

  async invalidateCredentials(scope: 'all' | 'client' | 'tokens' | 'verifier' | 'discovery') {
    if (scope === 'verifier' || scope === 'discovery') {
      if (scope === 'verifier') this.verifier = undefined
      return
    }
    await this.secrets.patch(this.spec.id, (s) => {
      if (scope === 'all' || scope === 'client') delete s.client
      if (scope === 'all' || scope === 'tokens') delete s.tokens
      return s
    })
  }
}
