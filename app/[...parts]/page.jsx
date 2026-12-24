import { entrySummary } from '../../lib/trips'
import { SeasonTags } from '../../components/season-tags'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Cards, Collection } from '../../components/cards'
import { Markdown } from '../../components/markdown'
import { TrailMap } from '../../components/trail-map'
import { ShoriaMap } from '../../components/shoria-map'
import { attractionTypes, entries, geojson, nearby, typeLabels } from '../../lib/catalog'
import { asset, difficulties, linkTarget, publicUrl, seasons, sections } from '../../lib/site'

import { aliases, listings } from '../../lib/listings'
import { SeasonalCatalog, SaveButton, ShareButton, TrackedLink, ViewEvent } from '../../components/travel-client'

const detailSections = { places: '/destinations/', attractions: '/explore/', accommodation: '/stay/', articles: '/journal/' }

export const dynamicParams = false

export function generateStaticParams() {
  return [
    ...Object.keys(sections).map(section => ({ parts: [section] })),
    ...Object.keys(seasons).map(season => ({ parts: ['seasons', season] })),
    ...attractionTypes.map(type => ({ parts: ['attractions', 'type', type] })),
    ...[...entries.map(item => item.url), ...listings.keys(), ...aliases.keys()].map(url => ({ parts: url.split('/').filter(Boolean) })),
  ]
}

function resolve(parts) {
  const url = `/${parts.join('/')}/`
  if (listings.has(url)) return listings.get(url)
  if (aliases.has(url)) return aliases.get(url)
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
  if (!page) return {}
  const url = publicUrl(page.canonical ?? page.url ?? `/${params.parts.join('/')}/`)
  const title = page.seo?.title ?? page.title
  const description = page.seo?.description ?? page.description ?? `Материалы путеводителя Explore Shoria — ${page.title.toLowerCase()}.`
  const image = page.cover ?? page.gallery?.[0]?.src ?? '/images/shoria.webp'
  return {
    title, description, alternates: { canonical: url },
    robots: page.demo ? { index: false } : undefined,
    openGraph: { title, description, url, images: [publicUrl(image)], siteName: 'Explore Shoria', locale: 'ru_RU' },
  }
}

export default function CatalogPage({ params }) {
  const page = resolve(params.parts)
  if (!page) notFound()
  if (page.items) return <section className="page">
    <header className="page-heading"><h1>{page.title}</h1></header>
    {page.explore && <nav className="chips topic-links" aria-label="Каталог">
      <Link href="/destinations/">Направления</Link><Link href="/map/">Все точки на карте</Link>
      {[...listings].filter(([url]) => url.startsWith('/places/')).map(([url, group]) => <Link key={url} href={url}>{group.title}</Link>)}
    </nav>}
    {params.parts[0] === 'routes' && <nav className="chips topic-links" aria-label="Виды маршрутов">
      <Link href="/routes/">Все маршруты</Link>
      {[...listings].filter(([url]) => url.startsWith('/routes/')).map(([url, group]) => <Link key={url} href={url}>{group.title}</Link>)}
    </nav>}
    {page.typeNav && <nav className="chips" aria-label="Тип достопримечательности">
      <Link href="/attractions/">Все</Link>
      {attractionTypes.map(type => <Link key={type} href={`/attractions/type/${type}/`}>{typeLabels[type] ?? type}</Link>)}
    </nav>}
    {['activities', 'accommodation', 'stay'].includes(params.parts[0])
      ? <SeasonalCatalog key={params.parts.join('/')} items={page.items.filter(item => !item.demo).map(entrySummary)}
          amenities={params.parts[0] !== 'activities'} />
      : <Cards items={page.items} />}
    {params.parts[0] === 'activities' && <TrailMap />}
  </section>

  const location = entries.find(item => item.section === 'places' && item.slug === page.location)
  const local = page.section === 'places' ? entries.filter(item => item.location === page.slug) : []
  const accommodation = page.section !== 'accommodation' ? nearby(page, 'accommodation') : []
  const attractions = page.section === 'accommodation' ? nearby(page, 'attractions') : []
  const booking = linkTarget(page.booking)
  const track = linkTarget(page.track)
  const item = { url: page.url, title: page.title, section: page.section }
  const parent = detailSections[page.section] ?? `/${page.section}/`
  const isAlias = aliases.has(`/${params.parts.join('/')}/`)
  const breadcrumbs = [['/', 'Главная'], [parent, sections[page.section]], ...(location ? [[location.url, location.title]] : [])]
  const schemaType = { attractions: 'TouristAttraction', places: 'Place', articles: 'Article', accommodation: 'LodgingBusiness', routes: 'TouristTrip', activities: 'Article' }[page.section]
  const isArticle = schemaType === 'Article'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [...breadcrumbs, [page.url, page.title]].map(([url, name], index) =>
        ({ '@type': 'ListItem', position: index + 1, name, item: publicUrl(url) })) },
      ...(schemaType && !page.demo ? [{ '@type': schemaType, '@id': publicUrl(page.url) + '#entity',
        mainEntityOfPage: publicUrl(page.url),
        name: page.title, description: page.description, url: publicUrl(page.url),
        image: page.cover ? publicUrl(page.cover) : undefined,
        geo: page.coordinates && ['Place', 'TouristAttraction', 'LodgingBusiness'].includes(schemaType) ? { '@type': 'GeoCoordinates', latitude: page.coordinates.lat, longitude: page.coordinates.lng } : undefined,
        headline: isArticle ? page.title : undefined,
        inLanguage: isArticle ? 'ru-RU' : undefined,
        citation: isArticle && linkTarget(page.source) ? publicUrl(page.source) : undefined,
        publisher: isArticle ? { '@type': 'Organization', name: 'Explore Shoria', url: publicUrl('/') } : undefined,
        containedInPlace: location && ['TouristAttraction', 'LodgingBusiness'].includes(schemaType)
          ? { '@type': 'Place', name: location.title, url: publicUrl(location.url) } : undefined,
        author: page.author ? { '@type': 'Person', name: page.author } : undefined,
        dateModified: isArticle ? page.updatedAt : undefined,
      }] : []),
    ],
  }
  const similar = page.section === 'attractions' ? entries.filter(entry => entry.section === page.section && entry.url !== page.url
    && !entry.demo && ((page.type && entry.type === page.type) || entry.tags?.some(tag => page.tags?.includes(tag)))).slice(0, 3) : []
  const routes = page.section === 'attractions' && page.location ? entries.filter(entry => entry.section === 'routes' && entry.location === page.location && !entry.demo) : []
  const navigationUrl = page.coordinates ? `https://yandex.ru/maps/?rtext=~${page.coordinates.lat},${page.coordinates.lng}` : undefined
  return <section className="page">
    <ViewEvent event={{ attractions: 'place_view', routes: 'route_view', accommodation: 'accommodation_view' }[page.section]} url={page.url} />
    {!page.demo && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />}
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      {breadcrumbs.map(([url, label]) => <Link key={url} href={url}>{label}</Link>)}
    </nav>
    <article className="detail" data-pagefind-body={!page.demo && !isAlias ? '' : undefined} data-pagefind-ignore={page.demo || isAlias ? 'all' : undefined}>
      <header className="page-heading">
        {page.demo && <p className="eyebrow">Демонстрационная карточка</p>}
        <h1 data-pagefind-meta="title">{page.title}</h1><p>{page.description}</p>
      </header>
      {page.cover && <img className="detail-cover" src={asset(page.cover)} alt={page.coverAlt ?? ''} />}
      <SeasonTags item={page} />
      <div className="chips">
        {!['activities', 'accommodation'].includes(page.section) && page.seasons?.map(season => <Link href={`/seasons/${season}/`} key={season}>{seasons[season]}</Link>)}
        {page.difficulty && <span>{difficulties[page.difficulty] ?? page.difficulty}</span>}
        {page.duration != null && <span>{page.duration} мин</span>}
        {page.distance != null && <span>{page.distance} км</span>}
        {page.travelDays && <span>{page.travelDays} дня</span>}
        {page.transportLabel && <span>{page.transportLabel}</span>}
        {page.stops?.length > 0 && <span>Остановок: {page.stops.length}</span>}
      </div>
      <div className="actions detail-tools">
        {!page.demo && <><SaveButton item={item} /><SaveButton item={item} list="trip" /></>}
        <ShareButton />
        {navigationUrl && !page.demo && <TrackedLink className="save-button" href={navigationUrl} event="navigation_open" url={page.url}>Яндекс Карты ↗</TrackedLink>}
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
        {booking && <TrackedLink className="button" href={booking} event="booking_click" url={page.url}>Перейти к бронированию ↗</TrackedLink>}
      </div>
      {(page.author || page.verifiedAt) && <p className="source">{page.author}{page.verifiedAt && <> · Проверено <time dateTime={page.verifiedAt}>{page.verifiedAt}</time></>}</p>}
      <p className="source"><Link href="/contacts/">Сообщить об изменениях</Link></p>
      {linkTarget(page.source) && <p className="source"><a href={linkTarget(page.source)}>Справочный источник</a></p>}
    </article>
    {page.trailMap === true && <TrailMap />}
    {page.showMap === true && <section className="collection" aria-labelledby="guide-map-heading">
      <div className="section-heading"><h2 id="guide-map-heading">Горная Шория на карте</h2></div>
      <ShoriaMap features={geojson.features} />
    </section>}
    {routes.length > 0 && <Collection title="Маршруты в этом районе" items={routes} />}
    {similar.length > 0 && <Collection title="Похожие места" items={similar} />}
    {local.length > 0 && <Collection title="В этом районе" items={local} />}
    {accommodation.length > 0 && <Collection title="Где остановиться поблизости" items={accommodation} />}
    {attractions.length > 0 && <Collection title="Что посмотреть поблизости" items={attractions} />}
  </section>
}
