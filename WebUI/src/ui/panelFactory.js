/**
 * ABD Bank Manager — Panel Factory
 * Registry-driven panel generation: reads PANEL_DEFS and PARAMETER_REGISTRY
 * Auto-maps registry types to UI widgets
 */

import { PARAMETER_REGISTRY } from "../contracts/registry.gen.js";
import { WIDGET_FACTORY } from "./panelWidgets.js";

export { WIDGET_FACTORY };

/**
 * PANEL_DEFS — Define panels declaratively
 * Each entry maps to a panel container in the HTML
 */
export const PANEL_DEFS = [];

/**
 * Build a panel from definition
 */
export function buildPanel(def) {
  const container = document.getElementById(def.containerId);
  if (!container) {
    console.warn(`Panel container not found: ${def.containerId}`);
    return;
  }

  container.innerHTML = "";

  const title = document.createElement("h3");
  title.className = "panel-title";
  title.textContent = def.title;
  container.appendChild(title);

  const paramsContainer = document.createElement("div");
  paramsContainer.className = "params-grid";
  container.appendChild(paramsContainer);

  for (const paramId of def.params) {
    const param = PARAMETER_REGISTRY.getParam(paramId);
    if (!param) {
      console.warn(`Parameter not found in registry: ${paramId}`);
      continue;
    }

    const factory = WIDGET_FACTORY[param.type];
    if (!factory) {
      console.warn(`No widget factory for type: ${param.type}`);
      continue;
    }

    factory(param, paramsContainer);
  }
}

export function buildAllPanels() {
  PANEL_DEFS.forEach(buildPanel);
}

export function getPanelDefsForModel(_modelContract) {
  return PANEL_DEFS;
}
