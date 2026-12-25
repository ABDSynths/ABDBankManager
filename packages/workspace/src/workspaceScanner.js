/**
 * @file workspaceScanner.js
 * @brief Escáner recursivo incremental de <BanksRoot> con caché _meta/index.cache.json y bandeja Sin clasificar.
 */

import { readCoverDataUrl, storeCoverDataUrl } from "./originalsStore.js";
import { isPendingRelPath, normKey, parseWorkspaceFolderHints } from "./pendingCuration.js";
import { base64ToBytes } from "./zipStoreCodec.js";

const CACHE_PATH = "_meta/index.cache.json";
const CACHE_VERSION = 3;

function hexPreview(bytes, maxLen = 24) {
  return Array.from(bytes.subarray(0, maxLen))
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join(" ");
}

function buildCatalogLookups(modelCatalog = []) {
  const byId = new Map();
  const byModelName = new Map();
  for (const item of modelCatalog) {
    if (!item?.modelId) continue;
    byId.set(item.modelId, item);
    if (item.modelName) byModelName.set(normKey(item.modelName), item);
  }
  return { byId, byModelName };
}

async function readJsonSafe(driver, relPath) {
  try {
    const res = await driver.readFile(relPath, "utf8");
    if (!res?.ok || !res.content) return null;
    return JSON.parse(res.content);
  } catch {
    return null;
  }
}

export async function scanWorkspace({
  driver,
  registry,
  scopeModels = [],
  modelCatalog = [],
  includePending = false,
} = {}) {
  if (!driver || !registry) throw new Error("driver and registry are required");
  const { byId, byModelName } = buildCatalogLookups(modelCatalog);
  const brandScopes = modelCatalog.map((m) => m?.brand).filter(Boolean);
  const listScopes = scopeModels.length ? Array.from(new Set([...scopeModels, ...brandScopes])) : [];
  const tree = await driver.listTree({ scopeModels: listScopes, includePending });
  const rawCache = await readJsonSafe(driver, CACHE_PATH);
  const prevCache = rawCache?.version === CACHE_VERSION ? rawCache : { version: CACHE_VERSION, entries: {} };
  const nextEntries = {};
  const libraryCache = new Map();
  const coverCache = new Map();
  const banks = [];
  const unclassified = [];

  for (const item of tree.items || []) {
    const r = String(item.relPath || "");
    if (
      r.startsWith("_originals/") ||
      r.startsWith("_covers/") ||
      r.startsWith("_meta/") ||
      item.name === "brand.json" ||
      item.name === "model.json"
    )
      continue;
    const isPending = isPendingRelPath(r);
    if (!includePending && isPending) continue;
    const hints = parseWorkspaceFolderHints(item.relPath, byModelName);
    if (
      scopeModels.length &&
      hints.folderBrand &&
      hints.folderModelName &&
      byModelName.size &&
      !byModelName.has(normKey(hints.folderModelName))
    ) {
      continue;
    }
    const { folderModelId, folderOrigin } = hints;
    const parentDir = item.relPath.includes("/") ? item.relPath.slice(0, item.relPath.lastIndexOf("/")) : "";
    if (item.hasLibraryMeta && !libraryCache.has(parentDir)) {
      libraryCache.set(parentDir, await readJsonSafe(driver, `${parentDir}/library.json`));
    }
    const libMeta = libraryCache.get(parentDir) || null;
    const sidecar = item.hasSidecarMeta ? await readJsonSafe(driver, `${item.relPath}.meta.json`) : null;

    const cached = prevCache.entries?.[item.relPath];
    let decoded = null;
    let preview = "";
    if (cached && cached.sizeBytes === item.sizeBytes && cached.mtimeMs === item.mtimeMs && cached.decoded) {
      decoded = cached.decoded;
      preview = cached.hexPreview || "";
    } else {
      try {
        const fileRes = await driver.readFile(item.relPath, "base64");
        const bytes = fileRes?.ok && fileRes.content ? base64ToBytes(fileRes.content) : new Uint8Array(0);
        preview = hexPreview(bytes);
        decoded = await registry.decodeFile(bytes, {
          relPath: item.relPath,
          name: item.name,
          ext: item.ext,
          folderModelId,
          folderOrigin,
        });
      } catch {
        decoded = null;
      }
    }

    const cachedDecoded = decoded ? { ...decoded, patches: undefined } : null;
    nextEntries[item.relPath] = {
      sizeBytes: item.sizeBytes,
      mtimeMs: item.mtimeMs,
      decoded: cachedDecoded,
      hexPreview: preview,
    };

    const effectiveModelId = sidecar?.modelId || decoded?.modelId || null;
    const confidence = sidecar?.manualOverride ? "manual" : decoded?.confidence || "none";

    if (!effectiveModelId || confidence === "low" || confidence === "none") {
      unclassified.push({
        relPath: item.relPath,
        name: item.name,
        ext: item.ext,
        sizeBytes: item.sizeBytes,
        hexPreview: preview,
        reason: !decoded ? "Unrecognized format or header" : "Low model detection confidence",
        isPending,
        sidecar,
      });
      continue;
    }
    if (scopeModels.length && !scopeModels.includes(effectiveModelId)) continue;

    const coverExt = sidecar?.coverExt || decoded?.manifest?.coverExt || libMeta?.coverExt || ".webp";
    let coverHash = sidecar?.coverHash || decoded?.manifest?.coverHash || libMeta?.coverHash || "";
    let coverDataUrl = decoded?.coverDataUrl || null;
    if (!coverHash && coverDataUrl && decoded?.isStructuredRompler) {
      const mirrored = await storeCoverDataUrl(driver, coverDataUrl).catch(() => null);
      if (mirrored?.coverHash) coverHash = mirrored.coverHash;
    }
    if (!coverDataUrl && coverHash) {
      const ck = `${coverHash}${coverExt}`;
      if (!coverCache.has(ck)) coverCache.set(ck, await readCoverDataUrl(driver, { coverHash, ext: coverExt }));
      coverDataUrl = coverCache.get(ck) || null;
    }
    const catEntry = byId.get(effectiveModelId) || null;
    const outOfPlace =
      Boolean(folderModelId && folderModelId !== effectiveModelId) || item.relPath.startsWith("_inbox/") || isPending;
    banks.push({
      relPath: item.relPath,
      name: sidecar?.displayName || decoded?.bankName || item.name,
      modelId: effectiveModelId,
      brand: sidecar?.brand || decoded?.manifest?.brand || catEntry?.brand || hints.folderBrand || "",
      modelName:
        sidecar?.modelName || decoded?.manifest?.modelName || catEntry?.modelName || hints.folderModelName || "",
      kind: sidecar?.kind || decoded?.manifest?.kind || hints.folderKind || "Banks",
      origin: sidecar?.origin || decoded?.origin || libMeta?.origin || folderOrigin || "user",
      libraryName: sidecar?.libraryName || decoded?.libraryName || libMeta?.name || hints.folderLibrary || "",
      author: sidecar?.author || decoded?.author || libMeta?.author || "",
      source: sidecar?.source || decoded?.manifest?.source || libMeta?.source || "",
      license: sidecar?.license || decoded?.manifest?.license || libMeta?.license || "",
      description: sidecar?.description || decoded?.description || libMeta?.description || "",
      firmwareCompatible: sidecar?.firmwareCompatible || decoded?.manifest?.firmwareCompatible || "",
      knownIssues: sidecar?.knownIssues || decoded?.manifest?.knownIssues || "",
      notes: sidecar?.notes || decoded?.manifest?.notes || "",
      createdAt: sidecar?.createdAt || decoded?.manifest?.createdAt || "",
      updatedAt: sidecar?.updatedAt || decoded?.manifest?.updatedAt || "",
      tags: Array.from(new Set([...(libMeta?.tags || []), ...(decoded?.tags || []), ...(sidecar?.tags || [])])),
      presetNames: Array.isArray(decoded?.presetNames) ? decoded.presetNames : [],
      presetCount: Number.isFinite(Number(decoded?.presetCount))
        ? Number(decoded.presetCount)
        : Array.isArray(decoded?.presets)
          ? decoded.presets.length
          : 0,
      ...(Array.isArray(decoded?.presets) ? { presets: decoded.presets } : {}),
      coverHash,
      coverDataUrl,
      formatId: decoded?.formatId || "manual",
      presetFormat: decoded?.manifest?.presetFormat || decoded?.presetFormat || "",
      sourceFile: decoded?.manifest?.sourceFile || "",
      sourceFingerprint: decoded?.manifest?.sourceFingerprint || "",
      contentHash: decoded?.manifest?.contentHash || decoded?.manifest?.sourceFingerprint || "",
      baseContentHash: decoded?.manifest?.baseContentHash || decoded?.manifest?.contentHash || "",
      revision: Number(decoded?.manifest?.revision) || 1,
      sources: Array.isArray(decoded?.manifest?.sources)
        ? decoded.manifest.sources
        : decoded?.manifest?.sourceFile
          ? [{ fileName: decoded.manifest.sourceFile, ext: decoded.manifest.sourceExt || "" }]
          : [],
      confidence,
      outOfPlace,
      isPending,
      hasSidecar: Boolean(sidecar),
      hasLibraryMeta: Boolean(libMeta),
    });
  }

  await driver.writeFileAtomic(
    CACHE_PATH,
    JSON.stringify({ version: CACHE_VERSION, entries: nextEntries }, null, 2),
    "utf8",
  );
  return { banksRootDir: tree.banksRootDir || "", banks, unclassified, pending: banks.filter((b) => b.isPending) };
}
