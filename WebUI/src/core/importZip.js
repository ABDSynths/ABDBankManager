/**
 * ZIP importers for .abdbank and .abdlibrary archives.
 */

import JSZip from "jszip";
import { getModelContract, getHardwareIds } from "../contracts/modelContracts.js";
import { generatePatchName } from "./patchNaming.js";
import { calculateFingerprint } from "./fingerprint.js";
import { resolveSlotIdentity } from "./slotProfiles.js";
import {
  MAX_ZIP_SIZE,
  MAX_PATCH_SIZE,
  MAX_IMAGE_SIZE,
  MAX_PATCHES_PER_BANK,
  MAX_BANKS_PER_LIBRARY,
  isSafePath,
  sanitizeString,
} from "./importValidation.js";

async function readAbdzip(file, expectedFormats) {
  const data = await file.arrayBuffer();
  if (data.byteLength > MAX_ZIP_SIZE) {
    return { error: `File too large: máximo ${MAX_ZIP_SIZE / 1024 / 1024} MB` };
  }

  const zip = await JSZip.loadAsync(data);
  const manifestFile = zip.file("manifest.json");
  if (!manifestFile) return { error: "Invalid file: falta manifest.json" };

  const manifest = JSON.parse(await manifestFile.async("string"));
  if (!Number.isInteger(manifest.version) || !expectedFormats.includes(manifest.format)) {
    return { error: "manifest.json tiene formato incorrecto" };
  }
  if (manifest.format === "abdbank" && ![1, 2, 3].includes(manifest.version)) {
    return { error: ".abdbank version not supported" };
  }
  if (manifest.format === "abdlibrary" && manifest.version !== 1) {
    return { error: ".abdlibrary version not supported" };
  }

  return { zip, manifest };
}

async function restoreZipBankImage(zip, imagePath) {
  if (!imagePath || !isSafePath(imagePath) || !zip.file(imagePath)) return null;
  const imgBuffer = await zip.file(imagePath).async("arraybuffer");
  if (imgBuffer.byteLength > MAX_IMAGE_SIZE) return null;
  const ext = imagePath.split(".").pop().toLowerCase();
  const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : "image/webp";
  const bytes = new Uint8Array(imgBuffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `data:${mime};base64,${btoa(binary)}`;
}

async function parseBankEntry(zip, entry, sourceName) {
  const mb = entry.bank || {};
  const imageUrl = await restoreZipBankImage(zip, mb.imageUrl);
  const modelId = sanitizeString(mb.modelId);
  const bank = {
    id: mb.id || crypto.randomUUID(),
    name: sanitizeString(mb.name, "Untitled"),
    modelId,
    hardwareIds: Array.isArray(mb.hardwareIds) ? mb.hardwareIds : modelId ? getHardwareIds(modelId) : [],
    manufacturer: sanitizeString(mb.manufacturer, "Unknown"),
    isFactory: mb.isFactory || false,
    isLocked: mb.isLocked || false,
    includeInBundle: mb.includeInBundle ?? mb.isFactory ?? false,
    source: sanitizeString(mb.source, sourceName),
    imageUrl,
    description: sanitizeString(mb.description),
    bankAuthor: sanitizeString(mb.bankAuthor),
    license: sanitizeString(mb.license),
    tags: Array.isArray(mb.tags) ? mb.tags.map((t) => sanitizeString(t)).filter(Boolean) : [],
    bankNotes: sanitizeString(mb.bankNotes),
    firmwareCompat: sanitizeString(mb.firmwareCompat),
    knownIssues: sanitizeString(mb.knownIssues),
    creationDate: mb.creationDate || new Date().toISOString(),
  };

  const patchEntries = Array.isArray(entry.patches) ? entry.patches : [];
  const patches = [];
  for (const pe of patchEntries.slice(0, MAX_PATCHES_PER_BANK)) {
    if (!isSafePath(pe.rawDataFile)) {
      console.warn(`[Import] Unsafe patch path rejected: ${pe.rawDataFile}`);
      continue;
    }
    const rawDataFile = zip.file(pe.rawDataFile);
    if (!rawDataFile) {
      console.warn(`[Import] Patch blob missing: ${pe.rawDataFile}`);
      continue;
    }
    const rawDataBuffer = await rawDataFile.async("arraybuffer");
    if (rawDataBuffer.byteLength > MAX_PATCH_SIZE) {
      console.warn(`[Import] Patch blob too large: ${pe.rawDataFile}`);
      continue;
    }
    const rawData = new Uint8Array(rawDataBuffer);
    const identity = resolveSlotIdentity({ modelId: pe.modelId, profile: pe.profile }, bank, rawData);
    const contract = getModelContract(identity.modelId) || getModelContract(bank.modelId);

    patches.push({
      id: crypto.randomUUID(),
      index: pe.index,
      name: sanitizeString(pe.name) || generatePatchName(contract, pe.index),
      category: sanitizeString(pe.category, "Other"),
      author: sanitizeString(pe.author),
      tags: Array.isArray(pe.tags) ? pe.tags.map((t) => sanitizeString(t)).filter(Boolean) : [],
      notes: sanitizeString(pe.notes),
      rawData,
      modelId: identity.modelId,
      profile: identity.profile,
      hardwareIds: Array.isArray(pe.hardwareIds)
        ? pe.hardwareIds
        : identity.modelId
          ? getHardwareIds(identity.modelId)
          : bank.hardwareIds,
      parameters: pe.parameters || {},
      fingerprint: pe.fingerprint || (await calculateFingerprint(rawData, contract)),
      isFavorite: pe.isFavorite || false,
      rating: pe.rating || 0,
      versionNumber: pe.versionNumber || 1,
    });
  }

  return { bank, patches };
}

export async function importAbdbank(file) {
  try {
    const { zip, manifest } = await readAbdzip(file, ["abdbank"]);
    if (!zip) return { success: false, error: manifest };

    if (Array.isArray(manifest.banks) && manifest.banks.length > 0) {
      if (manifest.banks.length > MAX_BANKS_PER_LIBRARY) {
        return { success: false, error: `Too many banks: máximo ${MAX_BANKS_PER_LIBRARY}` };
      }
      const banks = [];
      let patchCount = 0;
      for (const entry of manifest.banks) {
        const parsed = await parseBankEntry(zip, entry, file.name);
        banks.push(parsed);
        patchCount += parsed.patches.length;
      }
      return { success: true, banks, patchCount, warnings: [] };
    }

    const { bank, patches } = await parseBankEntry(zip, { bank: manifest.bank, patches: manifest.patches }, file.name);
    return { success: true, bank, patches, warnings: [] };
  } catch (e) {
    return { success: false, error: `Error reading .abdbank: ${e.message}` };
  }
}

export async function importLibrary(file) {
  try {
    const { zip, manifest } = await readAbdzip(file, ["abdlibrary"]);
    if (!zip) return { success: false, error: manifest };

    if (!Array.isArray(manifest.banks) || manifest.banks.length > MAX_BANKS_PER_LIBRARY) {
      return { success: false, error: `Invalid bank count: máximo ${MAX_BANKS_PER_LIBRARY}` };
    }

    const banks = [];
    let patchCount = 0;
    for (const entry of manifest.banks || []) {
      const parsed = await parseBankEntry(zip, entry, file.name);
      banks.push(parsed);
      patchCount += parsed.patches.length;
    }

    return { success: true, banks, patchCount, warnings: [] };
  } catch (e) {
    return { success: false, error: `Error reading .abdlibrary: ${e.message}` };
  }
}
