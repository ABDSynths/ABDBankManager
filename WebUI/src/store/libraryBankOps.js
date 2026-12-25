/**
 * Bank creation, update, deletion, and import operations for libraryAdapter.
 */

import { addBank, removeBank, renameBank, assertBankEditable, freshPatchId } from "../core/libraryOperations.js";
import { getModelContract, getHardwareIds } from "../contracts/modelContracts.js";
import { validateBankAgainstContract } from "../core/domainValidation.js";
import { calculateFingerprint } from "../core/fingerprint.js";
import { resolveSlotIdentity } from "../core/slotProfiles.js";
import { partitionDuplicates } from "../core/deduplication.js";
import { nowIso } from "./libraryAdapterUtils.js";
import { db, loadLibrary, persistLibrary, findBank } from "./libraryDexieSync.js";

export async function createBank(bankData) {
  const prev = await loadLibrary();
  const contract = getModelContract(bankData.modelId);

  const bank = {
    id: bankData.id || `bank-${crypto.randomUUID()}`,
    name: bankData.name,
    modelId: bankData.modelId,
    hardwareIds: bankData.hardwareIds || (bankData.modelId ? [bankData.modelId] : []),
    manufacturer: bankData.manufacturer || "",
    isFactory: bankData.isFactory || false,
    isLocked: bankData.isLocked || false,
    includeInBundle: bankData.includeInBundle ?? bankData.isFactory ?? false,
    source: bankData.source || null,
    imageUrl: bankData.imageUrl || null,
    description: bankData.description || "",
    bankAuthor: bankData.bankAuthor || "",
    license: bankData.license || "",
    tags: bankData.tags || [],
    bankNotes: bankData.bankNotes || "",
    firmwareCompat: bankData.firmwareCompat || "",
    knownIssues: bankData.knownIssues || "",
    lastImportDate: bankData.lastImportDate || null,
    lastModifiedDate: bankData.lastModifiedDate || null,
    lastSentDate: bankData.lastSentDate || null,
    lastSentTarget: bankData.lastSentTarget || null,
    creationDate: nowIso(),
    modifiedDate: nowIso(),
  };

  validateBankAgainstContract(bank, [], contract, getHardwareIds(contract.modelId));
  const next = addBank(prev, bank);
  await persistLibrary(prev, next);
  return bank;
}

export async function updateBankAdmin(bankId, changes) {
  const prev = await loadLibrary();
  const bank = findBank(prev, bankId);
  if (!bank) throw new Error(`ERR_BANK_NOT_FOUND: Bank '${bankId}' not found`);

  const updated = { ...bank, ...changes, modifiedDate: nowIso() };
  const next = { ...prev, banks: prev.banks.map((b) => (b.id === bankId ? updated : b)) };
  await persistLibrary(prev, next);
}

export async function updateBank(bankId, changes) {
  const prev = await loadLibrary();
  const bank = findBank(prev, bankId);
  if (!bank) throw new Error(`ERR_BANK_NOT_FOUND: Bank '${bankId}' not found`);

  assertBankEditable(bank);

  if (Object.keys(changes).length === 1 && "name" in changes) {
    const next = renameBank(prev, bankId, changes.name);
    await persistLibrary(prev, next);
    return;
  }

  const updated = { ...bank, ...changes, modifiedDate: nowIso() };
  const next = { ...prev, banks: prev.banks.map((b) => (b.id === bankId ? updated : b)) };
  await persistLibrary(prev, next);
}

export async function deleteBank(bankId) {
  const prev = await loadLibrary();
  const next = removeBank(prev, bankId);
  await persistLibrary(prev, next);
}

export async function importBank(bankData, patchesData, { deduplication = "allow" } = {}) {
  const prev = await loadLibrary();
  const contract = getModelContract(bankData?.modelId);
  if (!contract) throw new Error(`ERR_MODEL_NOT_FOUND: Unknown model '${bankData?.modelId}'`);

  const hardwareIds = bankData.hardwareIds?.length ? bankData.hardwareIds : getHardwareIds(contract.modelId);
  const bank = {
    ...bankData,
    id: bankData.id || `bank-${crypto.randomUUID()}`,
    hardwareIds,
    lastImportDate: nowIso(),
    creationDate: bankData.creationDate || nowIso(),
    modifiedDate: nowIso(),
  };

  const compatibleBank = prev.banks.find(
    (b) => b.id !== bank.id && b.name === bank.name && hardwareIds.includes(b.modelId),
  );
  if (compatibleBank) {
    const mergedIds = [...new Set([...(compatibleBank.hardwareIds || []), ...hardwareIds])];
    const updated = { ...compatibleBank, hardwareIds: mergedIds, modifiedDate: nowIso() };
    const next = {
      ...prev,
      banks: prev.banks.map((b) => (b.id === compatibleBank.id ? updated : b)),
    };
    await persistLibrary(prev, next);
    return { bankId: compatibleBank.id, importedCount: 0, duplicateCount: patchesData.length, merged: true };
  }

  const patches = await Promise.all(
    patchesData.map(async (patch, index) => {
      const rawData = patch.rawData || new Uint8Array(0);
      const identity = resolveSlotIdentity(patch, bank, rawData);
      const slotContract = getModelContract(identity.modelId) || contract;
      return {
        ...patch,
        id: patch.id || freshPatchId(patch.id),
        bankId: bank.id,
        modelId: identity.modelId,
        profile: identity.profile,
        fingerprint: patch.fingerprint || (await calculateFingerprint(rawData, slotContract)),
        index: patch.index ?? index,
        hardwareIds: patch.hardwareIds?.length
          ? patch.hardwareIds
          : identity.modelId
            ? getHardwareIds(identity.modelId)
            : bank.hardwareIds,
        creationDate: patch.creationDate || nowIso(),
        modifiedDate: nowIso(),
      };
    }),
  );

  const existingPatches = await db.patches.toArray();
  const existingIds = new Set(existingPatches.map((p) => p.id));
  const idFiltered = patches.filter((p) => !existingIds.has(p.id));
  const idDuplicates = patches.filter((p) => existingIds.has(p.id));

  const { accepted, duplicates } = partitionDuplicates(idFiltered, existingPatches, deduplication);
  const allDuplicates = [
    ...idDuplicates.map((p) => ({ patch: p, existingPatch: existingPatches.find((e) => e.id === p.id) })),
    ...duplicates,
  ];

  validateBankAgainstContract(bank, accepted, contract, getHardwareIds(contract.modelId));
  const next = addBank(prev, { ...bank, patches: accepted });
  await persistLibrary(prev, next);

  return {
    bankId: bank.id,
    importedCount: accepted.length,
    duplicateCount: allDuplicates.length,
    duplicates: allDuplicates,
  };
}
