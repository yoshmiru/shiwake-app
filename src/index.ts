import { Hono } from 'hono'
import { entriesRouter } from './routes/entries'
import { accountsRouter } from './routes/accounts'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

app.route('/entries', entriesRouter)
app.route('/accounts', accountsRouter)

// トップページ → 仕訳一覧にリダイレクト
app.all('/', (c) => c.redirect('/entries'))

export default app
