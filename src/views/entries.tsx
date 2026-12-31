/** @jsxImportSource hono/jsx */
import { Layout } from './layout'
import type { Account, Entry } from '../types'

export function EntriesPage({
  entries,
  accounts,
  availableMonths,
  currentMonth,
  prevMonth,
  nextMonth,
  todayMonth,
  priorNetIncome = 0,
  priorAsset = 0,
}: {
  entries: Entry[]
  accounts: Account[]
  availableMonths: string[]
  currentMonth: string
  prevMonth: string
  nextMonth: string
  todayMonth: string
  priorNetIncome?: number
  priorAsset?: number
}) {
  let totalIncome = 0
  let totalExpense = 0

  for (const entry of entries) {
    for (const line of entry.debitLines) {
      if (line.accountType === 'expense') {
        totalExpense += line.amount
      } else if (line.accountType === 'revenue') {
        totalIncome -= line.amount
      }
    }
    for (const line of entry.creditLines) {
      if (line.accountType === 'revenue') {
        totalIncome += line.amount
      } else if (line.accountType === 'expense') {
        totalExpense -= line.amount
      }
    }
  }

  const netIncome = totalIncome - totalExpense
  const totalCumulative = priorNetIncome + netIncome

  return (
    <Layout title="仕訳帳" currentNav="entries">
      <h1>仕訳帳</h1>

      {/* 入力フォーム */}
      <section class="card">
        <h2>新規仕訳</h2>
        <form method="post" action="/entries" id="entry-form">
          <div class="row">
            <label>日付
              <input
                type="date"
                name="date"
                required
                value={new Date().toISOString().slice(0, 10)}
              />
            </label>
            <label class="grow">摘要
              <input type="text" name="desc" required placeholder="例: 旅費精算" />
            </label>
          </div>

          <table id="lines-table">
            <thead>
              <tr>
                <th style="width: 6rem;">借/貸</th>
                <th>勘定科目</th>
                <th style="width: 8rem;">金額</th>
                <th style="width: 3rem;"></th>
              </tr>
            </thead>
            <tbody id="lines-body">
              <LineRow accounts={accounts} />
              <LineRow accounts={accounts} side="credit" />
            </tbody>
            <tfoot>
              <tr>
                <td colspan={2}>
                  <button type="button" onclick="balanceCredit()">貸方を借方合計に合わせる↓</button>
                </td>
                <td>
                  <div>借方: <span id="debit-total">0</span></div>
                  <div>貸方: <span id="credit-total">0</span></div>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>

          <div class="row">
            <button type="button" onclick="addLine()">＋行追加</button>
            <button type="submit" class="primary">保存</button>
          </div>
        </form>
      </section>

      {/* 仕訳一覧 */}
      <section class="card">
        <div class="filter-header">
          <h2>仕訳一覧</h2>
          <div class="month-summary">
            <span>件数: <strong>{entries.length}</strong> 件</span>
            {currentMonth !== 'all' ? (
              <>
                <span>前月繰越: <strong class={priorNetIncome >= 0 ? 'profit-text' : 'loss-text'}>{priorNetIncome.toLocaleString()}</strong> 円</span>
                <span>当月収入: <strong class="income-text">{totalIncome.toLocaleString()}</strong> 円</span>
                <span>当月支出: <strong class="expense-text">{totalExpense.toLocaleString()}</strong> 円</span>
                <span>当月差引: <strong class={netIncome >= 0 ? 'profit-text' : 'loss-text'}>{netIncome >= 0 ? `+${netIncome.toLocaleString()}` : netIncome.toLocaleString()}</strong> 円</span>
                <span class="summary-balance">当月末累計: <strong class={totalCumulative >= 0 ? 'profit-text' : 'loss-text'}>{totalCumulative.toLocaleString()}</strong> 円</span>
              </>
            ) : (
              <>
                <span>総収入: <strong class="income-text">{totalIncome.toLocaleString()}</strong> 円</span>
                <span>総支出: <strong class="expense-text">{totalExpense.toLocaleString()}</strong> 円</span>
                <span>累計差引: <strong class={netIncome >= 0 ? 'profit-text' : 'loss-text'}>{netIncome >= 0 ? `+${netIncome.toLocaleString()}` : netIncome.toLocaleString()}</strong> 円</span>
              </>
            )}
          </div>
        </div>

        <div class="month-nav-bar">
          <div class="month-nav">
            {currentMonth !== 'all' ? (
              <>
                <a href={`/entries?month=${prevMonth}`} class="btn-nav">◀ 前月</a>
                <select
                  class="month-select"
                  onchange="location.href='/entries?month=' + this.value"
                >
                  {availableMonths.map((m) => (
                    <option value={m} selected={m === currentMonth}>
                      {m.replace('-', '年')}月
                    </option>
                  ))}
                  <option value="all" selected={currentMonth === 'all'}>
                    全期間
                  </option>
                </select>
                <a href={`/entries?month=${nextMonth}`} class="btn-nav">次月 ▶</a>
                <a href={`/entries?month=${todayMonth}`} class="btn-nav">今月</a>
              </>
            ) : (
              <>
                <select
                  class="month-select"
                  onchange="location.href='/entries?month=' + this.value"
                >
                  {availableMonths.map((m) => (
                    <option value={m} selected={m === currentMonth}>
                      {m.replace('-', '年')}月
                    </option>
                  ))}
                  <option value="all" selected={currentMonth === 'all'}>
                    全期間
                  </option>
                </select>
                <a href={`/entries?month=${todayMonth}`} class="btn-nav">今月を表示</a>
              </>
            )}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 6.5rem;">日付</th>
              <th style="width: 14rem;">借方</th>
              <th style="width: 14rem;">貸方</th>
              <th>摘要</th>
              <th style="width: 4.5rem;">操作</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colspan={5} style="text-align: center; color: #888; padding: 1.5rem;">
                  仕訳データがありません
                </td>
              </tr>
            ) : (
              entries.map((e) => (
                <tr key={e.id}>
                  <td class="cell-date">{e.date}</td>
                  <td class="cell-side">
                    {e.debitLines.map((line) => (
                      <div class="line-item" key={line.id}>
                        <span class="account-name">{line.accountName}</span>
                        <span class="line-amount">{line.amount.toLocaleString()}円</span>
                      </div>
                    ))}
                  </td>
                  <td class="cell-side">
                    {e.creditLines.map((line) => (
                      <div class="line-item" key={line.id}>
                        <span class="account-name">{line.accountName}</span>
                        <span class="line-amount">{line.amount.toLocaleString()}円</span>
                      </div>
                    ))}
                  </td>
                  <td>{e.description}</td>
                  <td>
                    <form
                      method="post"
                      action={`/entries/${e.id}/delete?month=${currentMonth}`}
                      onsubmit="return confirm('削除しますか？')"
                    >
                      <button type="submit" class="danger">削除</button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <script dangerouslySetInnerHTML={{ __html: clientScript }} />
    </Layout>
  )
}

function LineRow({
  accounts,
  side = 'debit',
}: {
  accounts: Account[]
  side?: 'debit' | 'credit'
}) {
  return (
    <tr>
      <td>
        <select name="side[]">
          <option value="debit"  selected={side === 'debit'}>借方</option>
          <option value="credit" selected={side === 'credit'}>貸方</option>
        </select>
      </td>
      <td>
        <select name="account[]">
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.code} {a.name}</option>
          ))}
        </select>
      </td>
      <td><input type="number" name="amount[]" min="1" required placeholder="0" /></td>
      <td><button type="button" onclick="removeLine(this)">✕</button></td>
    </tr>
  )
}

const clientScript = `
function getRows() {
  return Array.from(document.querySelectorAll('#lines-body tr'))
}

function calcTotals() {
  let debit = 0, credit = 0
  getRows().forEach(row => {
    const side   = row.querySelector('select[name="side[]"]').value
    const amount = parseInt(row.querySelector('input[name="amount[]"]').value) || 0
    if (side === 'debit')  debit  += amount
    if (side === 'credit') credit += amount
  })
  document.getElementById('debit-total').textContent  = debit.toLocaleString()
  document.getElementById('credit-total').textContent = credit.toLocaleString()

  // 一致してたら緑、不一致なら赤
  const match = debit === credit && debit > 0
  const el = document.getElementById('credit-total').closest('td')
  el.style.color = match ? '#16a34a' : '#dc2626'
  return { debit, credit }
}

function balanceCredit() {
  const { debit } = calcTotals()

  // 貸方行を取得
  const creditRows = getRows().filter(row =>
    row.querySelector('select[name="side[]"]').value === 'credit'
  )
  if (creditRows.length === 0) return

  // 貸方の最後の行に残額をセット
  const lastRow = creditRows[creditRows.length - 1]
  const otherCredit = creditRows.slice(0, -1).reduce((sum, row) => {
    return sum + (parseInt(row.querySelector('input[name="amount[]"]').value) || 0)
  }, 0)
  lastRow.querySelector('input[name="amount[]"]').value = debit - otherCredit
  calcTotals()
}

function addLine() {
  const tbody = document.getElementById('lines-body')
  const first = tbody.querySelector('tr')
  const clone = first.cloneNode(true)
  clone.querySelectorAll('input').forEach(i => i.value = '')
  tbody.appendChild(clone)
  calcTotals()
}

function removeLine(btn) {
  const tbody = document.getElementById('lines-body')
  if (tbody.querySelectorAll('tr').length <= 2) return
  btn.closest('tr').remove()
  calcTotals()
}

// 金額・借貸変更時にリアルタイム更新
document.getElementById('lines-body').addEventListener('input', calcTotals)
document.getElementById('lines-body').addEventListener('change', calcTotals)
`
