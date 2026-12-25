/**
 * ABD Bank Manager — Library⇄Dexie Adapter (P1.1)
 *
 * Convierte entre el modelo plano de Dexie (banks + patches como tablas separadas)
 * y el modelo anidado del core (`Library = { banks: [{...bank, patches: [...]}] }`).
 */
export {
  isLibrary,
  movePatch,
  assertBankEditable,
  assertBankHasCapacity,
  ERR_BANK_NOT_FOUND,
  ERR_BANK_FULL,
  ERR_PATCH_NOT_FOUND,
  ERR_INDEX_CONFLICT,
  ERR_INCOMPATIBLE_HARDWARE,
  ERR_SOURCE_EQUALS_TARGET,
  ERR_DUPLICATE_PATCH_ID,
} from "../core/libraryOperations.js";

export { loadLibrary, replaceLibrary, persistLibrary } from "./libraryDexieSync.js";
export { createBank, updateBankAdmin, updateBank, deleteBank, importBank } from "./libraryBankOps.js";
export { createPatch, updatePatch, deletePatch, movePatchPersistent } from "./libraryPatchOps.js";
