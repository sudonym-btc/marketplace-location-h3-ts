import { type AddressToCoordinates, type AreaToPolygon, type MarketplaceLocationProvider } from '@sudonym-btc/marketplace-location-interface';
export type H3Resolution = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
export type H3LocationProviderOptions = {
    addressToCoordinates: AddressToCoordinates;
    areaToPolygon: AreaToPolygon;
    addressResolutions?: H3Resolution[];
    areaResolution?: H3Resolution;
    compactArea?: boolean;
    maxAreaCells?: number;
};
export declare const defaultAddressResolutions: readonly H3Resolution[];
export declare const defaultAreaResolution: H3Resolution;
export declare const defaultMaxAreaCells = 5000;
export declare function createH3LocationProvider(options: H3LocationProviderOptions): MarketplaceLocationProvider;
//# sourceMappingURL=index.d.ts.map