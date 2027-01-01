/**
 * dsh-connectors' published client identity (OAuth Client ID Metadata Document,
 * the registration method the MCP spec prefers since 2025-11-25). Hosted on
 * GitHub Pages from `docs/`. It can only list fixed return addresses, so it
 * names the loopback listener; RFC 8252 lets servers accept any loopback port.
 */
export const CLIENT_METADATA_URL = 'https://joblessjoe.github.io/dsh-connectors/client-metadata.json'

export const isLoopback = (url: string) => url.startsWith('http://127.0.0.1')
