import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BadRequest, NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import { PublicHolidaysService } from '../../src/services/public-holidays.js'

vi.mock('open-holiday-js')

// Dates constructed the way open-holiday-js does it:
// new Date(year, month - 1, day) — local time, not UTC
const mockHolidays = [
  {
    id: 'christmas',
    startDate: new Date(2024, 11, 25),
    endDate: new Date(2024, 11, 25),
    type: 'Public' as const,
    name: [{ language: 'DE', text: '1. Weihnachtstag' }],
    nationwide: true,
  },
  {
    id: 'new-year',
    startDate: new Date(2024, 0, 1),
    endDate: new Date(2024, 0, 1),
    type: 'Public' as const,
    name: [{ language: 'DE', text: 'Neujahr' }],
    nationwide: true,
  },
]

const requiredQuery = {
  country: 'DE',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
}

describe('PublicHolidaysService', () => {
  let service: PublicHolidaysService

  beforeEach(() => {
    vi.mocked(Holiday).mockClear()
    service = new PublicHolidaysService()
    const instance = vi.mocked(Holiday).mock.results[0].value
    vi.mocked(instance.getPublicHolidays).mockResolvedValue(mockHolidays)
  })

  describe('find', () => {
    it('returns serialized public holidays', async () => {
      const result = await service.find({ query: requiredQuery })
      expect(result[0].startDate).toBe('2024-12-25')
      expect(result[0].endDate).toBe('2024-12-25')
      expect(result[0].id).toBe('christmas')
    })

    it('serializes dates as YYYY-MM-DD without timezone shift', async () => {
      const result = await service.find({ query: requiredQuery })
      // Neujahr: local Date(2024, 0, 1) must serialize to '2024-01-01'
      // regardless of the machine's timezone
      const neujahr = result.find((h) => h.id === 'new-year')!
      expect(neujahr.startDate).toBe('2024-01-01')
      expect(neujahr.endDate).toBe('2024-01-01')

      // 1. Weihnachtstag: local Date(2024, 11, 25) must serialize to '2024-12-25'
      const weihnachten = result.find((h) => h.id === 'christmas')!
      expect(weihnachten.startDate).toBe('2024-12-25')
      expect(weihnachten.endDate).toBe('2024-12-25')
    })

    it('passes all filters to the SDK', async () => {
      const instance = vi.mocked(Holiday).mock.results[0].value
      await service.find({
        query: {
          ...requiredQuery,
          subdivision: 'DE-BY',
          language: 'EN',
        },
      })
      expect(instance.getPublicHolidays).toHaveBeenCalledWith(
        'DE',
        expect.any(Date),
        expect.any(Date),
        'DE-BY',
        'EN',
      )
    })

    it('throws BadRequest when country is missing', async () => {
      await expect(
        service.find({
          query: { startDate: '2024-01-01', endDate: '2024-12-31' },
        }),
      ).rejects.toThrow(BadRequest)
    })

    it('throws BadRequest when startDate is missing', async () => {
      await expect(
        service.find({ query: { country: 'DE', endDate: '2024-12-31' } }),
      ).rejects.toThrow(BadRequest)
    })

    it('throws BadRequest when endDate is missing', async () => {
      await expect(
        service.find({ query: { country: 'DE', startDate: '2024-01-01' } }),
      ).rejects.toThrow(BadRequest)
    })

    it('throws BadRequest for invalid date', async () => {
      await expect(
        service.find({
          query: { country: 'DE', startDate: 'bad', endDate: '2024-12-31' },
        }),
      ).rejects.toThrow(BadRequest)
    })

    it('applies $sort', async () => {
      const result = await service.find({
        query: { ...requiredQuery, $sort: { startDate: 1 } },
      })
      expect(result[0].id).toBe('new-year')
      expect(result[1].id).toBe('christmas')
    })

    it('applies $limit', async () => {
      const result = await service.find({
        query: { ...requiredQuery, $limit: 1 },
      })
      expect(result).toHaveLength(1)
    })
  })

  describe('get', () => {
    it('returns a holiday by id', async () => {
      const result = await service.get('christmas', { query: requiredQuery })
      expect(result.id).toBe('christmas')
    })

    it('throws NotFound for unknown id', async () => {
      await expect(
        service.get('unknown', { query: requiredQuery }),
      ).rejects.toThrow(NotFound)
    })
  })
})
