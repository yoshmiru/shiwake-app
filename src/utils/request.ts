/** Utility functions for extracting and validating request query parameters */
import type { Context } from 'hono'

/**
 * Get a 4‑digit year from the query string.
 * Returns the supplied year if it matches /^[0-9]{4}$/; otherwise returns the provided default.
 */
export const getYearParam = (c: Context, defaultYear: string = String(new Date().getUTCFullYear())): string => {
  const y = c.req.query('year')
  return y && /^\d{4}$/.test(y) ? y : defaultYear
}

/**
 * Get a month string (YYYY-MM) from the query string.
 * Returns the supplied month if it matches /^\d{4}-\d{2}$/; otherwise returns the provided default.
 */
export const getMonthParam = (c: Context, defaultMonth: string = new Date().toISOString().slice(0, 7)): string => {
  const m = c.req.query('month')
  return m && /^\d{4}-\d{2}$/.test(m) ? m : defaultMonth
}

/**
 * Convenience to get a format flag (e.g., "csv"). Returns lower‑cased string or undefined.
 */
export const getFormat = (c: Context): string | undefined => {
  return c.req.query('format')?.toLowerCase()
}
