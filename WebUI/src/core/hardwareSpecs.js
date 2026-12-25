/**
 * MF.6 — Hardware Specification Sheets
 *
 * Pre-populated data for each supported hardware model.
 * User-editable notes are stored separately in the bank object.
 */

import { YAMAHA_BEHRINGER_SPECS } from "./hardwareSpecsYamahaBehringer.js";
import { CASIO_SPECS } from "./hardwareSpecsCasio.js";
import { ROLAND_SPECS } from "./hardwareSpecsRoland.js";
import { KORG_SPECS } from "./hardwareSpecsKorg.js";

const SPECS = {
  ...YAMAHA_BEHRINGER_SPECS,
  ...CASIO_SPECS,
  ...ROLAND_SPECS,
  ...KORG_SPECS,
};

/**
 * Get hardware spec for a model.
 * @param {string} modelId
 * @returns {object|null}
 */
export function getHardwareSpec(modelId) {
  return SPECS[modelId] || null;
}

/**
 * Get all available spec keys.
 * @returns {string[]}
 */
export function getAvailableSpecModels() {
  return Object.keys(SPECS);
}

export default SPECS;
