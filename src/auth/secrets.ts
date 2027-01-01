/**
 * One secret record per connector in dsh's own credential store
 * (`dsh-connectors/<id>`), never in the plain server list. The store does the
 * file locking, so a token refresh from two places can't corrupt it.
 */
export interface Secret {
  bearer?: string
  clientSecret?: string
  client?: Record<string, unknown>
  tokens?: Record<string, unknown>
}

export class Secrets {
  constructor(private credentials: any) {}

  private key(id: string) { return `dsh-connectors/${id}` }

  async read(id: string): Promise<Secret> {
    const record = await this.credentials.readRecord(this.key(id))
    return record?.kind === 'grant' && record.payload && typeof record.payload === 'object' ? record.payload : {}
  }

  async patch(id: string, edit: (current: Secret) => Secret): Promise<void> {
    await this.credentials.modifyRecord(this.key(id), async (current: any) => {
      const previous: Secret = current?.kind === 'grant' && current.payload ? current.payload : {}
      const next = JSON.parse(JSON.stringify(edit({ ...previous })))
      return { kind: 'grant', payload: next }
    })
  }

  async clear(id: string): Promise<void> {
    await this.credentials.deleteRecord(this.key(id))
  }
}
