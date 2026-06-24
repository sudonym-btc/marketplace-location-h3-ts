# Marketplace Location H3

H3-backed marketplace location provider for NMDK.

## Docs

Package-owned docs live in [`docs`](docs/README.md) and are published at
<https://sudonym-btc.github.io/marketplace-location-h3-ts/>. Start with
[`docs/getting-started.md`](docs/getting-started.md) and regenerate the API
reference with:

```sh
npm run docs:api
```

The constructor accepts two upstream resolvers:

- `addressToCoordinates`: address string to `{ lat, lng }`
- `areaToPolygon`: area string to `GeoJSON.Polygon | GeoJSON.MultiPolygon`

This package owns `h3-js` and returns marketplace-ready `["g", cell]` tags.
