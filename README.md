# @artesa/feathers-open-holidays

FeathersJS services for the [OpenHolidays API](https://www.openholidaysapi.org/), powered by [open-holiday-js](https://github.com/dlurak/open-holiday-js).

## Install

```bash
pnpm add @artesa/feathers-open-holidays
```

Peer dependencies:

```bash
pnpm add @feathersjs/feathers @feathersjs/errors
```

## Usage

Register the services you need on your Feathers app:

```ts
import { feathers } from '@feathersjs/feathers'
import {
  CountriesService,
  LanguagesService,
  SubdivisionsService,
  PublicHolidaysService,
  SchoolHolidaysService,
} from '@artesa/feathers-open-holidays'

const app = feathers()

app.use('countries', new CountriesService())
app.use('languages', new LanguagesService())
app.use('subdivisions', new SubdivisionsService())
app.use('public-holidays', new PublicHolidaysService())
app.use('school-holidays', new SchoolHolidaysService())
```

All services accept an optional `{ url?: string }` to override the API base URL:

```ts
app.use('countries', new CountriesService({ url: 'https://custom-api.example.com' }))
```

## Services

### CountriesService

```ts
// Find all countries
await app.service('countries').find()

// Filter by language
await app.service('countries').find({ query: { language: 'DE' } })

// Get a single country by ISO code
await app.service('countries').get('DE')
```

### LanguagesService

```ts
await app.service('languages').find()
await app.service('languages').get('EN')
```

### SubdivisionsService

Requires `country` in the query.

```ts
await app.service('subdivisions').find({ query: { country: 'DE' } })
await app.service('subdivisions').get('DE-BY', { query: { country: 'DE' } })
```

### PublicHolidaysService

Requires `country`, `startDate`, and `endDate` in the query.

```ts
await app.service('public-holidays').find({
  query: {
    country: 'DE',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    subdivision: 'DE-BY', // optional
    language: 'EN',       // optional
  },
})

await app.service('public-holidays').get('christmas', {
  query: { country: 'DE', startDate: '2024-01-01', endDate: '2024-12-31' },
})
```

### SchoolHolidaysService

Same interface as `PublicHolidaysService`.

```ts
await app.service('school-holidays').find({
  query: {
    country: 'DE',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    subdivision: 'DE-BY',
  },
})
```

## Query Operators

All services support standard FeathersJS query operators:

| Operator  | Description                     | Example                             |
| --------- | ------------------------------- | ----------------------------------- |
| `$limit`  | Limit number of results         | `{ $limit: 5 }`                     |
| `$skip`   | Skip N results                  | `{ $skip: 10 }`                     |
| `$sort`   | Sort by field (1 asc, -1 desc)  | `{ $sort: { isoCode: 1 } }`        |
| `$select` | Pick specific fields            | `{ $select: ['isoCode', 'name'] }`  |

```ts
await app.service('countries').find({
  query: {
    language: 'EN',
    $sort: { isoCode: 1 },
    $limit: 10,
    $select: ['isoCode', 'name'],
  },
})
```

## Development

```bash
pnpm install
pnpm test
pnpm build
```

## License

MIT
