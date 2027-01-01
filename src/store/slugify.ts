/** Turn any name into a valid id (`My Notes!` → `my-notes`). */
export function slugify(value: string): string {
  const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^[^a-z]+|-+$/g, '').slice(0, 32).replace(/-+$/, '')
  return slug || 'server'
}
