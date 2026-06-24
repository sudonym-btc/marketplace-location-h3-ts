# Getting started with Marketplace Location H3

`@sudonym-btc/marketplace-location-h3` implements an H3-backed marketplace
location provider. Callers supply upstream resolvers for address-to-coordinate
and area-to-polygon lookup; this package owns the H3 dependency and returns
marketplace-ready `["g", cell]` tags.

## Install

```sh
npm install @sudonym-btc/marketplace-location-h3
```

## Create a provider

```ts
import { createH3MarketplaceLocationProvider } from '@sudonym-btc/marketplace-location-h3'

const provider = createH3MarketplaceLocationProvider({
  async addressToCoordinates(address) {
    return geocode(address)
  },
  async areaToPolygon(area) {
    return lookupBoundary(area)
  },
})
```

## Generate location tags

```ts
const tags = await provider.tagsForListingLocation({
  address: 'San Salvador, El Salvador',
})
```

Read the generated [API reference](reference/README.md) for provider options,
input shapes, and exported helpers.
