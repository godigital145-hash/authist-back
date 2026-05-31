import { Hono } from 'hono'
import { createModels } from '../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const results = await Associations.findAll({
    orderBy: { column: 'featured', direction: 'DESC' },
  })
  return c.json(results)
})

app.get('/:id', async (c) => {
  const { Associations } = createModels(c.env.DB)
  const row = await Associations.findById(c.req.param('id'))
  if (!row) return c.json({ error: 'Introuvable' }, 404)
  return c.json(row)
})

export default app
