/**
 * JSON bank/patch importer.
 */

import { getModelContract, getHardwareIds } from "../contracts/modelContracts.js";
import { generatePatchName } from "./patchNaming.js";
import { calculateFingerprint } from "./fingerprint.js";
import { resolveSlotIdentity } from "./slotProfiles.js";
import {
  MAX_FILE_SIZE,
  MAX_PATCH_SIZE,
  MAX_PATCHES_PER_BANK,
  getFileSize,
  sanitizeString,
} from "./importValidation.js";

export async function importJson(file) {
  try {
    const fileSize = getFileSize(file);
    if (fileSize !== null && fileSize > MAX_FILE_SIZE) {
      return { success: false, error: `File too large: máximo ${MAX_FILE_SIZE / 1024 / 1024} MB` };
    }
    const text = await file.text();
    const data = JSON.parse(text);

    const modelId = data.modelId || data.bank?.modelId || "unknown";
    const bank = {
      id: data.id || data.bank?.id || crypto.randomUUID(),
      name: sanitizeString(data.name || data.bank?.name || file.name.replace(".json", ""), "Untitled"),
      modelId,
      hardwareIds: data.hardwareIds || data.bank?.hardwareIds || (modelId !== "unknown" ? getHardwareIds(modelId) : []),
      manufacturer: data.manufacturer || data.bank?.manufacturer || "Unknown",
      isFactory: false,
      source: file.name,
      creationDate: new Date().toISOString(),
    };

    const rawPatches = data.patches || data;
    if (!Array.isArray(rawPatches)) {
      return { success: false, error: "JSON no contiene array de patches" };
    }
    if (rawPatches.length > MAX_PATCHES_PER_BANK) {
      return { success: false, error: `Too many patches: máximo ${MAX_PATCHES_PER_BANK}` };
    }

    const bankContract = getModelContract(modelId);
    const patches = await Promise.all(
      rawPatches.map(async (p, i) => {
        const rawData = p.rawData ? new Uint8Array(p.rawData) : new Uint8Array(0);
        if (rawData.byteLength > MAX_PATCH_SIZE) throw new Error(`Patch too large at index ${i}`);
        const identity = resolveSlotIdentity(p, bank, rawData);
        const contract = getModelContract(identity.modelId) || bankContract;
        return {
          id: crypto.randomUUID(),
          index: p.index ?? i,
          name: sanitizeString(p.name) || generatePatchName(contract, p.index ?? i),
          category: sanitizeString(p.category, "Other"),
          author: sanitizeString(p.author),
          tags: Array.isArray(p.tags) ? p.tags.map((tag) => sanitizeString(tag)).filter(Boolean) : [],
          notes: sanitizeString(p.notes),
          rawData,
          modelId: identity.modelId,
          profile: identity.profile,
          hardwareIds: p.hardwareIds || (identity.modelId ? getHardwareIds(identity.modelId) : bank.hardwareIds),
          parameters: p.parameters || {},
          fingerprint: p.fingerprint || (await calculateFingerprint(rawData, contract)),
          isFavorite: p.isFavorite || false,
          rating: p.rating || 0,
          versionNumber: p.versionNumber || 1,
        };
      }),
    );

    return { success: true, bank, patches, warnings: [] };
  } catch (e) {
    return { success: false, error: `Error reading JSON: ${e.message}` };
  }
}
