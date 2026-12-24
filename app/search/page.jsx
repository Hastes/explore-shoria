import { entries } from '../../lib/catalog'
import { Search } from '../../components/search'

export const metadata = { robots: { index: false }, title: 'Поиск по путеводителю' }

export default function SearchPage() {
  const documents = entries.filter(entry => !entry.demo).map(({ title, url, description, body, section, tags }) =>
    ({ title, url, description, text: [title, description, section === 'routes' ? undefined : body, ...(tags ?? [])].join(' ') }))
  return <section className="page">
    <header className="page-heading"><h1>Поиск</h1></header>
    <Search documents={documents} />
  </section>
}
