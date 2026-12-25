/**
 * Shared validation constants and sanitizers for importEngine.
 */

export const MAX_ZIP_SIZE = 50 * 1024 * 1024;
export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_PATCH_SIZE = 1 * 1024 * 1024;
export const MAX_IMAGE_SIZE = 1 * 1024 * 1024;
export const MAX_PATCHES_PER_BANK = 128;
export const MAX_BANKS_PER_LIBRARY = 64;
export const MAX_SYSEX_SIZE = 1 * 1024 * 1024;

export function getFileSize(file) {
  return typeof file?.size === "number" ? file.size : null;
}

export function isSafePath(targetPath) {
  if (typeof targetPath !== "string" || targetPath.length === 0) return false;
  const normalized = targetPath.replace(/\\/g, "/");
  return !normalized.startsWith("/") && !/^[A-Za-z]:\//.test(normalized) && !normalized.split("/").includes("..");
}

export function sanitizeString(value, fallback = "") {
  if (typeof value !== "string") return fallback;
  return [...value]
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code > 0x1f && code !== 0x7f;
    })
    .join("")
    .trim();
}
