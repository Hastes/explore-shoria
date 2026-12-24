import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Cards, Collection } from '../../components/cards'
import { Markdown } from '../../components/markdown'
import { ShoriaMap } from '../../components/shoria-map'
import { attractionTypes, entries, geojson, nearby, typeLabels } from '../../lib/catalog'
import { asset, difficulties, linkTarget, seasons, sections } from '../../lib/site'

export const dynamicParams = false

export function generateStaticParams() {
  return [
    ...Object.keys(sections).map(section => ({ parts: [section] })),
    ...Object.keys(seasons).map(season => ({ parts: ['seasons', season] })),
    ...attractionTypes.map(type => ({ parts: ['attractions', 'type', type] })),
    ...entries.map(item => ({ parts: item.url.split('/').filter(Boolean) })),
  ]
}

function resolve(parts) {
  const [section, key, type] = parts
  if (parts.length === 1 && Object.hasOwn(sections, section)) {
    return { title: sections[section], items: entries.filter(item => item.section === section), typeNav: section === 'attractions' }
  }
  if (parts.length === 2 && section === 'seasons' && Object.hasOwn(seasons, key)) {
    return { title: seasons[key], items: entries.filter(item => item.seasons?.includes(key)) }
  }
  if (parts.length === 3 && section === 'attractions' && key === 'type' && attractionTypes.includes(type)) {
    return { title: typeLabels[type] ?? type, items: entries.filter(item => item.section === section && item.type === type), typeNav: true }
  }
  return entries.find(item => item.url === `/${parts.join('/')}/`)
}

export function generateMetadata({ params }) {
  const page = resolve(params.parts)
  return page ? { title: page.title, description: page.description, robots: page.demo ? { index: false } : undefined } : {}
}

export default function CatalogPage({ params }) {
  const page = resolve(params.parts)
  if (!page) notFound()
  if (page.items) return <section className="page">
    <header className="page-heading"><h1>{page.title}</h1></header>
    {page.typeNav && <nav className="chips" aria-label="Тип достопримечательности">
      <Link href="/attractions/">Все</Link>
      {attractionTypes.map(type => <Link key={type} href={`/attractions/type/${type}/`}>{typeLabels[type] ?? type}</Link>)}
    </nav>}
    <Cards items={page.items} />
  </section>

  const location = entries.find(item => item.section === 'places' && item.slug === page.location)
  const local = page.section === 'places' ? entries.filter(item => item.location === page.slug) : []
  const accommodation = page.section !== 'accommodation' ? nearby(page, 'accommodation') : []
  const attractions = page.section === 'accommodation' ? nearby(page, 'attractions') : []
  const booking = linkTarget(page.booking)
  const track = linkTarget(page.track)
  return <section className="page">
    <div className="breadcrumbs">
      <Link href={`/${page.section}/`}>{sections[page.section]}</Link>
      {location && <Link href={location.url}>{location.title}</Link>}
    </div>
    <article className="detail" data-pagefind-body data-pagefind-ignore={page.demo ? 'all' : undefined}>
      <header className="page-heading">
        {page.demo && <p className="eyebrow">Демонстрационная карточка</p>}
        <h1 data-pagefind-meta="title">{page.title}</h1><p>{page.description}</p>
      </header>
      {page.cover && <img className="detail-cover" src={asset(page.cover)} alt={page.coverAlt ?? ''} />}
      <div className="chips">
        {page.seasons?.map(season => <Link href={`/seasons/${season}/`} key={season}>{seasons[season]}</Link>)}
        {page.difficulty && <span>{difficulties[page.difficulty] ?? page.difficulty}</span>}
        {page.duration != null && <span>{page.duration} мин</span>}
        {page.distance != null && <span>{page.distance} км</span>}
      </div>
      <Markdown body={page.body} />
      {!!page.tags?.length && <ul className="tags" aria-label="Темы">{page.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
      {!!page.gallery?.length && <div className="gallery">{page.gallery.map((photo, index) => {
        const src = typeof photo === 'string' ? photo : photo.src
        return <a href={asset(src)} key={index}><img src={asset(src)} alt={photo.alt ?? `Фото ${index + 1}`} loading="lazy" /></a>
      })}</div>}
      <div className="actions">
        {page.coordinates && <Link className="button" href={`/map/?point=${encodeURIComponent(page.url)}`}>На карте</Link>}
        {track && <a className="button" href={track} download>Скачать GPS-трек</a>}
        {booking && <a className="button" href={booking}>Перейти к бронированию ↗</a>}
      </div>
      {linkTarget(page.source) && <p className="source"><a href={linkTarget(page.source)}>Справочный источник</a></p>}
    </article>
    {page.showMap === true && <section className="collection" aria-labelledby="guide-map-heading">
      <div className="section-heading"><h2 id="guide-map-heading">Горная Шория на карте</h2></div>
      <ShoriaMap features={geojson.features} />
    </section>}
    {local.length > 0 && <Collection title="В этом районе" items={local} />}
    {accommodation.length > 0 && <Collection title="Где остановиться поблизости" items={accommodation} />}
    {attractions.length > 0 && <Collection title="Что посмотреть поблизости" items={attractions} />}
  </section>
}
