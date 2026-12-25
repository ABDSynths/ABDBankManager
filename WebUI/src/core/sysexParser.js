/**
 * ABD Bank Manager — SysEx Parser
 * Identifies manufacturer, model, and extracts patches from SysEx dumps.
 * Contract-driven: uses ModelContract.parsePatchSysEx() for data extraction.
 */

import { getContractForSysex, identifyManufacturer } from "./sysexManufacturers.js";

export { getContractForSysex, identifyManufacturer };

/**
 * Identify specific model from SysEx message using contract matching
 * @param {Uint8Array} bytes - SysEx message
 * @returns {{ modelId: string, contract: object | null, confidence: 'high'|'low'|'none' } | null}
 */
export function identifyModel(bytes) {
  if (!bytes || bytes.length < 4 || bytes[0] !== 0xf0) return null;

  const result = getContractForSysex(bytes);
  if (!result) return null;

  return {
    modelId: result.contract.modelId,
    contract: result.contract,
    confidence: result.confidence,
  };
}

/**
 * Parse a single SysEx message using contract-driven extraction.
 */
export function parseSysExMessage(bytes) {
  const result = {
    valid: false,
    manufacturer: "Unknown",
    modelId: null,
    model: null,
    patchData: null,
    patchName: null,
    error: null,
  };

  if (!bytes || bytes.length < 3) {
    result.error = "SysEx message too short";
    return result;
  }
  if (bytes[0] !== 0xf0) {
    result.error = "Missing SysEx start byte (0xF0)";
    return result;
  }
  if (bytes[bytes.length - 1] !== 0xf7) {
    result.error = "Missing SysEx end byte (0xF7)";
    return result;
  }

  const mfrInfo = identifyManufacturer(bytes);
  if (mfrInfo) result.manufacturer = mfrInfo.manufacturer;

  const modelInfo = identifyModel(bytes);
  if (modelInfo) {
    result.modelId = modelInfo.modelId;
    result.model = modelInfo.contract?.displayName || modelInfo.modelId;

    const contract = modelInfo.contract;
    if (contract && typeof contract.parsePatchSysEx === "function") {
      const parsed = contract.parsePatchSysEx(bytes);
      if (parsed) {
        result.patchData = parsed.rawData;
        result.patchName = contract.extractPatchName?.(parsed.rawData) || null;
      }
      result.valid = true;
    } else if (contract) {
      result.valid = true;
    }
  } else {
    result.valid = true;
  }

  return result;
}

/**
 * Split a raw byte array into individual SysEx messages.
 */
export function splitSysExMessages(raw) {
  const messages = [];
  let inSysEx = false;
  let start = -1;

  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === 0xf0 && !inSysEx) {
      inSysEx = true;
      start = i;
    } else if (raw[i] === 0xf7 && inSysEx) {
      messages.push(raw.slice(start, i + 1));
      inSysEx = false;
      start = -1;
    }
  }

  return messages;
}

/**
 * Parse a full SysEx dump file using contract-driven extraction.
 */
export function parseSysExDump(raw) {
  const rawMessages = splitSysExMessages(raw);
  const messages = [];
  const identifiedModels = new Map();
  const errors = [];
  let totalPatches = 0;

  for (const msg of rawMessages) {
    const parsed = parseSysExMessage(msg);
    if (parsed.error) {
      errors.push(parsed.error);
      continue;
    }
    messages.push(parsed);
    if (parsed.modelId) {
      identifiedModels.set(parsed.modelId, (identifiedModels.get(parsed.modelId) || 0) + 1);
      totalPatches++;
    }
  }

  return { messages, identifiedModels, totalPatches, errors };
}
