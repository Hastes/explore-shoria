export const sections = {
  places: 'Населённые пункты',
  attractions: 'Достопримечательности',
  routes: 'Маршруты',
  activities: 'Чем заняться',
  accommodation: 'Где остановиться',
  articles: 'Статьи',
}

export const seasons = { spring: 'Весна', summer: 'Лето', autumn: 'Осень', winter: 'Зима' }
export const difficulties = { easy: 'Лёгкий', moderate: 'Средний', hard: 'Сложный' }
export const base = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function asset(path) {
  return path.startsWith('/') && !path.startsWith('//') ? base + path : path
}

export function linkTarget(path) {
  if (typeof path !== 'string') return undefined
  if (path.startsWith('/') && !path.startsWith('//')) return asset(path)
  if (path.startsWith('#') || /^https?:\/\//i.test(path)) return path
  return undefined
}

export const origin = (process.env.SITE_ORIGIN || 'http://localhost:3000').replace(/\/$/, '')

export function publicUrl(path) {
  return new URL(asset(path), origin).href
}
