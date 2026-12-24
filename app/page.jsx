import Link from 'next/link'
import { Collection } from '../components/cards'
import { entries } from '../lib/catalog'
import { asset, seasons, sections } from '../lib/site'

export default function Home() {
  return <>
    <section className="hero">
      <img src={asset('/images/shoria.webp')} alt="" fetchPriority="high" />
      <div className="hero-copy">
        <p className="eyebrow">Путеводитель по югу Кузбасса</p>
        <h1>Горная<br />Шория</h1>
        <p>Посёлки среди тайги, горные тропы и идеи для поездок на выходные.</p>
        <div className="actions">
          <Link className="button" href="/map/">Открыть карту <span aria-hidden="true">↗</span></Link>
          <Link className="button secondary" href="/routes/">Найти маршрут</Link>
        </div>
      </div>
      <small className="image-credit">Иллюстрация</small>
    </section>
    <section className="browse">
      <h2>Куда и когда поехать</h2>
      <div className="chips">{Object.entries(seasons).map(([id, title]) =>
        <Link key={id} href={`/seasons/${id}/`}>{title}</Link>)}</div>
    </section>
    <Collection title="Знакомство с Шорией" items={entries.filter(item => item.section === 'places').slice(0, 3)} href="/places/" />
    <Collection title="Идеи для поездок" items={['/sheregesh/summer/', '/articles/weekend-novokuznetsk/', '/gornaya-shoriya/'].map(url => entries.find(item => item.url === url)).filter(Boolean)} href="/articles/" />
    <section className="browse">
      <h2>Разделы путеводителя</h2>
      <div className="chips">{Object.entries(sections).map(([id, title]) =>
        <Link key={id} href={`/${id}/`}>{title}</Link>)}</div>
    </section>
  </>
}
