/**
 * ABD Bank Manager — Model Registry
 *
 * Single source of truth for model capabilities.
 * Built at load time from contracts + parameter schemas.
 */

import { MODEL_CONTRACTS } from "../contracts/modelContracts.js";

export { getParameterSchema, hasParameterSchema, detectModelFromPortName } from "./modelRegistrySchemas.js";

export { getModelIcon, getModelThumbnail, getManufacturerLogo, getBankImage } from "./modelRegistryAssets.js";

const contractMap = new Map(MODEL_CONTRACTS.map((c) => [c.modelId, c]));

const modelList = MODEL_CONTRACTS.map((c) => ({
  id: c.modelId,
  name: c.displayName,
  manufacturer: c.manufacturer || "",
})).sort((a, b) => a.name.localeCompare(b.name));

/**
 * Compute hardware IDs for a model from its contract:
 * canonical modelId + forward compatibleModels + reverse compatibleModels.
 */
function getHardwareIds(modelId) {
  const contract = contractMap.get(modelId);
  if (!contract) return [modelId];
  const ids = new Set([modelId]);
  if (contract.compatibleModels) {
    for (const id of contract.compatibleModels) ids.add(id);
  }
  for (const c of MODEL_CONTRACTS) {
    if (c.modelId !== modelId && c.compatibleModels?.includes(modelId)) ids.add(c.modelId);
  }
  return Array.from(ids);
}

/**
 * Get visible model IDs for a given context.
 * @param {string} [contextModelId]
 * @returns {string[]}
 */
export function getVisibleModelIds(contextModelId) {
  if (!contextModelId) return modelList.map((m) => m.id);
  if (!contractMap.has(contextModelId)) return [];
  return getHardwareIds(contextModelId);
}

/** @returns {Array<{id: string, name: string, manufacturer: string}>} */
export function getAllModels() {
  return modelList;
}

/** @returns {object|null} */
export function getContract(modelId) {
  return contractMap.get(modelId) || null;
}

/** @returns {Array<{id: string, name: string, manufacturer: string}>} */
export function getVisibleModels(contextModelId) {
  const ids = getVisibleModelIds(contextModelId);
  return modelList.filter((m) => ids.includes(m.id));
}

/** Sentinel of the manual MIDI picker's escape hatch ("Other hardware…"). */
export const MIDI_ALL_HARDWARE = "__all_hardware__";

/**
 * Models the user may pick in the manual MIDI model dropdown.
 */
export function getMidiConnectableModels(hostContextModelId, { allowForeign = false } = {}) {
  if (!hostContextModelId || allowForeign) return getAllModels();
  const scoped = getVisibleModels(hostContextModelId);
  return scoped.length ? scoped : getAllModels();
}

/**
 * Can the manual MIDI picker be scoped to the host's family?
 */
export function isHostScopeResolvable(hostContextModelId) {
  return Boolean(hostContextModelId) && contractMap.has(hostContextModelId);
}

/**
 * Get the full contracts visible for a host context.
 */
export function getVisibleContracts(contextModelId) {
  const visible = new Set(getVisibleModelIds(contextModelId));
  return MODEL_CONTRACTS.filter((c) => visible.has(c.modelId));
}

/**
 * Group contracts by manufacturer, with models sorted by display name.
 */
export function groupContractsByManufacturer(contracts) {
  const grouped = {};
  for (const contract of contracts) {
    const mfr = contract.manufacturer || "Otros";
    if (!grouped[mfr]) grouped[mfr] = [];
    grouped[mfr].push(contract);
  }
  for (const mfr of Object.keys(grouped)) {
    grouped[mfr].sort((a, b) => a.displayName.localeCompare(b.displayName));
  }
  return grouped;
}

/** @returns {string} */
export function getModelDisplayName(modelId) {
  return contractMap.get(modelId)?.displayName || modelId;
}

/** @returns {boolean} */
export function isKnownModel(modelId) {
  return contractMap.has(modelId);
}

/** @returns {string} */
export function getManufacturer(modelId) {
  return contractMap.get(modelId)?.manufacturer || "";
}
