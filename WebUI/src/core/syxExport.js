/**
 * ABD Bank Manager — pure .syx builder.
 *
 * A microKORG bank is exported as one real Korg All Data Dump (`0x58/0x4C`):
 * the 128 programs are concatenated and the whole 32.512-byte stream is packed
 * once with the Korg 8→7 codec. The contract is the only codec entry point:
 * `buildBankSysEx` for the single `0x4C` and `buildPatchSysEx` for per-slot
 * frames. Non-microKORG/mixed Korg banks keep per-slot frames so each slot's
 * modelId and profile can be represented independently.
 */

import { buildKorgProgramDumpFrame } from "../contracts/korg7to8.js";
import { getModelContract } from "../contracts/modelContracts.js";
import { isKorgModelId, resolveSlotIdentity } from "./slotProfiles.js";

function asBytes(rawData) {
  if (rawData instanceof Uint8Array) return rawData;
  if (Array.isArray(rawData)) return new Uint8Array(rawData);
  return new Uint8Array(rawData ?? []);
}

/**
 * Builds the concatenated SysEx file without touching the DOM or downloading.
 *
 * @param {{ modelId?: string } | null} bank
 * @param {Array<{ rawData?: Uint8Array, index?: number, slot?: number, modelId?: string, profile?: number }>} patches
 * @returns {{ bytes: Uint8Array, warnings: string[], skippedCount: number, exportedCount: number }}
 */
export function buildSyxFile(bank, patches) {
  if (bank?.modelId === "korg-microkorg") {
    const entries = [];
    let skippedCount = 0;
    for (let i = 0; i < (patches || []).length; i++) {
      const patch = patches[i];
      const rawData = asBytes(patch?.rawData);
      if (rawData.length === 0) {
        skippedCount++;
        continue;
      }
      entries.push({
        rawData,
        slot: Number.isInteger(patch?.slot) ? patch.slot : (patch?.index ?? i),
      });
    }

    if (entries.length === 0) {
      return { bytes: new Uint8Array(0), warnings: [], skippedCount, exportedCount: 0 };
    }

    const contract = getModelContract(bank.modelId);
    const channel = contract?.midi?.defaultChannel ?? 1;
    const bytes = contract.buildBankSysEx(entries, channel);
    return { bytes, warnings: [], skippedCount, exportedCount: entries.length };
  }

  const parts = [];
  const warnings = [];
  let skippedCount = 0;
  let exportedCount = 0;

  for (let i = 0; i < (patches || []).length; i++) {
    const patch = patches[i];
    const rawData = asBytes(patch?.rawData);
    if (rawData.length === 0) {
      skippedCount++;
      continue;
    }

    const identity = resolveSlotIdentity(patch, bank, rawData);
    const contract = identity.modelId ? getModelContract(identity.modelId) : null;
    const channel = contract?.midi?.defaultChannel ?? 1;
    let frame = null;

    if (isKorgModelId(identity.modelId)) {
      // 0x58 es el ID de familia compartido; el perfil viaja en 0x0E/0x0F y
      // el resto del payload, no en el byte de modelo.
      frame = buildKorgProgramDumpFrame(rawData, channel);
    } else if (contract && typeof contract.buildPatchSysEx === "function") {
      frame = contract.buildPatchSysEx(rawData, patch?.index ?? i, channel);
    }

    if (!frame || frame.length === 0) {
      skippedCount++;
      warnings.push(`Slot ${patch?.index ?? i} has no exportable profile/modelId — skipped from SysEx export.`);
      continue;
    }

    parts.push(frame);
    exportedCount++;
  }

  const totalSize = parts.reduce((total, part) => total + part.length, 0);
  const bytes = new Uint8Array(totalSize);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }

  return { bytes, warnings, skippedCount, exportedCount };
}
