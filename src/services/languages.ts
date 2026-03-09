import type { Id, ServiceInterface } from '@feathersjs/feathers'
import { NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import type { Language, LanguagesParams, ServiceOptions } from '../types.js'
import { extractQueryOperators, applyQueryOperators } from '../utils.js'

export class LanguagesService implements ServiceInterface<
  Language,
  never,
  LanguagesParams
> {
  private holiday: Holiday

  constructor(options?: ServiceOptions) {
    this.holiday = new Holiday(options)
  }

  async find(params?: LanguagesParams): Promise<Language[]> {
    const { operators, filters } = extractQueryOperators(params?.query)
    const results = await this.holiday.getLangs(filters.language)
    return applyQueryOperators(results, operators)
  }

  async get(id: Id, params?: LanguagesParams): Promise<Language> {
    const { filters } = extractQueryOperators(params?.query)
    const results = await this.holiday.getLangs(filters.language)
    const lang = results.find((l) => l.isoCode === String(id))
    if (!lang) {
      throw new NotFound(`Language '${id}' not found`)
    }
    return lang
  }
}
