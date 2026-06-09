import {
  cellToParent,
  compactCells,
  getResolution,
  isValidCell,
  latLngToCell,
  polygonToCells,
} from 'h3-js'
import {
  gTags,
  type AddressToCoordinates,
  type AreaToPolygon,
  type GeoJSON,
  type MarketplaceLocationGTag,
  type MarketplaceLocationProvider,
} from '@sudonym-btc/marketplace-location-interface'

export type H3Resolution = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15

export type H3LocationProviderOptions = {
  addressToCoordinates: AddressToCoordinates
  areaToPolygon: AreaToPolygon
  addressResolutions?: H3Resolution[]
  areaResolution?: H3Resolution
  compactArea?: boolean
  maxAreaCells?: number
}

export const defaultAddressResolutions: readonly H3Resolution[] = [2, 4, 6, 8, 9]

export const defaultAreaResolution: H3Resolution = 4

export const defaultMaxAreaCells = 5000

function assertResolution(resolution: number, label: string): asserts resolution is H3Resolution {
  if (!Number.isInteger(resolution) || resolution < 0 || resolution > 15) {
    throw new Error(`${label} must be an H3 resolution from 0 to 15`)
  }
}

function normalizeResolutions(resolutions: readonly H3Resolution[] | undefined): H3Resolution[] {
  const values = resolutions ?? defaultAddressResolutions
  if (values.length === 0) throw new Error('addressResolutions must include at least one H3 resolution')
  for (const resolution of values) assertResolution(resolution, 'addressResolutions')
  return [...new Set(values)].sort((a, b) => a - b)
}

function uniqueCells(cells: Iterable<string>): string[] {
  return [...new Set(cells)]
}

function validCells(cells: Iterable<string>): string[] {
  return uniqueCells(cells).filter(isValidCell)
}

function hierarchyTagsForPoint(lat: number, lng: number, resolutions: readonly H3Resolution[]): MarketplaceLocationGTag[] {
  const maxResolution = Math.max(...resolutions)
  const leaf = latLngToCell(lat, lng, maxResolution)
  const cells = resolutions.map(resolution =>
    resolution === maxResolution ? leaf : cellToParent(leaf, resolution),
  )
  return gTags(validCells(cells))
}

function coverPolygon(polygon: GeoJSON.Polygon, resolution: H3Resolution): string[] {
  return polygonToCells(polygon.coordinates, resolution, true)
}

function coverGeometry(geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon, resolution: H3Resolution): string[] {
  if (geometry.type === 'Polygon') return coverPolygon(geometry, resolution)
  return geometry.coordinates.flatMap(coordinates => coverPolygon({ type: 'Polygon', coordinates }, resolution))
}

function checkMaxCells(cells: readonly string[], maxAreaCells: number): void {
  if (maxAreaCells < 1) throw new Error('maxAreaCells must be greater than 0')
  if (cells.length > maxAreaCells) {
    throw new Error(`Area H3 cover produced ${cells.length} cells, exceeding maxAreaCells ${maxAreaCells}`)
  }
}

function areaTagsForGeometry(
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon,
  resolution: H3Resolution,
  compactArea: boolean,
  maxAreaCells: number,
): MarketplaceLocationGTag[] {
  const covered = validCells(coverGeometry(geometry, resolution))
  checkMaxCells(covered, maxAreaCells)
  const cells = compactArea ? validCells(compactCells(covered)) : covered
  return gTags(cells.sort((a, b) => {
    const resolutionDelta = getResolution(a) - getResolution(b)
    return resolutionDelta === 0 ? a.localeCompare(b) : resolutionDelta
  }))
}

export function createH3LocationProvider(options: H3LocationProviderOptions): MarketplaceLocationProvider {
  const addressResolutions = normalizeResolutions(options.addressResolutions)
  const areaResolution = options.areaResolution ?? defaultAreaResolution
  assertResolution(areaResolution, 'areaResolution')
  const compactArea = options.compactArea ?? false
  const maxAreaCells = options.maxAreaCells ?? defaultMaxAreaCells

  return {
    async hierarchyForAddress(address: string): Promise<MarketplaceLocationGTag[]> {
      const coordinates = await options.addressToCoordinates(address)
      return hierarchyTagsForPoint(coordinates.lat, coordinates.lng, addressResolutions)
    },
    async coverArea(area: string): Promise<MarketplaceLocationGTag[]> {
      const geometry = await options.areaToPolygon(area)
      return areaTagsForGeometry(geometry, areaResolution, compactArea, maxAreaCells)
    },
  }
}
