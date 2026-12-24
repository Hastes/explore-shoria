'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SaveButton, useSaved } from './travel-client'
import { SeasonTags } from './season-tags'
import { markerIcon } from '../lib/map-icons'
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

function categoryName(id) {
  return attractionCategories[id]?.[1] ?? sections[id] ?? id
}

function PointDialog({ feature, dismiss }) {
  const dialog = useRef(null)
  const { title, description, image, category, url, demo } = feature.properties
  const coordinates = feature.geometry.coordinates
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} className="point-dialog" aria-label={title}
    onCancel={dismiss} onClick={event => { if (event.target === dialog.current) dismiss() }}>
    <article>
      <button className="point-close" type="button" aria-label="Закрыть" onClick={dismiss}>×</button>
      {image && <img className="point-photo" src={asset(image)} alt="" />}
      <div className="point-info">
        <div className="point-type"><img src={markerIcon(category)} width="32" height="32" alt="" />
          {categoryName(category)}{demo && ' · Пример'}</div>
        <h2>{title}</h2>
        <SeasonTags item={feature.properties} />
        {description && <p>{description}</p>}
      </div>
      <div className="point-actions">
        {!demo && <SaveButton onMap item={{ title, url, section: feature.properties.section }} />}
        <Link className="button" href={url}>Подробнее</Link>
        {!demo && <a className="save-button" href={yandexMapUrl('/maps/', coordinates, 16, [coordinates])}
          onClick={() => track('navigation_open', feature.properties)}>Яндекс Карты ↗</a>}
      </div>
    </article>
  </dialog>
}

export function ShoriaMap({ features, compact = false }) {
  const [detail, setDetail] = useState(null)
  const panel = useRef(null)
  const frame = useRef(null)
  const [engine, setEngine] = useState(null)
  const [failed, setFailed] = useState(false)
  const [category, setCategory] = useState('')
  const [point, setPoint] = useState('')
  const [favorites] = useSaved('favorites')
  const savedUrls = new Set(favorites.map(item => item.url))
  const saved = features.filter(feature => savedUrls.has(feature.properties.url))
  const mine = category === 'saved'
  const visible = mine ? saved : features.filter(feature => !category || feature.properties.category === category)
  const markerKey = JSON.stringify(visible.map(feature => feature.properties.url))
  const markers = useMemo(() => {
    const urls = new Set(JSON.parse(markerKey))
    return features.filter(feature => urls.has(feature.properties.url))
  }, [features, markerKey])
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
    for (const feature of markers) {
      const props = feature.properties
      const marker = new engine.ymaps.Placemark(feature.geometry.coordinates, {
        hintContent: props.title,
      }, {
        iconLayout: 'default#image', iconImageHref: markerIcon(props.category),
        iconImageSize: [44, 44], iconImageOffset: [-22, -22],
        iconShape: { type: 'Circle', coordinates: [0, 0], radius: 22 },
        openBalloonOnClick: false,
      })
      marker.events.add('click', () => {
        setDetail(feature)
        track('marker_click', props)
      })
      collection.add(marker)
      if (props.url === point) selected = marker
    }
    engine.map.geoObjects.add(collection)
    if (selected) {
      engine.map.setCenter(selected.geometry.getCoordinates(), 13)
    } else if (mine && markers.length === 1) {
      engine.map.setCenter(markers[0].geometry.coordinates, 13)
    } else if (markers.length) {
      engine.map.setBounds(collection.getBounds(), { checkZoomRange: true, zoomMargin: 38 })
    }
    return () => engine.map.geoObjects.remove(collection)
  }, [engine, markers, mine, point])

  const frameClass = compact ? 'map-panel map-compact' : 'map-panel'
  return <>
    <div className="filter-chips map-types" role="group" aria-label="Тип объекта">
      {['', 'saved', ...categories].map(id => <button type="button" key={id} aria-pressed={category === id}
        onClick={() => { setCategory(id); setPoint('') }}>
        {id && id !== 'saved' && <img src={markerIcon(id)} width="30" height="30" alt="" />}
        {id === 'saved' ? '♥ Мои места · ' + saved.length : id ? categoryName(id) : 'Все точки'}
      </button>)}
    </div>
    {mine && <p className="map-note" role="status">{saved.length
      ? 'На карте показаны места из избранного в этом браузере.'
      : 'Пока нет сохранённых точек. Выберите «Все точки», откройте место и нажмите «Добавить на мою карту».'}</p>}
    {detail && <PointDialog feature={detail} dismiss={() => setDetail(null)} />}
    <div ref={frame}>
    {apiKey && !failed
      ? <div ref={panel} className={frameClass} aria-label="Интерактивная карта региона" />
      : <iframe className={frameClass + ' map-widget'} src={widgetUrl} title="Яндекс Карта Горной Шории" loading="lazy" allowFullScreen />}
    </div>
    <p className="collection-link"><a href={externalUrl}>Открыть в Яндекс Картах ↗</a></p>
    {compact ? <p className="collection-link"><Link href="/map/">Все места на карте →</Link></p> : <>
      <ul className="map-list">{visible.map(feature => {
        const { properties } = feature
        return (
        <li key={properties.url}><Link href={properties.url}>{properties.title}</Link>{properties.demo && ' · Пример'}
          {' '}<button className="map-point-link" type="button" aria-pressed={point === properties.url}
            onClick={() => { setDetail(feature); setPoint(properties.url); frame.current?.scrollIntoView({ block: 'center' }); track('marker_click', properties) }}>Показать на карте</button></li>)})}</ul>
      <p><a href={asset('/places.geojson')}>Скачать точки в GeoJSON</a></p>
    </>}
  </>
}
