import type { Client } from '@modelcontextprotocol/client'
import type { ServerSpec } from '../store/server-spec.ts'
import { contentText, MAX_TEXT } from './content-text.ts'
import { isAuthError, isDeadSession } from './errors.ts'
import { toolName } from './tool-name.ts'

const DEFAULT_TIMEOUT_MS = 120_000

/** What a published tool needs from the connector that owns it. */
export interface ToolOwner {
  spec(): ServerSpec
  /** Wait (briefly) for a usable connection. */
  ready(signal?: AbortSignal): Promise<Client>
  hasClient(): boolean
  /** Mark the connection dead so it reconnects. */
  down(message: string): void
  /** The server rejected our credentials. */
  signInExpired(): void
}

const OUTPUT_SCHEMA = {
  type: 'object',
  properties: { content: { type: 'array', items: {} }, structuredContent: {} },
  required: ['content'],
  additionalProperties: false,
}

function renderOutput(raw: string, value: any) {
  const text = contentText(value?.content)
  if (text) return [{ type: 'text', text }]
  if (value?.structuredContent !== undefined) return [{ type: 'text', text: JSON.stringify(value.structuredContent).slice(0, MAX_TEXT) }]
  return [{ type: 'text', text: `(${raw} returned nothing)` }]
}

async function callTool(owner: ToolOwner, raw: string, args: unknown, exec: any) {
  const client = await owner.ready(exec?.signal)
  return client.callTool(
    { name: raw, arguments: args && typeof args === 'object' ? args as Record<string, unknown> : {} },
    { signal: exec?.signal, timeout: owner.spec().timeoutMs ?? DEFAULT_TIMEOUT_MS, resetTimeoutOnProgress: true } as any,
  )
}

async function executeTool(owner: ToolOwner, raw: string, label: string, args: unknown, exec: any) {
  let result: any
  try {
    result = await callTool(owner, raw, args, exec)
  } catch (error) {
    if (exec?.signal?.aborted) throw error
    if (isAuthError(error)) {
      owner.signInExpired()
      throw new Error(`${label} needs a new sign-in: open Settings → Connectors and click Sign in.`)
    }
    // A dead connection shows up as a failed call, not as onclose: over HTTP
    // nothing stays open, so a restarted server only says "Session not found"
    // (404, MCP spec: start a new session). Reconnect and retry once.
    if (isDeadSession(error) && owner.hasClient()) {
      owner.down('Connection lost during a call')
      result = await callTool(owner, raw, args, exec)
    } else throw error
  }
  if (result?.isError) throw new Error(contentText(result.content) || `${raw} failed`)
  return {
    content: Array.isArray(result?.content) ? result.content : [],
    ...(result?.structuredContent !== undefined ? { structuredContent: result.structuredContent } : {}),
  }
}

/** The dsh tool definition that fronts one MCP server tool. */
export function buildToolDefinition(owner: ToolOwner, tool: any) {
  const raw = tool.name as string
  const label = owner.spec().label
  return {
    name: toolName(owner.spec().id, raw),
    description: (tool.description || `Tool "${raw}" from the ${label} MCP server.`).slice(0, 4000),
    parameters: tool.inputSchema && typeof tool.inputSchema === 'object' ? tool.inputSchema : { type: 'object', properties: {} },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args: unknown, value: any) => renderOutput(raw, value),
    },
    execute: (args: unknown, exec: any) => executeTool(owner, raw, label, args, exec),
  }
}
