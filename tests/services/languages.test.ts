import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import { LanguagesService } from '../../src/services/languages.js'

vi.mock('open-holiday-js')

const mockLanguages = [
  { isoCode: 'EN', name: [{ language: 'EN', text: 'English' }] },
  { isoCode: 'DE', name: [{ language: 'EN', text: 'German' }] },
]

describe('LanguagesService', () => {
  let service: LanguagesService

  beforeEach(() => {
    vi.mocked(Holiday).mockClear()
    service = new LanguagesService()
    const instance = vi.mocked(Holiday).mock.results[0].value
    vi.mocked(instance.getLangs).mockResolvedValue(mockLanguages)
  })

  describe('find', () => {
    it('returns all languages', async () => {
      const result = await service.find()
      expect(result).toEqual(mockLanguages)
    })

    it('passes language filter', async () => {
      const instance = vi.mocked(Holiday).mock.results[0].value
      await service.find({ query: { language: 'DE' } })
      expect(instance.getLangs).toHaveBeenCalledWith('DE')
    })

    it('applies $limit', async () => {
      const result = await service.find({ query: { $limit: 1 } })
      expect(result).toHaveLength(1)
    })
  })

  describe('get', () => {
    it('returns a language by isoCode', async () => {
      const result = await service.get('EN')
      expect(result.isoCode).toBe('EN')
    })

    it('throws NotFound for unknown isoCode', async () => {
      await expect(service.get('XX')).rejects.toThrow(NotFound)
    })
  })
})
