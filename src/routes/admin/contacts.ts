import { Hono } from 'hono'
import { createModels, type ContactMessage } from '../../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', async (c) => {
  const { ContactMessages } = createModels(c.env.DB)
  const results = await ContactMessages.findAll({
    orderBy: { column: 'created_at', direction: 'DESC' },
  })
  return c.json(results)
})

app.get('/:id', async (c) => {
  const { ContactMessages } = createModels(c.env.DB)
  const row = await ContactMessages.findById(c.req.param('id'))
  if (!row) return c.json({ error: 'Introuvable' }, 404)
  return c.json(row)
})

app.put('/:id', async (c) => {
  const { ContactMessages } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const readStatus = form.get('read_status')
  const replied = form.get('replied')

  const data: Partial<ContactMessage> = {}
  if (readStatus !== null) data.read_status = readStatus === 'true' ? 1 : 0
  if (replied !== null) data.replied = replied === 'true' ? 1 : 0

  await ContactMessages.update(id, data)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { ContactMessages } = createModels(c.env.DB)
  const id = c.req.param('id')
  await ContactMessages.delete(id)
  return c.json({ success: true })
})

export default app
