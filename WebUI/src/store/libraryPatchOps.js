/**
 * Patch creation, update, deletion, and move operations for libraryAdapter.
 */

import {
  addPatch,
  removePatch,
  movePatch,
  updatePatchMetadata,
  movePatchBetweenBanks,
  assertBankEditable,
  assertBankHasCapacity,
  freshPatchId,
} from "../core/libraryOperations.js";
import { getModelContract, getHardwareIds } from "../contracts/modelContracts.js";
import { validatePatchAgainstContract } from "../core/domainValidation.js";
import { calculateFingerprint } from "../core/fingerprint.js";
import { resolveSlotIdentity } from "../core/slotProfiles.js";
import { nowIso } from "./libraryAdapterUtils.js";
import { db, loadLibrary, persistLibrary, findPatchLocation, findBank } from "./libraryDexieSync.js";

export async function createPatch(bankId, patchData, { maxPatches } = {}) {
  const prev = await loadLibrary();
  const bank = findBank(prev, bankId);
  if (!bank) throw new Error(`ERR_BANK_NOT_FOUND: Bank '${bankId}' not found`);

  const bankContract = getModelContract(bank.modelId);
  const effectiveMax = maxPatches ?? bankContract?.programsPerBank;
  const existingPatches = await db.patches.where("bankId").equals(bankId).toArray();
  const nextIndex = patchData.index ?? existingPatches.length;
  const rawData = patchData.rawData || new Uint8Array(0);
  const identity = resolveSlotIdentity(patchData, bank, rawData);
  const contract = getModelContract(identity.modelId) || bankContract;

  const patch = {
    id: patchData.id || freshPatchId(patchData.id),
    bankId,
    index: nextIndex,
    name: patchData.name || "Init Patch",
    category: patchData.category || "Other",
    author: patchData.author || "",
    tags: patchData.tags || [],
    notes: patchData.notes || "",
    rawData,
    modelId: identity.modelId,
    profile: identity.profile,
    hardwareIds: patchData.hardwareIds?.length
      ? patchData.hardwareIds
      : identity.modelId
        ? getHardwareIds(identity.modelId)
        : bank.hardwareIds || [],
    parameters: patchData.parameters || {},
    fingerprint: patchData.fingerprint || (await calculateFingerprint(rawData, contract)),
    isFavorite: patchData.isFavorite || false,
    rating: patchData.rating || 0,
    versionNumber: patchData.versionNumber || 1,
    previousVersionId: patchData.previousVersionId || null,
    creationDate: nowIso(),
    modifiedDate: nowIso(),
  };

  validatePatchAgainstContract(patch, contract, patch.index, getHardwareIds(contract.modelId));
  const next = addPatch(prev, bankId, patch, undefined, { maxPatches: effectiveMax });
  await persistLibrary(prev, next);

  const created = findPatchLocation(next, patch.id);
  return { ...patch, ...created };
}

export async function updatePatch(patchId, changes) {
  const prev = await loadLibrary();
  const loc = findPatchLocation(prev, patchId);
  if (!loc) throw new Error(`ERR_PATCH_NOT_FOUND: Patch '${patchId}' not found`);

  const bank = findBank(prev, loc.bankId);
  assertBankEditable(bank);

  const metadata = { ...changes };
  delete metadata.id;
  delete metadata.index;
  delete metadata.bankId;

  if ("rawData" in changes) {
    const currentPatch = bank.patches[loc.index];
    const currentIdentity = resolveSlotIdentity(currentPatch, bank, currentPatch?.rawData);
    const identity = resolveSlotIdentity(
      { modelId: changes.modelId ?? currentIdentity.modelId, profile: changes.profile },
      bank,
      changes.rawData,
    );
    metadata.modelId = identity.modelId;
    metadata.profile = identity.profile;
  }

  let next = updatePatchMetadata(prev, loc.bankId, loc.index, metadata);

  if ("rawData" in changes) {
    next = {
      ...next,
      banks: next.banks.map((b) =>
        b.id === loc.bankId
          ? {
              ...b,
              patches: b.patches.map((p) =>
                p.id === patchId ? { ...p, rawData: changes.rawData, modifiedDate: nowIso() } : p,
              ),
            }
          : b,
      ),
    };
  }

  await persistLibrary(prev, next);
  const updatedLoc = findPatchLocation(next, patchId);
  return { ...changes, ...updatedLoc };
}

export async function deletePatch(patchId) {
  const prev = await loadLibrary();
  const loc = findPatchLocation(prev, patchId);
  if (!loc) return;

  const bank = findBank(prev, loc.bankId);
  assertBankEditable(bank);

  const next = removePatch(prev, loc.bankId, loc.index);
  await persistLibrary(prev, next);

  await db.patchTags.where("patchId").equals(patchId).delete();
}

export async function movePatchPersistent(patchId, newBankId, newIndex) {
  const prev = await loadLibrary();
  const loc = findPatchLocation(prev, patchId);
  if (!loc) throw new Error(`ERR_PATCH_NOT_FOUND: Patch '${patchId}' not found`);

  const sourceBank = findBank(prev, loc.bankId);
  const targetBank = findBank(prev, newBankId);
  assertBankEditable(sourceBank);
  assertBankEditable(targetBank);

  const targetContract = getModelContract(targetBank?.modelId);
  if (!targetContract) throw new Error(`ERR_MODEL_NOT_FOUND: Unknown model '${targetBank?.modelId}'`);

  const patch = sourceBank.patches[loc.index];
  if (loc.bankId === newBankId) {
    const next = movePatch(prev, loc.bankId, loc.index, newIndex);
    await persistLibrary(prev, next);
    return;
  }

  if (patch.hardwareIds?.length && !patch.hardwareIds.includes(targetBank.modelId)) {
    throw new Error(`ERR_INCOMPATIBLE_HARDWARE: Patch cannot be moved to '${targetBank.modelId}'`);
  }

  const targetPatches = await db.patches.where("bankId").equals(newBankId).toArray();
  assertBankHasCapacity(targetPatches.length, targetContract.programsPerBank);
  if (!Number.isInteger(newIndex) || newIndex < 0 || newIndex >= targetContract.programsPerBank) {
    throw new Error(`ERR_INVALID_INDEX: Index '${newIndex}' is outside bank capacity`);
  }
  if (targetPatches.some((c) => c.id !== patchId && c.index === newIndex)) {
    throw new Error(`ERR_INDEX_CONFLICT: Index '${newIndex}' is already occupied`);
  }

  const next = movePatchBetweenBanks(prev, loc.bankId, loc.index, newBankId, newIndex);
  await persistLibrary(prev, next);
}
