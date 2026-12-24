'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { navigation } from '../lib/navigation'

export function MobileNavigation() {
  const menu = useRef(null)
  const pathname = usePathname()
  useEffect(() => { if (menu.current) menu.current.open = false }, [pathname])
  return <nav className="mobile-nav" aria-label="Мобильная навигация">
    {[['/', '⌂', 'Главная'], ['/map/', '◎', 'Карта'], ['/routes/', '↗', 'Маршруты'], ['/favorites/', '♡', 'Избранное']].map(([href, icon, title]) =>
      <Link href={href} key={href} aria-current={pathname === href ? 'page' : undefined}>
        <span aria-hidden="true">{icon}</span>{title}
      </Link>
    )}
    <details ref={menu}><summary><span aria-hidden="true">☰</span>Меню</summary>
      <div className="mobile-menu">
        {[...navigation, ['/search/', 'Поиск'], ['/trip-planner/', 'Спланировать поездку']].map(([href, title]) =>
          <Link href={href} key={href} onClick={() => { menu.current.open = false }}>{title}</Link>)}
      </div>
    </details>
  </nav>
}
