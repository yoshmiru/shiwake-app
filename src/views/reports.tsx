/** @jsxImportSource hono/jsx */
import { Layout } from './layout'
import type { FinancialReportsData, AccountBalance } from '../types'

export function ReportsPage(data: FinancialReportsData) {
  const {
    currentMonth,
    availableMonths,
    prevMonth,
    nextMonth,
    todayMonth,
    activeTab,
    revenues,
    revenueTotal,
    expenses,
    expenseTotal,
    netIncome,
    assets,
    assetTotal,
    liabilities,
    liabilityTotal,
    equities,
    equityTotal,
    cumulativeNetIncome,
    totalLiabilitiesAndEquity,
    isBalanced,
    trialBalances,
    tbTotalDebit,
    tbTotalCredit,
    tbTotalDebitBalance,
    tbTotalCreditBalance,
  } = data

  const periodTitle =
    currentMonth === 'all'
      ? '全期間'
      : `${currentMonth.replace('-', '年')}月`

  return (
    <Layout title="財務諸表" currentNav="reports">
      <h1>財務諸表・集計レポート</h1>

      {/* 期間選択・ナビゲーション */}
      <section class="card">
        <div class="filter-header">
          <div class="month-nav">
            {currentMonth !== 'all' ? (
              <>
                <a href={`/reports?tab=${activeTab}&month=${prevMonth}`} class="btn-nav">◀ 前月</a>
                <select
                  class="month-select"
                  onchange={`location.href='/reports?tab=${activeTab}&month=' + this.value`}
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
                <a href={`/reports?tab=${activeTab}&month=${nextMonth}`} class="btn-nav">次月 ▶</a>
                <a href={`/reports?tab=${activeTab}&month=${todayMonth}`} class="btn-nav">今月</a>
              </>
            ) : (
              <>
                <select
                  class="month-select"
                  onchange={`location.href='/reports?tab=${activeTab}&month=' + this.value`}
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
                <a href={`/reports?tab=${activeTab}&month=${todayMonth}`} class="btn-nav">今月を表示</a>
              </>
            )}
          </div>
          <div class="period-badge">対象: <strong>{periodTitle}</strong></div>
        </div>

        {/* タブ切り替え */}
        <div class="tabs">
          <a
            href={`/reports?tab=pl&month=${currentMonth}`}
            class={`tab-btn ${activeTab === 'pl' ? 'active' : ''}`}
          >
            損益計算書 (P/L)
          </a>
          <a
            href={`/reports?tab=bs&month=${currentMonth}`}
            class={`tab-btn ${activeTab === 'bs' ? 'active' : ''}`}
          >
            貸借対照表 (B/S)
          </a>
          <a
            href={`/reports?tab=tb&month=${currentMonth}`}
            class={`tab-btn ${activeTab === 'tb' ? 'active' : ''}`}
          >
            合計残高試算表 (T/B)
          </a>
        </div>
      </section>

      {/* タブごとの表示 */}
      {activeTab === 'pl' && (
        <PLView
          periodTitle={periodTitle}
          revenues={revenues}
          revenueTotal={revenueTotal}
          expenses={expenses}
          expenseTotal={expenseTotal}
          netIncome={netIncome}
        />
      )}

      {activeTab === 'bs' && (
        <BSView
          periodTitle={periodTitle}
          assets={assets}
          assetTotal={assetTotal}
          liabilities={liabilities}
          liabilityTotal={liabilityTotal}
          equities={equities}
          equityTotal={equityTotal}
          cumulativeNetIncome={cumulativeNetIncome}
          totalLiabilitiesAndEquity={totalLiabilitiesAndEquity}
          isBalanced={isBalanced}
        />
      )}

      {activeTab === 'tb' && (
        <TBView
          periodTitle={periodTitle}
          trialBalances={trialBalances}
          tbTotalDebit={tbTotalDebit}
          tbTotalCredit={tbTotalCredit}
          tbTotalDebitBalance={tbTotalDebitBalance}
          tbTotalCreditBalance={tbTotalCreditBalance}
        />
      )}
    </Layout>
  )
}

function PLView({
  periodTitle,
  revenues,
  revenueTotal,
  expenses,
  expenseTotal,
  netIncome,
}: {
  periodTitle: string
  revenues: AccountBalance[]
  revenueTotal: number
  expenses: AccountBalance[]
  expenseTotal: number
  netIncome: number
}) {
  const isProfit = netIncome >= 0

  return (
    <div>
      {/* サマリーカード */}
      <div class={`summary-box ${isProfit ? 'profit' : 'loss'}`}>
        <div>
          <span class="summary-label">{periodTitle} 純{isProfit ? '利益' : '損失'}</span>
          <div class="summary-value">{Math.abs(netIncome).toLocaleString()} <span class="unit">円</span></div>
        </div>
        <div class="summary-breakdown">
          <div>収益合計: <strong>{revenueTotal.toLocaleString()}</strong> 円</div>
          <div>費用合計: <strong>{expenseTotal.toLocaleString()}</strong> 円</div>
        </div>
      </div>

      <div class="report-grid">
        {/* 収益の部 */}
        <section class="card">
          <h2>【 収益の部 】</h2>
          <table class="report-table">
            <thead>
              <tr>
                <th style="width: 5rem;">コード</th>
                <th>勘定科目</th>
                <th style="width: 9rem; text-align: right;">金額</th>
              </tr>
            </thead>
            <tbody>
              {revenues.length === 0 ? (
                <tr><td colspan={3} style="text-align: center; color: #888;">収益データはありません</td></tr>
              ) : (
                revenues.map((a) => (
                  <tr key={a.id}>
                    <td>{a.code}</td>
                    <td>{a.name}</td>
                    <td class="amount">{a.balance.toLocaleString()} 円</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr>
                <th colspan={2}>収益合計</th>
                <th class="amount">{revenueTotal.toLocaleString()} 円</th>
              </tr>
            </tfoot>
          </table>
        </section>

        {/* 費用の部 */}
        <section class="card">
          <h2>【 費用の部 】</h2>
          <table class="report-table">
            <thead>
              <tr>
                <th style="width: 5rem;">コード</th>
                <th>勘定科目</th>
                <th style="width: 9rem; text-align: right;">金額</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr><td colspan={3} style="text-align: center; color: #888;">費用データはありません</td></tr>
              ) : (
                expenses.map((a) => (
                  <tr key={a.id}>
                    <td>{a.code}</td>
                    <td>{a.name}</td>
                    <td class="amount">{a.balance.toLocaleString()} 円</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr>
                <th colspan={2}>費用合計</th>
                <th class="amount">{expenseTotal.toLocaleString()} 円</th>
              </tr>
            </tfoot>
          </table>
        </section>
      </div>
    </div>
  )
}

function BSView({
  periodTitle,
  assets,
  assetTotal,
  liabilities,
  liabilityTotal,
  equities,
  equityTotal,
  cumulativeNetIncome,
  totalLiabilitiesAndEquity,
  isBalanced,
}: {
  periodTitle: string
  assets: AccountBalance[]
  assetTotal: number
  liabilities: AccountBalance[]
  liabilityTotal: number
  equities: AccountBalance[]
  equityTotal: number
  cumulativeNetIncome: number
  totalLiabilitiesAndEquity: number
  isBalanced: boolean
}) {
  return (
    <div>
      {/* 貸借バランスインジケーター */}
      <div class={`bs-balance-bar ${isBalanced ? 'balanced' : 'unbalanced'}`}>
        <div>
          <strong>{periodTitle}末時点 貸借状況: </strong>
          {isBalanced ? '✓ 貸借一致（正常）' : '⚠ 貸借不一致（要確認）'}
        </div>
        <div>
          資産計: <strong>{assetTotal.toLocaleString()}</strong> 円 / 
          負債・純資産計: <strong>{totalLiabilitiesAndEquity.toLocaleString()}</strong> 円
        </div>
      </div>

      <div class="report-grid">
        {/* 左側: 資産の部 */}
        <section class="card">
          <h2>【 資産の部 】</h2>
          <table class="report-table">
            <thead>
              <tr>
                <th style="width: 5rem;">コード</th>
                <th>勘定科目</th>
                <th style="width: 9rem; text-align: right;">残高</th>
              </tr>
            </thead>
            <tbody>
              {assets.length === 0 ? (
                <tr><td colspan={3} style="text-align: center; color: #888;">資産データはありません</td></tr>
              ) : (
                assets.map((a) => (
                  <tr key={a.id}>
                    <td>{a.code}</td>
                    <td>{a.name}</td>
                    <td class="amount">{a.balance.toLocaleString()} 円</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr>
                <th colspan={2}>資産合計</th>
                <th class="amount">{assetTotal.toLocaleString()} 円</th>
              </tr>
            </tfoot>
          </table>
        </section>

        {/* 右側: 負債・純資産の部 */}
        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
          {/* 負債の部 */}
          <section class="card">
            <h2>【 負債の部 】</h2>
            <table class="report-table">
              <thead>
                <tr>
                  <th style="width: 5rem;">コード</th>
                  <th>勘定科目</th>
                  <th style="width: 9rem; text-align: right;">残高</th>
                </tr>
              </thead>
              <tbody>
                {liabilities.length === 0 ? (
                  <tr><td colspan={3} style="text-align: center; color: #888;">負債データはありません</td></tr>
                ) : (
                  liabilities.map((a) => (
                    <tr key={a.id}>
                      <td>{a.code}</td>
                      <td>{a.name}</td>
                      <td class="amount">{a.balance.toLocaleString()} 円</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <th colspan={2}>負債合計</th>
                  <th class="amount">{liabilityTotal.toLocaleString()} 円</th>
                </tr>
              </tfoot>
            </table>
          </section>

          {/* 純資産の部 */}
          <section class="card">
            <h2>【 純資産の部 】</h2>
            <table class="report-table">
              <thead>
                <tr>
                  <th style="width: 5rem;">コード</th>
                  <th>勘定科目</th>
                  <th style="width: 9rem; text-align: right;">残高</th>
                </tr>
              </thead>
              <tbody>
                {equities.map((a) => (
                  <tr key={a.id}>
                    <td>{a.code}</td>
                    <td>{a.name}</td>
                    <td class="amount">{a.balance.toLocaleString()} 円</td>
                  </tr>
                ))}
                {/* 当期純利益（繰越損益）の行 */}
                <tr style="background: #fafafa;">
                  <td style="color: #666;">-</td>
                  <td><em>当期純利益（累計）</em></td>
                  <td class="amount" style={{ color: cumulativeNetIncome >= 0 ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                    {cumulativeNetIncome.toLocaleString()} 円
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th colspan={2}>純資産合計</th>
                  <th class="amount">{(equityTotal + cumulativeNetIncome).toLocaleString()} 円</th>
                </tr>
                <tr style="border-top: 2px solid #2563eb;">
                  <th colspan={2}>負債・純資産合計</th>
                  <th class="amount">{totalLiabilitiesAndEquity.toLocaleString()} 円</th>
                </tr>
              </tfoot>
            </table>
          </section>
        </div>
      </div>
    </div>
  )
}

function TBView({
  periodTitle,
  trialBalances,
  tbTotalDebit,
  tbTotalCredit,
  tbTotalDebitBalance,
  tbTotalCreditBalance,
}: {
  periodTitle: string
  trialBalances: FinancialReportsData['trialBalances']
  tbTotalDebit: number
  tbTotalCredit: number
  tbTotalDebitBalance: number
  tbTotalCreditBalance: number
}) {
  const isTotalsMatch = tbTotalDebit === tbTotalCredit && tbTotalDebitBalance === tbTotalCreditBalance

  return (
    <section class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>合計残高試算表 ({periodTitle})</h2>
        <div style={{ color: isTotalsMatch ? '#16a34a' : '#dc2626', fontSize: '.9rem', fontWeight: 'bold' }}>
          {isTotalsMatch ? '✓ 貸借一致' : '⚠ 貸借不一致'}
        </div>
      </div>

      <table class="report-table">
        <thead>
          <tr>
            <th style="width: 5rem;">コード</th>
            <th>勘定科目</th>
            <th style="width: 5rem;">区分</th>
            <th style="width: 7.5rem; text-align: right;">借方合計</th>
            <th style="width: 7.5rem; text-align: right;">貸方合計</th>
            <th style="width: 7.5rem; text-align: right;">借方残高</th>
            <th style="width: 7.5rem; text-align: right;">貸方残高</th>
          </tr>
        </thead>
        <tbody>
          {trialBalances.map((tb) => (
            <tr key={tb.account.id}>
              <td>{tb.account.code}</td>
              <td>{tb.account.name}</td>
              <td><AccountTypeBadge type={tb.account.type} /></td>
              <td class="amount">{tb.account.debit > 0 ? `${tb.account.debit.toLocaleString()} 円` : '-'}</td>
              <td class="amount">{tb.account.credit > 0 ? `${tb.account.credit.toLocaleString()} 円` : '-'}</td>
              <td class="amount">{tb.debitBalance > 0 ? `${tb.debitBalance.toLocaleString()} 円` : '-'}</td>
              <td class="amount">{tb.creditBalance > 0 ? `${tb.creditBalance.toLocaleString()} 円` : '-'}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style="border-top: 2px solid #333; font-weight: bold;">
            <th colspan={3}>合計</th>
            <th class="amount">{tbTotalDebit.toLocaleString()} 円</th>
            <th class="amount">{tbTotalCredit.toLocaleString()} 円</th>
            <th class="amount">{tbTotalDebitBalance.toLocaleString()} 円</th>
            <th class="amount">{tbTotalCreditBalance.toLocaleString()} 円</th>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}

function AccountTypeBadge({ type }: { type: string }) {
  const typeMap: Record<string, { label: string; color: string }> = {
    asset: { label: '資産', color: '#2563eb' },
    liability: { label: '負債', color: '#d97706' },
    equity: { label: '純資産', color: '#7c3aed' },
    revenue: { label: '収益', color: '#059669' },
    expense: { label: '費用', color: '#dc2626' },
  }
  const t = typeMap[type] || { label: type, color: '#666' }
  return (
    <span style={{ fontSize: '.75rem', padding: '2px 6px', borderRadius: '4px', background: '#f3f4f6', color: t.color, fontWeight: 'bold' }}>
      {t.label}
    </span>
  )
}
