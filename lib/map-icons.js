// White line drawings in a 24 × 24 grid, shared by filters and Yandex placemarks.
const drawings = {
  places: ['#aa492e', 'M2 21h20M4 21V10l5-4 5 4v11M8 21v-6h2v6M14 12l6-4v13M17 15v1M9 6V2h5v2H9'],
  accommodation: ['#683d86', 'M3 19V5m0 11h18v3m0-3v-4q0-3-3-3h-6v7M3 13h9M6 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0'],
  mountain: ['#225844', 'M2 20 11 4l5 9 2-4 5 11ZM7 11l3 2 2-2 3 2'],
  lake: ['#006899', 'M3 11l5-7 4 6 4-5 5 6M2 15q3-2 5 0t5 0 5 0 5 0M6 19h12'],
  river: ['#175fa8', 'M6 3q16 4 3 8t1 10M13 3q16 5 2 10t2 8'],
  waterfall: ['#007682', 'M2 4h10q6 0 6 6v6M2 8h4v8m4-8v6m4-5v7M2 20q3-3 5-1t5 0 5 0 5 0'],
  museum: ['#854223', 'M2 9l10-6 10 6ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18'],
  monument: ['#895815', 'M3 21h18M6 21v-4h12v4M9 17l1-12 2-3 2 3 1 12Z'],
  cave: ['#554351', 'M2 20 5 8l7-5 7 5 3 12h-6l-1-6-3-3-3 3-1 6Z'],
  rock: ['#635848', 'M2 20 6 7l5-3 3 6 4-2 4 12ZM9 20l5-10 2 10'],
  viewpoint: ['#455196', 'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  default: ['#274a39', 'M12 2 15 9l7 3-7 3-3 7-3-7-7-3 7-3Z'],
}

export function markerIcon(category) {
  const [color, path] = drawings[category] ?? drawings.default
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
    <circle cx="22" cy="23" r="20" fill="#102821" opacity=".22"/>
    <circle cx="22" cy="21" r="18" fill="${color}" stroke="white" stroke-width="2.5"/>
    <path transform="translate(10 9)" d="${path}" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
