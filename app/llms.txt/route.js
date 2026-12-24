import { entries } from '../../lib/catalog'
import { publicUrl, seasons } from '../../lib/site'

export const dynamic = 'force-static'

export function GET() {
  const link = (url, title) => `- [${title}](${publicUrl(url)})`
  const guides = entries.filter(item => !item.demo && item.section === 'articles' &&
    (item.permalink || item.slug === 'weekend-novokuznetsk'))
  const lines = [
    '# Explore Shoria',
    '',
    '> Русскоязычный туристический путеводитель по Горной Шории на юге Кемеровской области, Россия.',
    '',
    'Сведения об условиях посещения и источниках приведены в отдельных карточках. Расстояния до ближайших объектов указаны по прямой.',
    '',
    '## Путеводители',
    '',
    ...guides.map(item => link(item.url, item.title)),
    link('/guides/', 'Все путеводители'),
    '',
    '## Каталоги',
    '',
    link('/map/', 'Карта и список мест'),
    link('/destinations/', 'Населённые пункты'),
    link('/explore/', 'Природа и достопримечательности'),
    link('/routes/', 'Маршруты путешествий'),
    link('/activities/', 'Виды отдыха'),
    link('/stay/', 'Где остановиться'),
    link('/journal/', 'Статьи о регионе'),
    '',
    '## Сезоны',
    '',
    ...Object.entries(seasons).map(([key, title]) => link(`/seasons/${key}/`, title)),
    '',
    '## О проекте',
    '',
    link('/about/', 'О редакции и связи с домом «Норка»'),
    link('/contacts/', 'Как предложить исправление'),
    link('/sitemap.xml', 'Карта сайта'),
  ]
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
