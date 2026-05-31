import { Hono } from 'hono'
import { createModels } from '../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { ContactMessages } = createModels(c.env.DB)
  const body = await c.req.json()
  const { name, email, subject, message } = body

  if (!name || !email || !message) {
    return c.json({ error: 'Nom, email et message sont requis' }, 400)
  }

  await ContactMessages.create({
    name,
    email,
    subject: subject || null,
    message,
    read_status: 0,
    replied: 0,
    created_at: new Date().toISOString(),
  })

  return c.json({ success: true }, 201)
})

export default app
