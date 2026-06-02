import { Hono } from 'hono'
import { logActivity } from '../../lib/activity'
import { createModels, type Expert } from '../../../utils/tables'
import { resolveSlug } from '../../../utils/slug'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.post('/', async (c) => {
  const { Experts, Advisors } = createModels(c.env.DB)
  const form = await c.req.formData()
  const advisorId = (form.get('advisor_id') as string) || null
  if (!advisorId) return c.json({ error: 'Conseiller requis' }, 400)
  const advisor = await Advisors.findById(advisorId)
  if (!advisor) return c.json({ error: 'Conseiller introuvable' }, 400)

  const adviceTitle = (form.get('advice_title') as string) || null
  const now = new Date().toISOString()

  const created = await Experts.create({
    advisor_id: advisorId,
    slug: resolveSlug(form.get('slug') as string | null, adviceTitle ?? advisor.name),
    advice_title: adviceTitle,
    advice_content: (form.get('advice_content') as string) || null,
    featured: form.get('featured') === 'true' ? 1 : 0,
    published: form.get('published') === 'true' ? 1 : 0,
    published_at: (form.get('published_at') as string) || now,
    created_at: now,
    updated_at: now,
  })

  await logActivity(c.env.DB, 'create', 'expert', created.id, adviceTitle ?? advisor.name, advisor.photo)
  return c.json({ id: created.id }, 201)
})

app.put('/:id', async (c) => {
  const { Experts, Advisors } = createModels(c.env.DB)
  const id = c.req.param('id')
  const form = await c.req.formData()
  const advisorId = (form.get('advisor_id') as string) || null
  if (!advisorId) return c.json({ error: 'Conseiller requis' }, 400)
  const advisor = await Advisors.findById(advisorId)
  if (!advisor) return c.json({ error: 'Conseiller introuvable' }, 400)

  const adviceTitle = (form.get('advice_title') as string) || null

  const data: Partial<Expert> = {
    advisor_id: advisorId,
    slug: resolveSlug(form.get('slug') as string | null, adviceTitle ?? advisor.name),
    advice_title: adviceTitle,
    advice_content: (form.get('advice_content') as string) || null,
    featured: form.get('featured') === 'true' ? 1 : 0,
    published: form.get('published') === 'true' ? 1 : 0,
    published_at: (form.get('published_at') as string) || null,
    updated_at: new Date().toISOString(),
  }

  await Experts.update(id, data)
  await logActivity(c.env.DB, 'update', 'expert', id, adviceTitle ?? advisor.name, advisor.photo)
  return c.json({ success: true })
})

app.delete('/:id', async (c) => {
  const { Experts } = createModels(c.env.DB)
  const id = c.req.param('id')
  const entity = await Experts.findById(id)
  await Experts.delete(id)
  await logActivity(c.env.DB, 'delete', 'expert', id, entity?.advice_title ?? null, null)
  return c.json({ success: true })
})

export default app
