/** @jsxImportSource hono/jsx */
import { Layout } from './layout'
import type { AccountBalance } from '../types'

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

      <section class="card summary-box" style={profit ? 'background:#e6f4ea;' : 'background:#fee2e2;'}>
        <div>
          <span class="summary-label">純{profit ? '利益' : '損失'}</span>
          <div class="summary-value">{Math.abs(netIncome).toLocaleString()}<span class="unit"> 円</span></div>
        </div>
        <div class="summary-breakdown">
          <div>総収入: <strong>{totalRevenue.toLocaleString()}</strong> 円</div>
          <div>総支出: <strong>{totalExpense.toLocaleString()}</strong> 円</div>
        </div>
      </section>

      <section class="card">
        <h2>科目別集計</h2>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width:5rem;">コード</th>
              <th>科目名</th>
              <th style="width:6rem;">種別</th>
              <th style="width:9rem; text-align:right;">借方</th>
              <th style="width:9rem; text-align:right;">貸方</th>
              <th style="width:9rem; text-align:right;">残高</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id}>
                <td>{a.code}</td>
                <td>{a.name}</td>
                <td>{a.type}</td>
                <td class="amount">{a.debit ? `${a.debit.toLocaleString()} 円` : '-'}</td>
                <td class="amount">{a.credit ? `${a.credit.toLocaleString()} 円` : '-'}</td>
                <td class="amount">{a.balance ? `${a.balance.toLocaleString()} 円` : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Layout>
  )
}
