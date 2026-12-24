import { attractionTypes, entries } from '../lib/catalog'
import { base, seasons, sections } from '../lib/site'

export const dynamic = 'force-static'

export default function sitemap() {
  const origin = (process.env.SITE_ORIGIN || 'http://localhost:3000').replace(/\/$/, '')
  const paths = ['/', '/map/', '/search/',
    ...Object.keys(sections).map(section => `/${section}/`),
    ...Object.keys(seasons).map(season => `/seasons/${season}/`),
    ...attractionTypes.map(type => `/attractions/type/${type}/`),
    ...entries.filter(entry => !entry.demo).map(entry => entry.url),
  ]
  return paths.map(path => ({ url: origin + base + path }))
}
