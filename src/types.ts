import type { Holiday } from 'open-holiday-js'
import type { Params } from '@feathersjs/feathers'

// Utility: extract element type from a Holiday method's return
type HolidayMethodResult<M extends keyof Holiday> = Holiday[M] extends (
  ...args: any[]
) => Promise<(infer R)[]>
  ? R
  : never

export type LocalizedText = { language: string; text: string }

// --- Result types ---

export type Country = HolidayMethodResult<'getCountries'>

export type Language = HolidayMethodResult<'getLangs'>

export type Subdivision = HolidayMethodResult<'getSubdivisions'>

// Holidays have Date fields — we serialize them to ISO strings for JSON transport
type RawHoliday = HolidayMethodResult<'getPublicHolidays'>

export type HolidayData = Omit<RawHoliday, 'startDate' | 'endDate'> & {
  startDate: string
  endDate: string
}

// --- Common query operators ---

export interface CommonQuery {
  $limit?: number
  $skip?: number
  $sort?: Record<string, 1 | -1>
  $select?: string[]
}

// --- Per-service query types ---

export interface CountriesQuery extends CommonQuery {
  language?: string
}

export interface LanguagesQuery extends CommonQuery {
  language?: string
}

export interface SubdivisionsQuery extends CommonQuery {
  country?: string
  language?: string
}

export interface PublicHolidaysQuery extends CommonQuery {
  country?: string
  startDate?: string
  endDate?: string
  subdivision?: string
  language?: string
}

export interface SchoolHolidaysQuery extends CommonQuery {
  country?: string
  startDate?: string
  endDate?: string
  subdivision?: string
  language?: string
}

// --- Params types ---

export type CountriesParams = Params<CountriesQuery>
export type LanguagesParams = Params<LanguagesQuery>
export type SubdivisionsParams = Params<SubdivisionsQuery>
export type PublicHolidaysParams = Params<PublicHolidaysQuery>
export type SchoolHolidaysParams = Params<SchoolHolidaysQuery>

// --- Service options ---

export interface ServiceOptions {
  url?: string
}
