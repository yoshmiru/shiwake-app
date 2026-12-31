/** @jsxImportSource hono/jsx */
import type { Child } from 'hono/jsx'

type LayoutProps = {
  title: string
  currentNav: 'entries' | 'accounts' | 'reports' | 'tax'
  children: Child
}

export function Layout({ title, currentNav, children }: LayoutProps) {
  return (
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <style>{commonCss}</style>
      </head>
      <body>
        <nav>
          <a href="/entries" class={currentNav === 'entries' ? 'active' : ''}>仕訳帳</a>
          <a href="/accounts" class={currentNav === 'accounts' ? 'active' : ''}>勘定科目</a>
          <a href="/reports" class={currentNav === 'reports' ? 'active' : ''}>財務諸表</a>
          <a href="/tax" class={currentNav === 'tax' ? 'active' : ''}>確定申告</a>
        </nav>
        {children}
      </body>
    </html>
  )
}

const commonCss = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1rem; color: #222; }
nav { display: flex; gap: 1rem; margin-bottom: 1.5rem; border-bottom: 1px solid #ddd; padding-bottom: .75rem; }
nav a { text-decoration: none; color: #555; padding: .25rem .5rem; border-radius: 4px; }
nav a.active { color: #2563eb; font-weight: bold; }
h1 { margin-bottom: 1.5rem; }
h2 { margin-bottom: 1rem; font-size: 1rem; color: #555; }
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem; }
.row { display: flex; gap: 1rem; align-items: flex-end; margin-bottom: 1rem; }
.grow { flex: 1; }
.inline-form { display: flex; gap: .5rem; align-items: center; flex-wrap: wrap; }
label { display: flex; flex-direction: column; gap: 4px; font-size: .85rem; }
input, select { padding: .4rem .6rem; border: 1px solid #ccc; border-radius: 4px; font-size: .9rem; }
table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
th, td { text-align: left; padding: .5rem; border-bottom: 1px solid #eee; font-size: .9rem; vertical-align: middle; }
th { background: #f7f7f7; }
.amount { text-align: right; font-variant-numeric: tabular-nums; }
.cell-date { vertical-align: top; white-space: nowrap; }
.cell-side { vertical-align: top; }
.line-item { display: flex; justify-content: space-between; align-items: baseline; gap: .75rem; padding: 2px 0; }
.line-amount { font-variant-numeric: tabular-nums; white-space: nowrap; color: #333; }
.account-name { word-break: break-word; }
.filter-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .75rem; margin-bottom: .75rem; }
.filter-header h2 { margin-bottom: 0; }
.month-nav-bar { margin-bottom: 1rem; }
.month-nav { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
.month-select { font-weight: bold; padding: .35rem .6rem; }
.btn-nav { display: inline-block; padding: .35rem .65rem; border: 1px solid #ccc; border-radius: 4px; text-decoration: none; color: #333; font-size: .85rem; background: #fff; }
.btn-nav:hover { background: #f5f5f5; }
.month-summary { display: flex; gap: 1rem; font-size: .9rem; color: #555; align-items: center; flex-wrap: wrap; }
.month-summary strong { color: #111; font-size: 1rem; }
.income-text { color: #059669 !important; }
.expense-text { color: #dc2626 !important; }
.profit-text { color: #2563eb !important; }
.loss-text { color: #dc2626 !important; }
.summary-balance { padding-left: .5rem; border-left: 2px solid #ddd; }
button { padding: .4rem .9rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; background: #fff; font-size: .9rem; }
button.primary { background: #2563eb; color: #fff; border-color: #2563eb; }
button.danger  { background: #fff; color: #dc2626; border-color: #dc2626; }

/* 財務諸表・レポート用スタイル */
.tabs { display: flex; gap: .5rem; border-bottom: 2px solid #e5e7eb; margin-top: 1rem; padding-bottom: 0; }
.tab-btn { text-decoration: none; padding: .5rem 1rem; border-radius: 6px 6px 0 0; color: #4b5563; font-size: .9rem; font-weight: 500; }
.tab-btn:hover { background: #f3f4f6; }
.tab-btn.active { color: #2563eb; background: #eff6ff; border-bottom: 2px solid #2563eb; font-weight: bold; margin-bottom: -2px; }
.period-badge { font-size: .9rem; color: #4b5563; }
.period-badge strong { color: #111; font-size: 1rem; }
.summary-box { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid transparent; }
.summary-box.profit { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.summary-box.loss { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
.summary-label { font-size: .85rem; font-weight: 500; display: block; margin-bottom: .25rem; }
.summary-value { font-size: 1.75rem; font-weight: bold; }
.summary-value .unit { font-size: 1rem; font-weight: normal; }
.summary-breakdown { text-align: right; font-size: .9rem; line-height: 1.5; color: #374151; }
.report-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 1.25rem; }
.report-table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
.report-table tfoot th, .report-table tfoot td { background: #f9fafb; font-weight: bold; border-top: 1px solid #d1d5db; }
.bs-balance-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .75rem; padding: .75rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: .9rem; }
.bs-balance-bar.balanced { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
.bs-balance-bar.unbalanced { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
`
