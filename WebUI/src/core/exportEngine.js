/**
 * ABD Bank Manager — Export Engine
 * Writes .abdbank (ZIP), .abdlibrary (ZIP multi-banco), .json, .syx files
 */

import saveAs from "file-saver";
import { getHardwareIds } from "../contracts/modelContracts.js";
import { buildSyxFile } from "./syxExport.js";
import { resolveSlotIdentity } from "./slotProfiles.js";
import { buildLibraryZip, buildAbdbankZip } from "./exportZipBuilders.js";

export { buildSyxFile, buildLibraryZip, buildAbdbankZip };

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
        const identity = resolveSlotIdentity(p, bank, p?.rawData);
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
