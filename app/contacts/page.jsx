import { publicUrl } from '../../lib/site'
export const metadata = { alternates: { canonical: publicUrl('/contacts/') }, title: 'Контакты' }
export default function ContactsPage() {
  return <section className="page"><header className="page-heading"><h1>Контакты</h1></header>
    <div className="prose"><p>Если нашли ошибку, знаете новое место или хотите уточнить сведения о своём объекте, напишите через репозиторий проекта. Приложите ссылку на карточку, источник или геометку.</p>
    <p><a href="https://github.com/Hastes/explore-shoria/issues/new">Сообщить об изменениях на GitHub</a></p></div>
  </section>
}
