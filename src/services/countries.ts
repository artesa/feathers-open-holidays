import type { ServiceInterface } from '@feathersjs/feathers'
import { NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import type { Country, CountriesParams, ServiceOptions } from '../types.js'
import { extractQueryOperators, applyQueryOperators } from '../utils.js'

export class CountriesService implements ServiceInterface<
  Country,
  never,
  CountriesParams
> {
  private holiday: Holiday

  constructor(options?: ServiceOptions) {
    this.holiday = new Holiday(options)
  }

  async find(params?: CountriesParams): Promise<Country[]> {
    const { operators, filters } = extractQueryOperators(params?.query)
    const results = await this.holiday.getCountries(filters.language)
    return applyQueryOperators(results, operators)
  }

  async get(isoCode: string, params?: CountriesParams): Promise<Country> {
    const { filters } = extractQueryOperators(params?.query)
    const results = await this.holiday.getCountries(filters.language)
    const country = results.find((c) => c.isoCode === String(isoCode))
    if (!country) {
      throw new NotFound(`Country '${isoCode}' not found`)
    }
    return country
  }
}
