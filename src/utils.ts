import { BadRequest } from '@feathersjs/errors'
import type { CommonQuery, HolidayData } from './types.js'

export interface ExtractedQuery<Q> {
  operators: CommonQuery
  filters: Omit<Q, '$limit' | '$skip' | '$sort' | '$select'>
}

export function extractQueryOperators<Q extends CommonQuery>(
  query: Q | undefined,
): ExtractedQuery<Q> {
  if (!query) {
    return { operators: {}, filters: {} as any }
  }

  const { $limit, $skip, $sort, $select, ...filters } = query
  const operators: CommonQuery = {}

  if ($limit !== undefined) operators.$limit = $limit
  if ($skip !== undefined) operators.$skip = $skip
  if ($sort !== undefined) operators.$sort = $sort
  if ($select !== undefined) operators.$select = $select

  return { operators, filters: filters as any }
}

export function applyQueryOperators<T extends Record<string, any>>(
  results: T[],
  operators: CommonQuery,
): T[] {
  let out = [...results]

  if (operators.$sort) {
    const entries = Object.entries(operators.$sort)
    out.sort((a, b) => {
      for (const [key, dir] of entries) {
        const av = a[key]
        const bv = b[key]
        if (av < bv) return -1 * dir
        if (av > bv) return 1 * dir
      }
      return 0
    })
  }

  if (operators.$skip !== undefined) {
    out = out.slice(operators.$skip)
  }

  if (operators.$limit !== undefined) {
    out = out.slice(0, operators.$limit)
  }

  if (operators.$select?.length) {
    const keys = operators.$select
    out = out.map(
      (item) =>
        Object.fromEntries(
          keys.filter((k) => k in item).map((k) => [k, item[k]]),
        ) as T,
    )
  }

  return out
}

export function parseDate(value: string, field: string): Date {
  const date = new Date(value)
  if (isNaN(date.getTime())) {
    throw new BadRequest(`Invalid date for '${field}': ${value}`)
  }
  return date
}

function formatLocalDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function serializeHoliday(
  holiday: { startDate: Date; endDate: Date } & Record<string, any>,
): HolidayData {
  const { startDate, endDate, ...rest } = holiday
  return {
    ...rest,
    startDate: formatLocalDate(startDate),
    endDate: formatLocalDate(endDate),
  } as HolidayData
}
