/**
 * @file unifiedStandaloneCatalog.js
 * @brief Lectura de bancos y presets para ABDBankManager Standalone.
 */

import { extractSysexFromSmf } from "@abdsynths/shared/bank-manager-core";
import { base64ToBytes, extractRomplerPatches, parseAbdbankBytes } from "@abdsynths/bank-manager-workspace";
import { STANDALONE_CONTRACTS, STANDALONE_MODEL_CATALOG } from "./standaloneModelAssets.js";

export { STANDALONE_CONTRACTS, STANDALONE_MODEL_CATALOG };
export {
  exportStandaloneBank,
  exportStandalonePreset,
  createStandaloneUserBank,
  deleteStandaloneUserBank,
} from "./standaloneBankExportHelpers.js";

const dec = new TextDecoder();
const findContract = (modelId) => STANDALONE_CONTRACTS.find((c) => c.modelId === modelId) || null;

function splitSysexFrames(bytes) {
  const frames = [];
  for (let i = 0; i < bytes.length; i += 1) {
    if (bytes[i] !== 0xf0) continue;
    let end = i + 1;
    while (end < bytes.length && bytes[end] !== 0xf7) end += 1;
    if (end < bytes.length) {
      frames.push(bytes.slice(i, end + 1));
      i = end;
    }
  }
  return frames;
}

const mapPresetRow = (p, i, contract) => {
  const raw = p?.rawData ? new Uint8Array(p.rawData) : p?.sysex ? new Uint8Array(p.sysex) : null;
  const addr = contract?.getProgramAddress?.(i) || String(i + 1).padStart(3, "0");
  const name = p?.name || (raw && contract?.extractPatchName?.(raw)) || `Patch ${i + 1}`;
  return {
    index: i,
    slotLabel: addr,
    name,
    category: p?.category || "",
    isPro: Boolean(p?.params && Object.keys(p.params).length),
    isFavorite: Boolean(p?.isFavorite ?? p?.favorite),
    rawData: raw,
    patchData: p,
  };
};

function decodeSysexOrSmfPresets(bytes, isMid, bankName, contract) {
  const frames = isMid ? extractSysexFromSmf(bytes) : splitSysexFrames(bytes);
  const joined =
    isMid && frames.length
      ? (() => {
          const u8 = new Uint8Array(frames.reduce((s, f) => s + f.length, 0));
          let off = 0;
          for (const f of frames) {
            u8.set(f, off);
            off += f.length;
          }
          return u8;
        })()
      : bytes;
  const parsed = contract?.parseFile?.(joined, bankName || "bank.syx");
  if (Array.isArray(parsed?.patches) && parsed.patches.length) {
    return parsed.patches.map((p, i) => mapPresetRow(p, i, contract));
  }
  return frames.map((syx, i) =>
    mapPresetRow({ rawData: syx, name: contract?.extractPatchName?.(syx) || `SysEx ${i + 1}` }, i, contract),
  );
}

export async function readStandaloneBankPresets(driver, bank) {
  if (!bank?.relPath) return [];
  const contract = findContract(bank.modelId);
  if (/\.abdbank$/i.test(bank.relPath)) {
    const res = await driver.readFile(bank.relPath, "base64");
    if (!res?.ok) return [];
    const parsed = parseAbdbankBytes(base64ToBytes(res.content), bank.name);
    const bytes = parsed?.entries?.get("patches/bank.json");
    const arr = bytes ? JSON.parse(dec.decode(bytes)) : parsed?.manifest?.patches || [];
    if (Array.isArray(arr) && arr.length) return arr.map((p, i) => mapPresetRow(p, i, contract));
    if (Array.isArray(parsed?.manifest?.drumKits) || Array.isArray(parsed?.manifest?.tones)) {
      return extractRomplerPatches(parsed.manifest).map((p, i) => mapPresetRow(p, i, contract));
    }
    for (const [entryName, entryBytes] of parsed?.entries?.entries?.() || []) {
      if (/^source\/.*\.(syx|mid)$/i.test(entryName)) {
        return decodeSysexOrSmfPresets(entryBytes, /\.mid$/i.test(entryName), bank.name, contract);
      }
      if (/^source\/.*\.(abdmodbank|json)$/i.test(entryName)) {
        const obj = JSON.parse(dec.decode(entryBytes));
        return (Array.isArray(obj?.patches) ? obj.patches : []).map((p, i) => mapPresetRow(p, i, contract));
      }
    }
    return [];
  }
  if (/\.(abdmodbank|json)$/i.test(bank.relPath)) {
    const res = await driver.readFile(bank.relPath, "utf8");
    if (!res?.ok) return [];
    const obj = JSON.parse(res.content);
    return (Array.isArray(obj?.patches) ? obj.patches : []).map((p, i) => mapPresetRow(p, i, contract));
  }
  if (/\.(syx|mid)$/i.test(bank.relPath)) {
    const res = await driver.readFile(bank.relPath, "base64");
    if (!res?.ok) return [];
    return decodeSysexOrSmfPresets(base64ToBytes(res.content), /\.mid$/i.test(bank.relPath), bank.name, contract);
  }
  return [];
}
