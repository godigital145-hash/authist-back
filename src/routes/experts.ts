import { Hono } from 'hono'
import { createModels, type Expert, type Advisor } from '../../utils/tables'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

function enrich(expert: Expert, advisorsById: Map<string, Advisor>) {
  const advisor = expert.advisor_id ? advisorsById.get(expert.advisor_id) ?? null : null
  return {
    ...expert,
    advisor,
    // Champs aplatis pour rétro-compatibilité du front public
    name: advisor?.name ?? expert.name ?? null,
    photo: advisor?.photo ?? expert.photo ?? null,
    email: advisor?.email ?? expert.email ?? null,
    phone: advisor?.phone ?? expert.phone ?? null,
  }
}

async function loadAdvisorsMap(db: D1Database) {
  const { Advisors } = createModels(db)
  const list = await Advisors.findAll()
  return new Map(list.map((a) => [a.id, a]))
}

app.get('/', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const [results, advisorsById] = await Promise.all([
    Experts.findAll({ where: { published: 1 }, orderBy: { column: 'featured', direction: 'DESC' } }),
    loadAdvisorsMap(c.env.DB),
  ])
  return c.json(results.map((e) => enrich(e, advisorsById)))
})

app.get('/all', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const [results, advisorsById] = await Promise.all([
    Experts.findAll({ orderBy: { column: 'created_at', direction: 'DESC' } }),
    loadAdvisorsMap(c.env.DB),
  ])
  return c.json(results.map((e) => enrich(e, advisorsById)))
})

app.get('/:id', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const row = await Experts.findById(c.req.param('id'))
  if (!row) return c.json({ error: 'Introuvable' }, 404)
  const advisorsById = await loadAdvisorsMap(c.env.DB)
  return c.json(enrich(row, advisorsById))
})

export default app
