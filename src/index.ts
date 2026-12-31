import { Hono } from 'hono'
import { entriesRouter } from './routes/entries'
import { accountsRouter } from './routes/accounts'
import { reportsRouter } from './routes/reports'
import { taxRouter } from './routes/tax'
import { getConnInfo } from 'hono/cloudflare-workers'
import type { Bindings } from './types'

const app = new Hono<{ Bindings: Bindings }>()

// 許可するIPアドレスは環境変数 ALLOWED_IPS (カンマ区切り) で指定してください。未設定の場合はデフォルトでローカルIPを許可します

app.use('*', (c, next) => {
  const info = getConnInfo(c);
  const allowedIPs = (c.env.ALLOWED_IPS ?? '127.0.0.1,::1').split(',').map(ip => ip.trim());
  if (allowedIPs.includes(info.remote.address)) {
    return next();
  } else {
    return c.text('Forbidden', 403);
  }
});

app.route('/entries', entriesRouter)
app.route('/accounts', accountsRouter)
app.route('/reports', reportsRouter)
app.route('/tax', taxRouter)

// トップページ → 仕訳一覧にリダイレクト
app.all('/', (c) => c.redirect('/entries'))

export default app
