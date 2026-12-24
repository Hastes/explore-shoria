export const trailSource = 'https://www.dirsheregesh.ru/resort-objects/tours/eko-tropy-seregesa'
export const trailWidget = 'https://yandex.ru/map-widget/v1/?um=constructor%3A4006030409475d2d0a61dafb0d8b142812ac4922813ba5609023896daab0dd7c&source=constructor'

export function yandexMapUrl(path, center, zoom, points = []) {
  const url = new URL(path, 'https://yandex.ru')
  url.searchParams.set('ll', center.join(','))
  url.searchParams.set('z', String(zoom))
  if (points.length) url.searchParams.set('pt', points.map(point => point.join(',')).join('~'))
  return url.href
}
