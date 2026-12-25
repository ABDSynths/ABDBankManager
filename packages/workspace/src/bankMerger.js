/**
 * @file bankMerger.js
 * @brief Fusión de presets entre bancos con deduplicación por patchHash y límite bankCapacity por contrato.
 */

import { computePatchHash } from "./importDedupe.js";

export async function mergePresetsIntoBank({
  sourcePresets = [],
  targetPresets = [],
  selectedIndices = null,
  mode = "merge",
  targetOffset = 0,
  bankCapacity = 128,
  dedupe = true,
} = {}) {
  const next = targetPresets.map((p, i) => ({ ...p, index: i }));
  const existingHashes = new Set();
  for (const p of next) {
    const h = p.patchHash || (await computePatchHash(p));
    p.patchHash = h;
    existingHashes.add(h);
  }

  const picked =
    Array.isArray(selectedIndices) && selectedIndices.length
      ? selectedIndices.map((idx) => sourcePresets[idx]).filter(Boolean)
      : sourcePresets.filter(Boolean);

  const cap = Number(bankCapacity) > 0 ? Number(bankCapacity) : Infinity;
  let addedCount = 0;
  let skippedDuplicates = 0;
  const overflowPresets = [];
  let cursor = Math.max(0, Number(targetOffset) || 0);

  for (const src of picked) {
    const h = src.patchHash || (await computePatchHash(src));
    if (dedupe && existingHashes.has(h)) {
      skippedDuplicates += 1;
      continue;
    }
    const entry = {
      name: src.name || "Patch",
      category: src.category || "",
      author: src.author || "",
      notes: src.notes || "",
      isFavorite: Boolean(src.isFavorite),
      patchHash: h,
      ...(src.originSourceHash ? { originSourceHash: src.originSourceHash } : {}),
      ...(src.rawData ? { rawData: Array.from(src.rawData) } : {}),
      ...(src.params ? { params: src.params } : {}),
    };
    if (mode === "merge") {
      if (next.length >= cap) {
        overflowPresets.push(entry);
        continue;
      }
      next.push({ ...entry, index: next.length });
    } else {
      if (cursor >= cap) {
        overflowPresets.push(entry);
        continue;
      }
      while (next.length < cursor) next.push({ index: next.length, name: "Init", category: "", isFavorite: false });
      next[cursor] = { ...entry, index: cursor };
      cursor += 1;
    }
    existingHashes.add(h);
    addedCount += 1;
  }

  return {
    nextTargetPresets: next.map((p, i) => ({ ...p, index: i })),
    addedCount,
    skippedDuplicates,
    overflowCount: overflowPresets.length,
    overflowPresets,
  };
}
