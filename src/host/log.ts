export type Log = (level: 'info' | 'warn', msg: string) => void

/** Log through dsh's logger when there is one, else the console. */
export function createLog(ctx: any): Log {
  const logger = ctx.logger?.('dsh-connectors')
  return (level, msg) => (logger?.[level] ? logger[level](msg) : console[level === 'warn' ? 'warn' : 'log'](`dsh-connectors: ${msg}`))
}
