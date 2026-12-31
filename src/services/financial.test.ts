import { describe, it, expect } from 'vitest'
import { calcBalance, toAccountBalances, buildCsv } from './financial'
import type { AccountType } from '../types'

describe('calcBalance', () => {
  it('calculates asset balance as debit - credit', () => {
    const result = calcBalance('asset', 5000, 2000)
    expect(result).toBe(3000)
  })
  it('calculates liability balance as credit - debit', () => {
    const result = calcBalance('liability', 1000, 3000)
    expect(result).toBe(2000)
  })
})

describe('toAccountBalances', () => {
  it('maps rows and calculates balance', () => {
    const rows = [
      { id: 1, code: '100', name: 'Cash', type: 'asset' as AccountType, debit: 1000, credit: 200 },
      { id: 2, code: '200', name: 'Loan', type: 'liability' as AccountType, debit: 300, credit: 1500 },
    ]
    const balances = toAccountBalances(rows)
    expect(balances).toEqual([
      { id: 1, code: '100', name: 'Cash', type: 'asset', debit: 1000, credit: 200, balance: 800 },
      { id: 2, code: '200', name: 'Loan', type: 'liability', debit: 300, credit: 1500, balance: 1200 },
    ])
  })
})

describe('buildCsv', () => {
  it('creates CSV with header, rows and summary', () => {
    const accounts = [
      { id: 1, code: '100', name: 'Cash', type: 'asset' as AccountType, debit: 1000, credit: 200, balance: 800 },
      { id: 2, code: '200', name: 'Loan', type: 'liability' as AccountType, debit: 300, credit: 1500, balance: 1200 },
    ]
    const csv = buildCsv(accounts, { totalRevenue: 5000, totalExpense: 3000, netIncome: 2000 })
    const lines = csv.split('\n')
    expect(lines[0]).toBe('Code,Name,Type,Debit,Credit,Balance')
    expect(lines[1]).toBe('100,Cash,asset,1000,200,800')
    expect(lines[2]).toBe('200,Loan,liability,300,1500,1200')
    expect(lines[4]).toBe('Total Revenue,5000')
    expect(lines[5]).toBe('Total Expense,3000')
    expect(lines[6]).toBe('Net Income,2000')
  })
})
