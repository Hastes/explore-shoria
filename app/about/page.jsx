import Link from 'next/link'
import { publicUrl } from '../../lib/site'
export const metadata = { alternates: { canonical: publicUrl('/about/') }, title: 'О проекте' }
export default function AboutPage() {
  return <section className="page"><header className="page-heading"><h1>О проекте</h1></header>
    <div className="prose"><p>Explore Shoria — путеводитель по Горной Шории с картой, маршрутами и подборками жилья. В карточках мы указываем источники и отмечаем места, где ещё нужно сверить детали.</p>
    <p>Сайт связан с проектом дома «Норка». Подборки жилья включают и другие объекты региона. Условия проживания и бронирования публикуют владельцы.</p>
    <p><Link href="/contacts/">Предложить исправление или новое место</Link></p></div>
  </section>
}
