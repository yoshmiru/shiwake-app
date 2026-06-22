/** @jsxImportSource hono/jsx */

type Account = { id: number; code: string; name: string; type: string }
type Entry   = { id: number; date: string; description: string; total: number }

export function EntriesPage({
  entries,
  accounts,
}: {
  entries: Entry[]
  accounts: Account[]
}) {
  return (
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>仕訳帳</title>
        <style>{css}</style>
      </head>
      <body>
        <nav>
          <a href="/entries" class="active">仕訳帳</a>
          <a href="/accounts">勘定科目</a>
        </nav>

        <h1>仕訳帳</h1>

        {/* 入力フォーム */}
        <section class="card">
          <h2>新規仕訳</h2>
          <form method="post" action="/entries" id="entry-form">
            <div class="row">
              <label>日付
                <input type="date" name="date" required
                  value={new Date().toISOString().slice(0, 10)} />
              </label>
              <label class="grow">摘要
                <input type="text" name="desc" required placeholder="例: 旅費精算" />
              </label>
            </div>

            <table id="lines-table">
              <thead>
                <tr>
                  <th>借/貸</th><th>勘定科目</th><th>金額</th><th></th>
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
          <h2>仕訳一覧</h2>
          <table>
            <thead>
              <tr><th>日付</th><th>摘要</th><th>金額</th><th></th></tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{e.description}</td>
                  <td class="amount">{e.total.toLocaleString()}円</td>
                  <td>
                    <form method="post" action={`/entries/${e.id}/delete`}
                      onsubmit="return confirm('削除しますか？')">
                      <button type="submit" class="danger">削除</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <script dangerouslySetInnerHTML={{ __html: clientScript }} />
      </body>
    </html>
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

const css = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1rem; color: #222; }
h1 { margin-bottom: 1.5rem; }
h2 { margin-bottom: 1rem; font-size: 1rem; color: #555; }
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem; }
.row { display: flex; gap: 1rem; align-items: flex-end; margin-bottom: 1rem; }
.grow { flex: 1; }
label { display: flex; flex-direction: column; gap: 4px; font-size: .85rem; }
input, select { padding: .4rem .6rem; border: 1px solid #ccc; border-radius: 4px; font-size: 1rem; }
table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
th, td { text-align: left; padding: .5rem; border-bottom: 1px solid #eee; font-size: .9rem; }
th { background: #f7f7f7; }
.amount { text-align: right; font-variant-numeric: tabular-nums; }
button { padding: .4rem .9rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; background: #fff; }
button.primary { background: #2563eb; color: #fff; border-color: #2563eb; }
button.danger  { background: #fff; color: #dc2626; border-color: #dc2626; }
`
