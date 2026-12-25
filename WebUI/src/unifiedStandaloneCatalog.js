/**
 * @file unifiedStandaloneCatalog.js
 * @brief Catálogo multi-modelo (31 contratos + ABDSynths) e I/O para ABDBankManager Standalone.
 */

import { allModelContracts } from "@abdsynths/shared/bank-manager-contracts";
import { extractSysexFromSmf } from "@abdsynths/shared/bank-manager-core";
import { buildModelCatalogFromContracts } from "@abdsynths/shared/components/BankManager/contractBankHelper.js";
import {
  base64ToBytes,
  buildClassifiedFolder,
  bytesToBase64,
  extractRomplerPatches,
  parseAbdbankBytes,
  writeZipStoreEntries,
} from "@abdsynths/bank-manager-workspace";
import behringerLogo from "@abdsynths/shared/assets/brands/behringer-logo-white.svg";
import behringerLogoDark from "@abdsynths/shared/assets/brands/behringer-logo-black.svg";
import casioLogo from "@abdsynths/shared/assets/brands/casio-logo-white.svg";
import casioLogoDark from "@abdsynths/shared/assets/brands/casio-logo-black.svg";
import korgLogo from "@abdsynths/shared/assets/brands/korg-logo-white.svg";
import korgLogoDark from "@abdsynths/shared/assets/brands/korg-logo-black.svg";
import rolandLogo from "@abdsynths/shared/assets/brands/roland-logo-white.svg";
import rolandLogoDark from "@abdsynths/shared/assets/brands/roland-logo-black.svg";
import yamahaLogo from "@abdsynths/shared/assets/brands/yamaha-logo-white.svg";
import yamahaLogoDark from "@abdsynths/shared/assets/brands/yamaha-logo-black.svg";
import dm12Cover from "@abdsynths/shared/assets/models/behringer-deepmind12.webp";
import dm12dCover from "@abdsynths/shared/assets/models/behringer-deepmind12d.webp";
import dm6Cover from "@abdsynths/shared/assets/models/behringer-deepmind6.webp";
import pro800Cover from "@abdsynths/shared/assets/models/behringer-pro800.webp";
import cz101Cover from "@abdsynths/shared/assets/models/casio-cz101.webp";
import cz1000Cover from "@abdsynths/shared/assets/models/casio-cz1000.webp";
import cz5000Cover from "@abdsynths/shared/assets/models/casio-cz5000.webp";
import cz1Cover from "@abdsynths/shared/assets/models/casio-cz1.webp";
import ms2000Cover from "@abdsynths/shared/assets/models/korg-ms2000.webp";
import microkorgCover from "@abdsynths/shared/assets/models/korg-microkorg.webp";
import prophecyCover from "@abdsynths/shared/assets/models/korg-prophecy.webp";
import juno60Cover from "@abdsynths/shared/assets/models/roland-juno-60.webp";
import juno6Cover from "@abdsynths/shared/assets/models/roland-juno-6.webp";
import juno106Cover from "@abdsynths/shared/assets/models/roland-juno-106.webp";
import d50Cover from "@abdsynths/shared/assets/models/roland-d50.webp";
import cm32Cover from "@abdsynths/shared/assets/models/roland-cm32.webp";
import airaCover from "@abdsynths/shared/assets/models/roland-airamodular.webp";
import dx7Cover from "@abdsynths/shared/assets/models/yamaha-dx7.webp";
import eurorackCover from "@abdsynths/shared/assets/models/generic-eurorack.webp";
import mcxCover from "@abdsynths/shared/assets/models/generic-drum-machine.webp";

const enc = new TextEncoder();
const dec = new TextDecoder();

const BRAND_LOGOS = {
  Behringer: behringerLogo,
  Casio: casioLogo,
  Korg: korgLogo,
  Roland: rolandLogo,
  Yamaha: yamahaLogo,
};
const BRAND_LOGOS_LIGHT = {
  Behringer: behringerLogoDark,
  Casio: casioLogoDark,
  Korg: korgLogoDark,
  Roland: rolandLogoDark,
  Yamaha: yamahaLogoDark,
};

const MODEL_COVERS = {
  "behringer-deepmind12": dm12Cover,
  "behringer-deepmind12d": dm12dCover,
  "behringer-deepmind6": dm6Cover,
  "behringer-pro800": pro800Cover,
  "casio-cz101": cz101Cover,
  "casio-cz1000": cz1000Cover,
  "casio-cz5000": cz5000Cover,
  "casio-cz1": cz1Cover,
  "korg-ms2000": ms2000Cover,
  "korg-microkorg": microkorgCover,
  "korg-prophecy": prophecyCover,
  "roland-juno60": juno60Cover,
  "roland-juno6": juno6Cover,
  "roland-juno106": juno106Cover,
  "roland-d50": d50Cover,
  "roland-cm32l": cm32Cover,
  "roland-aira-modular": airaCover,
  "yamaha-dx7": dx7Cover,
  "abd-modular": eurorackCover,
  "abd-mcx0x": mcxCover,
};

export const STANDALONE_CONTRACTS = allModelContracts;

const ABD_SYNTHS_CATALOG = [
  {
    modelId: "abdeep",
    brand: "ABDSynths",
    modelName: "ABDEep",
    compatibleModels: ["behringer-deepmind12", "behringer-deepmind12d", "behringer-deepmind6"],
    brandLogoUrl: "",
    modelCoverUrl: dm12Cover,
  },
  {
    modelId: "abd-ms2000",
    brand: "ABDSynths",
    modelName: "ABDMS2000",
    compatibleModels: ["korg-ms2000", "korg-microkorg"],
    brandLogoUrl: "",
    modelCoverUrl: ms2000Cover,
  },
  {
    modelId: "abd-cz101",
    brand: "ABDSynths",
    modelName: "ABDCZ101",
    compatibleModels: ["casio-cz101", "casio-cz1000", "casio-cz5000", "casio-cz1"],
    brandLogoUrl: "",
    modelCoverUrl: cz101Cover,
  },
  {
    modelId: "abd-junio601",
    brand: "ABDSynths",
    modelName: "ABDJUNiO601",
    compatibleModels: ["roland-juno60", "roland-juno6", "roland-juno106"],
    brandLogoUrl: "",
    modelCoverUrl: juno60Cover,
  },
];

export const STANDALONE_MODEL_CATALOG = [
  ...ABD_SYNTHS_CATALOG,
  ...buildModelCatalogFromContracts(allModelContracts, { brandLogos: BRAND_LOGOS, modelCovers: MODEL_COVERS }).map(
    (m) => ({ ...m, brandLogoLightUrl: BRAND_LOGOS_LIGHT[m.brand] || "" }),
  ),
];

const findContract = (modelId) => STANDALONE_CONTRACTS.find((c) => c.modelId === modelId) || null;
const safeSlug = (v, fb = "bank") => String(v || fb).replace(/[^a-zA-Z0-9_-]/g, "_");

function triggerDownload(blob, fileName) {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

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
          const total = frames.reduce((s, f) => s + f.length, 0);
          const u8 = new Uint8Array(total);
          let off = 0;
          for (const f of frames) {
            u8.set(f, off);
            off += f.length;
          }
          return u8;
        })()
      : bytes;
  const parsed = contract?.parseFile?.(joined, bankName || "bank.syx");
  if (Array.isArray(parsed?.patches) && parsed.patches.length)
    return parsed.patches.map((p, i) => mapPresetRow(p, i, contract));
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
      if (/^source\/.*\.(syx|mid)$/i.test(entryName))
        return decodeSysexOrSmfPresets(entryBytes, /\.mid$/i.test(entryName), bank.name, contract);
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
