/**
 * @file standaloneBankTransfer.js
 * @brief Fusión/movimiento de presets entre bancos .abdbank en ABDBankManager Standalone.
 */
import {
  base64ToBytes,
  bytesToBase64,
  computeParsedContentHash,
  mergePresetsIntoBank,
  parseAbdbankBytes,
  serializeBankPatches,
  writeZipStoreEntries,
} from "@abdsynths/bank-manager-workspace";

const enc = new TextEncoder();
const dec = new TextDecoder();

export async function transferStandalonePresets({
  driver,
  sourceBank,
  targetBank,
  sourcePresets = [],
  selectedIndices = [],
  mode = "merge",
  targetOffset = 0,
  dedupe = true,
  contracts = [],
  refresh,
  setStatus,
}) {
  if (!driver || !targetBank?.relPath || !/\.abdbank$/i.test(targetBank.relPath)) {
    return { added: 0, skippedDuplicates: 0, overflow: 0 };
  }
  const tRes = await driver.readFile(targetBank.relPath, "base64");
  if (!tRes?.ok || !tRes.content) return { added: 0, skippedDuplicates: 0, overflow: 0 };
  const tParsed = parseAbdbankBytes(base64ToBytes(tRes.content), targetBank.name);
  if (!tParsed?.isZip) return { added: 0, skippedDuplicates: 0, overflow: 0 };

  const rawJson = tParsed.entries.get("patches/bank.json");
  const curTarget = rawJson ? JSON.parse(dec.decode(rawJson)) : [];
  const cap = Number(contracts.find((c) => c?.modelId === targetBank.modelId)?.bankCapacity) || 128;
  const normSource = sourcePresets.map((p) => ({ ...p, ...(p.patchData || {}), rawData: p.rawData }));
  const m = await mergePresetsIntoBank({
    sourcePresets: normSource,
    targetPresets: Array.isArray(curTarget) ? curTarget : [],
    selectedIndices,
    mode,
    targetOffset,
    bankCapacity: cap,
    dedupe,
  });
  if (!m.addedCount) return { added: 0, skippedDuplicates: m.skippedDuplicates, overflow: m.overflowCount };

  const nextHash = await computeParsedContentHash({ patches: m.nextTargetPresets }, new Uint8Array(0), ".abdbank");
  const tSources = Array.isArray(tParsed.manifest?.sources) ? [...tParsed.manifest.sources] : [];
  for (const s of sourceBank?.sources || []) {
    if (s?.sourceHash && !tSources.some((x) => x?.sourceHash === s.sourceHash)) tSources.push(s);
  }
  const nextMan = {
    ...tParsed.manifest,
    contentHash: nextHash,
    revision: (Number(tParsed.manifest?.revision) || 1) + 1,
    sources: tSources,
    updatedAt: new Date().toISOString(),
  };
  tParsed.entries.set("manifest.json", enc.encode(JSON.stringify(nextMan, null, 2)));
  tParsed.entries.set("patches/bank.json", enc.encode(JSON.stringify(serializeBankPatches(m.nextTargetPresets))));
  await driver.writeFileAtomic(targetBank.relPath, bytesToBase64(writeZipStoreEntries(tParsed.entries)), "base64");

  if (mode === "move" && sourceBank && !sourceBank.isBuiltIn && /\.abdbank$/i.test(sourceBank.relPath)) {
    const sRes = await driver.readFile(sourceBank.relPath, "base64");
    const sParsed = sRes?.ok && sRes.content ? parseAbdbankBytes(base64ToBytes(sRes.content), sourceBank.name) : null;
    if (sParsed?.isZip) {
      const sArr = sParsed.entries.get("patches/bank.json")
        ? JSON.parse(dec.decode(sParsed.entries.get("patches/bank.json")))
        : [];
      const rmSet = new Set(selectedIndices.slice(0, m.addedCount));
      const kept = (Array.isArray(sArr) ? sArr : []).filter((_, idx) => !rmSet.has(idx));
      sParsed.entries.set("patches/bank.json", enc.encode(JSON.stringify(serializeBankPatches(kept))));
      await driver.writeFileAtomic(sourceBank.relPath, bytesToBase64(writeZipStoreEntries(sParsed.entries)), "base64");
    }
  }
  await refresh?.();
  setStatus?.(`Merged ${m.addedCount} preset(s) into ${targetBank.name}`);
  return { added: m.addedCount, skippedDuplicates: m.skippedDuplicates, overflow: m.overflowCount };
}
