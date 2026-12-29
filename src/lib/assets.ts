type AssetPointer = {
  url: string;
};

const assetOrigin = import.meta.env["VITE_ASSET_ORIGIN"];

/** Resolves a CDN asset pointer (src/assets/*.asset.json) to the URL the browser loads. */
export function getAssetUrl(asset: AssetPointer): string {
  return assetOrigin ? new URL(asset.url, assetOrigin).toString() : asset.url;
}
