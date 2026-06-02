export function slugify(input: string | null | undefined): string {
  if (!input) return ''
  return input
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

export function resolveSlug(provided: string | null | undefined, source: string | null | undefined): string | null {
  const fromProvided = slugify(provided)
  if (fromProvided) return fromProvided
  const fromSource = slugify(source)
  return fromSource || null
}
