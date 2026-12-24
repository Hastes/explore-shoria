import Link from 'next/link'
import { seasons } from '../lib/site'

export function SeasonLabel({ season }) {
  const icons = { summer: '☀', winter: '❄', spring: '❀', autumn: '🍂' }
  return <><span aria-hidden="true">{icons[season]}</span> {seasons[season]}</>
}

export function SeasonTags({ item }) {
  if (!['activities', 'accommodation'].includes(item.section)) return null
  return <div className="season-tags">
    {item.seasons?.length ? item.seasons.map(id =>
      <Link key={id} href={`/seasons/${id}/`} className={'season-tag tag-' + id}>
        <SeasonLabel season={id} />
      </Link>) : 'Сезон уточняется'}
  </div>
}
