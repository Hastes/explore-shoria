import { SavedList, TripPicker } from '../../components/travel-client'
import { tripEntries } from '../../lib/trips'
import { publicUrl } from '../../lib/site'

export const metadata = {
  title: 'Спланировать поездку', description: 'Подбор мест, жилья и маршрутов по Горной Шории.',
  alternates: { canonical: publicUrl('/trip-planner/') },
}
export default function TripPlannerPage() {
  return <section className="page"><header className="page-heading"><h1>Спланировать поездку</h1></header>
    <TripPicker items={tripEntries} />
    <section className="collection"><h2>Моя поездка</h2><SavedList list="trip" /></section>
  </section>
}
