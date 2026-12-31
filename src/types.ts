export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'

export type Account = {
  id: number
  code: string
  name: string
  type: AccountType
}

export type EntryLine = {
  id: number
  side: 'debit' | 'credit'
  accountId: number
  accountCode: string
  accountName: string
  accountType: AccountType
  amount: number
}

export type Entry = {
  id: number
  date: string
  description: string
  total: number
  debitLines: EntryLine[]
  creditLines: EntryLine[]
}

export type Bindings = {
  DB: D1Database
  /**
   * カンマ区切りで許可するIPアドレスのリスト
   */
  ALLOWED_IPS?: string
}

export type AccountBalance = {
  id: number
  code: string
  name: string
  type: AccountType
  debit: number
  credit: number
  balance: number
}

export type FinancialReportsData = {
  currentMonth: string
  availableMonths: string[]
  prevMonth: string
  nextMonth: string
  todayMonth: string
  activeTab: 'pl' | 'bs' | 'tb'

  // P/L (期間/当月)
  revenues: AccountBalance[]
  revenueTotal: number
  expenses: AccountBalance[]
  expenseTotal: number
  netIncome: number

  // B/S (指定月末時点/累計)
  assets: AccountBalance[]
  assetTotal: number
  liabilities: AccountBalance[]
  liabilityTotal: number
  equities: AccountBalance[]
  equityTotal: number
  cumulativeNetIncome: number
  totalLiabilitiesAndEquity: number
  isBalanced: boolean

  // 試算表 (T/B)
  trialBalances: {
    account: AccountBalance
    debitBalance: number
    creditBalance: number
  }[]
  tbTotalDebit: number
  tbTotalCredit: number
  tbTotalDebitBalance: number
  tbTotalCreditBalance: number
}
