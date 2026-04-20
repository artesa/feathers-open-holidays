import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BadRequest, NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import { SchoolHolidaysService } from '../../src/services/school-holidays.js'

vi.mock('open-holiday-js')

// Dates constructed the way open-holiday-js does it:
// new Date(year, month - 1, day) — local time, not UTC
const mockHolidays = [
  {
    id: 'summer',
    startDate: new Date(2024, 6, 1),
    endDate: new Date(2024, 7, 31),
    type: 'School' as const,
    name: [{ language: 'DE', text: 'Sommerferien' }],
    nationwide: false,
    subdivisions: [{ code: 'DE-BY', shortName: 'BY' }],
  },
  {
    id: 'christmas',
    startDate: new Date(2024, 11, 23),
    endDate: new Date(2025, 0, 3),
    type: 'School' as const,
    name: [{ language: 'DE', text: 'Weihnachtsferien' }],
    nationwide: false,
    subdivisions: [{ code: 'DE-BY', shortName: 'BY' }],
  },
]

const requiredQuery = {
  country: 'DE',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
}

describe('SchoolHolidaysService', () => {
  let service: SchoolHolidaysService

  beforeEach(() => {
    vi.mocked(Holiday).mockClear()
    service = new SchoolHolidaysService()
    const instance = vi.mocked(Holiday).mock.results[0].value
    vi.mocked(instance.getSchoolHolidays).mockResolvedValue(mockHolidays)
  })

  describe('find', () => {
    it('returns serialized school holidays', async () => {
      const result = await service.find({ query: requiredQuery })
      expect(result[0].startDate).toBe('2024-07-01')
      expect(result[0].endDate).toBe('2024-08-31')
    })

    it('passes subdivision and language filters', async () => {
      const instance = vi.mocked(Holiday).mock.results[0].value
      await service.find({
        query: {
          ...requiredQuery,
          subdivision: 'DE-BY',
          language: 'DE',
        },
      })
      expect(instance.getSchoolHolidays).toHaveBeenCalledWith(
        'DE',
        expect.any(Date),
        expect.any(Date),
        'DE-BY',
        'DE',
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

    it('applies $limit', async () => {
      const result = await service.find({
        query: { ...requiredQuery, $limit: 1 },
      })
      expect(result).toHaveLength(1)
    })
  })

  describe('get', () => {
    it('returns a holiday by id', async () => {
      const result = await service.get('summer', { query: requiredQuery })
      expect(result.id).toBe('summer')
    })

    it('throws NotFound for unknown id', async () => {
      await expect(
        service.get('unknown', { query: requiredQuery }),
      ).rejects.toThrow(NotFound)
    })
  })
})
