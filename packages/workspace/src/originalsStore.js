/**
 * @file originalsStore.js
 * @brief Almacén CAS (_originals/ y _covers/) e hidratación portable para exportación .abdbank.
 */

import { computeBinaryHash } from "./importDedupe.js";
import { base64ToBytes, bytesToBase64, parseAbdbankBytes, writeZipStoreEntries } from "./zipStoreCodec.js";

const enc = new TextEncoder();
const COVER_MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const normExt = (ext, fb = ".bin") =>
  ext ? (String(ext).startsWith(".") ? String(ext).toLowerCase() : `.${String(ext).toLowerCase()}`) : fb;

export function buildOriginalRelPath(sourceHash, ext = "") {
  return `_originals/${sourceHash}${normExt(ext, ".bin")}`;
}

export function buildCoverRelPath(coverHash, ext = ".webp") {
  return `_covers/${coverHash}${normExt(ext, ".webp")}`;
}

async function storeCasBlob(driver, relPath, bytes) {
  if (typeof driver?.readFile === "function") {
    const existing = await driver.readFile(relPath, "base64").catch(() => null);
    if (existing?.ok && existing.content) return true;
  }
  await driver?.writeFileAtomic?.(relPath, bytesToBase64(bytes), "base64");
  return false;
}

export async function storeOriginalBlob(driver, { bytes, ext = "", sourceHash = "" }) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  const hash = sourceHash || (await computeBinaryHash(u8));
  const relPath = buildOriginalRelPath(hash, ext);
  const existed = await storeCasBlob(driver, relPath, u8);
  return { sourceHash: hash, relPath, existed };
}

export async function storeCoverBlob(driver, { bytes, ext = ".webp", coverHash = "" }) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  const cleanExt = normExt(ext, ".webp");
  const hash = coverHash || (await computeBinaryHash(u8));
  const relPath = buildCoverRelPath(hash, cleanExt);
  const existed = await storeCasBlob(driver, relPath, u8);
  return { coverHash: hash, ext: cleanExt, relPath, existed };
}

export async function readCoverDataUrl(driver, { coverHash = "", ext = ".webp" }) {
  if (!coverHash || typeof driver?.readFile !== "function") return null;
  const cleanExt = normExt(ext, ".webp");
  const res = await driver.readFile(buildCoverRelPath(coverHash, cleanExt), "base64").catch(() => null);
  if (!res?.ok || !res.content) return null;
  return `data:${COVER_MIME[cleanExt] || "image/webp"};base64,${res.content}`;
}

export async function extractAbdbankCoverToStore(driver, parsedZip) {
  if (!parsedZip?.isZip) return null;
  const coverKey = ["cover.webp", "cover.png", "cover.jpg", "cover.jpeg"].find((k) => parsedZip.entries?.has?.(k));
  if (!coverKey) return null;
  const ext = coverKey.slice(coverKey.lastIndexOf(".")).toLowerCase();
  const stored = await storeCoverBlob(driver, {
    bytes: parsedZip.entries.get(coverKey),
    ext,
    coverHash: parsedZip.manifest?.coverHash || "",
  });
  return { coverHash: stored.coverHash, coverExt: stored.ext };
}

export async function storeCoverDataUrl(driver, dataUrl) {
  const m = String(dataUrl || "").match(/^data:image\/(webp|png|jpe?g|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (!m) return null;
  const sub = m[1].toLowerCase();
  const ext = sub === "jpeg" ? ".jpg" : sub === "svg+xml" ? ".svg" : `.${sub}`;
  return storeCoverBlob(driver, { bytes: base64ToBytes(m[2]), ext });
}

export async function extractAbdbankSourcesToStore(driver, parsedZip, fallbackExt = ".abdbank") {
  const out = [];
  if (!parsedZip?.isZip) return out;
  const now = new Date().toISOString();
  const existing = new Map((parsedZip.manifest?.sources || []).map((s) => [s?.fileName, s]));
  for (const [key, bytes] of parsedZip.entries?.entries?.() || []) {
    if (!key.startsWith("source/")) continue;
    const fileName = key.slice("source/".length);
    if (!fileName) continue;
    const dot = fileName.lastIndexOf(".");
    const ext = dot > 0 ? fileName.slice(dot).toLowerCase() : fallbackExt;
    const stored = await storeOriginalBlob(driver, {
      bytes,
      ext,
      sourceHash: existing.get(fileName)?.sourceHash || "",
    });
    out.push({
      fileName,
      ext,
      sizeBytes: bytes.length,
      sourceHash: stored.sourceHash,
      addedAt: existing.get(fileName)?.addedAt || now,
    });
  }
  return out;
}

export async function readOriginalBlob(driver, { sourceHash = "", ext = "", fileName = "", bankRelPath = "" }) {
  if (sourceHash && typeof driver?.readFile === "function") {
    const res = await driver.readFile(buildOriginalRelPath(sourceHash, ext), "base64").catch(() => null);
    if (res?.ok && res.content) return base64ToBytes(res.content);
  }
  if (bankRelPath && /\.abdbank$/i.test(bankRelPath) && typeof driver?.readFile === "function") {
    const res = await driver.readFile(bankRelPath, "base64").catch(() => null);
    if (res?.ok && res.content) {
      const parsed = parseAbdbankBytes(base64ToBytes(res.content), bankRelPath);
      const hit = parsed?.entries?.get(`source/${fileName}`);
      if (hit) return hit;
    }
  }
  return null;
}

export async function hydrateAbdbankPortable({ driver, bankBytes, bankName = "bank.abdbank" }) {
  const parsed = parseAbdbankBytes(bankBytes, bankName);
  if (!parsed?.isZip) return bankBytes;
  const sources = Array.isArray(parsed.manifest?.sources) ? parsed.manifest.sources : [];
  for (const src of sources) {
    if (!src?.fileName || parsed.entries.has(`source/${src.fileName}`)) continue;
    const blob = await readOriginalBlob(driver, {
      sourceHash: src.sourceHash || "",
      ext: src.ext || "",
      fileName: src.fileName,
    });
    if (blob) parsed.entries.set(`source/${src.fileName}`, blob);
  }
  const coverHash = parsed.manifest?.coverHash || "";
  const coverExt = normExt(parsed.manifest?.coverExt, ".webp");
  let coverEntry = ["cover.webp", "cover.png", "cover.jpg", "cover.jpeg"].find((k) => parsed.entries.has(k));
  if (!coverEntry && coverHash && typeof driver?.readFile === "function") {
    const cRes = await driver.readFile(buildCoverRelPath(coverHash, coverExt), "base64").catch(() => null);
    if (cRes?.ok && cRes.content) {
      coverEntry = `cover${coverExt}`;
      parsed.entries.set(coverEntry, base64ToBytes(cRes.content));
    }
  }
  const nextManifest = {
    ...(parsed.manifest || {}),
    packaging: "portable",
    ...(coverEntry ? { cover: coverEntry } : {}),
  };
  parsed.entries.set("manifest.json", enc.encode(JSON.stringify(nextManifest, null, 2)));
  return writeZipStoreEntries(parsed.entries);
}
