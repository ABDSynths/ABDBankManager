/**
 * @file catalogAssetMirror.js
 * @brief Espeja los assets oficiales de marcas (SVG) y equipos (WebP) a CAS _covers/ de forma deduplicada.
 */

import { storeCoverBlob, storeCoverDataUrl } from "./originalsStore.js";

const enc = new TextEncoder();

function extFromResponse(res, url) {
  const ct = String(res?.headers?.get?.("content-type") || "").toLowerCase();
  if (ct.includes("svg")) return ".svg";
  if (ct.includes("png")) return ".png";
  if (ct.includes("jpeg") || ct.includes("jpg")) return ".jpg";
  if (ct.includes("webp")) return ".webp";
  const m = String(url || "")
    .split("?")[0]
    .match(/\.(svg|png|jpe?g|webp)$/i);
  if (!m) return ".webp";
  const raw = `.${m[1].toLowerCase()}`;
  return raw === ".jpeg" ? ".jpg" : raw;
}

async function storeUrlToCover(driver, url, fetchImpl) {
  const raw = String(url || "").trim();
  if (!raw) return null;
  if (/^data:image\/[^;]+;base64,/i.test(raw)) return storeCoverDataUrl(driver, raw);
  const svgUtf8 = raw.match(/^data:image\/svg\+xml;(?:charset=[^,]+,)?(?:utf8,)?(.*)$/i);
  if (svgUtf8) {
    let txt = svgUtf8[1];
    try {
      txt = decodeURIComponent(txt);
    } catch {
      /* keep raw */
    }
    return storeCoverBlob(driver, { bytes: enc.encode(txt), ext: ".svg" });
  }
  if (typeof fetchImpl !== "function") return null;
  try {
    const res = await fetchImpl(raw);
    if (!res?.ok) return null;
    const buf = await res.arrayBuffer();
    if (!buf?.byteLength) return null;
    return storeCoverBlob(driver, { bytes: new Uint8Array(buf), ext: extFromResponse(res, raw) });
  } catch {
    return null;
  }
}

export async function mirrorCatalogAssetsToCovers({
  driver,
  catalog = [],
  fetchImpl = globalThis.fetch,
  mirroredCache = null,
} = {}) {
  if (!driver || !Array.isArray(catalog) || !catalog.length) {
    return { mirroredCount: 0, skippedCount: 0, assets: [] };
  }
  const uniqueUrls = new Set();
  for (const m of catalog) {
    for (const u of [m?.modelCoverUrl, m?.brandLogoUrl, m?.brandLogoLightUrl]) {
      if (typeof u === "string" && u.trim()) uniqueUrls.add(u.trim());
    }
  }
  let mirroredCount = 0;
  let skippedCount = 0;
  const assets = [];
  for (const url of uniqueUrls) {
    if (mirroredCache?.has?.(url)) {
      skippedCount += 1;
      continue;
    }
    const stored = await storeUrlToCover(driver, url, fetchImpl);
    mirroredCache?.add?.(url);
    if (stored?.coverHash) {
      if (stored.existed) skippedCount += 1;
      else mirroredCount += 1;
      assets.push({ url, ...stored });
    }
  }
  return { mirroredCount, skippedCount, assets };
}
