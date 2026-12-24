import Link from 'next/link'
import Script from 'next/script'
import './styles.css'

export const metadata = {
  title: { default: 'Explore Shoria — путеводитель по Горной Шории', template: '%s — Explore Shoria' },
  description: 'Места, маршруты и идеи для путешествий по Горной Шории.',
}

export default function Layout({ children }) {
  const counter = process.env.NEXT_PUBLIC_METRIKA_ID
  return <html lang="ru"><body>
    <header className="site-header"><div className="shell header-inner">
      <Link href="/" className="brand"><span className="brand-icon" aria-hidden="true">▲</span>Explore Shoria</Link>
      <nav aria-label="Основная навигация">
        <Link href="/places/">Места</Link><Link href="/routes/">Маршруты</Link>
        <Link href="/map/">Карта</Link><Link href="/search/">Поиск</Link>
      </nav>
    </div></header>
    <main className="shell">{children}</main>
    <footer className="site-footer"><div className="shell footer-inner">
      <Link href="/" className="brand">Explore Shoria</Link>
      <nav aria-label="Разделы путеводителя"><Link href="/attractions/">Достопримечательности</Link>
        <Link href="/activities/">Занятия</Link><Link href="/accommodation/">Жильё</Link><Link href="/articles/">Статьи</Link>
      </nav>
    </div></footer>
    {/^[1-9]\d*$/.test(counter ?? '') && <>
      <Script src="https://mc.yandex.ru/metrika/tag.js" strategy="afterInteractive" />
      <Script id="metrika" strategy="afterInteractive">{`
        window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments) };
        window.ym.l = Date.now();
        window.ym(${counter}, 'init', { trackLinks: true });
      `}</Script>
    </>}
  </body></html>
}
