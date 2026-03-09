import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BadRequest, NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import { SubdivisionsService } from '../../src/services/subdivisions.js'

vi.mock('open-holiday-js')

const mockSubdivisions = [
  {
    code: 'DE-BY',
    isoCode: 'DE',
    shortName: 'BY',
    name: [{ language: 'EN', text: 'Bavaria' }],
    officialLanguages: ['DE'],
    category: [{ language: 'EN', text: 'State' }],
  },
  {
    code: 'DE-BE',
    isoCode: 'DE',
    shortName: 'BE',
    name: [{ language: 'EN', text: 'Berlin' }],
    officialLanguages: ['DE'],
    category: [{ language: 'EN', text: 'State' }],
  },
]

describe('SubdivisionsService', () => {
  let service: SubdivisionsService

  beforeEach(() => {
    vi.mocked(Holiday).mockClear()
    service = new SubdivisionsService()
    const instance = vi.mocked(Holiday).mock.results[0].value
    vi.mocked(instance.getSubdivisions).mockResolvedValue(mockSubdivisions)
  })

  describe('find', () => {
    it('returns subdivisions for a country', async () => {
      const instance = vi.mocked(Holiday).mock.results[0].value
      const result = await service.find({ query: { country: 'DE' } })
      expect(result).toEqual(mockSubdivisions)
      expect(instance.getSubdivisions).toHaveBeenCalledWith('DE', undefined)
    })

    it('passes language filter', async () => {
      const instance = vi.mocked(Holiday).mock.results[0].value
      await service.find({ query: { country: 'DE', language: 'EN' } })
      expect(instance.getSubdivisions).toHaveBeenCalledWith('DE', 'EN')
    })

    it('throws BadRequest when country is missing', async () => {
      await expect(service.find({ query: {} })).rejects.toThrow(BadRequest)
    })

    it('applies $sort', async () => {
      const result = await service.find({
        query: { country: 'DE', $sort: { code: -1 } },
      })
      expect(result.map((s) => s.code)).toEqual(['DE-BY', 'DE-BE'])
    })
  })

  describe('get', () => {
    it('returns a subdivision by code', async () => {
      const result = await service.get('DE-BY', { query: { country: 'DE' } })
      expect(result.code).toBe('DE-BY')
    })

    it('throws NotFound for unknown code', async () => {
      await expect(
        service.get('DE-XX', { query: { country: 'DE' } }),
      ).rejects.toThrow(NotFound)
    })

    it('throws BadRequest when country is missing', async () => {
      await expect(service.get('DE-BY', { query: {} })).rejects.toThrow(
        BadRequest,
      )
    })
  })
})
