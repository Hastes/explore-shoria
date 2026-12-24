'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import { attractionCategories } from '../lib/navigation'
import { asset, sections } from '../lib/site'
import { yandexMapUrl } from '../lib/yandex-maps'

const apiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_KEY
const regionCenter = [87.65, 53.0]
let apiRequest

function loadYandex() {
  if (apiRequest) return apiRequest
  apiRequest = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const url = new URL('https://api-maps.yandex.ru/2.1/')
    url.search = new URLSearchParams({ apikey: apiKey, lang: 'ru_RU', coordorder: 'longlat' })
    script.src = url.href
    script.async = true
    const timeout = setTimeout(() => reject(new Error('Yandex Maps API timeout')), 10000)
    script.onload = () => {
      if (!window.ymaps) { clearTimeout(timeout); reject(new Error('Yandex Maps API unavailable')); return }
      window.ymaps.ready(() => { clearTimeout(timeout); resolve(window.ymaps) })
    }
    script.onerror = () => { clearTimeout(timeout); reject(new Error('Yandex Maps API unavailable')) }
    document.head.append(script)
  })
  return apiRequest
}

function balloonContent({ title, url, image, description }) {
  const card = document.createElement('div')
  card.className = 'map-popup-card'
  if (image) {
    const photo = document.createElement('img')
    photo.src = asset(image)
    photo.alt = ''
    card.append(photo)
  }
  const link = document.createElement('a')
  link.href = asset(url)
  link.textContent = title
  card.append(link)
  const detail = document.createElement('p')
  detail.textContent = description
  if (description) card.append(detail)
  return card.outerHTML
}

export function ShoriaMap({ features, compact = false }) {
  const panel = useRef(null)
  const frame = useRef(null)
  const [engine, setEngine] = useState(null)
  const [failed, setFailed] = useState(false)
  const [category, setCategory] = useState('')
  const [point, setPoint] = useState('')
  const visible = features.filter(feature => !category || feature.properties.category === category)
  const categories = [...new Set(features.map(feature => feature.properties.category))]
  const focus = visible.find(feature => feature.properties.url === point)
  const center = focus?.geometry.coordinates ?? regionCenter
  const zoom = focus ? 13 : 8
  const points = focus ? [center] : visible.map(feature => feature.geometry.coordinates)
  const widgetUrl = yandexMapUrl('/map-widget/v1/', center, zoom, points)
  const externalUrl = yandexMapUrl('/maps/', center, zoom, points)

  useEffect(() => { setPoint(new URLSearchParams(location.search).get('point') ?? '') }, [])

  useEffect(() => {
    if (!apiKey) return
    let cancelled = false
    let map
    loadYandex().then(ymaps => {
      if (cancelled) return
      map = new ymaps.Map(panel.current, { center: regionCenter, zoom: 8, controls: ['zoomControl', 'typeSelector', 'geolocationControl'] })
      map.behaviors.disable('scrollZoom')
      setEngine({ map, ymaps })
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true; map?.destroy() }
  }, [])

  useEffect(() => {
    if (!engine) return
    const collection = new engine.ymaps.GeoObjectCollection()
    let selected
    for (const feature of features) {
      const props = feature.properties
      if (category && props.category !== category) continue
      const color = props.section === 'accommodation' ? 'blue' : props.section === 'places' ? 'orange' : 'darkGreen'
      const marker = new engine.ymaps.Placemark(feature.geometry.coordinates, {
        hintContent: props.title, balloonContent: balloonContent(props),
      }, { preset: `islands#${color}DotIcon` })
      marker.events.add('click', () => track('marker_click', { url: props.url }))
      collection.add(marker)
      if (props.url === point) selected = marker
    }
    engine.map.geoObjects.add(collection)
    if (selected) {
      engine.map.setCenter(selected.geometry.getCoordinates(), 13)
      selected.balloon.open()
    }
    return () => engine.map.geoObjects.remove(collection)
  }, [category, engine, features, point])

  const frameClass = compact ? 'map-panel map-compact' : 'map-panel'
  return <>
    <label className="field">Тип объекта
      <select value={category} onChange={event => { setCategory(event.target.value); setPoint('') }}>
        <option value="">Все точки</option>
        {categories.map(id => <option value={id} key={id}>{attractionCategories[id]?.[1] ?? sections[id] ?? id}</option>)}
      </select>
    </label>
    <div ref={frame}>
    {apiKey && !failed
      ? <div ref={panel} className={frameClass} aria-label="Интерактивная карта региона" />
      : <iframe className={frameClass + ' map-widget'} src={widgetUrl} title="Яндекс Карта Горной Шории" loading="lazy" allowFullScreen />}
    </div>
    <p className="collection-link"><a href={externalUrl}>Открыть в Яндекс Картах ↗</a></p>
    {compact ? <p className="collection-link"><Link href="/map/">Все места на карте →</Link></p> : <>
      <ul className="map-list">{visible.map(({ properties }) =>
        <li key={properties.url}><Link href={properties.url}>{properties.title}</Link>{properties.demo && ' · Пример'}
          {' '}<button className="map-point-link" type="button" aria-pressed={point === properties.url}
            onClick={() => { setPoint(properties.url); frame.current?.scrollIntoView({ block: 'center' }); track('marker_click', properties) }}>Показать на карте</button></li>)}</ul>
      <p><a href={asset('/places.geojson')}>Скачать точки в GeoJSON</a></p>
    </>}
  </>
}
