import { SeasonalCatalog } from '../../components/travel-client'
import { stays } from '../../lib/trips'
import { publicUrl } from '../../lib/site'

export const metadata = {
  title: 'Где остановиться в Горной Шории',
  description: 'Редакционная подборка домиков и баз отдыха в Горной Шории.',
  alternates: { canonical: publicUrl('/stay/') },
}

export default function StayPage() {
  return <section className="page"><header className="page-heading"><h1>Где остановиться</h1>
    <p>Домики и базы отдыха в Горной Шории. Условия и даты уточняйте у владельцев.</p>
  </header><SeasonalCatalog items={stays} amenities /></section>
}
