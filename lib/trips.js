import 'server-only'
import { entries } from './catalog'

export function entrySummary({ url, title, description, cover, coverAlt, gallery, seasons, section, travel, features, stayType }) {
  const photo = gallery?.[0]
  return { url, title, description, seasons, imageAlt: coverAlt ?? photo?.alt, section, travel, features, stayType, image: cover ?? (typeof photo === 'string' ? photo : photo?.src) }
}

export const tripEntries = entries.filter(entry => !entry.demo && entry.travel).map(entrySummary)
export const stays = entries.filter(entry => !entry.demo && entry.section === 'accommodation').map(entrySummary)
