import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type Advisor } from '../../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', async (c) => {
  const { Advisors } = createModels(c.env.DB)
  const results = await Advisors.findAll({
    orderBy: { column: 'created_at', direction: 'DESC' },
  })
  return c.json(results)
})

app.post('/', async (c) => {
  const { Advisors } = createModels(c.env.DB)
  const form = await c.req.formData()
  const name = form.get('name') as string
  const photoKey = (form.get('photo') as string) || null
  const now = new Date().toISOString()

  const created = await Advisors.create({
    name,
    email: (form.get('email') as string) || null,
    phone: (form.get('phone') as string) || null,
    facebook: (form.get('facebook') as string) || null,
    twitter: (form.get('twitter') as string) || null,
    photo: photoKey,
    created_at: now,
    updated_at: now,
  })

  await logActivity(c.env.DB, 'create', 'advisor', created.id, name, photoKey)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { Advisors } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const name = form.get('name') as string
  const photoKey = (form.get('photo') as string) || null

  const data: Partial<Advisor> = {
    name,
    email: (form.get('email') as string) || null,
    phone: (form.get('phone') as string) || null,
    facebook: (form.get('facebook') as string) || null,
    twitter: (form.get('twitter') as string) || null,
    updated_at: new Date().toISOString(),
  }
  if (photoKey !== null) data.photo = photoKey

  await Advisors.update(id, data)
  await logActivity(c.env.DB, 'update', 'advisor', id, name, photoKey)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { Advisors } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await Advisors.findById(id)
  await Advisors.delete(id)
  await logActivity(c.env.DB, 'delete', 'advisor', id, entity?.name ?? null, entity?.photo ?? null)
  return c.json({ success: true })
})

export default app
