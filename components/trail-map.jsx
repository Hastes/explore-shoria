import { trailSource, trailWidget } from '../lib/yandex-maps'

export function TrailMap() {
  return <section className="collection" aria-labelledby="trails-map-heading">
    <div className="section-heading"><h2 id="trails-map-heading">Официальная карта экотроп Шерегеша</h2></div>
    <iframe className="map-panel map-widget" title="Карта экотроп от дирекции Шерегеша" src={trailWidget} loading="lazy" allowFullScreen />
    <p className="source"><a href={trailSource}>Описание и схема маршрутов на сайте дирекции курорта</a></p>
  </section>
}
