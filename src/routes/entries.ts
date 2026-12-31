import { Hono } from 'hono'
import { EntriesPage } from '../views/entries'
import type { Account, Entry, EntryLine, Bindings } from '../types'

export const entriesRouter = new Hono<{ Bindings: Bindings }>()

function getAdjacentMonth(monthStr: string, offset: number): string {
  const parts = monthStr.split('-')
  const year = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10) - 1 + offset
  const d = new Date(Date.UTC(year, month, 1))
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

// 一覧
entriesRouter.get('/', async (c) => {
  const today = new Date().toISOString().slice(0, 10)
  const todayMonth = today.slice(0, 7)

  // 存在する年月の一覧を取得
  const monthsRes = await c.env.DB.prepare(`
    SELECT DISTINCT substr(date, 1, 7) as month
    FROM journal_entries
    ORDER BY month DESC
  `).all<{ month: string }>()

  const dbMonths = monthsRes.results.map((r) => r.month).filter(Boolean)
  const availableMonthsSet = new Set(dbMonths)
  availableMonthsSet.add(todayMonth)
  const availableMonths = Array.from(availableMonthsSet).sort().reverse()

  const queryMonth = c.req.query('month')
  let currentMonth = queryMonth ?? todayMonth
  if (currentMonth !== 'all' && !/^\d{4}-\d{2}$/.test(currentMonth)) {
    currentMonth = todayMonth
  }

  const isAll = currentMonth === 'all'
  const prevMonth = isAll ? todayMonth : getAdjacentMonth(currentMonth, -1)
  const nextMonth = isAll ? todayMonth : getAdjacentMonth(currentMonth, 1)

  // 仕訳ヘッダ取得
  const entriesPromise = isAll
    ? c.env.DB.prepare(`
        SELECT
          je.id,
          je.date,
          je.description,
          SUM(CASE WHEN jl.side = 'debit' THEN jl.amount ELSE 0 END) as total
        FROM journal_entries je
        LEFT JOIN journal_lines jl ON jl.journal_entry_id = je.id
        GROUP BY je.id
        ORDER BY je.date DESC, je.id DESC
      `).all<{ id: number; date: string; description: string; total: number }>()
    : c.env.DB.prepare(`
        SELECT
          je.id,
          je.date,
          je.description,
          SUM(CASE WHEN jl.side = 'debit' THEN jl.amount ELSE 0 END) as total
        FROM journal_entries je
        LEFT JOIN journal_lines jl ON jl.journal_entry_id = je.id
        WHERE substr(je.date, 1, 7) = ?
        GROUP BY je.id
        ORDER BY je.date DESC, je.id DESC
      `).bind(currentMonth).all<{ id: number; date: string; description: string; total: number }>()

  // 明細取得
  const linesPromise = isAll
    ? c.env.DB.prepare(`
        SELECT
          jl.id,
          jl.journal_entry_id as journalEntryId,
          jl.side,
          jl.account_id as accountId,
          jl.amount,
          a.code as accountCode,
          a.name as accountName,
          a.type as accountType
        FROM journal_lines jl
        JOIN accounts a ON a.id = jl.account_id
        ORDER BY jl.id ASC
      `).all<EntryLine & { journalEntryId: number }>()
    : c.env.DB.prepare(`
        SELECT
          jl.id,
          jl.journal_entry_id as journalEntryId,
          jl.side,
          jl.account_id as accountId,
          jl.amount,
          a.code as accountCode,
          a.name as accountName,
          a.type as accountType
        FROM journal_lines jl
        JOIN accounts a ON a.id = jl.account_id
        JOIN journal_entries je ON je.id = jl.journal_entry_id
        WHERE substr(je.date, 1, 7) = ?
        ORDER BY jl.id ASC
      `).bind(currentMonth).all<EntryLine & { journalEntryId: number }>()

  const accountsPromise = c.env.DB.prepare(
    'SELECT * FROM accounts ORDER BY code'
  ).all<Account>()

  // 前月以前（繰越）の集計
  const priorPromise = isAll
    ? Promise.resolve({ priorRevenue: 0, priorExpense: 0, priorAsset: 0 })
    : c.env.DB.prepare(`
        SELECT
          COALESCE(SUM(CASE WHEN a.type = 'revenue' THEN (CASE WHEN jl.side = 'credit' THEN jl.amount ELSE -jl.amount END) ELSE 0 END), 0) as priorRevenue,
          COALESCE(SUM(CASE WHEN a.type = 'expense' THEN (CASE WHEN jl.side = 'debit' THEN jl.amount ELSE -jl.amount END) ELSE 0 END), 0) as priorExpense,
          COALESCE(SUM(CASE WHEN a.type = 'asset' THEN (CASE WHEN jl.side = 'debit' THEN jl.amount ELSE -jl.amount END) ELSE 0 END), 0) as priorAsset
        FROM journal_lines jl
        JOIN accounts a ON a.id = jl.account_id
        JOIN journal_entries je ON je.id = jl.journal_entry_id
        WHERE substr(je.date, 1, 7) < ?
      `).bind(currentMonth).first<{ priorRevenue: number; priorExpense: number; priorAsset: number }>()

  const [entriesRes, linesRes, accountsRes, priorRes] = await Promise.all([
    entriesPromise,
    linesPromise,
    accountsPromise,
    priorPromise,
  ])

  const priorRevenue = priorRes?.priorRevenue ?? 0
  const priorExpense = priorRes?.priorExpense ?? 0
  const priorNetIncome = priorRevenue - priorExpense
  const priorAsset = priorRes?.priorAsset ?? 0

  const linesByEntryId = new Map<number, { debit: EntryLine[]; credit: EntryLine[] }>()
  for (const line of linesRes.results) {
    if (!linesByEntryId.has(line.journalEntryId)) {
      linesByEntryId.set(line.journalEntryId, { debit: [], credit: [] })
    }
    const group = linesByEntryId.get(line.journalEntryId)!
    if (line.side === 'debit') {
      group.debit.push(line)
    } else if (line.side === 'credit') {
      group.credit.push(line)
    }
  }

  const entries: Entry[] = entriesRes.results.map((e) => {
    const lines = linesByEntryId.get(e.id) || { debit: [], credit: [] }
    return {
      id: e.id,
      date: e.date,
      description: e.description,
      total: e.total,
      debitLines: lines.debit,
      creditLines: lines.credit,
    }
  })

  return c.html(
    EntriesPage({
      entries,
      accounts: accountsRes.results,
      availableMonths,
      currentMonth,
      prevMonth,
      nextMonth,
      todayMonth,
      priorNetIncome,
      priorAsset,
    })
  )
})

// 新規作成
entriesRouter.post('/', async (c) => {
  const body = await c.req.parseBody({ all: true })

  const date        = body['date'] as string
  const description = body['desc'] as string
  const sidesRaw    = body['side[]']
  const accountIdsRaw = body['account[]']
  const amountsRaw  = body['amount[]']

  const sides      = Array.isArray(sidesRaw) ? sidesRaw as string[] : (sidesRaw ? [sidesRaw as string] : [])
  const accountIds = Array.isArray(accountIdsRaw) ? accountIdsRaw as string[] : (accountIdsRaw ? [accountIdsRaw as string] : [])
  const amounts    = Array.isArray(amountsRaw) ? amountsRaw as string[] : (amountsRaw ? [amountsRaw as string] : [])

  // 借方・貸方の合計チェック
  let debitTotal = 0, creditTotal = 0
  sides.forEach((side, i) => {
    const amt = parseInt(amounts[i]) || 0
    if (side === 'debit')  debitTotal  += amt
    if (side === 'credit') creditTotal += amt
  })
  if (debitTotal === 0 || debitTotal !== creditTotal) {
    return c.text('借方・貸方の合計が一致しないか、金額が無効です', 400)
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

  const entryMonth = date ? date.slice(0, 7) : ''
  return c.redirect(entryMonth ? `/entries?month=${entryMonth}` : '/entries')
})

// 削除
entriesRouter.post('/:id/delete', async (c) => {
  const id = c.req.param('id')
  const month = c.req.query('month')
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM journal_lines WHERE journal_entry_id = ?').bind(id),
    c.env.DB.prepare('DELETE FROM journal_entries WHERE id = ?').bind(id)
  ])
  return c.redirect(month ? `/entries?month=${month}` : '/entries')
})
