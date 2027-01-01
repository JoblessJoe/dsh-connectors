/** `https://host[:port]` the browser opened dsh at, or undefined if it isn't one. */
export function originOf(value: unknown): string | undefined {
  try {
    const url = new URL(String(value))
    return (url.protocol === 'https:' || url.protocol === 'http:') ? url.origin : undefined
  } catch { return undefined }
}

export function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
}
