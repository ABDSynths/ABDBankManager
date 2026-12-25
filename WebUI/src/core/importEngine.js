/**
 * ABD Bank Manager — Import Engine
 * Reads .abdbank (ZIP), .abdlibrary (ZIP multi-banco), .json, .syx files
 * and returns structured bank/patch data.
 */

import { MAX_FILE_SIZE, getFileSize } from "./importValidation.js";
import { importAbdbank, importLibrary } from "./importZip.js";
import { importJson } from "./importJson.js";
import { importSyx } from "./importSyx.js";

/**
 * Import a file — detects format by extension and content
 */
export async function importFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();

  if (getFileSize(file) !== null && getFileSize(file) > MAX_FILE_SIZE && ext !== "abdbank" && ext !== "abdlibrary") {
    return { success: false, error: `File too large: máximo ${MAX_FILE_SIZE / 1024 / 1024} MB` };
  }

  switch (ext) {
    case "abdbank":
      return await importAbdbank(file);
    case "abdlibrary":
      return await importLibrary(file);
    case "json":
      return await importJson(file);
    case "syx":
    case "d50":
      return await importSyx(file);
    default:
      return { success: false, error: `Formato no soportado: .${ext}` };
  }
}
