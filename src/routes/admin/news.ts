import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type News } from '../../../utils/tables'
import { resolveSlug } from '../../../utils/slug'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { News } = createModels(c.env.DB)
  const form = await c.req.formData()
  const title = form.get('title') as string
  const coverKey = (form.get('cover_image') as string) || null
  const now = new Date().toISOString()

  const created = await News.create({
    title,
    slug: resolveSlug(form.get('slug') as string | null, title),
    excerpt: (form.get('excerpt') as string) || null,
    content: (form.get('content') as string) || null,
    cover_image: coverKey,
    author: (form.get('author') as string) || null,
    category: (form.get('category') as string) || null,
    published: form.get('published') === 'true' ? 1 : 0,
    published_at: (form.get('published_at') as string) || now,
    created_at: now,
    updated_at: now,
  })

  await logActivity(c.env.DB, 'create', 'news', created.id, title, coverKey)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { News } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const title = form.get('title') as string
  const coverKey = (form.get('cover_image') as string) || null

  const data: Partial<News> = {
    title,
    slug: resolveSlug(form.get('slug') as string | null, title),
    excerpt: (form.get('excerpt') as string) || null,
    content: (form.get('content') as string) || null,
    author: (form.get('author') as string) || null,
    category: (form.get('category') as string) || null,
    published: form.get('published') === 'true' ? 1 : 0,
    published_at: (form.get('published_at') as string) || null,
    updated_at: new Date().toISOString(),
  }
  if (coverKey !== null) data.cover_image = coverKey

  await News.update(id, data)
  await logActivity(c.env.DB, 'update', 'news', id, title, coverKey)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { News } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await News.findById(id)
  await News.delete(id)
  await logActivity(c.env.DB, 'delete', 'news', id, entity?.title ?? null, entity?.cover_image ?? null)
  return c.json({ success: true })
})

export default app
