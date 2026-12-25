/**
 * Message-level SysEx frame extraction for .syx imports.
 */

import { getContractForSysex } from "./sysexParser.js";
import {
  decodeKorgBulkProgramFrames,
  decodeKorgProgramFrame,
  isKorgModelId,
  resolveSlotIdentity,
} from "./slotProfiles.js";
import { MAX_SYSEX_SIZE } from "./importValidation.js";

function recordParsedEntry(parsed, modelCounts, modelId, entry) {
  modelCounts.set(modelId, (modelCounts.get(modelId) || 0) + 1);
  parsed.push(entry);
}

function handleKorgMessage(msg, contract, confidence, parsed, warnings, modelCounts) {
  if (msg[4] === 0x4c) {
    const bulk = decodeKorgBulkProgramFrames(msg);
    if (bulk.length === 0) {
      warnings.push(`Invalid Korg bank frame (${msg.length} bytes), ignored`);
      return;
    }
    for (const program of bulk) {
      const identity = resolveSlotIdentity({ modelId: contract.modelId }, null, program.rawData);
      recordParsedEntry(parsed, modelCounts, identity.modelId, {
        contract,
        rawData: program.rawData,
        patchName: contract.extractPatchName?.(program.rawData) || null,
        confidence,
        manufacturer: contract.manufacturer,
        modelId: identity.modelId,
        profile: identity.profile,
        slot: program.slot,
      });
    }
    return;
  }

  if (msg[4] === 0x40) {
    const rawData = decodeKorgProgramFrame(msg);
    if (!rawData) {
      warnings.push(`Invalid Korg program frame (${msg.length} bytes), ignored`);
      return;
    }
    const identity = resolveSlotIdentity({ modelId: contract.modelId }, null, rawData);
    recordParsedEntry(parsed, modelCounts, identity.modelId, {
      contract,
      rawData,
      patchName: contract.extractPatchName?.(rawData) || null,
      confidence,
      manufacturer: contract.manufacturer,
      modelId: identity.modelId,
      profile: identity.profile,
    });
  }
}

export function extractSyxEntries(raw, messages) {
  const parsed = [];
  const warnings = [];
  const modelCounts = new Map();

  const firstMatch = getContractForSysex(messages[0]);
  if (
    messages.length > 1 &&
    firstMatch?.contract &&
    !firstMatch.contract.parsePatchSysEx?.(messages[0]) &&
    typeof firstMatch.contract.parseDumpResponse === "function"
  ) {
    const bulkStream = firstMatch.contract.parseDumpResponse(raw) || [];
    for (const br of bulkStream) {
      recordParsedEntry(parsed, modelCounts, firstMatch.contract.modelId, {
        contract: firstMatch.contract,
        rawData: br.rawData,
        patchName: firstMatch.contract.extractPatchName?.(br.rawData) || null,
        confidence: firstMatch.confidence,
        manufacturer: firstMatch.contract.manufacturer,
        modelId: firstMatch.contract.modelId,
        slot: br.slot,
      });
    }
  }

  for (const msg of parsed.length > 0 ? [] : messages) {
    if (msg.byteLength > MAX_SYSEX_SIZE) {
      warnings.push(`Mensaje SysEx demasiado grande (${msg.length} bytes), ignorado`);
      continue;
    }
    const result = getContractForSysex(msg);
    if (!result) {
      warnings.push(
        `SysEx message with no known contract (${msg.length} bytes, manufacturer 0x${msg[1]?.toString(16)})`,
      );
      continue;
    }

    const { contract, confidence } = result;
    if (isKorgModelId(contract.modelId) && (msg[4] === 0x4c || msg[4] === 0x40)) {
      handleKorgMessage(msg, contract, confidence, parsed, warnings, modelCounts);
      continue;
    }

    const singleResult = contract.parsePatchSysEx?.(msg);
    if (singleResult) {
      const rawData = singleResult.rawData;
      recordParsedEntry(parsed, modelCounts, contract.modelId, {
        contract,
        rawData,
        patchName: contract.extractPatchName?.(rawData) || null,
        confidence,
        manufacturer: contract.manufacturer,
        modelId: contract.modelId,
      });
    } else {
      const bulkResults = contract.parseDumpResponse?.(msg) || [];
      for (const br of bulkResults) {
        recordParsedEntry(parsed, modelCounts, contract.modelId, {
          contract,
          rawData: br.rawData,
          patchName: contract.extractPatchName?.(br.rawData) || null,
          confidence,
          manufacturer: contract.manufacturer,
          modelId: contract.modelId,
          slot: br.slot,
        });
      }
    }
  }

  return { parsed, warnings, modelCounts };
}
