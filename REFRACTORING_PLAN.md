# リファクタリング計画

このファイルは、現在のコードベースに対して段階的に実施すべきリファクタリング項目を記録したものです。新規機能追加や保守性向上の際に、優先度・実装コストを参考にしてください。

---

## 1️⃣ ユーティリティの導入 (`src/utils/request.ts`)
- **目的**: クエリパラメータ取得ロジックの重複排除・テスト容易化。
- **実装内容**
  ```ts
  /** Utility functions for extracting and validating request query parameters */
  import type { Context } from 'hono'

  export const getYearParam = (c: Context, defaultYear: string = String(new Date().getUTCFullYear())): string => {
    const y = c.req.query('year')
    return y && /^\d{4}$/.test(y) ? y : defaultYear
  }

  export const getMonthParam = (c: Context, defaultMonth: string = new Date().toISOString().slice(0, 7)): string => {
    const m = c.req.query('month')
    return m && /^\d{4}-\d{2}$/.test(m) ? m : defaultMonth
  }

  export const getFormat = (c: Context): string | undefined => c.req.query('format')?.toLowerCase()
  ```

## 2️⃣ ビジネスロジックのサービス層 (`src/services/financial.ts`)
- **目的**: 集計・バランス計算・CSV生成をハンドラから分離し、再利用性とテスト容易性を高める。
- **実装内容**
  ```ts
  /** Financial helper utilities */
  import type { AccountType, AccountBalance } from '../types'

  export const calcBalance = (type: AccountType, debit: number, credit: number): number => {
    switch (type) {
      case 'asset':
      case 'expense':
        return debit - credit
      case 'liability':
      case 'equity':
      case 'revenue':
        return credit - debit
      default:
        return debit - credit
    }
  }

  export const toAccountBalances = (
    rows: Array<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>
  ): AccountBalance[] =>
    rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      type: r.type,
      debit: r.debit,
      credit: r.credit,
      balance: calcBalance(r.type, r.debit, r.credit),
    }))

  export const buildCsv = (
    accounts: AccountBalance[],
    totals: { totalRevenue: number; totalExpense: number; netIncome: number }
  ): string => {
    const header = ['Code', 'Name', 'Type', 'Debit', 'Credit', 'Balance'].join(',')
    const rows = accounts.map((a) => [a.code, a.name, a.type, a.debit, a.credit, a.balance].join(','))
    const summary = [
      `Total Revenue,${totals.totalRevenue}`,
      `Total Expense,${totals.totalExpense}`,
      `Net Income,${totals.netIncome}`,
    ].join('\n')
    return [header, ...rows, '', summary].join('\n')
  }
  ```

## 3️⃣ `/tax` ルートのリファクタリング (`src/routes/tax.ts`)
- **目的**: パラメータ取得、集計、CSV生成を共通ユーティリティ・サービスへ委譲し、ハンドラをシンプルに保つ。
- **変更点**
  - `getYearParam` と `getFormat` を利用。
  - 生SQL の結果を `toAccountBalances` で変換。
  - CSV 出力は `buildCsv` に置き換え。
  - HTML 表示は `TaxPage` コンポーネントへ委譲。

```ts
// 主要な変更箇所（抜粋）
import { getYearParam, getFormat } from '../utils/request'
import { calcBalance, toAccountBalances, buildCsv } from '../services/financial'

const year = getYearParam(c)
const format = getFormat(c)
...
const balances = toAccountBalances(res.results)
...
if (format === 'csv') {
  const csv = buildCsv(balances, { totalRevenue, totalExpense, netIncome })
  return new Response(csv, { ... })
}
return c.html(TaxPage({ year, totalRevenue, totalExpense, netIncome, accounts: balances }))
```

## 4️⃣ `/reports` ルートの微調整 (`src/routes/reports.ts`)
- **目的**: 既に `calcBalance` がサービス層にあるので、ローカル実装を削除しインポートだけにする。
- **変更点**
  ```ts
  import { calcBalance } from '../services/financial'
  // 以前のローカル calcBalance 定義は削除
  ```

## 5️⃣ ナビゲーションの統一とスタイル調整
- **`src/views/layout.tsx`**
  - `LayoutProps.currentNav` に `'tax'` を追加。
  - ナビゲーションに `<a href="/tax" ...>確定申告</a>` を追加し、`currentNav === 'tax'` のとき `active` クラスを付与。
- **`src/views/tax.tsx`**
  - `Layout` 呼び出しを `currentNav="tax"` に変更。これで確定申告画面が他ページと同じハイライトスタイルになる。

---

## 実施ステップ（推奨順序）
1. `src/utils/request.ts` と `src/services/financial.ts` を追加・テスト。
2. `taxRouter` を上記ユーティリティ・サービスに置き換える。
3. `reportsRouter` から重複ロジックを削除し、`calcBalance` をインポートだけにする。
4. ナビゲーションの型拡張とリンク追加を行う。
5. `TaxPage` の `Layout` 呼び出しを `currentNav="tax"` に変更。
6. 手元でビルド・テストを実行し、エラーが無いことを確認。
7. 必要に応じて UI コンポーネントの共通化（SummaryCard, AccountTable など）を追加してさらに改善。

---

## 今後の拡張ポイント
- **共通 UI コンポーネント**（SummaryCard、AccountTable、Tabs）を `src/components/` に切り出す。
- **エラーハンドラミドルウェア**の導入 → 400/500 系レスポンスを統一。
- **CSS の外部化**（`assets/styles.css`）または CSS‑in‑JS に移行。
- **ユニットテスト**（Vitest/Jest）で `calcBalance`、`toAccountBalances`、`buildCsv` のテストを追加。
- **CI/CD パイプライン**でビルド・テスト自動実行。

---

この計画を元に、段階的にプルリクエストを作成しながらリファクタリングを進めてください。質問や不明点があれば遠慮なくどうぞ。