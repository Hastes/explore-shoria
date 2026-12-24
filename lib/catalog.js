import 'server-only'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { load, JSON_SCHEMA } from 'js-yaml'
import { attractionCategories } from './navigation'
import { sections, seasons } from './site'

function readEntry(section, file) {
  const path = join(process.cwd(), 'content', section, file)
  const raw = readFileSync(path, 'utf8')
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/)
  if (!match) throw new Error(`Добавьте YAML-метаданные: ${path}`)
  const data = load(match[1], { schema: JSON_SCHEMA })
  const slug = data?.slug ?? file.slice(0, -3)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || typeof data?.title !== 'string' || !data.title.trim()) {
    throw new Error(`Проверьте title и slug: ${path}`)
  }
  const point = data.coordinates
  if (point != null && (!Number.isFinite(point.lat) || Math.abs(point.lat) > 90 ||
    !Number.isFinite(point.lng) || Math.abs(point.lng) > 180)) {
    throw new Error(`Проверьте coordinates: ${path}`)
  }
  if (data.seasons != null && (!Array.isArray(data.seasons) || data.seasons.some(value => !Object.hasOwn(seasons, value)))) {
    throw new Error(`Проверьте seasons: ${path}`)
  }
  const categoryUrl = `/${section}/${slug}/`
  const url = data.permalink ?? categoryUrl
  if (typeof url !== 'string' || (data.permalink != null &&
    !/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/.test(url))) {
    throw new Error(`Проверьте permalink: ${path}`)
  }
  if (url !== categoryUrl && [...Object.keys(sections), 'seasons', 'map', 'search'].includes(url.split('/')[1])) {
    throw new Error(`Permalink занят разделом сайта: ${path}`)
  }
  return { ...data, slug, section, url, body: match[2].trim() }
}

export const entries = Object.keys(sections).flatMap(section =>
  readdirSync(join(process.cwd(), 'content', section)).filter(file => file.endsWith('.md')).sort()
    .map(file => readEntry(section, file))
)

const urls = new Set()
for (const entry of entries) {
  if (urls.has(entry.url)) throw new Error(`Повторяющийся адрес: ${entry.url}`)
  urls.add(entry.url)
}
for (const entry of entries) {
  if (entry.location && !entries.some(place => place.section === 'places' && place.slug === entry.location)) {
    throw new Error(`Неизвестный населённый пункт: ${entry.url}`)
  }
}

export const attractionTypes = [...new Set(entries.filter(entry => entry.section === 'attractions')
  .map(entry => entry.type).filter(type => typeof type === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(type)))]
export const typeLabels = Object.fromEntries(Object.entries(attractionCategories).map(([id, [, label]]) => [id, label]))

export const geojson = {
  type: 'FeatureCollection',
  features: entries.filter(entry => entry.section !== 'routes' && entry.coordinates).map(entry => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [entry.coordinates.lng, entry.coordinates.lat] },
    properties: {
      title: entry.title, url: entry.url, section: entry.section, demo: Boolean(entry.demo),
      seasons: entry.seasons ?? [],
      category: entry.section === 'attractions' ? entry.type ?? entry.section : entry.section,
      description: entry.description ?? '',
      image: entry.cover ?? (typeof entry.gallery?.[0] === 'string' ? entry.gallery[0] : entry.gallery?.[0]?.src) ?? null,
    },
  })),
}

function distance(a, b) {
  const rad = value => value * Math.PI / 180
  const hav = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, hav)))
}

export function nearby(entry, section) {
  if (!entry.coordinates) return []
  return entries.filter(item => item.section === section && item.coordinates && item.url !== entry.url &&
    (entry.demo || !item.demo))
    .map(item => ({ ...item, km: distance(entry.coordinates, item.coordinates) }))
    .filter(item => item.km <= 50)
    .sort((a, b) => a.km - b.km).slice(0, 4)
}
