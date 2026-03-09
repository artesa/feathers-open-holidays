import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import { CountriesService } from '../../src/services/countries.js'

vi.mock('open-holiday-js')

const mockCountries = [
  {
    isoCode: 'DE',
    name: [{ language: 'EN', text: 'Germany' }],
    officialLanguages: ['DE'],
  },
  {
    isoCode: 'FR',
    name: [{ language: 'EN', text: 'France' }],
    officialLanguages: ['FR'],
  },
  {
    isoCode: 'AT',
    name: [{ language: 'EN', text: 'Austria' }],
    officialLanguages: ['DE'],
  },
]

describe('CountriesService', () => {
  let service: CountriesService

  beforeEach(() => {
    vi.mocked(Holiday).mockClear()
    service = new CountriesService()
    const instance = vi.mocked(Holiday).mock.results[0].value
    vi.mocked(instance.getCountries).mockResolvedValue(mockCountries)
  })

  describe('find', () => {
    it('returns all countries', async () => {
      const result = await service.find()
      expect(result).toEqual(mockCountries)
    })

    it('passes language filter', async () => {
      const instance = vi.mocked(Holiday).mock.results[0].value
      await service.find({ query: { language: 'DE' } })
      expect(instance.getCountries).toHaveBeenCalledWith('DE')
    })

    it('applies $limit', async () => {
      const result = await service.find({ query: { $limit: 1 } })
      expect(result).toHaveLength(1)
    })

    it('applies $skip', async () => {
      const result = await service.find({ query: { $skip: 2 } })
      expect(result).toHaveLength(1)
    })

    it('applies $sort', async () => {
      const result = await service.find({
        query: { $sort: { isoCode: -1 } },
      })
      expect(result.map((c) => c.isoCode)).toEqual(['FR', 'DE', 'AT'])
    })

    it('applies $select', async () => {
      const result = await service.find({ query: { $select: ['isoCode'] } })
      expect(result[0]).toEqual({ isoCode: 'DE' })
      expect(result[0]).not.toHaveProperty('name')
    })
  })

  describe('get', () => {
    it('returns a country by isoCode', async () => {
      const result = await service.get('DE')
      expect(result.isoCode).toBe('DE')
    })

    it('throws NotFound for unknown isoCode', async () => {
      await expect(service.get('XX')).rejects.toThrow(NotFound)
    })
  })
})
