import { Hono } from 'hono'
import { createModels } from '../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', async (c) => {
  const { Events } = createModels(c.env.DB)
  const results = await Events.findAll({
    where: { published: 1 },
    orderBy: { column: 'start_date', direction: 'ASC' },
  })
  return c.json(results)
})

app.get('/all', async (c) => {
  const { Events } = createModels(c.env.DB)
  const results = await Events.findAll({
    orderBy: { column: 'start_date', direction: 'ASC' },
  })
  return c.json(results)
})

app.get('/:id', async (c) => {
  const { Events } = createModels(c.env.DB)
  const row = await Events.findById(c.req.param('id'))
  if (!row) return c.json({ error: 'Introuvable' }, 404)
  return c.json(row)
})

export default app
