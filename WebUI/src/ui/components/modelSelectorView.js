/**
 * HTML rendering helpers for ModelSelector.
 */

import { contractRegistryData } from "../../contracts/modelContracts.js";

export function getModelMetadata(modelId) {
  const meta = contractRegistryData.modelMetadata[modelId];
  if (!meta) return null;
  return { ...meta, modelId: meta.modelId || modelId };
}

function getModelThumbnail(modelId) {
  const meta = contractRegistryData.modelMetadata[modelId];
  if (meta?.thumbnail) return `/images/thumbs/${meta.thumbnail}`;
  return "/images/models/thumbs/placeholder-synth.svg";
}

function escHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&", "<": "<", ">": ">", '"': '"', "'": "&apos;" })[c]);
}

export function groupManufacturers(models) {
  const mfrs = {};
  for (const model of models) {
    const mfr = model.manufacturer || "Otros";
    if (!mfrs[mfr]) mfrs[mfr] = [];
    mfrs[mfr].push(model);
  }
  const sorted = {};
  Object.keys(mfrs)
    .sort()
    .forEach((k) => {
      sorted[k] = mfrs[k].sort((a, b) => a.displayName.localeCompare(b.displayName));
    });
  return sorted;
}

function getMidiConfig(modelId) {
  const meta = contractRegistryData.modelMetadata[modelId];
  if (!meta) return {};
  return {
    channel: 1,
    deviceId: 16,
    interMessageDelayMs: 20,
    dumpTimeoutMs: 3000,
  };
}

function renderAutoConfig(modelId) {
  const meta = contractRegistryData.modelMetadata[modelId];
  if (!meta) return "";

  const midiConfig = getMidiConfig(modelId);
  return `
    <div class="model-selector__autoconfig">
      <h4>Auto-configuration for ${escHtml(meta.displayName)}</h4>
      <div class="autoconfig__grid">
        <div class="autoconfig__item"><label>Manufacturer</label><span>${escHtml(meta.manufacturer)}</span></div>
        <div class="autoconfig__item"><label>Bank capacity</label><span>${meta.bankCapacity} patches (${meta.programsPerBank} per bank)</span></div>
        <div class="autoconfig__item"><label>Patch size</label><span>${meta.patchDataSize} bytes</span></div>
        <div class="autoconfig__item"><label>Default MIDI channel</label><span>${midiConfig?.channel || 1}</span></div>
        <div class="autoconfig__item"><label>MIDI device ID</label><span>${midiConfig?.deviceId || "N/A"}</span></div>
        <div class="autoconfig__item"><label>Inter-message delay</label><span>${midiConfig?.interMessageDelayMs || 0} ms</span></div>
        <div class="autoconfig__item"><label>Dump timeout</label><span>${midiConfig?.dumpTimeoutMs || 3000} ms</span></div>
        <div class="autoconfig__item"><label>Categories</label><span>${meta.categories?.join(", ") || "—"}</span></div>
        <div class="autoconfig__item"><label>Compatible models</label><span>${meta.compatibleModels?.join(", ") || "—"}</span></div>
      </div>
    </div>
  `;
}

export function renderBlockedSelectorHtml(unknown) {
  return `
    <div class="model-selector">
      <p class="model-selector__blocked">${
        unknown
          ? "This synthesizer reported hardware this Bank Manager does not know — connect MIDI hardware to choose a model."
          : "No hardware selected yet — connect your MIDI hardware to choose a model."
      }</p>
    </div>`;
}

export function renderSelectorMarkup({ manufacturers, selectedModelId, currentFilter, showAutoConfig }) {
  return `
    <div class="model-selector">
      <div class="model-selector__filter">
        <label for="model-search">Search model</label>
        <input type="search" id="model-search" placeholder="Filter by name..."
          value="${currentFilter}" style="width:100%;padding:0.4rem;border:1px solid var(--border);border-radius:4px;">
      </div>
      <div class="model-selector__manufacturers">
        ${Object.keys(manufacturers)
          .map(
            (mfr) => `
          <details class="model-selector__mfr" ${manufacturers[mfr].some((m) => m.modelId === selectedModelId) ? "open" : ""}>
            <summary class="model-selector__mfr-summary">
              <span class="model-selector__mfr-name">${escHtml(mfr)}</span>
              <span class="model-selector__mfr-count">${manufacturers[mfr].length} model${manufacturers[mfr].length > 1 ? "s" : ""}</span>
            </summary>
            <ul class="model-selector__models">
              ${manufacturers[mfr]
                .map(
                  (model) => `
                <li class="model-selector__model ${model.modelId === selectedModelId ? "selected" : ""}"
                    data-model-id="${model.modelId}" data-mfr="${mfr}">
                  <img class="model-selector__thumb" src="${getModelThumbnail(model.modelId)}" alt="" loading="lazy" onerror="this.src='/images/models/thumbs/placeholder-synth.svg'">
                  <span class="model-selector__name">${escHtml(model.displayName)}</span>
                  <span class="model-selector__badge">${model.programsPerBank} patches/bank</span>
                </li>
              `,
                )
                .join("")}
            </ul>
          </details>
        `,
          )
          .join("")}
      </div>
      ${showAutoConfig && selectedModelId ? renderAutoConfig(selectedModelId) : ""}
    </div>
  `;
}
