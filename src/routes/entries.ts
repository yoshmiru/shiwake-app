import { Hono } from 'hono'
import { EntriesPage } from '../views/entries'

type Bindings = { DB: D1Database }

export const entriesRouter = new Hono<{ Bindings: Bindings }>()

// 一覧
entriesRouter.get('/', async (c) => {
  const entries = await c.env.DB.prepare(`
    SELECT
      je.id,
      je.date,
      je.description,
      SUM(CASE WHEN jl.side = 'debit' THEN jl.amount ELSE 0 END) as total
    FROM journal_entries je
    LEFT JOIN journal_lines jl ON jl.journal_entry_id = je.id
    GROUP BY je.id
    ORDER BY je.date DESC, je.id DESC
  `).all()

  const accounts = await c.env.DB.prepare(
    'SELECT * FROM accounts ORDER BY code'
  ).all()

  return c.html(EntriesPage({ entries: entries.results, accounts: accounts.results }))
})

// 新規作成
entriesRouter.post('/', async (c) => {
  const body = await c.req.parseBody({ all: true })

  const date        = body['date'] as string
  const description = body['desc'] as string
  const sides       = body['side[]']   as string[]
  const accountIds  = body['account[]'] as string[]
  const amounts     = body['amount[]'] as string[]

  // 借方・貸方の合計チェック
  let debitTotal = 0, creditTotal = 0
  sides.forEach((side, i) => {
    const amt = parseInt(amounts[i])
    if (side === 'debit')  debitTotal  += amt
    if (side === 'credit') creditTotal += amt
  })
  if (debitTotal !== creditTotal) {
    return c.text('借方・貸方の合計が一致しません', 400)
  }

  const { meta } = await c.env.DB.prepare(
    'INSERT INTO journal_entries (date, description) VALUES (?, ?)'
  ).bind(date, description).run()

  const entryId = meta.last_row_id

  const stmt = c.env.DB.prepare(
    'INSERT INTO journal_lines (journal_entry_id, side, account_id, amount) VALUES (?, ?, ?, ?)'
  )
  await c.env.DB.batch(
    sides.map((side, i) =>
      stmt.bind(entryId, side, parseInt(accountIds[i]), parseInt(amounts[i]))
    )
  )

  return c.redirect('/entries')
})

// 削除
entriesRouter.post('/:id/delete', async (c) => {
  const id = c.req.param('id')
  await c.env.DB.prepare('DELETE FROM journal_lines WHERE journal_entry_id = ?').bind(id).run()
  await c.env.DB.prepare('DELETE FROM journal_entries WHERE id = ?').bind(id).run()
  return c.redirect('/entries')
})
