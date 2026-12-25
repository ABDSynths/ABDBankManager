/**
 * Shared manifest and ZIP asset builders for exportEngine.
 */

import { getHardwareIds } from "../contracts/modelContracts.js";
import { resolveSlotIdentity } from "./slotProfiles.js";

export function buildPatchManifestEntries(zip, patches, bank, { filePrefix = "", addressPrefix = "0" } = {}) {
  const patchEntries = [];
  for (let i = 0; i < patches.length; i++) {
    const p = patches[i];
    const filename = `${filePrefix}patch_${String(i).padStart(3, "0")}.bin`;
    if (p.rawData && p.rawData.length > 0) {
      zip.file(filename, p.rawData);
    }
    const identity = resolveSlotIdentity(p, bank, p?.rawData);
    patchEntries.push({
      index: p.index ?? i,
      name: p.name,
      address: p.address || `${addressPrefix}:${i}`,
      category: p.category || "Other",
      author: p.author || "",
      tags: p.tags || [],
      notes: p.notes || "",
      isFavorite: p.isFavorite || false,
      rating: p.rating || 0,
      rawDataFile: filename,
      modelId: identity.modelId || bank.modelId || null,
      profile: identity.profile ?? null,
      parameters: p.parameters || {},
      fingerprint: p.fingerprint || null,
      versionNumber: p.versionNumber || 1,
      previousVersionId: p.previousVersionId || null,
    });
  }
  return patchEntries;
}

export function extractBankImageToZip(zip, bank, filePrefix = "") {
  if (!bank.imageUrl) return null;
  const imageMime = bank.imageUrl.match(/^data:(image\/(?:jpeg|png|webp));/i)?.[1]?.toLowerCase() || "image/webp";
  const imageExtension = imageMime === "image/jpeg" ? "jpg" : imageMime.split("/")[1];
  const imgPath = `${filePrefix}image.${imageExtension}`;
  const base64 = bank.imageUrl.split(",")[1];
  if (!base64) return null;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j);
  zip.file(imgPath, bytes);
  return imgPath;
}

export function buildBankManifestMeta(bank, patchCount, imageFile) {
  return {
    id: bank.id,
    name: bank.name,
    modelId: bank.modelId,
    hardwareIds: bank.hardwareIds?.length ? bank.hardwareIds : bank.modelId ? getHardwareIds(bank.modelId) : [],
    manufacturer: bank.manufacturer,
    isFactory: bank.isFactory || false,
    isLocked: bank.isLocked || false,
    includeInBundle: bank.includeInBundle ?? bank.isFactory ?? false,
    creationDate: bank.creationDate || new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    patchCount,
    source: bank.source || null,
    description: bank.description || "",
    bankAuthor: bank.bankAuthor || "",
    license: bank.license || "",
    tags: bank.tags || [],
    bankNotes: bank.bankNotes || "",
    firmwareCompat: bank.firmwareCompat || "",
    knownIssues: bank.knownIssues || "",
    imageUrl: imageFile || null,
  };
}
