export const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)

/** `Name: value` / `KEY=value` lines → object; `sep` finds the split point. */
export const dictFrom = (text: string, sep: RegExp) => Object.fromEntries(lines(text).map((l) => {
  const m = l.match(sep)
  return m ? [l.slice(0, m.index).trim(), l.slice(m.index! + m[0].length).trim()] : [l, '']
}))

export const dictText = (d: Record<string, string> | undefined, sep: string) => Object.entries(d ?? {}).map(([k, v]) => `${k}${sep}${v}`).join('\n')

export const slug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^[^a-z]+|-+$/g, '').slice(0, 32).replace(/-+$/, '')
