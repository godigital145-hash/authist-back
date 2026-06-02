import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type Event } from '../../../utils/tables'
import { resolveSlug } from '../../../utils/slug'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { Events } = createModels(c.env.DB)
  const form = await c.req.formData()
  const title = form.get('title') as string
  const coverKey = (form.get('cover_image') as string) || null
  const now = new Date().toISOString()

  const created = await Events.create({
    title,
    slug: resolveSlug(form.get('slug') as string | null, title),
    description: (form.get('description') as string) || null,
    location: (form.get('location') as string) || null,
    start_date: (form.get('start_date') as string) || null,
    end_date: (form.get('end_date') as string) || null,
    cover_image: coverKey,
    published: form.get('published') === 'true' ? 1 : 0,
    created_at: now,
    updated_at: now,
  })

  await logActivity(c.env.DB, 'create', 'event', created.id, title, coverKey)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { Events } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const title = form.get('title') as string
  const coverKey = (form.get('cover_image') as string) || null

  const data: Partial<Event> = {
    title,
    slug: resolveSlug(form.get('slug') as string | null, title),
    description: (form.get('description') as string) || null,
    location: (form.get('location') as string) || null,
    start_date: (form.get('start_date') as string) || null,
    end_date: (form.get('end_date') as string) || null,
    published: form.get('published') === 'true' ? 1 : 0,
    updated_at: new Date().toISOString(),
  }
  if (coverKey !== null) data.cover_image = coverKey

  await Events.update(id, data)
  await logActivity(c.env.DB, 'update', 'event', id, title, coverKey)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { Events } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await Events.findById(id)
  await Events.delete(id)
  await logActivity(c.env.DB, 'delete', 'event', id, entity?.title ?? null, entity?.cover_image ?? null)
  return c.json({ success: true })
})

export default app
