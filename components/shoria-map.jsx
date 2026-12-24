'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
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

export function ShoriaMap({ features }) {
  const panel = useRef(null)
  const map = useRef(null)
  const [library, setLibrary] = useState(null)
  const [section, setSection] = useState('')
  const [failed, setFailed] = useState(false)
  const visible = features.filter(feature => !section || feature.properties.section === section)

  useEffect(() => {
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
  }, [features])

  useEffect(() => {
    if (!library || !map.current) return
    const markers = features.filter(feature => !section || feature.properties.section === section).map(feature => {
      const { title, url, demo } = feature.properties
      const label = demo ? title + ' (пример)' : title
      const marker = document.createElement('button')
      marker.className = demo ? 'map-pin demo-pin' : 'map-pin'
      marker.type = 'button'
      marker.setAttribute('aria-label', label)
      marker.title = label
      const link = document.createElement('a')
      link.href = asset(url)
      link.textContent = label
      return new library.Marker({ element: marker }).setLngLat(feature.geometry.coordinates)
        .setPopup(new library.Popup({ offset: 16 }).setDOMContent(link)).addTo(map.current)
    })
    return () => markers.forEach(marker => marker.remove())
  }, [features, library, section])

  return <>
    <link rel="stylesheet" href={cdn + 'maplibre-gl.css'} />
    <label className="field">Тип объекта
      <select value={section} onChange={event => setSection(event.target.value)}>
        <option value="">Все точки</option>
        {Object.entries(sections).filter(([id]) => features.some(feature => feature.properties.section === id))
          .map(([id, title]) => <option value={id} key={id}>{title}</option>)}
      </select>
    </label>
    <div ref={panel} className="map-panel" hidden={failed} aria-label="Интерактивная карта" />
    {failed && <p role="status">Карта недоступна. Ниже можно открыть любую точку из списка.</p>}
    {!failed && !library && <p role="status">Загружается карта…</p>}
    <ul className="map-list">{visible.map(({ properties }) =>
      <li key={properties.url}><Link href={properties.url}>{properties.title}</Link>{properties.demo && ' · Пример'}</li>)}</ul>
    <p><a href={asset('/places.geojson')}>Скачать точки в GeoJSON</a></p>
  </>
}
