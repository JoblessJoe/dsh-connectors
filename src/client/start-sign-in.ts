import { api } from './api.ts'
import { store } from './connector-store.ts'
import { signIns } from './sign-ins.ts'

export async function startSignIn(id: string, loopback = false) {
  // Open the tab inside the click, or popup blockers eat it; aim it once the URL is known.
  const tab = window.open('', '_blank')
  signIns.set(id, { loopback }); store.emit()
  try {
    // The provider sends the browser back to this same dsh address, so it finishes by itself.
    const res = await api({ op: 'login', id, origin: window.location.origin, loopback })
    const url = res.url
    if (!url) { tab?.close(); signIns.delete(id) } else {
      // The host may switch to the loopback return (server only takes the published identity).
      signIns.set(id, { url, loopback: res.loopback })
      if (tab) { tab.opener = null; tab.location.href = url }
    }
  } catch (e: any) {
    tab?.close()
    signIns.set(id, { error: e.message })
  }
  void store.refresh()
}
