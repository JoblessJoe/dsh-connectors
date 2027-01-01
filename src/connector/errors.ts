import { UnauthorizedError } from '@modelcontextprotocol/client'
import { NeedsLogin } from '../auth/needs-login.ts'

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function isAuthError(error: unknown): boolean {
  if (error instanceof UnauthorizedError || error instanceof NeedsLogin) return true
  return /\b401\b|unauthori[sz]ed|invalid_token|invalid_grant/i.test(errorText(error))
}

/** The connection or its server-side session is gone; a fresh connect fixes it. */
export function isDeadSession(error: unknown): boolean {
  return /session not found|\b404\b|closed|ECONNRESET|ECONNREFUSED|EPIPE|not connected|fetch failed|socket/i.test(errorText(error))
}
