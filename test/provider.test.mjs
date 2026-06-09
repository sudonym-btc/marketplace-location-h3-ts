import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { getResolution, isValidCell } from 'h3-js'
import {
  createH3LocationProvider,
  defaultAddressResolutions,
} from '../dist/index.js'

const square = {
  type: 'Polygon',
  coordinates: [[
    [-122.42, 37.77],
    [-122.40, 37.77],
    [-122.40, 37.79],
    [-122.42, 37.79],
    [-122.42, 37.77],
  ]],
}

describe('createH3LocationProvider', () => {
  test('builds an H3 hierarchy for an address coordinate', async () => {
    const provider = createH3LocationProvider({
      addressResolutions: [3, 5, 7],
      addressToCoordinates: async address => {
        assert.equal(address, '1 Market St, San Francisco')
        return { lat: 37.7936, lng: -122.3958 }
      },
      areaToPolygon: async () => square,
    })

    const tags = await provider.hierarchyForAddress('1 Market St, San Francisco')

    assert.deepEqual(tags.map(tag => tag[0]), ['g', 'g', 'g'])
    assert.deepEqual(tags.map(tag => getResolution(tag[1])), [3, 5, 7])
    assert.equal(tags.every(tag => isValidCell(tag[1])), true)
  })

  test('uses default address hierarchy resolutions', async () => {
    const provider = createH3LocationProvider({
      addressToCoordinates: async () => ({ lat: 37.7936, lng: -122.3958 }),
      areaToPolygon: async () => square,
    })

    const tags = await provider.hierarchyForAddress('San Francisco')

    assert.deepEqual(tags.map(tag => getResolution(tag[1])), [...defaultAddressResolutions])
  })

  test('covers a polygon with H3 g tags', async () => {
    const provider = createH3LocationProvider({
      areaResolution: 7,
      addressToCoordinates: async () => ({ lat: 37.7936, lng: -122.3958 }),
      areaToPolygon: async area => {
        assert.equal(area, 'San Francisco block')
        return square
      },
    })

    const tags = await provider.coverArea('San Francisco block')

    assert.equal(tags.length > 0, true)
    assert.equal(tags.every(tag => tag[0] === 'g'), true)
    assert.equal(tags.every(tag => isValidCell(tag[1])), true)
    assert.equal(tags.every(tag => getResolution(tag[1]) === 7), true)
  })

  test('enforces maxAreaCells before returning a cover', async () => {
    const provider = createH3LocationProvider({
      areaResolution: 9,
      maxAreaCells: 1,
      addressToCoordinates: async () => ({ lat: 37.7936, lng: -122.3958 }),
      areaToPolygon: async () => square,
    })

    await assert.rejects(
      provider.coverArea('too many cells'),
      /exceeding maxAreaCells/,
    )
  })
})
