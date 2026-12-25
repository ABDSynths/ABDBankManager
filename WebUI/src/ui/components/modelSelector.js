/**
 * ABD Bank Manager — Model Selector Component
 * Reusable model selector with manufacturer filtering and auto-configuration display.
 */

import {
  selectorState,
  getContextModelId,
  onContextModelChange,
  notifyContextChange,
  applyContext,
  setEmbeddedHost,
  isEmbeddedHost,
  isUnknownContext,
  isCatalogBlocked,
  getHostContextModelId,
  isForeignMidiHardwareAllowed,
  setForeignMidiHardwareAllowed,
  getSelectedModelId,
  setSelectedModelId,
  resetFilter,
  getFilteredModels,
} from "./modelSelectorContext.js";
import {
  getModelMetadata,
  groupManufacturers,
  renderBlockedSelectorHtml,
  renderSelectorMarkup,
} from "./modelSelectorView.js";

export {
  getContextModelId,
  onContextModelChange,
  setEmbeddedHost,
  isEmbeddedHost,
  isUnknownContext,
  isCatalogBlocked,
  getHostContextModelId,
  isForeignMidiHardwareAllowed,
  setForeignMidiHardwareAllowed,
  getSelectedModelId,
  setSelectedModelId,
  resetFilter,
};

export function initModelSelector(options = {}) {
  selectorState.onSelectCallback = options.onSelect || null;
  selectorState.selectedModelId = options.initialModelId || null;
  selectorState.contextModelId = options.contextModelId || null;
}

export function setContextModelId(modelId, source = "host") {
  const changed = applyContext(modelId, source);
  for (const [container, opts] of selectorState.renderedContainers) {
    if (document.contains(container)) renderModelSelector(container, opts);
    else selectorState.renderedContainers.delete(container);
  }
  if (changed) notifyContextChange();
}

export function renderModelSelector(container, options = {}) {
  const { manufacturerFilter = null, showAutoConfig = true, onSelect = null } = options;

  if (onSelect) selectorState.onSelectCallback = onSelect;
  if (options.contextModelId !== undefined && applyContext(options.contextModelId, "render")) {
    notifyContextChange();
  }

  selectorState.renderedContainers.set(container, {
    manufacturerFilter,
    showAutoConfig,
    onSelect: selectorState.onSelectCallback,
  });

  if (isCatalogBlocked()) {
    container.innerHTML = renderBlockedSelectorHtml(isUnknownContext());
    return;
  }

  const models = getFilteredModels(manufacturerFilter);
  const manufacturers = groupManufacturers(models);

  container.innerHTML = renderSelectorMarkup({
    manufacturers,
    selectedModelId: selectorState.selectedModelId,
    currentFilter: selectorState.currentFilter,
    showAutoConfig,
  });

  const searchInput = container.querySelector("#model-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      selectorState.currentFilter = e.target.value.trim();
      renderModelSelector(container, {
        manufacturerFilter,
        showAutoConfig,
        onSelect: selectorState.onSelectCallback,
        contextModelId: selectorState.contextModelId,
      });
    });
  }

  container.querySelectorAll(".model-selector__model").forEach((li) => {
    li.addEventListener("click", () => {
      selectorState.selectedModelId = li.dataset.modelId;
      if (selectorState.onSelectCallback) {
        selectorState.onSelectCallback(selectorState.selectedModelId, getModelMetadata(selectorState.selectedModelId));
      }
      renderModelSelector(container, {
        manufacturerFilter,
        showAutoConfig,
        onSelect: selectorState.onSelectCallback,
        contextModelId: selectorState.contextModelId,
      });
    });
  });
}
