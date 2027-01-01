// dsh-connectors client.
//
// One manager view, shown in two places:
//   - a sidebar entry "Connectors" (main panel, sits next to Projects)
//   - Settings → Connectors
// Built from dsh's own primitives and theme tokens, so it looks like the
// rest of dsh in light and dark mode. Everything is registered from this
// plugin through slots; nothing in dsh is patched.
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { registerConnectorsUi } from './register.tsx'

export const inject = ['slots', 'locale']

export function apply(ctx: ClientContext): void {
  registerConnectorsUi(ctx)
}
