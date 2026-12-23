/**
 * ABD Bank Manager — per-slot profile identity.
 *
 * A bank has one modelId, but a Korg MS2000-family bank can hold MS2000 and
 * microKORG programs simultaneously: both use the 0x58 frame header and 254 B
 * payload. The slot therefore carries its own profile/modelId, and the export
 * chooses the codec from that, not from the bank or the live synth mode.
 */

import {
  KORG_PROGRAM_RAW_SIZE,
  detectKorgSynthModeFromRaw,
  korgUnpackedSize,
  unpackKorg7to8,
} from "../contracts/korg7to8.js";

export const KORG_MS2000_MODEL_ID = "korg-ms2000";
export const KORG_MICROKORG_MODEL_ID = "korg-microkorg";

function asBytes(rawData) {
  if (rawData instanceof Uint8Array) return rawData;
  if (Array.isArray(rawData)) return new Uint8Array(rawData);
  return new Uint8Array(rawData ?? []);
}

/** Normalizes the stored profile (0 MS2000, 1 microKORG); null if absent/invalid. */
export function normalizeProfile(value) {
  if (value === undefined || value === null || value === "") return null;
  const profile = Math.round(Number(value));
  return profile === 0 || profile === 1 ? profile : null;
}

export function isKorgModelId(modelId) {
  return modelId === KORG_MS2000_MODEL_ID || modelId === KORG_MICROKORG_MODEL_ID;
}

/**
 * Decodes a Korg 0x58/0x71 single-program frame with the same 7→8 codec as
 * factoryPresets. The generated contract and this module share the same MSB
 * order; keeping the decode here avoids depending on the contract's imports.
 */
export function decodeKorgProgramFrame(message) {
  const bytes = asBytes(message);
  if (bytes.length < 7 || bytes[0] !== 0xf0 || bytes[1] !== 0x42) return null;
  if (bytes[4] !== 0x40) return null;
  if (bytes[3] !== 0x58 && bytes[3] !== 0x71) return null;

  return unpackKorg7to8(bytes.subarray(5, bytes.length - 1), KORG_PROGRAM_RAW_SIZE);
}

/**
 * Decodes a Korg 0x4C all-data/bank frame into individual 254 B slots using
 * the same 7→8 stream codec as factoryPresets. Returns [] for a non-bulk or
 * malformed frame. The raw stream is packed as a whole, not per program.
 */
export function decodeKorgBulkProgramFrames(message) {
  const bytes = asBytes(message);
  if (bytes.length < 7 || bytes[0] !== 0xf0 || bytes[1] !== 0x42) return [];
  if (bytes[4] !== 0x4c) return [];
  if (bytes[3] !== 0x58 && bytes[3] !== 0x71) return [];

  const payload = bytes.subarray(5, bytes.length - 1);
  const rawSize = korgUnpackedSize(payload.length);
  if (rawSize <= 0 || rawSize % KORG_PROGRAM_RAW_SIZE !== 0) return [];
  const unpacked = unpackKorg7to8(payload, rawSize);
  if (!unpacked) return [];

  return Array.from({ length: rawSize / KORG_PROGRAM_RAW_SIZE }, (_, slot) => ({
    slot,
    rawData: unpacked.subarray(slot * KORG_PROGRAM_RAW_SIZE, (slot + 1) * KORG_PROGRAM_RAW_SIZE),
  }));
}

export function profileFromModelId(modelId) {
  if (modelId === KORG_MICROKORG_MODEL_ID) return 1;
  if (modelId === KORG_MS2000_MODEL_ID) return 0;
  return null;
}

export function modelIdFromProfile(profile) {
  const normalized = normalizeProfile(profile);
  if (normalized === null) return null;
  return normalized === 1 ? KORG_MICROKORG_MODEL_ID : KORG_MS2000_MODEL_ID;
}

/**
 * Resolves the slot identity from explicit metadata or, for legacy slots,
 * from the payload. A microKORG marker in 0x0E/0x0F wins over an MS2000 bank;
 * a microKORG bank is the fallback for a default-pattern payload because the
 * zero pattern is indistinguishable from an MS2000 program.
 */
export function resolveSlotIdentity(patch, bank, rawData = patch?.rawData) {
  const bytes = asBytes(rawData);
  const explicitModelId = typeof patch?.modelId === "string" ? patch.modelId : null;
  const explicitProfile = normalizeProfile(patch?.profile ?? patch?.synthMode);

  // An explicit stored profile is the most specific identity (a raw edit or a
  // metadata update may disagree with the old modelId).
  if (explicitProfile !== null) {
    return { modelId: modelIdFromProfile(explicitProfile), profile: explicitProfile };
  }
  if (explicitModelId === KORG_MICROKORG_MODEL_ID) {
    return { modelId: explicitModelId, profile: 1 };
  }
  if (explicitModelId === KORG_MS2000_MODEL_ID) {
    const profile = detectKorgSynthModeFromRaw(bytes);
    return { modelId: modelIdFromProfile(profile), profile };
  }

  const bankModelId = typeof bank?.modelId === "string" ? bank.modelId : null;
  if (bankModelId === KORG_MICROKORG_MODEL_ID) {
    return { modelId: bankModelId, profile: 1 };
  }
  if (bankModelId === KORG_MS2000_MODEL_ID) {
    const profile = detectKorgSynthModeFromRaw(bytes);
    return { modelId: modelIdFromProfile(profile), profile };
  }

  return { modelId: explicitModelId || bankModelId, profile: explicitProfile };
}
