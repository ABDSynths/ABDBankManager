/**
 * @file bankClassifier.js
 * @brief Clasificación jerárquica <Brand>/<Model>/<Banks|Presets|Tapes>/<Group>/ y legacy <modelId>/<origin>/.
 */

import { storeCoverBlob } from "./originalsStore.js";
import { isStructuredRomplerManifest } from "./romplerBankHelper.js";
import { base64ToBytes, bytesToBase64, parseAbdbankBytes, writeZipStoreEntries } from "./zipStoreCodec.js";

const enc = new TextEncoder();
const COVER_KEYS = ["cover.webp", "cover.png", "cover.jpg", "cover.jpeg"];

export function slugifySegment(text, fallback = "untitled") {
  const s = String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || fallback;
}

export function sanitizeFolderName(text, fallback = "Untitled") {
  const s = String(text || "")
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return s || fallback;
}

const ORIGIN_CASE_MAP = {
  user: "User",
  official: "Official",
  commercial: "Commercial",
  community: "Community",
  tapes: "Tapes",
};

export function buildClassifiedFolder({
  brand = "",
  manufacturer = "",
  modelName = "",
  modelId = "",
  kind = "Banks",
  origin = "user",
  libraryName = "",
  author = "",
} = {}) {
  const effectiveBrand = brand || manufacturer;
  if (effectiveBrand) {
    const b = sanitizeFolderName(effectiveBrand);
    const m = sanitizeFolderName(modelName || modelId, "Unassigned");
    const k = sanitizeFolderName(kind || "Banks", "Banks");
    const rawOrigin = sanitizeFolderName(origin || "User", "User");
    const g = ORIGIN_CASE_MAP[rawOrigin.toLowerCase()] || rawOrigin;
    const sub = libraryName || author ? sanitizeFolderName(libraryName || author, "") : "";
    return sub ? `${b}/${m}/${k}/${g}/${sub}` : `${b}/${m}/${k}/${g}`;
  }
  const m = slugifySegment(modelId, "unassigned");
  const o = slugifySegment(origin, "user");
  const sub = slugifySegment(libraryName || author, "");
  return sub ? `${m}/${o}/${sub}` : `${m}/${o}`;
}

function dataUrlToCover(dataUrl) {
  const m = String(dataUrl || "").match(/^data:image\/(webp|png|jpe?g);base64,([A-Za-z0-9+/=]+)$/i);
  if (!m) return null;
  const sub = m[1].toLowerCase();
  return { ext: sub === "jpeg" ? ".jpg" : `.${sub}`, bytes: base64ToBytes(m[2]) };
}

export async function classifyBank({ driver, relPath, metadata = {}, moveFile = true, overwrite = false } = {}) {
  if (!driver || !relPath) throw new Error("driver and relPath are required");
  const modelId = metadata.modelId;
  if (!modelId) throw new Error("modelId is required for classification");

  const fileName = relPath.split("/").pop();
  const targetDir = buildClassifiedFolder(metadata);
  const computedTarget = `${targetDir}/${fileName}`;
  const samePath = computedTarget.toLowerCase() === String(relPath).toLowerCase();
  const targetRelPath = moveFile && !samePath ? computedTarget : relPath;
  const effectiveDir = targetRelPath.includes("/") ? targetRelPath.slice(0, targetRelPath.lastIndexOf("/")) : "";

  if (moveFile && !samePath) {
    const moveRes = await driver.moveItem(relPath, targetRelPath, { overwrite });
    if (moveRes?.ok === false) throw new Error(moveRes.error || "Move failed");
  }

  const parsedCover = dataUrlToCover(metadata.coverDataUrl);
  const storedCover = parsedCover ? await storeCoverBlob(driver, parsedCover) : null;
  const clearCover = metadata.coverDataUrl === "";
  if (metadata.libraryName || metadata.updateLibraryMeta) {
    const libJson = {
      schemaVersion: 1,
      name: metadata.libraryName || metadata.author || "Collection",
      modelId,
      ...(metadata.brand || metadata.manufacturer ? { brand: metadata.brand || metadata.manufacturer } : {}),
      ...(metadata.modelName ? { modelName: metadata.modelName } : {}),
      ...(metadata.kind ? { kind: metadata.kind } : {}),
      origin: metadata.origin || "user",
      author: metadata.author || "",
      description: metadata.description || "",
      tags: Array.isArray(metadata.tags) ? metadata.tags : [],
      ...(storedCover ? { coverHash: storedCover.coverHash, coverExt: storedCover.ext } : {}),
    };
    await driver.writeFileAtomic(`${effectiveDir}/library.json`, JSON.stringify(libJson, null, 2), "utf8");
  }

  const isAbdbank = /\.abdbank$/i.test(targetRelPath);
  if (isAbdbank) {
    const readRes = await driver.readFile(targetRelPath, "base64");
    const rawBytes = readRes?.ok ? base64ToBytes(readRes.content) : new Uint8Array(0);
    const parsed = parseAbdbankBytes(rawBytes, fileName);
    if (parsed?.isZip) {
      const nowIso = new Date().toISOString();
      const isRompler = isStructuredRomplerManifest(parsed.manifest);
      const nextManifest = {
        ...parsed.manifest,
        schemaVersion: isRompler ? parsed.manifest.schemaVersion || "1.0.0" : 2,
        bankName: metadata.displayName || metadata.bankName || parsed.manifest.bankName,
        modelId,
        ...(metadata.brand || metadata.manufacturer || parsed.manifest.brand
          ? { brand: metadata.brand || metadata.manufacturer || parsed.manifest.brand }
          : {}),
        ...(metadata.modelName || parsed.manifest.modelName
          ? { modelName: metadata.modelName || parsed.manifest.modelName }
          : {}),
        ...(metadata.kind || parsed.manifest.kind ? { kind: metadata.kind || parsed.manifest.kind } : {}),
        origin: metadata.origin || parsed.manifest.origin || "user",
        libraryName: metadata.libraryName ?? parsed.manifest.libraryName ?? "",
        author: metadata.author ?? parsed.manifest.author ?? "",
        source: metadata.source ?? parsed.manifest.source ?? "",
        license: metadata.license ?? parsed.manifest.license ?? "",
        description: metadata.description ?? parsed.manifest.description ?? "",
        firmwareCompatible: metadata.firmwareCompatible ?? parsed.manifest.firmwareCompatible ?? "",
        knownIssues: metadata.knownIssues ?? parsed.manifest.knownIssues ?? "",
        notes: metadata.notes ?? parsed.manifest.notes ?? "",
        tags: Array.isArray(metadata.tags) ? metadata.tags : parsed.manifest.tags || [],
        createdAt: parsed.manifest.createdAt || metadata.createdAt || nowIso,
        updatedAt: nowIso,
        ...(storedCover ? { coverHash: storedCover.coverHash, coverExt: storedCover.ext } : {}),
      };
      if (storedCover || clearCover) {
        delete nextManifest.cover;
        if (clearCover) {
          delete nextManifest.coverHash;
          delete nextManifest.coverExt;
        }
        for (const ck of COVER_KEYS) parsed.entries.delete(ck);
      }
      parsed.entries.set("manifest.json", enc.encode(JSON.stringify(nextManifest, null, 2)));
      const repacked = writeZipStoreEntries(parsed.entries);
      await driver.writeFileAtomic(targetRelPath, bytesToBase64(repacked), "base64");
      return { ok: true, relPath: targetRelPath, mode: "abdbank-zip", manifest: nextManifest };
    }
  }

  const nowIso = new Date().toISOString();
  const prevSidecarRes = await driver.readFile(`${targetRelPath}.meta.json`, "utf8").catch(() => null);
  let prevSidecar = {};
  try {
    if (prevSidecarRes?.ok && prevSidecarRes.content) prevSidecar = JSON.parse(prevSidecarRes.content);
  } catch {
    prevSidecar = {};
  }
  const sidecar = {
    schemaVersion: 1,
    displayName: metadata.displayName || metadata.bankName || fileName,
    modelId,
    ...(metadata.brand || metadata.manufacturer ? { brand: metadata.brand || metadata.manufacturer } : {}),
    ...(metadata.modelName ? { modelName: metadata.modelName } : {}),
    ...(metadata.kind ? { kind: metadata.kind } : {}),
    origin: metadata.origin || "user",
    libraryName: metadata.libraryName || "",
    author: metadata.author || "",
    source: metadata.source ?? prevSidecar.source ?? "",
    license: metadata.license ?? prevSidecar.license ?? "",
    description: metadata.description || "",
    firmwareCompatible: metadata.firmwareCompatible ?? prevSidecar.firmwareCompatible ?? "",
    knownIssues: metadata.knownIssues ?? prevSidecar.knownIssues ?? "",
    notes: metadata.notes ?? prevSidecar.notes ?? "",
    tags: Array.isArray(metadata.tags) ? metadata.tags : [],
    createdAt: prevSidecar.createdAt || metadata.createdAt || nowIso,
    updatedAt: nowIso,
    ...(!clearCover && (storedCover?.coverHash || prevSidecar.coverHash)
      ? {
          coverHash: storedCover?.coverHash || prevSidecar.coverHash,
          coverExt: storedCover?.ext || prevSidecar.coverExt || ".webp",
        }
      : {}),
    manualOverride: Boolean(metadata.manualOverride),
  };
  await driver.writeFileAtomic(`${targetRelPath}.meta.json`, JSON.stringify(sidecar, null, 2), "utf8");
  return { ok: true, relPath: targetRelPath, mode: "sidecar", sidecar };
}
