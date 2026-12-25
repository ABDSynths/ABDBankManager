/**
 * Context state and catalog visibility helpers for ModelSelector.
 */

import { contractRegistryData } from "../../contracts/modelContracts.js";
import { getVisibleModelIds, isKnownModel } from "../../core/modelRegistry.js";

export const selectorState = {
  currentFilter: "",
  selectedModelId: null,
  onSelectCallback: null,
  contextModelId: null,
  hostContextModelId: null,
  allowForeignMidiHardware: false,
  embeddedHost: false,
  contextListeners: new Set(),
  renderedContainers: new Map(),
};

export function getContextModelId() {
  return selectorState.contextModelId;
}

export function onContextModelChange(callback) {
  selectorState.contextListeners.add(callback);
  return () => selectorState.contextListeners.delete(callback);
}

export function notifyContextChange() {
  for (const callback of selectorState.contextListeners) {
    try {
      callback(selectorState.contextModelId);
    } catch (e) {
      console.error("[ModelSelector] Context listener error:", e);
    }
  }
}

export function applyContext(modelId, source = "host") {
  const next = modelId || null;
  if (source === "host") {
    if (next !== selectorState.hostContextModelId) selectorState.allowForeignMidiHardware = false;
    selectorState.hostContextModelId = next;
  }
  if (next === selectorState.contextModelId) return false;
  selectorState.contextModelId = next;
  return true;
}

export function setEmbeddedHost(embedded) {
  selectorState.embeddedHost = Boolean(embedded);
}

export function isEmbeddedHost() {
  return selectorState.embeddedHost;
}

export function isUnknownContext() {
  return Boolean(selectorState.contextModelId) && !isKnownModel(selectorState.contextModelId);
}

export function isCatalogBlocked() {
  if (isUnknownContext()) return true;
  return selectorState.embeddedHost && !selectorState.contextModelId;
}

export function getHostContextModelId() {
  return selectorState.hostContextModelId;
}

export function isForeignMidiHardwareAllowed() {
  return selectorState.allowForeignMidiHardware;
}

export function setForeignMidiHardwareAllowed(allowed = true) {
  selectorState.allowForeignMidiHardware = Boolean(allowed);
}

export function getSelectedModelId() {
  return selectorState.selectedModelId;
}

export function setSelectedModelId(modelId) {
  selectorState.selectedModelId = modelId;
}

export function resetFilter() {
  selectorState.currentFilter = "";
}

export function getFilteredModels(mfrFilter) {
  const visibleIds = isCatalogBlocked() ? [] : getVisibleModelIds(selectorState.contextModelId);
  let models = visibleIds
    .map((id) => {
      const meta = contractRegistryData.modelMetadata[id];
      return meta ? { ...meta, modelId: meta.modelId || id } : null;
    })
    .filter(Boolean);
  if (mfrFilter) models = models.filter((m) => m.manufacturer === mfrFilter);
  if (selectorState.currentFilter) {
    const q = selectorState.currentFilter.toLowerCase();
    models = models.filter((m) => m.displayName.toLowerCase().includes(q));
  }
  return models;
}
