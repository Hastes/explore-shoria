import 'server-only'
import { entries } from './catalog'
import { attractionCategories } from './navigation'

const inSection = section => entries.filter(item => item.section === section && !item.demo)
const guides = inSection('articles').filter(item => item.permalink || item.slug === 'weekend-novokuznetsk')
const journal = inSection('articles').filter(item => !guides.includes(item))

const routeTypes = {
  hiking: 'Пешеходные маршруты', 'road-trips': 'Автомобильные маршруты',
  cycling: 'Веломаршруты', rafting: 'Водные маршруты', snowmobile: 'Снегоходные маршруты', trailrunning: 'Трейлраннинг', weekend: 'Поездки на выходные', family: 'Семейные маршруты',
}
const housingTypes = { cabins: 'Домики', hotels: 'Гостиницы', glamping: 'Глэмпинги', camping: 'Кемпинги' }

function collectionGroup(root, labels, items, matches) {
  return Object.entries(labels).flatMap(([key, title]) => {
    const group = items.filter(item => matches(item, key))
    return group.length ? [[`/${root}/${key}/`, { title, items: group }]] : []
  })
}

export const listings = new Map([
  ['/explore/', { title: 'Исследовать Горную Шорию', items: inSection('attractions'), explore: true }],
  ['/destinations/', { title: 'Направления', items: inSection('places') }],
  ['/journal/', { title: 'Журнал о Горной Шории', items: [...journal, ...guides] }],
  ['/guides/', { title: 'Путеводители', items: guides }],
  ...Object.entries(attractionCategories).flatMap(([type, [slug, title]]) => {
    const items = inSection('attractions').filter(item => item.type === type)
    if (!items.length) return []
    return [[`/places/${slug}/`, { title, items, canonical: `/attractions/type/${type}/` }]]
  }),
  ...collectionGroup('routes', routeTypes, inSection('routes'), (item, key) => item.routeTypes?.includes(key)),
  ...collectionGroup('stay', housingTypes, inSection('accommodation'), (item, key) => item.stayType === key),
])

export const aliases = new Map()
const alternateRoots = { places: 'destinations', attractions: 'places', accommodation: 'stay', articles: 'journal' }
const guideSlugs = {
  'sheregesh-summer': 'sheregesh-summer', 'weekend-novokuznetsk': 'weekend-from-novokuznetsk',
}
for (const item of entries) {
  const root = guides.includes(item) ? 'guides' : alternateRoots[item.section]
  if (!root) continue
  const slug = guides.includes(item) ? (guideSlugs[item.slug] ?? item.slug) : item.slug
  const url = `/${root}/${slug}/`
  if (!listings.has(url) && !entries.some(entry => entry.url === url)) aliases.set(url, item)
}
