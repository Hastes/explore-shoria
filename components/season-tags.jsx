import Link from 'next/link'
import { seasons } from '../lib/site'

const icons = { winter: '❄', summer: '☀' }
export const tagSeasons = Object.keys(icons)

export function SeasonLabel({ season }) {
  return <><span aria-hidden="true">{icons[season]}</span> {seasons[season]}</>
}

export function SeasonTags({ item }) {
  if (!['activities', 'accommodation'].includes(item.section)) return null
  const tags = tagSeasons.filter(id => item.seasons?.includes(id))
  return <div className="season-tags">
    {tags.length ? tags.map(id =>
      <Link key={id} href={`/seasons/${id}/`} className={'season-tag tag-' + id}>
        <SeasonLabel season={id} />
      </Link>) : 'Сезон уточняется'}
  </div>
}
