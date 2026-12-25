/**
 * @file singlePresetImport.js
 * @brief Enrutado de archivos con 1 solo preset hacia Presets/<Origin>/singles.abdbank con deduplicación por patchHash.
 */

import { buildClassifiedFolder } from "./bankClassifier.js";
import { normalizeOrigin, packToCanonicalAbdbank, serializeBankPatches } from "./abdbankPacker.js";
import { mergePresetsIntoBank } from "./bankMerger.js";
import { computeParsedContentHash, computePatchHash } from "./importDedupe.js";
import { base64ToBytes, bytesToBase64, parseAbdbankBytes, writeZipStoreEntries } from "./zipStoreCodec.js";

const enc = new TextEncoder();
const dec = new TextDecoder();

export async function routeSinglePresetImport({
  driver,
  cand,
  modelCatalog = [],
  originHint = "User",
  usedPaths,
  imported,
  merged,
  deduplicated,
}) {
  const { item, decoded, detectedId, contentHash, sourceHash, extraSources } = cand;
  const cat = modelCatalog.find((m) => String(m.modelId).toLowerCase() === detectedId.toLowerCase());
  const origin = normalizeOrigin(decoded?.origin, originHint);
  const dir = buildClassifiedFolder({
    brand: cat?.brand || "",
    modelName: cat?.modelName || "",
    modelId: detectedId,
    kind: "Presets",
    origin,
  });
  const relPath = `${dir}/singles.abdbank`;
  const patchHash = await computePatchHash(decoded.patches[0]);
  const patch = { ...decoded.patches[0], patchHash, originSourceHash: sourceHash };

  const ex = usedPaths.has(relPath) ? await driver.readFile?.(relPath, "base64").catch(() => null) : null;
  if (ex?.ok && ex.content) {
    const parsed = parseAbdbankBytes(base64ToBytes(ex.content), "singles.abdbank");
    if (parsed?.isZip) {
      const rawJson = parsed.entries.get("patches/bank.json");
      const cur = rawJson ? JSON.parse(dec.decode(rawJson)) : [];
      const m = await mergePresetsIntoBank({
        sourcePresets: [patch],
        targetPresets: Array.isArray(cur) ? cur : [],
        mode: "merge",
        bankCapacity: 0,
        dedupe: true,
      });
      if (m.addedCount === 0) {
        deduplicated.push({
          name: item.name,
          sourceName: item.sourceName,
          duplicateOf: relPath,
          modelId: detectedId,
          status: "deduplicated",
        });
        return;
      }
      const now = new Date().toISOString();
      const sources = Array.isArray(parsed.manifest?.sources) ? [...parsed.manifest.sources] : [];
      if (!sources.some((s) => s?.sourceHash === sourceHash)) {
        sources.push({ fileName: item.name, ext: item.ext, sizeBytes: item.bytes.length, sourceHash, addedAt: now });
      }
      const nextHash = await computeParsedContentHash({ patches: m.nextTargetPresets }, new Uint8Array(0), ".abdbank");
      const nextMan = {
        ...parsed.manifest,
        packaging: "workspace",
        contentHash: nextHash,
        revision: (Number(parsed.manifest?.revision) || 1) + 1,
        sources,
        updatedAt: now,
      };
      parsed.entries.set("manifest.json", enc.encode(JSON.stringify(nextMan, null, 2)));
      parsed.entries.set("patches/bank.json", enc.encode(JSON.stringify(serializeBankPatches(m.nextTargetPresets))));
      await driver.writeFileAtomic(relPath, bytesToBase64(writeZipStoreEntries(parsed.entries)), "base64");
      merged.push({
        name: "singles.abdbank",
        sourceName: item.sourceName,
        mergedSourceNames: [item.sourceName],
        addedSources: [item.name],
        relPath,
        modelId: detectedId,
        status: "merged",
      });
      return;
    }
  }

  const singleName = `${cat?.modelName || detectedId} Singles`;
  const packed = packToCanonicalAbdbank({
    item,
    decoded: { ...decoded, bankName: singleName, patches: [patch] },
    modelCatalog,
    fingerprint: contentHash,
    contentHash,
    sourceHash,
    extraSources,
    originHint,
    embedSources: false,
    kind: "Presets",
  });
  await driver.writeFileAtomic(relPath, bytesToBase64(packed.bytes), "base64");
  usedPaths.add(relPath);
  imported.push({
    name: "singles.abdbank",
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
