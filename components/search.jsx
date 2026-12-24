'use client'

import { useEffect, useState } from 'react'
import { asset, base } from '../lib/site'

function normalize(text) {
  return text.toLocaleLowerCase('ru').replace(/ё/g, 'е')
}

function pagefindUrl(url) {
  const path = new URL(url, location.origin).pathname.replace(/\/index\.html$/, '/')
  return base && (path === base || path.startsWith(base + '/')) ? path : asset(path)
}

export function Search({ documents }) {
  const [query, setQuery] = useState('')
  const [engine, setEngine] = useState(null)
  const [indexed, setIndexed] = useState(null)
  const term = query.trim()
  const words = normalize(term).split(/\s+/)
  const fallback = term ? documents.filter(document => words.every(word => normalize(document.text).includes(word))) : []
  const results = indexed?.term === term ? indexed.items : fallback

  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get('q') ?? '')
    const path = asset('/pagefind/pagefind.js')
    import(/* webpackIgnore: true */ path).then(module => {
      module.options({ baseUrl: base + '/' })
      setEngine(module)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!engine || !term) return
    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const { results } = await engine.search(term)
        const found = await Promise.all(results.slice(0, 25).map(result => result.data()))
        const documentsByUrl = new Map(documents.map(document => [asset(document.url), document]))
        const items = found.map(item => documentsByUrl.get(pagefindUrl(item.url))).filter(Boolean)
        if (!cancelled && items.length) setIndexed({ term, items })
      } catch {
        // The build-time document index remains available.
      }
    }, 140)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [documents, engine, term])

  return <>
    <label className="field">Место, маршрут или тема
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    <p className="muted" role="status">{term && (results.length ? `Найдено: ${results.length}` : 'Ничего не найдено.')}</p>
    <ul className="search-results">{results.map(result => <li key={result.url}>
      <a href={asset(result.url)}>{result.title}</a><p>{result.description}</p>
    </li>)}</ul>
  </>
}
