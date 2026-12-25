/**
 * @file abdbankPacker.js
 * @brief Empaquetado canónico .abdbank (CAS packaging:'workspace' o 'portable' con binarios en source/).
 */

import { sanitizeFolderName } from "./bankClassifier.js";
import { computeBinaryHash } from "./importDedupe.js";
import { isStructuredRomplerManifest } from "./romplerBankHelper.js";
import { parseAbdbankBytes, writeZipStoreEntries } from "./zipStoreCodec.js";

const enc = new TextEncoder();

export function normalizeOrigin(v, fallback = "User") {
  const map = { user: "User", official: "Official", commercial: "Commercial", community: "Community", tapes: "Tapes" };
  return (
    map[
      String(v || fallback)
        .trim()
        .toLowerCase()
    ] ||
    String(v || fallback).trim() ||
    fallback
  );
}

function makeUniqueSourceEntryName(entries, desiredName) {
  const leaf =
    String(desiredName || "source.bin")
      .replace(/\\/g, "/")
      .split("/")
      .pop() || "source.bin";
  if (!entries.has(`source/${leaf}`)) return leaf;
  const dot = leaf.lastIndexOf(".");
  const base = dot > 0 ? leaf.slice(0, dot) : leaf;
  const ext = dot > 0 ? leaf.slice(dot) : "";
  let idx = 2;
  while (entries.has(`source/${base}-${idx}${ext}`)) idx += 1;
  return `${base}-${idx}${ext}`;
}

function backfillManifestSources(parsed, now) {
  const existing = Array.isArray(parsed?.manifest?.sources) ? [...parsed.manifest.sources] : [];
  const listed = new Set(existing.map((s) => s?.fileName).filter(Boolean));
  for (const [key, bytes] of parsed?.entries?.entries?.() || []) {
    if (!key.startsWith("source/")) continue;
    const fileName = key.slice("source/".length);
    if (!fileName || listed.has(fileName)) continue;
    const dot = fileName.lastIndexOf(".");
    existing.push({
      fileName,
      ext: dot > 0 ? fileName.slice(dot).toLowerCase() : "",
      sizeBytes: bytes.length,
      sourceHash: "",
      addedAt: now,
    });
    listed.add(fileName);
  }
  return existing;
}

function appendExtraSources(entries, sources, extraSources, now, embedSources) {
  const seenHashes = new Set(sources.map((s) => s?.sourceHash).filter(Boolean));
  const usedNames = new Set(sources.map((s) => s?.fileName).filter(Boolean));
  for (const src of extraSources || []) {
    if (!src?.bytes) continue;
    if (src.sourceHash && seenHashes.has(src.sourceHash)) continue;
    if (src.sourceHash) seenHashes.add(src.sourceHash);
    let fileName =
      String(src.name || "source.bin")
        .replace(/\\/g, "/")
        .split("/")
        .pop() || "source.bin";
    if (embedSources) {
      fileName = makeUniqueSourceEntryName(entries, fileName);
      entries.set(`source/${fileName}`, src.bytes);
    } else if (usedNames.has(fileName)) {
      fileName = makeUniqueSourceEntryName(new Map(Array.from(usedNames).map((n) => [`source/${n}`, true])), fileName);
    }
    usedNames.add(fileName);
    sources.push({
      fileName,
      ext: src.ext || "",
      sizeBytes: src.bytes.length,
      sourceHash: src.sourceHash || "",
      addedAt: now,
    });
  }
}

export function serializeBankPatches(patches = [], defaultSourceHash = "") {
  return patches.map((p, idx) => ({
    index: Number.isFinite(Number(p?.index)) ? Number(p.index) : idx,
    ...(p?.id ? { id: String(p.id) } : {}),
    name: p?.name || p?.patch?.metadata?.name || `Patch ${idx + 1}`,
    category: p?.category || p?.patch?.metadata?.category || "",
    author: p?.author || p?.patch?.metadata?.author || "",
    notes: p?.notes || p?.patch?.metadata?.notes || "",
    isFavorite: Boolean(p?.isFavorite ?? p?.favorite),
    ...(Array.isArray(p?.tags) && p.tags.length ? { tags: p.tags } : {}),
    ...(p?.sha256 ? { sha256: p.sha256 } : {}),
    ...(typeof p?.axolotiPortable === "boolean" ? { axolotiPortable: p.axolotiPortable } : {}),
    ...(p?.patch ? { patch: p.patch } : {}),
    ...(p?.patchHash ? { patchHash: p.patchHash } : {}),
    ...(p?.originSourceHash || defaultSourceHash ? { originSourceHash: p?.originSourceHash || defaultSourceHash } : {}),
    ...(p?.rawData ? { rawData: Array.from(p.rawData) } : {}),
    ...(p?.params ? { params: p.params } : {}),
  }));
}

export function packToCanonicalAbdbank({
  item,
  decoded,
  modelCatalog = [],
  fingerprint = "",
  contentHash = "",
  sourceHash = "",
  extraSources = [],
  originHint = "User",
  embedSources = false,
  kind = "Banks",
  coverMeta = null,
}) {
  const modelId = String(decoded?.modelId || "");
  const cat = modelCatalog.find((m) => String(m.modelId).toLowerCase() === modelId.toLowerCase());
  const origin = normalizeOrigin(decoded?.origin, originHint);
  const now = new Date().toISOString();
  const effectiveHash = contentHash || fingerprint || "";
  const packaging = embedSources ? "portable" : "workspace";

  if (item.ext === ".abdbank") {
    const parsed = parseAbdbankBytes(item.bytes, item.name);
    if (decoded?.isStructuredRompler || isStructuredRomplerManifest(parsed?.manifest)) {
      return { fileName: item.name, bytes: item.bytes, origin, cat };
    }
    if (parsed?.isZip) {
      const sources = backfillManifestSources(parsed, now);
      for (const s of extraSources || []) {
        const match = sources.find((x) => x.fileName === (s.fileName || s.name));
        if (match && !match.sourceHash && s.sourceHash) match.sourceHash = s.sourceHash;
      }
      appendExtraSources(
        parsed.entries,
        sources,
        (extraSources || []).filter((s) => s.bytes),
        now,
        embedSources,
      );
      if (!embedSources) {
        for (const k of Array.from(parsed.entries.keys())) {
          if (k.startsWith("source/") || /^cover\.(webp|png|jpe?g)$/i.test(k)) parsed.entries.delete(k);
        }
      }
      const prevHash = parsed.manifest.contentHash || effectiveHash;
      const effCoverHash = coverMeta?.coverHash || parsed.manifest.coverHash || "";
      const effCoverExt = coverMeta?.coverExt || parsed.manifest.coverExt || ".webp";
      const m = {
        ...parsed.manifest,
        schemaVersion: 2,
        packaging,
        modelId: parsed.manifest.modelId || modelId,
        brand: parsed.manifest.brand || cat?.brand || "",
        modelName: parsed.manifest.modelName || cat?.modelName || "",
        origin: parsed.manifest.origin || origin.toLowerCase(),
        ...(prevHash
          ? { contentHash: prevHash, sourceFingerprint: parsed.manifest.sourceFingerprint || prevHash }
          : {}),
        ...(parsed.manifest.baseContentHash || prevHash
          ? { baseContentHash: parsed.manifest.baseContentHash || prevHash }
          : {}),
        ...(effCoverHash ? { coverHash: effCoverHash, coverExt: effCoverExt } : {}),
        revision: Number(parsed.manifest.revision) || 1,
        sources,
        updatedAt: now,
      };
      if (!embedSources && effCoverHash) delete m.cover;
      parsed.entries.set("manifest.json", enc.encode(JSON.stringify(m, null, 2)));
      return { fileName: item.name, bytes: writeZipStoreEntries(parsed.entries), origin, cat };
    }
  }

  const base = String(item.name || "bank").replace(/\.[^.]+$/, "");
  const bankName = decoded?.bankName || base;
  const presetFormat =
    decoded?.manifest?.presetFormat ||
    decoded?.presetFormat ||
    (item.ext === ".syx" || item.ext === ".mid" ? "sysex" : item.ext === ".wav" ? "tape" : "native");
  const sources = [
    { fileName: item.name, ext: item.ext, sizeBytes: item.bytes.length, sourceHash: sourceHash || "", addedAt: now },
  ];
  const entries = new Map();
  if (embedSources) entries.set(`source/${item.name}`, item.bytes);
  appendExtraSources(entries, sources, extraSources, now, embedSources);

  const manifest = {
    schemaVersion: 2,
    packaging,
    bankName,
    modelId,
    brand: cat?.brand || "",
    modelName: cat?.modelName || "",
    kind,
    origin: origin.toLowerCase(),
    libraryName: decoded?.libraryName ? sanitizeFolderName(decoded.libraryName, "") : "",
    author: decoded?.author || "",
    description: decoded?.description || "",
    tags: Array.isArray(decoded?.tags) ? decoded.tags : [],
    presetFormat,
    sourceFile: item.name,
    sourceExt: item.ext,
    sources,
    ...(effectiveHash
      ? { contentHash: effectiveHash, baseContentHash: effectiveHash, sourceFingerprint: effectiveHash }
      : {}),
    revision: 1,
    createdAt: now,
    updatedAt: now,
  };
  entries.set("manifest.json", enc.encode(JSON.stringify(manifest, null, 2)));
  if (Array.isArray(decoded?.patches) && decoded.patches.length) {
    entries.set("patches/bank.json", enc.encode(JSON.stringify(serializeBankPatches(decoded.patches, sourceHash))));
  }
  const safeBase = sanitizeFolderName(base, "bank").toLowerCase().replace(/\s+/g, "-");
  return { fileName: `${safeBase}.abdbank`, bytes: writeZipStoreEntries(entries), origin, cat };
}

export async function mergeSourcesIntoAbdbank({
  existingBytes,
  existingName = "bank.abdbank",
  incomingSources = [],
  contentHash = "",
  embedSources = false,
}) {
  const parsed = parseAbdbankBytes(existingBytes, existingName);
  if (!parsed?.isZip) return { ok: false, mergedBytes: null, addedSources: [], skippedSources: incomingSources };
  const now = new Date().toISOString();
  const sources = backfillManifestSources(parsed, now);
  for (const s of sources) {
    if (!s.sourceHash) {
      const b = parsed.entries.get(`source/${s.fileName}`);
      if (b) s.sourceHash = await computeBinaryHash(b);
    }
  }
  const existingHashes = new Set(sources.map((s) => s.sourceHash).filter(Boolean));
  const addedSources = [],
    skippedSources = [];
  for (const src of incomingSources || []) {
    if (!src?.bytes) continue;
    const hash = src.sourceHash || (await computeBinaryHash(src.bytes));
    if (existingHashes.has(hash)) {
      skippedSources.push({ ...src, sourceHash: hash });
      continue;
    }
    existingHashes.add(hash);
    const fileName = makeUniqueSourceEntryName(parsed.entries, src.name);
    if (embedSources) parsed.entries.set(`source/${fileName}`, src.bytes);
    sources.push({ fileName, ext: src.ext || "", sizeBytes: src.bytes.length, sourceHash: hash, addedAt: now });
    addedSources.push({ ...src, fileName, sourceHash: hash });
  }
  if (!addedSources.length) return { ok: true, mergedBytes: null, addedSources, skippedSources };
  if (!embedSources)
    for (const k of Array.from(parsed.entries.keys())) if (k.startsWith("source/")) parsed.entries.delete(k);
  const resolvedHash = parsed.manifest.contentHash || contentHash || "";
  const nextManifest = {
    ...parsed.manifest,
    packaging: embedSources ? "portable" : "workspace",
    ...(resolvedHash
      ? { contentHash: resolvedHash, baseContentHash: parsed.manifest.baseContentHash || resolvedHash }
      : {}),
    revision: Number(parsed.manifest.revision) || 1,
    sources,
    updatedAt: now,
  };
  parsed.entries.set("manifest.json", enc.encode(JSON.stringify(nextManifest, null, 2)));
  return { ok: true, mergedBytes: writeZipStoreEntries(parsed.entries), addedSources, skippedSources };
}
