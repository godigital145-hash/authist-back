import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type Expert } from '../../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const form = await c.req.formData()
  const name = form.get('name') as string
  const photoKey = (form.get('photo') as string) || null
  const now = new Date().toISOString()

  const created = await Experts.create({
    name,
    slug: (form.get('slug') as string) || null,
    specialty: (form.get('specialty') as string) || null,
    photo: photoKey,
    bio: (form.get('bio') as string) || null,
    city: (form.get('city') as string) || null,
    email: (form.get('email') as string) || null,
    phone: (form.get('phone') as string) || null,
    advice_title: (form.get('advice_title') as string) || null,
    advice_content: (form.get('advice_content') as string) || null,
    category: (form.get('category') as string) || null,
    featured: form.get('featured') === 'true' ? 1 : 0,
    published: form.get('published') === 'true' ? 1 : 0,
    published_at: (form.get('published_at') as string) || now,
    created_at: now,
    updated_at: now,
  })

  await logActivity(c.env.DB, 'create', 'expert', created.id, name, photoKey)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const name = form.get('name') as string
  const photoKey = (form.get('photo') as string) || null

  const data: Partial<Expert> = {
    name,
    slug: (form.get('slug') as string) || null,
    specialty: (form.get('specialty') as string) || null,
    bio: (form.get('bio') as string) || null,
    city: (form.get('city') as string) || null,
    email: (form.get('email') as string) || null,
    phone: (form.get('phone') as string) || null,
    advice_title: (form.get('advice_title') as string) || null,
    advice_content: (form.get('advice_content') as string) || null,
    category: (form.get('category') as string) || null,
    featured: form.get('featured') === 'true' ? 1 : 0,
    published: form.get('published') === 'true' ? 1 : 0,
    published_at: (form.get('published_at') as string) || null,
    updated_at: new Date().toISOString(),
  }
  if (photoKey !== null) data.photo = photoKey

  await Experts.update(id, data)
  await logActivity(c.env.DB, 'update', 'expert', id, name, photoKey)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await Experts.findById(id)
  await Experts.delete(id)
  await logActivity(c.env.DB, 'delete', 'expert', id, entity?.name ?? null, entity?.photo ?? null)
  return c.json({ success: true })
})

export default app
