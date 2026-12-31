/** Financial helper utilities */
import type { AccountType, AccountBalance } from '../types'

/**
 * Calculate the balance for a given account type.
 * For assets & expenses: debit - credit.
 * For liabilities, equity & revenue: credit - debit.
 */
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

/**
 * Convert raw DB rows (with id, code, name, type, debit, credit) into AccountBalance objects.
 */
export const toAccountBalances = (rows: Array<{ id: number; code: string; name: string; type: AccountType; debit: number; credit: number }>): AccountBalance[] => {
  return rows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    debit: row.debit,
    credit: row.credit,
    balance: calcBalance(row.type, row.debit, row.credit),
  }))
}

/**
 * Build a CSV string from a list of accounts and the summary totals.
 */
export const buildCsv = (
  accounts: AccountBalance[],
  totals: { totalRevenue: number; totalExpense: number; netIncome: number },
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
