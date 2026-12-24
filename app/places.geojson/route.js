import { geojson } from '../../lib/catalog'

export const dynamic = 'force-static'

export function GET() {
  return Response.json(geojson, { headers: { 'Content-Type': 'application/geo+json' } })
}
