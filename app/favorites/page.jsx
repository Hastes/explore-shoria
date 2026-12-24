import { SavedList } from '../../components/travel-client'
export const metadata = { title: 'Избранное', robots: { index: false } }

export default function FavoritesPage() {
  return <section className="page"><header className="page-heading"><h1>Избранное</h1>
    <p>Ваши места и маршруты сохраняются в этом браузере.</p>
  </header><SavedList list="favorites" /></section>
}
