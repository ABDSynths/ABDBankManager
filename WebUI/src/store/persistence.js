/**
 * ABD Bank Manager — Dexie.js Persistence
 * IndexedDB database with migrations v1→v4 and auto-backup before schema upgrades.
 */

import { getFilteredPatches, searchPatches as coreSearchPatches } from "../core/searchPatches.js";
import { db, CURRENT_SCHEMA_VERSION, purgeLegacySettingsStore } from "./persistenceSchema.js";
import {
  shouldBackupBeforeMigration,
  getInstalledDbVersion,
  buildMigrationBackupPayload,
  downloadJsonBackup,
  backupBeforeMigration,
  runPreMigrationBackup,
} from "./persistenceBackup.js";

import {
  isLibrary,
  assertBankEditable,
  assertBankHasCapacity,
  ERR_BANK_NOT_FOUND,
  ERR_BANK_FULL,
  ERR_PATCH_NOT_FOUND,
  ERR_INDEX_CONFLICT,
  ERR_INCOMPATIBLE_HARDWARE,
  ERR_SOURCE_EQUALS_TARGET,
  ERR_DUPLICATE_PATCH_ID,
  createBank as coreCreateBank,
  updateBank as coreUpdateBank,
  updateBankAdmin as coreUpdateBankAdmin,
  deleteBank as coreDeleteBank,
  createPatch as coreCreatePatch,
  updatePatch as coreUpdatePatch,
  deletePatch as coreDeletePatch,
  movePatch as coreMovePatch,
  importBank as coreImportBank,
  loadLibrary as coreLoadLibrary,
  replaceLibrary as coreReplaceLibrary,
} from "./libraryAdapter.js";

export {
  db,
  CURRENT_SCHEMA_VERSION,
  purgeLegacySettingsStore,
  shouldBackupBeforeMigration,
  getInstalledDbVersion,
  buildMigrationBackupPayload,
  downloadJsonBackup,
  backupBeforeMigration,
  runPreMigrationBackup,
  getFilteredPatches,
  isLibrary,
  assertBankEditable,
  assertBankHasCapacity,
  ERR_BANK_NOT_FOUND,
  ERR_BANK_FULL,
  ERR_PATCH_NOT_FOUND,
  ERR_INDEX_CONFLICT,
  ERR_INCOMPATIBLE_HARDWARE,
  ERR_SOURCE_EQUALS_TARGET,
  ERR_DUPLICATE_PATCH_ID,
};

export async function createBank(bankData) {
  return coreCreateBank(bankData);
}
export async function getBank(bankId) {
  return await db.banks.where("id").equals(bankId).first();
}
export async function getAllBanks() {
  return await db.banks.toArray();
}
export async function loadLibrary() {
  return coreLoadLibrary();
}
export async function replaceLibrary(library) {
  return coreReplaceLibrary(library);
}
export async function updateBank(bankId, changes) {
  return coreUpdateBank(bankId, changes);
}
export async function updateBankAdmin(bankId, changes) {
  return coreUpdateBankAdmin(bankId, changes);
}
export async function deleteBank(bankId) {
  return coreDeleteBank(bankId);
}

export async function createPatch(bankId, patchData, { maxPatches } = {}) {
  return coreCreatePatch(bankId, patchData, { maxPatches });
}
export async function getPatchesForBank(bankId) {
  return await db.patches.where("bankId").equals(bankId).sortBy("index");
}
export async function getAllPatches() {
  return await db.patches.toArray();
}
export async function getPatch(patchId) {
  return await db.patches.where("id").equals(patchId).first();
}
export async function updatePatch(patchId, changes) {
  return coreUpdatePatch(patchId, changes);
}
export async function deletePatch(patchId) {
  return coreDeletePatch(patchId);
}
export async function movePatch(patchId, newBankId, newIndex) {
  return coreMovePatch(patchId, newBankId, newIndex);
}

export async function getFavoritePatches() {
  return await db.patches.where("isFavorite").equals(1).toArray();
}

export async function searchPatches(query) {
  const [banks, patches] = await Promise.all([db.banks.toArray(), db.patches.toArray()]);
  const patchesByBank = {};
  for (const p of patches) {
    (patchesByBank[p.bankId] = patchesByBank[p.bankId] || []).push(p);
  }
  const library = {
    banks: banks.map((b) => ({
      ...b,
      patches: (patchesByBank[b.id] || []).sort((a, z) => a.index - z.index),
    })),
  };
  const results = coreSearchPatches(library, { text: query });
  return results.map((r) => ({ ...r.patch, bankId: r.bankId, bankName: r.bankName }));
}

export async function addTagToPatch(patchId, tagName) {
  let tag = await db.tags.where("name").equals(tagName).first();
  if (!tag) {
    const tagId = await db.tags.add({ name: tagName });
    tag = { dbId: tagId, name: tagName };
  }
  const existing = await db.patchTags.where("[patchId+tagId]").equals([patchId, tag.dbId]).first();
  if (!existing) await db.patchTags.add({ patchId, tagId: tag.dbId });
}

export async function removeTagFromPatch(patchId, tagName) {
  const tag = await db.tags.where("name").equals(tagName).first();
  if (tag) await db.patchTags.where("[patchId+tagId]").equals([patchId, tag.dbId]).delete();
}

export async function addHistoryEntry(patchId, rawData) {
  await db.history.add({ patchId, rawData: new Uint8Array(rawData), timestamp: Date.now() });
}

export async function getHistoryForPatch(patchId) {
  return await db.history.where("patchId").equals(patchId).reverse().sortBy("timestamp");
}

export async function importBank(bankData, patchesData, { deduplication = "allow" } = {}) {
  return coreImportBank(bankData, patchesData, { deduplication });
}

export async function exportBank(bankId) {
  const bank = await db.banks.where("id").equals(bankId).first();
  const patches = await db.patches.where("bankId").equals(bankId).sortBy("index");
  return { bank, patches };
}

export async function getDatabaseStats() {
  const bankCount = await db.banks.count();
  const patchCount = await db.patches.count();
  const favCount = await db.patches.where("isFavorite").equals(1).count();
  return { bankCount, patchCount, favCount };
}
