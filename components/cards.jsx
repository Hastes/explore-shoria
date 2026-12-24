import { SeasonTags } from './season-tags'
import Link from 'next/link'
import { asset, sections } from '../lib/site'

export function Cards({ items }) {
  if (!items.length) return <p className="muted">Материалы скоро появятся.</p>
  return <div className="cards">{items.map(item => (
    <article className="card" key={item.url}>
      {(item.cover || item.gallery?.[0]) && <img className="card-cover"
        src={asset(item.cover ?? (typeof item.gallery[0] === 'string' ? item.gallery[0] : item.gallery[0].src))}
        alt={item.cover ? item.coverAlt ?? '' : item.gallery[0].alt ?? ''} loading="lazy" />}
      <div className="card-body">
        <p className="eyebrow">{sections[item.section]}{item.demo && ' · Пример'}</p>
        <h3><Link href={item.url}>{item.title}</Link></h3>
        <SeasonTags item={item} />
        <p>{item.description}</p>
        {item.km !== undefined && <p className="distance">{new Intl.NumberFormat('ru', { maximumFractionDigits: 1 }).format(item.km)} км по прямой</p>}
      </div>
    </article>
  ))}</div>
}

export function Collection({ title, items, href }) {
  return <section className="collection">
    <div className="section-heading">
      <h2>{title}</h2>
      {href && <Link href={href}>Смотреть все <span aria-hidden="true">→</span></Link>}
    </div>
    <Cards items={items} />
  </section>
}
