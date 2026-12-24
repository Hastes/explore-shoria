import Link from 'next/link'
import { Collection } from '../components/cards'
import { ShoriaMap } from '../components/shoria-map'
import { SaveButton, TripPicker } from '../components/travel-client'
import { entries, geojson } from '../lib/catalog'
import { scenarioLinks } from '../lib/navigation'
import { asset, linkTarget, publicUrl, seasons } from '../lib/site'
import { tripEntries } from '../lib/trips'

export const metadata = { alternates: { canonical: publicUrl('/') } }

const destinations = ['sheregesh', 'mundybash', 'tashtagol', 'ust-kabyrza', 'telbes', 'temirtau', 'shorsky-park', 'ust-anzas']
const seasonNotes = {
  spring: 'Пробуждение рек и тайги', summer: 'Походы и путешествия',
  autumn: 'Золотая тайга и туманы', winter: 'Снег, горы и курорты',
}

function SectionHeading({ title, href, label }) {
  return <div className="section-heading home-heading"><h2>{title}</h2>
    {href && <Link href={href}>{label} <span aria-hidden="true">→</span></Link>}
  </div>
}

export default function Home() {
  const telegram = linkTarget(process.env.NEXT_PUBLIC_TELEGRAM_URL)
  const vk = linkTarget(process.env.NEXT_PUBLIC_VK_URL)
  const featuredRoutes = ['weekend-trip', 'eko-tropy-sheregesha', 'vyhodnye-v-telbese', 'kondoma-mundybash-kuzedeevo']
  const routes = featuredRoutes.flatMap(slug => entries.filter(item => item.section === 'routes' && item.slug === slug && !item.demo))
  const activities = entries.filter(item => item.section === 'activities' && !item.demo)
  const stays = entries.filter(item => item.section === 'accommodation' && !item.demo)
  const discover = entries.filter(item => ['tazgol', 'vodopad-saga', 'ozero-bam'].includes(item.slug))
  const journal = entries.filter(item => item.section === 'articles' && !item.demo)
  return <>
    <section className="hero home-hero">
      <img src={asset('/images/shoria.webp')} alt="" fetchPriority="high" />
      <div className="hero-copy">
        <p className="eyebrow">Путеводитель по югу Кузбасса</p>
        <h1>Открой<br />Горную Шорию</h1>
        <p>Горы, реки и места, о которых вы ещё не слышали.</p>
        <form className="hero-search" action={asset('/search/')} method="get" role="search">
          <input type="search" name="q" aria-label="Куда хотите отправиться?" placeholder="Куда хотите отправиться?" required />
          <button type="submit">Найти <span aria-hidden="true">↗</span></button>
        </form>
        <div className="hero-scenarios">{scenarioLinks.map(([id, label, key]) =>
          <Link key={id} href={`/trip-planner/?${key}=${id}`}>{label}</Link>)}</div>
        <div className="actions">
          <Link className="button" href="/explore/">Исследовать регион</Link>
          <Link className="button secondary" href="/map/">Открыть карту ↗</Link>
        </div>
      </div>
      <small className="image-credit">Иллюстрация</small>
    </section>

    <section className="home-section planner-block">
      <SectionHeading title="Подберите свой отдых" href="/trip-planner/" label="Спланировать поездку" />
      <TripPicker items={tripEntries} preview />
    </section>

    <section className="home-section">
      <SectionHeading title="Горная Шория на карте" />
      <ShoriaMap features={geojson.features.filter(feature => !feature.properties.demo)} compact />
    </section>

    <section className="home-section">
      <SectionHeading title="Куда отправиться" href="/destinations/" label="Все направления" />
      <div className="destination-grid">{destinations.map((slug, index) => {
        const item = entries.find(entry => entry.section === 'places' && entry.slug === slug)
        if (!item) return null
        return <Link key={slug} href={`/destinations/${slug}/`} className={`destination tile-${index}`}>
          {item.cover && <img src={asset(item.cover)} alt={item.coverAlt ?? ''} loading="lazy" />}
          <div><h3>{item.title}</h3><p>{item.tagline ?? item.description}</p></div><span aria-hidden="true">↗</span>
        </Link>
      })}</div>
    </section>

    <section className="home-section">
      <SectionHeading title="Готовые путешествия" href="/routes/" label="Все маршруты" />
      <div className="route-strip">{routes.map(item => <article className="route-tile" key={item.url}>
        <SaveButton item={{ url: item.url, title: item.title, section: item.section }} compact />
        <p className="eyebrow">{item.travelDays ? `${item.travelDays} дня · ${item.transportLabel}` : item.transportLabel ?? 'Маршрут'}</p>
        <h3><Link href={item.url}>{item.title}</Link></h3>
        <p>{item.description}</p>
        {!!item.stops?.length && <p className="distance">Остановок: {item.stops.length}</p>}
      </article>)}</div>
    </section>

    <section className="home-section">
      <SectionHeading title="Чем заняться" href="/activities/" label="Все активности" />
      <div className="activity-grid">{[
        ['Летом', item => item.seasons?.includes('summer') && !item.seasons?.includes('winter')],
        ['Зимой', item => item.seasons?.includes('winter') && !item.seasons?.includes('summer')],
        ['Круглый год', item => item.seasons?.length === 4],
      ].map(([label, matches]) => <div key={label} className="activity-group">
        <h3>{label}</h3>
        <div className="chips">{activities.filter(matches).map(item => <Link key={item.url} href={item.url}>{item.title}</Link>)}</div>
      </div>)}</div>
    </section>
    <Collection title="За пределами туристических маршрутов" href="/explore/" items={discover} />
    <Collection title="Где остановиться" href="/stay/" items={stays} />

    <section className="home-section">
      <SectionHeading title="Шория в разные времена года" />
      <div className="season-grid">{Object.entries(seasons).map(([id, name]) =>
        <Link key={id} className={`season-tile season-${id}`} href={`/seasons/${id}/`}>
          <h3>{name}</h3><p>{seasonNotes[id]}</p><span aria-hidden="true">↗</span>
        </Link>)}</div>
    </section>

    <Collection title="Журнал" href="/journal/" items={journal} />
    {(telegram || vk) && <section className="home-section planner-block">
      <SectionHeading title="Новые места Горной Шории" />
      <div className="actions">
        {telegram && <a className="button" href={telegram}>Подписаться в Telegram</a>}
        {vk && <a className="button" href={vk}>Подписаться во ВКонтакте</a>}
      </div>
    </section>}
  </>
}
