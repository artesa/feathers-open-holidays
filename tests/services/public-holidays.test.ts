import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BadRequest, NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import { PublicHolidaysService } from '../../src/services/public-holidays.js'

vi.mock('open-holiday-js')

const mockHolidays = [
  {
    id: 'christmas',
    startDate: new Date('2024-12-25'),
    endDate: new Date('2024-12-25'),
    type: 'Public' as const,
    name: [{ language: 'EN', text: 'Christmas Day' }],
    nationwide: true,
  },
  {
    id: 'new-year',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-01'),
    type: 'Public' as const,
    name: [{ language: 'EN', text: "New Year's Day" }],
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
