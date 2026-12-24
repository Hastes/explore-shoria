'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import { attractionCategories } from '../lib/navigation'
import { asset, sections } from '../lib/site'

const cdn = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/'

function loadMapLibre() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl)
  let script = document.querySelector('#maplibre-script')
  if (!script) {
    script = document.createElement('script')
    script.id = 'maplibre-script'
    script.src = cdn + 'maplibre-gl.js'
  }
  return new Promise((resolve, reject) => {
    script.addEventListener('load', () => resolve(window.maplibregl), { once: true })
    script.addEventListener('error', () => {
      script.remove()
      reject(new Error('MapLibre'))
    }, { once: true })
    if (!script.isConnected) document.head.appendChild(script)
  })
}

export function ShoriaMap({ features, compact = false }) {
  const panel = useRef(null)
  const map = useRef(null)
  const [library, setLibrary] = useState(null)
  const [section, setSection] = useState('')
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(!compact)
  const categories = [...new Set(features.map(feature => feature.properties.category))]
  useEffect(() => {
    if (active || !panel.current) return
    if (!window.IntersectionObserver) { setActive(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setActive(true); observer.disconnect() }
    }, { rootMargin: '250px' })
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [active])
  const visible = features.filter(feature => !section || feature.properties.category === section)

  useEffect(() => {
    if (!active) return
    let cancelled = false
    loadMapLibre().then(gl => {
      if (cancelled) return
      const selected = new URLSearchParams(location.search).get('point')
      const focus = features.find(feature => feature.properties.url === selected)
      map.current = new gl.Map({
        container: panel.current,
        center: focus?.geometry.coordinates ?? [87.65, 53.0],
        zoom: focus ? 12 : 8,
        style: {
          version: 8,
          sources: { osm: {
            type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          } },
          layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
        },
      })
      map.current.addControl(new gl.NavigationControl(), 'top-right')
      map.current.addControl(new gl.GeolocateControl(), 'top-right')
      setLibrary(gl)
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => {
      cancelled = true
      map.current?.remove()
      map.current = null
    }
  }, [active, features])

  useEffect(() => {
    if (!library || !map.current) return
    const markers = features.filter(feature => !section || feature.properties.category === section).map(feature => {
      const { title, url, demo, image, description, section: itemSection } = feature.properties
      const label = demo ? title + ' (пример)' : title
      const marker = document.createElement('button')
      marker.className = demo ? 'map-pin demo-pin' : 'map-pin'
      marker.dataset.kind = itemSection
      marker.addEventListener('click', () => track('marker_click', { url }))
      marker.textContent = itemSection === 'accommodation' ? '⌂' : itemSection === 'places' ? '•' : '◆'
      marker.type = 'button'
      marker.setAttribute('aria-label', label)
      marker.title = label
      const link = document.createElement('a')
      link.href = asset(url)
      link.textContent = label
      const card = document.createElement('div')
      card.className = 'map-popup-card'
      if (image) {
        const photo = document.createElement('img')
        photo.src = asset(image)
        photo.alt = ''
        card.append(photo)
      }
      card.append(link)
      if (description) {
        const text = document.createElement('p')
        text.textContent = description
        card.append(text)
      }
      return new library.Marker({ element: marker }).setLngLat(feature.geometry.coordinates)
        .setPopup(new library.Popup({ offset: 16 }).setDOMContent(card)).addTo(map.current)
    })
    return () => markers.forEach(marker => marker.remove())
  }, [features, library, section])

  return <>
    <link rel="stylesheet" href={cdn + 'maplibre-gl.css'} />
    <label className="field">Тип объекта
      <select value={section} onChange={event => setSection(event.target.value)}>
        <option value="">Все точки</option>
        {categories.map(id => <option value={id} key={id}>{attractionCategories[id]?.[1] ?? sections[id] ?? id}</option>)}
      </select>
    </label>
    <div ref={panel} className={compact ? "map-panel map-compact" : "map-panel"} hidden={failed} aria-label="Интерактивная карта" />
    {failed && <p role="status">Карта недоступна. Ниже можно открыть любую точку из списка.</p>}
    {active && !failed && !library && <p role="status">Загружается карта…</p>}
    {compact ? <p className="collection-link"><Link href="/map/">Открыть все места →</Link></p> : <>
      <ul className="map-list">{visible.map(({ properties }) =>
        <li key={properties.url}><Link href={properties.url}>{properties.title}</Link>{properties.demo && ' · Пример'}</li>)}</ul>
      <p><a href={asset('/places.geojson')}>Скачать точки в GeoJSON</a></p>
    </>}
  </>
}
