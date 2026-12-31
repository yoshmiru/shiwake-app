```txt
npm install
npm run dev
```

## 税務申告（確定申告）用集計

本アプリでは **/tax** エンドポイントで年度ごとの総収入・総支出・純利益を取得できます。

- `GET /tax?year=2024` → JSON で `{ year, totalRevenue, totalExpense, netIncome, accounts[] }` を返す
- `GET /tax?year=2024&format=csv` → 同じ集計結果を CSV 形式でダウンロード

`year` が省略された場合は現在の西暦が使用されます。CSV には各勘定科目の借方・貸方・残高も含まれます。


```txt
npm run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiating `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
