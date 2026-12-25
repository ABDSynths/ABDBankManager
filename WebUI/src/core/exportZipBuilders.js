/**
 * Pure ZIP builders for .abdlibrary and .abdbank exports.
 */

import JSZip from "jszip";
import { getModelContract } from "../contracts/modelContracts.js";
import { buildPatchManifestEntries, extractBankImageToZip, buildBankManifestMeta } from "./exportManifestHelpers.js";

/**
 * Construye el ZIP .abdlibrary sin descargar (pure para Node roundtrip tests).
 */
export async function buildLibraryZip(banks) {
  const zip = new JSZip();
  const manifestBanks = [];

  for (let bi = 0; bi < banks.length; bi++) {
    const { bank, patches } = banks[bi];
    const prefix = `banks/${String(bi).padStart(3, "0")}/`;
    const patchEntries = buildPatchManifestEntries(zip, patches, bank, {
      filePrefix: prefix,
      addressPrefix: String(bi),
    });
    const imageFile = extractBankImageToZip(zip, bank, prefix);
    manifestBanks.push({
      bank: buildBankManifestMeta(bank, patches.length, imageFile),
      patches: patchEntries,
    });
  }

  const manifest = {
    version: 1,
    format: "abdlibrary",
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
 * Construye el ZIP .abdbank (monobanco v2) sin descargar.
 */
export async function buildAbdbankZip(bank, patches) {
  const zip = new JSZip();
  const patchEntries = buildPatchManifestEntries(zip, patches, bank);
  const imageFile = extractBankImageToZip(zip, bank);
  const modelContract = bank.modelId ? getModelContract(bank.modelId) : null;

  const manifest = {
    version: 2,
    format: "abdbank",
    fpVersion: 1,
    bank: buildBankManifestMeta(bank, patches.length, imageFile),
    patches: patchEntries,
    contract: {
      modelId: bank.modelId,
      patchDataSize: modelContract?.patchDataSize ?? patches[0]?.rawData?.length ?? 0,
      bankCapacity: modelContract?.bankCapacity ?? patches.length,
      banksCount: modelContract?.banksCount ?? 1,
      programsPerBank: modelContract?.programsPerBank ?? patches.length,
    },
  };

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  return zip;
}
