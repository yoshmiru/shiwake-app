/** @jsxImportSource hono/jsx */
import type { Child } from 'hono/jsx'
import type { AccountBalance } from '../types'

type AccountTableProps = {
  title: string
  accounts: AccountBalance[]
}

export function AccountTable({ title, accounts }: AccountTableProps) {
  return (
    <section class="card">
      <h2>{title}</h2>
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
  )
}
