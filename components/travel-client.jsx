'use client'

import { SeasonLabel, SeasonTags } from './season-tags'
import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { sections, asset } from '../lib/site'
import { track } from '../lib/analytics'
import { stayFilters, tripFields } from '../lib/navigation'

const empty = '[]'

export function useSaved(list) {
  const key = 'explore-shoria:' + list
  const getSnapshot = () => {
    try { return localStorage.getItem(key) ?? empty }
    catch { return empty }
  }
  const subscribe = callback => {
    window.addEventListener('storage', callback)
    window.addEventListener(key, callback)
    return () => {
      window.removeEventListener('storage', callback)
      window.removeEventListener(key, callback)
    }
  }
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => empty)
  let items
  try { const data = JSON.parse(snapshot); items = Array.isArray(data) ? data.filter(item => item && typeof item.url === 'string' && item.url.startsWith('/') && !item.url.startsWith('//')) : [] }
  catch { items = [] }
  function toggle(entry) {
    try {
      const current = JSON.parse(getSnapshot())
      const existing = Array.isArray(current) ? current.filter(item => item?.url) : []
      const hasEntry = existing.some(item => item.url === entry.url)
      localStorage.setItem(key, JSON.stringify(hasEntry ? existing.filter(item => item.url !== entry.url) : [...existing, entry]))
      window.dispatchEvent(new Event(key))
      return !hasEntry
    } catch { return false }
  }
  return [items, toggle]
}

export function ViewEvent({ event, url }) {
  useEffect(() => { if (event) track(event, { url }) }, [event, url])
  return null
}

export function TrackedLink({ event, url, children, ...props }) {
  return <a {...props} onClick={() => track(event, { url })}>{children}</a>
}

export function SaveButton({ item, list = 'favorites', compact = false, onMap = false }) {
  const [items, toggle] = useSaved(list)
  const saved = items.some(entry => entry.url === item.url)
  const label = onMap ? (saved ? '♥ Убрать с моей карты' : '♡ Добавить на мою карту')
    : list === 'trip' ? (saved ? 'В поездке' : 'В поездку') : (saved ? 'В избранном' : 'Сохранить')
  return <button type="button" className={compact ? 'save-button compact' : 'save-button'} aria-pressed={saved}
    aria-label={label + ' — ' + item.title} onClick={() => {
      if (toggle(item) && list === 'favorites') {
        track('favorite_add', item)
        if (item.section === 'routes') track('route_save', item)
      }
    }}>{compact ? (saved ? '♥' : '♡') : label}</button>
}

export function ShareButton() {
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState('')
  return <>
    <button className="save-button" type="button" onClick={async () => {
      try {
        if (navigator.share) await navigator.share({ title: document.title, url: location.href })
        else { await navigator.clipboard.writeText(location.href); setCopied(true) }
      } catch (error) {
        if (error.name !== 'AbortError') setFallback(location.href)
      }
    }}>{copied ? 'Ссылка скопирована' : 'Поделиться'}</button>
    {fallback && <input aria-label="Ссылка на страницу" readOnly value={fallback} onFocus={event => event.target.select()} />}
  </>
}

export function SavedList({ list }) {
  const [items, toggle] = useSaved(list)
  return items.length ? <ul className="saved-list">{items.map(item => <li key={item.url}>
    <Link href={item.url}>{item.title}</Link>
    <button type="button" className="save-button" onClick={() => toggle(item)} aria-label={'Удалить ' + item.title}>Удалить</button>
  </li>)}</ul> : <p className="muted">Список пока пуст. Откройте <Link href="/explore/">каталог мест</Link> и сохраните то, что хотите посетить.</p>
}

function ResultCards({ items }) {
  return <div className="cards">{items.map(item => <article className="card visual-card" key={item.url}>
    {item.image && <img className="card-cover" src={asset(item.image)} alt={item.imageAlt ?? ''} loading="lazy" />}
    <div className="card-body">
      <p className="eyebrow">{sections[item.section]}</p>
      <h3><Link href={item.url}>{item.title}</Link></h3><SeasonTags item={item} /><p>{item.description}</p>
      <div className="actions"><SaveButton item={{ url: item.url, title: item.title, section: item.section }} list="trip" /></div>
    </div>
  </article>)}</div>
}

export function TripPicker({ items, preview = false }) {
  const [selected, setSelected] = useState({})
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setSelected(Object.fromEntries(Object.entries(tripFields).flatMap(([key, [, labels]]) => {
      const value = params.get(key)
      return value && Object.hasOwn(labels, value) ? [[key, value]] : []
    })))
  }, [])
  const filters = Object.entries(selected).filter(([, value]) => value)
  const ranked = items.filter(item => filters.every(([key, value]) => {
    if (item.travel[key]?.includes(value)) return true
    return (key === 'origin' && !item.travel.origin) || (key === 'transport' && !item.travel.transport)
  }))
  const shown = preview ? ranked.slice(0, 3) : ranked
  return <>
    <div className="picker-grid">
      {Object.entries(tripFields).filter(([key]) => !preview || key !== 'transport').map(([key, [title, options]]) =>
        <label className="field" key={key}>{title}
          <select value={selected[key] ?? ''} onChange={event => setSelected({ ...selected, [key]: event.target.value })}>
            <option value="">Любой вариант</option>
            {Object.entries(options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      )}
    </div>
    {shown.length ? <ResultCards items={shown} /> : <p role="status">Для этой комбинации пока нет подборки. Попробуйте изменить один из параметров.</p>}
    {preview && <p className="collection-link"><Link href={'/trip-planner/?' + new URLSearchParams(filters)}>Открыть подбор поездки →</Link></p>}
  </>
}

export function SeasonalCatalog({ items, amenities = false }) {
  const [season, setSeason] = useState('')
  const options = ['summer', 'winter', 'spring', 'autumn'].filter(id =>
    items.some(item => item.seasons?.includes(id)))
  const [filters, setFilters] = useState([])
  const shown = items.filter(item => (!season || item.seasons?.includes(season)) && filters.every(value => item.features?.includes(value)))
  return <>
    <div className="filter-chips season-filter" role="group" aria-label="Сезон отдыха">
      {['', ...options].map(id => <button key={id} type="button" aria-pressed={season === id}
        onClick={() => setSeason(id)}>{id ? <SeasonLabel season={id} /> : 'Все сезоны'}</button>)}
    </div>
    {amenities && <div className="chips filter-chips" role="group" aria-label="Удобства">
      {Object.entries(stayFilters).filter(([value]) => items.some(item => item.features?.includes(value))).map(([id, label]) =>
        <button key={id} type="button" aria-pressed={filters.includes(id)}
          onClick={() => setFilters(filters.includes(id) ? filters.filter(value => value !== id) : [...filters, id])}>{label}</button>)}
    </div>}
    {shown.length ? <ResultCards items={shown} /> : <p role="status">По выбранным условиям ничего нет.{' '}
      <button className="save-button" onClick={() => { setFilters([]); setSeason('') }}>Сбросить фильтры</button></p>}
  </>
}
