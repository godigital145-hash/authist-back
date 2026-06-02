import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type Association } from '../../../utils/tables'
import { resolveSlug } from '../../../utils/slug'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

function normalizeAlbum(raw: string | null): string | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    const keys = parsed.filter((x): x is string => typeof x === 'string' && x.length > 0)
    return keys.length ? JSON.stringify(keys) : null
  } catch {
    return null
  }
}

app.post('/', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const form = await c.req.formData()
  const name = form.get('name') as string
  const logoKey = (form.get('logo') as string) || null
  const now = new Date().toISOString()

  const created = await Associations.create({
    name,
    slug: resolveSlug(form.get('slug') as string | null, name),
    description: (form.get('description') as string) || null,
    album: normalizeAlbum(form.get('album') as string | null),
    logo: logoKey,
    website: (form.get('website') as string) || null,
    email: (form.get('email') as string) || null,
    phone: (form.get('phone') as string) || null,
    address: (form.get('address') as string) || null,
    city: (form.get('city') as string) || null,
    featured: form.get('featured') === 'true' ? 1 : 0,
    created_at: now,
    updated_at: now,
  })

  await logActivity(c.env.DB, 'create', 'association', created.id, name, logoKey)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const name = form.get('name') as string
  const logoKey = (form.get('logo') as string) || null

  const data: Partial<Association> = {
    name,
    slug: resolveSlug(form.get('slug') as string | null, name),
    website: (form.get('website') as string) || null,
    email: (form.get('email') as string) || null,
    phone: (form.get('phone') as string) || null,
    address: (form.get('address') as string) || null,
    city: (form.get('city') as string) || null,
    featured: form.get('featured') === 'true' ? 1 : 0,
    updated_at: new Date().toISOString(),
  }
  if (logoKey !== null) data.logo = logoKey

  await Associations.update(id, data)
  await logActivity(c.env.DB, 'update', 'association', id, name, logoKey)
  return c.json({ success: true })
})

app.put('/:id/content', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()

  await Associations.update(id, {
    description: (form.get('description') as string) || null,
    album: normalizeAlbum(form.get('album') as string | null),
    updated_at: new Date().toISOString(),
  })

  const entity = await Associations.findById(id)
  await logActivity(c.env.DB, 'update', 'association', id, entity?.name ?? null, entity?.logo ?? null)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await Associations.findById(id)
  await Associations.delete(id)
  await logActivity(c.env.DB, 'delete', 'association', id, entity?.name ?? null, entity?.logo ?? null)
  return c.json({ success: true })
})

export default app
