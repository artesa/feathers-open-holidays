import { describe, it, expect } from 'vitest'
import { BadRequest } from '@feathersjs/errors'
import {
  applyQueryOperators,
  extractQueryOperators,
  parseDate,
  serializeHoliday,
} from '../src/utils.js'

describe('extractQueryOperators', () => {
  it('returns empty operators and filters for undefined query', () => {
    const result = extractQueryOperators(undefined)
    expect(result.operators).toEqual({})
    expect(result.filters).toEqual({})
  })

  it('separates operators from filters', () => {
    const result = extractQueryOperators({
      language: 'EN',
      $limit: 5,
      $skip: 2,
      $sort: { isoCode: 1 },
      $select: ['isoCode'],
    })
    expect(result.operators).toEqual({
      $limit: 5,
      $skip: 2,
      $sort: { isoCode: 1 },
      $select: ['isoCode'],
    })
    expect(result.filters).toEqual({ language: 'EN' })
  })
})

describe('applyQueryOperators', () => {
  const data = [
    { name: 'Charlie', age: 30 },
    { name: 'Alice', age: 25 },
    { name: 'Bob', age: 35 },
  ]

  it('returns all results with no operators', () => {
    expect(applyQueryOperators(data, {})).toEqual(data)
  })

  it('applies $sort ascending', () => {
    const result = applyQueryOperators(data, { $sort: { name: 1 } })
    expect(result.map((r) => r.name)).toEqual(['Alice', 'Bob', 'Charlie'])
  })

  it('applies $sort descending', () => {
    const result = applyQueryOperators(data, { $sort: { age: -1 } })
    expect(result.map((r) => r.age)).toEqual([35, 30, 25])
  })

  it('applies $skip', () => {
    const result = applyQueryOperators(data, { $skip: 1 })
    expect(result).toHaveLength(2)
  })

  it('applies $limit', () => {
    const result = applyQueryOperators(data, { $limit: 2 })
    expect(result).toHaveLength(2)
  })

  it('applies $skip then $limit', () => {
    const result = applyQueryOperators(data, { $skip: 1, $limit: 1 })
    expect(result).toEqual([{ name: 'Alice', age: 25 }])
  })

  it('applies $select', () => {
    const result = applyQueryOperators(data, { $select: ['name'] })
    expect(result).toEqual([
      { name: 'Charlie' },
      { name: 'Alice' },
      { name: 'Bob' },
    ])
  })

  it('applies operators in order: sort, skip, limit, select', () => {
    const result = applyQueryOperators(data, {
      $sort: { name: 1 },
      $skip: 1,
      $limit: 1,
      $select: ['name'],
    })
    expect(result).toEqual([{ name: 'Bob' }])
  })
})

describe('parseDate', () => {
  it('parses a valid ISO date string', () => {
    const date = parseDate('2024-01-15', 'startDate')
    expect(date).toBeInstanceOf(Date)
    expect(date.getFullYear()).toBe(2024)
  })

  it('throws BadRequest for invalid date', () => {
    expect(() => parseDate('not-a-date', 'startDate')).toThrow(BadRequest)
  })
})

describe('serializeHoliday', () => {
  it('converts Date fields to ISO date strings', () => {
    const holiday = {
      id: '1',
      startDate: new Date('2024-12-25'),
      endDate: new Date('2024-12-25'),
      name: [{ language: 'EN', text: 'Christmas' }],
      type: 'Public' as const,
      nationwide: true,
    }
    const result = serializeHoliday(holiday)
    expect(result.startDate).toBe('2024-12-25')
    expect(result.endDate).toBe('2024-12-25')
    expect(result.id).toBe('1')
  })

  it('serializes local dates as YYYY-MM-DD strings', () => {
    // open-holiday-js creates dates via new Date(year, month, day) which is local time
    const holiday = {
      id: '2',
      startDate: new Date(2024, 11, 25),
      endDate: new Date(2024, 11, 31),
      name: [{ language: 'EN', text: 'Holiday' }],
      type: 'Public' as const,
      nationwide: true,
    }
    const result = serializeHoliday(holiday)
    expect(result.startDate).toBe('2024-12-25')
    expect(result.endDate).toBe('2024-12-31')
  })
})
