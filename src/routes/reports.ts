import { Hono } from 'hono'
import { ReportsPage } from '../views/reports'
import type { Bindings, AccountType, AccountBalance, FinancialReportsData } from '../types'
import { calcBalance } from '../services/financial'

export const reportsRouter = new Hono<{ Bindings: Bindings }>()

function getAdjacentMonth(monthStr: string, offset: number): string {
  const parts = monthStr.split('-')
  const year = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10) - 1 + offset
  const d = new Date(Date.UTC(year, month, 1))
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

reportsRouter.get('/', async (c) => {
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

  const activeTabRaw = c.req.query('tab')
  const activeTab: 'pl' | 'bs' | 'tb' =
    activeTabRaw === 'bs' || activeTabRaw === 'tb' ? activeTabRaw : 'pl'

  const isAll = currentMonth === 'all'
  const prevMonth = isAll ? todayMonth : getAdjacentMonth(currentMonth, -1)
  const nextMonth = isAll ? todayMonth : getAdjacentMonth(currentMonth, 1)

  // 1. 指定期間（単月 または 全期間）の勘定科目別集計（P/L および 試算表の期間表示用）
  const periodDataPromise = isAll
    ? c.env.DB.prepare(`
        SELECT
          a.id,
          a.code,
          a.name,
          a.type,
          COALESCE(SUM(CASE WHEN jl.side = 'debit' THEN jl.amount ELSE 0 END), 0) as debit,
          COALESCE(SUM(CASE WHEN jl.side = 'credit' THEN jl.amount ELSE 0 END), 0) as credit
        FROM accounts a
        LEFT JOIN journal_lines jl ON jl.account_id = a.id
        LEFT JOIN journal_entries je ON je.id = jl.journal_entry_id
        GROUP BY a.id
        ORDER BY a.code ASC
      `).all<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>()
    : c.env.DB.prepare(`
        SELECT
          a.id,
          a.code,
          a.name,
          a.type,
          COALESCE(SUM(CASE WHEN jl.side = 'debit' AND substr(je.date, 1, 7) = ? THEN jl.amount ELSE 0 END), 0) as debit,
          COALESCE(SUM(CASE WHEN jl.side = 'credit' AND substr(je.date, 1, 7) = ? THEN jl.amount ELSE 0 END), 0) as credit
        FROM accounts a
        LEFT JOIN journal_lines jl ON jl.account_id = a.id
        LEFT JOIN journal_entries je ON je.id = jl.journal_entry_id
        GROUP BY a.id
        ORDER BY a.code ASC
      `).bind(currentMonth, currentMonth).all<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>()

  // 2. 指定月末時点（累計）の勘定科目別集計（B/S 用）
  const cumulativeDataPromise = isAll
    ? c.env.DB.prepare(`
        SELECT
          a.id,
          a.code,
          a.name,
          a.type,
          COALESCE(SUM(CASE WHEN jl.side = 'debit' THEN jl.amount ELSE 0 END), 0) as debit,
          COALESCE(SUM(CASE WHEN jl.side = 'credit' THEN jl.amount ELSE 0 END), 0) as credit
        FROM accounts a
        LEFT JOIN journal_lines jl ON jl.account_id = a.id
        LEFT JOIN journal_entries je ON je.id = jl.journal_entry_id
        GROUP BY a.id
        ORDER BY a.code ASC
      `).all<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>()
    : c.env.DB.prepare(`
        SELECT
          a.id,
          a.code,
          a.name,
          a.type,
          COALESCE(SUM(CASE WHEN jl.side = 'debit' AND substr(je.date, 1, 7) <= ? THEN jl.amount ELSE 0 END), 0) as debit,
          COALESCE(SUM(CASE WHEN jl.side = 'credit' AND substr(je.date, 1, 7) <= ? THEN jl.amount ELSE 0 END), 0) as credit
        FROM accounts a
        LEFT JOIN journal_lines jl ON jl.account_id = a.id
        LEFT JOIN journal_entries je ON je.id = jl.journal_entry_id
        GROUP BY a.id
        ORDER BY a.code ASC
      `).bind(currentMonth, currentMonth).all<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>()

  const [periodRes, cumulativeRes] = await Promise.all([
    periodDataPromise,
    cumulativeDataPromise,
  ])


  // --- P/L 算出 (期間集計) ---
  const periodBalances: AccountBalance[] = periodRes.results.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    debit: row.debit,
    credit: row.credit,
    balance: calcBalance(row.type, row.debit, row.credit),
  }))

  const revenues = periodBalances.filter((a) => a.type === 'revenue' && (a.debit !== 0 || a.credit !== 0 || a.balance !== 0))
  const revenueTotal = periodBalances
    .filter((a) => a.type === 'revenue')
    .reduce((sum, a) => sum + a.balance, 0)

  const expenses = periodBalances.filter((a) => a.type === 'expense' && (a.debit !== 0 || a.credit !== 0 || a.balance !== 0))
  const expenseTotal = periodBalances
    .filter((a) => a.type === 'expense')
    .reduce((sum, a) => sum + a.balance, 0)

  const netIncome = revenueTotal - expenseTotal

  // --- B/S 算出 (累計集計) ---
  const cumulativeBalances: AccountBalance[] = cumulativeRes.results.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    debit: row.debit,
    credit: row.credit,
    balance: calcBalance(row.type, row.debit, row.credit),
  }))

  const assets = cumulativeBalances.filter((a) => a.type === 'asset' && (a.debit !== 0 || a.credit !== 0 || a.balance !== 0))
  const assetTotal = cumulativeBalances
    .filter((a) => a.type === 'asset')
    .reduce((sum, a) => sum + a.balance, 0)

  const liabilities = cumulativeBalances.filter((a) => a.type === 'liability' && (a.debit !== 0 || a.credit !== 0 || a.balance !== 0))
  const liabilityTotal = cumulativeBalances
    .filter((a) => a.type === 'liability')
    .reduce((sum, a) => sum + a.balance, 0)

  const equities = cumulativeBalances.filter((a) => a.type === 'equity' && (a.debit !== 0 || a.credit !== 0 || a.balance !== 0))
  const equityTotal = cumulativeBalances
    .filter((a) => a.type === 'equity')
    .reduce((sum, a) => sum + a.balance, 0)

  // 累計純利益
  const cumulativeRevenueTotal = cumulativeBalances
    .filter((a) => a.type === 'revenue')
    .reduce((sum, a) => sum + a.balance, 0)
  const cumulativeExpenseTotal = cumulativeBalances
    .filter((a) => a.type === 'expense')
    .reduce((sum, a) => sum + a.balance, 0)
  const cumulativeNetIncome = cumulativeRevenueTotal - cumulativeExpenseTotal

  const totalLiabilitiesAndEquity = liabilityTotal + equityTotal + cumulativeNetIncome
  const isBalanced = assetTotal === totalLiabilitiesAndEquity

  // --- 試算表 (T/B) 算出 (期間集計ベース) ---
  let tbTotalDebit = 0
  let tbTotalCredit = 0
  let tbTotalDebitBalance = 0
  let tbTotalCreditBalance = 0

  const trialBalances = periodBalances.map((acc) => {
    tbTotalDebit += acc.debit
    tbTotalCredit += acc.credit

    const diff = acc.debit - acc.credit
    const debitBalance = diff > 0 ? diff : 0
    const creditBalance = diff < 0 ? -diff : 0

    tbTotalDebitBalance += debitBalance
    tbTotalCreditBalance += creditBalance

    return {
      account: acc,
      debitBalance,
      creditBalance,
    }
  })

  const reportData: FinancialReportsData = {
    currentMonth,
    availableMonths,
    prevMonth,
    nextMonth,
    todayMonth,
    activeTab,

    revenues,
    revenueTotal,
    expenses,
    expenseTotal,
    netIncome,

    assets,
    assetTotal,
    liabilities,
    liabilityTotal,
    equities,
    equityTotal,
    cumulativeNetIncome,
    totalLiabilitiesAndEquity,
    isBalanced,

    trialBalances,
    tbTotalDebit,
    tbTotalCredit,
    tbTotalDebitBalance,
    tbTotalCreditBalance,
  }

  return c.html(ReportsPage(reportData))
})
