import type { State } from './types.ts'

export const STATE: Record<State, { text: string; tone: 'success' | 'warning' | 'danger' | 'neutral' | 'info' }> = {
  connected: { text: 'Connected', tone: 'success' },
  connecting: { text: 'Connecting', tone: 'info' },
  retrying: { text: 'Reconnecting', tone: 'warning' },
  'needs-login': { text: 'Sign-in needed', tone: 'warning' },
  error: { text: 'Error', tone: 'danger' },
  off: { text: 'Off', tone: 'neutral' },
}
