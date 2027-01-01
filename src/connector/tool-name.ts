import { createHash } from 'node:crypto'

const MAX_TOOL_NAME = 64

/** `mcp__<id>__<tool>`, the same shape dsh's own MCP client uses; hashed if too long. */
export function toolName(id: string, raw: string): string {
  const name = `mcp__${id}__${raw}`.replace(/[^A-Za-z0-9_-]/g, '_')
  if (name.length <= MAX_TOOL_NAME) return name
  const hash = createHash('sha256').update(raw).digest('hex').slice(0, 6)
  return `${name.slice(0, MAX_TOOL_NAME - 7)}_${hash}`
}
