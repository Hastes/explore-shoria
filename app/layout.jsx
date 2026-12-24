import Link from 'next/link'
import Script from 'next/script'
import { MobileNavigation } from '../components/navigation'
import { navigation } from '../lib/navigation'
import { origin, publicUrl } from '../lib/site'
import { metrikaId } from '../lib/analytics'
import './styles.css'

export const metadata = {
  metadataBase: new URL(origin),
  title: { default: 'Explore Shoria — путеводитель по Горной Шории', template: '%s — Explore Shoria' },
  description: 'Места, маршруты и идеи для путешествий по Горной Шории.',
  openGraph: { siteName: 'Explore Shoria', locale: 'ru_RU', images: [publicUrl('/images/shoria.webp')] },
}

export default function Layout({ children }) {
  const counter = metrikaId
  const website = {
    '@context': 'https://schema.org', '@type': 'WebSite',
    '@id': publicUrl('/') + '#website', name: 'Explore Shoria',
    url: publicUrl('/'), inLanguage: 'ru-RU', description: metadata.description,
  }
  return <html lang="ru"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, '\\u003c') }} />
    <header className="site-header"><div className="shell header-inner">
      <Link href="/" className="brand"><span className="brand-icon" aria-hidden="true">▲</span>Explore Shoria</Link>
      <nav className="desktop-nav" aria-label="Основная навигация">
        {navigation.map(([href, title]) => <Link href={href} key={href}>{title}</Link>)}
      </nav>
      <div className="header-actions">
        <Link href="/search/" aria-label="Поиск" title="Поиск">⌕</Link>
        <Link href="/favorites/" aria-label="Избранное" title="Избранное">♡</Link>
        <Link className="button header-plan" href="/trip-planner/">Спланировать поездку</Link>
      </div>
    </div></header>
    <main className="shell">{children}</main>
    <footer className="site-footer"><div className="shell footer-inner">
      <Link href="/" className="brand">Explore Shoria</Link>
      <nav aria-label="О проекте"><Link href="/about/">О проекте</Link><Link href="/contacts/">Контакты</Link><Link href="/map/">Карта региона</Link></nav>
    </div></footer>
    <MobileNavigation />
    {counter > 0 && <>
      <Script src={`https://mc.yandex.ru/metrika/tag.js?id=${counter}`} strategy="afterInteractive" />
      <Script id="metrika" strategy="afterInteractive">{`
        window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
        window.ym.l = Date.now();
        window.dataLayer = window.dataLayer || [];
        window.ym(${counter}, 'init', {
          ssr: true, webvisor: true, clickmap: true, ecommerce: "dataLayer",
          referrer: document.referrer, url: location.href, accurateTrackBounce: true, trackLinks: true
        });
        window.dispatchEvent(new Event('shoria:metrika'));
      `}</Script>
      <noscript><img src={`https://mc.yandex.ru/watch/${counter}`} className="metrika-pixel" alt="" /></noscript>
    </>}
  </body></html>
}
