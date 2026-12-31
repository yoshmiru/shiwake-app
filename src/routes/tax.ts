// Tax filing aggregation route
import { Hono } from 'hono'
import type { Bindings, AccountType, AccountBalance } from '../types'
import { TaxPage } from '../views/tax'
import { getYearParam, getFormat } from '../utils/request'
import { calcBalance, toAccountBalances, buildCsv } from '../services/financial'

export const taxRouter = new Hono<{ Bindings: Bindings }>()

/**
 * GET /tax?year=YYYY[&format=csv]
 * Returns aggregated revenue/expense for the specified fiscal year.
 * If `format=csv` returns a CSV download, otherwise JSON.
 */
taxRouter.get('/', async (c) => {
  const year = getYearParam(c)
  const format = getFormat(c)

  // Aggregate per account for the whole year
  const res = await c.env.DB.prepare(`
    SELECT
      a.id,
      a.code,
      a.name,
      a.type,
      COALESCE(SUM(CASE WHEN jl.side = 'debit' AND substr(je.date, 1, 4) = ? THEN jl.amount ELSE 0 END), 0) as debit,
      COALESCE(SUM(CASE WHEN jl.side = 'credit' AND substr(je.date, 1, 4) = ? THEN jl.amount ELSE 0 END), 0) as credit
    FROM accounts a
    LEFT JOIN journal_lines jl ON jl.account_id = a.id
    LEFT JOIN journal_entries je ON je.id = jl.journal_entry_id
    GROUP BY a.id
    ORDER BY a.code ASC
  `).bind(year, year).all<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>()


  const balances: AccountBalance[] = toAccountBalances(res.results)

  const revenues = balances.filter((a) => a.type === 'revenue')
  const totalRevenue = revenues.reduce((sum, a) => sum + a.balance, 0)
  const expenses = balances.filter((a) => a.type === 'expense')
  const totalExpense = expenses.reduce((sum, a) => sum + a.balance, 0)
  const netIncome = totalRevenue - totalExpense

  if (format === 'csv') {
    const csv = buildCsv(balances, { totalRevenue, totalExpense, netIncome })
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="tax-${year}.csv"`,
      },
    })
  }
  // Render HTML view (default)
  return c.html(TaxPage({
    year,
    totalRevenue,
    totalExpense,
    netIncome,
    accounts: balances,
  }))
})
