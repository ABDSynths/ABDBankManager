/**
 * @file standalonePresetEdit.js
 * @brief Edición y borrado de presets por slot en Standalone con versionado (revision / contentHash / baseContentHash).
 */

import {
  base64ToBytes,
  buildClassifiedFolder,
  bytesToBase64,
  computeParsedContentHash,
  parseAbdbankBytes,
  writeZipStoreEntries,
} from "@abdsynths/bank-manager-workspace";
import { readStandaloneBankPresets } from "./unifiedStandaloneCatalog.js";

const enc = new TextEncoder();
const dec = new TextDecoder();

function serializePatchesForZip(list = []) {
  return list.map((p, idx) => ({
    index: idx,
    name: p?.name || `Patch ${idx + 1}`,
    category: p?.category || "",
    author: p?.author || "",
    notes: p?.notes || "",
    isFavorite: Boolean(p?.isFavorite),
    ...(p?.rawData?.length ? { rawData: Array.from(p.rawData) } : {}),
    ...(p?.params ? { params: p.params } : {}),
  }));
}

async function loadEditableBankContext(driver, bank) {
  if (/\.abdbank$/i.test(bank.relPath)) {
    const res = await driver.readFile(bank.relPath, "base64");
    if (!res?.ok) return null;
    const parsed = parseAbdbankBytes(base64ToBytes(res.content), bank.name);
    if (!parsed?.isZip) return null;
    const rawJson = parsed.entries.get("patches/bank.json");
    const arr = rawJson ? JSON.parse(dec.decode(rawJson)) : parsed.manifest?.patches || [];
    return {
      targetRelPath: bank.relPath,
      entries: parsed.entries,
      manifest: parsed.manifest || {},
      patches: Array.isArray(arr) ? arr : [],
    };
  }
  const presets = await readStandaloneBankPresets(driver, bank);
  const baseSlug = String(bank.name || "bank")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const dir = buildClassifiedFolder({
    brand: bank.brand || "",
    modelName: bank.modelName || "",
    modelId: bank.modelId,
    kind: bank.kind || "Banks",
    origin: bank.origin || "User",
    libraryName: bank.libraryName || "",
  });
  const targetRelPath = `${dir}/${baseSlug}.abdbank`;
  const baseHash = bank.baseContentHash || bank.contentHash || bank.sourceFingerprint || "";
  const manifest = {
    schemaVersion: 2,
    bankName: bank.name || baseSlug,
    modelId: bank.modelId,
    brand: bank.brand || "",
    modelName: bank.modelName || "",
    kind: bank.kind || "Banks",
    origin: bank.origin || "user",
    libraryName: bank.libraryName || "",
    ...(baseHash ? { baseContentHash: baseHash, contentHash: baseHash, sourceFingerprint: baseHash } : {}),
    revision: 1,
    updatedAt: new Date().toISOString(),
  };
  const entries = new Map([["manifest.json", enc.encode(JSON.stringify(manifest, null, 2))]]);
  const patches = serializePatchesForZip(presets.map((p) => ({ ...p, ...(p.patchData || {}), rawData: p.rawData })));
  return { targetRelPath, entries, manifest, patches, createdCopy: targetRelPath !== bank.relPath };
}

async function commitEditedBank(driver, ctx) {
  const serialized = serializePatchesForZip(ctx.patches);
  const nextHash = await computeParsedContentHash({ patches: serialized }, new Uint8Array(0), ".abdbank");
  const baseHash =
    ctx.manifest.baseContentHash || ctx.manifest.contentHash || ctx.manifest.sourceFingerprint || nextHash;
  const nextManifest = {
    ...ctx.manifest,
    baseContentHash: baseHash,
    contentHash: nextHash,
    sourceFingerprint: ctx.manifest.sourceFingerprint || baseHash,
    revision: (Number(ctx.manifest.revision) || 1) + 1,
    updatedAt: new Date().toISOString(),
  };
  ctx.entries.set("manifest.json", enc.encode(JSON.stringify(nextManifest, null, 2)));
  ctx.entries.set("patches/bank.json", enc.encode(JSON.stringify(serialized)));
  await driver.writeFileAtomic(ctx.targetRelPath, bytesToBase64(writeZipStoreEntries(ctx.entries)), "base64");
}

export async function editStandalonePreset({ driver, bank, slotIdx, patchUpdate, refresh, selectBank, setStatus }) {
  if (!bank || bank.isBuiltIn || !bank.relPath) return false;
  const ctx = await loadEditableBankContext(driver, bank);
  if (!ctx) return false;
  const cur = ctx.patches[slotIdx] || { index: slotIdx, name: `Patch ${slotIdx + 1}` };
  const merged = patchUpdate?.pastedPatch
    ? { ...patchUpdate.pastedPatch, index: slotIdx, name: patchUpdate.name || patchUpdate.pastedPatch.name }
    : { ...cur, ...patchUpdate, index: slotIdx };
  ctx.patches[slotIdx] = merged;
  await commitEditedBank(driver, ctx);
  await refresh?.();
  if (ctx.createdCopy) await selectBank?.(ctx.targetRelPath);
  setStatus?.(`Saved ${merged.name || `Slot ${slotIdx + 1}`}`);
  return true;
}

export async function deleteStandalonePreset({ driver, bank, slotIdx, refresh, selectBank, setStatus }) {
  if (!bank || bank.isBuiltIn || !bank.relPath) return false;
  const ctx = await loadEditableBankContext(driver, bank);
  if (!ctx || slotIdx < 0 || slotIdx >= ctx.patches.length) return false;
  ctx.patches.splice(slotIdx, 1);
  ctx.patches = ctx.patches.map((p, i) => ({ ...p, index: i }));
  await commitEditedBank(driver, ctx);
  await refresh?.();
  if (ctx.createdCopy) await selectBank?.(ctx.targetRelPath);
  setStatus?.(`Deleted slot ${slotIdx + 1}`);
  return true;
}
