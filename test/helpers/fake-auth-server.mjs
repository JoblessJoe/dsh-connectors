import { createServer } from 'node:http'

/** A fake MCP server + authorization server that publishes only the given AS metadata. */
export function fakeAuthServer(asMeta) {
  return new Promise((resolve) => {
    const srv = createServer((req, res) => {
      const base = `http://127.0.0.1:${srv.address().port}`
      const json = (o) => res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(o))
      if (req.url.startsWith('/.well-known/oauth-protected-resource')) return json({ resource: `${base}/mcp`, authorization_servers: [base] })
      if (req.url.startsWith('/.well-known/oauth-authorization-server')) return json({ issuer: base, authorization_endpoint: `${base}/authorize`, token_endpoint: `${base}/token`, response_types_supported: ['code'], code_challenge_methods_supported: ['S256'], ...asMeta(base) })
      res.writeHead(401, { 'www-authenticate': `Bearer resource_metadata="${base}/.well-known/oauth-protected-resource"` }).end()
    })
    srv.listen(0, '127.0.0.1', () => resolve(srv))
  })
}
