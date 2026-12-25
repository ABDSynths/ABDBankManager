/**
 * .syx SysEx bank/patch importer.
 */

import { identifyManufacturer, splitSysExMessages } from "./sysexParser.js";
import { getModelContract, getHardwareIds } from "../contracts/modelContracts.js";
import { generatePatchName } from "./patchNaming.js";
import { calculateFingerprint } from "./fingerprint.js";
import { resolveSlotIdentity } from "./slotProfiles.js";
import { MAX_FILE_SIZE } from "./importValidation.js";
import { extractSyxEntries } from "./importSyxMessages.js";

export async function importSyx(file) {
  try {
    const buffer = await file.arrayBuffer();
    if (buffer.byteLength > MAX_FILE_SIZE) {
      return { success: false, error: `File too large: máximo ${MAX_FILE_SIZE / 1024 / 1024} MB` };
    }
    const raw = new Uint8Array(buffer);

    const messages = splitSysExMessages(raw);
    if (messages.length === 0) {
      return { success: false, error: "No valid SysEx messages found (F0...F7)" };
    }

    const { parsed, warnings, modelCounts } = extractSyxEntries(raw, messages);
    if (parsed.length === 0) {
      return { success: false, error: "No valid patches found in SysEx file" };
    }

    let primaryModel = null;
    let maxCount = 0;
    for (const [modelId, count] of modelCounts) {
      if (count > maxCount) {
        maxCount = count;
        primaryModel = modelId;
      }
    }
    const primaryContract = primaryModel ? getModelContract(primaryModel) : null;

    const bank = {
      id: crypto.randomUUID(),
      name: primaryContract?.displayName || file.name.replace(".syx", ""),
      modelId: primaryModel || "unknown",
      hardwareIds: primaryModel ? getHardwareIds(primaryModel) : [],
      manufacturer: primaryContract?.manufacturer || identifyManufacturer(raw)?.manufacturer || "Unknown",
      isFactory: false,
      source: file.name,
      creationDate: new Date().toISOString(),
    };

    const patches = [];
    let unnamedCount = 0;

    for (const [idx, entry] of parsed.entries()) {
      const rawData = entry.rawData || new Uint8Array(0);
      const slot = entry.slot ?? idx;
      const identity = resolveSlotIdentity({ modelId: entry.modelId, profile: entry.profile }, bank, rawData);
      const slotContract = getModelContract(identity.modelId) || entry.contract;
      const name = entry.patchName || generatePatchName(slotContract, slot);
      if (!entry.patchName) unnamedCount++;

      patches.push({
        id: crypto.randomUUID(),
        index: slot,
        name,
        category: "Other",
        rawData,
        modelId: identity.modelId,
        profile: identity.profile,
        hardwareIds: identity.modelId ? getHardwareIds(identity.modelId) : getHardwareIds(entry.modelId),
        parameters: {},
        fingerprint: await calculateFingerprint(rawData, slotContract),
        isFavorite: false,
        versionNumber: 1,
        _sysexInfo: {
          manufacturer: entry.manufacturer,
          modelId: identity.modelId,
          profile: identity.profile,
          model: slotContract.displayName,
          confidence: entry.confidence,
        },
      });
    }

    if (unnamedCount > 0) {
      warnings.push(
        `${unnamedCount} patch(es) unnamed — a placeholder was generated. Edit them manually in the patch panel.`,
      );
    }
    if (modelCounts.size > 1) {
      const modelList = [...modelCounts.entries()].map(([m, c]) => `${m} (${c})`).join(", ");
      warnings.push(
        `Multiple models detected: ${modelList}. The bank keeps its primary model; each slot preserves its own modelId/profile.`,
      );
    }

    return { success: true, bank, patches, warnings };
  } catch (e) {
    return { success: false, error: `Error reading SysEx: ${e.message}` };
  }
}
