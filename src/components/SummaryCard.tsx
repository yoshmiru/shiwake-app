/** @jsxImportSource hono/jsx */
import type { Child } from 'hono/jsx'

type SummaryCardProps = {
  title: string
  value: number
  revenue: number
  expense: number
  isProfit: boolean
}

export function SummaryCard({ title, value, revenue, expense, isProfit }: SummaryCardProps) {
  const profitClass = isProfit ? 'profit' : 'loss'
  
  return (
    <section class={`card summary-box ${profitClass}`} style={{
      background: isProfit ? '#f0fdf4' : '#fef2f2',
      borderColor: isProfit ? '#bbf7d0' : '#fecaca',
    }}>
      <div>
        <span class="summary-label">{title}</span>
        <div class="summary-value">
          {Math.abs(value).toLocaleString()}
          <span class="unit"> 円</span>
        </div>
      </div>
      <div class="summary-breakdown">
        <div>総収入: <strong>{revenue.toLocaleString()}</strong> 円</div>
        <div>総支出: <strong>{expense.toLocaleString()}</strong> 円</div>
      </div>
    </section>
  )
}
