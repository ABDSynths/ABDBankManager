/**
 * @file smartImport.js
 * @brief Importación inteligente: .zip recursivo, CAS _originals/, presets sueltos, fusión multi-origen y rechazo por scope.
 */

import { buildClassifiedFolder, sanitizeFolderName } from "./bankClassifier.js";
import { mergeSourcesIntoAbdbank, normalizeOrigin, packToCanonicalAbdbank } from "./abdbankPacker.js";
import { computeBankCanonicalFingerprint, deduplicateImportCandidates } from "./importDedupe.js";
import {
  extractAbdbankCoverToStore,
  extractAbdbankSourcesToStore,
  storeCoverDataUrl,
  storeOriginalBlob,
} from "./originalsStore.js";
import { routeSinglePresetImport } from "./singlePresetImport.js";
import { readZipEntriesAsync } from "./zipArchiveReader.js";
import { base64ToBytes, bytesToBase64, parseAbdbankBytes } from "./zipStoreCodec.js";

export { readZipEntriesAsync };

const SUPPORTED_EXT = /\.(abdbank|abdmodbank|abdmod|syx|mid|json|wav|abdpart|abdmulti)$/i;
const safeBaseName = (n) =>
  (
    String(n || "import.bin")
      .replace(/\\/g, "/")
      .split("/")
      .pop() || "import.bin"
  ).replace(/[<>:"/\\|?*\x00-\x1f]/g, "_");
const getExt = (n) => {
  const i = String(n || "").lastIndexOf(".");
  return i >= 0 ? n.slice(i).toLowerCase() : "";
};

export async function expandImportFiles(files, { maxDepth = 3 } = {}) {
  const results = [];
  const walk = async (items, depth, rootName) => {
    for (const item of items || []) {
      const name = safeBaseName(item?.name);
      const sourceName = depth === 0 ? name : rootName || name;
      const bytes =
        item?.bytes instanceof Uint8Array
          ? item.bytes
          : ArrayBuffer.isView(item?.bytes)
            ? new Uint8Array(item.bytes.buffer, item.bytes.byteOffset, item.bytes.byteLength)
            : new Uint8Array(await item.arrayBuffer());
      const ext = getExt(name);
      if (ext === ".zip") {
        if (depth >= maxDepth) continue;
        let entries = new Map();
        try {
          entries = await readZipEntriesAsync(bytes);
        } catch {
          entries = new Map();
        }
        const nested = Array.from(entries.entries()).map(([entryName, entryBytes]) => ({
          name: entryName,
          bytes: entryBytes,
        }));
        const before = results.length;
        await walk(nested, depth + 1, sourceName);
        if (depth === 0 && results.length === before)
          results.push({ name, sourceName, ext: ".zip", bytes, unexpandedZip: true });
      } else if (SUPPORTED_EXT.test(name)) {
        results.push({ name, sourceName, ext, bytes });
      }
    }
  };
  await walk(Array.from(files || []), 0, "");
  return results;
}

function buildAllowedScopeSet(scopeModels = [], modelCatalog = []) {
  const allowed = new Set(scopeModels.map((s) => String(s).toLowerCase()));
  for (const m of modelCatalog) {
    const id = String(m?.modelId || "").toLowerCase();
    const compat = (m?.compatibleModels || []).map((c) => String(c).toLowerCase());
    if (allowed.has(id) || compat.some((c) => allowed.has(c))) {
      if (id) allowed.add(id);
      for (const c of compat) allowed.add(c);
    }
  }
  return allowed;
}

function resolveUniqueRelPath(dir, fileName, usedPaths) {
  const rel = `${dir}/${fileName}`;
  if (!usedPaths.has(rel)) return rel;
  const dot = fileName.lastIndexOf(".");
  const base = dot > 0 ? fileName.slice(0, dot) : fileName;
  const ext = dot > 0 ? fileName.slice(dot) : "";
  let idx = 2;
  while (usedPaths.has(`${dir}/${base}-${idx}${ext}`)) idx += 1;
  return `${dir}/${base}-${idx}${ext}`;
}

async function storeCandidateOriginals(driver, cand) {
  if (cand.decoded?.isStructuredRompler) {
    if (cand.decoded.coverDataUrl) await storeCoverDataUrl(driver, cand.decoded.coverDataUrl).catch(() => null);
    return { extractedMeta: [], coverMeta: null };
  }
  let extractedMeta = [];
  let coverMeta = null;
  if (cand.item.ext === ".abdbank") {
    const parsed = parseAbdbankBytes(cand.item.bytes, cand.item.name);
    extractedMeta = await extractAbdbankSourcesToStore(driver, parsed);
    coverMeta = await extractAbdbankCoverToStore(driver, parsed);
  } else {
    await storeOriginalBlob(driver, { bytes: cand.item.bytes, ext: cand.item.ext, sourceHash: cand.sourceHash });
  }
  for (const s of cand.extraSources || []) {
    await storeOriginalBlob(driver, { bytes: s.bytes, ext: s.ext, sourceHash: s.sourceHash });
  }
  return { extractedMeta, coverMeta };
}

export async function smartImportFiles({
  files,
  driver,
  registry,
  modelCatalog = [],
  scopeModels = [],
  originHint = "User",
  skipInboxWrite = false,
  wrapAsAbdbank = true,
  existingFingerprints = null,
  existingBanksIndex = null,
}) {
  const expanded = await expandImportFiles(files);
  const embedded = Array.isArray(scopeModels) && scopeModels.length > 0;
  const allowed = embedded ? buildAllowedScopeSet(scopeModels, modelCatalog) : null;
  const tree = await driver.listTree?.().catch(() => null);
  const usedPaths = new Set((tree?.items || []).map((it) => it.relPath).filter(Boolean));
  if (existingBanksIndex) for (const r of existingBanksIndex.values()) usedPaths.add(r);
  const imported = [],
    merged = [],
    unclassified = [],
    rejected = [],
    recognized = [];

  for (const item of expanded) {
    const decoded = item.unexpandedZip ? null : registry?.decodeFile?.(item.bytes, { name: item.name, ext: item.ext });
    const detectedId = decoded?.modelId ? String(decoded.modelId) : "";
    if (embedded && (!detectedId || !allowed.has(detectedId.toLowerCase()))) {
      rejected.push({
        name: item.name,
        sourceName: item.sourceName,
        detectedModelId: detectedId || null,
        status: "rejected",
      });
      continue;
    }
    if (detectedId) recognized.push({ item, decoded, detectedId });
    else {
      const relPath = `_inbox/${item.name}`;
      if (!skipInboxWrite) await driver.writeFileAtomic(relPath, bytesToBase64(item.bytes), "base64");
      unclassified.push({ name: item.name, sourceName: item.sourceName, relPath, status: "unclassified" });
    }
  }

  const { unique, deduplicated } = await deduplicateImportCandidates(recognized);
  for (const cand of unique) {
    const { item, decoded, detectedId, contentHash, sourceHash, extraSources } = cand;
    const mid = detectedId.toLowerCase();
    const fpKey = `${mid}::${contentHash}`;
    let existingRel = existingBanksIndex?.get?.(fpKey);
    if (!existingRel && existingBanksIndex?.size) {
      const altHashes = [
        sourceHash,
        ...extraSources.map((s) => s.sourceHash),
        await computeBankCanonicalFingerprint(item.bytes, item.ext),
      ];
      for (const h of altHashes) {
        const hit = h ? existingBanksIndex.get(`${mid}::${h}`) : "";
        if (hit) {
          existingRel = hit;
          break;
        }
      }
    }
    if (existingRel && /\.abdbank$/i.test(existingRel)) {
      const existingRes = await driver.readFile?.(existingRel, "base64");
      if (existingRes?.ok && existingRes.content) {
        const innerSrcs = [];
        if (item.ext === ".abdbank") {
          const p = parseAbdbankBytes(item.bytes, item.name);
          for (const [k, b] of p?.entries?.entries?.() || [])
            if (k.startsWith("source/"))
              innerSrcs.push({ name: k.slice(7), sourceName: item.sourceName, ext: getExt(k), bytes: b });
        } else
          innerSrcs.push({
            name: item.name,
            sourceName: item.sourceName,
            ext: item.ext,
            bytes: item.bytes,
            sourceHash,
          });
        const mRes = await mergeSourcesIntoAbdbank({
          existingBytes: base64ToBytes(existingRes.content),
          existingName: existingRel,
          incomingSources: [...innerSrcs, ...extraSources],
          contentHash,
          embedSources: false,
        });
        for (const added of mRes.addedSources)
          await storeOriginalBlob(driver, { bytes: added.bytes, ext: added.ext, sourceHash: added.sourceHash });
        if (mRes.addedSources.length) {
          await driver.writeFileAtomic(existingRel, bytesToBase64(mRes.mergedBytes), "base64");
          merged.push({
            name: existingRel.split("/").pop(),
            sourceName: mRes.addedSources[0].sourceName || item.sourceName,
            mergedSourceNames: mRes.addedSources.map((s) => s.sourceName || s.name),
            addedSources: mRes.addedSources.map((s) => s.fileName),
            relPath: existingRel,
            modelId: detectedId,
            status: "merged",
          });
        }
        for (const sk of mRes.skippedSources)
          deduplicated.push({
            name: sk.name,
            sourceName: sk.sourceName || item.sourceName,
            duplicateOf: existingRel,
            modelId: detectedId,
            status: "deduplicated",
          });
        continue;
      }
    }
    if (existingFingerprints?.has?.(fpKey)) {
      deduplicated.push({
        name: item.name,
        sourceName: item.sourceName,
        duplicateOf: "workspace",
        modelId: detectedId,
        status: "deduplicated",
      });
      continue;
    }
    const { extractedMeta, coverMeta } = wrapAsAbdbank
      ? await storeCandidateOriginals(driver, cand)
      : { extractedMeta: [], coverMeta: null };
    if (wrapAsAbdbank && item.ext !== ".abdbank" && decoded?.patches?.length === 1) {
      await routeSinglePresetImport({
        driver,
        cand,
        modelCatalog,
        originHint,
        usedPaths,
        imported,
        merged,
        deduplicated,
      });
      continue;
    }
    const packed = wrapAsAbdbank
      ? packToCanonicalAbdbank({
          item,
          decoded,
          modelCatalog,
          fingerprint: contentHash,
          contentHash,
          sourceHash,
          extraSources: [...extraSources, ...extractedMeta],
          originHint,
          embedSources: false,
          coverMeta,
        })
      : {
          fileName: item.name,
          bytes: item.bytes,
          origin: normalizeOrigin(decoded?.origin, originHint),
          cat: modelCatalog.find((m) => String(m.modelId).toLowerCase() === mid),
        };
    const dir = buildClassifiedFolder({
      brand: packed.cat?.brand || "",
      modelName: packed.cat?.modelName || "",
      modelId: detectedId,
      kind: "Banks",
      origin: packed.origin,
      libraryName: decoded?.libraryName ? sanitizeFolderName(decoded.libraryName, "") : "",
    });
    const relPath = resolveUniqueRelPath(dir, packed.fileName, usedPaths);
    await driver.writeFileAtomic(relPath, bytesToBase64(packed.bytes), "base64");
    usedPaths.add(relPath);
    existingBanksIndex?.set?.(fpKey, relPath);
    existingFingerprints?.add?.(fpKey);
    imported.push({
      name: relPath.split("/").pop(),
      sourceName: item.sourceName,
      mergedSourceNames: extraSources.map((s) => s.sourceName || s.name),
      attachedSources: 1 + extraSources.length,
      relPath,
      modelId: detectedId,
      fingerprint: contentHash,
      contentHash,
      status: "imported",
    });
  }

  const parts = [];
  if (imported.length) parts.push(`Imported ${imported.length}`);
  if (merged.length) parts.push(`Merged ${merged.length}`);
  if (deduplicated.length) parts.push(`Skipped ${deduplicated.length} duplicate`);
  if (unclassified.length) parts.push(`Unclassified ${unclassified.length}`);
  if (rejected.length) parts.push(`Rejected ${rejected.length} (incompatible)`);
  return {
    imported,
    merged,
    deduplicated,
    unclassified,
    rejected,
    summary: parts.join(" · ") || "No supported files found",
  };
}
