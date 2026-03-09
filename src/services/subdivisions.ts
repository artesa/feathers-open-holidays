import type { Id, ServiceInterface } from '@feathersjs/feathers'
import { BadRequest, NotFound } from '@feathersjs/errors'
import { Holiday } from 'open-holiday-js'
import type {
  Subdivision,
  SubdivisionsParams,
  ServiceOptions,
} from '../types.js'
import { extractQueryOperators, applyQueryOperators } from '../utils.js'

export class SubdivisionsService implements ServiceInterface<
  Subdivision,
  never,
  SubdivisionsParams
> {
  private holiday: Holiday

  constructor(options?: ServiceOptions) {
    this.holiday = new Holiday(options)
  }

  async find(params?: SubdivisionsParams): Promise<Subdivision[]> {
    const { operators, filters } = extractQueryOperators(params?.query)

    if (!filters.country) {
      throw new BadRequest("Query parameter 'country' is required")
    }

    const results = await this.holiday.getSubdivisions(
      filters.country,
      filters.language,
    )
    return applyQueryOperators(results, operators)
  }

  async get(id: Id, params?: SubdivisionsParams): Promise<Subdivision> {
    const { filters } = extractQueryOperators(params?.query)

    if (!filters.country) {
      throw new BadRequest("Query parameter 'country' is required")
    }

    const results = await this.holiday.getSubdivisions(
      filters.country,
      filters.language,
    )
    const subdivision = results.find((s) => s.code === String(id))
    if (!subdivision) {
      throw new NotFound(`Subdivision '${id}' not found`)
    }
    return subdivision
  }
}
