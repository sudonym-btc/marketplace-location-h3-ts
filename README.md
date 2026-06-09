# Marketplace Location H3

H3-backed marketplace location provider for NMDK.

The constructor accepts two upstream resolvers:

- `addressToCoordinates`: address string to `{ lat, lng }`
- `areaToPolygon`: area string to `GeoJSON.Polygon | GeoJSON.MultiPolygon`

This package owns `h3-js` and returns marketplace-ready `["g", cell]` tags.
