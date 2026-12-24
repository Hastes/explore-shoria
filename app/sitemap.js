import { attractionTypes, entries } from '../lib/catalog'
import { listings } from '../lib/listings'
import { publicUrl, seasons, sections } from '../lib/site'

export const dynamic = 'force-static'

export default function sitemap() {
  const paths = ['/', '/map/', '/search/', '/stay/', '/trip-planner/', '/about/', '/contacts/',
    ...[...listings].filter(([, group]) => !group.canonical).map(([url]) => url),
    ...Object.keys(sections).map(section => `/${section}/`),
    ...Object.keys(seasons).map(season => `/seasons/${season}/`),
    ...attractionTypes.map(type => `/attractions/type/${type}/`),
    ...entries.filter(entry => !entry.demo).map(entry => entry.url),
  ]
  return [...new Set(paths)].map(path => ({ url: publicUrl(path) }))
}
