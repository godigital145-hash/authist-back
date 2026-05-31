import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type Association } from '../../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const form = await c.req.formData()
  const name = form.get('name') as string
  const logoKey = (form.get('logo') as string) || null
  const now = new Date().toISOString()

  const created = await Associations.create({
    name,
    slug: (form.get('slug') as string) || null,
    description: (form.get('description') as string) || null,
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
    slug: (form.get('slug') as string) || null,
    description: (form.get('description') as string) || null,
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

app.delete('/:id', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await Associations.findById(id)
  await Associations.delete(id)
  await logActivity(c.env.DB, 'delete', 'association', id, entity?.name ?? null, entity?.logo ?? null)
  return c.json({ success: true })
})

export default app
