/** @jsxImportSource hono/jsx */

type Account = { id: number; code: string; name: string; type: string }

const TYPE_LABELS: Record<string, string> = {
  asset:     '資産',
  liability: '負債',
  equity:    '資本',
  revenue:   '収益',
  expense:   '費用',
}

export function AccountsPage({ accounts }: { accounts: Account[] }) {
  return (
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>勘定科目マスタ</title>
        <style>{css}</style>
      </head>
      <body>
        <nav>
          <a href="/entries">仕訳帳</a>
          <a href="/accounts" class="active">勘定科目</a>
        </nav>

        <h1>勘定科目マスタ</h1>

        {/* 新規追加フォーム */}
        <section class="card">
          <h2>新規追加</h2>
          <form method="post" action="/accounts" class="inline-form">
            <input type="text" name="code" placeholder="コード例: 1200" required pattern="\d{4}" title="4桁の数字" />
            <input type="text" name="name" placeholder="科目名例: 受取手形" required />
            <select name="type" required>
              {Object.entries(TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <button type="submit" class="primary">追加</button>
          </form>
        </section>

        {/* 科目一覧 */}
        <section class="card">
          <h2>科目一覧</h2>
          <table>
            <thead>
              <tr><th>コード</th><th>科目名</th><th>種別</th><th></th></tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>
                    <form method="post" action={`/accounts/${a.id}/update`} class="inline-form">
                      <input type="text" name="code" value={a.code} required pattern="\d{4}" style="width:5rem" />
                      <input type="text" name="name" value={a.name} required style="width:10rem" />
                      <select name="type">
                        {Object.entries(TYPE_LABELS).map(([v, l]) => (
                          <option key={v} value={v} selected={a.type === v}>{l}</option>
                        ))}
                      </select>
                      <button type="submit">更新</button>
                      <span class="type-badge" data-type={a.type}></span>
                    </form>
                  </td>
                  <td></td>
                  <td></td>
                  <td>
                    <form method="post" action={`/accounts/${a.id}/delete`}
                      onsubmit="return confirm('削除しますか？')">
                      <button type="submit" class="danger">削除</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </body>
    </html>
  )
}

const css = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1rem; color: #222; }
nav { display: flex; gap: 1rem; margin-bottom: 1.5rem; border-bottom: 1px solid #ddd; padding-bottom: .75rem; }
nav a { text-decoration: none; color: #555; padding: .25rem .5rem; border-radius: 4px; }
nav a.active { color: #2563eb; font-weight: bold; }
h1 { margin-bottom: 1.5rem; }
h2 { margin-bottom: 1rem; font-size: 1rem; color: #555; }
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem; }
.inline-form { display: flex; gap: .5rem; align-items: center; flex-wrap: wrap; }
input, select { padding: .4rem .6rem; border: 1px solid #ccc; border-radius: 4px; font-size: .9rem; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: .5rem; border-bottom: 1px solid #eee; font-size: .9rem; }
th { background: #f7f7f7; }
button { padding: .4rem .9rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; background: #fff; font-size: .9rem; }
button.primary { background: #2563eb; color: #fff; border-color: #2563eb; }
button.danger  { color: #dc2626; border-color: #dc2626; }
`
