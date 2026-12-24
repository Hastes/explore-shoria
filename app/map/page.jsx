import { geojson } from '../../lib/catalog'
import { ShoriaMap } from '../../components/shoria-map'

import { ViewEvent } from '../../components/travel-client'
import { publicUrl } from '../../lib/site'

export const metadata = { title: 'Карта Горной Шории', alternates: { canonical: publicUrl('/map/') } }

export default function MapPage() {
  return <section className="page">
    <ViewEvent event="map_open" url="/map/" />
    <header className="page-heading"><h1>Карта Шории</h1><p>Выберите точку, чтобы открыть её карточку.</p></header>
    <ShoriaMap features={geojson.features} />
  </section>
}
