/** @jsxImportSource hono/jsx */
import { Layout } from './layout'
import type { AccountBalance } from '../types'
import { SummaryCard } from '../components/SummaryCard'
import { AccountTable } from '../components/AccountTable'

export function TaxPage(params: {
  year: string
  totalRevenue: number
  totalExpense: number
  netIncome: number
  accounts: AccountBalance[]
}) {
  const { year, totalRevenue, totalExpense, netIncome, accounts } = params
  const profit = netIncome >= 0
  return (
    <Layout title="確定申告集計" currentNav="tax">
      <h1>{year} 年度 確定申告集計</h1>

      <SummaryCard
        title={`純${profit ? '利益' : '損失'}`}
        value={netIncome}
        revenue={totalRevenue}
        expense={totalExpense}
        isProfit={profit}
      />

      <AccountTable title="科目別集計" accounts={accounts} />
    </Layout>
  )
}
