import { Hono } from 'hono'
import { AccountsPage } from '../views/accounts'
import type { Account, Bindings } from '../types'

export const accountsRouter = new Hono<{ Bindings: Bindings }>()

// 一覧
accountsRouter.get('/', async (c) => {
  const accounts = await c.env.DB.prepare(
    'SELECT * FROM accounts ORDER BY code'
  ).all<Account>()
  return c.html(AccountsPage({ accounts: accounts.results }))
})

// 新規作成
accountsRouter.post('/', async (c) => {
  const body = await c.req.parseBody()
  const { code, name, type } = body as Record<string, string>

  // コード重複チェック
  const existing = await c.env.DB.prepare(
    'SELECT id FROM accounts WHERE code = ?'
  ).bind(code).first()
  if (existing) {
    return c.text(`科目コード ${code} はすでに存在します`, 400)
  }

  await c.env.DB.prepare(
    'INSERT INTO accounts (code, name, type) VALUES (?, ?, ?)'
  ).bind(code, name, type).run()

  return c.redirect('/accounts')
})

// 更新
accountsRouter.post('/:id/update', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.parseBody()
  const { code, name, type } = body as Record<string, string>

  await c.env.DB.prepare(
    'UPDATE accounts SET code = ?, name = ?, type = ? WHERE id = ?'
  ).bind(code, name, type, id).run()

  return c.redirect('/accounts')
})

// 削除
accountsRouter.post('/:id/delete', async (c) => {
  const id = c.req.param('id')

  // 使用中チェック
  const used = await c.env.DB.prepare(
    'SELECT id FROM journal_lines WHERE account_id = ? LIMIT 1'
  ).bind(id).first()
  if (used) {
    return c.text('この勘定科目は仕訳で使用中のため削除できません', 400)
  }

  await c.env.DB.prepare('DELETE FROM accounts WHERE id = ?').bind(id).run()
  return c.redirect('/accounts')
})
