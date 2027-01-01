import { useEffect, useState } from 'react'
import { api } from './api.ts'
import { signIns } from './sign-ins.ts'
import type { Row } from './types.ts'

// Shared store: one poller, many views (sidebar panel + settings page).
export const store = {
  rows: null as Row[] | null,
  error: '',
  listeners: new Set<() => void>(),
  timer: undefined as ReturnType<typeof setInterval> | undefined,
  emit() { for (const l of this.listeners) l() },
  async refresh() {
    try {
      const data = await api()
      this.rows = data.servers
      this.error = ''
      for (const r of data.servers as Row[]) {
        const local = signIns.get(r.spec.id)
        if (local?.url && !r.status.signingIn) signIns.delete(r.spec.id)
      }
    } catch (e: any) { this.error = e.message }
    this.emit()
  },
  subscribe(l: () => void) {
    this.listeners.add(l)
    if (!this.timer) {
      void this.refresh()
      this.timer = setInterval(() => { if (!document.hidden) void this.refresh() }, 2000)
    }
    return () => {
      this.listeners.delete(l)
      if (!this.listeners.size) { clearInterval(this.timer); this.timer = undefined }
    }
  },
}

export function useStore() {
  const [, force] = useState(0)
  useEffect(() => store.subscribe(() => force((n) => n + 1)), [])
  return store
}
