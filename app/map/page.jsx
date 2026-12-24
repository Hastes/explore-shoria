import { geojson } from '../../lib/catalog'
import { ShoriaMap } from '../../components/shoria-map'

export const metadata = { title: 'Карта Горной Шории' }

export default function MapPage() {
  return <section className="page">
    <header className="page-heading"><h1>Карта Шории</h1><p>Выберите точку, чтобы открыть её карточку.</p></header>
    <ShoriaMap features={geojson.features} />
  </section>
}
