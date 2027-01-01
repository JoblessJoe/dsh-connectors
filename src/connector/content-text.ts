export const MAX_TEXT = 48_000

function blockText(block: any): string | undefined {
  if (block?.type === 'text') return String(block.text ?? '')
  if (block?.type === 'image' || block?.type === 'audio') return `[${block.type}: ${block.mimeType ?? 'binary'}, ${Math.round((block.data?.length ?? 0) * 0.75)} bytes]`
  if (block?.type === 'resource') return block.resource?.text ?? `[resource: ${block.resource?.uri ?? ''}]`
  if (block?.type === 'resource_link') return `[link: ${block.name ?? ''} ${block.uri ?? ''}]`.trim()
  return undefined
}

/** Model-facing text for MCP content blocks, capped so one call can't flood the context. */
export function contentText(content: unknown): string {
  if (!Array.isArray(content)) return ''
  const parts: string[] = []
  for (const block of content as any[]) {
    const text = blockText(block)
    if (text !== undefined) parts.push(text)
  }
  const text = parts.join('\n')
  return text.length <= MAX_TEXT ? text : `${text.slice(0, MAX_TEXT)}\n… (cut at ${MAX_TEXT} characters; ask for less, e.g. a page range or a narrower query)`
}
