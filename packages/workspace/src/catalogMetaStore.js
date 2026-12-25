/**
 * @file catalogMetaStore.js
 * @brief Persistencia en workspace de Marcas (brand.json) y Equipos (model.json) con imágenes en CAS _covers/.
 */

import { sanitizeFolderName, slugifySegment } from "./bankClassifier.js";
import { readCoverDataUrl, storeCoverBlob } from "./originalsStore.js";
import { base64ToBytes } from "./zipStoreCodec.js";

const CATALOG_INDEX_PATH = "_meta/catalog.user.json";
const EXT_MAP = { webp: ".webp", png: ".png", jpg: ".jpg", jpeg: ".jpg", "svg+xml": ".svg" };
const SPEC_KEYS = ["year", "type", "synthesis", "polyphony", "keyboard", "midi", "notes"];

const normalizeCatalogKey = (v) =>
  String(v || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export function normalizeSysexHeader(raw) {
  const tokens = String(raw || "").match(/[0-9a-f]{2}/gi);
  if (!tokens?.length) return "";
  const clean = tokens.map((t) => t.toUpperCase());
  if (clean[0] === "F0") clean.shift();
  if (clean.length && clean[clean.length - 1] === "F7") clean.pop();
  return clean.join(" ");
}

function cleanLinks(links) {
  if (!links || typeof links !== "object") return null;
  const out = Object.fromEntries(Object.entries(links).filter(([, u]) => String(u || "").trim()));
  return Object.keys(out).length ? out : null;
}

function cleanHardwareSpecs(specs, base = null) {
  const out = base ? { ...base } : {};
  if (!specs || typeof specs !== "object") return out;
  for (const k of SPEC_KEYS) {
    const val = specs[k];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      out[k] = typeof val === "number" ? val : String(val).trim();
    }
  }
  const manual = String(specs.manualUrl ?? specs.links?.manual ?? "").trim();
  const nextLinks = cleanLinks({ ...(base?.links || {}), ...(specs.links || {}), ...(manual ? { manual } : {}) });
  if (nextLinks) out.links = nextLinks;
  return out;
}

function dataUrlToAsset(dataUrl) {
  const raw = String(dataUrl || "");
  const m = raw.match(/^data:image\/(webp|png|jpe?g|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (m) return { ext: EXT_MAP[m[1].toLowerCase()] || ".webp", bytes: base64ToBytes(m[2]) };
  const svgUtf8 = raw.match(/^data:image\/svg\+xml;(?:charset=[^,]+,)?utf8,(.*)$/i);
  if (svgUtf8) return { ext: ".svg", bytes: new TextEncoder().encode(decodeURIComponent(svgUtf8[1])) };
  return null;
}

async function readJsonSafe(driver, relPath) {
  try {
    const res = await driver.readFile(relPath, "utf8");
    return res?.ok && res.content ? JSON.parse(res.content) : null;
  } catch {
    return null;
  }
}

async function registerCatalogPath(driver, kind, relPath) {
  const idx = (await readJsonSafe(driver, CATALOG_INDEX_PATH)) || { schemaVersion: 1, brands: [], models: [] };
  const list = Array.isArray(idx[kind]) ? idx[kind] : [];
  if (!list.includes(relPath)) {
    list.push(relPath);
    idx[kind] = list;
    await driver.writeFileAtomic(CATALOG_INDEX_PATH, JSON.stringify(idx, null, 2), "utf8");
  }
}

async function resolveAssetUpdate(driver, dataUrl, prevHash, prevExt) {
  if (dataUrl === "") return { hash: "", ext: "" };
  const parsed = dataUrlToAsset(dataUrl);
  if (parsed) {
    const stored = await storeCoverBlob(driver, parsed);
    return { hash: stored.coverHash, ext: stored.ext };
  }
  return { hash: prevHash || "", ext: prevExt || ".webp" };
}

export async function saveBrandMeta({ driver, brand, logoDataUrl, logoLightDataUrl, notes = "" }) {
  if (!driver || !brand) throw new Error("driver and brand are required");
  const brandName = sanitizeFolderName(brand);
  const relPath = `${brandName}/brand.json`;
  const prev = (await readJsonSafe(driver, relPath)) || {};
  const dark = await resolveAssetUpdate(driver, logoDataUrl, prev.logoHash, prev.logoExt);
  const light = await resolveAssetUpdate(driver, logoLightDataUrl, prev.logoLightHash, prev.logoLightExt);
  const now = new Date().toISOString();
  const meta = {
    schemaVersion: 1,
    brand: brandName,
    ...(dark.hash ? { logoHash: dark.hash, logoExt: dark.ext } : {}),
    ...(light.hash ? { logoLightHash: light.hash, logoLightExt: light.ext } : {}),
    notes: notes ?? prev.notes ?? "",
    createdAt: prev.createdAt || now,
    updatedAt: now,
  };
  await driver.writeFileAtomic(relPath, JSON.stringify(meta, null, 2), "utf8");
  await registerCatalogPath(driver, "brands", relPath);
  return { ok: true, relPath, meta };
}

export async function saveModelMeta({
  driver,
  brand,
  modelId = "",
  modelName,
  coverDataUrl,
  banksCount,
  programsPerBank,
  bankCapacity = 0,
  sysexHeader,
  hardwareSpecs,
  compatibleModels = [],
  custom = false,
  notes = "",
}) {
  if (!driver || !brand || !modelName) throw new Error("driver, brand and modelName are required");
  const brandName = sanitizeFolderName(brand);
  const cleanModel = sanitizeFolderName(modelName);
  const relPath = `${brandName}/${cleanModel}/model.json`;
  const prev = (await readJsonSafe(driver, relPath)) || {};
  const effectiveId = modelId || prev.modelId || `custom-${slugifySegment(brandName)}-${slugifySegment(cleanModel)}`;
  const cov = await resolveAssetUpdate(driver, coverDataUrl, prev.coverHash, prev.coverExt);
  const isCustom = Boolean(custom || prev.custom || effectiveId.startsWith("custom-"));
  const perBank =
    Number(programsPerBank || bankCapacity) > 0
      ? Number(programsPerBank || bankCapacity)
      : Number(prev.programsPerBank || prev.bankCapacity) || 0;
  const bCount = Number(banksCount) > 0 ? Number(banksCount) : Number(prev.banksCount) || 0;
  const hdr = sysexHeader !== undefined ? normalizeSysexHeader(sysexHeader) : prev.sysexHeader || "";
  const specs =
    hardwareSpecs !== undefined ? cleanHardwareSpecs(hardwareSpecs) : cleanHardwareSpecs(prev.hardwareSpecs);
  const now = new Date().toISOString();
  const meta = {
    schemaVersion: 1,
    modelId: effectiveId,
    brand: brandName,
    modelName: cleanModel,
    custom: isCustom,
    ...(bCount ? { banksCount: bCount } : {}),
    ...(perBank ? { programsPerBank: perBank, bankCapacity: perBank } : {}),
    ...(hdr ? { sysexHeader: hdr } : {}),
    ...(Object.keys(specs).length ? { hardwareSpecs: specs } : {}),
    compatibleModels: Array.isArray(compatibleModels) ? compatibleModels : prev.compatibleModels || [],
    ...(cov.hash ? { coverHash: cov.hash, coverExt: cov.ext } : {}),
    notes: notes ?? prev.notes ?? "",
    createdAt: prev.createdAt || now,
    updatedAt: now,
  };
  await driver.writeFileAtomic(relPath, JSON.stringify(meta, null, 2), "utf8");
  await registerCatalogPath(driver, "models", relPath);
  return { ok: true, relPath, meta };
}

export async function loadWorkspaceCatalogOverrides({ driver, baseCatalog = [] } = {}) {
  const catalog = baseCatalog.map((m) => ({ ...m }));
  if (!driver) return { catalog, customBrands: [] };
  const idx = await readJsonSafe(driver, CATALOG_INDEX_PATH);
  if (!idx) return { catalog, customBrands: [] };

  const brandMap = new Map();
  for (const rel of idx.brands || []) {
    const meta = await readJsonSafe(driver, rel);
    if (!meta?.brand) continue;
    const brandLogoUrl = meta.logoHash
      ? await readCoverDataUrl(driver, { coverHash: meta.logoHash, ext: meta.logoExt || ".webp" })
      : "";
    const brandLogoLightUrl = meta.logoLightHash
      ? await readCoverDataUrl(driver, { coverHash: meta.logoLightHash, ext: meta.logoLightExt || ".webp" })
      : "";
    brandMap.set(meta.brand.toLowerCase(), {
      ...meta,
      brandLogoUrl: brandLogoUrl || "",
      brandLogoLightUrl: brandLogoLightUrl || "",
    });
  }

  for (const m of catalog) {
    const bOv = brandMap.get(String(m.brand || "").toLowerCase());
    if (bOv) {
      if (bOv.brandLogoUrl) m.brandLogoUrl = bOv.brandLogoUrl;
      if (bOv.brandLogoLightUrl) m.brandLogoLightUrl = bOv.brandLogoLightUrl;
    }
  }

  for (const rel of idx.models || []) {
    const meta = await readJsonSafe(driver, rel);
    if (!meta?.modelId) continue;
    const coverUrl = meta.coverHash
      ? await readCoverDataUrl(driver, { coverHash: meta.coverHash, ext: meta.coverExt || ".webp" })
      : "";
    const bOv = brandMap.get(String(meta.brand || "").toLowerCase());
    let hit = catalog.find((m) => String(m.modelId || "").toLowerCase() === String(meta.modelId).toLowerCase());
    if (!hit && meta.custom) {
      const bKey = normalizeCatalogKey(meta.brand);
      const mKey = normalizeCatalogKey(meta.modelName);
      hit = catalog.find(
        (m) => !m.custom && normalizeCatalogKey(m.brand) === bKey && normalizeCatalogKey(m.modelName) === mKey,
      );
    }
    const userSpecs = cleanHardwareSpecs(meta.hardwareSpecs);
    if (hit) {
      if (coverUrl) hit.modelCoverUrl = coverUrl;
      if (Object.keys(userSpecs).length) hit.hardwareSpecs = cleanHardwareSpecs(userSpecs, hit.hardwareSpecs);
      if (meta.notes) hit.notes = meta.notes;
    } else {
      const perBank = Number(meta.programsPerBank || meta.bankCapacity) || 128;
      catalog.push({
        modelId: meta.modelId,
        brand: meta.brand,
        modelName: meta.modelName || meta.modelId,
        compatibleModels: meta.compatibleModels || [],
        banksCount: Number(meta.banksCount) || 1,
        programsPerBank: perBank,
        bankCapacity: Number(meta.bankCapacity || meta.programsPerBank) || perBank,
        sysexHeader: meta.sysexHeader || "",
        hardwareSpecs: userSpecs,
        notes: meta.notes || "",
        custom: true,
        modelCoverUrl: coverUrl || "",
        brandLogoUrl: bOv?.brandLogoUrl || "",
        brandLogoLightUrl: bOv?.brandLogoLightUrl || "",
      });
    }
  }

  return { catalog, customBrands: Array.from(brandMap.values()) };
}
