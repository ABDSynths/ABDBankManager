/**
 * @file standaloneBankExport.js
 * @brief Exportación portable (.abdbank con _originals/), descarga desde CAS/source/, restauración y fusión entre bancos.
 */

import { encodeSysexToSmf } from "@abdsynths/shared/bank-manager-core";
import {
  base64ToBytes,
  bytesToBase64,
  computeParsedContentHash,
  hydrateAbdbankPortable,
  mergePresetsIntoBank,
  parseAbdbankBytes,
  readOriginalBlob,
  serializeBankPatches,
  writeZipStoreEntries,
} from "@abdsynths/bank-manager-workspace";

const enc = new TextEncoder();
const dec = new TextDecoder();
const safeSlug = (v, fb = "bank") => String(v || fb).replace(/[^a-zA-Z0-9_-]/g, "_");

function triggerDownload(blob, fileName) {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function exportStandaloneBankPortable({ driver, bank, presets = [], setStatus }) {
  const slug = safeSlug(bank?.name, "bank");
  if (driver && bank?.relPath && /\.abdbank$/i.test(bank.relPath)) {
    const res = await driver.readFile(bank.relPath, "base64");
    if (res?.ok && res.content) {
      const portable = await hydrateAbdbankPortable({
        driver,
        bankBytes: base64ToBytes(res.content),
        bankName: bank.name,
      });
      triggerDownload(new Blob([portable], { type: "application/zip" }), `${slug}.abdbank`);
      setStatus?.(`Exported ${slug}.abdbank (portable)`);
      return true;
    }
  }
  const manifest = {
    schemaVersion: 2,
    packaging: "portable",
    bankName: bank?.name || slug,
    modelId: bank?.modelId || "",
    brand: bank?.brand || "",
    modelName: bank?.modelName || "",
    kind: bank?.kind || "Banks",
    origin: bank?.origin || "user",
    updatedAt: new Date().toISOString(),
  };
  const patches = serializeBankPatches(presets.map((p) => ({ ...p, ...(p.patchData || {}), rawData: p.rawData })));
  const zip = writeZipStoreEntries(
    new Map([
      ["manifest.json", enc.encode(JSON.stringify(manifest, null, 2))],
      ["patches/bank.json", enc.encode(JSON.stringify(patches))],
    ]),
  );
  triggerDownload(new Blob([zip], { type: "application/zip" }), `${slug}.abdbank`);
  setStatus?.(`Exported ${slug}.abdbank`);
  return true;
}

export async function downloadStandaloneBankSource({ driver, bank, fileName, setStatus }) {
  if (!driver || !bank?.relPath || !fileName) return false;
  const srcMeta = (bank.sources || []).find((s) => s?.fileName === fileName) || {};
  let payload = await readOriginalBlob(driver, {
    sourceHash: srcMeta.sourceHash || "",
    ext: srcMeta.ext || "",
    fileName,
    bankRelPath: bank.relPath,
  });
  if (!payload && !/\.abdbank$/i.test(bank.relPath)) {
    const res = await driver.readFile(bank.relPath, "base64");
    if (res?.ok && res.content) payload = base64ToBytes(res.content);
  }
  if (!payload) return false;
  triggerDownload(new Blob([payload], { type: "application/octet-stream" }), fileName);
  setStatus?.(`Downloaded ${fileName}`);
  return true;
}

export function exportStandaloneBankArtifact({ bank, presets = [], format, setStatus }) {
  const slug = safeSlug(bank?.name, "bank");
  const frames = presets
    .map((p) => p?.rawData || p?.patchData?.rawData)
    .filter((r) => r && r.length)
    .map((r) => (r instanceof Uint8Array ? r : new Uint8Array(r)));
  if (format === "syx" && frames.length) {
    const joined = new Uint8Array(frames.reduce((s, f) => s + f.length, 0));
    let off = 0;
    for (const f of frames) {
      joined.set(f, off);
      off += f.length;
    }
    triggerDownload(new Blob([joined], { type: "application/octet-stream" }), `${slug}.syx`);
    setStatus?.(`Exported ${slug}.syx`);
    return true;
  }
  if (format === "mid" && frames.length) {
    triggerDownload(new Blob([encodeSysexToSmf(frames)], { type: "audio/midi" }), `${slug}.mid`);
    setStatus?.(`Exported ${slug}.mid`);
    return true;
  }
  if (format === "csv") {
    const escCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      "Index,Slot,Name,Category,Favorite",
      ...presets.map((p, i) =>
        [
          i + 1,
          escCsv(p?.slotLabel || i + 1),
          escCsv(p?.name || ""),
          escCsv(p?.category || ""),
          p?.isFavorite ? "true" : "false",
        ].join(","),
      ),
    ];
    triggerDownload(new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" }), `${slug}.csv`);
    setStatus?.(`Exported ${slug}.csv`);
    return true;
  }
  return false;
}

export async function restoreStandaloneBankFromOriginal({ driver, bank, registry, refresh, selectBank, setStatus }) {
  if (!driver || !bank?.relPath || !/\.abdbank$/i.test(bank.relPath)) return false;
  const res = await driver.readFile(bank.relPath, "base64");
  if (!res?.ok || !res.content) return false;
  const parsed = parseAbdbankBytes(base64ToBytes(res.content), bank.name);
  if (!parsed?.isZip) return false;
  const srcMeta = parsed.manifest?.sources?.[0] || { fileName: parsed.manifest?.sourceFile || "" };
  if (!srcMeta?.fileName) return false;
  const srcBytes = await readOriginalBlob(driver, {
    sourceHash: srcMeta.sourceHash || "",
    ext: srcMeta.ext || "",
    fileName: srcMeta.fileName,
    bankRelPath: bank.relPath,
  });
  if (!srcBytes) return false;
  const dot = srcMeta.fileName.lastIndexOf(".");
  const decoded = registry?.decodeFile?.(srcBytes, {
    name: srcMeta.fileName,
    ext: dot >= 0 ? srcMeta.fileName.slice(dot).toLowerCase() : "",
  });
  if (!decoded || !Array.isArray(decoded.patches)) return false;

  const baseHash =
    parsed.manifest.baseContentHash || parsed.manifest.sourceFingerprint || parsed.manifest.contentHash || "";
  const nextManifest = {
    ...parsed.manifest,
    contentHash: baseHash,
    revision: (Number(parsed.manifest.revision) || 1) + 1,
    updatedAt: new Date().toISOString(),
  };
  parsed.entries.set("manifest.json", enc.encode(JSON.stringify(nextManifest, null, 2)));
  parsed.entries.set(
    "patches/bank.json",
    enc.encode(JSON.stringify(serializeBankPatches(decoded.patches, srcMeta.sourceHash || ""))),
  );
  await driver.writeFileAtomic(bank.relPath, bytesToBase64(writeZipStoreEntries(parsed.entries)), "base64");
  await refresh?.();
  await selectBank?.(bank.relPath);
  setStatus?.(`Restored ${bank.name} from ${srcMeta.fileName}`);
  return true;
}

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
  if (!driver || !targetBank?.relPath || !/\.abdbank$/i.test(targetBank.relPath))
    return { added: 0, skippedDuplicates: 0, overflow: 0 };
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
