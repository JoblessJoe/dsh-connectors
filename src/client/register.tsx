import type { ReactNode } from 'react'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { MainPanelId } from '@deepseek-ai/dsh-client-ui-layout/client'
import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconLinkOutlineRegular as LinkIcon } from '@deepseek-ai/dsh-client-ui-primitives'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { ConnectorsPanel } from './components/ConnectorsPanel.tsx'
import { Manager } from './components/Manager.tsx'
import { ensureStyles } from './styles.ts'

const PANEL_ID = 'dsh-connectors' as MainPanelId

function ConnectorsNavIcon({ size }: PropsRuntime<'sidebar.panellist'>): ReactNode {
  return <LinkIcon size={size} />
}

const en = { nav: 'Connectors' }
const zh = { nav: '连接器' }

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap { connectors: keyof typeof en }
}

export function registerConnectorsUi(ctx: ClientContext): void {
  ensureStyles()
  const t = ctx.locale.bind('connectors')
  ctx.effect(() => { ctx.locale.register('connectors', { en, zh }) }, 'dsh-connectors: locales')

  // Sidebar entry. Projects uses order 20, so 21 lands right below it; the
  // shell's own pin menu can hide or show it like any other panel.
  ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
    { name: 'sidebar.panellist', id: PANEL_ID, order: 21, label: () => t('nav'), locale: 'connectors' } as any,
    ConnectorsNavIcon as any,
  )), 'dsh-connectors: sidebar')
  ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register(
    { name: 'main', key: PANEL_ID, locale: 'connectors' } as any,
    ConnectorsPanel as any,
  )), 'dsh-connectors: panel')

  // Same manager in Settings.
  ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register(
    { name: 'settings.section', id: 'dsh-connectors', order: 25, label: () => t('nav'), locale: 'connectors' } as any,
    Manager as any,
  )), 'dsh-connectors: settings')
}
