/**
 * @file standaloneBankExportHelpers.js
 * @brief Creación, borrado y exportación de bancos/presets para ABDBankManager Standalone.
 */
import { buildClassifiedFolder, bytesToBase64, writeZipStoreEntries } from "@abdsynths/bank-manager-workspace";
import { STANDALONE_MODEL_CATALOG } from "./standaloneModelAssets.js";

const enc = new TextEncoder();
export const safeSlug = (v, fb = "bank") => String(v || fb).replace(/[^a-zA-Z0-9_-]/g, "_");

export function triggerDownload(blob, fileName) {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function exportStandaloneBank({ bank, presets, setStatus }) {
  const slug = safeSlug(bank?.name, "bank");
  const manifest = {
    schemaVersion: 2,
    bankName: bank?.name || slug,
    modelId: bank?.modelId || "",
    brand: bank?.brand || "",
    modelName: bank?.modelName || "",
    kind: "Banks",
    origin: bank?.origin || "user",
    updatedAt: new Date().toISOString(),
  };
  const patches = (presets || []).map((p, i) => ({
    index: i,
    name: p?.name || `Patch ${i + 1}`,
    category: p?.category || "",
    isFavorite: Boolean(p?.isFavorite),
    rawData: p?.rawData ? Array.from(p.rawData) : p?.patchData?.rawData,
    params: p?.patchData?.params,
  }));
  const zip = writeZipStoreEntries(
    new Map([
      ["manifest.json", enc.encode(JSON.stringify(manifest, null, 2))],
      ["patches/bank.json", enc.encode(JSON.stringify(patches))],
    ]),
  );
  triggerDownload(new Blob([zip], { type: "application/zip" }), `${slug}.abdbank`);
  setStatus?.(`Exported ${slug}.abdbank`);
}

export function exportStandalonePreset({ preset, slotIdx, setStatus }) {
  const slug = `${String((Number(slotIdx) || 0) + 1).padStart(3, "0")}_${safeSlug(preset?.name, "patch")}`;
  const raw = preset?.rawData || preset?.patchData?.rawData;
  if (raw?.length) {
    triggerDownload(
      new Blob([raw instanceof Uint8Array ? raw : new Uint8Array(raw)], { type: "application/octet-stream" }),
      `${slug}.syx`,
    );
    setStatus?.(`Exported ${slug}.syx`);
    return;
  }
  triggerDownload(
    new Blob([JSON.stringify(preset?.patchData || {}, null, 2)], { type: "application/json" }),
    `${slug}.json`,
  );
  setStatus?.(`Exported ${slug}.json`);
}

export async function createStandaloneUserBank({
  driver,
  refresh,
  setStatus,
  catalogEntry,
  name = "",
  origin = "User",
}) {
  const entry = catalogEntry || STANDALONE_MODEL_CATALOG[0];
  const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, "");
  const bankName = String(name || "").trim() || `${entry.modelName} User ${stamp}`;
  const cleanOrigin = String(origin || "User").trim() || "User";
  const dir = buildClassifiedFolder({
    brand: entry.brand,
    modelName: entry.modelName,
    modelId: entry.modelId,
    kind: "Banks",
    origin: cleanOrigin,
  });
  const zip = writeZipStoreEntries(
    new Map([
      [
        "manifest.json",
        enc.encode(
          JSON.stringify(
            {
              schemaVersion: 2,
              bankName,
              modelId: entry.modelId,
              brand: entry.brand,
              modelName: entry.modelName,
              kind: "Banks",
              origin: cleanOrigin.toLowerCase(),
              tags: [],
            },
            null,
            2,
          ),
        ),
      ],
      ["patches/bank.json", enc.encode("[]")],
    ]),
  );
  const relPath = `${dir}/${safeSlug(bankName, safeSlug(entry.modelId))}.abdbank`;
  await driver.writeFileAtomic(relPath, bytesToBase64(zip), "base64");
  await refresh?.();
  setStatus?.(`Created ${bankName}`);
  return relPath;
}

export async function deleteStandaloneUserBank({ bank, driver, refresh, setStatus }) {
  if (!bank || bank.isBuiltIn) return false;
  await (driver.deleteItem || driver.deleteFile)?.(bank.relPath);
  await refresh?.();
  setStatus?.(`Deleted ${bank.name}`);
  return true;
}
