/**
 * @file workspaceBackup.js
 * @brief Backup y restauración de workspace en .abdbackup.zip (JUCE-free).
 */

import {
  readZipStoreEntries,
  writeZipStoreEntries,
  parseAbdbankBytes,
  bytesToBase64,
  base64ToBytes,
} from "./zipStoreCodec.js";

const enc = new TextEncoder();
const dec = new TextDecoder();

async function readTree(driver) {
  const tree = (await driver.listTree?.()) || { items: [] };
  const files = {};
  for (const item of tree.items) {
    if (item.isBuiltIn) continue;
    const rec = await driver.readFile(item.relPath, "base64").catch(() => null);
    if (rec?.ok && rec.content) files[item.relPath] = base64ToBytes(rec.content);
  }
  return files;
}

function bankMeta(bytes, relPath) {
  try {
    const p = parseAbdbankBytes(bytes, relPath);
    if (!p || !p.isZip) return null;
    const m = p.manifest || {};
    return {
      modelId: String(m.modelId || ""),
      revision: String(m.revision || ""),
      contentHash: String(m.contentHash || ""),
      baseContentHash: String(m.baseContentHash || ""),
    };
  } catch {
    return null;
  }
}

const readJsonSafe = (bytes) => {
  try {
    return JSON.parse(dec.decode(bytes));
  } catch {
    return null;
  }
};
const extOf = (ext, fb = ".webp") =>
  ext ? (String(ext).startsWith(".") ? String(ext).toLowerCase() : `.${String(ext).toLowerCase()}`) : fb;
const addCoverRefs = (obj, refs) =>
  ["coverRelPath", "logoDarkRelPath", "logoLightRelPath"].forEach((k) => {
    if (typeof obj?.[k] === "string" && obj[k].startsWith("_covers/")) refs.add(obj[k]);
  });

function collectAbdbankCasRefs(bytes, rel, refs) {
  try {
    const p = parseAbdbankBytes(bytes, rel);
    if (!p?.isZip) return;
    for (const k of p.entries.keys()) {
      if (k.startsWith("_originals/") || k.startsWith("_covers/")) refs.add(k);
    }
    for (const s of p.manifest?.sources || []) {
      if (s?.sourceHash) refs.add(`_originals/${s.sourceHash}${extOf(s.ext, ".bin")}`);
      if (s?.fileName) refs.add(`_originals/${s.fileName}`);
    }
    if (p.manifest?.coverHash) refs.add(`_covers/${p.manifest.coverHash}${extOf(p.manifest.coverExt, ".webp")}`);
  } catch {
    /* ignore */
  }
}

export async function createWorkspaceBackup({
  driver,
  scopeModels = [],
  selectedModels = null,
  selectedBanks = null,
} = {}) {
  const files = await readTree(driver);
  const zip = new Map();
  const manifest = { schemaVersion: 1, createdAt: new Date().toISOString(), scopeModels, items: [] };
  const modelFilter = scopeModels.length ? scopeModels : selectedModels?.length ? selectedModels : [];
  const bankRels = [];
  const includedBrands = new Set();
  for (const [rel, bytes] of Object.entries(files)) {
    if (!rel.endsWith(".abdbank") || (selectedBanks?.length && !selectedBanks.includes(rel))) continue;
    const m = bankMeta(bytes, rel);
    if (!m || (modelFilter.length && m.modelId && !modelFilter.includes(m.modelId))) continue;
    manifest.items.push({ relPath: rel, kind: "bank", ...m, size: bytes.length });
    bankRels.push(rel);
    if (!rel.startsWith("_") && rel.includes("/")) includedBrands.add(rel.split("/")[0]);
  }
  const refs = new Set();
  for (const rel of bankRels) {
    zip.set(rel, files[rel]);
    collectAbdbankCasRefs(files[rel], rel, refs);
  }
  for (const [rel, bytes] of Object.entries(files)) {
    if (!rel.endsWith("/model.json") && rel !== "model.json") continue;
    const obj = readJsonSafe(bytes);
    const mid = String(obj?.modelId || rel.split("/").slice(-2, -1)[0] || "");
    if (modelFilter.length && (!mid || !modelFilter.includes(mid))) continue;
    zip.set(rel, bytes);
    addCoverRefs(obj, refs);
    if (rel.includes("/")) includedBrands.add(rel.split("/")[0]);
  }
  for (const [rel, bytes] of Object.entries(files)) {
    if (!rel.endsWith("/brand.json") && rel !== "brand.json") continue;
    if (modelFilter.length && rel.includes("/") && !includedBrands.has(rel.split("/")[0])) continue;
    zip.set(rel, bytes);
    addCoverRefs(readJsonSafe(bytes), refs);
  }
  const fullBackup = modelFilter.length === 0 && !selectedBanks?.length;
  for (const [rel, bytes] of Object.entries(files)) {
    if ((rel.startsWith("_originals/") || rel.startsWith("_covers/")) && (fullBackup || refs.has(rel)))
      zip.set(rel, bytes);
  }
  for (const ref of refs) {
    if (zip.has(ref)) continue;
    const rec = await driver.readFile(ref, "base64").catch(() => null);
    if (rec?.ok && rec.content) zip.set(ref, base64ToBytes(rec.content));
  }
  zip.set("backup.manifest.json", enc.encode(JSON.stringify(manifest)));
  return writeZipStoreEntries(zip);
}

export async function inspectBackupRestorePlan({ driver, backupBytes, scopeModels = [] } = {}) {
  const u8 = backupBytes instanceof Uint8Array ? backupBytes : new Uint8Array(backupBytes || 0);
  const entries = readZipStoreEntries(u8);
  if (!entries || entries.size === 0) throw new Error("Invalid backup archive");
  const manifestBytes = entries.get("backup.manifest.json");
  const manifest = manifestBytes ? JSON.parse(dec.decode(manifestBytes)) : {};

  const out = [];
  for (const [relPath, bBytes] of entries.entries()) {
    if (relPath === "backup.manifest.json") continue;
    if (scopeModels.length) {
      const m = bankMeta(bBytes, relPath);
      if (m && m.modelId && !scopeModels.includes(m.modelId)) continue;
    }

    let status = "new";
    let modelId = "",
      backupRev = "",
      currentRev = "",
      backupHash = "",
      currentHash = "";
    const m = bankMeta(bBytes, relPath);
    if (m) {
      modelId = m.modelId;
      backupRev = m.revision;
      backupHash = m.contentHash;
    }

    try {
      const cur = await driver.readFile(relPath, "base64").catch(() => null);
      if (!cur?.ok || !cur.content) {
        status = "new";
      } else {
        const cBytes = base64ToBytes(cur.content);
        const eq = cBytes.length === bBytes.length && cBytes.every((b, i) => b === bBytes[i]);
        if (eq) status = "unchanged";
        else {
          const cm = bankMeta(cBytes, relPath);
          currentRev = cm ? cm.revision : "";
          currentHash = cm ? cm.contentHash : "";
          if (backupHash && currentHash && backupHash !== currentHash) {
            const currentDescendsFromBackup = currentHash === (m.baseContentHash || "");
            const backupDescendsFromCurrent = backupHash === (cm?.baseContentHash || "");
            status = currentDescendsFromBackup
              ? "newer_in_backup"
              : backupDescendsFromCurrent
                ? "older_in_backup"
                : "conflict";
          } else {
            status = "newer_in_backup";
          }
        }
      }
    } catch {
      status = "conflict";
    }

    out.push({ relPath, modelId, status, backupRev, currentRev, backupHash, currentHash });
  }

  return { manifest, entries: out };
}

export async function applyWorkspaceBackup({
  driver,
  backupBytes,
  scopeModels = [],
  selectedRelPaths = null,
  conflictStrategy = "skip",
} = {}) {
  const u8 = backupBytes instanceof Uint8Array ? backupBytes : new Uint8Array(backupBytes || 0);
  const entries = readZipStoreEntries(u8);
  if (!entries || entries.size === 0) throw new Error("Invalid backup archive");

  const toRestore = new Set();
  const baseList = selectedRelPaths?.length ? selectedRelPaths : Array.from(entries.keys());
  for (const rel of baseList) {
    if (rel === "backup.manifest.json") continue;
    const raw = entries.get(rel);
    if (!raw) continue;
    if (scopeModels.length && rel.endsWith(".abdbank")) {
      const m = bankMeta(raw, rel);
      if (m?.modelId && !scopeModels.includes(m.modelId)) continue;
    }
    toRestore.add(rel);
    if (rel.endsWith(".abdbank")) {
      const segs = rel.split("/");
      if (segs.length >= 2) {
        toRestore.add(`${segs[0]}/brand.json`);
        toRestore.add(`${segs[0]}/${segs[1]}/model.json`);
      }
      collectAbdbankCasRefs(raw, rel, toRestore);
    }
  }

  const applied = [],
    skipped = [],
    errors = [];
  for (const relPath of toRestore) {
    if (relPath === "backup.manifest.json") continue;
    const bytes = entries.get(relPath);
    if (!bytes) continue;
    try {
      const cur = await driver.readFile(relPath, "base64").catch(() => null);
      const exists = cur?.ok && cur.content;
      if (exists) {
        if (conflictStrategy === "skip") {
          skipped.push(relPath);
          continue;
        }
        if (conflictStrategy === "keepBoth") {
          const i = relPath.lastIndexOf(".");
          const target = relPath.slice(0, i) + `_restored_${Date.now()}` + relPath.slice(i);
          await driver.writeFileAtomic(target, bytesToBase64(bytes), "base64");
          applied.push(target);
          continue;
        }
      }
      await driver.writeFileAtomic(relPath, bytesToBase64(bytes), "base64");
      applied.push(relPath);
    } catch (e) {
      errors.push({ relPath, error: e?.message || "Write failed" });
    }
  }

  return { applied, skipped, errors };
}
