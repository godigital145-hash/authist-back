import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type GalleryItem } from '../../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { GalleryItems } = createModels(c.env.DB)
  const form = await c.req.formData()
  const title = form.get('title') as string
  const imageKey = form.get('image_key') as string

  if (!imageKey) return c.json({ error: 'Image requise' }, 400)

  const created = await GalleryItems.create({
    title,
    image_key: imageKey,
    description: (form.get('description') as string) || null,
    category: (form.get('category') as string) || null,
    display_order: form.get('display_order') ? Number(form.get('display_order')) : 0,
    created_at: new Date().toISOString(),
  })

  await logActivity(c.env.DB, 'create', 'gallery', created.id, title, imageKey)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { GalleryItems } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const title = form.get('title') as string
  const imageKey = (form.get('image_key') as string) || null

  const data: Partial<GalleryItem> = {
    title,
    description: (form.get('description') as string) || null,
    category: (form.get('category') as string) || null,
    display_order: form.get('display_order') ? Number(form.get('display_order')) : 0,
  }
  if (imageKey !== null) data.image_key = imageKey

  await GalleryItems.update(id, data)
  await logActivity(c.env.DB, 'update', 'gallery', id, title, imageKey)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { GalleryItems } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await GalleryItems.findById(id)
  await GalleryItems.delete(id)
  await logActivity(c.env.DB, 'delete', 'gallery', id, entity?.title ?? null, entity?.image_key ?? null)
  return c.json({ success: true })
})

export default app
