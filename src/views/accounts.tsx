/** @jsxImportSource hono/jsx */
import { Layout } from './layout'
import type { Account } from '../types'

export const TYPE_LABELS: Record<string, string> = {
  asset:     '資産',
  liability: '負債',
  equity:    '資本',
  revenue:   '収益',
  expense:   '費用',
}

export function AccountsPage({ accounts }: { accounts: Account[] }) {
  return (
    <Layout title="勘定科目マスタ" currentNav="accounts">
      <h1>勘定科目マスタ</h1>

      {/* 新規追加フォーム */}
      <section class="card">
        <h2>新規追加</h2>
        <form method="post" action="/accounts" class="inline-form">
          <input
            type="text"
            name="code"
            placeholder="コード例: 1200"
            required
            pattern="\d{4}"
            title="4桁の数字"
            style="width: 8rem;"
          />
          <input
            type="text"
            name="name"
            placeholder="科目名例: 受取手形"
            required
            style="width: 12rem;"
          />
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
            <tr>
              <th style="width: 6rem;">コード</th>
              <th>科目名</th>
              <th style="width: 8rem;">種別</th>
              <th style="width: 10rem;">操作</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => {
              const formId = `update-${a.id}`
              return (
                <tr key={a.id}>
                  <td>
                    <form id={formId} method="post" action={`/accounts/${a.id}/update`} />
                    <input
                      form={formId}
                      type="text"
                      name="code"
                      value={a.code}
                      required
                      pattern="\d{4}"
                      style="width: 5rem;"
                    />
                  </td>
                  <td>
                    <input
                      form={formId}
                      type="text"
                      name="name"
                      value={a.name}
                      required
                      style="width: 100%; max-width: 12rem;"
                    />
                  </td>
                  <td>
                    <select form={formId} name="type">
                      {Object.entries(TYPE_LABELS).map(([v, l]) => (
                        <option key={v} value={v} selected={a.type === v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div class="inline-form">
                      <button form={formId} type="submit">更新</button>
                      <form
                        method="post"
                        action={`/accounts/${a.id}/delete`}
                        onsubmit="return confirm('削除しますか？')"
                      >
                        <button type="submit" class="danger">削除</button>
                      </form>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </Layout>
  )
}
