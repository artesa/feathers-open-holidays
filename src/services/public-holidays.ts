import type { Id, ServiceInterface } from '@feathersjs/feathers'
import { BadRequest, NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import type {
  HolidayData,
  PublicHolidaysParams,
  ServiceOptions,
} from '../types.js'
import {
  extractQueryOperators,
  applyQueryOperators,
  parseDate,
  serializeHoliday,
} from '../utils.js'

export class PublicHolidaysService implements ServiceInterface<
  HolidayData,
  never,
  PublicHolidaysParams
> {
  private holiday: Holiday

  constructor(options?: ServiceOptions) {
    this.holiday = new Holiday(options)
  }

  async find(params?: PublicHolidaysParams): Promise<HolidayData[]> {
    const { operators, filters } = extractQueryOperators(params?.query)

    if (!filters.country) {
      throw new BadRequest("Query parameter 'country' is required")
    }
    if (!filters.startDate) {
      throw new BadRequest("Query parameter 'startDate' is required")
    }
    if (!filters.endDate) {
      throw new BadRequest("Query parameter 'endDate' is required")
    }

    const results = await this.holiday.getPublicHolidays(
      filters.country,
      parseDate(filters.startDate, 'startDate'),
      parseDate(filters.endDate, 'endDate'),
      filters.subdivision,
      filters.language,
    )

    const serialized = results.map(serializeHoliday)
    return applyQueryOperators(serialized, operators)
  }

  async get(id: Id, params?: PublicHolidaysParams): Promise<HolidayData> {
    const results = await this.find(params)
    const holiday = results.find((h) => h.id === String(id))
    if (!holiday) {
      throw new NotFound(`Public holiday '${id}' not found`)
    }
    return holiday
  }
}
