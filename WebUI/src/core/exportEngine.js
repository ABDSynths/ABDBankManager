/**
 * ABD Bank Manager — Export Engine
 * Writes .abdbank (ZIP), .abdlibrary (ZIP multi-banco), .json, .syx files
 */

import JSZip from "jszip";
import saveAs from "file-saver";
import { getModelContract, getHardwareIds } from "../contracts/modelContracts.js";
import { buildSyxFile } from "./syxExport.js";
import { resolveSlotIdentity } from "./slotProfiles.js";

export { buildSyxFile };

/** Identidad persistida del slot, con inferencia del payload para filas legadas. */
function slotIdentity(patch, bank) {
  return resolveSlotIdentity(patch, bank, patch?.rawData);
}

/**
 * Export a bank to a file — auto-detects format by extension
 */
export async function exportToFile(bank, patches, format = "abdbank") {
  switch (format) {
    case "abdbank":
      return await exportAbdbank(bank, patches);
    case "json":
      return await exportJson(bank, patches);
    case "syx":
      return await exportSyx(bank, patches);
    default:
      return { success: false, error: `Export format not supported: ${format}` };
  }
}

/**
 * Export the whole library (all banks + patches) as an .abdlibrary file.
 *
 * Formato dedicado a la librería completa (manifest `format: "abdlibrary"`):
 * `banks: [{ bank, patches }]` y los blobs en `banks/NN/patch_MMM.bin`
 * (NN = índice del banco dentro de la librería). El import (`importLibrary`)
 * reimporta todos los bancos. El `.abdbank` queda reservado a UN banco.
 */
export async function exportLibraryToFile(banks) {
  try {
    const zip = await buildLibraryZip(banks);
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
    const filename = `abd-library-${new Date().toISOString().slice(0, 10)}.abdlibrary`;
    saveAs(blob, filename);

    return { success: true, filename, size: blob.size, bankCount: banks.length };
  } catch (e) {
    return { success: false, error: `Error exporting library .abdlibrary: ${e.message}` };
  }
}

/**
 * Construye el ZIP .abdlibrary sin descargar — función pura para poder testear
 * el roundtrip export→import en Node (donde saveAs no existe).
 *
 * @param {Array<{ bank: object, patches: Array<object> }>} banks
 * @returns {Promise<JSZip>} ZIP con manifest.json + banks/NN/patch_MMM.bin
 */
export async function buildLibraryZip(banks) {
  const zip = new JSZip();
  const manifestBanks = [];

  for (let bi = 0; bi < banks.length; bi++) {
    const { bank, patches } = banks[bi];
    const prefix = `banks/${String(bi).padStart(3, "0")}`;
    const patchEntries = [];

    for (let i = 0; i < patches.length; i++) {
      const p = patches[i];
      const filename = `${prefix}/patch_${String(i).padStart(3, "0")}.bin`;

      if (p.rawData && p.rawData.length > 0) {
        zip.file(filename, p.rawData);
      }

      const identity = slotIdentity(p, bank);
      patchEntries.push({
        index: p.index ?? i,
        name: p.name,
        address: p.address || `${bi}:${i}`,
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

    // MF.5: Export bank image if present, preserving the original MIME type.
    let imageFile = null;
    if (bank.imageUrl) {
      const imageMime = bank.imageUrl.match(/^data:(image\/(?:jpeg|png|webp));/i)?.[1]?.toLowerCase() || "image/webp";
      const imageExtension = imageMime === "image/jpeg" ? "jpg" : imageMime.split("/")[1];
      const imgPath = `${prefix}/image.${imageExtension}`;
      // Data URL → base64 → binary
      const base64 = bank.imageUrl.split(",")[1];
      if (base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j);
        zip.file(imgPath, bytes);
        imageFile = imgPath;
      }
    }

    manifestBanks.push({
      bank: {
        id: bank.id,
        name: bank.name,
        modelId: bank.modelId,
        // Asociación multi-hardware (canónico + compatibles); se deriva si el banco no la trae
        hardwareIds: bank.hardwareIds?.length ? bank.hardwareIds : bank.modelId ? getHardwareIds(bank.modelId) : [],
        manufacturer: bank.manufacturer,
        isFactory: bank.isFactory || false,
        isLocked: bank.isLocked || false,
        includeInBundle: bank.includeInBundle ?? bank.isFactory ?? false,
        creationDate: bank.creationDate || new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        patchCount: patches.length,
        source: bank.source || null,
        // MF.7: Bank metadata
        description: bank.description || "",
        bankAuthor: bank.bankAuthor || "",
        license: bank.license || "",
        tags: bank.tags || [],
        bankNotes: bank.bankNotes || "",
        firmwareCompat: bank.firmwareCompat || "",
        knownIssues: bank.knownIssues || "",
        imageUrl: imageFile || null,
      },
      patches: patchEntries,
    });
  }

  const manifest = {
    version: 1,
    format: "abdlibrary",
    // Must stay in sync with FINGERPRINT_VERSION in packages/core/src/operations/fingerprint.js
    fpVersion: 1,
    library: {
      bankCount: banks.length,
      exportedAt: new Date().toISOString(),
    },
    banks: manifestBanks,
  };

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  return zip;
}

/**
 * Construye el ZIP .abdbank (monobanco v2) sin descargar — función pura para
 * compartir entre exportAbdbank y los tests de roundtrip en Node.
 */
export async function buildAbdbankZip(bank, patches) {
  const zip = new JSZip();

  const patchEntries = [];
  for (let i = 0; i < patches.length; i++) {
    const p = patches[i];
    const filename = `patch_${String(i).padStart(3, "0")}.bin`;

    if (p.rawData && p.rawData.length > 0) {
      zip.file(filename, p.rawData);
    }

    const identity = slotIdentity(p, bank);
    patchEntries.push({
      index: p.index ?? i,
      name: p.name,
      address: p.address || `0:${i}`,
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

  let imageFile = null;
  if (bank.imageUrl) {
    const imageMime = bank.imageUrl.match(/^data:(image\/(?:jpeg|png|webp));/i)?.[1]?.toLowerCase() || "image/webp";
    const imageExtension = imageMime === "image/jpeg" ? "jpg" : imageMime.split("/")[1];
    const base64 = bank.imageUrl.split(",")[1];
    if (base64) {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j);
      imageFile = `image.${imageExtension}`;
      zip.file(imageFile, bytes);
    }
  }

  const manifest = {
    version: 2,
    format: "abdbank",
    fpVersion: 1,
    bank: {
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
      patchCount: patches.length,
      source: bank.source || null,
      description: bank.description || "",
      bankAuthor: bank.bankAuthor || "",
      license: bank.license || "",
      tags: bank.tags || [],
      bankNotes: bank.bankNotes || "",
      firmwareCompat: bank.firmwareCompat || "",
      knownIssues: bank.knownIssues || "",
      imageUrl: imageFile || null,
    },
    patches: patchEntries,
    contract: (() => {
      const modelContract = bank.modelId ? getModelContract(bank.modelId) : null;
      return {
        modelId: bank.modelId,
        patchDataSize: modelContract?.patchDataSize ?? patches[0]?.rawData?.length ?? 0,
        bankCapacity: modelContract?.bankCapacity ?? patches.length,
        banksCount: modelContract?.banksCount ?? 1,
        programsPerBank: modelContract?.programsPerBank ?? patches.length,
      };
    })(),
  };

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  return zip;
}

/**
 * Export as .abdbank (ZIP with manifest.json + raw patch blobs)
 */
async function exportAbdbank(bank, patches) {
  try {
    const zip = await buildAbdbankZip(bank, patches);
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
    const filename = `${bank.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.abdbank`;
    saveAs(blob, filename);

    return { success: true, filename, size: blob.size };
  } catch (e) {
    return { success: false, error: `Error exporting .abdbank: ${e.message}` };
  }
}

/**
 * Export as .json
 */
async function exportJson(bank, patches) {
  try {
    const data = {
      bank: {
        id: bank.id,
        name: bank.name,
        modelId: bank.modelId,
        hardwareIds: bank.hardwareIds?.length ? bank.hardwareIds : bank.modelId ? getHardwareIds(bank.modelId) : [],
        manufacturer: bank.manufacturer,
        creationDate: bank.creationDate || new Date().toISOString(),
      },
      patches: patches.map((p) => {
        const identity = slotIdentity(p, bank);
        return {
          name: p.name,
          modelId: identity.modelId || bank.modelId || null,
          profile: identity.profile ?? null,
          category: p.category,
          author: p.author,
          tags: p.tags,
          notes: p.notes,
          rawData: p.rawData ? Array.from(p.rawData) : [],
          parameters: p.parameters,
          fingerprint: p.fingerprint,
          isFavorite: p.isFavorite,
          rating: p.rating,
          versionNumber: p.versionNumber,
        };
      }),
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const filename = `${bank.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`;
    saveAs(blob, filename);

    return { success: true, filename, size: blob.size };
  } catch (e) {
    return { success: false, error: `Error exporting JSON: ${e.message}` };
  }
}

/**
 * Export as .syx — per-slot codec selection.
 *
 * Korg MS2000-family banks can mix MS2000 and microKORG slots under the same
 * 0x58 family header, so the bank-level contract is not enough. `buildSyxFile`
 * resolves each slot's modelId/profile and uses the shared factoryPresets
 * frame builder for Korg payloads.
 */
async function exportSyx(bank, patches) {
  try {
    const { bytes, warnings: buildWarnings, skippedCount, exportedCount } = buildSyxFile(bank, patches);
    if (exportedCount === 0 || bytes.length === 0) {
      return { success: false, error: "No SysEx data to export" };
    }

    const blob = new Blob([bytes], { type: "application/octet-stream" });
    const filename = `${(bank?.name || "patches").replace(/[^a-zA-Z0-9_-]/g, "_")}.syx`;

    const warnings = [...buildWarnings];
    if (skippedCount > 0) {
      warnings.push(`${skippedCount} patch(es) without rawData — skipped from SysEx export.`);
    }

    saveAs(blob, filename);
    return { success: true, filename, size: blob.size, warnings };
  } catch (e) {
    return { success: false, error: `Error exporting SysEx: ${e.message}` };
  }
}
