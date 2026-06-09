import { cellToParent, compactCells, getResolution, isValidCell, latLngToCell, polygonToCells, } from 'h3-js';
import { gTags, } from '@sudonym-btc/marketplace-location-interface';
export const defaultAddressResolutions = [2, 4, 6, 8, 9];
export const defaultAreaResolution = 4;
export const defaultMaxAreaCells = 5000;
function assertResolution(resolution, label) {
    if (!Number.isInteger(resolution) || resolution < 0 || resolution > 15) {
        throw new Error(`${label} must be an H3 resolution from 0 to 15`);
    }
}
function normalizeResolutions(resolutions) {
    const values = resolutions ?? defaultAddressResolutions;
    if (values.length === 0)
        throw new Error('addressResolutions must include at least one H3 resolution');
    for (const resolution of values)
        assertResolution(resolution, 'addressResolutions');
    return [...new Set(values)].sort((a, b) => a - b);
}
function uniqueCells(cells) {
    return [...new Set(cells)];
}
function validCells(cells) {
    return uniqueCells(cells).filter(isValidCell);
}
function hierarchyTagsForPoint(lat, lng, resolutions) {
    const maxResolution = Math.max(...resolutions);
    const leaf = latLngToCell(lat, lng, maxResolution);
    const cells = resolutions.map(resolution => resolution === maxResolution ? leaf : cellToParent(leaf, resolution));
    return gTags(validCells(cells));
}
function coverPolygon(polygon, resolution) {
    return polygonToCells(polygon.coordinates, resolution, true);
}
function coverGeometry(geometry, resolution) {
    if (geometry.type === 'Polygon')
        return coverPolygon(geometry, resolution);
    return geometry.coordinates.flatMap(coordinates => coverPolygon({ type: 'Polygon', coordinates }, resolution));
}
function checkMaxCells(cells, maxAreaCells) {
    if (maxAreaCells < 1)
        throw new Error('maxAreaCells must be greater than 0');
    if (cells.length > maxAreaCells) {
        throw new Error(`Area H3 cover produced ${cells.length} cells, exceeding maxAreaCells ${maxAreaCells}`);
    }
}
function areaTagsForGeometry(geometry, resolution, compactArea, maxAreaCells) {
    const covered = validCells(coverGeometry(geometry, resolution));
    checkMaxCells(covered, maxAreaCells);
    const cells = compactArea ? validCells(compactCells(covered)) : covered;
    return gTags(cells.sort((a, b) => {
        const resolutionDelta = getResolution(a) - getResolution(b);
        return resolutionDelta === 0 ? a.localeCompare(b) : resolutionDelta;
    }));
}
export function createH3LocationProvider(options) {
    const addressResolutions = normalizeResolutions(options.addressResolutions);
    const areaResolution = options.areaResolution ?? defaultAreaResolution;
    assertResolution(areaResolution, 'areaResolution');
    const compactArea = options.compactArea ?? false;
    const maxAreaCells = options.maxAreaCells ?? defaultMaxAreaCells;
    return {
        async hierarchyForAddress(address) {
            const coordinates = await options.addressToCoordinates(address);
            return hierarchyTagsForPoint(coordinates.lat, coordinates.lng, addressResolutions);
        },
        async coverArea(area) {
            const geometry = await options.areaToPolygon(area);
            return areaTagsForGeometry(geometry, areaResolution, compactArea, maxAreaCells);
        },
    };
}
//# sourceMappingURL=index.js.map