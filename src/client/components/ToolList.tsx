import { Checkbox } from '@deepseek-ai/dsh-client-ui-primitives'
import type { Tool } from '../types.ts'

export function ToolList({ tools, onToggle }: { tools: Tool[]; onToggle: (tool: Tool, enabled: boolean) => void }) {
  return (
    <div className="dcx-tools">
      {tools.map((t) => (
        <div key={t.name} className="dcx-tool">
          <Checkbox checked={t.enabled} label={t.title || t.name} onChange={(next) => onToggle(t, next)} />
          {t.description && <small>{t.description.length > 220 ? t.description.slice(0, 220) + '…' : t.description}</small>}
        </div>
      ))}
    </div>
  )
}
